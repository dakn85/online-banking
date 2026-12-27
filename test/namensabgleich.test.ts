import assert from 'node:assert/strict';
import test from 'node:test';
import { finanzstatus, zuruecksetzen as kontenZuruecksetzen } from '../src/konten';
import { namensabgleich } from '../src/namensabgleich';
import { zuruecksetzen as limitZuruecksetzen } from '../src/tageslimit';
import { ausfuehren, zuruecksetzen } from '../src/ueberweisung';

const LENA = { kennung: 'lena.hoffmann' };
const GIRO = 'DE02500105175407324911';
const MOEBEL = 'DE89370400440532013000';
const auftrag = (mehr = {}) => ({ auftragsId: 'n-1', auftraggeberIban: GIRO, empfaenger: 'Stadtwerke Nord', empfaengerIban: MOEBEL, betrag: 50, verwendungszweck: 'Rechnung 4711', ...mehr });
const frisch = async () => { await kontenZuruecksetzen(); await zuruecksetzen(); await limitZuruecksetzen(); };

test('BR-0138: passt ohne Beachtung von Groß-/Kleinschreibung und Leerzeichen am Rand', async () => {
  assert.equal(await namensabgleich('  möbel nord gmbh ', MOEBEL), 'passt');
});

test('BR-0138: keine Teil- oder Ähnlichkeitsprüfung', async () => {
  for (const name of ['Möbel Nord', 'Möbel  Nord GmbH', 'Moebel Nord GmbH', 'Stadtwerke Nord']) {
    assert.equal(await namensabgleich(name, MOEBEL), 'passt_nicht', name);
  }
});

test('BR-0138: die Konten der Demo-Kundinnen stehen im Verzeichnis, andere IBANs nicht', async () => {
  await frisch();
  assert.equal(await namensabgleich('Lena Hoffmann', GIRO), 'passt');
  assert.equal(await namensabgleich('Jonas Weber', 'DE38500105175407325039'), 'passt');
  assert.equal(await namensabgleich('Möbel Nord GmbH', 'DE91100000000123456789'), 'keine_pruefung_moeglich');
});

test('BR-0138: beim Bestätigen ermittelt, blockiert nichts und steht auch bei der Wiederholung an der Überweisung', async () => {
  await frisch();
  const erste = await ausfuehren(LENA, auftrag());
  assert.equal(erste.ueberweisung.namensabgleich, 'passt_nicht');
  assert.equal(erste.ueberweisung.status, 'ausgefuehrt');
  const wiederholt = await ausfuehren(LENA, auftrag());
  assert.equal(wiederholt.neu, false);
  assert.equal(wiederholt.ueberweisung.namensabgleich, 'passt_nicht');
  assert.equal((await finanzstatus(LENA.kennung)).konten[0].saldo, 2095.3);
});
