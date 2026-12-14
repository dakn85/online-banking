# Anmeldung und Navigation

Der Rahmen des Online-Bankings: anmelden mit Kennung und PIN, Navigation und Abmelden.

## Die Kundin meldet sich an und sieht ihren Namen im Rahmen

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Rahmen zeigt die Kundin "{{KUNDE_LENA_NAME}}"
* Die Navigation bietet "Finanzstatus" und "Überweisung"

## Eine falsche PIN wird abgewiesen

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "11111" an
* Die Anmeldung meldet "Kennung oder PIN ist falsch."

## Abmelden führt zurück zur Anmeldung

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin meldet sich ab
* Die Anmeldeseite ist zu sehen
