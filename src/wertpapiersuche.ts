/* Wertpapiersuche (UC-028): Treffer im festen Angebot mit Kurs und Veränderung heute des aktuellen Takts. Kennt kein HTTP. */
import { Wertpapier, kursstand, suchen } from './wertpapiere';

export interface WertpapierTreffer extends Wertpapier {
  kurs: number;
  veraenderungHeuteProzent: number;
}

const prozent = (teil: number, basis: number) => (basis ? Math.round((teil / basis) * 10_000) / 100 || 0 : 0);

/** GET /api/wertpapiere: Treffer nach BR-0119, je Treffer Kurs und Veränderung heute in Prozent wie im Depot (BR-0117, BR-0118). */
export function trefferVon(suchbegriff: string, jetzt = Date.now()): WertpapierTreffer[] {
  return suchen(suchbegriff).map(w => {
    const stand = kursstand(w.isin, jetzt)!;
    return { ...w, kurs: stand.kurs, veraenderungHeuteProzent: prozent(stand.kurs - stand.vortagesschluss, stand.vortagesschluss) };
  });
}
