/* UC-018 Debitkarte sperren und entsperren: BR-0081, BR-0082. Je Kundin im Speicher (ADR-002), kennt kein HTTP. */
import { abfrage, mitDatenbank, transaktion, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { girokonto } from './konten';
import { Auswahl, istDemokunde } from './kunden';

export type Kartenstatus = 'aktiv' | 'vorübergehend gesperrt' | 'endgültig gesperrt';
export type Sperrgrund = 'Verlust' | 'Diebstahl';

export interface Debitkarte {
  kartennummerMaskiert: string;
  status: Kartenstatus;
  /** Nur bei Status endgültig gesperrt. */
  sperrgrund?: Sperrgrund;
}

/** Fehler mit HTTP-Status und Satz für die Kundin: 400, 404 oder 409. */
export class Kartenfehler extends Error {
  constructor(readonly status: 400 | 404 | 409, message: string) { super(message); }
}

export const KEINE_KARTE = 'Zu diesem Konto gibt es keine Debitkarte.';
export const SPERRGRUND_FEHLER = 'Bitte wählen Sie den Sperrgrund Verlust oder Diebstahl.';
const STATUS: readonly string[] = ['aktiv', 'vorübergehend gesperrt', 'endgültig gesperrt'];
const GRUENDE: readonly string[] = ['Verlust', 'Diebstahl'];

/** Ausgangsstand der Demo-Kundinnen: eine aktive Karte zum Girokonto. */
const AUSGANGSSTAND: Record<string, string> = { 'lena.hoffmann': '**** 4821', 'jonas.weber': '**** 7305' };

/** Je Kennung die Karte zu ihrem Girokonto; mit Datenbank die Tabelle debitkarte, je IBAN des Girokontos. */
const karten = new Map<string, Debitkarte>();

function speicherZuruecksetzen(auswahl: Auswahl): void {
  for (const [kennung, nummer] of Object.entries(AUSGANGSSTAND)) {
    if (auswahl(kennung)) karten.set(kennung, { kartennummerMaskiert: nummer, status: 'aktiv' });
  }
}
if (!mitDatenbank) speicherZuruecksetzen(istDemokunde);

export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  speicherZuruecksetzen(auswahl);
}

/** BR-0082: die Karte zum Girokonto der Kundin mit dieser IBAN, sonst 404; im Speicher das gespeicherte Objekt selbst. */
async function karteZu(kennung: string, iban: string): Promise<{ iban: string; karte: Debitkarte }> {
  const normal = String(iban).replace(/\s+/g, '').toUpperCase();
  let karte = mitDatenbank ? undefined : karten.get(kennung);
  if (mitDatenbank) {
    const [z] = await abfrage<{ kartennummer_maskiert: string; status: Kartenstatus; sperrgrund: Sperrgrund | null }>(
      'SELECT kartennummer_maskiert, status, sperrgrund FROM debitkarte WHERE iban = $1', [normal]);
    karte = z && { kartennummerMaskiert: z.kartennummer_maskiert, status: z.status, ...(z.sperrgrund ? { sperrgrund: z.sperrgrund } : {}) };
  }
  if (!karte || !(await girokonto(kennung, normal))) throw new Kartenfehler(404, KEINE_KARTE);
  return { iban: normal, karte };
}

export async function lesen(kennung: string, iban: string): Promise<Debitkarte> {
  return { ...(await karteZu(kennung, iban)).karte };
}

/** BR-0081: Meldung, wenn die Aktion im Status nicht zulässig ist; sonst undefined. */
function unzulaessig(von: Kartenstatus, ziel: Kartenstatus): string | undefined {
  if (von === 'endgültig gesperrt') {
    return ziel === 'aktiv' ? 'Die Debitkarte ist endgültig gesperrt und lässt sich nicht entsperren.'
      : ziel === 'vorübergehend gesperrt' ? 'Die Debitkarte ist endgültig gesperrt und lässt sich nicht vorübergehend sperren.'
      : 'Die Debitkarte ist bereits endgültig gesperrt.';
  }
  if (von === 'aktiv' && ziel === 'aktiv') return 'Die Debitkarte ist nicht gesperrt.';
  if (von === 'vorübergehend gesperrt' && ziel === 'vorübergehend gesperrt') return 'Die Debitkarte ist bereits vorübergehend gesperrt.';
  return undefined;
}

/** Prüfreihenfolge: Konto (404), Format von Zielstatus und, nur bei endgültig gesperrt, Sperrgrund (400), Statuswechsel (409). */
export function setzen(kennung: string, iban: string, ziel: unknown, sperrgrund?: unknown): Promise<Debitkarte> {
  return transaktion(kennung, () => setzenAlsTransaktion(kennung, iban, ziel, sperrgrund));
}

async function setzenAlsTransaktion(kennung: string, iban: string, ziel: unknown, sperrgrund?: unknown): Promise<Debitkarte> {
  const { iban: girokontoIban, karte } = await karteZu(kennung, iban);
  if (typeof ziel !== 'string' || !STATUS.includes(ziel)) throw new Kartenfehler(400, 'Der Zielstatus ist ungültig.');
  const zielstatus = ziel as Kartenstatus;
  if (zielstatus === 'endgültig gesperrt' && (typeof sperrgrund !== 'string' || !GRUENDE.includes(sperrgrund))) {
    throw new Kartenfehler(400, SPERRGRUND_FEHLER);
  }
  const meldung = unzulaessig(karte.status, zielstatus);
  if (meldung) throw new Kartenfehler(409, meldung);
  karte.status = zielstatus;
  if (zielstatus === 'endgültig gesperrt') karte.sperrgrund = sperrgrund as Sperrgrund;
  else delete karte.sperrgrund;
  if (mitDatenbank) {
    await abfrage('UPDATE debitkarte SET status = $2, sperrgrund = $3 WHERE iban = $1', [girokontoIban, karte.status, karte.sperrgrund ?? null]);
  }
  return { ...karte };
}
