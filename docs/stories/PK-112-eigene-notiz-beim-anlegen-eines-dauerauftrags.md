# PK-112: Eigene Notiz beim Anlegen eines Dauerauftrags

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich beim Anlegen eines Dauerauftrags eine eigene Notiz mit höchstens 140 Zeichen hinterlegen, die nur ich sehe und die in der Übersicht meiner Daueraufträge erscheint, damit ich mir merke, wofür der Dauerauftrag gedacht ist.

## Nicht im Scope

Notiz nachträglich ändern oder löschen (das Ändern über PUT /api/dauerauftraege/{dauerauftragId} nimmt keine Notiz an); Suche oder Filter der Daueraufträge nach Notiz; Notiz in Umsätzen, Kontoauszug oder Export (die Umsatznotiz ist ein eigenes Thema); Notiz bei Überweisung, Terminüberweisung oder Empfängervorlage; Benachrichtigung im Postfach.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Daueraufträge der angemeldeten Kundin | Geändert | Beschreibung geändert |
| Dauerauftrag anlegen | Geändert | Beschreibung geändert, Anfrage geändert, Antwort 400 geändert |
| Dauerauftrag ändern | Geändert | Beschreibung geändert, Antwort 200 geändert |
| Dauerauftrag | Geändert | Eigenschaft notiz neu, Beschreibung geändert, Attribut notiz neu, Einschränkungen geändert |
| NeuerDauerauftragMitNotiz | Neu | Schema neu |
| Daueraufträge | Geändert | Feld Notiz neu, Feld Notiz (optional) neu, Skizze geändert |
| UC-016 Daueraufträge vom Girokonto verwalten | Geändert | Schritt 2 geändert, Schritt 3 geändert, Schritt 4 geändert, und 6 weitere |
| BR-0110 Sichtbarkeit und Erhalt der Notiz eines Dauerauftrags | Neu | Neu in UC-016 |

## Akzeptanztests

- `acceptance/specs/dauerauftraege.spec`: Beim Ändern eines Dauerauftrags bleibt die Notiz erhalten
- `acceptance/specs/dauerauftraege.spec`: Ein Dauerauftrag mit einer Notiz über 140 Zeichen wird mit 400 abgelehnt
- `acceptance/specs/dauerauftraege.spec`: Ein Dauerauftrag mit Notiz wird angelegt und die Notiz in der Übersicht gezeigt
- `acceptance/specs/dauerauftraege.spec`: Eine beim Ändern mitgeschickte Notiz wird ignoriert
- `acceptance/specs/dauerauftraege.spec`: Eine Notiz nur aus Leerzeichen gilt als nicht angegeben
- `acceptance/specs/dauerauftraege.spec`: Eine Notiz nur aus Leerzeichen über 140 Zeichen wird mit 400 abgelehnt
- `acceptance/specs/dauerauftraege.spec`: Randleerzeichen der Notiz werden entfernt

## Aufgaben für die Umsetzung

- [ ] Daueraufträge der angemeldeten Kundin: Beschreibung geändert
- [ ] Dauerauftrag anlegen: Beschreibung geändert
- [ ] Dauerauftrag anlegen: Anfrage geändert
- [ ] Dauerauftrag anlegen: Antwort 400 geändert
- [ ] Dauerauftrag ändern: Beschreibung geändert
- [ ] Dauerauftrag ändern: Antwort 200 geändert
- [ ] Dauerauftrag: Eigenschaft notiz neu
- [ ] NeuerDauerauftragMitNotiz: Schema neu
- [ ] Dauerauftrag: Beschreibung geändert
- [ ] Dauerauftrag: Attribut notiz neu
- [ ] Dauerauftrag: Einschränkungen geändert
- [ ] Daueraufträge: Feld Notiz neu
- [ ] Daueraufträge: Feld Notiz (optional) neu
- [ ] Daueraufträge: Skizze geändert
- [ ] UC-016: Schritt 2 geändert
- [ ] UC-016: Schritt 3 geändert
- [ ] UC-016: Schritt 4 geändert
- [ ] UC-016: Schritt 5 geändert
- [ ] UC-016: A1 geändert
- [ ] UC-016: A6 geändert
- [ ] UC-016: A12 neu: Notiz zu lang
- [ ] UC-016: BR-0110 neu: Sichtbarkeit und Erhalt der Notiz eines Dauerauftrags
- [ ] UC-016: WP-3 neu
- [ ] BR-0110: Neu in UC-016
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-112 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-112 grün

## Offene Fragen

- [ ] Wird eine Notiz mit genau 140 Zeichen angenommen?

## Entscheidungen

- Welche Meldung sieht die Kundin, wenn die Notiz eines neuen Dauerauftrags länger als 140 Zeichen ist?
  **Antwort:** Eine eigene neue Meldung „Die Notiz darf höchstens 140 Zeichen lang sein.“ mit Status 400 und eigener Alternative im Use Case.
  _→ eingearbeitet in UC-016, BR-0110, Dauerauftrag, GET /api/dauerauftraege, POST /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag, Schema NeuerDauerauftragMitNotiz, dauerauftraege · 41a05d1_
- Wie wird eine Notiz behandelt, die nur aus Leerzeichen besteht?
  **Antwort:** Sie gilt als nicht angegeben: nichts wird gespeichert, kein Fehler, das Feld bleibt in der Übersicht leer (wie BR-0018).
  _→ eingearbeitet in UC-016, BR-0110, Dauerauftrag, GET /api/dauerauftraege, POST /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag, Schema NeuerDauerauftragMitNotiz, dauerauftraege · 41a05d1_
- Wie wird eine Notiz behandelt, die nur aus Leerzeichen besteht und länger als 140 Zeichen ist (zum Beispiel 141 Leerzeichen)?
  **Antwort:** Die Länge zählt zuerst: 400 mit „Die Notiz darf höchstens 140 Zeichen lang sein.“
  _→ eingearbeitet in UC-016, BR-0110, Dauerauftrag, POST /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag · b8c70d5_
- Wie verhält sich PUT /api/dauerauftraege/{dauerauftragId}, wenn der Aufruf trotzdem ein Feld notiz im Body mitschickt?
  **Antwort:** Der Dienst ignoriert das Feld, antwortet normal (200 oder die üblichen Fehler) und lässt die gespeicherte Notiz unverändert
  _→ eingearbeitet in UC-016, BR-0110, Dauerauftrag, POST /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag · b8c70d5_
- Wird eine Notiz mit Leerzeichen am Rand (z. B. „ Ratenkauf Sofa “) so gespeichert und angezeigt, wie eingegeben, oder werden die Randleerzeichen entfernt? Die Länge von höchstens 140 Zeichen zählt laut Datenmodell auf dem eingegebenen Text. (POST /api/dauerauftraege, notiz)
  **Antwort:** Nach der Längenprüfung auf dem eingegebenen Text werden die Randleerzeichen entfernt, gespeichert und angezeigt wird „Ratenkauf Sofa“; nur Leerzeichen ergibt keine Notiz.
  _→ eingearbeitet in UC-016, BR-0110, Dauerauftrag, POST /api/dauerauftraege, PUT /api/dauerauftraege/{dauerauftragId}, Schema Dauerauftrag · b8c70d5_
- Wie soll der Befund „Szenario „Notiz nur aus Leerzeichen“ prüft den Fall nicht“ gelöst werden?
  **Antwort:** Prüfe zusätzlich über die Schnittstelle, dass keine Notiz gespeichert wurde.
  _→ eingearbeitet in UC-016 · 1b85a49_
- Soll die Prüfung der Notiz über GET /api/dauerauftraege auf genaue Textgleichheit gehen?
  **Antwort:** Ja, genaue Gleichheit mit „Ratenkauf Sofa“ (ohne Randleerzeichen)
  _→ eingearbeitet · fdc7939_
