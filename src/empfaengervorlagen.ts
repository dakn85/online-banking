/* UC-004 Empfängervorlagen verwalten: Regeln BR-0013 bis BR-0016 und BR-0018, je Kundin im Speicher (ADR-002). */
import { randomUUID } from 'node:crypto';
import { abfrage, mitDatenbank, transaktion, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { Auswahl, istDemokunde } from './kunden';
import { IBAN_FEHLER, ibanGueltig, ibanNormal } from './ueberweisung';

export interface Empfaengervorlage {
  vorlagenId: string;
  name: string;
  empfaengerIban: string;
  /** BR-0018: fehlt, wenn die Vorlage keinen hat. */
  verwendungszweck?: string;
}

export const HOECHSTZAHL = 50;
export const NAME_FEHLT = 'Der Name der Vorlage fehlt.';
export const NAME_ZU_LANG = 'Der Name der Vorlage darf höchstens 70 Zeichen lang sein.';
export const ZWECK_ZU_LANG = 'Der Verwendungszweck darf höchstens 140 Zeichen lang sein.';
export const NAME_VERGEBEN = 'Eine Vorlage mit diesem Namen gibt es bereits.';
export const HOECHSTZAHL_ERREICHT = 'Sie haben die Höchstzahl von 50 Empfängervorlagen erreicht.';
export const NICHT_GEFUNDEN = 'Diese Empfängervorlage gibt es nicht.';

/** Abgelehnte Anfrage mit dem Status, den der Vertrag nennt. */
export class Vorlagenfehler extends Error {
  constructor(readonly status: 400 | 404 | 409 | 422, meldung: string) { super(meldung); }
}

/** Je Kennung der Kundin ihre Vorlagen (BR-0016); mit Datenbank die Tabelle empfaengervorlage. */
const vorlagen = new Map<string, Empfaengervorlage[]>();

/** Ausgangsstand: jonas.weber hat „Vorlage 1“ bis „Vorlage 50“, damit Höchstzahl und Namenskonflikt prüfbar sind; alle anderen keine. */
const AUSGANGSSTAND: Record<string, () => Empfaengervorlage[]> = {
  'jonas.weber': () => Array.from({ length: HOECHSTZAHL }, (_, i) => ({
    vorlagenId: `jw-${i + 1}`, name: `Vorlage ${i + 1}`, empfaengerIban: 'DE89370400440532013000',
  })),
};

/** Setzt die Vorlagen der ausgewählten Kennungen auf den Ausgangsstand; ohne Auswahl die der Demo-Kundinnen. */
function speicherZuruecksetzen(auswahl: Auswahl): void {
  for (const kennung of [...vorlagen.keys()]) if (auswahl(kennung)) vorlagen.delete(kennung);
  for (const [kennung, erzeugen] of Object.entries(AUSGANGSSTAND)) if (auswahl(kennung)) vorlagen.set(kennung, erzeugen());
}
if (!mitDatenbank) speicherZuruecksetzen(istDemokunde);

export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  speicherZuruecksetzen(auswahl);
}

/** BR-0013: verglichen ohne führende und folgende Leerzeichen und ohne Groß-/Kleinschreibung. */
const vergleichbar = (name: string) => name.trim().toLocaleLowerCase('de-DE');

/** Die Vorlagen der Kundin in der Reihenfolge des Anlegens; im Speicher die gespeicherten Objekte selbst. */
async function eigene(kennung: string): Promise<Empfaengervorlage[]> {
  if (!mitDatenbank) return vorlagen.get(kennung) ?? [];
  const zeilen = await abfrage<{ vorlagen_id: string; name: string; empfaenger_iban: string; verwendungszweck: string | null }>(
    'SELECT vorlagen_id, name, empfaenger_iban, verwendungszweck FROM empfaengervorlage WHERE kennung = $1 ORDER BY id', [kennung]);
  return zeilen.map(z => ({
    vorlagenId: z.vorlagen_id, name: z.name, empfaengerIban: z.empfaenger_iban, ...(z.verwendungszweck !== null ? { verwendungszweck: z.verwendungszweck } : {}),
  }));
}

/** Nach Name aufsteigend. */
export async function liste(kennung: string): Promise<Empfaengervorlage[]> {
  return [...await eigene(kennung)]
    .sort((a, b) => a.name.trim().localeCompare(b.name.trim(), 'de-DE', { numeric: true, sensitivity: 'base' }))
    .map(v => ({ ...v }));
}

function namePruefen(name: unknown): string {
  if (typeof name !== 'string' || !name.trim()) throw new Vorlagenfehler(400, NAME_FEHLT);
  if (name.length > 70) throw new Vorlagenfehler(400, NAME_ZU_LANG);
  return name;
}

/** BR-0018: leer oder nur Leerzeichen heißt kein Verwendungszweck. */
function zweckPruefen(zweck: unknown): string | undefined {
  if (zweck === undefined || zweck === null) return undefined;
  if (typeof zweck !== 'string') throw new Vorlagenfehler(400, ZWECK_ZU_LANG);
  if (!zweck.trim()) return undefined;
  if (zweck.length > 140) throw new Vorlagenfehler(400, ZWECK_ZU_LANG);
  return zweck;
}

/** Anlegen in der Reihenfolge von BR-0015: Pflicht und Format (400), Eindeutigkeit (409), Höchstzahl (422). */
export function anlegen(kennung: string, eingabe: { name?: unknown; empfaengerIban?: unknown; verwendungszweck?: unknown }): Promise<Empfaengervorlage> {
  return transaktion(kennung, () => anlegenAlsTransaktion(kennung, eingabe));
}

async function anlegenAlsTransaktion(kennung: string, eingabe: { name?: unknown; empfaengerIban?: unknown; verwendungszweck?: unknown }): Promise<Empfaengervorlage> {
  const name = namePruefen(eingabe.name);
  if (typeof eingabe.empfaengerIban !== 'string' || !ibanGueltig(eingabe.empfaengerIban)) throw new Vorlagenfehler(400, IBAN_FEHLER);
  const verwendungszweck = zweckPruefen(eingabe.verwendungszweck);
  const bestand = await eigene(kennung);
  if (bestand.some(v => vergleichbar(v.name) === vergleichbar(name))) throw new Vorlagenfehler(409, NAME_VERGEBEN);
  if (bestand.length >= HOECHSTZAHL) throw new Vorlagenfehler(422, HOECHSTZAHL_ERREICHT);
  const vorlage: Empfaengervorlage = {
    vorlagenId: randomUUID(), name, empfaengerIban: ibanNormal(eingabe.empfaengerIban),
    ...(verwendungszweck !== undefined ? { verwendungszweck } : {}),
  };
  if (mitDatenbank) {
    await abfrage('INSERT INTO empfaengervorlage (kennung, vorlagen_id, name, empfaenger_iban, verwendungszweck) VALUES ($1, $2, $3, $4, $5)',
      [kennung, vorlage.vorlagenId, vorlage.name, vorlage.empfaengerIban, vorlage.verwendungszweck ?? null]);
  } else {
    vorlagen.set(kennung, [...bestand, vorlage]);
  }
  return { ...vorlage };
}

async function eigeneVorlage(kennung: string, vorlagenId: string): Promise<Empfaengervorlage> {
  const vorlage = (await eigene(kennung)).find(v => v.vorlagenId === vorlagenId);
  if (!vorlage) throw new Vorlagenfehler(404, NICHT_GEFUNDEN);
  return vorlage;
}

/** BR-0013 beim Umbenennen: Konflikt nur mit einer anderen Vorlage; gespeichert wird die Eingabe. IBAN und Zweck bleiben. */
export function umbenennen(kennung: string, vorlagenId: string, neuerName: unknown): Promise<Empfaengervorlage> {
  return transaktion(kennung, async () => {
    const vorlage = await eigeneVorlage(kennung, vorlagenId);
    const name = namePruefen(neuerName);
    if ((await eigene(kennung)).some(v => v.vorlagenId !== vorlagenId && vergleichbar(v.name) === vergleichbar(name))) throw new Vorlagenfehler(409, NAME_VERGEBEN);
    vorlage.name = name;
    if (mitDatenbank) await abfrage('UPDATE empfaengervorlage SET name = $3 WHERE kennung = $1 AND vorlagen_id = $2', [kennung, vorlagenId, name]);
    return { ...vorlage };
  });
}

/** Löscht endgültig; die Sicherheitsabfrage stellt die Seite (UC-004 A5). */
export async function loeschen(kennung: string, vorlagenId: string): Promise<void> {
  await eigeneVorlage(kennung, vorlagenId);
  if (mitDatenbank) await abfrage('DELETE FROM empfaengervorlage WHERE kennung = $1 AND vorlagen_id = $2', [kennung, vorlagenId]);
  else vorlagen.set(kennung, (await eigene(kennung)).filter(v => v.vorlagenId !== vorlagenId));
}
