import { existsSync, readdirSync, readFileSync } from 'fs';
import * as path from 'path';
import { BeforeSuite, DataStoreFactory, Step as GaugeStep, Table } from 'gauge-ts';

/*
 * Testdaten aus dem Pool (docs/testdaten.md): {{NAME}} in Specs, Konzepten, Tabellen und Dateien.
 * Woher der Wert kommt, in dieser Reihenfolge:
 *   1. Datastore von Gauge (Szenario, Spec, Suite), etwa ein Wert, den ein früherer Schritt abgelegt hat;
 *   2. Prozessumgebung: env/default und env/<umgebung> (Gauge lädt sie selbst) und Overrides von KnippQAi.
 * Ein Name ohne Wert bricht den Schritt mit klarer Meldung ab; geraten wird nichts.
 * Lokal: gauge run --env <umgebung>. Geheimnisse lokal in env/<umgebung>/password.properties.
 *
 * Nutzung: Step aus dieser Datei statt aus gauge-ts importieren; er löst {{NAME}} in jedem Text-Parameter und
 * jeder Tabellenzelle auf, bevor der Schritt läuft. Dateiinhalte mit testdatum(text). Vor der Suite meldet die
 * Datei einmal gesammelt, welche Namen der Specs in der Umgebung fehlen.
 */

const PLATZHALTER = /\{\{([A-Za-z_][A-Za-z0-9_]*)\}\}/g;

/** Die Umgebung des Laufs: TESTUMGEBUNG, sonst die von gauge run --env, sonst default. */
export const umgebung = (): string => process.env.TESTUMGEBUNG || process.env.gauge_environment || 'default';

const wurzel = (): string => process.env.GAUGE_PROJECT_ROOT || process.cwd();

/**
 * Die Einträge einer .properties-Datei, wie Gauge sie liest: Trenner =, : oder Leerraum; Escapes \\t \\n \\uXXXX;
 * ein \\ am Zeilenende setzt die Zeile fort; Leerraum am Ende bleibt; # und ! beginnen Kommentarzeilen.
 */
export const eintraege = (inhalt: string): Array<[string, string]> => {
  const zeilen = inhalt.replace(/\r\n?/g, '\n').split('\n');
  const ungerade = (text: string): boolean => (/\\*$/.exec(text)![0].length % 2) === 1;
  const lesen = (text: string, ab: number, halt: (zeichen: string) => boolean): [string, number] => {
    let wert = '';
    let i = ab;
    while (i < text.length) {
      if (text[i] === '\\' && i + 1 < text.length) {
        const n = text[i + 1];
        if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) { wert += String.fromCharCode(parseInt(text.slice(i + 2, i + 6), 16)); i += 6; continue; }
        wert += ({ t: '\t', n: '\n', r: '\r', f: '\f' } as Record<string, string>)[n] ?? n;
        i += 2;
        continue;
      }
      if (halt(text[i])) break;
      wert += text[i++];
    }
    return [wert, i];
  };
  const leer = (zeichen: string): boolean => zeichen === ' ' || zeichen === '\t' || zeichen === '\f';
  const aus: Array<[string, string]> = [];
  for (let z = 0; z < zeilen.length; z++) {
    let text = zeilen[z].replace(/^[ \t\f]+/, '');
    if (!text || text[0] === '#' || text[0] === '!') continue;
    while (ungerade(text) && z + 1 < zeilen.length) text = text.slice(0, -1) + zeilen[++z].replace(/^[ \t\f]+/, '');
    if (ungerade(text)) text = text.slice(0, -1);
    const [schluessel, ende] = lesen(text, 0, zeichen => zeichen === '=' || zeichen === ':' || leer(zeichen));
    let i = ende;
    while (i < text.length && leer(text[i])) i++;
    if (text[i] === '=' || text[i] === ':') i++;
    while (i < text.length && leer(text[i])) i++;
    aus.push([schluessel, lesen(text, i, () => false)[0]]);
  }
  return aus;
};

/** Alle Dateien unter einem Ordner mit dieser Endung, auch in Unterordnern, in der Reihenfolge, in der Gauge den Ordner durchläuft. */
const dateienMit = (ordner: string, endung: string): string[] => {
  const aus: string[] = [];
  const gehen = (relativ: string) => {
    const voll = path.join(ordner, relativ);
    if (!existsSync(voll)) return;
    for (const eintrag of readdirSync(voll, { withFileTypes: true })) {
      const kind = relativ ? `${relativ}/${eintrag.name}` : eintrag.name;
      if (eintrag.isDirectory()) gehen(kind);
      else if (eintrag.isFile() && eintrag.name.endsWith(endung)) aus.push(kind);
    }
  };
  gehen('');
  // Je Ordner nach Bytes, Abschnitt für Abschnitt: sub/ kommt vor sub.properties.
  const reihenfolge = (a: string, b: string): number => {
    const l = a.split('/');
    const r = b.split('/');
    for (let i = 0; i < Math.min(l.length, r.length); i++) if (l[i] !== r[i]) return l[i] < r[i] ? -1 : 1;
    return l.length - r.length;
  };
  return aus.sort(reihenfolge).map(relativ => path.join(ordner, relativ));
};

let geheimnisseCache: Set<string> | undefined;

/** Die Namen, die eine Vorlage env/<umgebung>/*.properties.example als Geheimnis nennt. */
const geheimnisse = (): Set<string> => {
  if (geheimnisseCache) return geheimnisseCache;
  const aus = new Set<string>();
  for (const datei of dateienMit(path.join(wurzel(), 'env'), '.properties.example')) {
    for (const [name] of eintraege(readFileSync(datei, 'utf8'))) if (/^[A-Z][A-Z0-9_]*$/.test(name)) aus.add(name);
  }
  geheimnisseCache = aus;
  return aus;
};

const wohin = (name: string): string => {
  const u = umgebung();
  return geheimnisse().has(name)
    ? `Geheimnis, lokal in env/${u}/password.properties eintragen (Vorlage: password.properties.example, nie committen); auf der Plattform als Override der Umgebung`
    : `in env/${u}/testdaten.properties eintragen${u === 'default' ? '' : ' (oder in env/default/…, wenn der Wert überall gilt)'}`;
};

/** Die Meldung, wenn ein Name keinen Wert hat: wo der Wert hingehört. */
const fehltMeldung = (name: string): string => `Testdatum ${name} ist in Umgebung ${umgebung()} nicht gesetzt: ${wohin(name)}.`;

/** Ersetzt jedes {{NAME}} über nachschlagen; ein leerer oder fehlender Wert bricht mit klarer Meldung ab. */
const ersetzen = (text: string, nachschlagen: (name: string) => unknown): string =>
  String(text).replace(PLATZHALTER, (_ganz, name: string) => {
    const wert = nachschlagen(name);
    if (wert === undefined || wert === null || wert === '') throw new Error(fehltMeldung(name));
    return String(wert);
  });

// ---- Vorprüfung mit Bordmitteln: einmal vor allen Szenarien die fehlenden Namen gesammelt melden ----

const TEXTDATEI = /\.(spec|cpt|feature|json|xml|csv|txt)$/;

const dateienUnter = (ordner: string, aus: string[] = []): string[] => {
  if (!existsSync(ordner)) return aus;
  for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
    const pfad = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory() && !eintrag.name.startsWith('.') && eintrag.name !== 'node_modules') dateienUnter(pfad, aus);
    else if (eintrag.isFile() && TEXTDATEI.test(eintrag.name)) aus.push(pfad);
  }
  return aus;
};

/** Je fehlendem Namen der Tests unter den Ordnern eine Zeile mit dem Ort, wo sein Wert hingehört. */
export function fehlendeTestdaten(ordner: string[], vorhanden: (name: string) => boolean): string[] {
  const namen = new Set<string>();
  for (const datei of ordner.flatMap(eintrag => dateienUnter(path.resolve(wurzel(), eintrag)))) {
    for (const treffer of readFileSync(datei, 'utf8').matchAll(/\{\{([A-Z][A-Z0-9_]*)\}\}/g)) namen.add(treffer[1]);
  }
  return [...namen].filter(name => !vorhanden(name)).sort().map(name => `${name}: ${wohin(name)}`);
}

const meldeFehlende = (ordner: string[], vorhanden: (name: string) => boolean): void => {
  const fehlend = fehlendeTestdaten(ordner, vorhanden);
  if (!fehlend.length) return;
  console.warn([
    `Testdaten: ${fehlend.length} ${fehlend.length === 1 ? 'Name fehlt' : 'Namen fehlen'} in Umgebung ${umgebung()}. Szenarien, die sie nutzen, scheitern:`,
    ...fehlend.map(zeile => `  - ${zeile}`),
    '  (Ein Name, den erst ein Schritt während des Laufs ablegt, steht hier auch; er ist dann kein Fehler.)'
  ].join('\n'));
};

const ausDatastore = (name: string): unknown => {
  for (const store of [DataStoreFactory.getScenarioDataStore(), DataStoreFactory.getSpecDataStore(), DataStoreFactory.getSuiteDataStore()]) {
    const wert = store.get(name);
    if (wert !== undefined && wert !== null) return wert;
  }
  return undefined;
};

/** Ersetzt jedes {{NAME}} im Text, etwa im Inhalt einer Datei unter specs/. */
export function testdatum(text: string): string {
  return ersetzen(text, name => ausDatastore(name) ?? process.env[name]);
}

const aufloesen = (wert: unknown): unknown => {
  if (typeof wert === 'string') return testdatum(wert);
  if (wert instanceof Table) {
    const tabelle = new Table(wert.getColumnNames().map(testdatum));
    for (const zeile of wert.getTableRows()) tabelle.addRow(zeile.getCellValues().map(testdatum));
    return tabelle;
  }
  return wert;
};

/**
 * Wie Step aus gauge-ts, mit aufgelösten Testdaten in den Parametern. Geht mit beiden Arten von Decorators
 * (tsconfig experimentalDecorators true wie bei gauge-ts 0.3, false wie bei gauge-ts 0.5).
 * @ContinueOnFailure gehört über @Step, damit es die aufgelöste Methode trifft.
 */
export function Step(texte: string | string[]): any {
  const registrieren: any = GaugeStep(texte);
  return (ziel: any, kontext: any, beschreibung?: PropertyDescriptor): any => {
    const neueArt = typeof kontext === 'object' && kontext !== null && 'kind' in kontext;
    const methode: (...args: unknown[]) => unknown = neueArt ? ziel : beschreibung!.value;
    const mitTestdaten = function (this: unknown, ...args: unknown[]) {
      return methode.apply(this, args.map(aufloesen));
    };
    // Gauge prüft die Zahl der Parameter an der Methode.
    Object.defineProperty(mitTestdaten, 'length', { value: methode.length });
    Object.defineProperty(mitTestdaten, 'name', { value: methode.name });
    if (neueArt) {
      registrieren(mitTestdaten, kontext);
      return mitTestdaten;
    }
    beschreibung!.value = mitTestdaten;
    return registrieren(ziel, kontext, beschreibung) ?? beschreibung;
  };
}

export default class TestdatenVorpruefung {
  @BeforeSuite()
  fehlendeMelden(): void {
    const ordner = (process.env.gauge_specs_dir || 'specs').split(',').map(eintrag => eintrag.trim()).filter(Boolean);
    meldeFehlende(ordner, name => {
      const wert = DataStoreFactory.getSuiteDataStore().get(name) ?? process.env[name];
      return wert !== undefined && wert !== null && wert !== '';
    });
  }
}
