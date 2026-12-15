# Use Case: Wertpapierdepot ansehen

## Überblick

**Use Case ID:** UC-027  
**Name:** Wertpapierdepot ansehen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin sieht über den Menüpunkt „Depot“ den Wert ihres Wertpapierdepots mit Depotwert, Veränderung heute in Euro und Prozent, Gewinn/Verlust gesamt in Euro und Prozent gegenüber dem Einstandswert und je Position Wertpapier (Name, Art, WKN, ISIN), Stück, Einstandskurs, aktuellen Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und Prozent; die Kurse aktualisieren sich, solange die Seite offen ist, und ein leeres Depot zeigt einen Hinweis mit dem Weg zur Wertpapiersuche.  
**Ziele:** Z-18  
**Anforderungen:** NFR-001, NFR-010, C-001

## Vorbedingungen

- Die Kundin ist angemeldet, es gibt eine gültige Sitzung (NFR-001).
- Jede Kundin hat ein Wertpapierdepot; sein Verrechnungskonto ist ihr Girokonto (BR-0116).

## Standardablauf

1. Die Kundin wählt im Menü der Anwendung den Menüpunkt „Depot“.
2. Das System ruft GET /api/depot ab und liest damit das Wertpapierdepot der angemeldeten Kundin mit seinen Positionen und den aktuellen Kursen (Demo-Daten, C-001, BR-0116).
3. Das System berechnet Depotwert, Veränderung heute in Euro und Prozent und Gewinn/Verlust gesamt in Euro und Prozent aus den Positionen und den Kursen (BR-0118).
4. Das System zeigt oben den Depotwert in Euro, die Veränderung heute in Euro und in Prozent und den Gewinn/Verlust gesamt in Euro und in Prozent gegenüber dem Einstandswert.
5. Das System zeigt darunter die Positionen in einer Tabelle mit Wertpapier (Name, Art, WKN, ISIN), Stück, Einstandskurs, aktuellem Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und in Prozent; die ganze Zeile einer Position und der Knopf „Öffnen“ in der Zeile führen ins Wertpapierdetail dieses Wertpapiers, wie ein Treffer der Wertpapiersuche (UC-028 Schritt 5); diesen Fall beschreibt A3.
6. Die Kundin liest Depotwert, Veränderung heute und Gewinn/Verlust ab.
7. Solange die Seite offen ist, ruft das System GET /api/depot im Takt von 5 Sekunden erneut ab und zeigt mit den neuen Kursen die neu berechneten Werte (BR-0117).

## Alternativabläufe

### A1: Nicht angemeldet

**Auslöser:** Es gibt keine gültige Sitzung, beim Öffnen der Seite (Schritt 1) oder bei einem Abruf nach Schritt 7 (Antwort 401). (Schritt 1).  
**Ablauf:**

1. Das System leitet auf die Anmeldeseite um; der Dienst beantwortet GET /api/depot mit Status 401 (BR-0116).
2. Die Kundin meldet sich an; danach beginnt der Standardablauf erneut, oder sie bricht ab.

**Danach:** weiter mit Schritt 1

### A2: Leeres Depot

**Auslöser:** Das Depot der angemeldeten Kundin hat keine Position. (Schritt 5).  
**Ablauf:**

1. Das System zeigt den Depotwert 0,00 €, die Veränderung heute 0,00 € und 0,00 % und den Gewinn/Verlust gesamt 0,00 € und 0,00 % und keine Zeile.
2. Das System zeigt den Hinweis „Ihr Depot ist leer.“ und den Knopf „Wertpapiere suchen“, der die Wertpapiersuche öffnet (eigene Story PK-191).

**Danach:** weiter mit Schritt 7

### A3: Position anklicken und ins Wertpapierdetail wechseln

**Auslöser:** Die Kundin klickt im Depot auf eine beliebige Stelle der Zeile einer Position oder wählt in der Zeile den Knopf „Öffnen“ (Schritt 5).  
**Ablauf:**

1. Die Seite /wertpapier öffnet sich mit der ISIN dieser Position, ohne Umweg über die Wertpapiersuche, und zeigt das Wertpapierdetail dieses Wertpapiers mit Kurs, Kursverlauf und eigenem Bestand (UC-030).

**Danach:** Ende

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant banking as Online-Banking
    kundin->>banking: Menüpunkt „Depot“ wählen
    banking->>banking: GET /api/depot
    banking-->>kundin: Depotwert, Veränderung heute, Gewinn/Verlust gesamt, Positionen
    loop alle 5 Sekunden, solange die Seite offen ist
        banking->>banking: GET /api/depot
        banking-->>kundin: aktuelle Kurse und neu berechnete Werte
    end
    alt keine gültige Sitzung
        banking-->>kundin: Umleitung auf die Anmeldeseite
    end
```

## Nachbedingungen

### Erfolg

- Depotwert, Veränderung heute in Euro und Prozent, Gewinn/Verlust gesamt in Euro und Prozent und die Positionen des Depots sind zu sehen; die angezeigten Kurse sind der Stand des letzten Abrufs im Takt von 5 Sekunden.

### Fehlschlag

- Ohne gültige Sitzung wurde kein Depot gezeigt; die Anmeldeseite ist zu sehen.

## Geschäftsregeln

### BR-0116: Depot der angemeldeten Kundin

Jede Kundin hat genau ein Wertpapierdepot; sein Verrechnungskonto ist ihr Girokonto. Der Dienst liefert das Depot nur der angemeldeten Kundin; eine Kennung des Depots im Aufruf gibt es nicht. Ohne gültige Sitzung antwortet er auf GET /api/depot mit 401, und die Seite leitet auf die Anmeldeseite um. Das Wertpapierdepot, die Wertpapiersuche und das Wertpapierdetail sind nur mit gültiger Sitzung erreichbar.

### BR-0117: Demo-Kurse und Test-Reset

Der Dienst führt Wertpapiere und Kurse als Demo-Daten (C-001); einen Börsenanschluss gibt es nicht. Er bewegt alle Kurse in festem Takt von 5 Sekunden; jede offene Seite fragt im selben Takt ab und sieht denselben Kurs wie alle anderen. Im Testbetrieb setzt POST /api/test/reset die Kurse auf ihren festen Ausgangsstand und hält sie an; ohne weiteren Reset bewegen sie sich nach 15 Minuten wieder.

### BR-0118: Depotwert, Veränderung heute und Gewinn/Verlust

Der Kurswert einer Position ist Stück mal aktueller Kurs des Wertpapiers; der Depotwert ist die Summe der Kurswerte aller Positionen. Die Veränderung heute einer Position ist ihr aktueller Kurs minus ihrem Vortagesschluss; in Prozent bezieht sie sich auf den Vortagesschluss. Die Veränderung heute des Depots ist in Euro die Summe der Veränderungen heute seiner Positionen, in Prozent bezogen auf den Depotwert zu den Vortagesschlüssen. Der Gewinn/Verlust einer Position ist aktueller Kurs minus Einstandskurs, mal Stück; in Prozent bezieht er sich auf den Einstandswert der Position, also Stück mal Einstandskurs. Der Gewinn/Verlust gesamt des Depots ist in Euro die Summe der Gewinn/Verluste seiner Positionen, in Prozent bezogen auf den Einstandswert aller Positionen.

## Notizen

Die Wertpapiere und Kurse sind Demo-Daten (C-001); einen Börsenanschluss gibt es nicht, und die Kurse bewegen sich im Takt von 5 Sekunden (BR-0117). Das feste Angebot handelbarer Aktien und ETFs mit dem Ausgangsstand der Kurse, wie ihn der Test-Reset setzt (Namen und Kennungen sind erfunden):

| Wertpapier | WKN | ISIN | Art | Kurs | Vortagesschluss |
|---|---|---|---|---|---|
| Nordwind Energie AG | NWE100 | DE000NWE1001 | Aktie | 24,86 € | 24,31 € |
| Elbtal Maschinenbau AG | EMB250 | DE000EMB2500 | Aktie | 87,40 € | 88,12 € |
| Helvara Pharma AG | HPH310 | DE000HPH3100 | Aktie | 318,55 € | 321,40 € |
| Quantis Software SE | QSW420 | DE000QSW4204 | Aktie | 176,30 € | 173,85 € |
| Rheinkraft Chemie AG | RKC530 | DE000RKC5301 | Aktie | 52,18 € | 52,64 € |
| Baltica Logistik AG | BLG640 | DE000BLG6401 | Aktie | 38,92 € | 38,40 € |
| Isarwerk Automobil AG | IWA750 | DE000IWA7504 | Aktie | 94,66 € | 95,20 € |
| Alpenblick Versicherung AG | AVS970 | DE000AVS9707 | Aktie | 241,10 € | 239,75 € |
| Atlas Welt Aktien UCITS ETF | ATW010 | IE000ATW0109 | ETF | 98,42 € | 97,96 € |
| Atlas Europa 600 UCITS ETF | ATE020 | IE000ATE0200 | ETF | 52,37 € | 52,61 € |
| Atlas Schwellenländer UCITS ETF | ATS030 | IE000ATS0303 | ETF | 31,08 € | 30,85 € |
| Atlas Deutschland 40 UCITS ETF | ATD040 | IE000ATD0409 | ETF | 164,20 € | 163,05 € |

Im Ausgangsstand hält lena.hoffmann in dieser Reihenfolge 60 Stück Atlas Welt Aktien UCITS ETF zu einem Einstandskurs von 81,25 €, 12 Stück Quantis Software SE zu 142,80 €, 150 Stück Nordwind Energie AG zu 27,40 € und 5 Stück Helvara Pharma AG zu 289,00 €; jonas.weber hält kein Wertpapier, die Lastkunden haben je dieselben Positionen wie lena.hoffmann, damit ein Lasttest volle Depots abruft (PK-190 E1). Daraus ergibt sich für lena.hoffmann bei den Ausgangskursen der Depotwert 13.342,55 €, die Veränderung heute +125,25 € (+0,95 %) und der Gewinn/Verlust gesamt +1.198,95 € (+9,87 %); die Position Nordwind Energie AG steht mit -381,00 € (-9,27 %) im Verlust, Helvara Pharma AG heute mit -0,89 % im Minus. Der Menüpunkt „Depot“ steht im Menü der Anwendung; die Wertpapiersuche und das Wertpapierdetail bekommen in den Stories PK-191 und PK-192 ihren eigenen Menüpunkt und ihre eigene Maske, die Knöpfe „Kaufen“ und „Verkaufen“ gehören zum Detail. Depot und Positionen liegen dort, wo der Dienst die Konten führt (ADR-002), die Kurse rechnet er selbst; beides gehört zum Ausgangsstand von POST /api/test/reset. Die Oberfläche ruft GET /api/depot und zeigt den Kopf der Seite im Aufbau des Finanzstatus mit seinem Gesamtvermögen (UC-001), die Positionsliste im Aufbau der Umsatzliste (UC-003).
