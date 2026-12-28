# Use Case: Sammelauftrag aus mehreren Überweisungen ausführen

## Überblick

**Use Case ID:** UC-033  
**Name:** Sammelauftrag aus mehreren Überweisungen ausführen  
**Bereich:** Überweisung  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin erfasst mehrere Überweisungen als Posten eines Sammelauftrags, prüft sie als Liste mit Summe, entfernt einzelne Posten und gibt den ganzen Auftrag mit einer Freigabe frei, damit sie ihre Monatsrechnungen in einem Schritt bezahlt; das Tageslimit gilt für die Summe aller Posten.  
**Ziele:** Z-5  
**Anforderungen:** NFR-001, NFR-002, C-001

## Vorbedingungen

- Die Kundin ist angemeldet, es gibt eine gültige Sitzung (NFR-001).
- Die Kundin hat im Finanzstatus in der Zeile des Girokontos „Überweisen“ gewählt.

## Standardablauf

1. Das System zeigt die Überweisung mit dem Auftraggeberkonto vorbelegt: Kontoname, IBAN und verfügbarer Betrag des Girokontos, und die Aktion „Als Posten hinzufügen“.
2. Die Kundin gibt Empfänger, IBAN des Empfängers, Betrag in Euro und Verwendungszweck ein oder wählt im Feld „Vorlage“ eine gespeicherte Empfängervorlage (A7).
3. Die Kundin wählt „Als Posten hinzufügen“.
4. Das System prüft die IBAN (BR-0003) und den Betrag (BR-0004) und zeigt bei einer Abweichung die Meldung im Formular der Überweisung. Ist die IBAN gültig, ermittelt der Dienst den Namensabgleich des Empfängernamens zur IBAN des Empfängers (BR-0138).
5. Der Dienst legt den Posten im Sammelauftrag der Kundin ab (BR-0140) und gibt ihn mit seinem Ergebnis des Namensabgleichs zurück; die Maske zeigt die Postenliste mit Empfänger, Betrag und Verwendungszweck in der Reihenfolge der Erfassung und darunter die Summe aller Posten in Euro.
6. Die Kundin erfasst weitere Posten (Schritt 2 bis 5) oder wählt „Sammelauftrag prüfen“ (A8).
7. Das System zeigt die Maske „Sammelauftrag“ mit der Postenliste und der Summe aller Posten; die Kundin entfernt bei Bedarf einzelne Posten (A9).
8. Die Kundin wählt „Freigeben“.
9. Der Dienst prüft beim Freigeben, dass der Sammelauftrag mindestens einen Posten hat (BR-0139), die Summe aller Posten den verfügbaren Betrag des Girokontos nicht übersteigt (BR-0004) und die Summe zusammen mit den am laufenden Kalendertag ausgeführten Überweisungen der Kundin ihr Tageslimit nicht übersteigt (BR-0070, BR-0142).
10. Das System führt den Sammelauftrag genau einmal aus: jeder Posten wird als Überweisung ausgeführt, der Saldo des Girokontos um die Summe der Posten gemindert (BR-0005, BR-0006, BR-0141).
11. Das System zeigt den Finanzstatus mit dem neuen Saldo und der Meldung „Sammelauftrag ausgeführt.“.
12. Die Kundin sieht jeden Posten als Umsatz in den Umsätzen des Girokontos (BR-0012, BR-0141).

## Alternativabläufe

### A1: IBAN eines Postens ungültig oder außerhalb des SEPA-Raums

**Auslöser:** Die IBAN des Empfängers hat keine gültige Prüfziffer, weniger als 15 oder mehr als 34 Stellen oder ihr Länderkennzeichen steht nicht in der SEPA-Länderliste (BR-0003). (Schritt 4).  
**Ablauf:**

1. Das System legt keinen Posten an, zeigt die Meldung „Die IBAN ist ungültig oder gehört zu keinem SEPA-Land.“ im Formular und ändert die Postenliste nicht.
2. Die Kundin korrigiert die IBAN; der Ablauf geht bei Schritt 2 weiter, oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A2: Betrag eines Postens über dem verfügbaren Betrag

**Auslöser:** Der Betrag übersteigt den verfügbaren Betrag des Girokontos (BR-0004). (Schritt 4).  
**Ablauf:**

1. Das System legt keinen Posten an und zeigt die Meldung „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“ im Formular.
2. Übersteigt der Betrag zugleich das Tageslimit der Kundin (BR-0070), gilt allein die Meldung zur Betragsgrenze; die Tageslimitprüfung läuft erst bei der Freigabe (Schritt 9).
3. Die Kundin ändert den Betrag; der Ablauf geht bei Schritt 2 weiter, oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A3: Mehrfaches Freigeben

**Auslöser:** Die Kundin gibt denselben Sammelauftrag mehrfach frei, etwa durch einen Doppelklick. (Schritt 8).  
**Ablauf:**

1. Das System führt den Sammelauftrag nur einmal aus; weitere Freigaben mit derselben sammelauftragId buchen nicht erneut und der Dienst antwortet mit 200 wie beim ersten Mal (BR-0005, BR-0141).
2. Die Kundin sieht den Finanzstatus mit dem einmal geminderten Saldo und der Meldung „Sammelauftrag ausgeführt.“; der Ablauf geht bei Schritt 11 weiter.

**Danach:** weiter mit Schritt 11

### A4: Abbrechen

**Auslöser:** Die Kundin wählt in der Überweisung oder in der Maske „Sammelauftrag“ „Abbrechen“. (Schritt 3).  
**Ablauf:**

1. Das System führt keinen Sammelauftrag aus und zeigt den Finanzstatus mit unverändertem Saldo; ein begonnener, nicht freigegebener Sammelauftrag bleibt im Speicher des Dienstes und ist für die Kundin nicht wieder aufrufbar.
2. Der Ablauf geht bei Schritt 11 weiter.

**Danach:** weiter mit Schritt 11

### A5: Keine gültige Sitzung

**Auslöser:** Es gibt keine gültige Sitzung. (Schritt 1).  
**Ablauf:**

1. Das System leitet auf die Anmeldeseite um; der Dienst beantwortet die Endpunkte des Sammelauftrags mit Status 401.
2. Die Kundin meldet sich an; danach beginnt der Standardablauf bei Schritt 1 erneut, oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 1

### A6: Freigabe abgelehnt

**Auslöser:** Der Dienst lehnt das Auftraggeberkonto ab (403) oder antwortet mit einem Fehler außerhalb von 400, 401 und 422. (Schritt 9).  
**Ablauf:**

1. Das System führt keinen Posten aus und bleibt in der Maske „Sammelauftrag“; die Postenliste bleibt stehen.
2. Das System zeigt die Meldung „Der Sammelauftrag konnte nicht ausgeführt werden.“ und gibt den Knopf „Freigeben“ wieder frei.
3. Antwortet der Dienst mit 401, leitet das System auf die Anmeldeseite um (A5); es wird nichts gebucht.
4. Die Kundin wählt „Freigeben“ erneut (Schritt 8) oder bricht ab (A4).

**Danach:** weiter mit Schritt 8

### A7: Empfänger aus Vorlage wählen

**Auslöser:** Die Kundin wählt im Feld „Vorlage“ eine gespeicherte Empfängervorlage. (Schritt 2).  
**Ablauf:**

1. Das System belegt Empfänger und IBAN des Empfängers aus der Vorlage und, wenn die Vorlage einen Verwendungszweck hat, auch den Verwendungszweck; den Betrag übernimmt es nicht (BR-0017).
2. Hat die Vorlage keinen Verwendungszweck, bleibt das Feld Verwendungszweck leer; er bleibt Pflicht und die Kundin füllt ihn.
3. Die Kundin ergänzt den Betrag, ändert bei Bedarf Angaben und wählt „Als Posten hinzufügen“; der Ablauf geht bei Schritt 3 weiter.

**Danach:** weiter mit Schritt 3

### A8: Postenliste prüfen

**Auslöser:** Die Kundin wählt in der Überweisung „Sammelauftrag prüfen“. (Schritt 6).  
**Ablauf:**

1. Das System zeigt die Maske „Sammelauftrag“ mit der Postenliste in der Reihenfolge der Erfassung, den zuletzt erfassten Posten zuletzt, und darunter die Summe aller Posten in Euro im deutschen Format.
2. Die Kundin prüft die Posten und wählt „Freigeben“ (Schritt 8) oder „Abbrechen“ (A4).

**Danach:** weiter mit Schritt 8

### A9: Einzelnen Posten entfernen

**Auslöser:** Die Kundin wählt in der Maske „Sammelauftrag“ bei einem Posten „Entfernen“. (Schritt 7).  
**Ablauf:**

1. Der Dienst entfernt den Posten aus dem Sammelauftrag; die Liste und die Summe werden danach ohne diesen Posten angezeigt.
2. Der letzte Posten lässt sich ebenfalls entfernen: Die Liste ist danach leer, die Maske zeigt den Hinweis „Der Sammelauftrag enthält keine Posten.“, und die Kundin kann in der Überweisung neue Posten erfassen (Schritt 2).

**Danach:** weiter mit Schritt 7

### A10: Betrag eines Postens unter dem Mindestbetrag

**Auslöser:** Der Betrag verletzt die Feldregel von Sammelauftragsposten.betrag im Datenmodell (mindestens 0,10 €). (Schritt 4).  
**Ablauf:**

1. Das System legt keinen Posten an, zeigt die Meldung „Der Betrag muss mindestens 0,10 € betragen.“ im Formular und ändert die Postenliste nicht.
2. Die Kundin ändert den Betrag; der Ablauf geht bei Schritt 2 weiter, oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A11: Tageslimit überschritten

**Auslöser:** Die Summe aller Posten zusammen mit den am laufenden Kalendertag ausgeführten Überweisungen der Kundin übersteigt ihr Tageslimit (BR-0070, BR-0142), auch bei einem Tageslimit von 0,00 EUR, und die Summe übersteigt den verfügbaren Betrag des Girokontos nicht (sonst gilt A12). (Schritt 9).  
**Ablauf:**

1. Der Dienst führt keinen Posten aus, bucht keinen Umsatz, lässt den Saldo des Girokontos unverändert und antwortet mit Status 422 und der Meldung „Mit diesem Sammelauftrag würde Ihr Tageslimit überschritten.“.
2. Das System bleibt in der Maske „Sammelauftrag“, zeigt die Meldung und gibt den Knopf „Freigeben“ wieder frei; die sammelauftragId bleibt für denselben Sammelauftrag unverändert (BR-0141), eine abgelehnte Freigabe verbraucht sie nicht.
3. Die Kundin entfernt Posten (A9) und wählt „Freigeben“ erneut (Schritt 8), oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 7

### A12: Summe über dem verfügbaren Betrag

**Auslöser:** Die Summe aller Posten übersteigt den verfügbaren Betrag des Girokontos (BR-0004). (Schritt 9).  
**Ablauf:**

1. Der Dienst führt keinen Posten aus und antwortet mit Status 422 und der Meldung „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“.
2. Übersteigt die Summe zugleich das Tageslimit der Kundin (BR-0070), gilt allein die Meldung zur Betragsgrenze; die Tageslimitprüfung läuft erst danach.
3. Das System bleibt in der Maske „Sammelauftrag“, zeigt die Meldung und gibt den Knopf „Freigeben“ wieder frei.
4. Die Kundin entfernt Posten (A9) und wählt „Freigeben“ erneut (Schritt 8), oder sie bricht ab (A4).

**Danach:** weiter mit Schritt 7

### A13: Freigabe ohne Posten

**Auslöser:** Die Kundin wählt „Freigeben“, obwohl der Sammelauftrag keine Posten enthält (BR-0139). (Schritt 9).  
**Ablauf:**

1. Der Dienst lehnt die Freigabe mit Status 422 und der Meldung „Der Sammelauftrag enthält keine Posten.“ ab und führt nichts aus.
2. Das System zeigt die Meldung in der Maske „Sammelauftrag“; die Kundin erfasst in der Überweisung neue Posten (Schritt 2) oder bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A14: Name eines Postens passt nicht zur IBAN

**Auslöser:** Der Namensabgleich ergibt, dass der eingegebene Empfängername nicht zur IBAN des Empfängers passt (BR-0138). (Schritt 5).  
**Ablauf:**

1. Die Maske zeigt den Hinweis „Der Name passt nicht zur IBAN. Bitte prüfen Sie, ob Name und IBAN zusammengehören.“ beim Posten (BR-0138).
2. Der Hinweis blockiert weder das Hinzufügen des Postens noch die Freigabe; der Dienst ermittelt den Namensabgleich je Posten erneut und führt den Sammelauftrag aus (BR-0138, BR-0141).

**Danach:** weiter mit Schritt 6

### A15: Sammelauftrag oder Posten nicht gefunden

**Auslöser:** Der Dienst antwortet auf das Entfernen eines Postens mit Status 404, weil der Sammelauftrag oder der Posten für die angemeldete Kundin nicht vorhanden ist. (Schritt 7).  
**Ablauf:**

1. Der Dienst entfernt nichts und antwortet mit Status 404 und der Meldung „Der Sammelauftrag wurde nicht gefunden.“; das System zeigt die Meldung in der Maske „Sammelauftrag“ und lässt die Liste stehen.
2. Die Kundin erfasst in der Überweisung neue Posten (Schritt 2) oder bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A16: Sammelauftrag bei der Freigabe nicht gefunden

**Auslöser:** Der Dienst antwortet auf die Freigabe mit Status 404, weil der Sammelauftrag für die angemeldete Kundin nicht vorhanden ist. (Schritt 9).  
**Ablauf:**

1. Der Dienst führt nichts aus und antwortet mit Status 404 und der Meldung „Der Sammelauftrag wurde nicht gefunden.“; das System zeigt die Meldung in der Maske „Sammelauftrag“.
2. Die Kundin erfasst in der Überweisung neue Posten (Schritt 2) oder bricht ab (A4).

**Danach:** weiter mit Schritt 2

### A17: Posten zu einem ausgeführten Sammelauftrag hinzufügen

**Auslöser:** Der Posten trägt die sammelauftragId eines Sammelauftrags der angemeldeten Kundin, der bereits ausgeführt ist (BR-0140). (Schritt 5).  
**Ablauf:**

1. Der Dienst legt keinen Posten an, ändert den Sammelauftrag nicht und antwortet mit Status 404 und der Meldung „Der Sammelauftrag wurde nicht gefunden.“; der ausgeführte Sammelauftrag ist für die Kundin nicht mehr vorhanden.
2. Das System zeigt die Meldung „Der Sammelauftrag wurde nicht gefunden.“ im Formular der Überweisung und ändert die Postenliste mit Summe nicht.
3. Die Kundin erfasst in der Überweisung neue Posten ohne diese Kennung (Schritt 2) oder bricht ab (A4).

**Danach:** weiter mit Schritt 2

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant banking as Online-Banking
    participant dienst as Online-Banking-Dienst
    kundin->>banking: Empfänger, IBAN, Betrag, Verwendungszweck, „Als Posten hinzufügen“
    banking->>dienst: POST /api/sammelauftraege
    dienst-->>banking: Posten mit namensabgleich, Postenliste und Summe
    banking-->>kundin: Postenliste mit Summe
    kundin->>banking: „Sammelauftrag prüfen“
    banking-->>kundin: Maske „Sammelauftrag“ mit Postenliste und Summe
    opt Posten entfernen
        kundin->>banking: „Entfernen“ bei einem Posten
        banking->>dienst: DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}
        dienst-->>banking: Postenliste und Summe ohne den Posten
    end
    kundin->>banking: „Freigeben“
    banking->>dienst: POST /api/sammelauftraege/{sammelauftragId}/freigabe
    alt Summe über dem verfügbaren Betrag oder dem Tageslimit
        dienst-->>banking: 422 mit Meldung
        banking-->>kundin: Meldung in der Maske „Sammelauftrag“
    else freigegeben
        dienst-->>banking: 201, jeder Posten ausgeführt
        banking-->>kundin: Finanzstatus, „Sammelauftrag ausgeführt.“
    end
```

## Nachbedingungen

### Erfolg

- Der Sammelauftrag ist genau einmal ausgeführt; jeder Posten ist als Überweisung ausgeführt und erzeugt genau einen Umsatz auf dem Girokonto (BR-0012, BR-0141).
- Der Saldo des Girokontos ist um die Summe aller Posten gemindert (BR-0006); die Summe zählt zu den Ausgängen des Tages und mindert den Rest des Tageslimits (BR-0070).
- Das System zeigt den Finanzstatus mit dem neuen Saldo und der Meldung „Sammelauftrag ausgeführt.“.

### Fehlschlag

- Kein Posten ist ausgeführt, kein Umsatz gebucht und der Saldo des Girokontos unverändert; die Postenliste bleibt in der Maske „Sammelauftrag“ stehen.
- Die Kundin sieht die Meldung zum Grund und bleibt beim Sammelauftrag.

## Geschäftsregeln

### BR-0140: Posten eines Sammelauftrags

Ein Sammelauftrag gehört zu der angemeldeten Kundin und geht von ihrem Girokonto aus (BR-0007). Er besteht aus Posten; jeder Posten trägt Empfänger, IBAN des Empfängers, Betrag in Euro und Verwendungszweck mit den Feldregeln von Sammelauftragsposten im Datenmodell. Die IBAN jedes Postens ist gültig (BR-0003), der Betrag jedes Postens übersteigt den verfügbaren Betrag des Girokontos nicht (BR-0004), und der Dienst ermittelt je Posten den Namensabgleich des Empfängernamens zur IBAN (BR-0138); der Hinweis bei fehlender Übereinstimmung blockiert weder das Hinzufügen noch die Freigabe. Die Postenliste zeigt die Posten in der Reihenfolge der Erfassung, den zuletzt erfassten zuletzt, und darunter die Summe aller Posten in Euro. Ein Posten lässt sich einzeln entfernen; der letzte Posten lässt sich ebenfalls entfernen, die Liste ist danach leer und die Maske zeigt den Hinweis „Der Sammelauftrag enthält keine Posten.“. Ein begonnener, nicht freigegebener Sammelauftrag bleibt im Speicher des Dienstes, ist für die Kundin nicht wieder aufrufbar und wird beim Test-Reset verworfen (ADR-002). Die sammelauftragId ist je Kundin eindeutig. Ein ausgeführter Sammelauftrag ist für die Kundin nicht mehr vorhanden: Ein Posten, den sie mit der Kennung eines bereits ausgeführten Sammelauftrags hinzufügt, wird nicht angelegt, und ein Posten dieses Sammelauftrags lässt sich nicht mehr entfernen; der Dienst antwortet mit Status 404 und der Meldung „Der Sammelauftrag wurde nicht gefunden.“ und ändert nichts. Trägt ein Posten die Kennung eines Sammelauftrags einer anderen Kundin oder eine noch nicht vorhandene Kennung, legt der Dienst einen neuen offenen Sammelauftrag mit dieser Kennung an und fügt den Posten hinzu (Status 201). Ein ausgeführter Sammelauftrag bleibt unter seiner Kennung gespeichert, sodass eine erneute Freigabe mit derselben Kennung nicht erneut bucht (BR-0141).

### BR-0139: Freigabe nur mit mindestens einem Posten

Ein Sammelauftrag ohne Posten lässt sich nicht freigeben. Der Dienst lehnt die Freigabe mit Status 422 und der Meldung „Der Sammelauftrag enthält keine Posten.“ ab und führt nichts aus. Eine Mindestzahl an Posten über eins gibt es nicht: Ein Sammelauftrag mit einem einzigen Posten ist freigebbar.

### BR-0142: Tageslimit für die Summe aller Posten des Sammelauftrags

Bei der Freigabe eines Sammelauftrags prüft der Dienst das Tageslimit der Kundin (BR-0070) gegen die Summe aller Posten, nicht gegen den einzelnen Posten: Die Summe aller Posten zusammen mit den am laufenden Kalendertag ausgeführten Überweisungen der Kundin übersteigt das Tageslimit nicht; der Kalendertag ist der UTC-Tag des Ausführungszeitpunkts (erfasstAm), der Vergleich läuft über Cent (ADR-005), und eine Summe genau in Höhe des Limits ist zulässig. Sonst führt das System keinen Posten aus, bucht keinen Umsatz, lässt den Saldo unverändert und zeigt „Mit diesem Sammelauftrag würde Ihr Tageslimit überschritten.“; der Dienst antwortet mit Status 422. Die Tageslimit-Prüfung läuft nach der Prüfung des verfügbaren Betrags (BR-0004): Übersteigt die Summe zugleich den verfügbaren Betrag des Girokontos und das Tageslimit, gilt allein BR-0004 (422 mit „Der Betrag übersteigt den verfügbaren Betrag des Girokontos.“), die Tageslimit-Prüfung läuft nur bei ausreichendem verfügbaren Betrag. Das Limit 0,00 EUR gilt als gesetztes Limit: Jede Freigabe wird abgelehnt. Ein ausgeführter Sammelauftrag zählt mit der Summe seiner Posten zu den Ausgängen des Tages und mindert den Rest des Tageslimits für weitere Überweisungen derselben Kundin; abgelehnte Freigaben zählen nicht.

### BR-0141: Ausführung eines Sammelauftrags

Der Dienst führt einen Sammelauftrag mit einer Freigabe genau einmal aus: Jeder Posten wird als Überweisung ausgeführt, der Saldo des Girokontos wird um die Summe aller Posten gemindert (BR-0006), und jeder Posten erzeugt genau einen Umsatz auf dem Girokonto (BR-0012), gebucht in der Reihenfolge der Erfassung, der erste Posten zuunterst; einen Sammelumsatz gibt es nicht. Die Auftrags-Kennung dieser Überweisung bildet der Dienst aus der sammelauftragId des Sammelauftrags und der postenId des Postens; sie gilt je Kundin, ist von den Auftrags-Kennungen der Einzel- und Terminüberweisungen getrennt, und die Überweisung trägt das Ergebnis des Namensabgleichs des Postens als namensabgleich (BR-0138) sowie die sammelauftragId. Die Oberfläche vergibt beim Anlegen des Sammelauftrags dessen sammelauftragId und schickt sie mit jedem Posten und mit der Freigabe; sie bleibt für denselben Sammelauftrag unverändert, auch nach einer abgelehnten Freigabe. Eine wiederholte Freigabe mit derselben sammelauftragId bucht nicht erneut und der Dienst antwortet mit 200 wie beim ersten Mal (BR-0005, ADR-003). Nach der Ausführung zeigt das System den Finanzstatus mit dem um die Summe geminderten Saldo und der Meldung „Sammelauftrag ausgeführt.“.

## Notizen

Die Prüfungen je Posten und die Prüfreihenfolge bei der Freigabe übernimmt der Sammelauftrag aus UC-002 (BR-0003, BR-0004, BR-0070, BR-0138). Nicht Teil dieses Use Cases: Termin- oder Dauerauftrag, Speichern und später Fortsetzen, Vorlagen für Sammelaufträge, nachträgliches Ändern oder Sortieren der Posten, Teilausführung, Benachrichtigung im Postfach, Historie ausgeführter Sammelaufträge.
