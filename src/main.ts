import express from 'express';
import { join } from 'node:path';
import { Datenfehler, NAME_LEER, Namensfehler, eigenenNamenSetzen, finanzstatus, kontoMitIban } from './konten';
import { kundeMitKennung } from './kunden';
import { Ablehnung, IBAN_FEHLER, ausfuehren, ibanGueltig, ibanNormal, vormerken, vorgemerkteAuftraege, vorgemerktenLoeschen } from './ueberweisung';
import { namensabgleich } from './namensabgleich';
import { Abfragefehler, EXPORT_LEER, ausgabenanalyse, csvAus, filterAus, monatPruefen, seiteAus, trefferseite, umsaetzeVon } from './umsaetze';
import { Monatsfehler, auszugAus, monatPruefen as auszugMonatPruefen, pdfAus } from './kontoauszug';
import { Rueckgabefehler, zurueckgeben } from './lastschrift';
import { Notizfehler, loeschen as notizLoeschen, speichern as notizSpeichern } from './umsatznotiz';
import { Umbuchungsfehler, ausfuehren as umbuchen } from './umbuchung';
import * as vorlagen from './empfaengervorlagen';
import * as dauerauftraege from './dauerauftraege';
import * as tageslimit from './tageslimit';
import * as debitkarte from './debitkarte';
import * as nachrichten from './nachrichten';
import * as kundendaten from './kundendaten';
import { angemeldeterKunde, anlegen, beenden, nurAngemeldet } from './sitzung';
import { depotVon } from './depot';
import { trefferVon } from './wertpapiersuche';
import { detailVon, istZeitraum, verlaufVon } from './wertpapierdetail';
import { Orderfehler, bestaetigen as orderBestaetigen, offeneNachziehen, pruefen as orderPruefen } from './order';
import { KURSTAKT_MS } from './wertpapiere';
import { demoZuruecksetzen, lastdatenZuruecksetzen, lastkundenAnlegen } from './testdaten';
import { beenden as datenbankBeenden, DatenbankNichtErreichbar, mitDatenbank, UngueltigerWert, vorbereiten } from './datenbank';

const port = Number(process.env.PORT ?? 8080);
const testbetrieb = process.env.TEST_MODE === '1';
const oeffentlich = join(__dirname, '..', 'public');

/** Route mit Promise: ein Fehler geht wie bei einer synchronen Route an Express (500). */
const asynchron = (route: (req: express.Request, res: express.Response) => Promise<unknown>): express.RequestHandler =>
  (req, res, next) => { route(req, res).catch(next); };

const app = express();
app.use(express.json());

/** Ein NUL-Zeichen in Text, Schlüssel oder Liste des Rumpfs. */
const mitNul = (wert: unknown): boolean => typeof wert === 'string' ? wert.includes('\u0000')
  : Array.isArray(wert) ? wert.some(mitNul)
  : wert !== null && typeof wert === 'object' ? Object.entries(wert).some(([schluessel, w]) => schluessel.includes('\u0000') || mitNul(w))
  : false;
// Postgres speichert kein NUL-Zeichen; der Dienst lehnt es in Pfad, Abfrage und Rumpf ab, mit und ohne Datenbank gleich (400).
app.use((req, res, next) => {
  if (/%00/i.test(req.originalUrl) || mitNul(req.body)) return res.status(400).json({ fehler: 'Die Eingabe enthält ein unzulässiges Steuerzeichen.' });
  next();
});
app.use('/assets', express.static(oeffentlich, { index: false }));

// Anmeldung (Dummy: feste Demo-Kunden, siehe kunden.ts; im Testbetrieb auch die Lastkunden, siehe testdaten.ts)
app.post('/api/anmeldung', asynchron(async (req, res) => {
  const kunde = await kundeMitKennung(String(req.body?.kennung ?? ''));
  if (!kunde || String(req.body?.pin ?? '') !== kunde.pin) {
    return res.status(401).json({ fehler: 'Kennung oder PIN ist falsch.' });
  }
  anlegen(res, kunde);
  res.json({ name: `${kunde.vorname} ${kunde.nachname}` });
}));

app.post('/api/abmeldung', (req, res) => {
  beenden(req, res);
  res.status(204).end();
});

app.get('/api/sitzung', nurAngemeldet('api'), asynchron(async (_req, res) => {
  const k = res.locals.kunde;
  res.json({ vorname: k.vorname, nachname: k.nachname, kundennummer: k.kundennummer });
}));

// UC-027: Wertpapierdepot der angemeldeten Kundin mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und Positionen (BR-0116, BR-0118).
app.get('/api/depot', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await depotVon(res.locals.kunde.kennung));
}));

// UC-028: Wertpapiersuche im festen Angebot nach Name, WKN oder ISIN (BR-0119); der Dienst nimmt jeden Suchbegriff.
app.get('/api/wertpapiere', nurAngemeldet('api'), (req, res) => {
  res.json(trefferVon(typeof req.query.q === 'string' ? req.query.q : ''));
});

const NICHT_IM_ANGEBOT = 'Das Wertpapier gehört nicht zum festen Angebot.';

// PK-192: Wertpapierdetail mit Geld- und Briefkurs, Tageshoch, Tagestief und dem eigenen Bestand.
app.get('/api/wertpapiere/:isin', nurAngemeldet('api'), asynchron(async (req, res) => {
  const detail = await detailVon(res.locals.kunde.kennung, String(req.params.isin).toUpperCase());
  if (!detail) return void res.status(404).json({ fehler: NICHT_IM_ANGEBOT });
  res.json(detail);
}));

// PK-192: Kursverlauf eines Wertpapiers für 1T, 1W, 1M oder 1J.
app.get('/api/wertpapiere/:isin/kursverlauf', nurAngemeldet('api'), (req, res) => {
  const zeitraum = req.query.zeitraum ?? '1T';
  if (!istZeitraum(zeitraum)) return void res.status(400).json({ fehler: 'Der Zeitraum muss 1T, 1W, 1M oder 1J sein.' });
  const punkte = verlaufVon(String(req.params.isin).toUpperCase(), zeitraum);
  if (!punkte) return void res.status(404).json({ fehler: NICHT_IM_ANGEBOT });
  res.json(punkte);
});

// UC-031: Wertpapierorder prüfen (Vorschau mit Kurswert, Kosten und Gesamtbetrag) und bestätigen (genau einmal je auftragsId).
const orderfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof Orderfehler)) throw fehler;
  res.status(fehler.status).json(fehler.feld ? { fehler: fehler.message, feld: fehler.feld } : { fehler: fehler.message });
};
app.post('/api/wertpapierorders/vorschau', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await orderPruefen(res.locals.kunde.kennung, req.body ?? {})); } catch (fehler) { orderfehler(res, fehler); }
}));
app.post('/api/wertpapierorders', nurAngemeldet('api'), asynchron(async (req, res) => {
  const auftragsId = req.body?.auftragsId;
  if (typeof auftragsId !== 'string' || !auftragsId.trim() || auftragsId.length > 64) {
    return void res.status(400).json({ fehler: 'Die Auftrags-Kennung fehlt.', feld: 'auftragsId' });
  }
  try {
    const { neu, order } = await orderBestaetigen(res.locals.kunde, auftragsId, req.body);
    res.status(neu ? 201 : 200).json(order);
  } catch (fehler) { orderfehler(res, fehler); }
}));

// UC-001: Finanzstatus der angemeldeten Kundin, nur ihre Konten
app.get('/api/konten', nurAngemeldet('api'), asynchron(async (_req, res) => {
  try {
    res.json(await finanzstatus(res.locals.kunde.kennung));
  } catch (fehler) {
    if (!(fehler instanceof Datenfehler)) throw fehler;
    console.error(fehler.message);
    res.status(500).json({ fehler: 'Der Finanzstatus ist derzeit nicht möglich.' });
  }
}));

// UC-001 A3 bis A5: eigenen Namen eines Kontos der Kundin setzen (BR-0108); Prüfreihenfolge 401, 400 IBAN, 404 Konto, 400 Name
app.put('/api/konten/:iban/name', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    res.json(await eigenenNamenSetzen(res.locals.kunde.kennung, req.params.iban, req.body?.eigenerName));
  } catch (fehler) {
    if (!(fehler instanceof Namensfehler)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-002: Überweisung vom Girokonto, genau einmal je Auftrags-Kennung (BR-0005)
const PFLICHT = ['auftragsId', 'auftraggeberIban', 'empfaenger', 'empfaengerIban', 'verwendungszweck'] as const;
app.post('/api/ueberweisungen', nurAngemeldet('api'), asynchron(async (req, res) => {
  const b = req.body ?? {};
  if (PFLICHT.some(feld => typeof b[feld] !== 'string' || !b[feld].trim()) || typeof b.betrag !== 'number') {
    return res.status(400).json({ fehler: 'Der Auftrag ist unvollständig.' });
  }
  try {
    const { neu, ueberweisung } = await ausfuehren(res.locals.kunde, {
      auftragsId: b.auftragsId, auftraggeberIban: b.auftraggeberIban, empfaenger: b.empfaenger.trim(),
      empfaengerIban: b.empfaengerIban, betrag: b.betrag, verwendungszweck: b.verwendungszweck.trim(),
    });
    res.status(neu ? 201 : 200).json(ueberweisung);
  } catch (fehler) {
    if (!(fehler instanceof Ablehnung)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-002 Schritt 4, BR-0138: Namensabgleich vor dem Freigeben; liest nur. Die IBAN prüft er zuerst (BR-0003).
app.get('/api/ueberweisungen/namensabgleich', nurAngemeldet('api'), asynchron(async (req, res) => {
  const { empfaenger, empfaengerIban } = req.query;
  if (typeof empfaengerIban !== 'string' || !ibanGueltig(empfaengerIban)) return res.status(400).json({ fehler: IBAN_FEHLER });
  const name = typeof empfaenger === 'string' ? empfaenger.trim() : '';
  if (!name || name.length > 70) return res.status(400).json({ fehler: 'Der Name des Empfängers fehlt oder ist länger als 70 Zeichen.' });
  res.json({ namensabgleich: await namensabgleich(name, ibanNormal(empfaengerIban)) });
}));

// UC-002 A9: Terminüberweisung vormerken, genau einmal je Auftrags-Kennung (BR-0005, BR-0079); bucht nichts.
app.post('/api/terminueberweisungen', nurAngemeldet('api'), asynchron(async (req, res) => {
  const b = req.body ?? {};
  if (PFLICHT.some(feld => typeof b[feld] !== 'string' || !b[feld].trim()) || typeof b.betrag !== 'number' || typeof b.ausfuehrungstag !== 'string') {
    return res.status(400).json({ fehler: 'Der Auftrag ist unvollständig.' });
  }
  try {
    const { neu, terminueberweisung } = await vormerken(res.locals.kunde, {
      auftragsId: b.auftragsId, auftraggeberIban: b.auftraggeberIban, empfaenger: b.empfaenger.trim(),
      empfaengerIban: b.empfaengerIban, betrag: b.betrag, verwendungszweck: b.verwendungszweck.trim(), ausfuehrungstag: b.ausfuehrungstag,
    });
    res.status(neu ? 201 : 200).json(terminueberweisung);
  } catch (fehler) {
    if (!(fehler instanceof Ablehnung)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-017: vorgemerkte Aufträge der angemeldeten Kundin liefern und löschen (BR-0080)
app.get('/api/terminueberweisungen', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await vorgemerkteAuftraege(res.locals.kunde.kennung));
}));
app.delete('/api/terminueberweisungen/:auftragsId', nurAngemeldet('api'), asynchron(async (req, res) => {
  if (!await vorgemerktenLoeschen(res.locals.kunde.kennung, req.params.auftragsId)) {
    return res.status(404).json({ fehler: 'Der vorgemerkte Auftrag wurde nicht gefunden.' });
  }
  res.status(204).end();
}));

// UC-021: Umbuchung zwischen Girokonto und Tagesgeldkonto, sofort und genau einmal je Auftrags-Kennung (BR-0088 bis BR-0092)
app.post('/api/umbuchungen', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    const { neu, umbuchung } = await umbuchen(res.locals.kunde, req.body ?? {});
    res.status(neu ? 201 : 200).json(umbuchung);
  } catch (fehler) {
    if (!(fehler instanceof Umbuchungsfehler)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-016: Daueraufträge der angemeldeten Kundin (BR-0077, BR-0078)
const dauerauftragsfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof dauerauftraege.Dauerauftragsfehler)) throw fehler;
  res.status(fehler.status).json({ fehler: fehler.message });
};
app.get('/api/dauerauftraege', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await dauerauftraege.liste(res.locals.kunde.kennung));
}));
app.post('/api/dauerauftraege', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.status(201).json(await dauerauftraege.anlegen(res.locals.kunde.kennung, req.body ?? {})); } catch (fehler) { dauerauftragsfehler(res, fehler); }
}));
app.put('/api/dauerauftraege/:dauerauftragId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await dauerauftraege.aendern(res.locals.kunde.kennung, req.params.dauerauftragId, req.body ?? {})); } catch (fehler) { dauerauftragsfehler(res, fehler); }
}));
app.delete('/api/dauerauftraege/:dauerauftragId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { await dauerauftraege.loeschen(res.locals.kunde.kennung, req.params.dauerauftragId); res.status(204).end(); } catch (fehler) { dauerauftragsfehler(res, fehler); }
}));

// UC-003: Umsätze eines Kontos der Kundin (BR-0008 bis BR-0011, BR-0104), seitenweise mit Gesamtzahl (BR-0105)
app.get('/api/konten/:iban/umsaetze', nurAngemeldet('api'), asynchron(async (req, res) => {
  let filter, seite;
  try {
    filter = filterAus(req.query as Record<string, unknown>);
    seite = seiteAus(req.query as Record<string, unknown>);
  } catch (fehler) {
    if (!(fehler instanceof Abfragefehler)) throw fehler;
    return res.status(400).json({ fehler: fehler.message });
  }
  const liste = await umsaetzeVon(res.locals.kunde.kennung, req.params.iban, filter);
  if (!liste) return res.status(404).json({ fehler: 'Das Konto wurde nicht gefunden.' });
  res.json(trefferseite(liste, seite));
}));

// UC-022: Lastschrift zurückgeben (BR-0093 bis BR-0095); Prüfreihenfolge 400, 404 Konto, 404 Umsatz, 422
app.post('/api/konten/:iban/umsaetze/:umsatzId/rueckgaben', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    res.status(201).json(await zurueckgeben(res.locals.kunde, req.params.iban, req.params.umsatzId));
  } catch (fehler) {
    if (!(fehler instanceof Rueckgabefehler)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-003 Schritte 15 und 16: eigene Notiz zu einem Umsatz speichern, überschreiben und löschen (BR-0106, BR-0107);
// Prüfreihenfolge 401, 404 Konto, 404 Umsatz, dann 400 Text (PUT) beziehungsweise 404 Notiz (DELETE)
const notizfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof Notizfehler)) throw fehler;
  res.status(fehler.status).json({ fehler: fehler.message });
};
app.put('/api/konten/:iban/umsaetze/:umsatzId/notiz', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await notizSpeichern(res.locals.kunde.kennung, req.params.iban, req.params.umsatzId, req.body?.text)); } catch (fehler) { notizfehler(res, fehler); }
}));
app.delete('/api/konten/:iban/umsaetze/:umsatzId/notiz', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { await notizLoeschen(res.locals.kunde.kennung, req.params.iban, req.params.umsatzId); res.status(204).end(); } catch (fehler) { notizfehler(res, fehler); }
}));

// UC-019: Ausgabenanalyse des Girokontos; Prüfreihenfolge Monat 400, Konto 404, Kreditkarte 422 (BR-0083, BR-0084)
app.get('/api/konten/:iban/ausgabenanalyse', nurAngemeldet('api'), asynchron(async (req, res) => {
  let monat;
  try {
    monat = monatPruefen(req.query.monat);
  } catch (fehler) {
    if (!(fehler instanceof Abfragefehler)) throw fehler;
    return res.status(400).json({ fehler: fehler.message });
  }
  const konto = await kontoMitIban(res.locals.kunde.kennung, req.params.iban);
  if (!konto) return res.status(404).json({ fehler: 'Das Konto wurde nicht gefunden.' });
  if (konto.art !== 'Girokonto') return res.status(422).json({ fehler: 'Die Ausgabenanalyse gibt es nur für das Girokonto.' });
  res.json(await ausgabenanalyse(konto.iban, monat));
}));

// UC-003, BR-0075, BR-0076, BR-0104: Export der Umsätze als CSV über alle Seiten, ohne Seitenparameter; Prüfreihenfolge 404, 400, 422
app.get('/api/konten/:iban/umsaetze/export', nurAngemeldet('api'), asynchron(async (req, res) => {
  const kennung = res.locals.kunde.kennung;
  if (!await umsaetzeVon(kennung, req.params.iban)) return res.status(404).json({ fehler: 'Das Konto wurde nicht gefunden.' });
  let filter;
  try {
    filter = filterAus(req.query as Record<string, unknown>);
  } catch (fehler) {
    if (!(fehler instanceof Abfragefehler)) throw fehler;
    return res.status(400).json({ fehler: fehler.message });
  }
  const liste = (await umsaetzeVon(kennung, req.params.iban, filter))!;
  if (!liste.length) return res.status(422).json({ fehler: EXPORT_LEER });
  res.type('text/csv; charset=utf-8')
    .set('Content-Disposition', `attachment; filename="umsaetze-${req.params.iban.replace(/\s+/g, '')}.csv"`)
    .send(csvAus(liste));
}));

// UC-024, BR-0098: Kontoauszug als PDF; Prüfreihenfolge 401, Konto 404, Monat 400, Erzeugen 500
app.get('/api/konten/:iban/kontoauszug', nurAngemeldet('api'), asynchron(async (req, res) => {
  const kennung = res.locals.kunde.kennung;
  const konto = await kontoMitIban(kennung, req.params.iban);
  const liste = konto && await umsaetzeVon(kennung, konto.iban);
  if (!konto || !liste) return res.status(404).json({ fehler: 'Das Konto wurde nicht gefunden.' });
  let monat;
  try {
    monat = auszugMonatPruefen(req.query.monat);
  } catch (fehler) {
    if (!(fehler instanceof Monatsfehler)) throw fehler;
    return res.status(400).json({ fehler: fehler.message });
  }
  try {
    const pdf = await pdfAus(konto, auszugAus(konto, liste, monat));
    res.type('application/pdf').set('Content-Disposition', `attachment; filename="Kontoauszug_${konto.iban}_${monat}.pdf"`).send(pdf);
  } catch (fehler) {
    console.error('Kontoauszug konnte nicht erzeugt werden', fehler instanceof Error ? fehler.name : 'Fehler');
    res.status(500).json({ fehler: 'Der Kontoauszug konnte nicht erstellt werden.' });
  }
}));

// UC-004: Empfängervorlagen der angemeldeten Kundin (BR-0013 bis BR-0016, BR-0018)
const vorlagenfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof vorlagen.Vorlagenfehler)) throw fehler;
  res.status(fehler.status).json({ fehler: fehler.message });
};
app.get('/api/empfaengervorlagen', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await vorlagen.liste(res.locals.kunde.kennung));
}));
app.post('/api/empfaengervorlagen', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.status(201).json(await vorlagen.anlegen(res.locals.kunde.kennung, req.body ?? {})); } catch (fehler) { vorlagenfehler(res, fehler); }
}));
app.patch('/api/empfaengervorlagen/:vorlagenId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await vorlagen.umbenennen(res.locals.kunde.kennung, req.params.vorlagenId, req.body?.name)); } catch (fehler) { vorlagenfehler(res, fehler); }
}));
app.delete('/api/empfaengervorlagen/:vorlagenId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { await vorlagen.loeschen(res.locals.kunde.kennung, req.params.vorlagenId); res.status(204).end(); } catch (fehler) { vorlagenfehler(res, fehler); }
}));

// UC-015: Tageslimit der angemeldeten Kundin lesen und setzen (BR-0070); eine Kennung im Aufruf gibt es nicht.
app.get('/api/tageslimit', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await tageslimit.lesen(res.locals.kunde.kennung));
}));
app.put('/api/tageslimit', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    res.json(await tageslimit.setzen(res.locals.kunde.kennung, req.body?.tageslimit));
  } catch (fehler) {
    if (!(fehler instanceof tageslimit.Tageslimitfehler)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-018: Debitkarte zum Girokonto der Kundin lesen und den Status setzen (BR-0081, BR-0082)
const kartenfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof debitkarte.Kartenfehler)) throw fehler;
  res.status(fehler.status).json({ fehler: fehler.message });
};
app.get('/api/konten/:iban/debitkarte', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await debitkarte.lesen(res.locals.kunde.kennung, req.params.iban)); } catch (fehler) { kartenfehler(res, fehler); }
}));
app.put('/api/konten/:iban/debitkarte', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    res.json(await debitkarte.setzen(res.locals.kunde.kennung, req.params.iban, req.body?.status, req.body?.sperrgrund));
  } catch (fehler) { kartenfehler(res, fehler); }
}));

// UC-020: Postfach der angemeldeten Kundin (BR-0085 bis BR-0087); eine Kundenkennung im Aufruf gibt es nicht.
const nachrichtenfehler = (res: express.Response, fehler: unknown) => {
  if (!(fehler instanceof nachrichten.Nachrichtenfehler)) throw fehler;
  res.status(fehler.status).json({ fehler: fehler.message });
};
app.get('/api/nachrichten', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await nachrichten.liste(res.locals.kunde.kennung));
}));
app.patch('/api/nachrichten/:nachrichtId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await nachrichten.oeffnen(res.locals.kunde.kennung, req.params.nachrichtId)); } catch (fehler) { nachrichtenfehler(res, fehler); }
}));
app.patch('/api/nachrichten/:nachrichtId/ungelesen', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { res.json(await nachrichten.ungelesenMarkieren(res.locals.kunde.kennung, req.params.nachrichtId)); } catch (fehler) { nachrichtenfehler(res, fehler); }
}));
app.delete('/api/nachrichten/:nachrichtId', nurAngemeldet('api'), asynchron(async (req, res) => {
  try { await nachrichten.loeschen(res.locals.kunde.kennung, req.params.nachrichtId); res.status(204).end(); } catch (fehler) { nachrichtenfehler(res, fehler); }
}));

// UC-023: persönliche Daten der angemeldeten Kundin lesen und mit TAN ändern (BR-0096, BR-0097); eine Kennung im Aufruf gibt es nicht.
app.get('/api/kunde', nurAngemeldet('api'), asynchron(async (_req, res) => {
  res.json(await kundendaten.lesen(res.locals.kunde.kennung));
}));
app.put('/api/kunde', nurAngemeldet('api'), asynchron(async (req, res) => {
  try {
    res.json(await kundendaten.aendern(res.locals.kunde.kennung, req.body));
  } catch (fehler) {
    if (!(fehler instanceof kundendaten.Kundendatenfehler)) throw fehler;
    res.status(fehler.status).json({ fehler: fehler.message });
  }
}));

// UC-001 A4: ein Rumpf ohne gültiges JSON beim eigenen Kontonamen ist ein leerer Name (400); ohne Sitzung bleibt es 401 (NFR-001).
app.use((fehler: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const parsefehler = (fehler as { type?: string } | null)?.type === 'entity.parse.failed';
  if (!parsefehler || req.method !== 'PUT' || !/^\/api\/konten\/[^/]+\/name$/.test(req.path)) return next(fehler);
  angemeldeterKunde(req).then(kunde => {
    if (!kunde) return res.status(401).json({ fehler: 'Bitte melden Sie sich an.' });
    res.status(400).json({ fehler: NAME_LEER });
  }, next);
});

app.get('/api/version', (_req, res) => res.json({ version: process.env.VERSION ?? 'lokal' }));

if (testbetrieb) {
  // UC-023: Postfachnachrichten der angemeldeten Kundin, älteste zuerst; prüft die Bestätigungsnachricht.
  app.get('/api/test/postfachnachrichten', nurAngemeldet('api'), asynchron(async (_req, res) => {
    res.json(await nachrichten.aeltesteZuerst(res.locals.kunde.kennung));
  }));
  // Demo-Testdaten zurücksetzen: Sitzungen der Demo-Kundinnen beenden, ihre Konten, Umsätze, Empfängervorlagen und Tageslimits auf den Ausgangsstand, keine ausgeführten oder vorgemerkten Aufträge. Lastkunden bleiben.
  // Mit Datenbank: die Demo-Kundinnen löschen und db/002_ausgangsstand.sql neu einspielen.
  app.post('/api/test/reset', asynchron(async (_req, res) => { await demoZuruecksetzen(); res.status(204).end(); }));
  // Lastdaten zurücksetzen: dasselbe nur für die Lastkunden. Demo-Kundinnen bleiben.
  app.post('/api/test/lasttest/reset', asynchron(async (_req, res) => { await lastdatenZuruecksetzen(); res.status(204).end(); }));
}

// Seiten
app.get('/anmelden', asynchron(async (req, res) => {
  if (await angemeldeterKunde(req)) return res.redirect('/finanzstatus');
  res.sendFile(join(oeffentlich, 'anmelden.html'));
}));
app.get('/', (_req, res) => res.redirect('/finanzstatus'));
for (const seite of ['/finanzstatus', '/ueberweisung', '/umsaetze', '/empfaengervorlagen', '/tageslimit', '/dauerauftraege', '/umbuchung', '/vorgemerkte-ueberweisungen', '/debitkarte', '/ausgabenanalyse', '/postfach', '/kontoauszug', '/persoenliche-daten', '/depot', '/wertpapiere', '/wertpapier', '/wertpapierorder']) {
  app.get(seite, nurAngemeldet('seite'), (_req, res) => res.sendFile(join(oeffentlich, 'app.html')));
}

// Datenbank nicht erreichbar (etwa während kernbank-db neu startet): 503, die nächste Anfrage versucht es neu.
// Einen Wert, den Postgres ablehnt, beantwortet der Dienst mit 400 statt 500.
app.use((fehler: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (fehler instanceof DatenbankNichtErreichbar) {
    console.error(`Datenbank nicht erreichbar: ${fehler.message}`);
    return res.status(503).json({ fehler: 'Der Dienst ist vorübergehend nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.' });
  }
  if (fehler instanceof UngueltigerWert) return res.status(400).json({ fehler: 'Die Angaben sind ungültig.' });
  next(fehler);
});

async function starten(): Promise<void> {
  // Mit DATABASE_URL: Schema und Ausgangsstand anlegen (db/*.sql), bevor der Dienst Anfragen annimmt.
  await vorbereiten();
  // Lastkunden lasttest-001 bis lasttest-300, alle mit der PIN aus LASTTEST_PIN (öffentliche Testdaten, Vorgabe in testdaten.ts).
  if (testbetrieb) await lastkundenAnlegen(process.env.LASTTEST_PIN || undefined);
  // Ohne Testbetrieb gibt es keine Lastkunden; stammt die Datenbank aus einem Testbetrieb, fallen sie hier weg.
  else if (mitDatenbank) await lastdatenZuruecksetzen();
  // UC-031 BR-0129: offene Limit-Orders je Kurstakt nachziehen (ausführen, ablaufen lassen oder ablehnen).
  let nachziehenLaeuft = false;
  setInterval(() => {
    if (nachziehenLaeuft) return;
    nachziehenLaeuft = true;
    offeneNachziehen(kundeMitKennung)
      .catch(fehler => console.error(`Offene Orders: ${fehler instanceof Error ? fehler.message : fehler}`))
      .finally(() => { nachziehenLaeuft = false; });
  }, KURSTAKT_MS).unref();
  app.listen(port, () => console.log(`Online-Banking läuft auf Port ${port}${testbetrieb ? ' (Testbetrieb)' : ''}${mitDatenbank ? ' mit Datenbank' : ''}`));
}

starten().catch(fehler => {
  console.error('Start fehlgeschlagen:', fehler instanceof Error ? fehler.message : fehler);
  datenbankBeenden().finally(() => process.exit(1));
});
