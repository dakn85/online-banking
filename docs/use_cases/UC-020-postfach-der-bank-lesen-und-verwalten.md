# Use Case: Postfach der Bank lesen und verwalten

## Überblick

**Use Case ID:** UC-020  
**Name:** Postfach der Bank lesen und verwalten  
**Bereich:** Postfach  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin liest die Nachrichten der Bank an sie, markiert eine gelesene Nachricht wieder als ungelesen, löscht Nachrichten, die sie nicht mehr braucht, und sieht in der Navigation, wie viele Nachrichten ungelesen sind, damit sie keine Nachricht der Bank übersieht.  
**Ziele:** Z-10  
**Anforderungen:** NFR-001

## Vorbedingungen

- Die Kundin ist angemeldet, es gibt eine gültige Sitzung (NFR-001).

## Standardablauf

1. Die Kundin sieht in der Navigation jeder angemeldeten Seite den Eintrag „Postfach“, bei ungelesenen Nachrichten mit ihrer Zahl (BR-0086), und wählt ihn.
2. Das System zeigt die Nachrichten der Kundin (BR-0085) mit Absender, Betreff, Datum und Lesestatus, nach Datum absteigend (neueste zuerst), und die Zahl der ungelesenen Nachrichten (BR-0086).
3. Die Kundin öffnet eine Nachricht.
4. Das System zeigt den Text der Nachricht, setzt ihren Lesestatus auf gelesen (BR-0087) und zeigt die Liste und die Zahl in der Navigation neu (BR-0086).

## Alternativabläufe

### A1: Nachricht löschen

**Auslöser:** Die Kundin wählt unter „Nachricht löschen“ eine Nachricht und wählt „Löschen“. (Schritt 2).  
**Ablauf:**

1. Das System löscht die Nachricht nicht sofort, sondern fragt mit „Nachricht löschen?“ nach.
2. Bestätigt die Kundin die Abfrage, löscht das System die Nachricht endgültig aus dem Postfach der Kundin (BR-0085) und zeigt die verbleibenden Nachrichten mit der Meldung „Nachricht gelöscht.“; war die Nachricht ungelesen, sinkt die Zahl ungelesener Nachrichten (BR-0086).

### A2: Löschen abgebrochen

**Auslöser:** Die Kundin bricht die Abfrage „Nachricht löschen?“ ab. (Schritt 2).  
**Ablauf:**

1. Das System lässt die Nachricht und ihren Lesestatus unverändert und zeigt die Nachrichten ohne Meldung.

### A3: Keine gültige Sitzung

**Auslöser:** Es gibt keine gültige Sitzung; GET, PATCH und DELETE unter /api/nachrichten und PATCH /api/nachrichten/{nachrichtId}/ungelesen antworten mit 401 (BR-0085). (Schritt 1).  
**Ablauf:**

1. Das System leitet auf die Anmeldeseite um.
2. Die Kundin meldet sich an; danach beginnt der Standardablauf erneut, oder sie bricht ab.

**Danach:** Abbruch

### A4: Nachricht nicht vorhanden

**Auslöser:** Die Kennung der gewählten Nachricht ist unbekannt oder gehört einer anderen Kundin, etwa weil die Nachricht inzwischen gelöscht ist; PATCH und DELETE unter /api/nachrichten und PATCH /api/nachrichten/{nachrichtId}/ungelesen antworten mit 404 (BR-0085). (Schritt 2).  
**Ablauf:**

1. Das System ändert nichts und zeigt das Postfach mit der aktuellen Liste und Zahl neu.
2. Die Kundin wählt eine andere Nachricht oder ein anderes Ziel für ihre Aktion; der Ablauf geht bei Schritt 2 oder 3 weiter, oder sie bricht ab.

**Danach:** Abbruch

### A5: Formatfehler der Kennung oder des Lesestatus

**Auslöser:** Die Kennung der Nachricht verletzt die Feldregeln des Datenmodells (Nachricht.nachrichtId), oder der Auftrag verletzt sie (Nachricht.gelesen fehlt oder ist kein Wahrheitswert); PATCH und DELETE unter /api/nachrichten und PATCH /api/nachrichten/{nachrichtId}/ungelesen antworten mit 400. (Schritt 2).  
**Ablauf:**

1. Das System ändert nichts und zeigt das Postfach mit der aktuellen Liste und Zahl neu.
2. Die Kundin wählt eine andere Nachricht oder ein anderes Ziel für ihre Aktion; der Ablauf geht bei Schritt 2 oder 3 weiter, oder sie bricht ab.

**Danach:** Abbruch

### A6: Keine Nachrichten

**Auslöser:** Die Kundin hat keine Nachricht (mehr), etwa nach dem Löschen der letzten. (Schritt 2).  
**Ablauf:**

1. Das System zeigt statt der Tabelle den Hinweis „Keine Nachrichten.“ und die Zahl ungelesener Nachrichten 0; die Navigation zeigt den Eintrag „Postfach“ ohne Zahl (BR-0086).
2. Die Auswahllisten „Nachricht zum Öffnen“ und „Nachricht zum Löschen“ sind leer, „Öffnen“, „Als ungelesen markieren“ und „Löschen“ sind nicht auswählbar, ein vorher angezeigter Text der Nachricht wird geleert; die Kundin verlässt das Postfach über die Navigation.

**Danach:** weiter mit Schritt 1

### A7: Nachricht wieder als ungelesen markieren

**Auslöser:** Die Kundin wählt an der geöffneten Nachricht „Als ungelesen markieren“. (Schritt 4).  
**Ablauf:**

1. Das System setzt den Lesestatus der Nachricht auf false (BR-0087) und lässt den Text der Nachricht stehen, etwa bei „Ihr Kontoauszug für Oktober“ den Text „Ihr Kontoauszug für Oktober liegt zum Abruf bereit.“.
2. Das System zeigt die Liste mit dem Lesestatus ungelesen und die um eins höhere Zahl ungelesener Nachrichten in der Navigation (BR-0086); der Dienst antwortet auf PATCH /api/nachrichten/{nachrichtId}/ungelesen mit 200.

**Danach:** Ende

### A7: Nachricht als ungelesen markieren

**Auslöser:** Die Kundin wählt an einer Nachricht „Als ungelesen markieren“. (Schritt 2).  
**Ablauf:**

1. Das System setzt den Lesestatus der Nachricht auf ungelesen (BR-0087) und zeigt die Nachrichten mit der Meldung „Nachricht als ungelesen markiert.“; war die Nachricht gelesen, steigt die Zahl ungelesener Nachrichten um eins (BR-0086).

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant banking as Online-Banking
    kundin->>banking: „Postfach“ in der Navigation
    banking->>banking: GET /api/nachrichten
    banking-->>kundin: Nachrichten mit Absender, Betreff, Datum und Lesestatus, Zahl ungelesener
    kundin->>banking: Nachricht öffnen
    banking->>banking: PATCH /api/nachrichten/{nachrichtId} mit gelesen true
    banking-->>kundin: Text der Nachricht, Lesestatus gelesen
    alt Nachricht wieder als ungelesen markieren (Nachricht als ungelesen markiert)
        kundin->>banking: „Als ungelesen markieren“
        banking->>banking: PATCH /api/nachrichten/{nachrichtId}/ungelesen oder PATCH /api/nachrichten/{nachrichtId} mit gelesen false
        banking-->>kundin: Text der Nachricht bleibt, Lesestatus ungelesen, Zahl ungelesener um eins höher, „Nachricht als ungelesen markiert.“
    else Löschen bestätigt
        kundin->>banking: „Löschen“ und „Ja“
        banking->>banking: DELETE /api/nachrichten/{nachrichtId}
        banking-->>kundin: Nachrichten ohne die gelöschte, „Nachricht gelöscht.“
    end
```

## Nachbedingungen

### Erfolg

- Die geöffnete Nachricht hat den Lesestatus gelesen; war eine Nachricht als ungelesen markiert, hat sie den Lesestatus ungelesen. Die geöffnete Nachricht trägt den zuletzt gesetzten Lesestatus (gelesen nach dem Öffnen, ungelesen nach dem Markieren als ungelesen), eine bestätigt gelöschte Nachricht ist aus dem Postfach entfernt, und die Zahl ungelesener Nachrichten in der Navigation stimmt mit dem Postfach überein.

### Fehlschlag

- Keine Nachricht ist als gelesen oder ungelesen markiert und keine ist gelöscht; der Lesestatus bleibt wie vor der Aktion, die Kundin bleibt im Postfach.

## Geschäftsregeln

### BR-0085: Nachrichten der angemeldeten Kundin

Der Dienst liefert, markiert als gelesen oder ungelesen und löscht nur Nachrichten der angemeldeten Kundin. Eine fremde oder unbekannte Nachrichten-Kennung beantwortet er mit 404, ohne gültige Sitzung mit 401.

### BR-0086: Zahl ungelesener Nachrichten

Als ungelesen zählt jede Nachricht der angemeldeten Kundin mit Lesestatus false; gelöschte Nachrichten zählen nicht. Der Dienst nennt die Zahl als anzahlUngelesen in der Antwort auf GET /api/nachrichten. Die Zahl sinkt beim Öffnen und beim Löschen einer ungelesenen Nachricht und steigt beim Markieren einer gelesenen Nachricht als ungelesen um eins.

### BR-0087: Lesestatus beim Öffnen und als ungelesen Markieren

Eine Nachricht gilt als gelesen, sobald die Kundin sie öffnet: der Dienst setzt den Lesestatus auf true und speichert ihn. Markiert die Kundin eine Nachricht als ungelesen, setzt der Dienst den Lesestatus auf false und speichert ihn. Über „Als ungelesen markieren“ an der geöffneten Nachricht setzt die Kundin den Lesestatus wieder auf false; der Dienst speichert ihn, antwortet auf PATCH /api/nachrichten/{nachrichtId}/ungelesen mit 200 und lässt den Text der Nachricht sichtbar. Ein schon erreichter Lesestatus bleibt unverändert, die Zahl ungelesener Nachrichten ändert sich dann nicht, und der Dienst antwortet auch dann mit 200. Öffnet die Kundin eine gelesene Nachricht erneut, bleibt der Lesestatus true, die Zahl ungelesener Nachrichten unverändert und der Dienst antwortet mit 200.

## Weitere Prüfungen

- **WP-1** (Unit-Test): Der Dienst liefert, markiert und löscht nur Nachrichten der angemeldeten Kundin; eine fremde oder unbekannte Nachrichten-Kennung beantwortet er mit 404, ohne gültige Sitzung mit 401 (BR-0085).

## Notizen

Die Nachrichten sind Demo-Daten (C-001); das Erzeugen durch die Bank ist nicht Teil dieses Use Case. Sie liegen wie die Konten nur im Speicher und gehören zum Ausgangsstand von POST /api/test/reset (ADR-002): lena.hoffmann hat drei Nachrichten (17.11.2026 „Ihre Kreditkartenabrechnung liegt vor“ ungelesen, 12.11.2026 „Neue Sicherheitshinweise zum Online-Banking“ ungelesen, 02.11.2026 „Ihr Kontoauszug für Oktober“ gelesen), jonas.weber eine gelesene (10.11.2026 „Willkommen im Postfach“). Der Text von „Neue Sicherheitshinweise zum Online-Banking“ lautet „Bitte geben Sie Ihre PIN niemals an Dritte weiter. Die Bank fragt sie nie per E-Mail oder Telefon ab.“, der Text von „Ihr Kontoauszug für Oktober“ lautet „Ihr Kontoauszug für Oktober liegt zum Abruf bereit.“ Die Oberfläche ruft beim Öffnen PATCH auf; die Navigation holt die Zahl über GET /api/nachrichten. Die Aktion „Als ungelesen markieren“ steht an der geöffneten Nachricht; die Oberfläche ruft dabei PATCH /api/nachrichten/{nachrichtId}/ungelesen auf und lässt den Text der Nachricht stehen.
