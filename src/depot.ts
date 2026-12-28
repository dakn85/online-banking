/* Wertpapierdepot der Kundin (UC-027). Das Depot ist kein eigener Datensatz: Es besteht aus den Positionen der Kundin,
   jede Kundin hat damit genau eines, ohne Position ist es leer (Datenmodell Wertpapierdepot). Positionen mit Datenbank in der
   Tabelle depotposition, sonst im Speicher; die Kurse kommen je Takt aus wertpapiere.ts. Kennt kein HTTP. */
import { abfrage, mitDatenbank } from './datenbank';
import { Auswahl, istDemokunde, istLastkunde } from './kunden';
import { Wertpapier, kursstand, wertpapier } from './wertpapiere';

/** Eine Position, wie sie gespeichert ist: Wertpapier, Stück und Einstandskurs. */
export interface Bestand {
  isin: string;
  stueck: number;
  einstandskurs: number;
}

/** UC-027 Notizen: Positionen von lena.hoffmann im Ausgangsstand, in dieser Reihenfolge; die Lastkunden haben dieselben (PK-190 E1). */
export const AUSGANGSPOSITIONEN: readonly Bestand[] = [
  { isin: 'IE000ATW0109', stueck: 60, einstandskurs: 81.25 },
  { isin: 'DE000QSW4204', stueck: 12, einstandskurs: 142.80 },
  { isin: 'DE000NWE1001', stueck: 150, einstandskurs: 27.40 },
  { isin: 'DE000HPH3100', stueck: 5, einstandskurs: 289.00 },
];

/** Ausgangsstand einer Kennung: lena.hoffmann und die Lastkunden mit Positionen, alle anderen mit leerem Depot. */
export const ausgangsstandVon = (kennung: string): readonly Bestand[] =>
  kennung === 'lena.hoffmann' || istLastkunde(kennung) ? AUSGANGSPOSITIONEN : [];

/** Im Speicher: Positionen je Kennung, sobald sie vom Ausgangsstand abweichen können; fehlt eine Kennung, gilt ihr Ausgangsstand. */
const positionen = new Map<string, Bestand[]>();

/** Setzt die Depots der ausgewählten Kennungen auf ihren Ausgangsstand (im Speicher; mit Datenbank erledigt das der Reset der Kundinnen). */
export async function zuruecksetzen(auswahl: Auswahl = istDemokunde): Promise<void> {
  if (mitDatenbank) return;
  for (const kennung of [...positionen.keys()]) if (auswahl(kennung)) positionen.delete(kennung);
}

/** Die Positionen der Kundin in der Reihenfolge, in der sie im Depot angelegt sind. */
export async function bestandVon(kennung: string): Promise<Bestand[]> {
  if (!mitDatenbank) return (positionen.get(kennung) ?? ausgangsstandVon(kennung)).map(b => ({ ...b }));
  return abfrage<Bestand>('SELECT isin, stueck, einstandskurs FROM depotposition WHERE kennung = $1 ORDER BY id', [kennung]);
}

export interface Depotposition {
  wertpapier: Wertpapier & { kurs: number };
  stueck: number;
  einstandskurs: number;
  kurswert: number;
  veraenderungHeuteProzent: number;
  gewinnVerlustEuro: number;
  gewinnVerlustProzent: number;
}

export interface Depot {
  depotwert: number;
  veraenderungHeuteEuro: number;
  veraenderungHeuteProzent: number;
  gewinnVerlustGesamtEuro: number;
  gewinnVerlustGesamtProzent: number;
  positionen: Depotposition[];
}

const runden = (wert: number) => Math.round(wert * 100) / 100 || 0;
const prozent = (teil: number, basis: number) => (basis ? runden((teil / basis) * 100) : 0);

/** Ein Wertpapier, das es im Angebot nicht gibt, ist ein Datenfehler; die Meldung nennt nur die ISIN. */
export class Depotfehler extends Error {}

/** BR-0118: Depotwert, Veränderung heute und Gewinn/Verlust aus Positionen und den Kursen des aktuellen Takts. */
export function bewerten(bestand: readonly Bestand[], jetzt = Date.now()): Depot {
  let wert = 0, vortag = 0, einstand = 0;
  const liste = bestand.map((b): Depotposition => {
    const papier = wertpapier(b.isin);
    const stand = kursstand(b.isin, jetzt);
    if (!papier || !stand) throw new Depotfehler(`Depot: Wertpapier ${b.isin} fehlt im Angebot`);
    const kurswert = b.stueck * stand.kurs;
    const einstandswert = b.stueck * b.einstandskurs;
    wert += kurswert;
    vortag += b.stueck * stand.vortagesschluss;
    einstand += einstandswert;
    return {
      wertpapier: { ...papier, kurs: stand.kurs },
      stueck: b.stueck,
      einstandskurs: b.einstandskurs,
      kurswert: runden(kurswert),
      veraenderungHeuteProzent: prozent(stand.kurs - stand.vortagesschluss, stand.vortagesschluss),
      gewinnVerlustEuro: runden(kurswert - einstandswert),
      gewinnVerlustProzent: prozent(kurswert - einstandswert, einstandswert),
    };
  });
  return {
    depotwert: runden(wert),
    veraenderungHeuteEuro: runden(wert - vortag),
    veraenderungHeuteProzent: prozent(wert - vortag, vortag),
    gewinnVerlustGesamtEuro: runden(wert - einstand),
    gewinnVerlustGesamtProzent: prozent(wert - einstand, einstand),
    positionen: liste,
  };
}

/** GET /api/depot: das Depot der angemeldeten Kundin (BR-0116); die Kennung kommt aus der Sitzung, nie aus dem Aufruf. */
export async function depotVon(kennung: string, jetzt = Date.now()): Promise<Depot> {
  return bewerten(await bestandVon(kennung), jetzt);
}

const centGenau = (wert: number) => Math.round(wert * 100) / 100;

/**
 * Kauf: legt die Position an oder erhöht ihre Stücke; der Einstandskurs wird der nach Stück gewichtete Mittelwert aus
 * bisherigem Einstandskurs und Ausführungskurs, auf Cent gerundet. Läuft in der Transaktion der Kundin.
 */
export async function zukaufen(kennung: string, isin: string, stueck: number, kurs: number): Promise<void> {
  if (mitDatenbank) {
    await abfrage(`INSERT INTO depotposition (kennung, isin, stueck, einstandskurs) VALUES ($1, $2, $3, $4)
      ON CONFLICT (kennung, isin) DO UPDATE SET
        einstandskurs = round((depotposition.stueck * depotposition.einstandskurs + EXCLUDED.stueck * EXCLUDED.einstandskurs)
          / (depotposition.stueck + EXCLUDED.stueck), 2),
        stueck = depotposition.stueck + EXCLUDED.stueck`, [kennung, isin, stueck, kurs]);
    return;
  }
  const liste = positionen.get(kennung) ?? ausgangsstandVon(kennung).map(b => ({ ...b }));
  positionen.set(kennung, liste);
  const da = liste.find(b => b.isin === isin);
  if (!da) { liste.push({ isin, stueck, einstandskurs: kurs }); return; }
  da.einstandskurs = centGenau((da.stueck * da.einstandskurs + stueck * kurs) / (da.stueck + stueck));
  da.stueck += stueck;
}

/** Verkauf: mindert die Stücke, der Einstandskurs bleibt; bei 0 Stück entfällt die Position. Läuft in der Transaktion der Kundin. */
export async function abgeben(kennung: string, isin: string, stueck: number): Promise<void> {
  if (mitDatenbank) {
    // Ganz verkauft: löschen statt auf 0 setzen (CHECK stueck > 0).
    const [da] = await abfrage<{ stueck: number }>('SELECT stueck FROM depotposition WHERE kennung = $1 AND isin = $2', [kennung, isin]);
    if (!da) return;
    if (Number(da.stueck) <= stueck) await abfrage('DELETE FROM depotposition WHERE kennung = $1 AND isin = $2', [kennung, isin]);
    else await abfrage('UPDATE depotposition SET stueck = stueck - $3 WHERE kennung = $1 AND isin = $2', [kennung, isin, stueck]);
    return;
  }
  const liste = positionen.get(kennung) ?? ausgangsstandVon(kennung).map(b => ({ ...b }));
  positionen.set(kennung, liste);
  const i = liste.findIndex(b => b.isin === isin);
  if (i < 0) return;
  liste[i].stueck -= stueck;
  if (liste[i].stueck <= 0) liste.splice(i, 1);
}
