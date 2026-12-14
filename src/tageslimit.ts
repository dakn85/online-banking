/* UC-015 Tageslimit für Überweisungen festlegen: BR-0070, je Kundin im Speicher (ADR-002). Kennt kein HTTP. */
import { abfrage, mitDatenbank, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { Auswahl, istDemokunde } from './kunden';

/** BR-0070: Standardlimit in Euro, für alle Kundinnen gleich und nicht änderbar. */
export const STANDARDLIMIT = 5000;
export const TAGESLIMIT_FEHLER = 'Das Tageslimit muss zwischen 0,00 EUR und 5.000,00 EUR liegen.';

export interface Tageslimit {
  tageslimit: number;
  standardlimit: number;
}

/** Abgelehntes Tageslimit (UC-015 A1); der Dienst antwortet mit 400. */
export class Tageslimitfehler extends Error {
  readonly status = 400;
  constructor() { super(TAGESLIMIT_FEHLER); }
}

/** Gesetzte Limits je Kennung; wer fehlt, hat das Standardlimit. Mit Datenbank die Tabelle tageslimit. */
const limits = new Map<string, number>();

/** Setzt das Tageslimit der ausgewählten Kennungen auf das Standardlimit; ohne Auswahl das der Demo-Kundinnen. */
export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  for (const kennung of [...limits.keys()]) if (auswahl(kennung)) limits.delete(kennung);
}

/** Aktuelles Tageslimit und Standardlimit der Kundin. Die Tageslimit-Prüfung der Überweisung (PK-12) misst gegen tageslimit. */
export async function lesen(kennung: string): Promise<Tageslimit> {
  const gesetzt = mitDatenbank
    ? (await abfrage<{ tageslimit: number }>('SELECT tageslimit FROM tageslimit WHERE kennung = $1', [kennung]))[0]?.tageslimit
    : limits.get(kennung);
  return { tageslimit: gesetzt ?? STANDARDLIMIT, standardlimit: STANDARDLIMIT };
}

/** Kunde.tageslimit: Zahl von 0 bis zum Standardlimit mit höchstens zwei Nachkommastellen; sonst bleibt das Limit, wie es ist. */
export async function setzen(kennung: string, wert: unknown): Promise<Tageslimit> {
  if (typeof wert !== 'number' || !Number.isFinite(wert)) throw new Tageslimitfehler();
  const cent = Math.round(wert * 100);
  if (Math.abs(wert * 100 - cent) > 1e-6 || cent < 0 || cent > STANDARDLIMIT * 100) throw new Tageslimitfehler();
  if (mitDatenbank) {
    await abfrage(`INSERT INTO tageslimit (kennung, tageslimit) VALUES ($1, $2)
      ON CONFLICT (kennung) DO UPDATE SET tageslimit = EXCLUDED.tageslimit`, [kennung, cent / 100]);
  } else {
    limits.set(kennung, cent / 100);
  }
  return lesen(kennung);
}
