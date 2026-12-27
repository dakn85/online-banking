# Wertpapierorder

## Die Wertpapierorder mit genau 250.000,00 Euro Kurswert wird angenommen, 250.000,01 Euro mit 422 und der Meldung abgelehnt

Tags: UC-031, PK-212, BR-0135

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über "POST /api/anmeldung" mit der Kennung "{{KUNDE_LENA}}" und der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Verkauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 1     | 250.000,00 €  |
| 1     | 250.000,01 €  |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung                                                                               |
|--------|-------------|---------------------------------------------------------------------------------------|
| 201    | offen       |                                                                                       |
| 422    |             | Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt. |

## Die Vorschau einer Order über der Grenze antwortet mit 422 und der Meldung

Tags: UC-031, PK-212, BR-0135

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über "POST /api/anmeldung" mit der Kennung "{{KUNDE_LENA}}" und der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft zu "DE000QSW4204" die Order mit Richtung "Kauf", Orderart "Limit" und Handelsplatz "Börse" über "POST /api/wertpapierorders/vorschau" mit den Angaben
| Stück | Limit in Euro |
|-------|---------------|
| 13    | 19.230,77 €   |
* Die Antworten der Wertpapierorder zeigen je Zeile Status, Orderstatus und Meldung
| Status | Orderstatus | Meldung                                                                               |
|--------|-------------|---------------------------------------------------------------------------------------|
| 422    |             | Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt. |
