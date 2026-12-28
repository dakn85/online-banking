/* UC-020 Postfach der Bank lesen und verwalten: BR-0085 bis BR-0087, je Kundin im Speicher (ADR-002). Kennt kein HTTP. */
import { abfrage, mitDatenbank, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { Auswahl, istDemokunde } from './kunden';

export interface Nachricht {
  nachrichtId: string;
  absender: string;
  betreff: string;
  text: string;
  /** Datum JJJJ-MM-TT. */
  versendetAm: string;
  gelesen: boolean;
}

export interface Nachrichtenliste {
  nachrichten: Nachricht[];
  anzahlUngelesen: number;
}

export const ID_FEHLER = 'Die Kennung der Nachricht ist ungültig.';
export const NICHT_GEFUNDEN = 'Diese Nachricht gibt es nicht.';

/** Abgelehnte Anfrage mit dem Status, den der Vertrag nennt. */
export class Nachrichtenfehler extends Error {
  constructor(readonly status: 400 | 404, meldung: string) { super(meldung); }
}

/** Je Kennung der Kundin ihre Nachrichten (BR-0085); mit Datenbank die Tabelle nachricht. */
const nachrichten = new Map<string, Nachricht[]>();

/** Ausgangsstand (UC-020 Notizen); Lastkunden und alle anderen haben keine Nachrichten. */
const AUSGANGSSTAND: Record<string, () => Nachricht[]> = {
  'lena.hoffmann': () => [
    { nachrichtId: 'N-2026-00003', absender: 'Aventa Bank Kartenservice', betreff: 'Ihre Kreditkartenabrechnung liegt vor', text: 'Ihre Kreditkartenabrechnung liegt zum Abruf bereit.', versendetAm: '2026-11-17', gelesen: false },
    { nachrichtId: 'N-2026-00002', absender: 'Aventa Bank', betreff: 'Neue Sicherheitshinweise zum Online-Banking', text: 'Bitte geben Sie Ihre PIN niemals an Dritte weiter. Die Bank fragt sie nie per E-Mail oder Telefon ab.', versendetAm: '2026-11-12', gelesen: false },
    { nachrichtId: 'N-2026-00001', absender: 'Aventa Bank', betreff: 'Ihr Kontoauszug für Oktober', text: 'Ihr Kontoauszug für Oktober liegt zum Abruf bereit.', versendetAm: '2026-11-02', gelesen: true },
  ],
  'jonas.weber': () => [
    { nachrichtId: 'N-2026-00004', absender: 'Aventa Bank', betreff: 'Willkommen im Postfach', text: 'Willkommen im Postfach der Aventa Bank.', versendetAm: '2026-11-10', gelesen: true },
  ],
};

/** Setzt die Nachrichten der ausgewählten Kennungen auf den Ausgangsstand; ohne Auswahl die der Demo-Kundinnen. */
function speicherZuruecksetzen(auswahl: Auswahl): void {
  for (const kennung of [...nachrichten.keys()]) if (auswahl(kennung)) nachrichten.delete(kennung);
  for (const [kennung, erzeugen] of Object.entries(AUSGANGSSTAND)) if (auswahl(kennung)) nachrichten.set(kennung, erzeugen());
}
if (!mitDatenbank) speicherZuruecksetzen(istDemokunde);

export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  speicherZuruecksetzen(auswahl);
}

/** Die Nachrichten der Kundin in der Reihenfolge des Anlegens; im Speicher die gespeicherten Objekte selbst. */
async function eigene(kennung: string): Promise<Nachricht[]> {
  if (!mitDatenbank) return nachrichten.get(kennung) ?? [];
  const zeilen = await abfrage<{ nachricht_id: string; absender: string; betreff: string; text: string; versendet_am: string; gelesen: boolean }>(
    'SELECT nachricht_id, absender, betreff, text, versendet_am, gelesen FROM nachricht WHERE kennung = $1 ORDER BY id', [kennung]);
  return zeilen.map(z => ({ nachrichtId: z.nachricht_id, absender: z.absender, betreff: z.betreff, text: z.text, versendetAm: z.versendet_am, gelesen: z.gelesen }));
}

let laufendeNummer = 1000;

/** Nächste laufende Nummer einer neuen Nachricht; mit Datenbank aus der Sequenz nachricht_nummer. */
async function naechsteNummer(): Promise<number> {
  if (!mitDatenbank) return ++laufendeNummer;
  return (await abfrage<{ nummer: number }>("SELECT nextval('nachricht_nummer') AS nummer"))[0].nummer;
}

/** UC-023, BR-0097: legt eine ungelesene Nachricht mit dem heutigen Datum (UTC) an; bei gleichem Datum ist sie die neueste. */
export async function nachrichtAnlegen(kennung: string, inhalt: { absender: string; betreff: string; text: string }): Promise<Nachricht> {
  const nachricht: Nachricht = {
    nachrichtId: `N-${new Date().getUTCFullYear()}-${String(await naechsteNummer()).padStart(5, '0')}`,
    ...inhalt,
    versendetAm: new Date().toISOString().slice(0, 10),
    gelesen: false,
  };
  if (mitDatenbank) {
    await abfrage('INSERT INTO nachricht (kennung, nachricht_id, absender, betreff, text, versendet_am, gelesen) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [kennung, nachricht.nachrichtId, nachricht.absender, nachricht.betreff, nachricht.text, nachricht.versendetAm, nachricht.gelesen]);
  } else {
    nachrichten.set(kennung, [...await eigene(kennung), nachricht]);
  }
  return { ...nachricht };
}

/** Nachrichten der Kundin, älteste zuerst; bei gleichem Datum gilt die Reihenfolge des Anlegens. Nur Testbetrieb (UC-023). */
export async function aeltesteZuerst(kennung: string): Promise<Nachricht[]> {
  return (await eigene(kennung)).map((n, i) => ({ n, i }))
    .sort((a, b) => a.n.versendetAm.localeCompare(b.n.versendetAm) || a.i - b.i).map(({ n }) => ({ ...n }));
}

/** BR-0085, BR-0086: Nachrichten der Kundin, neueste zuerst, und Zahl der ungelesenen. */
export async function liste(kennung: string): Promise<Nachrichtenliste> {
  const alle = (await eigene(kennung)).map((n, i) => ({ n, i }))
    .sort((a, b) => b.n.versendetAm.localeCompare(a.n.versendetAm) || b.i - a.i).map(({ n }) => n);
  return { nachrichten: alle.map(n => ({ ...n })), anzahlUngelesen: alle.filter(n => !n.gelesen).length };
}

/** Kennung 1 bis 36 Zeichen (400), danach nur eigene Nachrichten (404, BR-0085). */
async function eigeneNachricht(kennung: string, nachrichtId: string): Promise<Nachricht> {
  if (nachrichtId.length < 1 || nachrichtId.length > 36) throw new Nachrichtenfehler(400, ID_FEHLER);
  const nachricht = (await eigene(kennung)).find(n => n.nachrichtId === nachrichtId);
  if (!nachricht) throw new Nachrichtenfehler(404, NICHT_GEFUNDEN);
  return nachricht;
}

/** BR-0087: Öffnen setzt den Lesestatus auf gelesen; erneutes Öffnen ändert nichts. */
export async function oeffnen(kennung: string, nachrichtId: string): Promise<Nachricht> {
  const nachricht = await eigeneNachricht(kennung, nachrichtId);
  nachricht.gelesen = true;
  if (mitDatenbank) await abfrage('UPDATE nachricht SET gelesen = true WHERE kennung = $1 AND nachricht_id = $2', [kennung, nachrichtId]);
  return { ...nachricht };
}

/** BR-0087: „Als ungelesen markieren“ setzt den Lesestatus wieder auf ungelesen; der Text bleibt. */
export async function ungelesenMarkieren(kennung: string, nachrichtId: string): Promise<Nachricht> {
  const nachricht = await eigeneNachricht(kennung, nachrichtId);
  nachricht.gelesen = false;
  if (mitDatenbank) await abfrage('UPDATE nachricht SET gelesen = false WHERE kennung = $1 AND nachricht_id = $2', [kennung, nachrichtId]);
  return { ...nachricht };
}

/** Löscht endgültig; die Sicherheitsabfrage stellt die Seite (UC-020 A1). */
export async function loeschen(kennung: string, nachrichtId: string): Promise<void> {
  const nachricht = await eigeneNachricht(kennung, nachrichtId);
  if (mitDatenbank) await abfrage('DELETE FROM nachricht WHERE kennung = $1 AND nachricht_id = $2', [kennung, nachrichtId]);
  else nachrichten.set(kennung, (await eigene(kennung)).filter(n => n !== nachricht));
}
