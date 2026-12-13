# PK-119: UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich eine Überweisung mit einem Ausführungsdatum in der Zukunft vormerken lassen und am gewählten Tag ohne mein Zutun ausgeführt sehen, damit die Zahlung erst an diesem Tag erfolgt.

## Nicht im Scope

Vorgemerkte Überweisung ändern: Die Idee nennt nur das Wählen des Ausführungsdatums; ein Ändern des Datums oder Betrags eines vorgemerkten Auftrags wird nicht verlangt.
Vorgemerkte Überweisung löschen: Ein Storno vor Ausführung ist nicht Teil der Idee; Löschen ist bereits UC-017 zugeordnet und wird hier nicht gestaltet.
Benachrichtigung bei Ausführung: Eine Nachricht im Postfach oder Push bei Ausführung wird nicht verlangt.
Wiederkehrende Terminüberweisung: Wiederholung ist Sache der Daueraufträge (UC-016), nicht dieser Story.
Ausführungsdatum in der Vergangenheit nachbuchen: Die Idee fordert ausdrücklich ein Datum in der Zukunft.
Kalender-/Bankarbeitstagslogik für Ausführungstage: Ob Wochenenden oder Feiertage verschoben werden, sagt die Idee nicht; gilt als offen und nicht im Scope.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Fällige Terminüberweisungen ausführen (nur Testbetrieb) | Neu | Endpunkt neu |
| Laufauftrag | Neu | Schema neu |
| Überweisung | Geändert | Attribut erfasstAm geändert, Attribut ausfuehrungstag geändert, Einschränkungen neu |
| Genau einmalige Ausführung einer Überweisung oder Umbuchung | Geändert | Anforderung geändert, Maß geändert, Gilt für geändert |
| UC-002 Überweisung vom Girokonto | Geändert | Ziel geändert, Schritt 2 geändert, Schritt 4 geändert, und 14 weitere |
| BR-0004 Betragsgrenze des Girokontos | Geändert | Text geändert |
| BR-0005 Genau einmalige Ausführung | Geändert | Text geändert |
| BR-0114 Ausführung vorgemerkter Terminüberweisungen | Neu | Neu in UC-002 |
| UC-015 Tageslimit für Überweisungen festlegen | Geändert | BR-0070 geändert |
| BR-0070 Tageslimit der Kundin | Geändert | Text geändert |
| UC-017 Vorgemerkte Überweisungen verwalten | Geändert | Notizen geändert |
| Vision | Geändert | Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/terminueberweisung.spec`: Der Lauf führt eine fällige Terminüberweisung am Ausführungstag genau einmal aus
- `acceptance/specs/terminueberweisung.spec`: Ohne angemeldete Kundin führt der Lauf die fällige Terminüberweisung aus
- `acceptance/specs/terminueberweisung.spec`: Reicht das Tageslimit am Ausführungstag nicht, führt der Lauf die Terminüberweisung am folgenden Tag aus
- `acceptance/specs/terminueberweisung.spec`: Reicht der verfügbare Betrag am Ausführungstag nicht, bleibt die Terminüberweisung vorgemerkt
- `acceptance/specs/terminueberweisung.spec`: Vor dem Ausführungstag führt der Lauf die Terminüberweisung nicht aus

## Aufgaben für die Umsetzung

- [ ] Fällige Terminüberweisungen ausführen (nur Testbetrieb): Endpunkt neu
- [ ] Laufauftrag: Schema neu
- [ ] Überweisung: Attribut erfasstAm geändert
- [ ] Überweisung: Attribut ausfuehrungstag geändert
- [ ] Überweisung: Einschränkungen neu
- [ ] Genau einmalige Ausführung einer Überweisung oder Umbuchung: Anforderung geändert
- [ ] Genau einmalige Ausführung einer Überweisung oder Umbuchung: Maß geändert
- [ ] Genau einmalige Ausführung einer Überweisung oder Umbuchung: Gilt für geändert
- [ ] UC-002: Ziel geändert
- [ ] UC-002: Schritt 2 geändert
- [ ] UC-002: Schritt 4 geändert
- [ ] UC-002: Schritt 5 geändert
- [ ] UC-002: Schritt 7 geändert
- [ ] UC-002: Schritt 8 geändert
- [ ] UC-002: Schritt 9 neu
- [ ] UC-002: Schritt 10 geändert
- [ ] UC-002: Schritt 11 neu
- [ ] UC-002: Schritt 12 geändert
- [ ] UC-002: A2 geändert
- [ ] UC-002: A13 neu: Ausführung am Ausführungsdatum
- [ ] UC-002: Erfolg 4 geändert
- [ ] UC-002: Erfolg 5 neu
- [ ] UC-002: BR-0004 geändert
- [ ] UC-002: BR-0005 geändert
- [ ] UC-002: BR-0114 neu: Ausführung vorgemerkter Terminüberweisungen
- [ ] BR-0004: Text geändert
- [ ] BR-0005: Text geändert
- [ ] BR-0114: Neu in UC-002
- [ ] UC-015: BR-0070 geändert
- [ ] BR-0070: Text geändert
- [ ] UC-017: Notizen geändert
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-119 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-119 grün

## Entscheidungen

- Wann und wodurch wird ein vorgemerkter Auftrag an seinem Ausführungstag ausgeführt?
  **Antwort:** Der Dienst führt fällige Aufträge an ihrem Ausführungstag in einem eigenen Lauf aus, auch wenn keine Kundin angemeldet ist; im Testbetrieb stößt ein Testaufruf diesen Lauf an.
  _→ eingearbeitet in UC-002, BR-0004, BR-0005, BR-0114, UC-017, vision, Überweisung, POST /api/test/terminueberweisungen/ausfuehren, Schema Laufauftrag, NFR-002, UC-015, BR-0070_
- Was geschieht mit einem vorgemerkten Auftrag, wenn am Ausführungstag der verfügbare Betrag des Girokontos nicht reicht?
  **Antwort:** Der Auftrag bleibt vorgemerkt und der Dienst versucht die Ausführung an den folgenden Kalendertagen erneut, bis sie gelingt oder die Kundin ihn löscht.
  _→ eingearbeitet in UC-002, BR-0004, BR-0005, BR-0114, UC-017, vision, Überweisung, POST /api/test/terminueberweisungen/ausfuehren, Schema Laufauftrag, NFR-002, UC-015, BR-0070_
- Was geschieht mit einem vorgemerkten Auftrag, wenn am Ausführungstag das Tageslimit der Kundin nicht reicht?
  **Antwort:** Der Auftrag bleibt vorgemerkt und wird an einem der folgenden Kalendertage ausgeführt, sobald das Tageslimit reicht.
  _→ eingearbeitet in UC-002, BR-0004, BR-0005, BR-0114, UC-017, vision, Überweisung, POST /api/test/terminueberweisungen/ausfuehren, Schema Laufauftrag, NFR-002, UC-015, BR-0070_
