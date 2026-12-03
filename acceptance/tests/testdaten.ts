/* Testdaten aus dem Pool: {{NAME}} in Specs, Tabellen und Dateien wird beim Lauf zum Wert der Umgebung.

   Woher der Wert kommt, in dieser Reihenfolge:
     1. Datastore von Gauge (Szenario, Spec, Suite), z. B. ein Wert, den ein früherer Schritt gemerkt hat;
     2. Prozessumgebung, also env/<umgebung>/*.properties (Gauge lädt sie selbst, env/default gilt überall dort,
        wo die Umgebung den Namen nicht setzt) und Overrides der Plattform.
   Ein Name ohne Wert bricht den Schritt mit klarer Meldung ab; geraten wird nichts.

   Nutzung: In StepImplementation.ts kommt `Step` von hier statt aus gauge-ts. Der Decorator meldet den Schritt
   unverändert bei gauge-ts an und löst vorher jeden Text-Parameter und jede Tabellenzelle auf. */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { DataStoreFactory, Step as GaugeStep, Table } from 'gauge-ts';

/** {{NAME}}, Leerzeichen innen erlaubt. Pool-Namen sind GROSS ([A-Z][A-Z0-9_]*), kleine gehören dem Datastore. */
const PLATZHALTER = /\{\{([^{}]*)\}\}/g;
const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Die Umgebung des Laufs, wie `gauge run --env <umgebung>` sie setzt. */
export function umgebung(): string {
  return process.env.gauge_environment || 'default';
}

/** Ersetzt jedes {{NAME}} im Text durch seinen Wert; Text ohne Platzhalter bleibt, wie er ist. */
export function testdatum(text: string): string {
  return text.replace(PLATZHALTER, (_, roh: string) => {
    const name = roh.trim();
    if (!NAME.test(name)) throw new Error(`„{{${roh}}}“ ist kein gültiger Platzhalter: erlaubt sind Buchstaben, Ziffern und _, etwa {{KUNDE_LENA}}.`);
    const wert = ausDatastore(name) ?? process.env[name];
    if (wert === undefined || wert === '') throw new Error(fehlt(name));
    return wert;
  });
}

function ausDatastore(name: string): string | undefined {
  for (const store of [DataStoreFactory.getScenarioDataStore(), DataStoreFactory.getSpecDataStore(), DataStoreFactory.getSuiteDataStore()]) {
    const wert = store.get(name);
    if (wert !== undefined && wert !== null) return String(wert);
  }
  return undefined;
}

/** Die Meldung nennt, wo der Wert hingehört; ein Geheimnis erkennt sie an seiner Zeile in password.properties.example. */
function fehlt(name: string): string {
  const u = umgebung();
  const geheim = [u, 'default'].some(ordner => {
    const vorlage = join(process.env.GAUGE_PROJECT_ROOT || process.cwd(), 'env', ordner, 'password.properties.example');
    return existsSync(vorlage) && new RegExp(`^\\s*${name}\\s*[=:]`, 'm').test(readFileSync(vorlage, 'utf8'));
  });
  return geheim
    ? `Testdatum ${name} ist in Umgebung ${u} nicht gesetzt. Es ist ein Geheimnis: lokal in env/${u}/password.properties eintragen `
      + `(Vorlage: password.properties.example, nie committen), auf der Plattform als Override der Umgebung.`
    : `Testdatum ${name} ist in Umgebung ${u} nicht gesetzt. Eintragen in env/${u}/testdaten.properties`
      + (u === 'default' ? '.' : ' (oder in env/default/testdaten.properties, wenn der Wert in jeder Umgebung gilt).');
}

function aufloesen(wert: unknown): unknown {
  if (typeof wert === 'string') return testdatum(wert);
  if (wert instanceof Table) {
    const neu = new Table(wert.getColumnNames());
    for (const zeile of wert.getTableRows()) neu.addRow(zeile.getCellValues().map(testdatum));
    return neu;
  }
  return wert;
}

/** Ersetzt `Step` aus gauge-ts: gleicher Schritttext, gleiche Parameterzahl, Parameter mit aufgelösten Testdaten.
    Hinweis: `@ContinueOnFailure` muss über `@Step` stehen, damit es die aufgelöste Methode trifft. */
export function Step(stepTexts: string | string[]) {
  const anmelden = GaugeStep(stepTexts);
  return (target: unknown, name: string | symbol, descriptor: PropertyDescriptor) => {
    const methode = descriptor.value as (...parameter: unknown[]) => unknown;
    const mitTestdaten = function (this: unknown, ...parameter: unknown[]) {
      return methode.apply(this, parameter.map(aufloesen));
    };
    // gauge-ts vergleicht die Zahl der Parameter mit Function.length.
    Object.defineProperty(mitTestdaten, 'length', { value: methode.length });
    Object.defineProperty(mitTestdaten, 'name', { value: methode.name });
    descriptor.value = mitTestdaten;
    anmelden(target, name, descriptor);
  };
}
