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

## Aufgaben für die Umsetzung

- [ ] Nachricht wieder als ungelesen markieren: Endpunkt neu
- [ ] Nachricht: Beschreibung geändert
- [ ] Nachricht: Attribut gelesen geändert
- [ ] Nachricht: Einschränkungen geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Postfach: Aktion Als ungelesen markieren neu
- [ ] Postfach: Skizze geändert
- [ ] UC-020: Ziel geändert
- [ ] UC-020: Notizen geändert
- [ ] UC-020: A3 geändert
- [ ] UC-020: A4 geändert
- [ ] UC-020: A5 geändert
- [ ] UC-020: A6 geändert
- [ ] UC-020: A7 neu: Nachricht wieder als ungelesen markieren
- [ ] UC-020: Sequenzdiagramm geändert
- [ ] UC-020: Erfolg 1 geändert
- [ ] UC-020: Fehlschlag 1 geändert
- [ ] UC-020: BR-0085 geändert
- [ ] UC-020: BR-0086 geändert
- [ ] UC-020: BR-0087 geändert
- [ ] BR-0085: Text geändert
- [ ] BR-0086: Text geändert
- [ ] BR-0087: Titel geändert
- [ ] BR-0087: Text geändert
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-122 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-122 grün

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
