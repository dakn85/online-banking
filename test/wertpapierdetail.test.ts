import assert from 'node:assert/strict';
import test from 'node:test';
import { zuruecksetzen } from '../src/depot';
import { detailVon, istZeitraum, verlaufVon } from '../src/wertpapierdetail';
import { ANHALTEN_MS, KURSTAKT_MS, geldBrief, kurseAnhalten, kurseLaufenLassen, kursstand, tagesspanne } from '../src/wertpapiere';

const JETZT = Date.UTC(2026, 11, 16, 13, 0, 0);
const angehalten = () => { kurseLaufenLassen(); kurseAnhalten(JETZT); };

test('Geld- und Briefkurs: halbe Spanne 0,05 % bei Aktien, 0,025 % bei ETFs, auf Cent gerundet, mindestens 1 Cent', () => {
  assert.deepEqual(geldBrief(176.30, 'Aktie'), { geld: 176.21, brief: 176.39 });
  assert.deepEqual(geldBrief(98.42, 'ETF'), { geld: 98.40, brief: 98.44 });
  assert.deepEqual(geldBrief(10, 'ETF'), { geld: 9.99, brief: 10.01 }, 'mindestens ein Cent');
});

test('Wertpapierdetail im Ausgangsstand: Kurse, Spanne und Bestand von lena.hoffmann', async () => {
  angehalten();
  await zuruecksetzen();
  const d = (await detailVon('lena.hoffmann', 'DE000QSW4204', JETZT))!;
  assert.equal(d.wertpapier.name, 'Quantis Software SE');
  assert.equal(d.wertpapier.kurs, 176.30);
  assert.equal(d.vortagesschluss, 173.85);
  assert.equal(d.veraenderungHeuteEuro, 2.45);
  assert.equal(d.veraenderungHeuteProzent, 1.41);
  assert.deepEqual([d.geldkurs, d.briefkurs], [176.21, 176.39]);
  assert.deepEqual([d.tageshoch, d.tagestief], [177.98, 173.29]);
  assert.deepEqual(d.bestand, { stueck: 12, einstandskurs: 142.80, kurswert: 2115.60, gewinnVerlustEuro: 402.00, gewinnVerlustProzent: 23.46 });
});

test('Wertpapierdetail ohne Bestand und außerhalb des Angebots', async () => {
  angehalten();
  await zuruecksetzen();
  assert.equal((await detailVon('lena.hoffmann', 'DE000EMB2500', JETZT))!.bestand, null);
  assert.equal((await detailVon('jonas.weber', 'DE000QSW4204', JETZT))!.bestand, null, 'leeres Depot');
  assert.equal(await detailVon('lena.hoffmann', 'DE0000000000', JETZT), undefined);
});

test('Tageshoch und Tagestief schließen den aktuellen Kurs ein und schreiben sich mit den Takten fort', () => {
  angehalten();
  const nach = JETZT + ANHALTEN_MS;
  for (let i = 0; i < 240; i++) {
    const t = nach + i * KURSTAKT_MS;
    const { hoch, tief } = tagesspanne('DE000HPH3100', t)!;
    const kurs = kursstand('DE000HPH3100', t)!.kurs;
    assert.ok(tief <= kurs && kurs <= hoch, `Takt ${i}: ${tief} ≤ ${kurs} ≤ ${hoch}`);
  }
  angehalten();
  assert.deepEqual(tagesspanne('DE000HPH3100', JETZT), { hoch: 322.49, tief: 316.93 }, 'nach dem Reset wieder die Spanne des Ausgangsstands');
});

test('Kursverlauf: Raster je Zeitraum, ältester Punkt zuerst, der aktuelle Kurs als letzter', () => {
  angehalten();
  const zaehlen = (z: '1T' | '1W' | '1M' | '1J') => verlaufVon('DE000QSW4204', z, JETZT)!;
  const tag = zaehlen('1T');
  assert.equal(tag.length, 97, 'die letzten 24 Stunden alle 15 Minuten (gestern 14:00 bis heute 13:45 Uhr) und der Kurs von 14:00 Uhr');
  assert.equal(tag.at(-1)!.kurs, 176.30);
  assert.equal(tag.at(-1)!.zeit, new Date(JETZT).toISOString());
  assert.ok(tag.every((p, i) => i === 0 || p.zeit > tag[i - 1].zeit), 'aufsteigend');
  assert.equal(zaehlen('1W').length, 169);
  assert.equal(zaehlen('1M').length, 32);
  assert.equal(zaehlen('1J').length, 54);
  assert.equal(verlaufVon('DE0000000000', '1T', JETZT), undefined);
});

test('Zeitraum: nur 1T, 1W, 1M und 1J', () => {
  assert.ok(['1T', '1W', '1M', '1J'].every(istZeitraum));
  assert.ok(!['2T', '', '1t', undefined].some(istZeitraum));
});
