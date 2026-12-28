/* Konten je Kundin (C-001: noch kein Kernbanksystem). Jedes Konto gehört genau einer Kennung; jede Abfrage nennt die Kennung der Sitzung.
   Mit Datenbank in der Tabelle konto, sonst im Speicher. */
import { abfrage, mitDatenbank, transaktion, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { Auswahl, istDemokunde } from './kunden';

export type Kontoart = 'Girokonto' | 'Kreditkarte' | 'Tagesgeldkonto';

export interface Konto {
  kontoname: string;
  art: Kontoart;
  iban: string;
  saldo: number;
  waehrung: 'EUR';
  /** BR-0002: nur beim Girokonto, dort Pflicht. */
  dispositionsrahmen?: number;
  /** UC-001 A3: eigener Name der Kundin, 1..60 Zeichen ohne Randleerzeichen; fehlt, solange sie keinen vergeben hat. Nicht im Ausgangsstand. */
  eigenerName?: string;
}

/** Konto, wie es der Finanzstatus liefert: eigenerName immer vorhanden, ohne vergebenen Namen null. */
export type Kontoansicht = Omit<Konto, 'eigenerName'> & { eigenerName: string | null; verfuegbarerBetrag?: number };

/** Demo-Bestand je Kennung, Girokonto zuerst, dann Kreditkarte und Tagesgeldkonto (0,00 Euro, ohne Umsätze). Jonas hat eine eigene Kopie von Lenas Bestand mit eigenen IBANs. */
const DEMO: Record<string, Konto[]> = {
  'lena.hoffmann': [
    { kontoname: 'Girokonto', art: 'Girokonto', iban: 'DE02500105175407324911', saldo: 2145.30, waehrung: 'EUR', dispositionsrahmen: 1000 },
    { kontoname: 'Kreditkarte', art: 'Kreditkarte', iban: 'DE44500105175407325028', saldo: -387.45, waehrung: 'EUR' },
    { kontoname: 'Tagesgeldkonto', art: 'Tagesgeldkonto', iban: 'DE97500105175407324947', saldo: 0, waehrung: 'EUR' },
  ],
  'jonas.weber': [
    { kontoname: 'Girokonto', art: 'Girokonto', iban: 'DE61500105175407325013', saldo: 2145.30, waehrung: 'EUR', dispositionsrahmen: 1000 },
    { kontoname: 'Kreditkarte', art: 'Kreditkarte', iban: 'DE39500105175407325021', saldo: -387.45, waehrung: 'EUR' },
    { kontoname: 'Tagesgeldkonto', art: 'Tagesgeldkonto', iban: 'DE38500105175407325039', saldo: 0, waehrung: 'EUR' },
  ],
  // UC-003 Notizen: Maria Schulz hat nur ein Girokonto, mit 25 Demo-Umsätzen (umsaetze.ts).
  'maria.schulz': [
    { kontoname: 'Girokonto', art: 'Girokonto', iban: 'DE16500105175407325047', saldo: 1850, waehrung: 'EUR', dispositionsrahmen: 1000 },
  ],
};

/** Ausgangsstand je Kennung: die Demo-Kundinnen fest, Lastkunden kommen über `ausgangsstandSetzen` dazu. */
const ausgangsstand = new Map<string, readonly Konto[]>(Object.entries(DEMO));

/** Aktueller Bestand je Kennung. */
const konten = new Map<string, Konto[]>();

function speicherZuruecksetzen(auswahl: Auswahl): void {
  for (const [kennung, bestand] of ausgangsstand) {
    if (auswahl(kennung)) konten.set(kennung, bestand.map(k => ({ ...k })));
  }
}
if (!mitDatenbank) speicherZuruecksetzen(istDemokunde);

/** Setzt die Konten der ausgewählten Kennungen auf ihren Ausgangsstand; ohne Auswahl die Demo-Kundinnen. Mit Datenbank den ganzen Bestand dieser Kundinnen. */
export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  speicherZuruecksetzen(auswahl);
}

/** Legt den Ausgangsstand einer Kennung im Speicher fest und setzt ihre Konten darauf (mit Datenbank legt testdaten.ts die Zeilen an). */
export function ausgangsstandSetzen(kennung: string, bestand: readonly Konto[]): void {
  ausgangsstand.set(kennung, bestand.map(k => ({ ...k })));
  konten.set(kennung, bestand.map(k => ({ ...k })));
}

/** Im Speicher: Kennungen mit Ausgangsstand und ihre aktuellen Konten, für das Zurücksetzen der Umsätze. */
export function kontenImSpeicher(): [string, readonly Konto[]][] {
  return [...ausgangsstand.keys()].map(kennung => [kennung, konten.get(kennung) ?? []]);
}

/** Kennungen mit Konten und ihre IBANs. */
export async function ibansJeKennung(): Promise<[string, string[]][]> {
  if (!mitDatenbank) return [...ausgangsstand.keys()].map(kennung => [kennung, (konten.get(kennung) ?? []).map(k => k.iban)]);
  const je = new Map<string, string[]>();
  for (const { kennung, iban } of await abfrage<{ kennung: string; iban: string }>('SELECT kennung, iban FROM konto ORDER BY id')) {
    je.set(kennung, [...(je.get(kennung) ?? []), iban]);
  }
  return [...je];
}

interface Kontozeile {
  kontoname: string; art: Kontoart; iban: string; saldo: number; waehrung: 'EUR';
  dispositionsrahmen: number | null; eigener_name: string | null;
}

const kontoAus = (z: Kontozeile): Konto => ({
  kontoname: z.kontoname, art: z.art, iban: z.iban, saldo: z.saldo, waehrung: z.waehrung,
  ...(z.dispositionsrahmen !== null ? { dispositionsrahmen: z.dispositionsrahmen } : {}),
  ...(z.eigener_name !== null ? { eigenerName: z.eigener_name } : {}),
});

/** Die Konten der Kundin in der Reihenfolge des Finanzstatus; im Speicher die gespeicherten Objekte selbst. */
async function eigene(kennung: string): Promise<Konto[]> {
  if (!mitDatenbank) return konten.get(kennung) ?? [];
  const zeilen = await abfrage<Kontozeile>(
    'SELECT kontoname, art, iban, saldo, waehrung, dispositionsrahmen, eigener_name FROM konto WHERE kennung = $1 ORDER BY id', [kennung]);
  return zeilen.map(kontoAus);
}

/** Neuer Saldo eines Kontos der Kundin, um `betrag` verändert und auf Cent gerundet; undefined, wenn es das Konto bei ihr nicht gibt. */
async function saldoAendern(kennung: string, iban: string, betrag: number): Promise<number | undefined> {
  if (mitDatenbank) {
    const [zeile] = await abfrage<{ saldo: number }>('UPDATE konto SET saldo = saldo + $3 WHERE kennung = $1 AND iban = $2 RETURNING saldo', [kennung, iban, betrag]);
    return zeile?.saldo;
  }
  const konto = (await eigene(kennung)).find(k => k.iban === iban);
  if (!konto) return undefined;
  konto.saldo = runden(konto.saldo + betrag);
  return konto.saldo;
}

/** Ein Girokonto ohne Dispositionsrahmen ist ein Datenfehler (Vertrag: 500). Die Meldung landet im Log und nennt nur Ort und Art, keinen Kontobezug (PK-9). */
export class Datenfehler extends Error {}

const runden = (betrag: number) => Math.round(betrag * 100) / 100;

/** Ein Konto für den Finanzstatus: verfügbarer Betrag beim Girokonto (BR-0002), eigener Name oder null (UC-001 Schritt 5). */
function ansicht(k: Konto): Kontoansicht {
  const basis = { ...k, eigenerName: k.eigenerName ?? null };
  if (k.art !== 'Girokonto') return basis;
  if (k.dispositionsrahmen === undefined) throw new Datenfehler('Finanzstatus: Girokonto ohne Dispositionsrahmen');
  return { ...basis, verfuegbarerBetrag: runden(k.saldo + k.dispositionsrahmen) };
}

/** UC-001: Konten der Kundin mit verfügbarem Betrag (BR-0002) und Gesamtvermögen (BR-0001). */
export async function finanzstatus(kennung: string): Promise<{ gesamtvermoegen: number; konten: Kontoansicht[] }> {
  const bestand = await eigene(kennung);
  return {
    gesamtvermoegen: runden(bestand.reduce((summe, k) => summe + k.saldo, 0)),
    konten: bestand.map(ansicht),
  };
}

export const NAME_LEER = 'Bitte geben Sie den eigenen Namen an.';
export const NAME_LAENGE = 'Der eigene Name darf höchstens 60 Zeichen lang sein.';
export const IBAN_LAENGE = 'Die IBAN muss 22 Zeichen lang sein.';
export const KONTO_FEHLT = 'Das Konto wurde nicht gefunden.';
/** Konto.eigenerName: Länge 1..60 nach dem Entfernen der Randleerzeichen. */
export const NAME_MAX = 60;

/** Abgelehnter eigener Name mit dem Status, den der Vertrag dafür nennt. */
export class Namensfehler extends Error {
  constructor(readonly status: 400 | 404, meldung: string) { super(meldung); }
}

/**
 * UC-001 A3 bis A5, BR-0108: setzt oder ändert den eigenen Namen eines Kontos der Kundin; unverändert speichern ist erlaubt.
 * Prüfreihenfolge IBAN-Länge (400), Konto unter der Kennung (404), Name leer oder länger als 60 Zeichen (400).
 * Kontoname, Art, IBAN und Saldo bleiben unverändert; zwei Konten dürfen denselben eigenen Namen tragen.
 */
export async function eigenenNamenSetzen(kennung: string, iban: string, eigenerName: unknown): Promise<Kontoansicht> {
  const gesucht = iban.replace(/\s+/g, '').toUpperCase();
  if (gesucht.length !== 22) throw new Namensfehler(400, IBAN_LAENGE);
  const konto = (await eigene(kennung)).find(k => k.iban === gesucht);
  if (!konto) throw new Namensfehler(404, KONTO_FEHLT);
  const name = typeof eigenerName === 'string' ? eigenerName.trim() : '';
  if (!name) throw new Namensfehler(400, NAME_LEER);
  if ([...name].length > NAME_MAX) throw new Namensfehler(400, NAME_LAENGE);
  konto.eigenerName = name;
  if (mitDatenbank) await abfrage('UPDATE konto SET eigener_name = $3 WHERE kennung = $1 AND iban = $2', [kennung, gesucht, name]);
  return ansicht(konto);
}

/** BR-0007: das Girokonto der Kundin mit dieser IBAN, sonst nichts. */
export async function girokonto(kennung: string, iban: string): Promise<(Konto & { dispositionsrahmen: number }) | undefined> {
  const konto = (await eigene(kennung)).find(k => k.art === 'Girokonto' && k.iban === iban);
  return konto && konto.dispositionsrahmen !== undefined ? konto as Konto & { dispositionsrahmen: number } : undefined;
}

/** BR-0011: ein Konto der Kundin mit dieser IBAN (Leerzeichen zählen nicht), sonst nichts; fremde Konten gibt es für sie nicht. */
export async function kontoMitIban(kennung: string, iban: string): Promise<Konto | undefined> {
  const gesucht = iban.replace(/\s+/g, '').toUpperCase();
  const konto = (await eigene(kennung)).find(k => k.iban === gesucht);
  return konto && { ...konto };
}

/** BR-0006: den Saldo eines Kontos der Kundin um den Betrag mindern. */
export async function belasten(kennung: string, iban: string, betrag: number): Promise<void> {
  if (await saldoAendern(kennung, iban, -betrag) === undefined) throw new Error('Belastung: Konto gehört nicht zur Kundin');
}

/** BR-0095: den Saldo eines Kontos der Kundin um den Betrag erhöhen; gibt den neuen Saldo zurück. */
export async function gutschreiben(kennung: string, iban: string, betrag: number): Promise<number> {
  const saldo = await saldoAendern(kennung, iban, betrag);
  if (saldo === undefined) throw new Error('Gutschrift: Konto gehört nicht zur Kundin');
  return saldo;
}

/** Nur für Tests: Konten einer Kennung setzen, ohne den Ausgangsstand zu ändern. Mit Datenbank fallen dabei ihre Umsätze und Karten weg. */
export async function kontenSetzen(kennung: string, neu: Konto[]): Promise<void> {
  if (!mitDatenbank) {
    konten.set(kennung, neu.map(k => ({ ...k })));
    return;
  }
  await transaktion(kennung, async () => {
    await abfrage('DELETE FROM konto WHERE kennung = $1', [kennung]);
    for (const k of neu) {
      await abfrage('INSERT INTO konto (iban, kennung, kontoname, art, saldo, waehrung, dispositionsrahmen, eigener_name) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [k.iban, kennung, k.kontoname, k.art, k.saldo, k.waehrung, k.dispositionsrahmen ?? null, k.eigenerName ?? null]);
    }
  });
}

/** BR-0091: Saldo des Quellkontos mindern und Saldo des Zielkontos erhöhen, beides zusammen. Beide Konten gehören der Kundin (BR-0088). */
export async function umbuchen(kennung: string, quellIban: string, zielIban: string, betrag: number): Promise<{ quellSaldo: number; zielSaldo: number }> {
  const bestand = await eigene(kennung);
  if (quellIban === zielIban || !bestand.some(k => k.iban === quellIban) || !bestand.some(k => k.iban === zielIban)) {
    throw new Error('Umbuchung: Konten gehören nicht zur Kundin');
  }
  return transaktion(kennung, async () => ({
    quellSaldo: (await saldoAendern(kennung, quellIban, -betrag))!,
    zielSaldo: (await saldoAendern(kennung, zielIban, betrag))!,
  }));
}
