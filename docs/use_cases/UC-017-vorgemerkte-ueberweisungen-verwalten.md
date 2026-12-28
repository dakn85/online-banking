# Use Case: Vorgemerkte Überweisungen verwalten

## Überblick

**Use Case ID:** UC-017  
**Name:** Vorgemerkte Überweisungen verwalten  
**Bereich:** Überweisung  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin sieht ihre vorgemerkten Terminüberweisungen mit Ausführungstag, Empfänger, Betrag und Verwendungszweck, ändert Betrag, Verwendungszweck und Ausführungstag eines vorgemerkten Auftrags oder löscht ihn vor der Ausführung, damit sie ihn nicht löschen und neu anlegen muss beziehungsweise er nicht ausgeführt wird.  
**Ziele:** Z-11  
**Anforderungen:** NFR-001

## Vorbedingungen

- Die Kundin ist angemeldet, es gibt eine gültige Sitzung (NFR-001).

## Standardablauf

1. Die Kundin wählt in der Überweisung „Vorgemerkte Überweisungen“.
2. Das System zeigt die vorgemerkten Aufträge der Kundin (BR-0080, GET /api/terminueberweisungen) mit Ausführungstag, Empfänger, IBAN des Empfängers, Betrag in Euro und Verwendungszweck, nach Ausführungstag aufsteigend, bei gleichem Tag der früher vorgemerkte zuerst.
3. Die Kundin wählt unter „Auftrag löschen“ einen Auftrag und wählt „Löschen“.
4. Das System löscht den Auftrag nicht sofort, sondern fragt mit „Vorgemerkten Auftrag löschen?“ nach.
5. Die Kundin bestätigt die Abfrage mit „Ja“.
6. Das System löscht den Auftrag endgültig (BR-0080, DELETE /api/terminueberweisungen/{auftragsId}); er wird nicht ausgeführt und es entsteht kein Umsatz. Das System zeigt die verbleibenden Aufträge mit der Meldung „Vorgemerkter Auftrag gelöscht.“.

## Alternativabläufe

### A1: Keine vorgemerkten Aufträge

**Auslöser:** Die Kundin hat keinen vorgemerkten Auftrag. (Schritt 2).  
**Ablauf:**

1. Das System zeigt statt der Liste „Sie haben keine vorgemerkten Überweisungen.“; zum Löschen gibt es nichts.

### A2: Löschen abbrechen

**Auslöser:** Die Kundin wählt bei der Sicherheitsabfrage „Nein“. (Schritt 5).  
**Ablauf:**

1. Der Auftrag bleibt unverändert vorgemerkt und das System zeigt die vorgemerkten Aufträge ohne Meldung.

### A3: Keine gültige Sitzung

**Auslöser:** Es gibt keine gültige Sitzung. (Schritt 1).  
**Ablauf:**

1. Das System leitet auf die Anmeldeseite um.
2. Die Kundin meldet sich an; danach beginnt der Standardablauf erneut, oder sie bricht ab.

### A4: Vorgemerkten Auftrag ändern

**Auslöser:** Die Kundin wählt in der Liste bei einem Auftrag „Ändern“. (Schritt 2).  
**Ablauf:**

1. Das System öffnet das Formular „Vorgemerkten Auftrag ändern“ mit den Feldern Neuer Betrag in Euro, Neuer Verwendungszweck und Neuer Ausführungstag, vorbelegt mit den gespeicherten Werten; Empfänger und IBAN des Empfängers sind nicht änderbar; das Formular führt die Auftrags-Kennung des gewählten Auftrags mit.
2. Die Kundin ändert Angaben und wählt „Änderung speichern“; es gibt keine Sicherheitsabfrage.
3. Das System prüft (BR-0143, PUT /api/terminueberweisungen/{auftragsId}) in dieser Reihenfolge: Pflicht und Format nach dem Datenmodell von Überweisung (400, A5 und A6), dann den Betrag (422, A7), dann den Ausführungstag (422, A8). Eine unbekannte oder fremde Kennung beantwortet der Dienst mit 404 (BR-0080, A10), ohne gültige Sitzung mit 401 (A3).
4. Sonst ersetzt das System Betrag, Verwendungszweck und Ausführungstag des Auftrags durch die Eingabe; Auftrags-Kennung, Empfänger, IBAN des Empfängers, Auftraggeberkonto, Status vorgemerkt und Zeitpunkt des Vormerkens bleiben unverändert. Das System zeigt die vorgemerkten Aufträge nach Ausführungstag aufsteigend mit der Meldung „Vorgemerkter Auftrag geändert.“. Wird ohne Abweichung von den gespeicherten Werten gespeichert, gilt das als erfolgreiche Änderung mit derselben Meldung.

**Danach:** Ende

### A5: Feldregel bei der Änderung verletzt

**Auslöser:** Eine Eingabe verletzt eine Feldregel von Überweisung im Datenmodell, zum Beispiel ein Verwendungszweck, der fehlt oder länger als 140 Zeichen ist, ein Betrag, der fehlt, keine Zahl ist oder mehr als zwei Nachkommastellen hat, oder ein Ausführungstag, der kein gültiges Datum ist; der Dienst antwortet mit 400; ausgenommen ein Betrag unter dem Mindestbetrag (A6). (Schritt 2).  
**Ablauf:**

1. Das System speichert die Änderung nicht, lässt den Auftrag unverändert und zeigt im Formular „Die Angaben zum vorgemerkten Auftrag sind unvollständig oder ungültig.“; die Eingaben bleiben stehen; der Dienst rundet einen Betrag nicht.
2. Die Kundin korrigiert die Eingabe; der Ablauf geht bei A4 Schritt 2 weiter, oder sie bricht ab (A9).

**Danach:** weiter mit Schritt 2

### A6: Betrag liegt unter dem Mindestbetrag

**Auslöser:** Der Neue Betrag unterschreitet den Mindestbetrag von Überweisung.betrag im Datenmodell (mindestens 0,10). (Schritt 2).  
**Ablauf:**

1. Das System speichert die Änderung nicht, lässt den Auftrag unverändert und zeigt im Formular „Der Betrag muss mindestens 0,10 € betragen.“; der Dienst antwortet mit 400.
2. Die Kundin ändert den Betrag; der Ablauf geht bei A4 Schritt 2 weiter, oder sie bricht ab (A9).

**Danach:** weiter mit Schritt 2

### A7: Betrag übersteigt den verfügbaren Betrag

**Auslöser:** Der Neue Betrag übersteigt den aktuellen verfügbaren Betrag des Girokontos (BR-0004); Feldregeln sind in Ordnung. (Schritt 2).  
**Ablauf:**

1. Das System speichert die Änderung nicht, lässt den Auftrag unverändert und zeigt im Formular „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“; der Dienst antwortet mit 422. Das Tageslimit (BR-0070) prüft der Dienst bei der Änderung nicht.
2. Die Kundin ändert den Betrag; der Ablauf geht bei A4 Schritt 2 weiter, oder sie bricht ab (A9).

**Danach:** weiter mit Schritt 2

### A8: Ausführungstag außerhalb des erlaubten Bereichs

**Auslöser:** Die Kundin ändert den Ausführungstag, und der neue Tag liegt außerhalb des Bereichs von BR-0079; Feldregeln und Betrag sind in Ordnung. (Schritt 2).  
**Ablauf:**

1. Das System speichert die Änderung nicht, lässt den Auftrag unverändert und zeigt im Formular „Der Ausführungstag muss zwischen morgen und 365 Tagen ab heute liegen.“; der Dienst antwortet mit 422. Bleibt der Ausführungstag gegenüber dem gespeicherten Wert gleich, prüft der Dienst ihn nicht.
2. Die Kundin ändert den Ausführungstag; der Ablauf geht bei A4 Schritt 2 weiter, oder sie bricht ab (A9).

**Danach:** weiter mit Schritt 2

### A9: Änderung abbrechen

**Auslöser:** Die Kundin wählt im Formular „Vorgemerkten Auftrag ändern“ „Abbrechen“. (Schritt 2).  
**Ablauf:**

1. Das System ändert den Auftrag nicht und zeigt die vorgemerkten Aufträge ohne Meldung.

**Danach:** Ende

### A10: Auftrag nicht mehr vorhanden

**Auslöser:** Der Dienst beantwortet die Kennung beim Ändern mit 404, zum Beispiel weil der Auftrag in einem anderen Fenster schon gelöscht wurde. (Schritt 2).  
**Ablauf:**

1. Das System ändert nichts und zeigt „Der vorgemerkte Auftrag existiert nicht mehr.“ (Text im Feld fehler der 404-Antwort) zusammen mit der neu geladenen Liste; die Eingaben der Änderung entfallen.
2. Die Kundin wählt einen vorhandenen Auftrag oder bricht ab.

**Danach:** weiter mit Schritt 2

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant banking as Online-Banking
    kundin->>banking: „Vorgemerkte Überweisungen“ in der Überweisung
    banking->>banking: GET /api/terminueberweisungen
    banking-->>kundin: Vorgemerkte Aufträge mit Ausführungstag, Empfänger, Betrag, Verwendungszweck
    kundin->>banking: Auftrag wählen#59; „Löschen“
    banking-->>kundin: Sicherheitsabfrage „Vorgemerkten Auftrag löschen?“
    kundin->>banking: „Ja“
    banking->>banking: DELETE /api/terminueberweisungen/{auftragsId}
    banking-->>kundin: Verbleibende Aufträge, „Vorgemerkter Auftrag gelöscht.“
```

## Zustandsdiagramm

```mermaid
stateDiagram-v2
    [*] --> vorgemerkt : Vormerken (UC-002 A9)
    vorgemerkt --> vorgemerkt : Ändern von Betrag, Verwendungszweck und Ausführungstag (BR-0143)
    vorgemerkt --> [*] : Löschen nach Sicherheitsabfrage (BR-0080)
```

## Nachbedingungen

### Erfolg

- Die Kundin sieht ihre vorgemerkten Aufträge; ein gelöschter Auftrag steht nicht mehr in der Liste und wird nicht ausgeführt; ein geänderter Auftrag steht mit den neuen Werten in der Liste.

### Fehlschlag

- Kein Auftrag gelöscht oder geändert; die Kundin sieht die unveränderte Liste.

## Geschäftsregeln

### BR-0080: Vorgemerkte Aufträge der angemeldeten Kundin

Der Dienst liefert und löscht nur Aufträge mit Status vorgemerkt der angemeldeten Kundin aus der Sitzung. Eine unbekannte, fremde oder bereits ausgeführte Auftrags-Kennung beantwortet er beim Löschen mit 404, ohne gültige Sitzung mit 401. Ein vorgemerkter Auftrag lässt sich löschen, solange sein Status vorgemerkt ist; gelöscht ist er endgültig, verschwindet aus der Liste und wird nicht ausgeführt. Dasselbe gilt für das Ändern: Der Dienst ändert nur Aufträge mit Status vorgemerkt der angemeldeten Kundin; eine unbekannte, fremde, gelöschte oder bereits ausgeführte Auftrags-Kennung beantwortet er beim Ändern mit 404 und dem Text „Der vorgemerkte Auftrag existiert nicht mehr.“, ohne gültige Sitzung mit 401.

### BR-0143: Änderbarkeit eines vorgemerkten Auftrags

Ein vorgemerkter Auftrag der angemeldeten Kundin lässt sich ändern, solange sein Status vorgemerkt ist. Die Änderung ersetzt Betrag, Verwendungszweck und Ausführungstag durch die Eingabe; Auftrags-Kennung, Empfänger, IBAN des Empfängers, Auftraggeberkonto, Status und Zeitpunkt des Vormerkens (erfasstAm) bleiben, der Auftrag wird nicht gelöscht und neu angelegt (BR-0005: die Kennung bleibt dieselbe). Der Dienst prüft in dieser Reihenfolge: Pflicht und Format nach dem Datenmodell von Überweisung (400), dann den Betrag gegen den aktuellen verfügbaren Betrag des Girokontos (BR-0004; 422 „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“), dann den Ausführungstag nach BR-0079 (422 „Der Ausführungstag muss zwischen morgen und 365 Tagen ab heute liegen.“). Den Ausführungstag prüft er nur, wenn er vom gespeicherten Wert abweicht; bleibt er gleich, lassen sich Betrag und Verwendungszweck auch ändern, wenn der Tag heute oder in der Vergangenheit liegt. Das Tageslimit (BR-0070) prüft er nicht. Bei einer Abweichung bleibt der Auftrag unverändert. Ein Speichern ohne Abweichung von den gespeicherten Werten ist eine erfolgreiche Änderung.

## Weitere Prüfungen

- **WP-1** (Unit-Test): Der Dienst liefert und löscht nur vorgemerkte Aufträge der angemeldeten Kundin; eine fremde, unbekannte oder ausgeführte Auftrags-Kennung beantwortet er mit 404, ohne gültige Sitzung mit 401 (BR-0080, A3).
- **WP-2** (Unit-Test): Beim Ändern prüft der Dienst den Ausführungstag nur dann gegen heute (BR-0079), wenn er vom gespeicherten Wert abweicht; bleibt er gleich und liegt er heute oder in der Vergangenheit, lassen sich Betrag und Verwendungszweck trotzdem ändern. Prüfreihenfolge: Pflicht und Format (400), Betrag (422), Ausführungstag (422).

## Notizen

Neu in PK-53. Angezeigt und gelöscht werden nur Aufträge mit Status vorgemerkt; die Ausführung am Ausführungstag ist nicht Teil dieser Story, ein Auftrag bleibt daher vorgemerkt, bis die Kundin ihn löscht. Die vorgemerkten Aufträge liegen wie die Konten nur im Speicher und gehören zum Ausgangsstand beider Resets (ADR-002); der Ausgangsstand führt keine vorgemerkten Aufträge. Ergänzt in PK-218: Ändern von Betrag, Verwendungszweck und Ausführungstag (A4 bis A10); Empfänger, IBAN des Empfängers und Auftraggeberkonto sind nicht änderbar, es gibt keine TAN, keine Benachrichtigung und keine Änderungshistorie. Ein vergangener oder heutiger Ausführungstag lässt sich im Test nicht herstellen (Anlegen frühestens morgen) und wird deshalb per Unit-Prüfung abgesichert.
