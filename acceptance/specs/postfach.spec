# Postfach

Nachrichten der Bank an die Kundin; ungelesene stehen oben und sind fett.

## Das Postfach zeigt die Nachrichten der Kundin, neueste zuerst

Tags: UC-020, PK-57

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |

Gelesen heißt: Die Kundin hat die Nachricht geöffnet; eine Vorschau in der Liste zählt nicht.

## Eine ungelesene Nachricht gilt nach dem Öffnen als gelesen

Tags: UC-020, PK-57, BR-0087

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin öffnet die Nachricht "Neue Sicherheitshinweise zum Online-Banking" und sieht den Text "Bitte geben Sie Ihre PIN niemals an Dritte weiter. Die Bank fragt sie nie per E-Mail oder Telefon ab."
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | gelesen   |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |

## Das erneute Öffnen einer gelesenen Nachricht ändert nichts

Tags: UC-020, PK-57, BR-0087

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin öffnet die Nachricht "Ihr Kontoauszug für Oktober" und sieht den Text "Ihr Kontoauszug für Oktober liegt zum Abruf bereit."
* Die Navigation zeigt am Eintrag Postfach "2"
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |

## Die Zahl ungelesener Nachrichten in der Navigation sinkt beim Öffnen

Tags: UC-020, PK-57, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Navigation zeigt am Eintrag Postfach "2"
* Die Kundin öffnet das Postfach
* Die Kundin öffnet die Nachricht "Neue Sicherheitshinweise zum Online-Banking" und sieht den Text "Bitte geben Sie Ihre PIN niemals an Dritte weiter. Die Bank fragt sie nie per E-Mail oder Telefon ab."
* Die Navigation zeigt am Eintrag Postfach "1"

## Ohne ungelesene Nachricht zeigt die Navigation keine Zahl

Tags: UC-020, PK-57, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_JONAS}}" meldet sich mit der PIN "{{KUNDE_JONAS_PIN}}" an
* Die Navigation zeigt am Eintrag Postfach "keine Zahl"

## Eine gelöschte Nachricht erscheint nicht mehr und zählt nicht als ungelesen

Tags: UC-020, PK-57, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin löscht die Nachricht "Ihre Kreditkartenabrechnung liegt vor" und antwortet auf die Sicherheitsabfrage "Ja"
* Das Postfach zeigt die Meldung "Nachricht gelöscht."
* Das Postfach zeigt die Nachrichten
| Absender    | Betreff                                     | Datum      | Status    |
|-------------|---------------------------------------------|------------|-----------|
| Aventa Bank | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |
* Die Navigation zeigt am Eintrag Postfach "1"

## Eine Nachricht bleibt, wenn die Kundin die Sicherheitsabfrage verneint

Tags: UC-020, PK-57

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin löscht die Nachricht "Ihre Kreditkartenabrechnung liegt vor" und antwortet auf die Sicherheitsabfrage "Nein"
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |
* Die Navigation zeigt am Eintrag Postfach "2"

## Das Postfach zeigt nur die Nachrichten der angemeldeten Kundin

Tags: UC-020, PK-57, BR-0085

* Testdaten sind zurückgesetzt
* "{{KUNDE_JONAS}}" meldet sich mit der PIN "{{KUNDE_JONAS_PIN}}" an
* Die Kundin öffnet das Postfach
* Das Postfach zeigt die Nachrichten
| Absender    | Betreff                | Datum      | Status  |
|-------------|------------------------|------------|---------|
| Aventa Bank | Willkommen im Postfach | 10.11.2026 | gelesen |

## GET /api/nachrichten ohne Anmeldung antwortet mit 401

Tags: UC-020, PK-57, NFR-001

* Ohne Anmeldung wird der Aufruf "GET /api/nachrichten" mit Status "401" abgelehnt

## PATCH /api/nachrichten/{nachrichtId} ohne Anmeldung antwortet mit 401

Tags: UC-020, PK-57, NFR-001

* Ohne Anmeldung wird der Aufruf "PATCH /api/nachrichten/N-2026-00001" mit Status "401" abgelehnt

## DELETE /api/nachrichten/{nachrichtId} ohne Anmeldung antwortet mit 401

Tags: UC-020, PK-57, NFR-001

* Ohne Anmeldung wird der Aufruf "DELETE /api/nachrichten/N-2026-00001" mit Status "401" abgelehnt

## PATCH /api/nachrichten/{nachrichtId} mit unbekannter Kennung antwortet mit 404

Tags: UC-020, PK-57, BR-0085

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "PATCH /api/nachrichten/N-unbekannt" mit einer unbekannten Nachrichten-Kennung auf und erhält Status "404"

## DELETE /api/nachrichten/{nachrichtId} mit unbekannter Kennung antwortet mit 404

Tags: UC-020, PK-57, BR-0085

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "DELETE /api/nachrichten/N-unbekannt" mit einer unbekannten Nachrichten-Kennung auf und erhält Status "404"

## Ohne Anmeldung ist das Postfach nicht erreichbar

Tags: UC-020, PK-57, NFR-001

* Testdaten sind zurückgesetzt
* Das Postfach ist ohne Anmeldung nicht erreichbar
* Die Anmeldeseite ist zu sehen

## Ohne Nachricht zeigt das Postfach einen Hinweis und die Navigation keine Zahl

Tags: UC-020, PK-57, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_JONAS}}" meldet sich mit der PIN "{{KUNDE_JONAS_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin löscht die Nachricht "Willkommen im Postfach" und antwortet auf die Sicherheitsabfrage "Ja"
* Das Postfach zeigt die Meldung "Keine Nachrichten."
* Die Navigation zeigt am Eintrag Postfach "keine Zahl"

## Die Navigation zeigt die Zahl ungelesener Nachrichten auch auf Überweisung und Umsätzen

Tags: UC-020, PK-57, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet die Überweisung vom Girokonto
* Die Navigation zeigt am Eintrag Postfach "2"
* Die Kundin öffnet die Umsätze des Kontos "Girokonto"
* Die Navigation zeigt am Eintrag Postfach "2"

## PATCH /api/nachrichten/{nachrichtId} mit ungültiger Kennung antwortet mit 400

Tags: UC-020, PK-57

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "PATCH /api/nachrichten/N-01234567890123456789012345678901234" mit einer ungültigen Nachrichten-Kennung auf und erhält Status "400"

## DELETE /api/nachrichten/{nachrichtId} mit ungültiger Kennung antwortet mit 400

Tags: UC-020, PK-57

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "DELETE /api/nachrichten/N-01234567890123456789012345678901234" mit einer ungültigen Nachrichten-Kennung auf und erhält Status "400"

## Eine geöffnete Nachricht wird wieder als ungelesen markiert und die Zahl in der Navigation steigt

Tags: UC-020, PK-122, BR-0086

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin öffnet die Nachricht "Ihr Kontoauszug für Oktober" und sieht den Text "Ihr Kontoauszug für Oktober liegt zum Abruf bereit."
* Die Navigation zeigt am Eintrag Postfach "2"
* Die Kundin markiert die Nachricht "Ihr Kontoauszug für Oktober" als ungelesen
* Die Navigation zeigt am Eintrag Postfach "3"

## Eine als ungelesen markierte Nachricht zeigt den Lesestatus ungelesen und behält ihren Text

Tags: UC-020, PK-122, BR-0087

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Die Kundin öffnet die Nachricht "Ihr Kontoauszug für Oktober" und sieht den Text "Ihr Kontoauszug für Oktober liegt zum Abruf bereit."
* Die Kundin markiert die Nachricht "Ihr Kontoauszug für Oktober" als ungelesen
* Das Postfach zeigt weiterhin den Text "Ihr Kontoauszug für Oktober liegt zum Abruf bereit."
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | ungelesen |

## PATCH /api/nachrichten/{nachrichtId}/ungelesen mit unbekannter Kennung antwortet mit 404

Tags: UC-020, PK-122, BR-0085

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "PATCH /api/nachrichten/N-unbekannt/ungelesen" mit einer unbekannten Nachrichten-Kennung auf und erhält Status "404"

## PATCH /api/nachrichten/{nachrichtId}/ungelesen mit ungültiger Kennung antwortet mit 400

Tags: UC-020, PK-122

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "PATCH /api/nachrichten/N-01234567890123456789012345678901234/ungelesen" mit einer ungültigen Nachrichten-Kennung auf und erhält Status "400"

## PATCH /api/nachrichten/{nachrichtId}/ungelesen ohne Anmeldung antwortet mit 401

Tags: UC-020, PK-122, BR-0085

* Ohne Anmeldung wird der Aufruf "PATCH /api/nachrichten/N-2026-00003/ungelesen" mit Status "401" abgelehnt

## Die Auswahl „Nachricht zum Öffnen“ bietet gelesene und ungelesene Nachrichten an

Tags: UC-020, PK-122

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin öffnet das Postfach
* Das Feld "Nachricht zum Öffnen" bietet die Einträge
| Betreff                                     | Status    |
|---------------------------------------------|-----------|
| Ihre Kreditkartenabrechnung liegt vor       | ungelesen |
| Neue Sicherheitshinweise zum Online-Banking | ungelesen |
| Ihr Kontoauszug für Oktober                 | gelesen   |

## PATCH /api/nachrichten/{nachrichtId}/ungelesen für eine eigene Nachricht antwortet mit 200

Tags: UC-020, PK-122, BR-0087

* Testdaten sind zurückgesetzt
* "{{KUNDE_LENA}}" meldet sich mit der PIN "{{KUNDE_LENA_PIN}}" an
* Die Kundin ruft "PATCH /api/nachrichten/N-2026-00001/ungelesen" mit einer eigenen Nachrichten-Kennung auf und erhält Status "200"

## Markieren als ungelesen macht eine gelesene Nachricht wieder ungelesen

Tags: UC-020, PK-100, BR-0087, BR-0086

* Testdaten sind zurückgesetzt
* "lena.hoffmann" meldet sich mit der PIN "24680" an
* Die Kundin öffnet das Postfach
* Die Kundin markiert die Nachricht "Ihr Kontoauszug für Oktober" als ungelesen
* Das Postfach zeigt die Meldung "Nachricht als ungelesen markiert."
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | ungelesen |
* Die Navigation zeigt am Eintrag Postfach "3"

## Eine schon ungelesene Nachricht bleibt beim Markieren als ungelesen ungelesen

Tags: UC-020, PK-100, BR-0087

* Testdaten sind zurückgesetzt
* "lena.hoffmann" meldet sich mit der PIN "24680" an
* Die Kundin öffnet das Postfach
* Die Kundin markiert die Nachricht "Neue Sicherheitshinweise zum Online-Banking" als ungelesen
* Das Postfach zeigt die Nachrichten
| Absender                  | Betreff                                     | Datum      | Status    |
|---------------------------|---------------------------------------------|------------|-----------|
| Aventa Bank Kartenservice | Ihre Kreditkartenabrechnung liegt vor       | 17.11.2026 | ungelesen |
| Aventa Bank               | Neue Sicherheitshinweise zum Online-Banking | 12.11.2026 | ungelesen |
| Aventa Bank               | Ihr Kontoauszug für Oktober                 | 02.11.2026 | gelesen   |
* Die Navigation zeigt am Eintrag Postfach "2"
