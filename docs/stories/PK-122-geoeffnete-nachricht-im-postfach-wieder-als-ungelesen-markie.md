# PK-122: Geöffnete Nachricht im Postfach wieder als ungelesen markieren

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Kundin möchte ich eine geöffnete Nachricht im Postfach wieder als ungelesen markieren können, damit ich sie später nicht vergesse und sie in der Zahl ungelesener Nachrichten in der Navigation wieder mitzählt.

## Nicht im Scope

Alle Nachrichten auf einmal als ungelesen markieren: Die Idee nennt nur eine einzelne geöffnete Nachricht, keine Sammelaktion.
Nachricht als ungelesen markieren per Tastenkürzel oder Kontextmenü: Die Idee verlangt keine besondere Bedienform.
Benachrichtigung (E-Mail, Push) über ungelesene Nachrichten: Die Idee nennt nur die Zahl in der Navigation, keine Benachrichtigung.
Verlauf des Lesestatus oder Zeitstempel des Zurücksetzens: Die Idee fragt nur den Lesestatus ab, keinen Verlauf.
Ungelesen-Markierung für gelöschte oder nicht vorhandene Nachrichten: Die Idee betrifft nur eine geöffnete Nachricht im Postfach.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Nachricht wieder als ungelesen markieren | Neu | Endpunkt neu |
| Nachricht | Geändert | Beschreibung geändert, Attribut gelesen geändert, Einschränkungen geändert |
| Zugriffsschutz des Finanzstatus | Geändert | Gilt für geändert |
| Postfach | Geändert | Aktion Als ungelesen markieren neu, Skizze geändert |
| UC-020 Postfach der Bank lesen und verwalten | Geändert | Ziel geändert, Notizen geändert, A3 geändert, und 10 weitere |
| BR-0085 Nachrichten der angemeldeten Kundin | Geändert | Text geändert |
| BR-0086 Zahl ungelesener Nachrichten | Geändert | Text geändert |
| BR-0087 Lesestatus beim Öffnen und als ungelesen Markieren | Geändert | Titel geändert, Text geändert |
| Vision | Geändert | Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/postfach.spec`: Die Auswahl „Nachricht zum Öffnen“ bietet gelesene und ungelesene Nachrichten an
- `acceptance/specs/postfach.spec`: Eine als ungelesen markierte Nachricht zeigt den Lesestatus ungelesen und behält ihren Text
- `acceptance/specs/postfach.spec`: Eine geöffnete Nachricht wird wieder als ungelesen markiert und die Zahl in der Navigation steigt
- `acceptance/specs/postfach.spec`: PATCH /api/nachrichten/{nachrichtId}/ungelesen für eine eigene Nachricht antwortet mit 200
- `acceptance/specs/postfach.spec`: PATCH /api/nachrichten/{nachrichtId}/ungelesen mit unbekannter Kennung antwortet mit 404
- `acceptance/specs/postfach.spec`: PATCH /api/nachrichten/{nachrichtId}/ungelesen mit ungültiger Kennung antwortet mit 400
- `acceptance/specs/postfach.spec`: PATCH /api/nachrichten/{nachrichtId}/ungelesen ohne Anmeldung antwortet mit 401

## Technischer Entwurf

_Platform Admin (Agent „coding laptop“), 2026-12-14_

## Bausteine
- **Persönliche Daten / Postfach-Modul `src/nachrichten.ts`** (Nachrichten je Kundin, ohne HTTP): neue Funktion `ungelesenMarkieren(kennung, nachrichtId)`, gleiche Prüfung der Kennung wie Öffnen (400 bei Länge außerhalb 1..36, 404 bei unbekannter oder fremder Nachricht; BR-0085), setzt `gelesen=false` im Speicher und mit Datenbank per `UPDATE nachricht` (BR-0087). Keine neue Spalte, keine Migration.
- **Seitenauslieferung `src/main.ts`**: `PATCH /api/nachrichten/:nachrichtId/ungelesen` hinter `nurAngemeldet('api')` (401, BR-0085), Antwort 200 mit der Nachricht, Fehler über `nachrichtenfehler`.
- **Oberfläche `public/seiten/postfach.js`**: an der geöffneten Nachricht der Knopf „Als ungelesen markieren“ (UC-020 A7), danach Liste und Zahl in der Navigation neu laden (BR-0086), der Text bleibt stehen; Auswahl „Nachricht zum Öffnen“ mit „Öffnen“ (alle Nachrichten, auch die gelesene), bei leerem Postfach sind Auswahl und Knöpfe nicht auswählbar (A6).

## Schritte
1. UC-020 A7, BR-0087: Modulfunktion `ungelesenMarkieren` und Unit-Tests (BR-0085, BR-0086, BR-0087).
2. UC-020 A3–A5, BR-0085: Route in `main.ts`.
3. UC-020 A7, A6, BR-0086: Oberfläche (Knopf, Auswahl, Neuzeichnen, Zahl in der Navigation).
4. Fehlende Steps in `acceptance/tests/StepImplementation.ts`: Markieren als ungelesen, „zeigt weiterhin den Text“, „Das Feld … bietet die Einträge“, Aufruf mit eigener Kennung (200).

## Rahmenänderung
Keine neue Bibliothek, kein neues Muster. Hinweis: Die Auswahl „Nachricht zum Öffnen“ aus der Maske widerspricht dem Leitbild der Oberfläche (keine Auswahlliste für den Gegenstand einer Aktion); sie wird zusätzlich zum Klick auf die Zeile gebaut, weil die Szenarien sie verlangen.

## Entscheidungen

- Bleibt die Nachricht nach „Als ungelesen markieren“ mit ihrem Text im Postfach sichtbar, oder schließt sich die Nachricht dabei?
  **Antwort:** Der Text bleibt sichtbar: die Nachricht bleibt die geöffnete Nachricht im Postfach, nur ihr Status springt auf ungelesen, Liste und Zahl werden neu gezeigt.
  _→ eingearbeitet in UC-020, BR-0085, BR-0086, BR-0087, Nachricht, PATCH /api/nachrichten/{nachrichtId}/ungelesen, postfach, NFR-001, vision · 26a4ce8_
- Soll das Vision-Ziel Z-10 das Wieder-Markieren einer geöffneten Nachricht als ungelesen ausdrücklich mit umfassen?
  **Antwort:** Nein: Z-10 und sein Maß bleiben unverändert, nur der Out-of-Scope-Eintrag der Vision „kein Zurücksetzen auf ungelesen“ entfällt.
  _→ eingearbeitet in UC-020, BR-0085, BR-0086, BR-0087, Nachricht, PATCH /api/nachrichten/{nachrichtId}/ungelesen, postfach, NFR-001, vision · 26a4ce8_
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert BR-0087 an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: „Lesestatus beim Öffnen und Markieren als ungelesen Eine Nachricht gilt als gelesen, sobald die Kundin sie öffnet: der Dienst setzt den Lesestatus auf true und speichert ihn. Markiert die Kundin eine Nachricht als ungelesen, setzt der Diens…“ PK-122: „Lesestatus beim Öffnen und als ungelesen Markieren Eine Nachricht gilt als gelesen, sobald die Kundin sie öffnet: der Dienst setzt den Lesestatus auf true und speichert ihn. Über „Als ungelesen markieren“ an der geöffneten Nachricht setzt …“
  **Antwort:** So wie PK-122
  _→ ohne Änderung: Die Fassung von PK-122 gilt; sie steht schon so in dieser Story._
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert Nachricht an derselben Stelle anders als diese Story (und 1 weitere Stelle). Welche Fassung gilt? PK-100: „Eine Nachricht der Bank an die Kundin im Postfach mit Absender, Betreff, Text, Datum und Lesestatus. Die Kundin liest sie, markiert sie als gelesen oder wieder als ungelesen und löscht sie; sie ändert Absender, Betreff und Text nicht.“ PK-122: „Eine Nachricht der Bank an die Kundin im Postfach mit Absender, Betreff, Text, Datum und Lesestatus. Die Kundin liest sie, markiert sie wieder als ungelesen und löscht sie; sie ändert Absender, Betreff und Text nicht.“
  **Antwort:** So wie PK-122
  _→ ohne Änderung: Die Fassung von PK-122 gilt; sie steht schon so in dieser Story._
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert UC-020 an derselben Stelle anders als diese Story (und 2 weitere Stellen). Welche Fassung gilt? PK-100: „Die Auswahllisten „Nachricht zum Öffnen“ und „Nachricht zum Löschen“ sind leer, „Öffnen“ und „Löschen“ sind nicht auswählbar, ein vorher angezeigter Text der Nachricht wird geleert; die Kundin verlässt das Postfach über die Navigation. A7 …“ PK-122: „Die Auswahllisten „Nachricht zum Öffnen“ und „Nachricht zum Löschen“ sind leer, „Öffnen“, „Als ungelesen markieren“ und „Löschen“ sind nicht auswählbar, ein vorher angezeigter Text der Nachricht wird geleert; die Kundin verlässt das Postfa…“
  **Antwort:** So wie PK-122
  _→ ohne Änderung: Die Fassung von PK-122 gilt; sie steht schon so in dieser Story._
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: „- Postfach: nur Nachrichten der Bank an die Kundin, die sie liest und löscht; kein Erstellen oder Versenden durch die Bank (ausgenommen die Bestätigungsnachricht nach einer Änderung der persönlichen Daten), keine Antworten der Kundin, kein…“ PK-122: „- Postfach: nur Nachrichten der Bank an die Kundin, die sie liest, wieder als ungelesen markiert und löscht; kein Erstellen oder Versenden durch die Bank (ausgenommen die Bestätigungsnachricht nach einer Änderung der persönlichen Daten), k…“
  **Antwort:** So wie PK-122
  _→ ohne Änderung: Die Fassung von PK-122 gilt; sie steht schon so in dieser Story._
- Wie soll der Befund „Die Auswahl „Nachricht zum Öffnen“ enthält die gelesene Nachricht nicht“ gelöst werden?
  **Antwort:** Die Auswahl „Nachricht zum Öffnen“ bietet alle Nachrichten an, gelesene wie ungelesene.
  _→ eingearbeitet in postfach · e4af7ae_
