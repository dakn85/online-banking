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

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Lesestatus einer Nachricht setzen: gelesen oder ungelesen | Geändert | Zusammenfassung geändert, Beschreibung geändert, Kennung geändert, und 3 weitere |
| NachrichtLesestatus | Neu | Schema neu |
| Nachricht | Geändert | Beschreibung geändert, Attribut gelesen geändert, Einschränkungen geändert |
| Postfach | Geändert | Aktion Als ungelesen markieren neu, Skizze geändert |
| UC-020 Postfach der Bank lesen und verwalten | Geändert | A4 geändert, A5 geändert, A7 neu: Nachricht als ungelesen markieren, und 2 weitere |
| Vision | Geändert | Abschnitt „Abgrenzung“ geändert |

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
- [ ] NachrichtLesestatus: Schema neu
- [ ] Nachricht: Beschreibung geändert
- [ ] Nachricht: Attribut gelesen geändert
- [ ] Nachricht: Einschränkungen geändert
- [ ] Postfach: Aktion Als ungelesen markieren neu
- [ ] Postfach: Skizze geändert
- [ ] UC-020: A4 geändert
- [ ] UC-020: A5 geändert
- [ ] UC-020: A7 neu: Nachricht als ungelesen markieren
- [ ] UC-020: Sequenzdiagramm geändert
- [ ] UC-020: Erfolg 1 geändert
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-100 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-100 grün
