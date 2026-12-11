# Tageslimit für Überweisungen festlegen

## Das Tageslimit zeigt anfangs das Standardlimit

Tags: UC-015, PK-46, BR-0070

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Das Tageslimit zeigt das aktuelle Limit "5.000,00 €" und das Standardlimit "5.000,00 €"

## Die Kundin senkt ihr Tageslimit

Tags: UC-015, PK-46, BR-0070

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "2.000,00 €"
* Das Tageslimit zeigt die Meldung "Tageslimit gespeichert."
* Das Tageslimit zeigt das aktuelle Limit "2.000,00 €" und das Standardlimit "5.000,00 €"

## Die Kundin hebt ihr gesenktes Tageslimit bis zum Standardlimit an

Tags: UC-015, PK-46, BR-0070

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "1.000,00 €"
* Die Kundin setzt das Tageslimit auf "5.000,00 €"
* Das Tageslimit zeigt die Meldung "Tageslimit gespeichert."
* Das Tageslimit zeigt das aktuelle Limit "5.000,00 €" und das Standardlimit "5.000,00 €"

## Ein Tageslimit über dem Standardlimit wird abgelehnt

Tags: UC-015, PK-46

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "5.000,01 €"
* Das Tageslimit zeigt die Meldung "Das Tageslimit muss zwischen 0,00 EUR und 5.000,00 EUR liegen."
* Das Tageslimit zeigt das aktuelle Limit "5.000,00 €" und das Standardlimit "5.000,00 €"

## Eine Überweisung über dem gesenkten Tageslimit wird abgelehnt und das Tageslimit bleibt bestehen
Tags: UC-015, BR-0070, PK-96

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "100,00 €"
* Das Tageslimit zeigt die Meldung "Tageslimit gespeichert."
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Kundin erfasst Empfänger "Möbel Nord GmbH", IBAN "DE89 3704 0044 0532 0130 00", Betrag "150,00 €", Verwendungszweck "Rechnung 4711" und prüft die Zusammenfassung
* Die Kundin bestätigt die Überweisung
* Die Überweisung zeigt die Meldung "Mit dieser Überweisung würde Ihr Tageslimit überschritten."
* Die Kundin bricht die Überweisung ab
* Die Zeile "Girokonto" zeigt "Saldo" "2.145,30 €"
* Die Kundin öffnet das Tageslimit
* Das Tageslimit zeigt das aktuelle Limit "100,00 €" und das Standardlimit "5.000,00 €"

## Das Tageslimit ist ohne Anmeldung nicht erreichbar

Tags: UC-015, PK-46, NFR-001

* Testdaten sind zurückgesetzt
* Das Tageslimit ist ohne Anmeldung nicht erreichbar

