/* Wertpapierdetail (PK-192): Detail mit Geld- und
   Briefkurs, Tageshoch und Tagestief, Kursverlauf und dem eigenen Bestand. Kurse aus wertpapiere.ts. Kennt kein HTTP. */
import { bestandVon } from './depot';
import { Kurspunkt, Wertpapier, ZEITRAEUME, Zeitraum, geldBrief, kursstand, kursverlauf, tagesspanne, wertpapier } from './wertpapiere';

const runden = (wert: number) => Math.round(wert * 100) / 100 || 0;
const prozent = (teil: number, basis: number) => (basis ? runden((teil / basis) * 100) : 0);

export interface Wertpapierdetail {
  wertpapier: Wertpapier & { kurs: number };
  vortagesschluss: number;
  veraenderungHeuteEuro: number;
  veraenderungHeuteProzent: number;
  geldkurs: number;
  briefkurs: number;
  tageshoch: number;
  tagestief: number;
  bestand: { stueck: number; einstandskurs: number; kurswert: number; gewinnVerlustEuro: number; gewinnVerlustProzent: number } | null;
}

/** Das Wertpapier mit Kursen des aktuellen Takts und dem Bestand der Kundin; undefined, wenn es nicht zum Angebot gehört. */
export async function detailVon(kennung: string, isin: string, jetzt = Date.now()): Promise<Wertpapierdetail | undefined> {
  const papier = wertpapier(isin);
  const stand = kursstand(isin, jetzt);
  const spanne = tagesspanne(isin, jetzt);
  if (!papier || !stand || !spanne) return undefined;
  const { geld, brief } = geldBrief(stand.kurs, papier.art);
  const eigen = (await bestandVon(kennung)).find(b => b.isin === isin);
  let bestand: Wertpapierdetail['bestand'] = null;
  if (eigen) {
    const kurswert = eigen.stueck * stand.kurs;
    const einstandswert = eigen.stueck * eigen.einstandskurs;
    bestand = {
      stueck: eigen.stueck, einstandskurs: eigen.einstandskurs, kurswert: runden(kurswert),
      gewinnVerlustEuro: runden(kurswert - einstandswert), gewinnVerlustProzent: prozent(kurswert - einstandswert, einstandswert),
    };
  }
  return {
    wertpapier: { ...papier, kurs: stand.kurs },
    vortagesschluss: stand.vortagesschluss,
    veraenderungHeuteEuro: runden(stand.kurs - stand.vortagesschluss),
    veraenderungHeuteProzent: prozent(stand.kurs - stand.vortagesschluss, stand.vortagesschluss),
    geldkurs: geld,
    briefkurs: brief,
    tageshoch: spanne.hoch,
    tagestief: spanne.tief,
    bestand,
  };
}

export const istZeitraum = (wert: unknown): wert is Zeitraum => (ZEITRAEUME as readonly unknown[]).includes(wert);

/** Kursverlauf eines Wertpapiers im Zeitraum; undefined, wenn es nicht zum Angebot gehört. */
export const verlaufVon = (isin: string, zeitraum: Zeitraum, jetzt = Date.now()): Kurspunkt[] | undefined => kursverlauf(isin, zeitraum, jetzt);
