# PK-113: Dauerauftrag pausieren und danach im Turnus fortsetzen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich einen Dauerauftrag für einen Zeitraum pausieren, damit in dieser Zeit nichts ausgeführt wird und er danach ohne Neueinrichtung im gewohnten Turnus weiterläuft.

## Nicht im Scope

- Pause vorzeitig beenden: Die Idee nennt nur Pausieren für einen Zeitraum, kein vorzeitiges Aufheben der Pause.
- Dauerauftrag löschen oder ändern: Besteht bereits in UC-016 und wird von dieser Story nicht angefasst.
- Hintergrundprozess, der fällige Ausführungen im Pausenzeitraum überspringt: Die Idee fordert nur, dass in der Pause nichts ausgeführt wird; ob ein Scheduler oder die Ausführungslogik das prüft, ist Umsetzungsdetail.
- Benachrichtigung oder Postfachnachricht zur Pause: Die Idee verlangt keine Bestätigung im Postfach oder Push.
- Übersicht/Report pausierter Daueraufträge: Keine Auswertung gefordert.
- Pause auch für Terminüberweisungen: Die Idee betrifft nur Daueraufträge.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Daueraufträge der angemeldeten Kundin | Geändert | Beschreibung geändert |
| Dauerauftrag ändern und pausieren | Geändert | Zusammenfassung geändert, Beschreibung geändert, Anfrage geändert, und 3 weitere |
| Dauerauftrag | Geändert | Eigenschaft pausenstatus neu, Eigenschaft pauseBis neu, Eigenschaft pauseVon neu, Beschreibung geändert, Attribut pauseVon neu, Attribut pauseBis neu, und 1 weitere |
| DauerauftragAenderung | Neu | Schema neu |
| Daueraufträge | Geändert | Feld Name des Empfängers geändert, Feld Verwendungszweck geändert, Feld Neuer Empfängername geändert, und 8 weitere |
| UC-016 Daueraufträge vom Girokonto verwalten | Geändert | Ziel geändert, Notizen geändert, Schritt 2 geändert, und 7 weitere |
| BR-0111 Pausenzeitraum eines Dauerauftrags | Neu | Neu in UC-016 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/dauerauftraege.spec`: Die Pause lässt die übrigen Angaben des Dauerauftrags unverändert
- `acceptance/specs/dauerauftraege.spec`: Ein Dauerauftrag ist vor dem Pausenbeginn aktiv
- `acceptance/specs/dauerauftraege.spec`: Ein Dauerauftrag wird für einen Zeitraum pausiert
- `acceptance/specs/dauerauftraege.spec`: Ein Pausenbeginn in der Vergangenheit wird abgelehnt
- `acceptance/specs/dauerauftraege.spec`: Ein Pausenende vor dem Beginn wird abgelehnt
- `acceptance/specs/dauerauftraege.spec`: Eine Änderung des Dauerauftrags lässt die Pause bestehen
- `acceptance/specs/dauerauftraege.spec`: Eine neue Pause ersetzt den bestehenden Pausenzeitraum
- `acceptance/specs/dauerauftraege.spec`: Eine Pause ohne Pausenende wird abgelehnt

## Aufgaben für die Umsetzung

- [ ] Daueraufträge der angemeldeten Kundin: Beschreibung geändert
- [ ] Dauerauftrag ändern und pausieren: Zusammenfassung geändert
- [ ] Dauerauftrag ändern und pausieren: Beschreibung geändert
- [ ] Dauerauftrag ändern und pausieren: Anfrage geändert
- [ ] Dauerauftrag ändern und pausieren: Antwort 200 geändert
- [ ] Dauerauftrag ändern und pausieren: Antwort 400 geändert
- [ ] Dauerauftrag ändern und pausieren: Antwort 422 geändert
- [ ] Dauerauftrag: Eigenschaft pausenstatus neu
- [ ] Dauerauftrag: Eigenschaft pauseBis neu
- [ ] Dauerauftrag: Eigenschaft pauseVon neu
- [ ] DauerauftragAenderung: Schema neu
- [ ] Dauerauftrag: Beschreibung geändert
- [ ] Dauerauftrag: Attribut pauseVon neu
- [ ] Dauerauftrag: Attribut pauseBis neu
- [ ] Dauerauftrag: Attribut pausenstatus neu
- [ ] Daueraufträge: Feld Name des Empfängers geändert
- [ ] Daueraufträge: Feld Verwendungszweck geändert
- [ ] Daueraufträge: Feld Neuer Empfängername geändert
- [ ] Daueraufträge: Feld Neuer Verwendungszweck geändert
- [ ] Daueraufträge: Feld Pause neu
- [ ] Daueraufträge: Feld Pause von neu
- [ ] Daueraufträge: Feld Pause bis neu
- [ ] Daueraufträge: Feld Dauerauftrag zum Pausieren neu
- [ ] Daueraufträge: Aktion Pausieren neu
- [ ] Daueraufträge: Aktion Pause speichern neu
- [ ] Daueraufträge: Skizze geändert
- [ ] UC-016: Ziel geändert
- [ ] UC-016: Notizen geändert
- [ ] UC-016: Schritt 2 geändert
- [ ] UC-016: A8 geändert
- [ ] UC-016: A10 geändert
- [ ] UC-016: A12 neu: Dauerauftrag pausieren
- [ ] UC-016: A13 neu: Beginn oder Ende der Pause fehlt
- [ ] UC-016: A14 neu: Pausenbeginn liegt in der Vergangenheit
- [ ] UC-016: A15 neu: Pausenende liegt vor dem Pausenbeginn
- [ ] UC-016: BR-0111 neu: Pausenzeitraum eines Dauerauftrags
- [ ] BR-0111: Neu in UC-016
- [ ] Vision: Z-12 geändert
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-113 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-113 grün

## Entscheidungen

- Was gilt für eine bestehende Pause, wenn die Kundin die Angaben des Dauerauftrags ändert (Betrag, Empfänger, Turnus, Enddatum)?
  **Antwort:** Die Pause bleibt unverändert bestehen; die Änderung betrifft nur die übrigen Angaben des Dauerauftrags.
  _→ eingearbeitet in UC-016, BR-0111, Dauerauftrag, GET /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag, Schema DauerauftragAenderung, dauerauftraege, vision_
- Wie zeigt die Dauerauftragsliste Status und Pausenzeitraum je Dauerauftrag?
  **Antwort:** Die Spalten bleiben unverändert; am pausierten Dauerauftrag erscheint in der Zeile zusätzlich „pausiert“ mit dem Pausenzeitraum.
  _→ eingearbeitet in UC-016, BR-0111, Dauerauftrag, GET /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag, Schema DauerauftragAenderung, dauerauftraege, vision_
- Darf ein bereits pausierter Dauerauftrag erneut für einen Zeitraum pausiert werden?
  **Antwort:** Ja; ein Dauerauftrag hat höchstens einen Pausenzeitraum, eine neue Eingabe ersetzt den bestehenden.
  _→ eingearbeitet in UC-016, BR-0111, Dauerauftrag, GET /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag, Schema DauerauftragAenderung, dauerauftraege, vision_
- Muss der Pausenzeitraum zum Enddatum des Dauerauftrags passen?
  **Antwort:** Nein; geprüft wird nur, dass von und bis gesetzt sind und bis nicht vor von liegt, dazu der Beginn nicht in der Vergangenheit.
  _→ noch nicht in der Spezifikation_
