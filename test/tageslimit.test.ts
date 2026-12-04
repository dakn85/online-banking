import assert from 'node:assert/strict';
import test from 'node:test';
import { istLastkunde } from '../src/kunden';
import { lesen, setzen, STANDARDLIMIT, TAGESLIMIT_FEHLER, Tageslimitfehler, zuruecksetzen } from '../src/tageslimit';
import { demoZuruecksetzen } from '../src/testdaten';

const LENA = 'lena.hoffmann';
const JONAS = 'jonas.weber';
const abgelehnt = async (wert: unknown) => await assert.rejects(() => setzen(LENA, wert), (e: unknown) =>
  e instanceof Tageslimitfehler && e.status === 400 && e.message === TAGESLIMIT_FEHLER);

test('BR-0070: anfangs gilt das Standardlimit von 5.000,00 EUR', async () => {
  await zuruecksetzen();
  assert.deepEqual(await lesen(LENA), { tageslimit: 5000, standardlimit: 5000 });
  assert.equal(STANDARDLIMIT, 5000);
});

test('UC-015: die Kundin senkt ihr Tageslimit und hebt es bis zum Standardlimit wieder an', async () => {
  await zuruecksetzen();
  assert.deepEqual(await setzen(LENA, 1000), { tageslimit: 1000, standardlimit: 5000 });
  assert.equal((await lesen(LENA)).tageslimit, 1000);
  assert.deepEqual(await setzen(LENA, 5000), { tageslimit: 5000, standardlimit: 5000 });
});

test('BR-0070: 0,00 EUR ist erlaubt, zwei Nachkommastellen auch', async () => {
  await zuruecksetzen();
  assert.equal((await setzen(LENA, 0)).tageslimit, 0);
  assert.equal((await setzen(LENA, 1234.56)).tageslimit, 1234.56);
  assert.equal((await setzen(LENA, 0.1 + 0.2)).tageslimit, 0.3);
});

test('UC-015 A1: leer, keine Zahl, unter 0, über dem Standardlimit oder mehr als zwei Nachkommastellen ändert nichts', async () => {
  await zuruecksetzen();
  await setzen(LENA, 1000);
  for (const wert of [undefined, null, '', '1000', Number.NaN, Infinity, -0.01, 5000.01, 6000, 10.005]) await abgelehnt(wert);
  assert.equal((await lesen(LENA)).tageslimit, 1000);
});

test('BR-0070: das Tageslimit gilt je Kundin', async () => {
  await zuruecksetzen();
  await setzen(LENA, 200);
  assert.equal((await lesen(JONAS)).tageslimit, 5000);
});

test('POST /api/test/reset: der Demo-Reset setzt das Tageslimit der Demo-Kundinnen zurück, nicht das der Lastkunden', async () => {
  await setzen(LENA, 200);
  await setzen('lasttest-001', 300);
  await demoZuruecksetzen();
  assert.equal((await lesen(LENA)).tageslimit, 5000);
  assert.equal((await lesen('lasttest-001')).tageslimit, 300);
  await zuruecksetzen(istLastkunde);
  assert.equal((await lesen('lasttest-001')).tageslimit, 5000);
});
