import assert from 'node:assert/strict';
import test from 'node:test';
import { Nachrichtenfehler, liste, loeschen, oeffnen, ungelesenMarkieren, zuruecksetzen } from '../src/nachrichten';

const LENA = 'lena.hoffmann';
const JONAS = 'jonas.weber';

test('BR-0085: Liste nur der eigenen Nachrichten, neueste zuerst', async () => {
  await zuruecksetzen();
  assert.deepEqual((await liste(LENA)).nachrichten.map(n => n.versendetAm), ['2026-11-17', '2026-11-12', '2026-11-02']);
  assert.equal((await liste(JONAS)).nachrichten.length, 1);
  assert.deepEqual(await liste('lasttest-001'), { nachrichten: [], anzahlUngelesen: 0 });
});

test('BR-0085: fremde und unbekannte Kennung ergeben 404, zu lange 400, nichts ändert sich', async () => {
  await zuruecksetzen();
  const fremd = (await liste(JONAS)).nachrichten[0].nachrichtId;
  for (const aktion of [oeffnen, loeschen, ungelesenMarkieren]) {
    await assert.rejects(() => aktion(LENA, fremd), (e: unknown) => e instanceof Nachrichtenfehler && e.status === 404);
    await assert.rejects(() => aktion(LENA, 'N-unbekannt'), (e: unknown) => e instanceof Nachrichtenfehler && e.status === 404);
    await assert.rejects(() => aktion(LENA, 'N'.repeat(37)), (e: unknown) => e instanceof Nachrichtenfehler && e.status === 400);
  }
  assert.equal((await liste(JONAS)).nachrichten.length, 1);
  assert.equal((await liste(LENA)).anzahlUngelesen, 2);
});

test('BR-0086, BR-0087: Öffnen setzt gelesen und senkt die Zahl, erneutes Öffnen ändert nichts', async () => {
  await zuruecksetzen();
  const [erste] = (await liste(LENA)).nachrichten;
  assert.equal((await oeffnen(LENA, erste.nachrichtId)).gelesen, true);
  assert.equal((await liste(LENA)).anzahlUngelesen, 1);
  await oeffnen(LENA, erste.nachrichtId);
  assert.equal((await liste(LENA)).anzahlUngelesen, 1);
});

test('BR-0086: Löschen entfernt die Nachricht und senkt die Zahl nur bei einer ungelesenen', async () => {
  await zuruecksetzen();
  const [ungelesen, , gelesen] = (await liste(LENA)).nachrichten;
  await loeschen(LENA, gelesen.nachrichtId);
  assert.equal((await liste(LENA)).anzahlUngelesen, 2);
  await loeschen(LENA, ungelesen.nachrichtId);
  assert.deepEqual({ n: (await liste(LENA)).nachrichten.length, u: (await liste(LENA)).anzahlUngelesen }, { n: 1, u: 1 });
});

test('BR-0086, BR-0087: Als ungelesen markieren setzt ungelesen, erhöht die Zahl und lässt den Text', async () => {
  await zuruecksetzen();
  const gelesen = (await liste(LENA)).nachrichten[2];
  const antwort = await ungelesenMarkieren(LENA, gelesen.nachrichtId);
  assert.deepEqual({ g: antwort.gelesen, t: antwort.text }, { g: false, t: gelesen.text });
  assert.equal((await liste(LENA)).anzahlUngelesen, 3);
  await ungelesenMarkieren(LENA, gelesen.nachrichtId);
  assert.equal((await liste(LENA)).anzahlUngelesen, 3);
});
