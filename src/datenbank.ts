/* Ablage in Postgres, wenn DATABASE_URL gesetzt ist; sonst bleibt alles im Speicher des Prozesses (ADR-002).
   Schema und Ausgangsstand stehen als SQL unter db/ und laufen bei jedem Start (idempotent). */
import { AsyncLocalStorage } from 'node:async_hooks';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseError, Pool, PoolClient, types } from 'pg';
import type { Auswahl } from './kunden';

// Beträge als Zahl in Euro (ADR-005), Kalendertage als JJJJ-MM-TT, Zähler als Zahl.
types.setTypeParser(types.builtins.NUMERIC, Number);
types.setTypeParser(types.builtins.DATE, (tag: string) => tag);
types.setTypeParser(types.builtins.INT8, Number);

const url = process.env.DATABASE_URL;
// Bricht die Verbindung ab (Neustart von kernbank-db), meldet der Pool das hier; der Dienst läuft weiter und baut neue Verbindungen auf.
const pool = url ? new Pool({ connectionString: url, options: '-c TimeZone=UTC', allowExitOnIdle: true, connectionTimeoutMillis: 5000 }) : undefined;
pool?.on('error', fehler => console.error(`Datenbank: Verbindung abgebrochen (${fehler.message})`));

/** Die Datenbank ist nicht erreichbar (Verbindung abgelehnt, abgebrochen, Zeit überschritten); der Dienst antwortet mit 503. */
export class DatenbankNichtErreichbar extends Error {}
/** Postgres lehnt einen Wert ab (SQLSTATE-Klasse 22, etwa zu groß oder ein NUL-Zeichen); der Dienst antwortet mit 400. */
export class UngueltigerWert extends Error {}

/** Übersetzt Fehler des Treibers: Verbindungsfehler und Datenfehler in eigene Klassen, alles andere bleibt, wie es ist. */
async function geprueft<T>(schritt: () => Promise<T>): Promise<T> {
  try {
    return await schritt();
  } catch (fehler) {
    if (!(fehler instanceof DatabaseError)) {
      const { code, message } = (fehler ?? {}) as { code?: string; message?: string };
      throw new DatenbankNichtErreichbar([code, message].filter(Boolean).join(' ') || String(fehler));
    }
    const klasse = fehler.code?.slice(0, 2) ?? '';
    if (klasse === '08' || fehler.code?.startsWith('57P')) throw new DatenbankNichtErreichbar(fehler.message);
    if (klasse === '22') throw new UngueltigerWert(fehler.message);
    throw fehler;
  }
}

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
  bereit ??= geprueft(async () => {
    await pool.query(skript(SCHEMA));
    await pool.query(skript(AUSGANGSSTAND));
  }).catch(fehler => {
    bereit = undefined; // beim nächsten Zugriff neu versuchen
    throw fehler;
  });
  return bereit;
}

const laufend = new AsyncLocalStorage<PoolClient>();

/** Eine Abfrage mit Parametern ($1, $2 …); innerhalb von `transaktion` auf deren Verbindung. */
export async function abfrage<T = Record<string, unknown>>(sql: string, werte: unknown[] = []): Promise<T[]> {
  await vorbereiten();
  const verbindung = laufend.getStore() ?? pool!;
  return geprueft(async () => (await verbindung.query(sql, werte)).rows as T[]);
}

/**
 * Führt `schritte` als eine Transaktion aus, je Kennung der Kundin nacheinander (Sperre bis zum Ende der Transaktion),
 * damit Prüfung und Buchung wie im Speicher ohne fremde Änderung dazwischen laufen. Im Speicher und verschachtelt nur `schritte`.
 */
/** Je Kennung die letzte Transaktion dieses Prozesses; die nächste wartet hier, ohne schon eine Verbindung des Pools zu belegen. */
const letzteJeKennung = new Map<string, Promise<void>>();

export async function transaktion<T>(kennung: string, schritte: () => Promise<T>): Promise<T> {
  if (!pool || laufend.getStore()) return schritte();
  const db: Pool = pool;
  const davor = letzteJeKennung.get(kennung) ?? Promise.resolve();
  const lauf = davor.then(async () => {
    await vorbereiten();
    const verbindung = await geprueft(() => db.connect());
    const abgebrochen = (fehler: Error) => console.error(`Datenbank: Verbindung abgebrochen (${fehler.message})`);
    verbindung.on('error', abgebrochen);
    let kaputt = false;
    try {
      await geprueft(() => verbindung.query('BEGIN'));
      await geprueft(() => verbindung.query('SELECT pg_advisory_xact_lock(hashtext($1))', [kennung]));
      const ergebnis = await laufend.run(verbindung, schritte);
      await geprueft(() => verbindung.query('COMMIT'));
      return ergebnis;
    } catch (fehler) {
      kaputt = fehler instanceof DatenbankNichtErreichbar;
      if (!kaputt) await verbindung.query('ROLLBACK').catch(() => undefined);
      throw fehler;
    } finally {
      verbindung.off('error', abgebrochen);
      verbindung.release(kaputt); // eine abgebrochene Verbindung nicht wiederverwenden
    }
  });
  const ende = lauf.then(() => undefined, () => undefined);
  letzteJeKennung.set(kennung, ende);
  void ende.then(() => {
    if (letzteJeKennung.get(kennung) === ende) letzteJeKennung.delete(kennung);
  });
  return lauf;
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
 * Vorher nimmt der Reset die Sperre jeder betroffenen Kundin, in fester Reihenfolge nach Kennung: Eine laufende Buchung
 * (eine Sperre, ihre Kundin) endet zuerst, eine neue wartet bis nach dem Reset. Zwei Resets laufen über „zuruecksetzen“ nacheinander.
 */
let letzterReset: Promise<unknown> = Promise.resolve();

export function zuruecksetzen(auswahl: Auswahl): Promise<void> {
  // Im Prozess hintereinander, damit wartende Resets keine Verbindungen des Pools belegen; zwischen Prozessen ordnet die Sperre.
  const lauf = letzterReset.then(() => resetAlsTransaktion(auswahl));
  letzterReset = lauf.catch(() => undefined);
  return lauf;
}

function resetAlsTransaktion(auswahl: Auswahl): Promise<void> {
  return transaktion('zuruecksetzen', async () => {
    const alle = await abfrage<{ kennung: string }>(['kunde', ...OHNE_KUNDIN].map(t => `SELECT kennung FROM ${t}`).join(' UNION '));
    const kennungen = alle.map(z => z.kennung).filter(auswahl).sort();
    for (const kennung of kennungen) await abfrage('SELECT pg_advisory_xact_lock(hashtext($1))', [kennung]);
    for (const tabelle of [...OHNE_KUNDIN, 'kunde']) await abfrage(`DELETE FROM ${tabelle} WHERE kennung = ANY($1)`, [kennungen]);
    await abfrage(skript(AUSGANGSSTAND));
    for (const schritt of nachDemReset) await schritt(auswahl);
  });
}

/** Beendet die Verbindungen (Tests, Herunterfahren). */
export async function beenden(): Promise<void> {
  await pool?.end();
}
