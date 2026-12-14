# Use Case: Wertpapierdepot ansehen

## Überblick

**Use Case ID:** UC-027  
**Name:** Wertpapierdepot ansehen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin sieht über den Menüpunkt „Depot“ den Wert ihres Wertpapierdepots mit Depotwert, Veränderung heute in Euro und Prozent, Gewinn/Verlust gesamt in Euro und Prozent gegenüber dem Einstandswert und je Position Wertpapier (Name, WKN, ISIN), Stück, Einstandskurs, aktuellen Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und Prozent; die Kurse aktualisieren sich, solange die Seite offen ist, und ein leeres Depot zeigt einen Hinweis mit dem Weg zur Wertpapiersuche.  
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
5. Das System zeigt darunter die Positionen in einer Tabelle mit Wertpapier (Name, WKN, ISIN), Stück, Einstandskurs, aktuellem Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und in Prozent.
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

Die Wertpapiere und Kurse sind Demo-Daten (C-001); einen Börsenanschluss gibt es nicht, und die Kurse bewegen sich im Takt von 5 Sekunden (BR-0117). Im Ausgangsstand führt der Dienst diese Demo-Wertpapiere mit festen Kursen: Siemens AG (WKN 716460, ISIN DE0007164600, Aktie, Kurs 214,35 €, Vortagesschluss 213,39 €) und iShares Core MSCI World (WKN A0RPWH, ISIN IE00B4L5Y983, ETF, Kurs 92,15 €, Vortagesschluss 92,26 €); lena.hoffmann hält 10 Stück Siemens AG zu einem Einstandskurs von 180,00 € und 25 Stück iShares Core MSCI World zu 78,20 €, jonas.weber hält kein Wertpapier, die Lastkunden haben je dieselben Positionen wie lena.hoffmann, damit ein Lasttest volle Depots abruft (PK-190 E1). Daraus ergibt sich für lena.hoffmann der Depotwert 4.447,25 €, die Veränderung heute +6,85 € (+0,15 %) und der Gewinn/Verlust gesamt +692,25 € (+18,44 %). Der Menüpunkt „Depot“ steht im Menü der Anwendung; die Wertpapiersuche und das Wertpapierdetail bekommen in den Stories PK-191 und PK-192 ihren eigenen Menüpunkt und ihre eigene Maske, die Knöpfe „Kaufen“ und „Verkaufen“ gehören zum Detail. Das Depot, seine Positionen und die Kurse liegen nur im Speicher (ADR-002) und gehören zum Ausgangsstand von POST /api/test/reset. Die Oberfläche ruft GET /api/depot und zeigt den Kopf der Seite im Aufbau des Finanzstatus mit seinem Gesamtvermögen (UC-001), die Positionsliste im Aufbau der Umsatzliste (UC-003).
