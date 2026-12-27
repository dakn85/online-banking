/* UC-002, BR-0138: Namensabgleich des Empfängernamens zur IBAN gegen das Demo-Inhaberverzeichnis des Dienstes. */
import { kontoMitIban } from './konten';
import { KUNDEN } from './kunden';

export type Namensabgleich = 'passt' | 'passt_nicht' | 'keine_pruefung_moeglich';

/** Feste Demo-Empfänger (IBAN ohne Leerzeichen zu Inhabername); die Konten der Demo-Kundinnen kommen aus dem Kontenbestand. */
const DEMO_EMPFAENGER = new Map([['DE89370400440532013000', 'Möbel Nord GmbH']]);

async function inhaber(iban: string): Promise<string | undefined> {
  const fest = DEMO_EMPFAENGER.get(iban);
  if (fest) return fest;
  for (const kunde of KUNDEN) {
    if (await kontoMitIban(kunde.kennung, iban)) return `${kunde.vorname} ${kunde.nachname}`;
  }
  return undefined;
}

/** BR-0138: gleich ohne Groß-/Kleinschreibung und ohne führende und folgende Leerzeichen; keine Teil- oder Ähnlichkeitssuche. */
const vergleichsform = (name: string) => name.trim().normalize('NFC').toLowerCase();

/** `iban` ist gültig (BR-0003) und normalisiert; das prüft der Aufrufer. */
export async function namensabgleich(empfaenger: string, iban: string): Promise<Namensabgleich> {
  const name = await inhaber(iban);
  if (name === undefined) return 'keine_pruefung_moeglich';
  return vergleichsform(name) === vergleichsform(empfaenger) ? 'passt' : 'passt_nicht';
}
