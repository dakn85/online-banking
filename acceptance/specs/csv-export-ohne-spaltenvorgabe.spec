# CSV-Export ohne Spaltenvorgabe
Tags: UC-003, PK-118, BR-0075, BR-0113

## Zwei aufeinanderfolgende Standardexporte behalten alle fünf Spalten und das CSV-Format

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Umsätze des Kontos "Girokonto"
* Die Kundin exportiert die Umsätze als CSV-Datei
* Die CSV-Datei "umsaetze-{{IBAN_GIRO_LENA}}.csv" beginnt mit dem UTF-8-BOM und der Kopfzeile "Buchungstag;Gegenpartei;Verwendungszweck;Betrag;Saldo danach"
* Die CSV-Datei hat den Content-Type "text/csv" und das Zeilenende "CRLF"
* Die Kundin exportiert die Umsätze als CSV-Datei
* Die CSV-Datei "umsaetze-{{IBAN_GIRO_LENA}}.csv" beginnt mit dem UTF-8-BOM und der Kopfzeile "Buchungstag;Gegenpartei;Verwendungszweck;Betrag;Saldo danach"
* Die CSV-Datei hat den Content-Type "text/csv" und das Zeilenende "CRLF"

## Die Suche nach Bäckerei filtert die Zeilen und erhält alle fünf CSV-Spalten

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Umsätze des Kontos "Girokonto"
* Die Kundin filtert die Umsätze mit den Einträgen
  | Suchtext | Zeitraum von | Zeitraum bis | Ein-/Ausgang | Betrag von | Betrag bis | Kategorie |
  |----------|--------------|--------------|--------------|------------|------------|-----------|
  | Bäckerei |              |              | Alle         |            |            | Alle      |
* Die Kundin exportiert die Umsätze als CSV-Datei
* Die CSV-Datei "umsaetze-{{IBAN_GIRO_LENA}}.csv" beginnt mit dem UTF-8-BOM und der Kopfzeile "Buchungstag;Gegenpartei;Verwendungszweck;Betrag;Saldo danach"
* Die CSV-Datei enthält die Zeilen
  | Gegenpartei     | Betrag | Saldo danach |
  |-----------------|--------|--------------|
  | Bäckerei Krause | -12,00 | 2190,10      |

## Der vollständige Name der Gegenpartei Bäckerei Krause liefert genau ihre Buchung im Standardexport

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Umsätze des Kontos "Girokonto"
* Die Kundin filtert die Umsätze mit den Einträgen
| Suchtext        | Zeitraum von | Zeitraum bis | Ein-/Ausgang | Betrag von | Betrag bis | Kategorie |
|-----------------|--------------|--------------|--------------|------------|------------|-----------|
| Bäckerei Krause |              |              | Alle         |            |            | Alle      |
* Die Kundin exportiert die Umsätze als CSV-Datei
* Die CSV-Datei "umsaetze-{{IBAN_GIRO_LENA}}.csv" beginnt mit dem UTF-8-BOM und der Kopfzeile "Buchungstag;Gegenpartei;Verwendungszweck;Betrag;Saldo danach"
* Die CSV-Datei enthält die Zeilen
| Gegenpartei     | Betrag | Saldo danach |
|-----------------|--------|--------------|
| Bäckerei Krause | -12,00 | 2190,10      |
