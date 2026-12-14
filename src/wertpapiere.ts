/* Festes Angebot handelbarer Aktien und ETFs mit simulierten Kursen (C-001, BR-0117): Es gibt keinen Börsenanschluss.
   Der Kurs eines Wertpapiers ist eine feste Funktion der Zeit im Takt von 5 Sekunden, gleich für alle Kundinnen und über
   Neustarts hinweg: glattes Rauschen auf mehreren Zeitskalen (Monate bis Takt) um den Ausgangskurs. Im Testbetrieb hält der
   Test-Reset die Kurse 15 Minuten lang auf ihrem festen Ausgangsstand (UC-027 Notizen). Kennt kein HTTP. */

export type Wertpapierart = 'Aktie' | 'ETF';

/** Ein Wertpapier des festen Angebots, wie es die Schnittstelle nennt (Schema Wertpapier ohne Kurs). */
export interface Wertpapier {
  name: string;
  wkn: string;
  isin: string;
  art: Wertpapierart;
}

interface Angebot extends Wertpapier {
  /** Kurs und Vortagesschluss im Ausgangsstand des Test-Resets, in Euro. */
  ausgangskurs: number;
  ausgangsVortagesschluss: number;
  /** Ausschlag der Bewegung, 1 = üblich für eine Aktie. */
  volatilitaet: number;
}

/** UC-027 Notizen: das feste Angebot mit dem Ausgangsstand der Kurse; Namen und Kennungen sind erfunden. */
const ANGEBOT: readonly Angebot[] = [
  { name: 'Nordwind Energie AG', wkn: 'NWE100', isin: 'DE000NWE1001', art: 'Aktie', ausgangskurs: 24.86, ausgangsVortagesschluss: 24.31, volatilitaet: 1.4 },
  { name: 'Elbtal Maschinenbau AG', wkn: 'EMB250', isin: 'DE000EMB2500', art: 'Aktie', ausgangskurs: 87.40, ausgangsVortagesschluss: 88.12, volatilitaet: 1.0 },
  { name: 'Helvara Pharma AG', wkn: 'HPH310', isin: 'DE000HPH3100', art: 'Aktie', ausgangskurs: 318.55, ausgangsVortagesschluss: 321.40, volatilitaet: 0.9 },
  { name: 'Quantis Software SE', wkn: 'QSW420', isin: 'DE000QSW4204', art: 'Aktie', ausgangskurs: 176.30, ausgangsVortagesschluss: 173.85, volatilitaet: 1.3 },
  { name: 'Rheinkraft Chemie AG', wkn: 'RKC530', isin: 'DE000RKC5301', art: 'Aktie', ausgangskurs: 52.18, ausgangsVortagesschluss: 52.64, volatilitaet: 1.0 },
  { name: 'Baltica Logistik AG', wkn: 'BLG640', isin: 'DE000BLG6401', art: 'Aktie', ausgangskurs: 38.92, ausgangsVortagesschluss: 38.40, volatilitaet: 1.1 },
  { name: 'Isarwerk Automobil AG', wkn: 'IWA750', isin: 'DE000IWA7504', art: 'Aktie', ausgangskurs: 94.66, ausgangsVortagesschluss: 95.20, volatilitaet: 1.2 },
  { name: 'Alpenblick Versicherung AG', wkn: 'AVS970', isin: 'DE000AVS9707', art: 'Aktie', ausgangskurs: 241.10, ausgangsVortagesschluss: 239.75, volatilitaet: 0.7 },
  { name: 'Atlas Welt Aktien UCITS ETF', wkn: 'ATW010', isin: 'IE000ATW0109', art: 'ETF', ausgangskurs: 98.42, ausgangsVortagesschluss: 97.96, volatilitaet: 0.55 },
  { name: 'Atlas Europa 600 UCITS ETF', wkn: 'ATE020', isin: 'IE000ATE0200', art: 'ETF', ausgangskurs: 52.37, ausgangsVortagesschluss: 52.61, volatilitaet: 0.6 },
  { name: 'Atlas Schwellenländer UCITS ETF', wkn: 'ATS030', isin: 'IE000ATS0303', art: 'ETF', ausgangskurs: 31.08, ausgangsVortagesschluss: 30.85, volatilitaet: 0.75 },
  { name: 'Atlas Deutschland 40 UCITS ETF', wkn: 'ATD040', isin: 'IE000ATD0409', art: 'ETF', ausgangskurs: 164.20, ausgangsVortagesschluss: 163.05, volatilitaet: 0.65 },
];

const NACH_ISIN = new Map(ANGEBOT.map(a => [a.isin, a]));

/** BR-0117: Takt, in dem sich die Kurse bewegen. */
export const KURSTAKT_MS = 5_000;
/** BR-0117: So lange hält der Test-Reset die Kurse an. */
export const ANHALTEN_MS = 15 * 60_000;

const TAG_MS = 86_400_000;
/** Zeitpunkt des Ausgangsstands (16.12.2026, 14:00 Uhr in Frankfurt): Dort steht jedes Wertpapier genau auf seinem Ausgangskurs.
    Kursverlauf, Tageshoch und Tagestief davor sind damit nach jedem Test-Reset dieselben. */
const ANKER = Date.UTC(2026, 11, 16, 13, 0, 0);

/** Zeitskalen (Periode in ms) und Ausschlag im Logarithmus des Kurses bei Volatilität 1. */
const SKALEN: ReadonlyArray<readonly [number, number]> = [
  [120 * TAG_MS, 0.16],
  [30 * TAG_MS, 0.07],
  [7 * TAG_MS, 0.035],
  [TAG_MS, 0.018],
  [3 * 3_600_000, 0.008],
  [900_000, 0.004],
  [60_000, 0.0015],
  [KURSTAKT_MS, 0.0006],
];

/** Gleichverteilter Wert in [-1, 1] aus Saat und ganzzahligem Knoten (32-Bit-Mischung). */
function knoten(saat: number, n: number): number {
  let h = (saat ^ Math.imul(n | 0, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 0x7fffffff - 1;
}

/** Glattes Rauschen: Knotenwerte im Abstand 1, dazwischen weich verbunden. */
function glatt(saat: number, x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const s = f * f * (3 - 2 * f);
  return knoten(saat, i) * (1 - s) + knoten(saat, i + 1) * s;
}

const saatVon = (isin: string): number => {
  let h = 2166136261;
  for (const zeichen of isin) h = Math.imul(h ^ zeichen.charCodeAt(0), 16777619) >>> 0;
  return h;
};

function ausschlag(saat: number, volatilitaet: number, t: number): number {
  let summe = 0;
  SKALEN.forEach(([periode, hoehe], k) => { summe += hoehe * glatt(saat + k * 7919, t / periode); });
  return summe * volatilitaet;
}

const runden = (wert: number) => Math.round(wert * 100) / 100;

const BERLIN = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

/** Beginn des Handelstags (Mitternacht in Frankfurt) zum Zeitpunkt t; der Kurs dort ist der Vortagesschluss. */
export function tagesbeginn(t: number): number {
  const teil = Object.fromEntries(BERLIN.formatToParts(t).map(p => [p.type, Number(p.value)]));
  const ortszeit = Date.UTC(teil.year, teil.month - 1, teil.day, teil.hour, teil.minute, teil.second);
  const versatz = ortszeit - Math.floor(t / 1000) * 1000;
  return Date.UTC(teil.year, teil.month - 1, teil.day) - versatz;
}

/** Beginn des Handelstags, an dem der Ausgangsstand gilt. */
const ANKERTAG = tagesbeginn(ANKER);

/** Anteil der Angleichung an den Vortagesschluss des Ausgangsstands: 1 bis zum Ankertag, weich fallend bis 0 am Anker, danach 0. */
function angleichung(t: number): number {
  if (t <= ANKERTAG) return 1;
  if (t >= ANKER) return 0;
  const x = (t - ANKERTAG) / (ANKER - ANKERTAG);
  return 1 - x * x * (3 - 2 * x);
}

interface Verlauf {
  angebot: Angebot;
  saat: number;
  /** Ausschlag am Anker: Dort steht der Kurs genau auf dem Ausgangskurs. */
  amAnker: number;
  /** Verschiebung im Logarithmus, mit der der Kurs zum Beginn des Ankertags genau auf dem Vortagesschluss des Ausgangsstands steht. */
  versatz: number;
}

const VERLAUF = new Map(ANGEBOT.map(a => {
  const saat = saatVon(a.isin);
  const amAnker = ausschlag(saat, a.volatilitaet, ANKER);
  const versatz = Math.log(a.ausgangsVortagesschluss / a.ausgangskurs) - (ausschlag(saat, a.volatilitaet, ANKERTAG) - amAnker);
  return [a.isin, { angebot: a, saat, amAnker, versatz } satisfies Verlauf];
}));

/** Simulierter Kurs zur Marktzeit m, auf den Takt gefasst und auf Cent gerundet; am Anker genau der Ausgangskurs. */
function simuliert(v: Verlauf, m: number): number {
  const takt = Math.floor(m / KURSTAKT_MS) * KURSTAKT_MS;
  const log = ausschlag(v.saat, v.angebot.volatilitaet, takt) - v.amAnker + v.versatz * angleichung(takt);
  return runden(v.angebot.ausgangskurs * Math.exp(log));
}

/** Ende des Anhaltens nach dem letzten Test-Reset; 0, solange es keinen gab. */
let angehaltenBis = 0;

/** BR-0117: Der Test-Reset setzt die Kurse auf den Ausgangsstand und hält sie 15 Minuten an; ein weiterer Reset beginnt neu. */
export function kurseAnhalten(jetzt = Date.now()): void {
  angehaltenBis = jetzt + ANHALTEN_MS;
}

/** Vergisst den letzten Test-Reset: Die Kurse folgen wieder der Uhr (Unit-Tests). */
export function kurseLaufenLassen(): void {
  angehaltenBis = 0;
}

export const kurseAngehalten = (jetzt = Date.now()): boolean => jetzt < angehaltenBis;

/**
 * Marktzeit, nach der sich die Kurse richten: ohne Test-Reset die Uhr. Nach einem Test-Reset steht sie 15 Minuten
 * auf dem Anker (Ausgangsstand) und läuft danach von dort aus weiter, damit die Kurse ohne Sprung wieder anlaufen.
 */
export function marktzeit(jetzt = Date.now()): number {
  if (angehaltenBis === 0) return jetzt;
  return jetzt < angehaltenBis ? ANKER : ANKER + (jetzt - angehaltenBis);
}

export interface Kursstand {
  kurs: number;
  vortagesschluss: number;
}

const taktVon = (m: number) => Math.floor(m / KURSTAKT_MS) * KURSTAKT_MS;

/** Das Wertpapier mit dieser ISIN aus dem festen Angebot, ohne Kurs. */
export function wertpapier(isin: string): Wertpapier | undefined {
  const a = NACH_ISIN.get(isin);
  return a && { name: a.name, wkn: a.wkn, isin: a.isin, art: a.art };
}

/** Das ganze Angebot in fester Reihenfolge, ohne Kurs. */
export const angebot = (): Wertpapier[] => ANGEBOT.map(a => ({ name: a.name, wkn: a.wkn, isin: a.isin, art: a.art }));

/** Kurse aller Wertpapiere eines Takts; jede Anfrage im selben Takt liest dieselben Werte. */
let stand: { takt: number; kurse: Map<string, Kursstand> } | undefined;

/** Kurs und Vortagesschluss zum Zeitpunkt jetzt; nach einem Test-Reset 15 Minuten lang der feste Ausgangsstand. */
export function kursstand(isin: string, jetzt = Date.now()): Kursstand | undefined {
  const takt = taktVon(marktzeit(jetzt));
  if (stand?.takt !== takt) {
    const vortag = tagesbeginn(takt);
    stand = { takt, kurse: new Map([...VERLAUF].map(([i, v]) => [i, { kurs: simuliert(v, takt), vortagesschluss: simuliert(v, vortag) }])) };
  }
  return stand.kurse.get(isin);
}

/** Halbe Spanne zwischen Geld- und Briefkurs, bezogen auf den Kurs: 0,1 % Spanne bei Aktien, 0,05 % bei ETFs. */
const HALBE_SPANNE: Record<Wertpapierart, number> = { Aktie: 0.0005, ETF: 0.00025 };

/** Geld- und Briefkurs um den Kurs: halbe Spanne auf Cent gerundet, mindestens 1 Cent. */
export function geldBrief(kurs: number, art: Wertpapierart): { geld: number; brief: number } {
  const halb = Math.max(0.01, runden(kurs * HALBE_SPANNE[art]));
  return { geld: Math.max(0.01, runden(kurs - halb)), brief: runden(kurs + halb) };
}

/** Höchster und niedrigster Kurs des Handelstags je Wertpapier, fortgeschrieben bis zum zuletzt gerechneten Takt. */
const spannen = new Map<string, { tag: number; bis: number; hoch: number; tief: number }>();

/** Tageshoch und Tagestief: höchster und niedrigster Kurs aller Takte seit Beginn des Handelstags bis jetzt, Vortagesschluss eingeschlossen. */
export function tagesspanne(isin: string, jetzt = Date.now()): { hoch: number; tief: number } | undefined {
  const v = VERLAUF.get(isin);
  if (!v) return undefined;
  const takt = taktVon(marktzeit(jetzt));
  const tag = tagesbeginn(takt);
  let s = spannen.get(isin);
  // Neuer Tag oder Marktzeit zurückgesetzt (Test-Reset): von Tagesbeginn an neu rechnen.
  if (!s || s.tag !== tag || takt < s.bis) {
    const k = simuliert(v, tag);
    s = { tag, bis: tag, hoch: k, tief: k };
    spannen.set(isin, s);
  }
  for (let t = s.bis + KURSTAKT_MS; t <= takt; t += KURSTAKT_MS) {
    const k = simuliert(v, t);
    if (k > s.hoch) s.hoch = k;
    if (k < s.tief) s.tief = k;
  }
  s.bis = Math.max(s.bis, takt);
  return { hoch: s.hoch, tief: s.tief };
}

export const ZEITRAEUME = ['1T', '1W', '1M', '1J'] as const;
export type Zeitraum = (typeof ZEITRAEUME)[number];

export interface Kurspunkt {
  /** Zeitpunkt des Kurses als ISO-Zeitstempel (Marktzeit). */
  zeit: string;
  kurs: number;
}

const STUNDE_MS = 3_600_000;

/** Beginn des Handelstags k Tage vor dem Tag, der um tag beginnt; über Zeitumstellungen hinweg. */
const tagVorher = (tag: number, k: number) => tagesbeginn(tag - k * TAG_MS + 3 * STUNDE_MS);

/**
 * Kursverlauf eines Zeitraums, ältester Punkt zuerst, der aktuelle Kurs als letzter Punkt:
 * 1T alle 15 Minuten der letzten 24 Stunden, 1W jede volle Stunde der letzten 7 Tage,
 * 1M der Kurs zu Beginn jedes der letzten 30 Handelstage, 1J der Kurs zu Beginn jedes siebten Handelstags der letzten 52 Wochen.
 */
export function kursverlauf(isin: string, zeitraum: Zeitraum, jetzt = Date.now()): Kurspunkt[] | undefined {
  const v = VERLAUF.get(isin);
  if (!v) return undefined;
  const takt = taktVon(marktzeit(jetzt));
  const heute = tagesbeginn(takt);
  const zeiten: number[] = [];
  if (zeitraum === '1T') {
    for (let t = Math.ceil((takt - TAG_MS) / 900_000) * 900_000; t < takt; t += 900_000) zeiten.push(t);
  } else if (zeitraum === '1W') {
    for (let t = Math.ceil((takt - 7 * TAG_MS) / STUNDE_MS) * STUNDE_MS; t < takt; t += STUNDE_MS) zeiten.push(t);
  } else if (zeitraum === '1M') {
    for (let k = 30; k >= 0; k--) zeiten.push(tagVorher(heute, k));
  } else {
    for (let k = 52; k >= 0; k--) zeiten.push(tagVorher(heute, 7 * k));
  }
  const punkte = zeiten.filter(t => t < takt).map(t => ({ zeit: new Date(t).toISOString(), kurs: simuliert(v, t) }));
  punkte.push({ zeit: new Date(takt).toISOString(), kurs: simuliert(v, takt) });
  return punkte;
}

/**
 * BR-0119: Wertpapiere, deren Name, WKN oder ISIN den Suchbegriff als Teilzeichenfolge enthält; Groß- und Kleinschreibung
 * und Randleerzeichen des Suchbegriffs zählen nicht, Treffer nach Name. Der Dienst nimmt jeden Suchbegriff (die Maske fragt erst ab zwei Zeichen).
 */
export function suchen(suchbegriff: string): Wertpapier[] {
  const gesucht = suchbegriff.trim().toLocaleLowerCase('de');
  return angebot()
    .filter(w => [w.name, w.wkn, w.isin].some(f => f.toLocaleLowerCase('de').includes(gesucht)))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
