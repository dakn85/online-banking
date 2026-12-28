# PK-216: Geplante Terminüberweisung vor der Ausführung löschen

**Art:** Änderung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich eine geplante Terminüberweisung vor ihrer Ausführung löschen, damit kein Geld abgeht, wenn sich der Anlass erledigt hat.

## Nicht im Scope

Terminüberweisung ändern: Die Idee nennt nur das Löschen; eine Änderung von Betrag, Empfänger oder Ausführungstag ist nicht gefordert.
Benachrichtigung bei Ausführung oder Löschung: Die Idee verlangt keine Nachricht im Postfach oder per E-Mail.
Löschung durch die Bank oder im Backoffice: Die Idee beschreibt nur die Privatkundin im Online-Banking.
Historie gelöschter Terminüberweisungen: Die Idee verlangt keine Aufbewahrung oder Anzeige gelöschter Aufträge.
Löschen nach dem Ausführungstag: Die Idee betrifft nur die Löschung vor der Ausführung; ausgeführte Überweisungen bleiben unberührt.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Vorgemerkte Aufträge der angemeldeten Kundin | Geändert | Beschreibung geändert, Antwort 200 geändert |
| Terminüberweisung vormerken | Geändert | Beschreibung geändert, Antwort 200 geändert |
| Vorgemerkten Auftrag löschen | Geändert | Beschreibung geändert, Antwort 404 geändert |
| Überweisung | Geändert | Beschreibung geändert, Attribut status geändert, Attribut geloescht_am neu |
| Vorgemerkte Überweisungen | Geändert | Skizze neu |
| UC-017 Vorgemerkte Überweisungen verwalten | Geändert | Notizen geändert, Schritt 6 geändert, A4 neu: Vorgemerkter Auftrag nicht mehr vorhanden, und 2 weitere |
| BR-0080 Vorgemerkte Aufträge der angemeldeten Kundin | Geändert | Text geändert |

## Akzeptanztests

- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein bereits gelöschter Auftrag wird beim Löschen mit 404 und dem Hinweis abgelehnt
- `acceptance/specs/vorgemerkte-ueberweisungen.spec`: Ein in einem zweiten Fenster gelöschter Auftrag wird in der Maske mit dem Hinweis abgelehnt

## Aufgaben für die Umsetzung

- [ ] Vorgemerkte Aufträge der angemeldeten Kundin: Beschreibung geändert
- [ ] Vorgemerkte Aufträge der angemeldeten Kundin: Antwort 200 geändert
- [ ] Terminüberweisung vormerken: Beschreibung geändert
- [ ] Terminüberweisung vormerken: Antwort 200 geändert
- [ ] Vorgemerkten Auftrag löschen: Beschreibung geändert
- [ ] Vorgemerkten Auftrag löschen: Antwort 404 geändert
- [ ] Überweisung: Beschreibung geändert
- [ ] Überweisung: Attribut status geändert
- [ ] Überweisung: Attribut geloescht_am neu
- [ ] Vorgemerkte Überweisungen: Skizze neu
- [ ] UC-017: Notizen geändert
- [ ] UC-017: Schritt 6 geändert
- [ ] UC-017: A4 neu: Vorgemerkter Auftrag nicht mehr vorhanden
- [ ] UC-017: Zustandsdiagramm geändert
- [ ] UC-017: BR-0080 geändert
- [ ] BR-0080: Text geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-216 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-216 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Terminüberweisung löschen: Die Privatkundin wählt in der Liste der vorgemerkten Überweisungen eine geplante Terminüberweisung aus und löscht sie vor ihrem Ausführungstag; der Auftrag wird entfernt und wird nicht mehr ausgeführt. Gehört dazu: Bestätigung vor dem Löschen: Vor dem Löschen bestätigt die Privatkundin die Aktion; erst danach wird die Terminüberweisung entfernt. Gehört dazu: Rückmeldung nach dem Löschen: Die Privatkundin sieht eine Bestätigungsmeldung, dass die Terminüberweisung gelöscht wurde, und die Liste der vorgemerkten Überweisungen zeigt den Auftrag nicht mehr. Gehört nicht dazu: Terminüberweisung ändern: Die Idee nennt nur das Löschen; eine Änderung von Betrag, Empfänger oder Ausführungstag ist nicht gefordert. Gehört nicht dazu: Benachrichtigung bei Ausführung oder Löschung: Die Idee verlangt keine Nachricht im Postfach oder per E-Mail. Gehört nicht dazu: Löschung durch die Bank oder im Backoffice: Die Idee beschreibt nur die Privatkundin im Online-Banking. Gehört nicht dazu: Historie gelöschter Terminüberweisungen: Die Idee verlangt keine Aufbewahrung oder Anzeige gelöschter Aufträge. Gehört nicht dazu: Löschen nach dem Ausführungstag: Die Idee betrifft nur die Löschung vor der Ausführung; ausgeführte Überweisungen bleiben unberührt. Ändert: Use Case UC-017: Der Use Case „Vorgemerkte Überweisungen verwalten“ bekommt den Fall, eine geplante Terminüberweisung vor der Ausführung zu löschen. Ändert: Maske vorgemerkte-ueberweisungen: Die Maske „Vorgemerkte Überweisungen“ bekommt die Aktion zum Löschen einer geplanten Terminüberweisung. Ändert: Entität Überweisung: Die Terminüberweisung ist eine vorgemerkte Überweisung; die Entität muss das Löschen vor der Ausführung abbilden. Ändert: Geschäftsregel BR-0080: Vorgemerkte Aufträge der angemeldeten Kundin: nur eigene Terminüberweisungen dürfen gelöscht werden. Ändert: Qualitätsanforderung NFR-001: Hängt an Use Case UC-017: NFR-001 listet die geschützten Masken und Endpunkte auf; der neue Endpunkt DELETE /api/terminueberweisungen/{terminueberweisungId} fe… Ändert: Endpunkt DELETE /api/terminueberweisungen/{auftragsId}: Hängt an Use Case UC-017: Der DELETE-Endpunkt nutzt den Pfadparameter auftragsId, während der geplante neue Endpunkt terminueberweisungId vorsieht; die Kennung… Legt neu an: Endpunkt „DELETE /api/terminueberweisungen/{terminueberweisungId}“: Die Maske braucht einen Endpunkt, um eine geplante Terminüberweisung der angemeldeten Kundin zu löschen. Legt neu an: Geschäftsregel „Löschen einer Terminüberweisung nur vor dem Ausführungstag“: Nur eine noch nicht ausgeführte Terminüberweisung der angemeldeten Kundin darf gelöscht werden; danach ist sie nicht mehr vorgemerkt und wird nicht ausgeführt.
  **Antwort:** Grenze wie aufgeführt
  _→ ohne Änderung: Bleibt unverändert: Die Maske vorgemerkte-ueberweisungen hat die Aktion „Löschen“ an der Zeile, die Rückfrage mit „Ja“ und „Nein“, den Aufruf DELETE /api/terminueberweisungen/{auftragsId} und die Meldung „Vorgemerkter Auftrag gelöscht.“ bereits; das Löschen braucht dort kein neues Feld und keine neue Aktion._
- Darf die Kundin eine Terminüberweisung noch löschen, deren Ausführungstag erreicht oder verstrichen ist, die aber weiter als vorgemerkt in der Liste steht?
  **Antwort:** Ja, ein vorgemerkter Auftrag bleibt löschbar; der Ausführungstag begrenzt das Löschen nicht, solange keine Ausführung stattfindet (die folgt mit PK-119).
  _→ eingearbeitet in UC-017, BR-0080, Überweisung, POST /api/terminueberweisungen, DELETE /api/terminueberweisungen/{auftragsId}, vorgemerkte-ueberweisungen · 4c64f0c_
- Bestätigen Sie bitte diese Punkte zum Löschen der Terminüberweisung; Abweichendes schreiben Sie in eigenen Worten. 1. Der Lösch-Endpunkt ist der bestehende DELETE /api/terminueberweisungen/{auftragsId}; es entsteht kein zweiter Endpunkt mit dem Pfadparameter terminueberweisungId.: Es bleibt beim bestehenden Endpunkt mit dem Pfadparameter auftragsId; NFR-001 und die OpenAPI führen ihn bereits, die Aufzählung bleibt unverändert. (Grundlage: Endpunkt DELETE /api/terminueberweisungen/{auftragsId} (Bestand aus PK-53)) 2. Wie die Entität Überweisung das Löschen abbildet: gelöschter Auftrag bleibt gespeichert, verschwindet aus der Liste und gilt als nicht mehr vorgemerkt.: Die Entität trägt den Löschzeitpunkt geloescht_am; der Status bleibt vorgemerkt, und die Liste zeigt nur Aufträge ohne geloescht_am. (Grundlage: Entität Überweisung und BR-0080 (Bestand aus PK-53)) 3. Was die Kundin sieht, wenn der Dienst das Löschen mit 404 ablehnt, etwa weil der Auftrag in einem anderen Fenster schon gelöscht ist oder einer anderen Kundin gehört.: Der Dienst antwortet mit 404 und dem Text „Der vorgemerkte Auftrag existiert nicht mehr.“ im Feld fehler; die Maske zeigt ihn mit der neu geladenen Liste. (Grundlage: Endpunkt DELETE /api/dauerauftraege/{dauerauftragId} und UC-016 A10) 4. Rückfrage vor dem Löschen und Rückmeldung danach.: Die Rückfrage lautet „Vorgemerkten Auftrag löschen?“ mit „Ja“ und „Nein“; danach zeigt die Maske die neu geladene Liste mit „Vorgemerkter Auftrag gelöscht.“ (Grundlage: Maske vorgemerkte-ueberweisungen und UC-016 A7, A9)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-017, BR-0080, Überweisung, POST /api/terminueberweisungen, DELETE /api/terminueberweisungen/{auftragsId}, vorgemerkte-ueberweisungen · 4c64f0c_
