-- Schema der Bankdaten des Online-Bankings in Postgres (DATABASE_URL gesetzt; ohne bleibt alles im Speicher).
-- Idempotent: läuft bei jedem Start des Dienstes. Namen wie im Datenmodell, Beträge in Euro mit zwei Nachkommastellen (ADR-005),
-- Zeitpunkte in UTC. Jede Tabelle hat eine laufende id: Sie hält die Reihenfolge des Anlegens, wo die Fachlichkeit sie braucht.

SELECT pg_advisory_xact_lock(hashtext('online-banking schema'));

-- Kundin mit Anmeldung und persönlichen Daten (UC-023). Kennung klein geschrieben.
CREATE TABLE IF NOT EXISTS kunde (
  kennung         text PRIMARY KEY,
  pin             text NOT NULL,
  vorname         text NOT NULL,
  nachname        text NOT NULL,
  kundennummer    text NOT NULL,
  -- nur Lastkunden: so viele jüngste Umsätze je Konto und Auftrags-Kennungen gelten, ältere fallen weg
  speichergrenze  integer,
  strasse         text NOT NULL DEFAULT '',
  postleitzahl    text NOT NULL DEFAULT '',
  ort             text NOT NULL DEFAULT '',
  email           text NOT NULL DEFAULT '',
  telefonnummer   text NOT NULL DEFAULT ''
);

-- Konto einer Kundin; der Finanzstatus zeigt sie in der Reihenfolge von id.
CREATE TABLE IF NOT EXISTS konto (
  id                  bigserial PRIMARY KEY,
  iban                text NOT NULL UNIQUE,
  kennung             text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  kontoname           text NOT NULL,
  art                 text NOT NULL CHECK (art IN ('Girokonto', 'Kreditkarte', 'Tagesgeldkonto')),
  saldo               numeric(14, 2) NOT NULL DEFAULT 0,
  waehrung            text NOT NULL DEFAULT 'EUR',
  dispositionsrahmen  numeric(14, 2),          -- nur beim Girokonto, dort Pflicht (BR-0002)
  eigener_name        text                     -- UC-001 A3, fehlt ohne vergebenen Namen
);
CREATE INDEX IF NOT EXISTS konto_kennung ON konto (kennung);

-- Umsatz eines Kontos (UC-003). id folgt der Buchung; bei Lastkunden gelten nur die jüngsten speichergrenze Umsätze je Konto,
-- die Ausgabenanalyse zählt alle (BR-0083).
CREATE TABLE IF NOT EXISTS umsatz (
  id                bigserial PRIMARY KEY,
  umsatz_id         text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  iban              text NOT NULL REFERENCES konto (iban) ON DELETE CASCADE,
  buchungstag       date NOT NULL,
  gebucht_am        timestamptz NOT NULL,
  gegenpartei       text NOT NULL,
  verwendungszweck  text NOT NULL,
  betrag            numeric(14, 2) NOT NULL,   -- Eingang positiv, Ausgang negativ (BR-0009)
  kategorie         text NOT NULL CHECK (kategorie IN ('Wohnen', 'Lebensmittel', 'Mobilität', 'Freizeit', 'Versicherungen', 'Gesundheit', 'Sonstiges')),
  waehrung          text NOT NULL DEFAULT 'EUR',
  saldo_danach      numeric(14, 2) NOT NULL,
  sepa_lastschrift  boolean NOT NULL DEFAULT false,   -- UC-022
  zurueckgegeben    boolean NOT NULL DEFAULT false,   -- UC-022
  notiz             text                              -- BR-0106
);
CREATE INDEX IF NOT EXISTS umsatz_iban ON umsatz (iban, id);

-- Debitkarte zum Girokonto (UC-018).
CREATE TABLE IF NOT EXISTS debitkarte (
  id                     bigserial PRIMARY KEY,
  iban                   text NOT NULL UNIQUE REFERENCES konto (iban) ON DELETE CASCADE,
  kartennummer_maskiert  text NOT NULL,
  status                 text NOT NULL DEFAULT 'aktiv' CHECK (status IN ('aktiv', 'vorübergehend gesperrt', 'endgültig gesperrt')),
  sperrgrund             text CHECK (sperrgrund IN ('Verlust', 'Diebstahl'))   -- nur bei endgültig gesperrt
);

-- Ausgeführte Überweisung, genau einmal je Auftrags-Kennung der Kundin (BR-0005).
CREATE TABLE IF NOT EXISTS ueberweisung (
  id                 bigserial PRIMARY KEY,
  kennung            text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  auftrags_id        text NOT NULL,
  auftraggeber_iban  text NOT NULL,
  empfaenger         text NOT NULL,
  empfaenger_iban    text NOT NULL,
  betrag             numeric(14, 2) NOT NULL,
  waehrung           text NOT NULL DEFAULT 'EUR',
  verwendungszweck   text NOT NULL,
  status             text NOT NULL DEFAULT 'ausgefuehrt',
  erfasst_am         timestamptz NOT NULL,
  UNIQUE (kennung, auftrags_id)
);
-- BR-0138: Ergebnis des Namensabgleichs beim Bestätigen; leer bei Aufträgen von vor PK-213.
ALTER TABLE ueberweisung ADD COLUMN IF NOT EXISTS namensabgleich text CHECK (namensabgleich IN ('passt', 'passt_nicht', 'keine_pruefung_moeglich'));

-- Vorgemerkte Terminüberweisung (UC-002 A9, UC-017). Gelöschte bleiben mit geloescht_am stehen: Ihre Kennung ist verbraucht (BR-0005).
CREATE TABLE IF NOT EXISTS terminueberweisung (
  id                 bigserial PRIMARY KEY,
  kennung            text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  auftrags_id        text NOT NULL,
  auftraggeber_iban  text NOT NULL,
  empfaenger         text NOT NULL,
  empfaenger_iban    text NOT NULL,
  betrag             numeric(14, 2) NOT NULL,
  waehrung           text NOT NULL DEFAULT 'EUR',
  verwendungszweck   text NOT NULL,
  ausfuehrungstag    date NOT NULL,
  status             text NOT NULL DEFAULT 'vorgemerkt',
  erfasst_am         timestamptz NOT NULL,
  geloescht_am       timestamptz,
  UNIQUE (kennung, auftrags_id)
);

-- Ausgeführte Umbuchung zwischen eigenen Konten (UC-021), genau einmal je Auftrags-Kennung (BR-0092).
CREATE TABLE IF NOT EXISTS umbuchung (
  id           bigserial PRIMARY KEY,
  kennung      text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  auftrags_id  text NOT NULL,
  quell_iban   text NOT NULL,
  ziel_iban    text NOT NULL,
  betrag       numeric(14, 2) NOT NULL,
  waehrung     text NOT NULL DEFAULT 'EUR',
  status       text NOT NULL DEFAULT 'ausgefuehrt',
  erfasst_am   timestamptz NOT NULL,
  UNIQUE (kennung, auftrags_id)
);

-- Summe der Überweisungen einer Kundin je Kalendertag (UTC), gemessen am Tageslimit (BR-0070).
CREATE TABLE IF NOT EXISTS tagesausgang (
  kennung  text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  tag      date NOT NULL,
  summe    numeric(14, 2) NOT NULL,
  PRIMARY KEY (kennung, tag)
);

-- Selbst gesetztes Tageslimit (UC-015); ohne Zeile gilt das Standardlimit. Wie im Speicher ohne Fremdschlüssel auf kunde.
CREATE TABLE IF NOT EXISTS tageslimit (
  kennung     text PRIMARY KEY,
  tageslimit  numeric(14, 2) NOT NULL CHECK (tageslimit >= 0)
);

-- Empfängervorlage (UC-004), höchstens 50 je Kundin.
CREATE TABLE IF NOT EXISTS empfaengervorlage (
  id                bigserial PRIMARY KEY,
  kennung           text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  vorlagen_id       text NOT NULL,
  name              text NOT NULL,
  empfaenger_iban   text NOT NULL,
  verwendungszweck  text,
  UNIQUE (kennung, vorlagen_id)
);

-- Dauerauftrag vom Girokonto (UC-016); wird nur verwaltet, nicht ausgeführt.
CREATE TABLE IF NOT EXISTS dauerauftrag (
  id                      bigserial PRIMARY KEY,
  kennung                 text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  dauerauftrag_id         text NOT NULL,
  auftraggeber_iban       text NOT NULL,
  empfaenger              text NOT NULL,
  empfaenger_iban         text NOT NULL,
  betrag                  numeric NOT NULL,        -- ohne Obergrenze, wie im Speicher
  waehrung                text NOT NULL DEFAULT 'EUR',
  verwendungszweck        text NOT NULL,
  turnus                  text NOT NULL CHECK (turnus IN ('monatlich', 'vierteljährlich', 'jährlich')),
  erster_ausfuehrungstag  date NOT NULL,
  enddatum                date,                -- fehlt bei unbefristetem Dauerauftrag
  UNIQUE (kennung, dauerauftrag_id)
);

-- Nachricht im Postfach (UC-020); bei gleichem Datum gilt die Reihenfolge des Anlegens.
CREATE TABLE IF NOT EXISTS nachricht (
  id            bigserial PRIMARY KEY,
  kennung       text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  nachricht_id  text NOT NULL,
  absender      text NOT NULL,
  betreff       text NOT NULL,
  text          text NOT NULL,
  versendet_am  date NOT NULL,
  gelesen       boolean NOT NULL DEFAULT false,
  UNIQUE (kennung, nachricht_id)
);
-- Laufende Nummer neuer Nachrichten (N-JJJJ-01001 …), wie der Zähler im Speicher.
CREATE SEQUENCE IF NOT EXISTS nachricht_nummer START 1001;

-- Position im Wertpapierdepot der Kundin (UC-027). Das Depot selbst hat keine Zeile: Es besteht aus den Positionen, ohne Position
-- ist es leer. Je Kundin und Wertpapier höchstens eine Position; id hält die Reihenfolge, in der sie angelegt sind. Kurse rechnet der
-- Dienst je Takt (src/wertpapiere.ts), sie stehen nicht in der Datenbank.
CREATE TABLE IF NOT EXISTS depotposition (
  id             bigserial PRIMARY KEY,
  kennung        text NOT NULL REFERENCES kunde ON DELETE CASCADE,
  isin           text NOT NULL,
  stueck         numeric(14, 4) NOT NULL CHECK (stueck > 0),
  einstandskurs  numeric(14, 2) NOT NULL CHECK (einstandskurs > 0),
  UNIQUE (kennung, isin)
);

-- UC-031: Wertpapierorders der Kundin, genau eine je Auftrags-Kennung; offene Limit-Orders zieht der Dienst je Kurstakt nach.
CREATE TABLE IF NOT EXISTS wertpapierorder (
  id                   bigserial PRIMARY KEY,
  kennung              text NOT NULL REFERENCES kunde (kennung) ON DELETE CASCADE,
  auftrags_id          text NOT NULL,
  isin                 text NOT NULL,
  richtung             text NOT NULL CHECK (richtung IN ('Kauf', 'Verkauf')),
  stueck               integer NOT NULL CHECK (stueck BETWEEN 1 AND 10000),
  orderart             text NOT NULL CHECK (orderart IN ('Market', 'Limit')),
  limit_kurs           numeric(14, 2) CHECK (limit_kurs > 0),
  gueltig_bis          date NOT NULL,
  handelsplatz         text NOT NULL CHECK (handelsplatz IN ('Börse', 'Direkthandel')),
  kurs                 numeric(14, 2) NOT NULL,
  kurswert             numeric(14, 2) NOT NULL,
  provision            numeric(14, 2) NOT NULL,
  handelsplatzentgelt  numeric(14, 2) NOT NULL,
  kosten               numeric(14, 2) NOT NULL,
  gesamtbetrag         numeric(14, 2) NOT NULL,
  verrechnungskonto    text NOT NULL,
  status               text NOT NULL CHECK (status IN ('ausgeführt', 'offen', 'abgelaufen', 'abgelehnt')),
  ausfuehrungskurs     numeric(14, 2),
  erfasst_am           timestamptz NOT NULL,
  ausgefuehrt_am       timestamptz,
  UNIQUE (kennung, auftrags_id)
);
CREATE INDEX IF NOT EXISTS wertpapierorder_offen ON wertpapierorder (kennung) WHERE status = 'offen';
