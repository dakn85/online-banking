# Wertpapierorder

## Ein Auftrag einen Cent unter der Grenze wird angenommen

Tags: UC-031, PK-212, BR-0135

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Verkauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 1     | 249.999,99 €  |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung |
|--------|-------------|---------|
| 201    | offen       |         |

## Ein Auftrag genau auf der Grenze wird angenommen

Tags: UC-031, PK-212, BR-0135

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Verkauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 1     | 250.000,00 €  |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung |
|--------|-------------|---------|
| 201    | offen       |         |

## Ein Auftrag einen Cent über der Grenze wird schon in der Vorschau abgelehnt

Tags: UC-031, PK-212, BR-0135

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Verkauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders/vorschau" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 1     | 250.000,01 €  |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung                                                                               |
|--------|-------------|---------------------------------------------------------------------------------------|
| 422    |             | Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt. |
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Verkauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 1     | 250.000,01 €  |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung                                                                               |
|--------|-------------|---------------------------------------------------------------------------------------|
| 422    |             | Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt. |
