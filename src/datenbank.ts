/* Ablage in Postgres, wenn DATABASE_URL gesetzt ist; sonst bleibt alles im Speicher des Prozesses (ADR-002).
   Schema und Ausgangsstand stehen als SQL unter db/ und laufen bei jedem Start (idempotent). */
import { AsyncLocalStorage } from 'node:async_hooks';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool, PoolClient, types } from 'pg';
import type { Auswahl } from './kunden';

// Beträge als Zahl in Euro (ADR-005), Kalendertage als JJJJ-MM-TT, Zähler als Zahl.
types.setTypeParser(types.builtins.NUMERIC, Number);
types.setTypeParser(types.builtins.DATE, (tag: string) => tag);
types.setTypeParser(types.builtins.INT8, Number);

const url = process.env.DATABASE_URL;
const pool = url ? new Pool({ connectionString: url, options: '-c TimeZone=UTC', allowExitOnIdle: true }) : undefined;

/** true, wenn die Daten in Postgres liegen. */
export const mitDatenbank = pool !== undefined;

/** Ordner der SQL-Dateien: neben dist/ im Image, neben build-test/src/ in den Unit-Tests. */
const ordner = [join(__dirname, '..', 'db'), join(__dirname, '..', '..', 'db')].find(o => existsSync(o)) ?? join(__dirname, '..', 'db');
const skript = (datei: string) => readFileSync(join(ordner, datei), 'utf8');
const SCHEMA = '001_schema.sql';
const AUSGANGSSTAND = '002_ausgangsstand.sql';

let bereit: Promise<void> | undefined;

/** Legt Schema und Ausgangsstand an, einmal je Prozess; jede Abfrage wartet darauf. */
export function vorbereiten(): Promise<void> {
  if (!pool) return Promise.resolve();
  bereit ??= (async () => {
    await pool.query(skript(SCHEMA));
    await pool.query(skript(AUSGANGSSTAND));
  })();
  return bereit;
}

const laufend = new AsyncLocalStorage<PoolClient>();

/** Eine Abfrage mit Parametern ($1, $2 …); innerhalb von `transaktion` auf deren Verbindung. */
export async function abfrage<T = Record<string, unknown>>(sql: string, werte: unknown[] = []): Promise<T[]> {
  await vorbereiten();
  return (await (laufend.getStore() ?? pool!).query(sql, werte)).rows as T[];
}

/**
 * Führt `schritte` als eine Transaktion aus, je Kennung der Kundin nacheinander (Sperre bis zum Ende der Transaktion),
 * damit Prüfung und Buchung wie im Speicher ohne fremde Änderung dazwischen laufen. Im Speicher und verschachtelt nur `schritte`.
 */
export async function transaktion<T>(kennung: string, schritte: () => Promise<T>): Promise<T> {
  if (!pool || laufend.getStore()) return schritte();
  await vorbereiten();
  const verbindung = await pool.connect();
  try {
    await verbindung.query('BEGIN');
    await verbindung.query('SELECT pg_advisory_xact_lock(hashtext($1))', [kennung]);
    const ergebnis = await laufend.run(verbindung, schritte);
    await verbindung.query('COMMIT');
    return ergebnis;
  } catch (fehler) {
    await verbindung.query('ROLLBACK').catch(() => undefined);
    throw fehler;
  } finally {
    verbindung.release();
  }
}

const nachDemReset: Array<(auswahl: Auswahl) => Promise<void>> = [];

/** Meldet an, was nach dem Zurücksetzen einer Gruppe neu entsteht, das nicht in 002_ausgangsstand.sql steht (die Lastkunden). */
export function nachDemZuruecksetzen(schritt: (auswahl: Auswahl) => Promise<void>): void {
  nachDemReset.push(schritt);
}

/** Tabellen mit Kennung ohne Fremdschlüssel auf kunde; alle anderen hängen an der Kundin und fallen mit ihr weg. */
const OHNE_KUNDIN = ['tageslimit'];

/**
 * Setzt die ausgewählten Kundinnen auf den Ausgangsstand: löscht sie mit allem, was an ihnen hängt, und spielt
 * 002_ausgangsstand.sql neu ein, das nur fehlende Demo-Kundinnen anlegt. Andere Kundinnen bleiben, wie sie sind.
 */
export function zuruecksetzen(auswahl: Auswahl): Promise<void> {
  return transaktion('zuruecksetzen', async () => {
    const alle = await abfrage<{ kennung: string }>(['kunde', ...OHNE_KUNDIN].map(t => `SELECT kennung FROM ${t}`).join(' UNION '));
    const kennungen = alle.map(z => z.kennung).filter(auswahl);
    for (const tabelle of [...OHNE_KUNDIN, 'kunde']) await abfrage(`DELETE FROM ${tabelle} WHERE kennung = ANY($1)`, [kennungen]);
    await abfrage(skript(AUSGANGSSTAND));
    for (const schritt of nachDemReset) await schritt(auswahl);
  });
}

/** Beendet die Verbindungen (Tests, Herunterfahren). */
export async function beenden(): Promise<void> {
  await pool?.end();
}
