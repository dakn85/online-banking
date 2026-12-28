# Sammelauftrag

## Die Kundin erfasst zwei Posten und sieht sie als Liste mit der Summe

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "120,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Postenliste zeigt die Einträge
| Empfänger       | Betrag   | Verwendungszweck  |
|-----------------|----------|-------------------|
| Möbel Nord GmbH | 50,00 €  | Rechnung 4711     |
| Stadtwerke Nord | 120,00 € | Abschlag Dezember |
* Die Postenliste zeigt die Summe "170,00 €"

## Die Kundin entfernt einen Posten und die Summe sinkt

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "120,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin entfernt den Posten "Stadtwerke Nord"
* Die Postenliste zeigt die Einträge
| Empfänger       | Betrag  | Verwendungszweck |
|-----------------|---------|------------------|
| Möbel Nord GmbH | 50,00 € | Rechnung 4711    |
* Die Postenliste zeigt die Summe "50,00 €"

## Der letzte Posten lässt sich entfernen und die Maske zeigt den Hinweis

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin entfernt den Posten "Möbel Nord GmbH"
* Der Sammelauftrag zeigt die Meldung "Der Sammelauftrag enthält keine Posten."

## Die Freigabe ohne Posten wird abgelehnt und die Maske zeigt den Hinweis

Tags: UC-033, PK-217, BR-0139

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin entfernt den Posten "Möbel Nord GmbH"
* Die Kundin gibt den Sammelauftrag "1" Mal frei und sieht die Meldung "Der Sammelauftrag enthält keine Posten."
* Die Zeile "Girokonto" zeigt "Saldo" "2.145,30 €"

## Die Kundin gibt den Sammelauftrag frei und der Saldo sinkt um die Summe

Tags: UC-033, PK-217, BR-0141

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "120,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin gibt den Sammelauftrag "1" Mal frei und sieht die Meldung "Sammelauftrag ausgeführt."
* Die Zeile "Girokonto" zeigt "Saldo" "1.975,30 €"

## Die Summe genau in Höhe des Tageslimits wird angenommen

Tags: UC-033, PK-217, BR-0142

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "100,00 €"
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin gibt den Sammelauftrag "1" Mal frei und sieht die Meldung "Sammelauftrag ausgeführt."
* Die Zeile "Girokonto" zeigt "Saldo" "2.045,30 €"

## Ein doppelter Klick auf Freigeben führt den Sammelauftrag nur einmal aus

Tags: UC-033, PK-217, BR-0005, BR-0141

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "50,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin gibt den Sammelauftrag "2" Mal frei und sieht die Meldung "Sammelauftrag ausgeführt."
* Die Zeile "Girokonto" zeigt "Saldo" "2.095,30 €"

## Die Summe über dem Tageslimit wird abgelehnt

Tags: UC-033, PK-217, BR-0142

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "100,00 €"
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "60,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "60,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin gibt den Sammelauftrag "1" Mal frei und sieht die Meldung "Mit diesem Sammelauftrag würde Ihr Tageslimit überschritten."
* Die Zeile "Girokonto" zeigt "Saldo" "2.145,30 €"

## Die Summe über dem verfügbaren Betrag wird abgelehnt und kein Posten ausgeführt

Tags: UC-033, PK-217, BR-0004

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "2.000,00 €", Verwendungszweck "Rechnung 4711" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin erfasst Empfänger "Stadtwerke Nord", IBAN "DE89 3704 0044 0532 0130 00", Betrag "2.000,00 €", Verwendungszweck "Abschlag Dezember" und wählt „Weiter“
* Die Kundin wählt in der Überweisung „Als Posten hinzufügen“
* Die Kundin öffnet in der Überweisung den Sammelauftrag
* Die Kundin gibt den Sammelauftrag "1" Mal frei und sieht die Meldung "Der Betrag übersteigt den verfügbaren Betrag des Girokontos."
* Die Zeile "Girokonto" zeigt "Saldo" "2.145,30 €"

## Die Endpunkte des Sammelauftrags sind ohne Anmeldung nicht erreichbar

Tags: UC-033, PK-217, NFR-001

* Testdaten sind zurückgesetzt
* Die Endpunkte des Sammelauftrags sind ohne Anmeldung nicht erreichbar

## Ein Posten mit einer IBAN außerhalb des SEPA-Raums wird mit 400 abgelehnt

Tags: UC-033, PK-217, BR-0003

* Testdaten sind zurückgesetzt
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "400"
| feld           | wert                             |
|----------------|----------------------------------|
| empfaengerIban | TR33 0006 1005 1978 6457 8413 26 |

## Ein Posten mit einem fremden Auftraggeberkonto wird mit 403 abgelehnt

Tags: UC-033, PK-217, BR-0007

* Testdaten sind zurückgesetzt
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "403"
| feld             | wert                        |
|------------------|-----------------------------|
| auftraggeberIban | DE89 3704 0044 0532 0130 00 |

## Ein unbekannter Sammelauftrag wird beim Entfernen eines Postens mit 404 abgelehnt

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* Die angemeldete Kundin ruft "DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}" mit den Angaben auf und erhält den Status "404" und die Meldung "Der Sammelauftrag wurde nicht gefunden."
| feld            | wert        |
|-----------------|-------------|
| sammelauftragId | unbekannt-1 |
| postenId        | P-0001      |

## Die Freigabe eines unbekannten Sammelauftrags wird mit 404 abgelehnt

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* Die angemeldete Kundin ruft "POST /api/sammelauftraege/{sammelauftragId}/freigabe" mit den Angaben auf und erhält den Status "404" und die Meldung "Der Sammelauftrag wurde nicht gefunden."
| feld            | wert        |
|-----------------|-------------|
| sammelauftragId | unbekannt-1 |

## Ein Posten mit der Kennung eines fremden Sammelauftrags wird angenommen

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_JONAS}}" und PIN "{{KUNDE_JONAS_PIN}}" an
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "201"
| feld            | wert        |
|-----------------|-------------|
| sammelauftragId | S-geteilt-1 |
* Der Sammelauftrag in der Antwort zeigt die Summe "50,00 €" und die Posten
| Empfänger       | Betrag  | Verwendungszweck |
|-----------------|---------|------------------|
| Möbel Nord GmbH | 50,00 € | Rechnung 4711    |
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "201"
| feld             | wert              |
|------------------|-------------------|
| sammelauftragId  | S-geteilt-1       |
| empfaenger       | Stadtwerke Nord   |
| betrag           | 120,00 €          |
| verwendungszweck | Abschlag Dezember |
* Der Sammelauftrag in der Antwort zeigt die Summe "120,00 €" und die Posten
| Empfänger       | Betrag   | Verwendungszweck  |
|-----------------|----------|-------------------|
| Stadtwerke Nord | 120,00 € | Abschlag Dezember |
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_JONAS}}" und PIN "{{KUNDE_JONAS_PIN}}" an
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "201"
| feld             | wert              |
|------------------|-------------------|
| sammelauftragId  | S-geteilt-1       |
| empfaenger       | Stadtwerke Nord   |
| betrag           | 120,00 €          |
| verwendungszweck | Abschlag Dezember |
* Der Sammelauftrag in der Antwort zeigt die Summe "170,00 €" und die Posten
| Empfänger       | Betrag   | Verwendungszweck  |
|-----------------|----------|-------------------|
| Möbel Nord GmbH | 50,00 €  | Rechnung 4711     |
| Stadtwerke Nord | 120,00 € | Abschlag Dezember |

## Ein Posten zu einem ausgeführten Sammelauftrag wird mit 404 abgelehnt

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "201"
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
* Der Sammelauftrag in der Antwort zeigt die Summe "50,00 €" und die Posten
| Empfänger       | Betrag  | Verwendungszweck |
|-----------------|---------|------------------|
| Möbel Nord GmbH | 50,00 € | Rechnung 4711    |
* Die angemeldete Kundin ruft "POST /api/sammelauftraege/S-ausgefuehrt-1/freigabe" mit den Angaben auf und erhält den Status "200"
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "404" mit der Meldung "Der Sammelauftrag wurde nicht gefunden."
| feld             | wert              |
|------------------|-------------------|
| sammelauftragId  | S-ausgefuehrt-1   |
| empfaenger       | Stadtwerke Nord   |
| betrag           | 120,00 €          |
| verwendungszweck | Abschlag Dezember |
* Die angemeldete Kundin ruft "POST /api/sammelauftraege/S-ausgefuehrt-1/freigabe" mit den Angaben auf und erhält den Status "200"
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
* Der Sammelauftrag in der Antwort zeigt die Summe "50,00 €" und die Posten
| Empfänger       | Betrag  | Verwendungszweck |
|-----------------|---------|------------------|
| Möbel Nord GmbH | 50,00 € | Rechnung 4711    |

## Ein Posten eines ausgeführten Sammelauftrags lässt sich nicht entfernen

Tags: UC-033, PK-217, BR-0140

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin ruft "POST /api/sammelauftraege" mit den Angaben auf und erhält den Status "201"
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
* Die angemeldete Kundin ruft "POST /api/sammelauftraege/S-ausgefuehrt-1/freigabe" mit den Angaben auf und erhält den Status "200"
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
* Die angemeldete Kundin ruft "DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}" mit den Angaben auf und erhält den Status "404" und die Meldung "Der Sammelauftrag wurde nicht gefunden."
| feld            | wert            |
|-----------------|-----------------|
| sammelauftragId | S-ausgefuehrt-1 |
| postenId        | P-0001          |
