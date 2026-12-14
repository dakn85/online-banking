# UC-028 Akzeptanztests

## Standardablauf: Treffer mit Kurs und Veränderung heute

Tags: UC-028, PK-191

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Privatkundin öffnet die Maske "Wertpapiersuche"
* Die Wertpapiersuche zeigt nach der Suche nach "Quantis" die Treffer "Quantis Software SE" in dieser Reihenfolge
* Die Wertpapiersuche zeigt zum Treffer "Quantis Software SE" den Kurs "176,30 €" und die Veränderung heute "+1,41 %"

## Suche nach Name, WKN und ISIN, unabhängig von Groß- und Kleinschreibung, nach Name sortiert

Tags: UC-028, PK-191, BR-0119

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Privatkundin öffnet die Maske "Wertpapiersuche"
* Die Wertpapiersuche zeigt nach der Suche nach "Alpen" die Treffer "Alpenblick Versicherung AG" in dieser Reihenfolge
* Die Wertpapiersuche zeigt nach der Suche nach "qsw420" die Treffer "Quantis Software SE" in dieser Reihenfolge
* Die Wertpapiersuche zeigt nach der Suche nach "DE000ATW0109" die Treffer "Atlas Welt Aktien UCITS ETF" in dieser Reihenfolge
* Die Wertpapiersuche zeigt nach der Suche nach "ag" die Treffer "Alpenblick Versicherung AG, Baltica Logistik AG, Elbtal Maschinenbau AG, Helvara Pharma AG, Isarwerk Automobil AG, Nordwind Energie AG, Rheinkraft Chemie AG" in dieser Reihenfolge

## Weniger als zwei Zeichen im Suchfeld

Tags: UC-028, PK-191, UC-028#A1

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Privatkundin öffnet die Maske "Wertpapiersuche"
* Die Wertpapiersuche zeigt nach der Suche nach "A" keinen Treffer und den Hinweis "Bitte geben Sie mindestens zwei Zeichen ein."

## Kein Wertpapier im festen Angebot passt zum Suchbegriff

Tags: UC-028, PK-191, UC-028#A2

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Privatkundin öffnet die Maske "Wertpapiersuche"
* Die Wertpapiersuche zeigt nach der Suche nach "Xylophon" keinen Treffer und den Hinweis "Kein Wertpapier gefunden."

## Zugriffsschutz der Masken Wertpapiersuche und Depot

Tags: UC-028, PK-191, NFR-001

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Privatkundin öffnet die Maske "Wertpapiersuche"
* Die Privatkundin öffnet die Maske "Depot"

## Wertpapiersuche ohne Anmeldung

Tags: UC-028, PK-191, UC-028#A3

* Testdaten sind zurückgesetzt
* Der Aufruf "GET /api/wertpapiere" ohne Anmeldung antwortet mit dem Status "401"
