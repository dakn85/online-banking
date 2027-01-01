import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { DatabaseError, Pool } from 'pg';

// Mit einer Adresse, die nie angesprochen wird: pool.query ist unten ersetzt, die Ablage liegt dann im Pool-Modus.
process.env.DATABASE_URL = 'postgres://test:test@127.0.0.1:1/test';
const laden = () => import('../src/datenbank');

type Schritt = { wirf: unknown } | { liefert: unknown[] };
const schlange: Schritt[] = [];
let vorbereitungFehler: { wirf: unknown } | undefined;
let letzte: unknown[] = [];

// Ersetzt nur die Abfrage des Pools: die Vorbereitung ruft query(skript) mit einem Argument, jede Abfrage mit SQL und Werten.
const proto = Pool.prototype as unknown as { query: (...args: unknown[]) => Promise<unknown> };
const original = proto.query;
proto.query = async (...args: unknown[]) => {
  if (args.length === 1) {
    if (vorbereitungFehler) {
      const f = vorbereitungFehler;
      vorbereitungFehler = undefined;
      throw f.wirf;
    }
    return { rows: [] };
  }
  letzte = args;
  const naechster = schlange.shift();
  if (!naechster) return { rows: [] };
  if ('wirf' in naechster) throw naechster.wirf;
  return { rows: naechster.liefert };
};

after(async () => {
  proto.query = original;
  await (await laden()).beenden();
});

/** Ein Treiberfehler wie von pg: DatabaseError mit SQLSTATE (ohne Aufruf des Konstruktors). */
const dbFehler = (code: string | undefined, message: string) => Object.assign(Object.create(DatabaseError.prototype) as Error, { message, code });

async function fehlerVon(gerufen: () => Promise<unknown>): Promise<unknown> {
  try {
    await gerufen();
  } catch (fehler) {
    return fehler;
  }
  assert.fail('es wurde kein Fehler geworfen');
}

test('README Datenbank: fällt die Vorbereitung aus, kommt 503 an, und die nächste Abfrage bereitet neu vor', async () => {
  const { abfrage, DatenbankNichtErreichbar } = await laden();
  vorbereitungFehler = { wirf: dbFehler('57P01', 'terminating connection due to administrator command') };
  const fehler = await fehlerVon(() => abfrage('SELECT 1 AS eins'));
  assert.ok(fehler instanceof DatenbankNichtErreichbar);
  schlange.push({ liefert: [{ eins: 1 }] });
  assert.deepEqual(await abfrage('SELECT 1 AS eins'), [{ eins: 1 }]);
});

test('Verbindung weg oder Neustart (SQLSTATE 08 und 57P): nicht erreichbar, mit der Meldung des Treibers', async () => {
  const { abfrage, DatenbankNichtErreichbar } = await laden();
  for (const code of ['08000', '08006', '08P01', '57P01', '57P02', '57P03']) {
    const meldung = `Fehler ${code}: Verbindung unterbrochen`;
    schlange.push({ wirf: dbFehler(code, meldung) });
    const fehler = await fehlerVon(() => abfrage('SELECT 1'));
    assert.ok(fehler instanceof DatenbankNichtErreichbar, code);
    assert.equal((fehler as Error).message, meldung, code);
  }
});

test('Verbindung abgelehnt (Fehler ohne SQLSTATE): nicht erreichbar, die Ursache steht in der Meldung', async () => {
  const { abfrage, DatenbankNichtErreichbar } = await laden();
  schlange.push({ wirf: Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), { code: 'ECONNREFUSED' }) });
  const fehler = await fehlerVon(() => abfrage('SELECT 1'));
  assert.ok(fehler instanceof DatenbankNichtErreichbar);
  assert.match((fehler as Error).message, /ECONNREFUSED/);
});

test('SQLSTATE-Klasse 22 (Wert zu lang, NUL-Zeichen, falsches Format): UngueltigerWert mit der Meldung, nicht 503', async () => {
  const { abfrage, DatenbankNichtErreichbar, UngueltigerWert } = await laden();
  for (const code of ['22001', '22003', '22021', '22P02']) {
    const meldung = `Fehler ${code}: Wert ungültig`;
    schlange.push({ wirf: dbFehler(code, meldung) });
    const fehler = await fehlerVon(() => abfrage('SELECT 1'));
    assert.ok(fehler instanceof UngueltigerWert, code);
    assert.ok(!(fehler instanceof DatenbankNichtErreichbar), code);
    assert.equal((fehler as Error).message, meldung, code);
  }
});

test('Andere Datenfehler kommen unverändert an, als dasselbe Objekt (Eindeutigkeit, Syntax, Tabelle fehlt, 57014, ohne Code)', async () => {
  const { abfrage } = await laden();
  for (const code of ['23505', '42601', '42P01', '57014', undefined]) {
    const fremd = dbFehler(code, `Meldung ${code}`);
    schlange.push({ wirf: fremd });
    const fehler = await fehlerVon(() => abfrage('SELECT 1'));
    assert.equal(fehler, fremd, String(code));
  }
});

test('Erfolgreiche Abfrage: alle Zeilen unverändert, SQL und Werte gehen unverändert an Postgres, ohne Werte leer', async () => {
  const { abfrage } = await laden();
  const zeilen = [{ kennung: 'lena.hoffmann', saldo: 2095.3 }, { kennung: 'max.muster', saldo: 0 }, { kennung: 'Ünal "Ö"\n', saldo: -12.5 }];
  schlange.push({ liefert: zeilen });
  const werte = ['lena.hoffmann', 'Ünal'];
  assert.deepEqual(await abfrage('SELECT kennung, saldo FROM konto WHERE kennung = ANY($1) AND x = $2', werte), zeilen);
  assert.deepEqual(letzte, ['SELECT kennung, saldo FROM konto WHERE kennung = ANY($1) AND x = $2', werte]);

  schlange.push({ liefert: [] });
  assert.deepEqual(await abfrage('SELECT 1'), []);
  assert.deepEqual(letzte, ['SELECT 1', []]);
});
