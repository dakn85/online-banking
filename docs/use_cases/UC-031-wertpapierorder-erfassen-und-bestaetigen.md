# Use Case: Wertpapierorder erfassen und bestätigen

## Überblick

**Use Case ID:** UC-031  
**Name:** Wertpapierorder erfassen und bestätigen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Privatkundin erfasst zu einem Wertpapier des festen Angebots eine Kauf- oder Verkaufsorder mit Stück, Orderart Market oder Limit, Gültigkeit und Handelsplatz, sieht vor dem Bestätigen Kurswert, Kosten und Gesamtbetrag und bestätigt die Order, die der Dienst ausführt oder offen anlegt.  
**Ziele:** Z-21  
**Anforderungen:** NFR-001, NFR-011, C-001

## Vorbedingungen

- Die Kundin ist angemeldet; es besteht eine gültige Sitzung (NFR-001).
- Die Kundin hat im Wertpapierdetail (UC-030) das Wertpapier des festen Angebots geöffnet und „Kaufen“ oder „Verkaufen“ gewählt.

## Standardablauf

1. Das System öffnet die Seite /wertpapierorder mit Name, ISIN, aktuellem Kurs, Geldkurs und Briefkurs des Wertpapiers (BR-0125), dem Bestand der Kundin an diesem Wertpapier (BR-0118) und dem verfügbaren Betrag ihres Girokontos (BR-0002); die Seite ist mit Kauf oder Verkauf vorbelegt.
2. Die Kundin wählt Orderart Market oder Limit, gibt Stück ein, wählt Gültigkeit und Handelsplatz und bei Orderart Limit den Limitpreis (A1).
3. Die Kundin wählt „Vorschau“.
4. Der Dienst rechnet mit dem Briefkurs beim Kauf und dem Geldkurs beim Verkauf Kurswert, Kosten und Gesamtbetrag (BR-0126) und prüft die Deckung beim Kauf (BR-0127) und Bestand und Erlös beim Verkauf (BR-0128); er legt dabei keine Order an (A2, A3, A4).
5. Das System zeigt Kurswert, Kosten und Gesamtbetrag; solange die Seite offen ist, fragt sie die Vorschau im Takt von 5 Sekunden neu ab (BR-0117).
6. Die Kundin wählt „Bestätigen“.
7. Der Dienst prüft die Angaben mit dem Kurs des Augenblicks der Bestätigung erneut (BR-0126, BR-0127, BR-0128), erfasst die Order genau einmal (BR-0131) und führt sie aus oder legt sie offen an (BR-0129); bei Ausführung bucht er Depot und Girokonto (BR-0130).
8. Das System zeigt das Wertpapierdetail (UC-030) mit dem neuen Bestand und der Meldung „Order ausgeführt.“, bei offener Order die Meldung „Die Order ist offen und noch nicht ausgeführt.“ (A9).

## Alternativabläufe

### A1: Angaben verletzen die Feldregeln

**Auslöser:** Eine Angabe verletzt die Feldregeln der Entität Wertpapierorder im Datenmodell, etwa Stück keine ganze Zahl größer 0 oder bei Orderart Limit ein fehlender Limitpreis (Schritt 2).  
**Ablauf:**

1. Der Dienst antwortet auf die Vorschau mit 400 und im Feld fehler mit der Meldung zum verletzten Feld.
2. Das System zeigt dieselbe Meldung am Feld und keine Vorschau Kurswert, Kosten und Gesamtbetrag.

**Danach:** weiter mit Schritt 2

### A2: Deckung des Kaufbetrags reicht nicht

**Auslöser:** Der Gesamtbetrag des Kaufs übersteigt den verfügbaren Betrag des Girokontos der Kundin (Schritt 4).  
**Ablauf:**

1. Der Dienst antwortet mit 422 und im Feld fehler mit „Der Gesamtbetrag übersteigt den verfügbaren Betrag Ihres Girokontos.“ (BR-0127).
2. Das System zeigt die Meldung und keine Vorschau.

**Danach:** weiter mit Schritt 2

### A3: Bestand beim Verkauf reicht nicht

**Auslöser:** Die Stück des Verkaufs übersteigen die Stück der Depotposition, oder der Kurswert deckt die Kosten nicht (Schritt 4).  
**Ablauf:**

1. Der Dienst antwortet mit 422 und im Feld fehler mit „Sie besitzen nur 3 Stück dieses Wertpapiers.“ (BR-0128) oder mit „Der Verkaufserlös deckt die Kosten nicht.“
2. Das System zeigt die Meldung und keine Vorschau.

**Danach:** weiter mit Schritt 2

### A4: Wertpapier nicht im festen Angebot

**Auslöser:** Die ISIN der Seite gehört nicht zum festen Angebot handelbarer Aktien und ETFs (Schritt 4).  
**Ablauf:**

1. Der Dienst antwortet mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“ (BR-0123).
2. Die Seite zeigt die Meldung und den Knopf „Wertpapiere suchen“, der zur Wertpapiersuche (UC-028) führt.

**Danach:** Abbruch

### A5: Order abgebrochen

**Auslöser:** Die Kundin wählt „Abbrechen“ (Schritt 3).  
**Ablauf:**

1. Das System kehrt zum Wertpapierdetail (UC-030) zurück; es entsteht keine Order.

**Danach:** Abbruch

### A6: Bestätigung wiederholt

**Auslöser:** Die Seite schickt die Bestätigung mit derselben orderId ein zweites Mal ein, etwa nach einem Neuversuch (Schritt 6).  
**Ablauf:**

1. Der Dienst antwortet mit 200 und der bereits erfassten Order, ohne Depot und Girokonto erneut zu buchen (BR-0131).

**Danach:** weiter mit Schritt 8

### A7: Keine gültige Sitzung

**Auslöser:** Es besteht keine gültige Sitzung, etwa weil sie abgelaufen ist (Schritt 1).  
**Ablauf:**

1. Die Seite /wertpapierorder leitet auf die Anmeldeseite um; die Aufrufe antworten mit 401 (NFR-001).

**Danach:** Abbruch

### A8: Bestätigung scheitert technisch

**Auslöser:** Der Aufruf des Anlegens scheitert aus einem anderen Grund als 400, 401, 404 oder 422, etwa mit 500 (Schritt 7).  
**Ablauf:**

1. Das System zeigt „Die Order konnte nicht erfasst werden.“ und bleibt bei den Angaben der Order; die Kundin kann erneut bestätigen.

**Danach:** weiter mit Schritt 2

### A9: Limitpreis nicht erreicht

**Auslöser:** Orderart Limit und der Limitpreis ist mit dem Kurs des Augenblicks der Bestätigung nicht erreicht (Schritt 7).  
**Ablauf:**

1. Der Dienst legt die Order mit Status offen an, führt sie nicht aus und bucht weder Depot noch Girokonto (BR-0129).
2. Die Seite zeigt das Wertpapierdetail (UC-030) mit der Meldung „Die Order ist offen und noch nicht ausgeführt.“

**Danach:** Ende

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor k as Privatkundin
    participant sys as Online-Banking
    k->>sys: „Kaufen“ oder „Verkaufen“ im Wertpapierdetail
    sys->>sys: GET /api/wertpapiere/{isin} und GET /api/depot für Kurs und Bestand
    sys-->>k: Seite /wertpapierorder mit Kurs, Bestand und verfügbarem Betrag
    k->>sys: Angaben der Order und „Vorschau“
    sys->>sys: POST /api/wertpapierorders/vorschau
    sys-->>k: Kurswert, Kosten, Gesamtbetrag
    k->>sys: „Bestätigen“
    sys->>sys: POST /api/wertpapierorders
    sys->>sys: Order ausgeführt, Depotposition und Saldo des Girokontos gebucht
    sys-->>k: Wertpapierdetail mit neuem Bestand und Meldung „Order ausgeführt.“
```

## Nachbedingungen

### Erfolg

- Die Order ist mit Status ausgeführt erfasst und genau einmal gebucht (BR-0131); Depotposition und Saldo des Girokontos sind nach BR-0130 geändert, das Wertpapierdetail zeigt den neuen Bestand und „Order ausgeführt.“.
- Bei nicht erreichtem Limitpreis (A9) gilt stattdessen: Die Order ist mit Status offen erfasst, Depot und Girokonto sind unverändert, die Seite zeigt „Die Order ist offen und noch nicht ausgeführt.“.

### Fehlschlag

- Keine Order erfasst, Depot und Girokonto unverändert; die Kundin sieht die Meldung zum Grund und bleibt bei den Angaben der Order.

## Geschäftsregeln

### BR-0126: Umsatz einer ausgeführten Wertpapierorder

Führt der Dienst eine Wertpapierorder aus, bucht er beim Ausführen genau einen Umsatz auf dem Girokonto der Kundin, auch wenn er eine offene Limit-Order erst später ausführt (BR-0129). Buchungstag ist der Tag der Ausführung, gebuchtAm der Ausführungszeitpunkt in UTC, Gegenpartei „Wertpapierkauf“ beim Kauf und „Wertpapierverkauf“ beim Verkauf, Verwendungszweck der Name des Wertpapiers, die Stück und der Ausführungskurs in der Form „Quantis Software SE, 10 Stück zu 176,39 €“, Betrag der Gesamtbetrag der Order (beim Kauf negativ, beim Verkauf positiv), Kategorie „Sonstiges“ und Saldo danach der nach BR-0130 geänderte Saldo des Girokontos. Ein zweiter Umsatz für dieselbe Order entsteht nicht (BR-0131); eine Order mit Status offen, abgelaufen oder abgelehnt erzeugt keinen Umsatz.

### BR-0127: Deckung des Kaufbetrags

Der Gesamtbetrag eines Kaufs übersteigt den verfügbaren Betrag des Girokontos der Kundin (BR-0002) nicht. Sonst legt der Dienst keine Order an, bucht nichts und antwortet auf Vorschau und Anlegen mit 422 und im Feld fehler mit „Der Gesamtbetrag übersteigt den verfügbaren Betrag Ihres Girokontos.“. Auch für einen offen angelegten Kauf (BR-0129) prüft der Dienst die Deckung.

### BR-0128: Bestand und Erlös beim Verkauf

Die Stück eines Verkaufs übersteigen die Stück der Depotposition der Kundin an diesem Wertpapier nicht; hat sie das Wertpapier nicht im Depot, sind es 0 Stück. Außerdem ist der Gesamtbetrag des Verkaufs größer als 0, der Kurswert deckt also die Kosten. Sonst legt der Dienst keine Order an, bucht nichts und antwortet auf Vorschau und Anlegen mit 422 und im Feld fehler mit „Sie besitzen nur 3 Stück dieses Wertpapiers.“, mit der Zahl der vorhandenen Stück, oder mit „Der Verkaufserlös deckt die Kosten nicht.“.

### BR-0129: Ausführung der Order

Bei Orderart Market führt der Dienst die Order im Augenblick der Bestätigung ganz aus, beim Kauf zum Briefkurs und beim Verkauf zum Geldkurs. Bei Orderart Limit führt er sie ganz aus, wenn der Limitpreis den Kurs erreicht, beim Kauf also der Briefkurs den Limitpreis nicht übersteigt, beim Verkauf der Geldkurs ihn nicht unterschreitet, und zwar wieder zum Briefkurs beim Kauf und zum Geldkurs beim Verkauf; sonst legt er die Order mit Status offen an. Teilausführungen gibt es nicht. Eine offene Order führt keine Stelle aus; sie zu listen und zu streichen ist nicht Teil dieses Use Case.

### BR-0130: Depot und Girokonto nach der Ausführung

Ein ausgeführter Kauf erhöht die Stück der Depotposition um die Stück der Order und legt die Position an, wenn es sie noch nicht gibt; der Einstandskurs der Position ist danach der gewichtete Mittelwert aus bisherigen Stück mal bisherigem Einstandskurs und dem Kurswert der Order, geteilt durch die neuen Stück, kaufmännisch auf Cent gerundet. Ein ausgeführter Verkauf mindert die Stück der Position; bei 0 Stück entfällt die Position; der Einstandskurs bleibt unverändert. Der Saldo des Girokontos mindert sich beim Kauf um den Gesamtbetrag und erhöht sich beim Verkauf um den Gesamtbetrag; das Gesamtvermögen des Finanzstatus folgt daraus nach BR-0001. Kurswert, Kosten, Gesamtbetrag und Kurs der Order bleiben danach unverändert gespeichert.

### BR-0131: Genau einmalige Ausführung der Order

Die Seite vergibt je Order eine orderId (1 bis 36 Zeichen) und schickt sie mit der Bestätigung. Eine Order wird genau einmal ausgeführt oder offen angelegt. Trifft die Bestätigung mit einer schon erfassten orderId erneut ein, antwortet der Dienst mit 200 und der bereits erfassten Order und bucht weder Depot noch Girokonto erneut; eine andere Order mit derselben orderId legt er nicht an.

## Notizen

Einstieg aus dem Wertpapierdetail (UC-030). Orderbuch, Streichen offener Orders, Stop-Orders, Sparpläne, Teilausführungen und Bruchstücke sind nicht Teil dieses Use Case. Akzeptanztests entstehen in eigenen Test-Stories. Aus dem Bestand CardDemo (Mainframe) ist keine Regelstelle übernommen: der Bestand kennt Karten, Konten und Kunden, kein Wertpapiergeschäft.
