/* Wertpapierorder erfassen (UC-031, BR-0126 bis BR-0132): Prüfung mit Kostenvorschau, Anlegen genau einmal je Auftrags-Kennung, Ausführung einer
   Market-Order sofort und einer Limit-Order, sobald der Kurs das Limit erreicht; Buchung im Girokonto und im Depot.
   Orders mit Datenbank in der Tabelle wertpapierorder, sonst im Speicher. Kennt kein HTTP. */
import { abfrage, mitDatenbank, transaktion } from './datenbank';
import { abgeben, bestandVon, zukaufen } from './depot';
import { belasten, finanzstatus, girokonto, gutschreiben } from './konten';
import { Auswahl, Kunde, istDemokunde } from './kunden';
import { buchen } from './umsaetze';
import { heute } from './ueberweisung';
import { Wertpapier, geldBrief, kursstand, wertpapier } from './wertpapiere';

export type Richtung = 'Kauf' | 'Verkauf';
export type Orderart = 'Market' | 'Limit';
export type Handelsplatz = 'Börse' | 'Direkthandel';
export type Orderstatus = 'ausgeführt' | 'offen' | 'abgelaufen' | 'abgelehnt';

/** Was die Kundin in der Ordermaske angibt. */
export interface Ordereingabe {
  isin: string;
  richtung: Richtung;
  stueck: number;
  orderart: Orderart;
  limit?: number | null;
  /** Letzter Tag der Gültigkeit (JJJJ-MM-TT); bei Market und „Heute“ der heutige Tag. */
  gueltigBis?: string | null;
  handelsplatz: Handelsplatz;
}

export interface Ordervorschau {
  wertpapier: Wertpapier;
  richtung: Richtung;
  stueck: number;
  orderart: Orderart;
  limit: number | null;
  gueltigBis: string;
  handelsplatz: Handelsplatz;
  /** Kurs, mit dem der Kurswert gerechnet ist: Brief- oder Geldkurs bei Market, das Limit bei Limit. */
  kurs: number;
  kurswert: number;
  provision: number;
  handelsplatzentgelt: number;
  kosten: number;
  gesamtbetrag: number;
  verrechnungskonto: string;
}

export interface Order extends Ordervorschau {
  auftragsId: string;
  status: Orderstatus;
  ausfuehrungskurs: number | null;
  erfasstAm: string;
  ausgefuehrtAm: string | null;
}

export const STUECK_MAX = 10_000;
export const GUELTIG_TAGE_MAX = 90;
const PROVISION_SATZ = 0.0025;
const PROVISION_MIN = 4.90;
const PROVISION_MAX = 29.90;
const ENTGELT: Record<Handelsplatz, number> = { 'Börse': 1.50, Direkthandel: 0 };

export const STUECK_FEHLER = 'Bitte geben Sie eine ganze Stückzahl von 1 bis 10.000 ein.';
export const LIMIT_FEHLER = 'Bitte geben Sie ein Limit größer 0 mit höchstens zwei Nachkommastellen ein.';
export const GUELTIGKEIT_FEHLER = 'Die Gültigkeit muss zwischen heute und 90 Tagen ab heute liegen.';
export const DECKUNG_FEHLER = 'Der Gesamtbetrag übersteigt den verfügbaren Betrag des Verrechnungskontos.';
export const BESTAND_FEHLER = 'Die Stückzahl übersteigt Ihren verkaufbaren Bestand.';
export const ERLOES_FEHLER = 'Der Verkaufserlös deckt die Kosten nicht.';
export const ANGEBOT_FEHLER = 'Das Wertpapier gehört nicht zum festen Angebot.';
export const ANGABE_FEHLER = 'Bitte prüfen Sie Richtung, Orderart und Handelsplatz.';
/** BR-NEU1: Grenze für den Kurswert einer Wertpapierorder in Euro; genau 250.000 € sind zulässig. */
export const AUFTRAGSWERT_MAX = 250_000;
export const AUFTRAGSWERT_FEHLER = 'Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt.';

export class Orderfehler extends Error {
  constructor(readonly status: 400 | 404 | 422, meldung: string, readonly feld?: string) {
    super(meldung);
  }
}

const runden = (wert: number) => Math.round(wert * 100) / 100;

/** Orderprovision 0,25 % des Kurswerts, mindestens 4,90 €, höchstens 29,90 €, plus Handelsplatzentgelt. */
export function kostenVon(kurswert: number, handelsplatz: Handelsplatz) {
  const provision = runden(Math.min(PROVISION_MAX, Math.max(PROVISION_MIN, kurswert * PROVISION_SATZ)));
  const handelsplatzentgelt = ENTGELT[handelsplatz];
  return { provision, handelsplatzentgelt, kosten: runden(provision + handelsplatzentgelt) };
}

/** Kalendertag JJJJ-MM-TT plus Tage, ohne Zeitzone. */
function tagPlus(tag: string, tage: number): string {
  const [j, m, t] = tag.split('-').map(Number);
  return new Date(Date.UTC(j, m - 1, t + tage)).toISOString().slice(0, 10);
}

/** Feldregeln der Eingabe; gibt die bereinigte Eingabe zurück. */
function eingabePruefen(e: Ordereingabe, jetzt: number) {
  const papier = wertpapier(String(e.isin ?? '').toUpperCase());
  if (!papier) throw new Orderfehler(404, ANGEBOT_FEHLER, 'isin');
  if (!['Kauf', 'Verkauf'].includes(e.richtung) || !['Market', 'Limit'].includes(e.orderart) || !(e.handelsplatz in ENTGELT)) {
    throw new Orderfehler(400, ANGABE_FEHLER);
  }
  const stueck = Number(e.stueck);
  if (!Number.isInteger(stueck) || stueck < 1 || stueck > STUECK_MAX) throw new Orderfehler(400, STUECK_FEHLER, 'stueck');
  const heuteTag = heute(new Date(jetzt));
  let limit: number | null = null;
  let gueltigBis = heuteTag;
  if (e.orderart === 'Limit') {
    limit = Number(e.limit);
    // größer 0 und höchstens zwei Nachkommastellen (Gleitkomma-Rest unter einem Millionstel Cent zählt nicht)
    if (!(limit > 0) || Math.abs(limit * 100 - Math.round(limit * 100)) > 1e-6) throw new Orderfehler(400, LIMIT_FEHLER, 'limit');
    limit = runden(limit);
    gueltigBis = e.gueltigBis ? String(e.gueltigBis) : heuteTag;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(gueltigBis) || gueltigBis < heuteTag || gueltigBis > tagPlus(heuteTag, GUELTIG_TAGE_MAX)) {
      throw new Orderfehler(400, GUELTIGKEIT_FEHLER, 'gueltigBis');
    }
  }
  return { papier, stueck, limit, gueltigBis, richtung: e.richtung, orderart: e.orderart, handelsplatz: e.handelsplatz };
}

/** Das Girokonto der Kundin: ihr Verrechnungskonto. */
async function verrechnungskonto(kennung: string) {
  const giro = (await finanzstatus(kennung)).konten.find(k => k.art === 'Girokonto');
  if (!giro) throw new Orderfehler(422, 'Zu Ihrem Depot gibt es kein Girokonto als Verrechnungskonto.');
  return (await girokonto(kennung, giro.iban))!;
}

// ------------------------------------------------------------------ Speicher und Datenbank

const imSpeicher = new Map<string, Order[]>();

interface Orderzeile {
  auftrags_id: string; isin: string; richtung: Richtung; stueck: number; orderart: Orderart; limit_kurs: number | null;
  gueltig_bis: string; handelsplatz: Handelsplatz; kurs: number; kurswert: number; provision: number; handelsplatzentgelt: number;
  kosten: number; gesamtbetrag: number; verrechnungskonto: string; status: Orderstatus; ausfuehrungskurs: number | null;
  erfasst_am: Date | string; ausgefuehrt_am: Date | string | null; kennung?: string;
}

const SPALTEN = `auftrags_id, isin, richtung, stueck, orderart, limit_kurs, to_char(gueltig_bis, 'YYYY-MM-DD') AS gueltig_bis, handelsplatz, kurs,
  kurswert, provision, handelsplatzentgelt, kosten, gesamtbetrag, verrechnungskonto, status, ausfuehrungskurs, erfasst_am, ausgefuehrt_am`;

const iso = (wert: Date | string | null) => (wert === null ? null : new Date(wert).toISOString());
const zahlOderNull = (wert: number | string | null) => (wert === null ? null : Number(wert));

function orderAus(z: Orderzeile): Order {
  return {
    auftragsId: z.auftrags_id, wertpapier: wertpapier(z.isin)!, richtung: z.richtung, stueck: Number(z.stueck), orderart: z.orderart,
    limit: zahlOderNull(z.limit_kurs), gueltigBis: z.gueltig_bis, handelsplatz: z.handelsplatz, kurs: Number(z.kurs),
    kurswert: Number(z.kurswert), provision: Number(z.provision), handelsplatzentgelt: Number(z.handelsplatzentgelt),
    kosten: Number(z.kosten), gesamtbetrag: Number(z.gesamtbetrag), verrechnungskonto: z.verrechnungskonto, status: z.status,
    ausfuehrungskurs: zahlOderNull(z.ausfuehrungskurs), erfasstAm: iso(z.erfasst_am)!, ausgefuehrtAm: iso(z.ausgefuehrt_am),
  };
}

async function orderMit(kennung: string, auftragsId: string): Promise<Order | undefined> {
  if (!mitDatenbank) return imSpeicher.get(kennung)?.find(o => o.auftragsId === auftragsId);
  const [z] = await abfrage<Orderzeile>(`SELECT ${SPALTEN} FROM wertpapierorder WHERE kennung = $1 AND auftrags_id = $2`, [kennung, auftragsId]);
  return z && orderAus(z);
}

/** Die Orders der Kundin, neueste zuerst. */
export async function ordersVon(kennung: string): Promise<Order[]> {
  if (!mitDatenbank) return [...(imSpeicher.get(kennung) ?? [])].reverse().map(o => ({ ...o }));
  return (await abfrage<Orderzeile>(`SELECT ${SPALTEN} FROM wertpapierorder WHERE kennung = $1 ORDER BY id DESC`, [kennung])).map(orderAus);
}

async function speichern(kennung: string, o: Order): Promise<void> {
  if (!mitDatenbank) {
    let liste = imSpeicher.get(kennung);
    if (!liste) imSpeicher.set(kennung, liste = []);
    liste.push(o);
    return;
  }
  await abfrage(`INSERT INTO wertpapierorder (kennung, auftrags_id, isin, richtung, stueck, orderart, limit_kurs, gueltig_bis, handelsplatz, kurs,
      kurswert, provision, handelsplatzentgelt, kosten, gesamtbetrag, verrechnungskonto, status, ausfuehrungskurs, erfasst_am, ausgefuehrt_am)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
  [kennung, o.auftragsId, o.wertpapier.isin, o.richtung, o.stueck, o.orderart, o.limit, o.gueltigBis, o.handelsplatz, o.kurs,
    o.kurswert, o.provision, o.handelsplatzentgelt, o.kosten, o.gesamtbetrag, o.verrechnungskonto, o.status, o.ausfuehrungskurs, o.erfasstAm, o.ausgefuehrtAm]);
}

async function aendern(kennung: string, o: Order): Promise<void> {
  if (!mitDatenbank) {
    const liste = imSpeicher.get(kennung) ?? [];
    const i = liste.findIndex(x => x.auftragsId === o.auftragsId);
    if (i >= 0) liste[i] = o;
    return;
  }
  await abfrage(`UPDATE wertpapierorder SET status = $3, ausfuehrungskurs = $4, ausgefuehrt_am = $5, kurswert = $6, provision = $7,
      handelsplatzentgelt = $8, kosten = $9, gesamtbetrag = $10 WHERE kennung = $1 AND auftrags_id = $2`,
  [kennung, o.auftragsId, o.status, o.ausfuehrungskurs, o.ausgefuehrtAm, o.kurswert, o.provision, o.handelsplatzentgelt, o.kosten, o.gesamtbetrag]);
}

/** Setzt die Orders der ausgewählten Kennungen zurück (im Speicher; mit Datenbank fallen sie mit der Kundin weg). */
export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return;
  for (const kennung of [...imSpeicher.keys()]) if (auswahl(kennung)) imSpeicher.delete(kennung);
}

/** Kennungen mit mindestens einer offenen Order. */
async function kennungenMitOffenen(): Promise<string[]> {
  if (!mitDatenbank) return [...imSpeicher].filter(([, liste]) => liste.some(o => o.status === 'offen')).map(([k]) => k);
  return (await abfrage<{ kennung: string }>("SELECT DISTINCT kennung FROM wertpapierorder WHERE status = 'offen'")).map(z => z.kennung);
}

// ------------------------------------------------------------------ Prüfen, Anlegen, Ausführen

/** Stücke, die in offenen Verkaufsorders der Kundin für dieses Wertpapier gebunden sind. */
async function gebundeneStuecke(kennung: string, isin: string): Promise<number> {
  return (await ordersVon(kennung)).filter(o => o.status === 'offen' && o.richtung === 'Verkauf' && o.wertpapier.isin === isin)
    .reduce((summe, o) => summe + o.stueck, 0);
}

/** Werte zu einem Kurs: Kurswert, Kosten und Gesamtbetrag (Kauf plus, Verkauf minus Kosten). */
function betraege(richtung: Richtung, stueck: number, kurs: number, handelsplatz: Handelsplatz) {
  const kurswert = runden(stueck * kurs);
  const k = kostenVon(kurswert, handelsplatz);
  return { kurswert, ...k, gesamtbetrag: runden(richtung === 'Kauf' ? kurswert + k.kosten : kurswert - k.kosten) };
}

/** Deckung (Kauf) oder Bestand und Erlös (Verkauf) zum Gesamtbetrag; `ohne` lässt eine offene Order selbst aus der Bindung. */
async function deckungPruefen(kennung: string, richtung: Richtung, isin: string, stueck: number, gesamtbetrag: number, ohne = 0) {
  if (richtung === 'Kauf') {
    const konto = await verrechnungskonto(kennung);
    if (Math.round(gesamtbetrag * 100) > Math.round((konto.saldo + konto.dispositionsrahmen) * 100)) throw new Orderfehler(422, DECKUNG_FEHLER, 'stueck');
    return;
  }
  const im = (await bestandVon(kennung)).find(b => b.isin === isin)?.stueck ?? 0;
  if (stueck > Number(im) - (await gebundeneStuecke(kennung, isin)) + ohne) throw new Orderfehler(422, BESTAND_FEHLER, 'stueck');
  // Ein Verkauf bringt eine Gutschrift: deckt der Kurswert die Kosten nicht, würde er das Girokonto belasten.
  if (gesamtbetrag <= 0) throw new Orderfehler(422, ERLOES_FEHLER, 'stueck');
}

/** „Weiter“: prüft die Angaben und rechnet Kurswert, Kosten und Gesamtbetrag zum aktuellen Kurs. */
export async function pruefen(kennung: string, eingabe: Ordereingabe, jetzt = Date.now()): Promise<Ordervorschau> {
  const e = eingabePruefen(eingabe, jetzt);
  const stand = kursstand(e.papier.isin, jetzt)!;
  const { geld, brief } = geldBrief(stand.kurs, e.papier.art);
  const kurs = e.orderart === 'Limit' ? e.limit! : e.richtung === 'Kauf' ? brief : geld;
  const b = betraege(e.richtung, e.stueck, kurs, e.handelsplatz);
  // Höchstbetrag: Die Bank lehnt einen Auftrag ab, dessen Kurswert die Grenze überschreitet.
  if (Math.round(b.kurswert * 100) > AUFTRAGSWERT_MAX * 100) {
    throw new Orderfehler(422, AUFTRAGSWERT_FEHLER, 'stueck');
  }
  await deckungPruefen(kennung, e.richtung, e.papier.isin, e.stueck, b.gesamtbetrag);
  const konto = await verrechnungskonto(kennung);
  return {
    wertpapier: e.papier, richtung: e.richtung, stueck: e.stueck, orderart: e.orderart, limit: e.limit, gueltigBis: e.gueltigBis,
    handelsplatz: e.handelsplatz, kurs, ...b, verrechnungskonto: konto.iban,
  };
}

/** Ausführungskurs, wenn die Order zum aktuellen Kurs ausführbar ist, sonst undefined. */
function ausfuehrbar(o: Pick<Order, 'wertpapier' | 'richtung' | 'orderart' | 'limit'>, jetzt: number): number | undefined {
  const stand = kursstand(o.wertpapier.isin, jetzt)!;
  const { geld, brief } = geldBrief(stand.kurs, o.wertpapier.art);
  if (o.richtung === 'Kauf') return o.orderart === 'Market' || brief <= o.limit! ? brief : undefined;
  return o.orderart === 'Market' || geld >= o.limit! ? geld : undefined;
}

/** Bucht die Ausführung zum Kurs: Umsatz im Girokonto, Position im Depot. Läuft in der Transaktion der Kundin. */
async function buchenZum(kunde: Pick<Kunde, 'kennung' | 'speichergrenze'>, o: Order, kurs: number, jetzt: number): Promise<Order> {
  const b = betraege(o.richtung, o.stueck, kurs, o.handelsplatz);
  const konto = await verrechnungskonto(kunde.kennung);
  if (o.richtung === 'Kauf') {
    await belasten(kunde.kennung, konto.iban, b.gesamtbetrag);
    await zukaufen(kunde.kennung, o.wertpapier.isin, o.stueck, kurs);
  } else {
    await gutschreiben(kunde.kennung, konto.iban, b.gesamtbetrag);
    await abgeben(kunde.kennung, o.wertpapier.isin, o.stueck);
  }
  const gebuchtAm = new Date(jetzt).toISOString();
  const kursText = kurs.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  await buchen(konto.iban, {
    buchungstag: gebuchtAm.slice(0, 10), gebuchtAm, gegenpartei: o.richtung === 'Kauf' ? 'Wertpapierkauf' : 'Wertpapierverkauf',
    verwendungszweck: `${o.wertpapier.name}, ${o.stueck} Stück zu ${kursText} €`,
    betrag: o.richtung === 'Kauf' ? -b.gesamtbetrag : b.gesamtbetrag, kategorie: 'Sonstiges',
    saldoDanach: (await girokonto(kunde.kennung, konto.iban))!.saldo,
  }, kunde.speichergrenze);
  return { ...o, ...b, status: 'ausgeführt', ausfuehrungskurs: kurs, ausgefuehrtAm: gebuchtAm };
}

/**
 * „Bestätigen“: legt die Order genau einmal an (gleiche Auftrags-Kennung liefert die vorhandene, `neu` false),
 * prüft dabei erneut und führt sie aus, wenn der Kurs es zulässt; sonst bleibt sie offen.
 */
export function bestaetigen(kunde: Pick<Kunde, 'kennung' | 'speichergrenze'>, auftragsId: string, eingabe: Ordereingabe, jetzt = Date.now()): Promise<{ neu: boolean; order: Order }> {
  return transaktion(kunde.kennung, async () => {
    const frueher = await orderMit(kunde.kennung, auftragsId);
    if (frueher) return { neu: false, order: frueher };
    const vorschau = await pruefen(kunde.kennung, eingabe, jetzt);
    let order: Order = { ...vorschau, auftragsId, status: 'offen', ausfuehrungskurs: null, erfasstAm: new Date(jetzt).toISOString(), ausgefuehrtAm: null };
    const kurs = ausfuehrbar(order, jetzt);
    if (kurs !== undefined) {
      // Zum Ausführungskurs neu gerechnet: Er kann sich seit der Prüfung (Takt) bewegt haben; die Deckung gilt für diesen Betrag.
      const b = betraege(order.richtung, order.stueck, kurs, order.handelsplatz);
      await deckungPruefen(kunde.kennung, order.richtung, order.wertpapier.isin, order.stueck, b.gesamtbetrag);
      order = await buchenZum(kunde, order, kurs, jetzt);
    }
    await speichern(kunde.kennung, order);
    return { neu: true, order };
  });
}

/**
 * Offene Orders nachziehen (jeder Kurstakt): abgelaufene schließen, ausführbare zum aktuellen Kurs ausführen;
 * reicht die Deckung oder der Bestand dann nicht mehr, ist die Order abgelehnt.
 */
export async function offeneNachziehen(kunden: (kennung: string) => Promise<Pick<Kunde, 'kennung' | 'speichergrenze'> | undefined>, jetzt = Date.now()): Promise<number> {
  const heuteTag = heute(new Date(jetzt));
  let geaendert = 0;
  for (const kennung of await kennungenMitOffenen()) {
    const offen = (await ordersVon(kennung)).filter(o => o.status === 'offen').reverse();
    if (!offen.length) continue;
    const kunde = await kunden(kennung);
    if (!kunde) continue;
    await transaktion(kennung, async () => {
      for (const alt of offen) {
        const o = await orderMit(kennung, alt.auftragsId);
        if (!o || o.status !== 'offen') continue;
        if (o.gueltigBis < heuteTag) { await aendern(kennung, { ...o, status: 'abgelaufen' }); geaendert++; continue; }
        const kurs = ausfuehrbar(o, jetzt);
        if (kurs === undefined) continue;
        const b = betraege(o.richtung, o.stueck, kurs, o.handelsplatz);
        try {
          await deckungPruefen(kennung, o.richtung, o.wertpapier.isin, o.stueck, b.gesamtbetrag, o.richtung === 'Verkauf' ? o.stueck : 0);
        } catch (fehler) {
          if (!(fehler instanceof Orderfehler)) throw fehler;
          await aendern(kennung, { ...o, status: 'abgelehnt' });
          geaendert++;
          continue;
        }
        await aendern(kennung, await buchenZum(kunde, o, kurs, jetzt));
        geaendert++;
      }
    });
  }
  return geaendert;
}
