/* UC-021 Umbuchung zwischen eigenen Konten: BR-0088 bis BR-0092. Je Kundin im Speicher (ADR-002), kennt kein HTTP. */
import { abfrage, mitDatenbank, transaktion, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { kontoMitIban, umbuchen } from './konten';
import { Auswahl, istDemokunde, Kunde } from './kunden';
import { buchen } from './umsaetze';

export const PAARUNG_FEHLER = 'Eine Umbuchung ist nur zwischen Girokonto und Tagesgeldkonto möglich.';
export const GRENZE_FEHLER = 'Der Betrag übersteigt den verfügbaren Betrag des Quellkontos.';
export const MINDESTBETRAG_FEHLER = 'Der Betrag muss mindestens 0,10 € betragen.';
export const FORMAT_FEHLER = 'Der Auftrag ist ungültig.';
/** Feldregel Umbuchung.betrag: mindestens 0,10 Euro, in Cent. */
const MINDESTBETRAG_CENT = 10;

export interface Umbuchungsauftrag {
  auftragsId: string;
  quellIban: string;
  zielIban: string;
  betrag: number;
}

export interface Umbuchung extends Umbuchungsauftrag {
  waehrung: 'EUR';
  status: 'ausgefuehrt';
  erfasstAm: string;
}

/** Abgelehnter Auftrag mit dem Status, den der Vertrag dafür nennt. */
export class Umbuchungsfehler extends Error {
  constructor(readonly status: 400 | 403 | 422, meldung: string) { super(meldung); }
}

/** BR-0092: ausgeführte Umbuchungen je Kennung der Kundin nach Auftrags-Kennung, getrennt von den Überweisungen. */
const ausgefuehrt = new Map<string, Map<string, Umbuchung>>();

/** Vergisst die ausgeführten Umbuchungen der ausgewählten Kennungen; ohne Auswahl die der Demo-Kundinnen. */
export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  for (const kennung of [...ausgefuehrt.keys()]) if (auswahl(kennung)) ausgefuehrt.delete(kennung);
}

const iban = (wert: unknown) => typeof wert === 'string' ? wert.replace(/\s+/g, '').toUpperCase() : '';

/** Feldregeln der Anfrage (400): Auftrags-Kennung 1..36, IBANs 22 Stellen, Betrag mindestens 0,10 Euro. */
function formatPruefen(eingabe: Record<string, unknown>): Umbuchungsauftrag {
  const { auftragsId, betrag } = eingabe;
  const quellIban = iban(eingabe.quellIban);
  const zielIban = iban(eingabe.zielIban);
  if (typeof auftragsId !== 'string' || auftragsId.length < 1 || auftragsId.length > 36 || quellIban.length !== 22 || zielIban.length !== 22
    || typeof betrag !== 'number' || !Number.isFinite(betrag)) throw new Umbuchungsfehler(400, FORMAT_FEHLER);
  if (Math.round(betrag * 100) < MINDESTBETRAG_CENT) throw new Umbuchungsfehler(400, MINDESTBETRAG_FEHLER);
  return { auftragsId, quellIban, zielIban, betrag: Math.round(betrag * 100) / 100 };
}

/**
 * UC-021 Schritt 4: Prüfreihenfolge Format (400), Wiederholung (200 ohne weitere Prüfung, BR-0092), Zugehörigkeit (403, BR-0088),
 * Kontenpaarung (422, BR-0088), Betragsgrenze (422, BR-0089); dann Salden (BR-0091) und Umsatz je Konto (BR-0090).
 * `neu` ist false, wenn die Kennung dieser Kundin schon ausgeführt war.
 */
export async function ausfuehren(kunde: Pick<Kunde, 'kennung' | 'speichergrenze'>, eingabe: Record<string, unknown>): Promise<{ neu: boolean; umbuchung: Umbuchung }> {
  const auftrag = formatPruefen(eingabe);
  return transaktion(kunde.kennung, () => ausfuehrenAlsTransaktion(kunde, auftrag));
}

/** BR-0092: die schon ausgeführte Umbuchung der Kundin mit dieser Auftrags-Kennung. */
async function fruehere(kennung: string, auftragsId: string): Promise<Umbuchung | undefined> {
  if (!mitDatenbank) return ausgefuehrt.get(kennung)?.get(auftragsId);
  const [z] = await abfrage<{ auftrags_id: string; quell_iban: string; ziel_iban: string; betrag: number; waehrung: 'EUR'; erfasst_am: Date }>(
    'SELECT auftrags_id, quell_iban, ziel_iban, betrag, waehrung, erfasst_am FROM umbuchung WHERE kennung = $1 AND auftrags_id = $2', [kennung, auftragsId]);
  return z && { auftragsId: z.auftrags_id, quellIban: z.quell_iban, zielIban: z.ziel_iban, betrag: z.betrag, waehrung: z.waehrung, status: 'ausgefuehrt', erfasstAm: z.erfasst_am.toISOString() };
}

/** Merkt die ausgeführte Umbuchung; mit Speichergrenze nur die jüngsten so vielen Auftrags-Kennungen. */
async function merken(kunde: Pick<Kunde, 'kennung' | 'speichergrenze'>, u: Umbuchung): Promise<void> {
  if (mitDatenbank) {
    await abfrage(`INSERT INTO umbuchung (kennung, auftrags_id, quell_iban, ziel_iban, betrag, waehrung, status, erfasst_am) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [kunde.kennung, u.auftragsId, u.quellIban, u.zielIban, u.betrag, u.waehrung, u.status, u.erfasstAm]);
    if (kunde.speichergrenze !== undefined) {
      await abfrage('DELETE FROM umbuchung WHERE kennung = $1 AND id NOT IN (SELECT id FROM umbuchung WHERE kennung = $1 ORDER BY id DESC LIMIT $2)',
        [kunde.kennung, kunde.speichergrenze]);
    }
    return;
  }
  let eigene = ausgefuehrt.get(kunde.kennung);
  if (!eigene) ausgefuehrt.set(kunde.kennung, eigene = new Map());
  eigene.set(u.auftragsId, u);
  if (kunde.speichergrenze !== undefined && eigene.size > kunde.speichergrenze) eigene.delete(eigene.keys().next().value!);
}

async function ausfuehrenAlsTransaktion(kunde: Pick<Kunde, 'kennung' | 'speichergrenze'>, auftrag: Umbuchungsauftrag): Promise<{ neu: boolean; umbuchung: Umbuchung }> {
  const frueher = await fruehere(kunde.kennung, auftrag.auftragsId);
  if (frueher) return { neu: false, umbuchung: frueher };
  const quelle = await kontoMitIban(kunde.kennung, auftrag.quellIban);
  const ziel = await kontoMitIban(kunde.kennung, auftrag.zielIban);
  if (!quelle || !ziel) throw new Umbuchungsfehler(403, 'Das Konto gehört nicht zur Kundin.');
  const paar = [quelle.art, ziel.art].sort().join();
  if (quelle.iban === ziel.iban || paar !== 'Girokonto,Tagesgeldkonto') throw new Umbuchungsfehler(422, PAARUNG_FEHLER);
  const cent = Math.round(auftrag.betrag * 100);
  // BR-0089: Girokonto Saldo plus Dispositionsrahmen (wie BR-0004), Tagesgeldkonto der Saldo
  const verfuegbar = quelle.saldo + (quelle.art === 'Girokonto' ? quelle.dispositionsrahmen ?? 0 : 0);
  if (cent > Math.round(verfuegbar * 100)) throw new Umbuchungsfehler(422, GRENZE_FEHLER);
  const { quellSaldo, zielSaldo } = await umbuchen(kunde.kennung, quelle.iban, ziel.iban, cent / 100);
  const umbuchung: Umbuchung = { ...auftrag, betrag: cent / 100, waehrung: 'EUR', status: 'ausgefuehrt', erfasstAm: new Date().toISOString() };
  const umsatz = { buchungstag: umbuchung.erfasstAm.slice(0, 10), gebuchtAm: umbuchung.erfasstAm, verwendungszweck: 'Umbuchung', kategorie: 'Sonstiges' as const };
  await buchen(quelle.iban, { ...umsatz, gegenpartei: ziel.kontoname, betrag: -umbuchung.betrag, saldoDanach: quellSaldo }, kunde.speichergrenze);
  await buchen(ziel.iban, { ...umsatz, gegenpartei: quelle.kontoname, betrag: umbuchung.betrag, saldoDanach: zielSaldo }, kunde.speichergrenze);
  await merken(kunde, umbuchung);
  return { neu: true, umbuchung };
}
