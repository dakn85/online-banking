import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kurseAnhalten, kurseLaufenLassen } from '../src/wertpapiere';
import { trefferVon } from '../src/wertpapiersuche';

test('BR-0119: Teilzeichenfolge in Name, WKN oder ISIN, ohne Groß- und Kleinschreibung, nach Name sortiert', () => {
  assert.deepEqual(trefferVon('atlas').map(w => w.wkn), ['ATD040', 'ATE020', 'ATS030', 'ATW010']);
  assert.deepEqual(trefferVon('qsw4').map(w => w.name), ['Quantis Software SE']);
  assert.deepEqual(trefferVon('de000nwe1001').map(w => w.wkn), ['NWE100']);
  assert.deepEqual(trefferVon('  Helvara  ').map(w => w.isin), ['DE000HPH3100'], 'Randleerzeichen zählen nicht');
  assert.deepEqual(trefferVon('xyz'), [], 'UC-028 A2: kein Treffer');
});

test('BR-0119: der Dienst nimmt jeden Suchbegriff; leer findet das ganze Angebot', () => {
  assert.equal(trefferVon('').length, 12);
  assert.ok(trefferVon('a').length > 0, 'ein Zeichen: Mindestlänge gilt nur in der Maske (UC-028 A1)');
});

test('UC-028 Schritt 4: Kurs und Veränderung heute wie im Depot, im Ausgangsstand fest', () => {
  kurseAnhalten();
  try {
    const [q] = trefferVon('Quantis');
    assert.deepEqual(q, { name: 'Quantis Software SE', wkn: 'QSW420', isin: 'DE000QSW4204', art: 'Aktie', kurs: 176.30, veraenderungHeuteProzent: 1.41 });
    const [h] = trefferVon('HPH310');
    assert.equal(h.veraenderungHeuteProzent, -0.89);
  } finally {
    kurseLaufenLassen();
  }
});
