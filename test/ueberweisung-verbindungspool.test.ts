import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { Client } from 'pg';

// Ohne Typen im Build (moduleResolution des Skripts): das Paket lädt zur Laufzeit einen echten Postgres-Server als Kindprozess.
const { default: EmbeddedPostgres } = require('embedded-postgres');

const PORT = 55481;
const PASSWORT = 'online-banking-test';
const LENA = 'lena.hoffmann';
const LENA_GIRO = 'DE02500105175407324911';
const MARIA = 'maria.schulz';
const MARIA_GIRO = 'DE16500105175407325047';
const auftrag = (auftragsId: string, auftraggeberIban: string, betrag: number, verwendungszweck: string) =>
  ({ auftragsId, auftraggeberIban, empfaenger: 'Möbel Nord GmbH', empfaengerIban: 'DE89 3704 0044 0532 0130 00', betrag, verwendungszweck });
const warten = (ms: number) => new Promise(weiter => setTimeout(weiter, ms));

test('UC-002 BR-0006, BR-0012: die Überweisung gelingt auch, wenn viele andere Überweisungen den Verbindungspool belegen', async () => {
  const server = new EmbeddedPostgres({ databaseDir: mkdtempSync(join(tmpdir(), 'online-banking-pg-')), user: 'postgres', password: PASSWORT, port: PORT, persistent: false });
  await server.initialise();
  await server.start();
  // Der Dienst liest DATABASE_URL beim Laden von src/datenbank.ts; darum erst danach die Module laden.
  process.env.DATABASE_URL = `postgres://postgres:${PASSWORT}@localhost:${PORT}/postgres`;
  const datenbank = await import('../src/datenbank');
  const konten = await import('../src/konten');
  const kunden = await import('../src/kunden');
  const ueberweisung = await import('../src/ueberweisung');
  const umsaetze = await import('../src/umsaetze');
  const sperre = new Client({ connectionString: process.env.DATABASE_URL });
  const andere: Promise<unknown>[] = [];
  let ergebnis: Awaited<ReturnType<typeof ueberweisung.ausfuehren>> | undefined;
  let vorher = 0;
  try {
    await sperre.connect();
    await datenbank.vorbereiten();
    vorher = (await konten.finanzstatus(LENA)).konten[0].saldo;
    // Eine Sitzung hält die Sperre von Maria. Jede Überweisung an Maria wartet darin und belegt dabei eine Verbindung des Pools (ueberweisung.ts, transaktion).
    await sperre.query('SELECT pg_advisory_lock(hashtext($1))', [MARIA]);
    for (let i = 0; i < 10; i++) andere.push(ueberweisung.ausfuehren({ kennung: MARIA }, auftrag(`m-${i}`, MARIA_GIRO, 1, 'Sammelauftrag')).catch(fehler => fehler));
    // Warten, bis alle zehn Verbindungen des Pools in der Sperre hängen; Postgres zählt die wartenden Sperren.
    for (let i = 0; i < 100; i++) {
      const { rows } = await sperre.query<{ n: number }>(`SELECT count(*)::int AS n FROM pg_locks WHERE locktype = 'advisory' AND NOT granted`);
      if (rows[0].n >= 10) break;
      await warten(50);
    }
    try {
      // Der Pool ist voll: Wie in main.ts wird zuerst die Kundin nachgeschlagen, dann die Überweisung ausgeführt.
      const lena = await kunden.kundeMitKennung(LENA);
      ergebnis = await ueberweisung.ausfuehren(lena!, auftrag('l-1', LENA_GIRO, 50, 'Rechnung 4711'));
    } finally {
      await sperre.query('SELECT pg_advisory_unlock(hashtext($1))', [MARIA]).catch(() => undefined);
      await Promise.all(andere);
    }
    assert.ok(ergebnis);
    assert.equal(ergebnis.neu, true, 'die Überweisung wird ausgeführt');
    assert.equal(ergebnis.ueberweisung.betrag, 50);
    assert.equal((await konten.finanzstatus(LENA)).konten[0].saldo.toFixed(2), (vorher - 50).toFixed(2), 'BR-0006: der Saldo sinkt um 50 €');
    const buchungen = (await umsaetze.umsaetzeVon(LENA, LENA_GIRO)) ?? [];
    const neu = buchungen.filter(u => u.verwendungszweck === 'Rechnung 4711');
    assert.equal(neu.length, 1, 'BR-0012: genau ein Umsatz');
    assert.equal(neu[0].betrag, -50, 'BR-0012: der Betrag als Ausgang');
  } finally {
    await sperre.end().catch(() => undefined);
    await datenbank.beenden();
    await server.stop();
  }
});
