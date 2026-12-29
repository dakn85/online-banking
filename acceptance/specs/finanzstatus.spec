# Finanzstatus

## Der Finanzstatus zeigt alle Konten mit IBAN und Saldo

Tags: UC-001, PK-1

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Zeile "Girokonto" zeigt "IBAN" "{{IBAN_GIRO_LENA}}"
* Die Zeile "Girokonto" zeigt "Saldo" "2.145,30 €"
* Die Zeile "Kreditkarte" zeigt "Saldo" "-387,45 €"

## Das Gesamtvermögen ist die Summe aller Salden

Tags: UC-001, PK-1

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Finanzstatus zeigt das Gesamtvermögen "1.757,85 €"

## Das Girokonto zeigt Dispositionsrahmen und verfügbaren Betrag

Tags: UC-001, PK-1

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Zeile "Girokonto" zeigt "Dispositionsrahmen" "1.000,00 €"
* Die Zeile "Girokonto" zeigt "Verfügbarer Betrag" "3.145,30 €"
* Die Zeile "Kreditkarte" zeigt "Dispositionsrahmen" ""
* Die Zeile "Kreditkarte" zeigt "Verfügbarer Betrag" ""

## Ohne Anmeldung ist der Finanzstatus nicht erreichbar

Tags: UC-001, PK-1, NFR-001

* Testdaten sind zurückgesetzt
* Der Finanzstatus ist ohne Anmeldung nicht erreichbar
* Die Anmeldeseite ist zu sehen

## Die Kundin vergibt dem Tagesgeldkonto den eigenen Namen Urlaubskasse

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin vergibt im Finanzstatus dem Konto "Tagesgeldkonto" den eigenen Namen "Urlaubskasse"
* Der Finanzstatus zeigt die Meldung "Eigener Name gespeichert."
* Die Zeile "Tagesgeldkonto" zeigt "Eigener Name" "Urlaubskasse"

## Ohne vergebenen eigenen Namen bleibt die Spalte leer

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Zeile "Tagesgeldkonto" zeigt "Eigener Name" ""
* Die Zeile "Tagesgeldkonto" zeigt "Kontoname" "Tagesgeldkonto"

## Zwei Konten dürfen denselben eigenen Namen tragen

Tags: UC-001, PK-85, BR-0108

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin vergibt im Finanzstatus dem Konto "Girokonto" den eigenen Namen "Urlaubskasse"
* Die Kundin vergibt im Finanzstatus dem Konto "Tagesgeldkonto" den eigenen Namen "Urlaubskasse"
* Die Zeile "Girokonto" zeigt "Eigener Name" "Urlaubskasse"
* Die Zeile "Tagesgeldkonto" zeigt "Eigener Name" "Urlaubskasse"

## Ein zu langer eigener Name wird mit 400 abgelehnt

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "{{IBAN_TAGESGELD_LENA}}" den eigenen Namen "Urlaubskasse für den Sommerurlaub 2027 in Italien am See am Boot" und erhält den Status "400" mit der Meldung "Der eigene Name darf höchstens 60 Zeichen lang sein."

## Ein leerer eigener Name wird mit 400 abgelehnt

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "{{IBAN_TAGESGELD_LENA}}" den eigenen Namen "" und erhält den Status "400" mit der Meldung "Bitte geben Sie den eigenen Namen an."

## Ein Konto einer fremden IBAN lässt sich nicht benennen

Tags: UC-001, PK-85, BR-0108

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "DE02500105175407324999" den eigenen Namen "Urlaubskasse" und erhält den Status "404" mit der Meldung "Das Konto wurde nicht gefunden."

## Das Vergeben eines eigenen Kontonamens ohne Anmeldung wird mit 401 beantwortet

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* Der Aufruf "PUT" "/api/konten/{{IBAN_GIRO_LENA}}/name" ohne Anmeldung antwortet mit dem Status "401"

## Ein unverändert gespeicherter eigener Name wird mit 200 bestätigt

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "{{IBAN_TAGESGELD_LENA}}" den eigenen Namen "Urlaubskasse" und erhält den Status "200" mit der Meldung "Eigener Name gespeichert."
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "{{IBAN_TAGESGELD_LENA}}" den eigenen Namen "Urlaubskasse" und erhält den Status "200" mit der Meldung "Eigener Name gespeichert."

## Eine IBAN mit falscher Länge wird mit 400 abgelehnt

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "DE97 5001 0517 5407 3249" den eigenen Namen "Urlaubskasse" und erhält den Status "400" mit der Meldung "Die IBAN muss 22 Zeichen lang sein."

## Ein eigener Name aus nur Leerzeichen wird mit 400 abgelehnt

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die angemeldete Kundin setzt über "PUT /api/konten/{iban}/name" für die IBAN "{{IBAN_TAGESGELD_LENA}}" den eigenen Namen " " und erhält den Status "400" mit der Meldung "Bitte geben Sie den eigenen Namen an."

## Ohne vergebenen eigenen Namen liefert der Dienst für das Konto eigenerName als null

Tags: UC-001, PK-85

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Antwort auf den Aufruf "GET /api/konten" liefert für das Konto "Tagesgeldkonto" den eigenen Namen "null"

## Die erste Anmeldung zeigt den Hinweis statt eines Zeitpunkts

Tags: UC-001, PK-219, BR-0144

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Finanzstatus zeigt als letzte Anmeldung den Hinweis "Dies ist Ihre erste Anmeldung."

## Eine fehlgeschlagene Anmeldung zählt nicht als letzte Anmeldung

Tags: UC-001, PK-219, BR-0145

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "00000" an
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Finanzstatus zeigt als letzte Anmeldung den Hinweis "Dies ist Ihre erste Anmeldung."

## Der Zeitpunkt der letzten Anmeldung bleibt beim erneuten Aufruf des Finanzstatus gleich

Tags: UC-001, PK-219, BR-0144

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin wartet "4" Sekunden
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin meldet sich in einer zweiten Sitzung über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die Antwort auf den Aufruf "GET /api/sitzung" liefert als vorherigeAnmeldung einen Zeitpunkt, der mindestens "3" Sekunden und höchstens "5" Minuten zurückliegt

## Die zweite Anmeldung zeigt einen Zeitpunkt statt des Hinweises

Tags: UC-001, PK-219, BR-0145

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin meldet sich ab
* Die Kundin wartet "4" Sekunden
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Der Finanzstatus zeigt als letzte Anmeldung einen Zeitpunkt, der höchstens "5" Minuten zurückliegt

## Die zweite Anmeldung liefert den Zeitpunkt der ersten Anmeldung als vorherigeAnmeldung

Tags: UC-001, PK-219, BR-0145

* Testdaten sind zurückgesetzt
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin wartet "4" Sekunden
* Die Kundin meldet sich über die Schnittstelle mit Kennung "{{KUNDE_LENA}}" und PIN "{{KUNDE_LENA_PIN}}" an
* Die Antwort auf den Aufruf "GET /api/sitzung" liefert als vorherigeAnmeldung einen Zeitpunkt, der mindestens "3" Sekunden und höchstens "5" Minuten zurückliegt
