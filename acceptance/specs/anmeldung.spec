# Anmeldung und Navigation

Der Rahmen des Online-Bankings: anmelden mit Kennung und PIN, Navigation und Abmelden.

## Die Kundin meldet sich an und sieht ihren Namen im Rahmen

Tags: UC-032, PK-211

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Rahmen zeigt die Kundin "{{KUNDE_LENA_NAME}}"
* Die Navigation bietet "Finanzstatus" und "Überweisung"

## Eine falsche PIN wird abgewiesen

Tags: UC-032, PK-211, BR-0133

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "11111" an
* Die Anmeldung meldet "Kennung oder PIN ist falsch."
* Die Anmeldeseite ist zu sehen

## Abmelden führt zurück zur Anmeldung

Tags: UC-032, PK-211, BR-0134

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin meldet sich ab
* Die Anmeldeseite ist zu sehen

## Eine Abmeldung ohne gültige Sitzung beantwortet der Dienst mit dem Status 204

Tags: UC-032, PK-211, BR-0134

* Testdaten sind zurückgesetzt
* Der Aufruf "POST" "/api/abmeldung" ohne Anmeldung antwortet mit dem Status "204"

## Nach der Abmeldung ist die Sitzung beendet und ein geschützter Aufruf wird mit 401 abgelehnt

Tags: UC-032, PK-211, BR-0134

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit der Kennung "{{KUNDE_LENA}}" und der PIN "{{KUNDE_LENA_PIN}}" an
* Die Abmeldung über die Schnittstelle beendet die Sitzung und der Aufruf "GET" "/api/konten" mit dem Cookie der Sitzung von davor antwortet mit dem Status "401"
