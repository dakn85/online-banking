# Use Case: Wertpapierorder erfassen und bestätigen

## Überblick

**Use Case ID:** UC-031  
**Name:** Wertpapierorder erfassen und bestätigen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Privatkundin erfasst zu einem Wertpapier des festen Angebots eine Kauf- oder Verkaufsorder mit Stück, Orderart Market oder Limit, Gültigkeit und Handelsplatz, sieht vor dem Bestätigen Kurswert, Kosten und Gesamtbetrag und bestätigt die Order, die der Dienst sofort ausführt oder offen anlegt und später ausführt.  
**Ziele:** Z-21  
**Anforderungen:** NFR-001, NFR-011, C-001

## Vorbedingungen

- Die Kundin ist angemeldet; es besteht eine gültige Sitzung (NFR-001).
- Die Kundin hat im Wertpapierdetail (UC-030) ein Wertpapier des festen Angebots geöffnet und „Kaufen“ oder „Verkaufen“ gewählt; „Verkaufen“ ist nur mit eigenem Bestand wählbar.

## Standardablauf

1. Das System öffnet die Seite /wertpapierorder zum Wertpapier, mit Kauf oder Verkauf vorbelegt, und zeigt Name und ISIN, Geldkurs und Briefkurs im Takt von 5 Sekunden (BR-0117, BR-0125), die Stücke der Kundin im Depot, den verfügbaren Betrag und das Verrechnungskonto, ihr Girokonto (BR-0116).
2. Die Kundin wählt Richtung, Orderart und Handelsplatz, gibt Stück ein und bei Orderart Limit das Limit in Euro und die Gültigkeit „Heute“ oder „Bis Datum“ mit dem letzten Tag (A1); die Seite zeigt dabei voraussichtlich Kurswert, Kosten und Gesamtbetrag (BR-0126).
3. Die Kundin wählt „Weiter“.
4. Der Dienst prüft die Angaben (Feldregeln der Entität Wertpapierorder), rechnet Kurswert, Kosten und Gesamtbetrag mit dem Kurs des aktuellen Takts (BR-0126), prüft den Kurswert gegen die Grenze von 250.000 € (BR-0135), beim Kauf die Deckung (BR-0127), beim Verkauf den verkaufbaren Bestand und den Erlös (BR-0128); er legt dabei keine Order an (A1, A2, A3, A4, A11).
5. Das System zeigt die Zusammenfassung mit Wertpapier und ISIN, Richtung, Stück, Orderart, bei Limit Limit und Gültigkeit, Handelsplatz, Kurs, Kurswert, Orderprovision, Handelsplatzentgelt, Kosten, Gesamtbetrag und Verrechnungskonto (A5, A6).
6. Die Kundin wählt „Bestätigen“.
7. Der Dienst prüft die Angaben mit dem Kurs des aktuellen Takts erneut (BR-0126, BR-0135, BR-0127, BR-0128), erfasst die Order genau einmal (BR-0131) und führt sie aus (BR-0129); bei der Ausführung bucht er Depot und Girokonto (BR-0130) und einen Umsatz (BR-0132) (A7, A8, A9, A11).
8. Das System zeigt „Order ausgeführt.“ mit Ausführungskurs und Gesamtbetrag und die Knöpfe „Zum Wertpapier“ und „Zum Depot“.

## Alternativabläufe

### A1: Angaben verletzen die Feldregeln

**Auslöser:** Eine Angabe verletzt die Feldregeln der Entität Wertpapierorder, etwa Stück keine ganze Zahl von 1 bis 10.000, bei Orderart Limit ein Limit nicht größer 0 oder mit mehr als zwei Nachkommastellen, oder ein Gültigkeitstag vor heute oder mehr als 90 Tage nach heute (Schritt 2 oder 4).  
**Ablauf:**

1. Die Seite prüft die Feldregeln schon vor dem Aufruf; sonst antwortet der Dienst mit 400, im Feld fehler mit der Meldung und im Feld feld mit dem Namen des Felds: „Bitte geben Sie eine ganze Stückzahl von 1 bis 10.000 ein.“ (stueck), „Bitte geben Sie ein Limit größer 0 mit höchstens zwei Nachkommastellen ein.“ (limit), „Die Gültigkeit muss zwischen heute und 90 Tagen ab heute liegen.“ (gueltigBis); bei einer Richtung, Orderart oder einem Handelsplatz außerhalb der Werteliste „Bitte prüfen Sie Richtung, Orderart und Handelsplatz.“ ohne feld.
2. Das System zeigt die Meldung am Feld und bleibt bei den Angaben.

**Danach:** weiter mit Schritt 2

### A2: Deckung des Kaufbetrags reicht nicht

**Auslöser:** Der Gesamtbetrag des Kaufs übersteigt den verfügbaren Betrag des Girokontos der Kundin (Schritt 4 oder 7).  
**Ablauf:**

1. Der Dienst antwortet mit 422 und im Feld fehler mit „Der Gesamtbetrag übersteigt den verfügbaren Betrag des Verrechnungskontos.“ (BR-0127); er legt keine Order an und bucht nichts.
2. Das System zeigt die Meldung am Feld Stück und bleibt bei den Angaben.

**Danach:** weiter mit Schritt 2

### A3: Verkaufbarer Bestand oder Erlös reicht nicht

**Auslöser:** Die Stück des Verkaufs übersteigen den verkaufbaren Bestand, oder der Kurswert des Verkaufs deckt die Kosten nicht (Schritt 4 oder 7).  
**Ablauf:**

1. Der Dienst antwortet mit 422 und im Feld fehler mit „Die Stückzahl übersteigt Ihren verkaufbaren Bestand.“ oder „Der Verkaufserlös deckt die Kosten nicht.“ (BR-0128); er legt keine Order an und bucht nichts.
2. Das System zeigt die Meldung am Feld Stück und bleibt bei den Angaben.

**Danach:** weiter mit Schritt 2

### A4: Wertpapier nicht im festen Angebot

**Auslöser:** Die ISIN der Seite gehört nicht zum festen Angebot (Schritt 1 oder 4).  
**Ablauf:**

1. Der Dienst antwortet mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“ (BR-0123).
2. Die Seite zeigt die Meldung und den Knopf „Wertpapiere suchen“, der zur Wertpapiersuche (UC-028) führt.

**Danach:** Ende

### A5: Angaben ändern

**Auslöser:** Die Kundin wählt in der Zusammenfassung „Ändern“ (Schritt 5).  
**Ablauf:**

1. Das System zeigt wieder die Angaben der Order mit den bisherigen Werten; es entsteht keine Order.

**Danach:** weiter mit Schritt 2

### A6: Order abgebrochen

**Auslöser:** Die Kundin wählt „Abbrechen“ (Schritt 2 oder 5).  
**Ablauf:**

1. Das System kehrt zum Wertpapierdetail (UC-030) zurück; es entsteht keine Order.

**Danach:** Ende

### A7: Limit beim Bestätigen nicht erreicht

**Auslöser:** Orderart Limit, und der Kurs des aktuellen Takts erreicht das Limit nicht (Schritt 7).  
**Ablauf:**

1. Der Dienst legt die Order mit Status offen an und bucht nichts; er führt sie in einem späteren Kurstakt aus, sobald der Kurs das Limit erreicht, oder setzt sie auf abgelaufen oder abgelehnt (BR-0129).
2. Das System zeigt „Order angenommen.“ mit Stück, Limit und dem letzten Tag der Gültigkeit.

**Danach:** Ende

### A8: Bestätigung wiederholt

**Auslöser:** Die Seite schickt die Bestätigung mit derselben auftragsId ein zweites Mal, etwa nach einem Neuversuch (Schritt 7).  
**Ablauf:**

1. Der Dienst antwortet mit 200 und der bereits erfassten Order in ihrem aktuellen Status, ohne erneut zu buchen (BR-0131); die Seite zeigt „Order ausgeführt.“, wenn sie ausgeführt ist, sonst „Order angenommen.“ mit dem Status.

**Danach:** weiter mit Schritt 8

### A9: Vorschau oder Anlegen scheitern technisch

**Auslöser:** Vorschau oder Anlegen liefern keine der beschriebenen Antworten, etwa weil der Dienst nicht erreichbar ist (Schritt 4 oder 7).  
**Ablauf:**

1. Das System zeigt „Die Order konnte nicht angelegt werden. Bitte versuchen Sie es erneut.“ und bleibt bei den Angaben der Order.

**Danach:** weiter mit Schritt 2

### A10: Keine gültige Sitzung

**Auslöser:** Es besteht keine gültige Sitzung, etwa weil sie abgelaufen ist (Schritt 1, 4 oder 7).  
**Ablauf:**

1. Die Seite /wertpapierorder leitet auf die Anmeldeseite um; Vorschau und Anlegen antworten mit 401 (NFR-001).

**Danach:** Ende

### A11: Kurswert der Order über der Grenze von 250.000 €

**Auslöser:** Der Kurswert der Order übersteigt die Grenze von 250.000 € (Schritt 4 oder 7).  
**Ablauf:**

1. Der Dienst antwortet mit 422 und im Feld fehler mit „Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt.“ und im Feld feld mit stueck (BR-0135); er legt keine Order an und bucht nichts.
2. Das System zeigt die Meldung am Feld Stück und bleibt bei den Angaben.

**Danach:** weiter mit Schritt 2

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor k as Privatkundin
    participant s as Seite /wertpapierorder
    participant d as Online-Banking-Dienst
    k->>s: „Kaufen“ oder „Verkaufen“ im Wertpapierdetail
    s->>d: GET /api/wertpapiere/{isin}, GET /api/konten
    d-->>s: Geld- und Briefkurs, Bestand, Girokonto
    k->>s: Angaben der Order, „Weiter“
    s->>d: POST /api/wertpapierorders/vorschau
    d-->>s: 200 Kurswert, Kosten, Gesamtbetrag
    s-->>k: Zusammenfassung
    k->>s: „Bestätigen“
    s->>d: POST /api/wertpapierorders mit auftragsId
    d->>d: erfassen, ausführen, Depot, Girokonto und Umsatz buchen
    d-->>s: 201 Order ausgeführt oder offen
    s-->>k: „Order ausgeführt.“ oder „Order angenommen.“
```

## Nachbedingungen

### Erfolg

- Die Order ist genau einmal erfasst (BR-0131). Ausgeführt: Depotposition und Saldo des Girokontos sind nach BR-0130 geändert, ein Umsatz ist gebucht (BR-0132). Offen (A7): nichts ist gebucht, bis der Dienst sie ausführt oder ablaufen lässt (BR-0129).

### Fehlschlag

- Keine Order erfasst, Depot und Girokonto unverändert; die Kundin sieht die Meldung zum Grund und bleibt bei den Angaben der Order.

## Geschäftsregeln

### BR-0126: Kurswert, Kosten und Gesamtbetrag der Order

Der Kurs einer Order ist bei Orderart Market beim Kauf der Briefkurs und beim Verkauf der Geldkurs des aktuellen Takts (BR-0125), bei Orderart Limit das Limit. Der Kurswert ist Stück mal Kurs. Die Kosten sind die Orderprovision von 0,25 % des Kurswerts, mindestens 4,90 € und höchstens 29,90 €, plus das Handelsplatzentgelt: Börse 1,50 €, Direkthandel 0,00 €. Der Gesamtbetrag ist beim Kauf Kurswert plus Kosten, beim Verkauf Kurswert minus Kosten. Alle Beträge sind kaufmännisch auf Cent gerundet. Die Vorschau rechnet mit dem Kurs des Takts ihres Aufrufs, das Anlegen mit dem Kurs des Takts der Bestätigung; bei der Ausführung gelten Kurswert, Kosten und Gesamtbetrag zum Ausführungskurs (BR-0129). Beispiel: Kauf Market von 10 Stück zum Briefkurs 176,39 €: Kurswert 1.763,90 €, Orderprovision 4,90 €, Handelsplatzentgelt Börse 1,50 €, Kosten 6,40 €, Gesamtbetrag 1.770,30 €.

### BR-0127: Deckung des Kaufbetrags

Der Gesamtbetrag eines Kaufs übersteigt den verfügbaren Betrag des Girokontos der Kundin, ihres Verrechnungskontos (Saldo plus Dispositionsrahmen, BR-0002), nicht; ein Betrag genau in Höhe des verfügbaren Betrags ist zulässig. Sonst antwortet der Dienst auf Vorschau und Anlegen mit 422, im Feld fehler mit „Der Gesamtbetrag übersteigt den verfügbaren Betrag des Verrechnungskontos.“ und im Feld feld mit stueck, und er legt keine Order an. Offene Kauforders reservieren nichts; bei ihrer Ausführung prüft der Dienst die Deckung erneut (BR-0129).

### BR-0128: Verkaufbarer Bestand und Erlös

Die Stück eines Verkaufs übersteigen den verkaufbaren Bestand nicht: die Stück der Depotposition der Kundin an diesem Wertpapier abzüglich der Stück ihrer offenen Verkaufsorders zu diesem Wertpapier; ohne Position sind es 0 Stück. Sonst antwortet der Dienst mit 422 und im Feld fehler mit „Die Stückzahl übersteigt Ihren verkaufbaren Bestand.“. Außerdem ist der Gesamtbetrag eines Verkaufs größer als 0 € (der Kurswert deckt die Kosten); sonst antwortet der Dienst mit 422 und im Feld fehler mit „Der Verkaufserlös deckt die Kosten nicht.“. In beiden Fällen nennt das Feld feld stueck, und es entsteht keine Order. Der Bestand wird vor dem Erlös geprüft.

### BR-0129: Ausführung und offene Orders

Eine Market-Order führt der Dienst beim Bestätigen ganz aus, beim Kauf zum Briefkurs, beim Verkauf zum Geldkurs des aktuellen Takts; sie gilt nur sofort, ihr Gültigkeitstag ist der heutige Tag. Eine Limit-Kauforder ist ausführbar, sobald der Briefkurs das Limit erreicht oder unterschreitet, eine Limit-Verkaufsorder, sobald der Geldkurs das Limit erreicht oder überschreitet; ausgeführt wird zum dann geltenden Brief- oder Geldkurs, nicht zum Limit. Ist sie beim Bestätigen ausführbar, führt der Dienst sie sofort aus, sonst legt er sie mit Status offen an. Offene Orders prüft der Dienst in jedem Kurstakt (5 Sekunden, BR-0117) in der Reihenfolge ihrer Erfassung: Ist der Gültigkeitstag (Frankfurter Zeit) vorbei, setzt er sie auf abgelaufen; ist sie ausführbar, prüft er Deckung (BR-0127) oder Bestand und Erlös (BR-0128) zum Ausführungskurs und führt sie aus, sonst setzt er sie auf abgelehnt. Abgelaufene und abgelehnte Orders buchen nichts. Teilausführungen gibt es nicht; das Listen und Streichen offener Orders ist nicht Teil dieses Use Case.

### BR-0130: Depot und Girokonto nach der Ausführung

Ein ausgeführter Kauf erhöht die Stück der Depotposition um die Stück der Order und legt die Position an, wenn es sie noch nicht gibt; ihr Einstandskurs ist danach der nach Stück gewichtete Mittelwert aus bisherigem Einstandskurs und Ausführungskurs, ohne Kosten, kaufmännisch auf Cent gerundet. Ein ausgeführter Verkauf mindert die Stück der Position, der Einstandskurs bleibt; bei 0 Stück entfällt die Position. Der Saldo des Girokontos mindert sich beim Kauf um den Gesamtbetrag und erhöht sich beim Verkauf um den Gesamtbetrag; Depotwert (BR-0118) und Gesamtvermögen des Finanzstatus (BR-0001) folgen daraus.

### BR-0131: Genau einmalige Erfassung der Order

Die Seite vergibt je Order eine Auftrags-Kennung auftragsId und schickt sie mit der Bestätigung (Feldregeln der Entität Wertpapierorder). Eine Order wird genau einmal erfasst und höchstens einmal ausgeführt. Trifft die Bestätigung mit einer auftragsId ein, die die Kundin schon verwendet hat, antwortet der Dienst mit 200 und der bereits erfassten Order in ihrem aktuellen Status, mit Ausführungskurs und Ausführungszeitpunkt, falls sie inzwischen ausgeführt ist, und bucht nichts erneut; die Angaben der wiederholten Bestätigung zählen dann nicht. Die auftragsId gilt je Kundin.

### BR-0132: Umsatz einer ausgeführten Wertpapierorder

Bei der Ausführung einer Order bucht der Dienst genau einen Umsatz auf dem Girokonto der Kundin, auch wenn er eine offene Limit-Order erst später ausführt (BR-0129): Buchungstag der Tag der Ausführung, gebuchtAm der Ausführungszeitpunkt, Gegenpartei „Wertpapierkauf“ oder „Wertpapierverkauf“, Verwendungszweck Name des Wertpapiers, Stück und Ausführungskurs in der Form „Quantis Software SE, 10 Stück zu 176,39 €“, Betrag der Gesamtbetrag (beim Kauf negativ, beim Verkauf positiv), Kategorie Sonstiges und Saldo danach der Saldo nach BR-0130. Offene, abgelaufene und abgelehnte Orders erzeugen keinen Umsatz.

### BR-0135: Betragsgrenze von 250.000 Euro für Wertpapierorders

Der Kurswert der Order übersteigt die Grenze von 250.000 € nicht; ein Kurswert genau in Höhe von 250.000 € ist zulässig. Der Kurswert ist Stück mal Kurs (BR-0126), bei Orderart Limit also Stück mal Limit, ohne Kosten, für Kauf und Verkauf gleich. Der Dienst prüft die Grenze in der Vorschau und beim Bestätigen, nach den Feldregeln und vor der Deckung (BR-0127) und dem verkaufbaren Bestand (BR-0128). Sonst antwortet er auf Vorschau und Anlegen mit 422, im Feld fehler mit „Der Kurswert der Order übersteigt die Grenze von 250.000 €. Die Order wird abgelehnt.“ und im Feld feld mit stueck, und er legt keine Order an, auch keine mit Status abgelehnt. Offene Orders führt er weiter nach BR-0129 aus; die Grenze prüft er nur beim Bestätigen gegen den Auftragswert.

## Notizen

Einstieg aus dem Wertpapierdetail (UC-030). Die Seite schätzt Kurswert, Kosten und Gesamtbetrag schon während der Eingabe; maßgeblich sind Vorschau und Anlegen des Dienstes. Orderbuch, Streichen offener Orders, Stop-Orders, Sparpläne, Teilausführungen und Bruchstücke sind nicht Teil dieses Use Case. Akzeptanztests und Lastprofil entstehen in eigenen Test-Stories.
