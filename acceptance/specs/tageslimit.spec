# Tageslimit für Überweisungen festlegen

## Das Tageslimit zeigt anfangs das Standardlimit

Tags: UC-015, PK-46, BR-0070

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Das Tageslimit zeigt das aktuelle Limit "5.000,00 €" und das Standardlimit "5.000,00 €"

## Die Kundin senkt ihr Tageslimit
Tags: UC-015, PK-46, BR-0070

| betrag     |
|------------|
| 1.000,00 € |
| 1.234,56 € |

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf <betrag>
* Das Tageslimit zeigt die Meldung "Tageslimit gespeichert."
* Das Tageslimit zeigt das aktuelle Limit <betrag> und das Standardlimit "5.000,00 €"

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

## Das Tageslimit ist ohne Anmeldung nicht erreichbar

Tags: UC-015, PK-46, NFR-001

* Testdaten sind zurückgesetzt
* Das Tageslimit ist ohne Anmeldung nicht erreichbar

## Ein ungültiges Tageslimit wird abgelehnt und das bisherige Limit bleibt
Tags: UC-015, BR-0070, A1, PK-92

| betrag    |
|-----------|
|           |
| -100,00 € |
| 500,123 € |

* Testdaten sind zurückgesetzt
* "lena.hoffmann" meldet sich mit der PIN "24680" an
* Die Kundin öffnet das Tageslimit
* Die Kundin setzt das Tageslimit auf "1.000,00 €"
* Die Kundin setzt das Tageslimit auf <betrag>
* Das Tageslimit zeigt die Meldung "Das Tageslimit muss zwischen 0,00 EUR und 5.000,00 EUR liegen."
* Das Tageslimit zeigt das aktuelle Limit "1.000,00 €" und das Standardlimit "5.000,00 €"
