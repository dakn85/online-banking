# UC-027 Akzeptanztests

## Das Depot zeigt Depotwert, Kennzahlen und je Position die Werte

Tags: UC-027, PK-190, BR-0118

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet den Menüpunkt "Depot"
* Das Depot zeigt die Werte
| Kennzahl                         | Wert       |
|----------------------------------|------------|
| Depotwert                        | 4.447,25 € |
| Veränderung heute in Euro        | +6,85 €    |
| Veränderung heute in Prozent     | +0,15 %    |
| Gewinn/Verlust gesamt in Euro    | +692,25 €  |
| Gewinn/Verlust gesamt in Prozent | +18,44 %   |
* Das Depot zeigt die Werte
| Wertpapier              | WKN    | ISIN         | Stück | Einstandskurs | Aktueller Kurs | Kurswert   | Veränderung heute | Gewinn/Verlust in Euro | Gewinn/Verlust in Prozent |
|-------------------------|--------|--------------|-------|---------------|----------------|------------|-------------------|------------------------|---------------------------|
| Siemens AG              | 716460 | DE0007164600 | 10    | 180,00 €      | 214,35 €       | 2.143,50 € | +0,45 %           | +343,50 €              | +19,08 %                  |
| iShares Core MSCI World | A0RPWH | IE00B4L5Y983 | 25    | 78,20 €       | 92,15 €        | 2.303,75 € | -0,12 %           | +348,75 €              | +17,84 %                  |

## Das Depot ist ohne Anmeldung nicht erreichbar

Tags: UC-027, PK-190, NFR-001

* Testdaten sind zurückgesetzt
* Das Depot ist ohne Anmeldung nicht erreichbar
* Die Anmeldeseite ist zu sehen

## GET /api/depot ohne Anmeldung wird mit 401 abgelehnt

Tags: UC-027, PK-190

* Ohne Anmeldung wird der Aufruf "GET /api/depot" mit Status "401" abgelehnt

## Ein Depot ohne Position zeigt den Depotwert 0,00 € und den Hinweis mit dem Weg zur Suche

Tags: UC-027, PK-190, BR-0116, NFR-001

* Testdaten sind zurückgesetzt
* "{{KUNDE_JONAS}}" meldet sich mit der PIN "{{KUNDE_JONAS_PIN}}" an
* Die Kundin öffnet den Menüpunkt "Depot"
* Das Depot zeigt die Werte
| Kennzahl                         | Wert   |
|----------------------------------|--------|
| Depotwert                        | 0,00 € |
| Veränderung heute in Euro        | 0,00 € |
| Veränderung heute in Prozent     | 0,00 % |
| Gewinn/Verlust gesamt in Euro    | 0,00 € |
| Gewinn/Verlust gesamt in Prozent | 0,00 % |
* Das Depot zeigt die Meldung "Ihr Depot ist leer."

## Der Test-Reset setzt die Kurse auf den festen Ausgangsstand und hält sie an

Tags: UC-027, PK-190, BR-0117

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet den Menüpunkt "Depot"
* Das Depot zeigt den Kurs des Wertpapiers "Siemens AG" auch nach "15" Sekunden unverändert "214,35 €"
