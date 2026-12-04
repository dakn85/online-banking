import assert from 'node:assert/strict';
import test from 'node:test';
import { Datenfehler, IBAN_LAENGE, KONTO_FEHLT, NAME_LAENGE, NAME_LEER, Namensfehler, eigenenNamenSetzen, finanzstatus, kontenSetzen, zuruecksetzen } from '../src/konten';

const LENA = 'lena.hoffmann';

test('BR-0001: Gesamtvermögen ist die Summe aller Salden, die Kreditkarte mindert es', async () => {
  await zuruecksetzen();
  assert.equal((await finanzstatus(LENA)).gesamtvermoegen, 1757.85);
});

test('BR-0002: verfügbarer Betrag nur beim Girokonto, Saldo plus Rahmen', async () => {
  await zuruecksetzen();
  const [giro, karte] = (await finanzstatus(LENA)).konten;
  assert.equal(giro.verfuegbarerBetrag, 3145.3);
  assert.equal('verfuegbarerBetrag' in karte, false);
  assert.equal('dispositionsrahmen' in karte, false);
});

test('Ein Girokonto ohne Dispositionsrahmen ist ein Datenfehler', async () => {
  await kontenSetzen(LENA, [{ kontoname: 'Girokonto', art: 'Girokonto', iban: 'DE02500105175407324911', saldo: 10, waehrung: 'EUR' }]);
  await assert.rejects(() => finanzstatus(LENA), Datenfehler);
  await zuruecksetzen();
});

test('PK-9: Die Meldung eines Datenfehlers nennt keine IBAN', async () => {
  await kontenSetzen(LENA, [{ kontoname: 'Girokonto', art: 'Girokonto', iban: 'DE89370400440532013000', saldo: 10, waehrung: 'EUR' }]);
  await assert.rejects(() => finanzstatus(LENA), (fehler: Error) => {
    assert.equal(fehler.message, 'Finanzstatus: Girokonto ohne Dispositionsrahmen');
    assert.doesNotMatch(fehler.message, /DE\d{2}/);
    return true;
  });
  await zuruecksetzen();
});

/* UC-001 A3 bis A5: eigener Kontoname (BR-0108, Konto.eigenerName, Konto.iban) */
const GIRO = 'DE02500105175407324911';
const TAGESGELD = 'DE97500105175407324947';
const JONAS = 'jonas.weber';
const namensfehler = async (fn: () => unknown, status: number, meldung: string) =>
  assert.rejects(async () => { await fn(); }, (e: unknown) => e instanceof Namensfehler && e.status === status && e.message === meldung);
const tagesgeld = async (kennung = LENA) => (await finanzstatus(kennung)).konten.find(k => k.art === 'Tagesgeldkonto')!;

test('UC-001 Schritt 5: ohne vergebenen Namen ist eigenerName vorhanden und null', async () => {
  await zuruecksetzen();
  for (const k of (await finanzstatus(LENA)).konten) {
    assert.equal('eigenerName' in k, true);
    assert.equal(k.eigenerName, null);
  }
});

test('BR-0108: der eigene Name steht am Konto der Kundin, Kontoname, Art, IBAN und Saldo bleiben', async () => {
  await zuruecksetzen();
  const vorher = await tagesgeld();
  const antwort = await eigenenNamenSetzen(LENA, 'DE97 5001 0517 5407 3249 47', '  Urlaubskasse  ');
  assert.equal(antwort.eigenerName, 'Urlaubskasse');
  assert.deepEqual(await tagesgeld(), { ...vorher, eigenerName: 'Urlaubskasse' });
  assert.equal((await tagesgeld(JONAS)).eigenerName, null, 'Jonas behält seine Konten ohne Namen');
});

test('BR-0108: fremde oder unbekannte IBAN ist 404 und ändert nichts', async () => {
  await zuruecksetzen();
  await namensfehler(() => eigenenNamenSetzen(LENA, 'DE02500105175407324999', 'Urlaubskasse'), 404, KONTO_FEHLT);
  await namensfehler(() => eigenenNamenSetzen(JONAS, TAGESGELD, 'Urlaubskasse'), 404, KONTO_FEHLT);
  assert.equal((await tagesgeld()).eigenerName, null);
});

test('BR-0108: zwei Konten dürfen denselben eigenen Namen tragen, unverändert speichern ist erlaubt', async () => {
  await zuruecksetzen();
  await eigenenNamenSetzen(LENA, GIRO, 'Urlaubskasse');
  await eigenenNamenSetzen(LENA, TAGESGELD, 'Urlaubskasse');
  assert.equal((await eigenenNamenSetzen(LENA, TAGESGELD, 'Urlaubskasse')).eigenerName, 'Urlaubskasse');
  assert.deepEqual((await finanzstatus(LENA)).konten.map(k => k.eigenerName), ['Urlaubskasse', null, 'Urlaubskasse']);
});

test('Konto.eigenerName: leer, nur Leerzeichen, kein Text oder länger als 60 Zeichen ist 400; der bisherige Name bleibt', async () => {
  await zuruecksetzen();
  await eigenenNamenSetzen(LENA, TAGESGELD, 'Urlaubskasse');
  for (const leer of ['', '   ', undefined, 42]) await namensfehler(() => eigenenNamenSetzen(LENA, TAGESGELD, leer), 400, NAME_LEER);
  await namensfehler(() => eigenenNamenSetzen(LENA, TAGESGELD, 'x'.repeat(61)), 400, NAME_LAENGE);
  assert.equal((await eigenenNamenSetzen(LENA, TAGESGELD, ` ${'x'.repeat(60)} `)).eigenerName, 'x'.repeat(60));
  await eigenenNamenSetzen(LENA, TAGESGELD, 'Urlaubskasse');
  await namensfehler(() => eigenenNamenSetzen(LENA, TAGESGELD, 'y'.repeat(61)), 400, NAME_LAENGE);
  assert.equal((await tagesgeld()).eigenerName, 'Urlaubskasse');
});

test('Konto.iban: eine IBAN mit anderer Länge als 22 Zeichen ist 400 vor der Suche nach dem Konto', async () => {
  await zuruecksetzen();
  await namensfehler(() => eigenenNamenSetzen(LENA, 'DE97 5001 0517 5407 3249', 'Urlaubskasse'), 400, IBAN_LAENGE);
  await namensfehler(() => eigenenNamenSetzen(LENA, 'DE9750010517540732494799', 'Urlaubskasse'), 400, IBAN_LAENGE);
});

test('ADR-002: der Reset entfernt jeden eigenen Namen', async () => {
  await zuruecksetzen();
  await eigenenNamenSetzen(LENA, TAGESGELD, 'Urlaubskasse');
  await zuruecksetzen();
  assert.equal((await tagesgeld()).eigenerName, null);
});
