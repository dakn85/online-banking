# PK-218: Vorgemerkte Terminüberweisung vor der Ausführung ändern

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Kundin möchte ich eine vorgemerkte Terminüberweisung vor ihrer Ausführung ändern können (Betrag, Verwendungszweck und Ausführungsdatum), damit ich sie nicht löschen und neu anlegen muss.

## Nicht im Scope

Änderung von Empfänger-IBAN, Empfängername oder Auftraggeberkonto: Die Idee nennt nur Betrag, Verwendungszweck und Ausführungsdatum. Änderung bereits ausgeführter Aufträge: Die Idee spricht nur von Änderung vor der Ausführung. Benachrichtigung im Postfach über die Änderung: Wird nicht verlangt. TAN-Bestätigung der Änderung: Wird nicht verlangt; unklar, ob die Änderung wie eine Datenänderung bestätigt werden muss. Änderungshistorie des Auftrags: Wird nicht verlangt.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Vorgemerkten Auftrag ändern | Neu | Endpunkt neu |
| Terminueberweisungsaenderung | Neu | Schema neu |
| Architektur | Geändert | Bausteinsicht geändert |
| Vorgemerkte Überweisungen | Geändert | Feld Neuer Betrag in Euro neu, Feld Neuer Verwendungszweck neu, Feld Neuer Ausführungstag neu, und 4 weitere |
| UC-017 Vorgemerkte Überweisungen verwalten | Geändert | Ziel geändert, Notizen geändert, A4 neu: Vorgemerkten Auftrag ändern, und 12 weitere |
| BR-0080 Vorgemerkte Aufträge der angemeldeten Kundin | Geändert | Text geändert |
| BR-0143 Änderbarkeit eines vorgemerkten Auftrags | Neu | Neu in UC-017 |
| Vision | Geändert | Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Betrag, Verwendungszweck und Ausführungstag eines vorgemerkten Auftrags werden geändert
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Bricht die Kundin die Änderung ab, bleibt der Auftrag unverändert
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein Auftrag einer anderen Kundin wird beim Ändern mit 404 abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein Ausführungstag nach 365 Tagen wird bei der Änderung abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein Betrag über dem verfügbaren Betrag wird bei der Änderung abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein Betrag unter 0,10 € wird bei der Änderung abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein leerer Verwendungszweck wird bei der Änderung abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Eine unbekannte Auftrags-Kennung wird beim Ändern mit 404 und Meldung abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ohne Anmeldung wird das Ändern eines vorgemerkten Auftrags mit 401 abgelehnt

## Aufgaben für die Umsetzung

- [ ] Vorgemerkten Auftrag ändern: Endpunkt neu
- [ ] Terminueberweisungsaenderung: Schema neu
- [ ] Architektur: Bausteinsicht geändert
- [ ] Vorgemerkte Überweisungen: Feld Neuer Betrag in Euro neu
- [ ] Vorgemerkte Überweisungen: Feld Neuer Verwendungszweck neu
- [ ] Vorgemerkte Überweisungen: Feld Neuer Ausführungstag neu
- [ ] Vorgemerkte Überweisungen: Aktion Ändern neu
- [ ] Vorgemerkte Überweisungen: Aktion Änderung speichern neu
- [ ] Vorgemerkte Überweisungen: Aktion Abbrechen neu
- [ ] Vorgemerkte Überweisungen: Skizze geändert
- [ ] UC-017: Ziel geändert
- [ ] UC-017: Notizen geändert
- [ ] UC-017: A4 neu: Vorgemerkten Auftrag ändern
- [ ] UC-017: A5 neu: Feldregel bei der Änderung verletzt
- [ ] UC-017: A6 neu: Betrag liegt unter dem Mindestbetrag
- [ ] UC-017: A7 neu: Betrag übersteigt den verfügbaren Betrag
- [ ] UC-017: A8 neu: Ausführungstag außerhalb des erlaubten Bereichs
- [ ] UC-017: A9 neu: Änderung abbrechen
- [ ] UC-017: A10 neu: Auftrag nicht mehr vorhanden
- [ ] UC-017: Zustandsdiagramm neu
- [ ] UC-017: Erfolg 1 geändert
- [ ] UC-017: Fehlschlag 1 geändert
- [ ] UC-017: BR-0080 geändert
- [ ] UC-017: BR-0143 neu: Änderbarkeit eines vorgemerkten Auftrags
- [ ] UC-017: WP-2 neu
- [ ] BR-0080: Text geändert
- [ ] BR-0143: Neu in UC-017
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-218 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-218 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Terminüberweisung ändern: Die Kundin ändert Betrag, Verwendungszweck und Ausführungsdatum einer vorgemerkten Terminüberweisung; die geänderten Werte ersetzen die gespeicherten, der Auftrag bleibt erhalten und wird nicht gelöscht und neu angelegt. Gehört dazu: Änderung in der Maske Vorgemerkte Überweisungen: In der Liste der vorgemerkten Überweisungen erreicht die Kundin je Auftrag die Änderung, sieht die bisherigen Werte vorbelegt, speichert und sieht den geänderten Auftrag in der Liste. Gehört dazu: Prüfung und Meldungen bei der Änderung: Betrag und Ausführungsdatum werden wie beim Vormerken geprüft; bei ungültigen Eingaben oder einem nicht mehr änderbaren Auftrag sieht die Kundin eine Fehlermeldung, nach dem Speichern eine Bestätigung. Gehört nicht dazu: Änderung von Empfänger-IBAN, Empfängername oder Auftraggeberkonto: Die Idee nennt nur Betrag, Verwendungszweck und Ausführungsdatum. Gehört nicht dazu: Änderung bereits ausgeführter Aufträge: Die Idee spricht nur von Änderung vor der Ausführung. Gehört nicht dazu: Benachrichtigung im Postfach über die Änderung: Wird nicht verlangt. Gehört nicht dazu: TAN-Bestätigung der Änderung: Wird nicht verlangt; unklar, ob die Änderung wie eine Datenänderung bestätigt werden muss. Gehört nicht dazu: Änderungshistorie des Auftrags: Wird nicht verlangt. Ändert: Use Case UC-017: Vorgemerkte Überweisungen verwalten bekommt die Änderung als weiteren Fall neben Anzeigen und Löschen. Ändert: Maske vorgemerkte-ueberweisungen: Die Maske braucht den Zugang zur Änderung je Auftrag und die Eingabe der geänderten Werte. Ändert: Geschäftsregel BR-0080: Aufträge der angemeldeten Kundin: Änderung nur an eigenen vorgemerkten Aufträgen. Legt neu an: Endpunkt „PUT /api/terminueberweisungen/{auftragsId} Vorgemerkten Auftrag ändern“: Operation zum Speichern der geänderten Werte eines vorgemerkten Auftrags. Legt neu an: Geschäftsregel „Änderbarkeit eines vorgemerkten Auftrags“: Nur ein noch nicht ausgeführter Auftrag der Kundin ist änderbar; Betrag und Ausführungsdatum werden geprüft. Offen, ob es sich mit ändert: Vision Z-11 (Online-Banking), erfüllt von Use Case UC-017: Ob das Ziel „Vorgemerkte Überweisungen im Blick“ um das Ändern erweitert wird, hängt davon ab, ob die Änderung zum Ziel gehört, und das entscheidet nur der Ver… Offen, ob es sich mit ändert: Entität Überweisung (Online-Banking), genutzt von Maske vorgemerkte-ueberweisungen: Ob die Entität Überweisung Änderungsangaben wie Änderungszeitpunkt oder neue Regeln für Betrag, Verwendungszweck und Ausführungsdatum bekommt, lassen Idee und …
  **Antwort:** Grenze wie aufgeführt
  _→ eingearbeitet in UC-017, BR-0080, BR-0143, PUT /api/terminueberweisungen/{auftragsId}, Schema Terminueberweisungsaenderung, vorgemerkte-ueberweisungen, vision, architektur_
- Wie wird das Ausführungsdatum geprüft, wenn die Kundin es nicht ändert, es aber heute oder in der Vergangenheit liegt (der Auftrag steht weiter als vorgemerkt in der Liste)?
  **Antwort:** Das Datum wird nur geprüft, wenn es vom gespeicherten Wert abweicht (frühestens morgen, höchstens 365 Tage nach heute); bleibt es gleich, lassen sich Betrag und Verwendungszweck trotzdem ändern.
  _→ noch nicht in der Spezifikation_
- Folgende Punkte zur Änderung sind nicht ausdrücklich entschieden; bestätigen Sie sie oder nennen Sie Abweichungen. 1. Betrag bei der Änderung: mindestens 0,10 €, höchstens der aktuelle verfügbare Betrag des Girokontos (BR-0004); das Tageslimit wird nicht geprüft: Wie beim Vormerken: Betrag unter 0,10 € ergibt 400, Betrag über dem verfügbaren Betrag 422 mit „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“; Tageslimit (BR-0070) wird nicht geprüft; mehr als zwei Nachkommastellen werden mit 400 abgelehnt statt gerundet. (Grundlage: Endpunkt POST /api/terminueberweisungen, BR-0004, BR-0070 (PK-53)) 2. Verwendungszweck bei der Änderung: Bleibt Pflicht mit 1 bis 140 Zeichen; ein leerer oder zu langer Verwendungszweck ergibt 400 und die Änderung wird nicht gespeichert. (Grundlage: Endpunkt POST /api/terminueberweisungen (Schema Terminueberweisungsauftrag)) 3. Reihenfolge der Prüfungen und Meldungen bei der Änderung: Zuerst Pflicht und Format (400), dann Betragsgrenze und Ausführungstag (422); bei einer Abweichung bleibt der Auftrag unverändert, die Eingaben bleiben im Formular stehen und die Meldung steht im Formular. (Grundlage: UC-016 A6, Prüfreihenfolge WP-2) 4. Nicht änderbarer Auftrag (unbekannt, fremd, bereits gelöscht oder ausgeführt) und fehlende Sitzung: Der Dienst antwortet mit 404 beziehungsweise ohne Sitzung mit 401; die Maske zeigt „Der vorgemerkte Auftrag existiert nicht mehr.“ mit neu geladener Liste, die Eingaben entfallen. (Grundlage: BR-0080 (404/401), UC-016 A10) 5. Zugang zur Änderung in der Maske: Je Auftrag ein Knopf „Ändern“ in der Liste öffnet ein Formular mit den Feldern Betrag in Euro, Verwendungszweck und Ausführungstag, vorbelegt mit den gespeicherten Werten; „Änderung speichern“ und „Abbrechen“; Empfänger und IBAN werden nur angezeigt, nicht bearbeitet. (Grundlage: Maske vorgemerkte-ueberweisungen, UC-016 A6) 6. Sicherheitsabfrage und Bestätigung nach dem Speichern: Keine Sicherheitsabfrage vor dem Speichern; nach dem Speichern zeigt die Maske die Liste mit der Meldung „Vorgemerkter Auftrag geändert.“. (Grundlage: UC-016 A6 („Dauerauftrag geändert.“), UC-017 Schritt 6) 7. Auftrag nach der Änderung: Auftrags-Kennung, Empfänger, IBAN, Auftraggeberkonto, Status vorgemerkt und Zeitpunkt des Vormerkens bleiben unverändert; die Liste bleibt nach Ausführungstag aufsteigend sortiert, bei gleichem Tag zählt weiter der ursprüngliche Zeitpunkt des Vormerkens. (Grundlage: BR-0080, GET /api/terminueberweisungen, BR-0005) 8. Änderung ohne geänderten Wert: Wird ohne Abweichung von den gespeicherten Werten gespeichert, gilt es als erfolgreiche Änderung mit der Meldung „Vorgemerkter Auftrag geändert.“. (Grundlage: UC-016 A6) 9. Geänderte Elemente über die genannten hinaus: Vision Z-11, Entität Überweisung und Maske Überweisung bleiben unverändert; BR-0079 wird für die Änderung nur gelesen, UC-017 bekommt Änderung als weiteren Fall. (Grundlage: Plan, Elemente mit Verdikt bleibt)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-017, BR-0080, BR-0143, PUT /api/terminueberweisungen/{auftragsId}, Schema Terminueberweisungsaenderung, vorgemerkte-ueberweisungen, vision, architektur_
