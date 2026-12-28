-- Ausgangsstand der Demo-Kundinnen, derselbe wie im Speicher (src/kunden.ts, konten.ts, umsaetze.ts, debitkarte.ts,
-- empfaengervorlagen.ts, dauerauftraege.ts, nachrichten.ts, kundendaten.ts, depot.ts). Alle Zugänge sind öffentliche Testdaten (README).
-- Idempotent: legt nur Kundinnen an, die es noch nicht gibt, mit allem, was an ihnen hängt; bestehende bleiben, wie sie sind.
-- POST /api/test/reset löscht die Demo-Kundinnen und spielt diese Datei neu ein. Tage relativ zum heutigen Tag (UTC) wie im Speicher.
-- Die Lastkunden (nur Testbetrieb) legt der Dienst selbst an (src/testdaten.ts).

SELECT pg_advisory_xact_lock(hashtext('online-banking ausgangsstand'));

CREATE TEMP TABLE neue_kundin ON COMMIT DROP AS
SELECT kennung FROM (VALUES ('lena.hoffmann'), ('jonas.weber'), ('maria.schulz')) AS v (kennung)
WHERE NOT EXISTS (SELECT 1 FROM kunde k WHERE k.kennung = v.kennung);

INSERT INTO kunde (kennung, pin, vorname, nachname, kundennummer, strasse, postleitzahl, ort, email, telefonnummer)
SELECT v.* FROM (VALUES
  ('lena.hoffmann', '24680', 'Lena', 'Hoffmann', 'K-104 233', 'Lindenallee 12', '50667', 'Köln', 'lena.hoffmann@example.org', '+49 221 1234567'),
  ('jonas.weber', '13579', 'Jonas', 'Weber', 'K-104 871', 'Hauptstraße 5', '80331', 'München', 'jonas.weber@example.org', '+49 89 7654321'),
  ('maria.schulz', '11223', 'Maria', 'Schulz', 'K-105 316', 'Elbchaussee 40', '22763', 'Hamburg', 'maria.schulz@example.org', '+49 40 2345678')
) AS v (kennung, pin, vorname, nachname, kundennummer, strasse, postleitzahl, ort, email, telefonnummer)
WHERE v.kennung IN (SELECT kennung FROM neue_kundin);

-- Je Kundin Girokonto, Kreditkarte und Tagesgeldkonto; Jonas hat eine eigene Kopie von Lenas Bestand, Maria nur ein Girokonto.
INSERT INTO konto (iban, kennung, kontoname, art, saldo, dispositionsrahmen)
SELECT v.iban, v.kennung, v.kontoname, v.art, v.saldo, v.dispositionsrahmen FROM (VALUES
  (1, 'DE02500105175407324911', 'lena.hoffmann', 'Girokonto', 'Girokonto', 2145.30, 1000),
  (2, 'DE44500105175407325028', 'lena.hoffmann', 'Kreditkarte', 'Kreditkarte', -387.45, NULL),
  (3, 'DE97500105175407324947', 'lena.hoffmann', 'Tagesgeldkonto', 'Tagesgeldkonto', 0, NULL),
  (4, 'DE61500105175407325013', 'jonas.weber', 'Girokonto', 'Girokonto', 2145.30, 1000),
  (5, 'DE39500105175407325021', 'jonas.weber', 'Kreditkarte', 'Kreditkarte', -387.45, NULL),
  (6, 'DE38500105175407325039', 'jonas.weber', 'Tagesgeldkonto', 'Tagesgeldkonto', 0, NULL),
  (7, 'DE16500105175407325047', 'maria.schulz', 'Girokonto', 'Girokonto', 1850, 1000)
) AS v (nr, iban, kennung, kontoname, art, saldo, dispositionsrahmen)
WHERE v.kennung IN (SELECT kennung FROM neue_kundin)
ORDER BY v.nr;

-- Demo-Umsätze je Vorlage, nr 1 ist der neueste. Der Saldo danach ergibt sich rückwärts aus dem Kontosaldo: Der neueste trägt ihn (BR-0008).
-- Die beiden SEPA-Lastschriften liegen relativ zum Tag des Einspielens: am letzten Tag des Vormonats (in der Frist) und 70 Tage davor (UC-022).
WITH vorlage (vorlage, nr, buchungstag, uhrzeit, gegenpartei, verwendungszweck, betrag, kategorie, sepa_lastschrift) AS (VALUES
  ('giro', 1, date_trunc('month', now() AT TIME ZONE 'UTC')::date - 1, time '08:00', 'Fitnessstudio Vital', 'Mitgliedsbeitrag', -29.90, 'Freizeit', true),
  ('giro', 2, (now() AT TIME ZONE 'UTC')::date - 70, time '08:00', 'Zeitungsverlag Nord', 'Zeitungsabo', -14.90, 'Freizeit', true),
  ('giro', 3, date '2026-02-12', time '09:30', 'Bäckerei Krause', 'Einkauf', -12, 'Lebensmittel', false),
  ('giro', 4, date '2026-02-10', time '07:15', 'Energieversorgung Nord', 'Abschlag Februar', -86, 'Wohnen', false),
  ('giro', 5, date '2026-02-01', time '06:00', 'Lindner Logistik GmbH', 'Gehalt Januar', 2640, 'Sonstiges', false),
  ('giro', 6, date '2026-01-28', time '14:20', 'Hausverwaltung Berger', 'Miete Februar', -950, 'Wohnen', false),
  ('karte', 1, date '2026-02-11', time '18:45', 'Buchhandlung Seitenweise', 'Kartenzahlung', -42.95, 'Freizeit', false),
  ('karte', 2, date '2026-02-05', time '12:10', 'Reisebüro Fernweh', 'Bahnticket', -129.50, 'Mobilität', false),
  ('karte', 3, date '2026-02-02', time '08:00', 'Aventa Bank', 'Ausgleich Abrechnung Januar', 500, 'Sonstiges', false),
  -- Maria Schulz: 25 Umsätze, damit die Treffer zwei Seiten füllen (UC-003, BR-0105)
  ('maria', 1, date '2026-10-30', time '10:00', 'Stadtwerke Elbe', 'Abschlag Strom', -74, 'Wohnen', false),
  ('maria', 2, date '2026-10-28', time '10:00', 'Supermarkt Frisch', 'Einkauf', -46.20, 'Lebensmittel', false),
  ('maria', 3, date '2026-10-27', time '10:00', 'Apotheke am Markt', 'Rezeptgebühr', -10, 'Gesundheit', false),
  ('maria', 4, date '2026-10-25', time '10:00', 'Verkehrsverbund Elbe', 'Monatskarte', -58, 'Mobilität', false),
  ('maria', 5, date '2026-10-23', time '10:00', 'Kino Lichtspiel', 'Eintritt', -24, 'Freizeit', false),
  ('maria', 6, date '2026-10-21', time '10:00', 'Supermarkt Frisch', 'Einkauf', -32.75, 'Lebensmittel', false),
  ('maria', 7, date '2026-10-19', time '10:00', 'Haftpflicht Hanse', 'Jahresbeitrag', -64.90, 'Versicherungen', false),
  ('maria', 8, date '2026-10-17', time '10:00', 'Wochenmarkt Altona', 'Obst und Gemüse', -18.40, 'Lebensmittel', false),
  ('maria', 9, date '2026-10-15', time '10:00', 'Tankstelle Hafen', 'Tanken', -61.30, 'Mobilität', false),
  ('maria', 10, date '2026-10-13', time '10:00', 'Sportverein Eintracht', 'Mitgliedsbeitrag', -15, 'Freizeit', false),
  ('maria', 11, date '2026-10-11', time '10:00', 'Supermarkt Frisch', 'Einkauf', -27.60, 'Lebensmittel', false),
  ('maria', 12, date '2026-10-09', time '10:00', 'Zahnarztpraxis Brandt', 'Eigenanteil', -45, 'Gesundheit', false),
  ('maria', 13, date '2026-10-07', time '10:00', 'Hausverwaltung Kröger', 'Miete Oktober', -820, 'Wohnen', false),
  ('maria', 14, date '2026-10-05', time '10:00', 'Buchladen Seeseite', 'Kartenzahlung', -21.90, 'Freizeit', false),
  ('maria', 15, date '2026-10-03', time '10:00', 'Supermarkt Frisch', 'Einkauf', -39.15, 'Lebensmittel', false),
  ('maria', 16, date '2026-10-01', time '10:00', 'Reederei Hansa GmbH', 'Gehalt September', 2480, 'Sonstiges', false),
  ('maria', 17, date '2026-09-29', time '10:00', 'Stadtwerke Elbe', 'Abschlag Strom', -74, 'Wohnen', false),
  ('maria', 18, date '2026-09-27', time '10:00', 'Supermarkt Frisch', 'Einkauf', -41.80, 'Lebensmittel', false),
  ('maria', 19, date '2026-09-25', time '10:00', 'Verkehrsverbund Elbe', 'Monatskarte', -58, 'Mobilität', false),
  ('maria', 20, date '2026-09-23', time '10:00', 'Theater am Hafen', 'Eintrittskarten', -48, 'Freizeit', false),
  ('maria', 21, date '2026-09-21', time '10:00', 'Supermarkt Frisch', 'Einkauf', -29.40, 'Lebensmittel', false),
  ('maria', 22, date '2026-09-19', time '10:00', 'Krankenkasse Hanse', 'Zusatzbeitrag', -12.50, 'Versicherungen', false),
  ('maria', 23, date '2026-09-17', time '10:00', 'Bäckerei Sonnenschein', 'Einkauf', -8.60, 'Lebensmittel', false),
  ('maria', 24, date '2026-09-07', time '10:00', 'Hausverwaltung Kröger', 'Miete September', -820, 'Wohnen', false),
  ('maria', 25, date '2026-09-01', time '10:00', 'Reederei Hansa GmbH', 'Gehalt August', 2480, 'Sonstiges', false)
),
konto_vorlage (iban, vorlage) AS (VALUES
  ('DE02500105175407324911', 'giro'), ('DE44500105175407325028', 'karte'),
  ('DE61500105175407325013', 'giro'), ('DE39500105175407325021', 'karte'),
  ('DE16500105175407325047', 'maria')
)
INSERT INTO umsatz (iban, buchungstag, gebucht_am, gegenpartei, verwendungszweck, betrag, kategorie, saldo_danach, sepa_lastschrift)
SELECT k.iban, v.buchungstag, (v.buchungstag + v.uhrzeit) AT TIME ZONE 'UTC', v.gegenpartei, v.verwendungszweck, v.betrag, v.kategorie,
       k.saldo - coalesce(sum(v.betrag) OVER (PARTITION BY k.iban ORDER BY v.nr ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0),
       v.sepa_lastschrift
FROM konto_vorlage kv
JOIN konto k ON k.iban = kv.iban
JOIN vorlage v ON v.vorlage = kv.vorlage
WHERE k.kennung IN (SELECT kennung FROM neue_kundin)
ORDER BY k.iban, v.nr DESC;   -- je Konto der älteste zuerst: id folgt der Buchung

-- Je eine aktive Debitkarte zum Girokonto von Lena und Jonas (UC-018).
INSERT INTO debitkarte (iban, kartennummer_maskiert)
SELECT v.iban, v.kartennummer_maskiert FROM (VALUES
  ('DE02500105175407324911', '**** 4821'),
  ('DE61500105175407325013', '**** 7305')
) AS v (iban, kartennummer_maskiert)
JOIN konto k ON k.iban = v.iban
WHERE k.kennung IN (SELECT kennung FROM neue_kundin);

-- Jonas hat „Vorlage 1“ bis „Vorlage 50“, damit Höchstzahl und Namenskonflikt prüfbar sind (UC-004).
INSERT INTO empfaengervorlage (kennung, vorlagen_id, name, empfaenger_iban)
SELECT 'jonas.weber', 'jw-' || n, 'Vorlage ' || n, 'DE89370400440532013000'
FROM generate_series(1, 50) AS n
WHERE 'jonas.weber' IN (SELECT kennung FROM neue_kundin)
ORDER BY n;

-- Jonas hat einen Dauerauftrag, dessen erster Ausführungstag 30 Tage zurückliegt (UC-016).
INSERT INTO dauerauftrag (kennung, dauerauftrag_id, auftraggeber_iban, empfaenger, empfaenger_iban, betrag, verwendungszweck, turnus, erster_ausfuehrungstag)
SELECT 'jonas.weber', 'jw-d1', 'DE61500105175407325013', 'Hausverwaltung Weber', 'DE89370400440532013000', 650, 'Miete', 'monatlich',
       (now() AT TIME ZONE 'UTC')::date - 30
WHERE 'jonas.weber' IN (SELECT kennung FROM neue_kundin);

-- Postfach: Lena hat drei Nachrichten, davon zwei ungelesen; Jonas eine gelesene (UC-020).
INSERT INTO nachricht (kennung, nachricht_id, absender, betreff, text, versendet_am, gelesen)
SELECT v.kennung, v.nachricht_id, v.absender, v.betreff, v.text, v.versendet_am, v.gelesen FROM (VALUES
  (1, 'lena.hoffmann', 'N-2026-00003', 'Aventa Bank Kartenservice', 'Ihre Kreditkartenabrechnung liegt vor', 'Ihre Kreditkartenabrechnung liegt zum Abruf bereit.', date '2026-11-17', false),
  (2, 'lena.hoffmann', 'N-2026-00002', 'Aventa Bank', 'Neue Sicherheitshinweise zum Online-Banking', 'Bitte geben Sie Ihre PIN niemals an Dritte weiter. Die Bank fragt sie nie per E-Mail oder Telefon ab.', date '2026-11-12', false),
  (3, 'lena.hoffmann', 'N-2026-00001', 'Aventa Bank', 'Ihr Kontoauszug für Oktober', 'Ihr Kontoauszug für Oktober liegt zum Abruf bereit.', date '2026-11-02', true),
  (4, 'jonas.weber', 'N-2026-00004', 'Aventa Bank', 'Willkommen im Postfach', 'Willkommen im Postfach der Aventa Bank.', date '2026-11-10', true)
) AS v (nr, kennung, nachricht_id, absender, betreff, text, versendet_am, gelesen)
WHERE v.kennung IN (SELECT kennung FROM neue_kundin)
ORDER BY v.nr;

-- Depot: Lena hält vier Positionen, Jonas und Maria haben ein leeres Depot (UC-027 Notizen, src/depot.ts).
INSERT INTO depotposition (kennung, isin, stueck, einstandskurs)
SELECT v.kennung, v.isin, v.stueck, v.einstandskurs FROM (VALUES
  (1, 'lena.hoffmann', 'IE000ATW0109', 60, 81.25),
  (2, 'lena.hoffmann', 'DE000QSW4204', 12, 142.80),
  (3, 'lena.hoffmann', 'DE000NWE1001', 150, 27.40),
  (4, 'lena.hoffmann', 'DE000HPH3100', 5, 289.00)
) AS v (nr, kennung, isin, stueck, einstandskurs)
WHERE v.kennung IN (SELECT kennung FROM neue_kundin)
ORDER BY v.nr;

-- Die beiden SEPA-Lastschriften der Demo-Girokonten bleiben relativ zum heutigen Tag, auch wenn die Daten über Neustarts
-- bestehen bleiben (im Speicher legt jeder Start sie neu an): Vital am letzten Tag des Vormonats (in der Frist), Zeitungsverlag
-- 70 Tage zurück (außerhalb). Nur solange sie nicht zurückgegeben sind und danach auf dem Konto nichts gebucht ist, damit
-- Reihenfolge und Saldo danach stimmen.
WITH ziel (gegenpartei, verwendungszweck, buchungstag) AS (VALUES
  ('Fitnessstudio Vital', 'Mitgliedsbeitrag', date_trunc('month', now() AT TIME ZONE 'UTC')::date - 1),
  ('Zeitungsverlag Nord', 'Zeitungsabo', (now() AT TIME ZONE 'UTC')::date - 70)
)
UPDATE umsatz u
SET buchungstag = z.buchungstag, gebucht_am = (z.buchungstag + time '08:00') AT TIME ZONE 'UTC'
FROM ziel z
WHERE u.iban IN ('DE02500105175407324911', 'DE61500105175407325013')
  AND u.sepa_lastschrift AND NOT u.zurueckgegeben
  AND u.gegenpartei = z.gegenpartei AND u.verwendungszweck = z.verwendungszweck
  AND u.buchungstag <> z.buchungstag
  AND NOT EXISTS (SELECT 1 FROM umsatz spaeter WHERE spaeter.iban = u.iban AND spaeter.id > u.id AND NOT spaeter.sepa_lastschrift);
