# PK-100: Nachricht im Postfach wieder als ungelesen markieren

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich eine gelesene Nachricht im Postfach wieder als ungelesen markieren, damit ich sie später nicht vergesse.

## Nicht im Scope

Alle Nachrichten auf einmal als ungelesen markieren: Die Idee nennt nur eine einzelne gelesene Nachricht, keine Sammelaktion.
Nachricht als gelesen markieren ohne Öffnen: Das Öffnen setzt den Lesestatus bereits (BR-0087); die Idee fordert nur den umgekehrten Weg.
Benachrichtigung oder Erinnerung an ungelesene Nachrichten: Die Idee will nur das Markieren ermöglichen, keine Push- oder E-Mail-Erinnerung.
Automatisches Zurücksetzen des Lesestatus nach Zeitablauf: Ein Hintergrundprozess ist nicht Teil der Idee.
Filter oder Ansicht nur ungelesener Nachrichten: Die Idee nennt keine Filterung der Liste.
Aufklappbare Meldung als eigene Komponente im Postfach: Die Meldung bleibt als Meldungszeile über der Liste stehen, der Baustein klappe bleibt ohne Komponente.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Lesestatus einer Nachricht setzen: gelesen oder ungelesen | Geändert | Zusammenfassung geändert, Beschreibung geändert, Kennung geändert, und 4 weitere |
| NachrichtLesestatus | Neu | Schema neu |
| Nachricht | Geändert | Beschreibung geändert, Attribut gelesen geändert |
| Postfach | Geändert | Aktion Als ungelesen markieren neu, Skizze geändert |
| UC-020 Postfach der Bank lesen und verwalten | Geändert | A4 geändert, A5 geändert, A8 neu: Nachricht als ungelesen markieren, und 5 weitere |
| BR-0086 Zahl ungelesener Nachrichten | Geändert | Text geändert |
| BR-0087 Lesestatus beim Öffnen und als ungelesen Markieren | Geändert | Text geändert |

## Akzeptanztests

- `acceptance/specs/postfach.spec`: Eine schon ungelesene Nachricht bleibt beim Markieren als ungelesen ungelesen
- `acceptance/specs/postfach.spec`: Markieren als ungelesen macht eine gelesene Nachricht wieder ungelesen

## Aufgaben für die Umsetzung

- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Zusammenfassung geändert
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Beschreibung geändert
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Kennung geändert
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Anfrage neu
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Antwort 200 geändert
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Antwort 400 geändert
- [ ] Lesestatus einer Nachricht setzen: gelesen oder ungelesen: Weitere Angaben geändert
- [ ] NachrichtLesestatus: Schema neu
- [ ] Nachricht: Beschreibung geändert
- [ ] Nachricht: Attribut gelesen geändert
- [ ] Postfach: Aktion Als ungelesen markieren neu
- [ ] Postfach: Skizze geändert
- [ ] UC-020: A4 geändert
- [ ] UC-020: A5 geändert
- [ ] UC-020: A8 neu: Nachricht als ungelesen markieren
- [ ] UC-020: Sequenzdiagramm geändert
- [ ] UC-020: Erfolg 1 geändert
- [ ] UC-020: Fehlschlag 1 geändert
- [ ] UC-020: BR-0086 geändert
- [ ] UC-020: BR-0087 geändert
- [ ] BR-0086: Text geändert
- [ ] BR-0087: Text geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-100 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-100 grün

## Entscheidungen

- BR-0087 verbietet heute ausdrücklich das Markieren als ungelesen; die Story führt es ein. Wie soll die Regel lauten? (Aussage „BR-0087 sagt: „Eine eigene Aktion zum Markieren gibt es nicht, ein Zurücksetzen “)
  **Antwort:** BR-0087 wird ersetzt: Öffnen setzt gelesen true, Markieren als ungelesen setzt gelesen false; ein schon erreichter Lesestatus bleibt unverändert, der Dienst antwortet mit 200.
  _→ eingearbeitet in UC-020, BR-0086, BR-0087 · 2fd4f9b_
- BR-0086 nennt nur das Sinken der Zahl; das Markieren als ungelesen lässt sie steigen. Wie soll die Regel lauten? (Aussage „BR-0086 sagt: „Die Zahl sinkt beim Öffnen und beim Löschen einer ungelesenen Nac“)
  **Antwort:** BR-0086 wird ergänzt: Die Zahl sinkt beim Öffnen und beim Löschen einer ungelesenen Nachricht und steigt beim Markieren einer gelesenen Nachricht als ungelesen um eins.
  _→ eingearbeitet in UC-020, BR-0086, BR-0087 · 2fd4f9b_
- Soll die Meldung im Postfach aufklappbar sein, oder bleibt sie als Meldungszeile über der Liste stehen?
  **Antwort:** Sie bleibt als Meldungszeile über der Liste stehen; der Baustein klappe bleibt ohne Komponente, wie eingetragen.
  _→ noch nicht in der Spezifikation_
