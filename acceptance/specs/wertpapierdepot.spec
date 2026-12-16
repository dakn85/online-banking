# Wertpapierdepot

Das Wertpapierdepot der angemeldeten Kundin: welche Positionen mit welchem Bestand angezeigt werden, wie sich der Depotwert zusammensetzt und dass das Depot nur angemeldet erreichbar ist.

## Das Depot zeigt die Positionen der Kundin mit Stück und Einstandskurs
Tags: UC-027, BR-0116, PK-197

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Depot
* Die Depotpositionen zeigen die Zeilen
| Wertpapier                  | Art   | WKN    | ISIN         | Stück | Einstandskurs |
|-----------------------------|-------|--------|--------------|-------|---------------|
| Atlas Welt Aktien UCITS ETF | ETF   | ATW010 | IE000ATW0109 | 60    | 81,25 €       |
| Quantis Software SE         | Aktie | QSW420 | DE000QSW4204 | 12    | 142,80 €      |
| Nordwind Energie AG         | Aktie | NWE100 | DE000NWE1001 | 150   | 27,40 €       |
| Helvara Pharma AG           | Aktie | HPH310 | DE000HPH3100 | 5     | 289,00 €      |

## Der Depotwert und der Gewinn/Verlust gesamt sind aus den Positionen gebildet
Tags: UC-027, BR-0118, PK-197

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Depot
* Der Depotwert und der Gewinn/Verlust gesamt entsprechen den Summen der Positionen

## Ohne Anmeldung ist das Depot nicht erreichbar
Tags: UC-027, NFR-001, PK-197

* Testdaten sind zurückgesetzt
* Das Depot ist ohne Anmeldung nicht erreichbar
* Die Anmeldeseite ist zu sehen

## GET /api/depot 401: Der Abruf des Depots ohne Anmeldung wird abgelehnt
Tags: UC-027, NFR-001, PK-197

* Testdaten sind zurückgesetzt
* Der Aufruf "GET" "/api/depot" ohne Anmeldung antwortet mit dem Status "401"
