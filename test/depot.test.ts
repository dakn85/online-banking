import assert from 'node:assert/strict';
import test from 'node:test';
import { AUSGANGSPOSITIONEN, bewerten, depotVon, zuruecksetzen } from '../src/depot';
import { lastkundenAnlegen } from '../src/testdaten';
import { ANHALTEN_MS, KURSTAKT_MS, angebot, kursstand, kurseAnhalten, kurseLaufenLassen, marktzeit } from '../src/wertpapiere';

const JETZT = Date.UTC(2026, 11, 14, 10, 0, 0);
const angehalten = () => { kurseLaufenLassen(); kurseAnhalten(JETZT); };

test('BR-0117: nach dem Test-Reset stehen die Kurse 15 Minuten auf dem Ausgangsstand', () => {
  angehalten();
  assert.deepEqual(kursstand('DE000NWE1001', JETZT), { kurs: 24.86, vortagesschluss: 24.31 });
  assert.deepEqual(kursstand('DE000NWE1001', JETZT + ANHALTEN_MS - 1), { kurs: 24.86, vortagesschluss: 24.31 });
  assert.deepEqual(kursstand('IE000ATW0109', JETZT + 60_000), { kurs: 98.42, vortagesschluss: 97.96 });
});

test('BR-0117: danach bewegen sich die Kurse wieder, ohne Sprung vom Ausgangsstand aus', () => {
  angehalten();
  const nach = JETZT + ANHALTEN_MS;
  assert.equal(kursstand('DE000HPH3100', nach)!.kurs, 318.55, 'im ersten Takt nach dem Anhalten noch der Ausgangskurs');
  const spaeter = [1, 2, 12, 120].map(takte => kursstand('DE000HPH3100', nach + takte * KURSTAKT_MS)!.kurs);
  assert.ok(spaeter.some(kurs => kurs !== 318.55), 'die Kurse laufen weiter');
  assert.ok(Math.abs(spaeter[0] - 318.55) < 318.55 * 0.005, 'ein Takt bewegt den Kurs nur wenig');
});

test('BR-0117: alle Kurse bewegen sich im Takt von 5 Sekunden und sind für alle gleich', () => {
  kurseLaufenLassen();
  const beginn = Math.ceil(JETZT / KURSTAKT_MS) * KURSTAKT_MS;
  for (const { isin } of angebot()) {
    assert.deepEqual(kursstand(isin, beginn), kursstand(isin, beginn + KURSTAKT_MS - 1), `${isin} bleibt innerhalb eines Takts gleich`);
  }
  const ueberTag = Array.from({ length: 200 }, (_, i) => kursstand('DE000QSW4204', beginn + i * 7 * KURSTAKT_MS)!.kurs);
  assert.ok(new Set(ueberTag).size > 50, 'über den Tag ändern sich die Kurse');
  assert.ok(ueberTag.every(kurs => kurs > 0), 'kein Kurs fällt auf null');
  assert.equal(marktzeit(beginn), beginn, 'ohne Test-Reset folgen die Kurse der Uhr');
});

test('BR-0118: Depotwert, Veränderung heute und Gewinn/Verlust von lena.hoffmann im Ausgangsstand', async () => {
  angehalten();
  await zuruecksetzen();
  const depot = await depotVon('lena.hoffmann', JETZT);
  assert.deepEqual(
    [depot.depotwert, depot.veraenderungHeuteEuro, depot.veraenderungHeuteProzent, depot.gewinnVerlustGesamtEuro, depot.gewinnVerlustGesamtProzent],
    [13342.55, 125.25, 0.95, 1198.95, 9.87]);
  assert.deepEqual(depot.positionen.map(p => [p.wertpapier.name, p.stueck, p.einstandskurs, p.wertpapier.kurs, p.kurswert, p.veraenderungHeuteProzent, p.gewinnVerlustEuro, p.gewinnVerlustProzent]), [
    ['Atlas Welt Aktien UCITS ETF', 60, 81.25, 98.42, 5905.2, 0.47, 1030.2, 21.13],
    ['Quantis Software SE', 12, 142.8, 176.3, 2115.6, 1.41, 402, 23.46],
    ['Nordwind Energie AG', 150, 27.4, 24.86, 3729, 2.26, -381, -9.27],
    ['Helvara Pharma AG', 5, 289, 318.55, 1592.75, -0.89, 147.75, 10.22],
  ]);
  assert.deepEqual(depot.positionen[0].wertpapier, { name: 'Atlas Welt Aktien UCITS ETF', wkn: 'ATW010', isin: 'IE000ATW0109', art: 'ETF', kurs: 98.42 });
});

test('UC-027 A2: ein Depot ohne Position hat überall 0', async () => {
  angehalten();
  await zuruecksetzen();
  assert.deepEqual(await depotVon('jonas.weber', JETZT), {
    depotwert: 0, veraenderungHeuteEuro: 0, veraenderungHeuteProzent: 0, gewinnVerlustGesamtEuro: 0, gewinnVerlustGesamtProzent: 0, positionen: [],
  });
});

test('PK-190 E1: die Lastkunden haben dieselben Positionen wie lena.hoffmann', async () => {
  angehalten();
  await lastkundenAnlegen();
  const last = await depotVon('lasttest-007', JETZT);
  assert.equal(last.depotwert, 13342.55);
  assert.deepEqual(last.positionen.map(p => p.wertpapier.isin), AUSGANGSPOSITIONEN.map(p => p.isin));
});

test('BR-0118: Veränderung heute in Prozent bezieht sich auf den Depotwert zu den Vortagesschlüssen', () => {
  angehalten();
  const depot = bewerten([{ isin: 'DE000HPH3100', stueck: 2, einstandskurs: 300 }], JETZT);
  assert.equal(depot.veraenderungHeuteEuro, -5.7); // 2 × (318,55 − 321,40)
  assert.equal(depot.veraenderungHeuteProzent, -0.89); // −5,70 / 642,80
  assert.equal(depot.gewinnVerlustGesamtProzent, 6.18); // 37,10 / 600,00
});

test.after(() => kurseLaufenLassen());
