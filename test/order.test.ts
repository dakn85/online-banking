import assert from 'node:assert/strict';
import test from 'node:test';
import { depotVon } from '../src/depot';
import { finanzstatus } from '../src/konten';
import { kundeMitKennung } from '../src/kunden';
import {
  BESTAND_FEHLER, DECKUNG_FEHLER, ERLOES_FEHLER, GUELTIGKEIT_FEHLER, LIMIT_FEHLER, Ordereingabe, Orderfehler, STUECK_FEHLER,
  bestaetigen, kostenVon, offeneNachziehen, ordersVon, pruefen,
} from '../src/order';
import { demoZuruecksetzen } from '../src/testdaten';
import { umsaetzeVon } from '../src/umsaetze';
import { kurseAnhalten, kurseLaufenLassen } from '../src/wertpapiere';

const JETZT = Date.UTC(2026, 11, 16, 13, 0, 0);
const LENA = 'lena.hoffmann';
const QSW = 'DE000QSW4204';
const kaufen = (stueck: number, mehr: Partial<Ordereingabe> = {}): Ordereingabe =>
  ({ isin: QSW, richtung: 'Kauf', stueck, orderart: 'Market', handelsplatz: 'Börse', ...mehr });
const verkaufen = (stueck: number, mehr: Partial<Ordereingabe> = {}): Ordereingabe => kaufen(stueck, { richtung: 'Verkauf', ...mehr });
const kunde = async (kennung = LENA) => (await kundeMitKennung(kennung))!;
const giro = async (kennung = LENA) => (await finanzstatus(kennung)).konten.find(k => k.art === 'Girokonto')!;
const position = async (isin: string, kennung = LENA) => (await depotVon(kennung, JETZT)).positionen.find(p => p.wertpapier.isin === isin);

async function ausgangsstand() {
  kurseLaufenLassen();
  await demoZuruecksetzen();
  kurseAnhalten(JETZT);
}

async function abgelehnt(versuch: Promise<unknown>, status: number, meldung: string) {
  await assert.rejects(versuch, (f: unknown) => f instanceof Orderfehler && f.status === status && f.message === meldung);
}

test('Kosten: 0,25 % Provision, mindestens 4,90 €, höchstens 29,90 €, plus Entgelt des Handelsplatzes', () => {
  assert.deepEqual(kostenVon(1000, 'Börse'), { provision: 4.90, handelsplatzentgelt: 1.50, kosten: 6.40 });
  assert.deepEqual(kostenVon(5000, 'Direkthandel'), { provision: 12.50, handelsplatzentgelt: 0, kosten: 12.50 });
  assert.deepEqual(kostenVon(20_000, 'Börse'), { provision: 29.90, handelsplatzentgelt: 1.50, kosten: 31.40 });
});

test('Vorschau Kauf Market: Briefkurs, Kurswert plus Kosten, Verrechnungskonto ist das Girokonto', async () => {
  await ausgangsstand();
  const v = await pruefen(LENA, kaufen(10), JETZT);
  assert.equal(v.kurs, 176.39);
  assert.equal(v.kurswert, 1763.90);
  assert.deepEqual([v.provision, v.handelsplatzentgelt, v.kosten, v.gesamtbetrag], [4.90, 1.50, 6.40, 1770.30]);
  assert.equal(v.verrechnungskonto, (await giro()).iban);
  assert.equal(v.gueltigBis, '2026-12-16', 'Market gilt nur heute');
});

test('Vorschau Verkauf Market: Geldkurs, Kurswert minus Kosten; Limit-Order rechnet mit dem Limit', async () => {
  await ausgangsstand();
  const v = await pruefen(LENA, verkaufen(12, { handelsplatz: 'Direkthandel' }), JETZT);
  assert.deepEqual([v.kurs, v.kurswert, v.provision, v.kosten, v.gesamtbetrag], [176.21, 2114.52, 5.29, 5.29, 2109.23]);
  const l = await pruefen(LENA, kaufen(10, { orderart: 'Limit', limit: 170, gueltigBis: '2026-12-31' }), JETZT);
  assert.deepEqual([l.kurs, l.kurswert, l.limit, l.gueltigBis], [170, 1700, 170, '2026-12-31']);
});

test('Feldregeln: Stück, Limit, Gültigkeit und Wertpapier', async () => {
  await ausgangsstand();
  for (const stueck of [0, 10_001, 1.5, NaN]) await abgelehnt(pruefen(LENA, kaufen(stueck), JETZT), 400, STUECK_FEHLER);
  for (const limit of [0, -1, 1.234]) await abgelehnt(pruefen(LENA, kaufen(1, { orderart: 'Limit', limit }), JETZT), 400, LIMIT_FEHLER);
  for (const gueltigBis of ['2026-12-15', '2027-03-17', '16.12.2026']) {
    await abgelehnt(pruefen(LENA, kaufen(1, { orderart: 'Limit', limit: 170, gueltigBis }), JETZT), 400, GUELTIGKEIT_FEHLER);
  }
  await pruefen(LENA, kaufen(1, { orderart: 'Limit', limit: 170, gueltigBis: '2027-03-16' }), JETZT); // genau 90 Tage
  await assert.rejects(pruefen(LENA, kaufen(1, { isin: 'DE0000000000' }), JETZT), (f: unknown) => f instanceof Orderfehler && f.status === 404);
});

test('Deckung und Bestand: Kauf bis zum verfügbaren Betrag, Verkauf bis zum Bestand', async () => {
  await ausgangsstand();
  await abgelehnt(pruefen(LENA, kaufen(10_000, { isin: 'DE000HPH3100' }), JETZT), 422, DECKUNG_FEHLER);
  await abgelehnt(pruefen(LENA, verkaufen(13), JETZT), 422, BESTAND_FEHLER);
  await abgelehnt(pruefen('jonas.weber', verkaufen(1), JETZT), 422, BESTAND_FEHLER);

});

test('Verkauf, dessen Kurswert die Kosten nicht deckt: abgelehnt, nichts gebucht', async () => {
  await ausgangsstand();
  // 1 Stück mit Limit 5,00 €: Kurswert 5,00 € gegen Kosten 4,90 € + 1,50 € an der Börse
  await abgelehnt(pruefen(LENA, verkaufen(1, { orderart: 'Limit', limit: 5 }), JETZT), 422, ERLOES_FEHLER);
  // im Direkthandel ohne Entgelt bleibt eine Gutschrift von 0,10 €
  assert.equal((await pruefen(LENA, verkaufen(1, { orderart: 'Limit', limit: 5, handelsplatz: 'Direkthandel' }), JETZT)).gesamtbetrag, 0.1);
});

test('Bestätigen Kauf Market: ausgeführt zum Briefkurs, Girokonto belastet, Position gewichtet zugekauft, Umsatz gebucht', async () => {
  await ausgangsstand();
  const vorher = await giro();
  // Die Saat bucht relativ zum echten Datum, die Order zur festen Zeit JETZT: geprüft wird der Umsatz, der neu dazukommt.
  const frueher = new Set((await umsaetzeVon(LENA, vorher.iban))!.map(u => u.umsatzId));
  const { neu, order } = await bestaetigen(await kunde(), 'auftrag-1', kaufen(10), JETZT);
  assert.equal(neu, true);
  assert.equal(order.status, 'ausgeführt');
  assert.equal(order.ausfuehrungskurs, 176.39);
  assert.equal(order.gesamtbetrag, 1770.30);
  assert.equal(Math.round(((vorher.saldo - (await giro()).saldo)) * 100) / 100, 1770.30);
  const p = (await position(QSW))!;
  assert.equal(p.stueck, 22);
  assert.equal(p.einstandskurs, 158.07, '(12 × 142,80 + 10 × 176,39) / 22');
  const gebucht = (await umsaetzeVon(LENA, vorher.iban))!.filter(u => !frueher.has(u.umsatzId));
  assert.equal(gebucht.length, 1, 'genau ein Umsatz gebucht');
  const [umsatz] = gebucht;
  assert.equal(umsatz.gegenpartei, 'Wertpapierkauf');
  assert.equal(umsatz.verwendungszweck, 'Quantis Software SE, 10 Stück zu 176,39 €');
  assert.equal(umsatz.betrag, -1770.30);
});

test('Bestätigen genau einmal: dieselbe Auftrags-Kennung bucht nicht noch einmal', async () => {
  await ausgangsstand();
  const k = await kunde();
  await bestaetigen(k, 'auftrag-2', kaufen(1), JETZT);
  const saldo = (await giro()).saldo;
  const zweit = await bestaetigen(k, 'auftrag-2', kaufen(1), JETZT);
  assert.equal(zweit.neu, false);
  assert.equal((await giro()).saldo, saldo);
  assert.equal((await ordersVon(LENA)).length, 1);
});

test('Verkauf aller Stücke: Gutschrift, die Position entfällt', async () => {
  await ausgangsstand();
  const vorher = (await giro()).saldo;
  const { order } = await bestaetigen(await kunde(), 'auftrag-3', verkaufen(12), JETZT);
  assert.equal(order.ausfuehrungskurs, 176.21);
  assert.equal(Math.round(((await giro()).saldo - vorher) * 100) / 100, order.gesamtbetrag);
  assert.equal(await position(QSW), undefined);
});

test('Limit-Order: offen, solange der Kurs das Limit nicht erreicht; bindet Stücke; läuft ab', async () => {
  await ausgangsstand();
  const k = await kunde();
  const verkauf = await bestaetigen(k, 'auftrag-4', verkaufen(12, { orderart: 'Limit', limit: 999, gueltigBis: '2026-12-17' }), JETZT);
  assert.equal(verkauf.order.status, 'offen');
  assert.equal((await position(QSW))!.stueck, 12, 'noch nicht verkauft');
  await abgelehnt(pruefen(LENA, verkaufen(1), JETZT), 422, BESTAND_FEHLER);
  assert.equal(await offeneNachziehen(kunde, JETZT + 60_000), 0, 'Kurs unter dem Limit: bleibt offen');
  assert.equal(await offeneNachziehen(kunde, Date.UTC(2026, 11, 18, 9, 0, 0)), 1);
  assert.equal((await ordersVon(LENA))[0].status, 'abgelaufen');
  await pruefen(LENA, verkaufen(1), JETZT); // die Stücke sind wieder frei
});

test('Limit-Kauf über dem Briefkurs: sofort ausgeführt zum Briefkurs, nicht zum Limit', async () => {
  await ausgangsstand();
  const { order } = await bestaetigen(await kunde(), 'auftrag-5', kaufen(2, { orderart: 'Limit', limit: 200 }), JETZT);
  assert.equal(order.status, 'ausgeführt');
  assert.equal(order.ausfuehrungskurs, 176.39);
});
