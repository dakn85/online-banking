// Unit-Tests gegen Postgres (npm run test:postgres): vor jeder Testdatei die Tabellen des Dienstes löschen, damit jede Datei
// wie im Speicher mit dem Ausgangsstand beginnt; Schema und Ausgangsstand legt der Dienst beim ersten Zugriff neu an (db/*.sql).
// Nur mit TEST_DATABASE_URL: Diese Datenbank wird geleert, nie eine aus DATABASE_URL.
import pg from 'pg';

const url = process.env.TEST_DATABASE_URL;
if (!url) {
  console.error('TEST_DATABASE_URL fehlt: Die Unit-Tests gegen Postgres leeren diese Datenbank, z. B. postgres://postgres:<passwort>@localhost:55433/postgres');
  process.exit(1);
}
process.env.DATABASE_URL = url;

const TABELLEN = ['wertpapierorder', 'depotposition', 'nachricht', 'dauerauftrag', 'empfaengervorlage', 'tageslimit', 'tagesausgang', 'umbuchung', 'terminueberweisung', 'ueberweisung',
  'debitkarte', 'umsatz', 'konto', 'kunde'];
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(`DROP TABLE IF EXISTS ${TABELLEN.join(', ')} CASCADE; DROP SEQUENCE IF EXISTS nachricht_nummer;`);
await client.end();
