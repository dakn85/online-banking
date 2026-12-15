# Use Case: Wertpapierdetail ansehen

## Überblick

**Use Case ID:** UC-030  
**Name:** Wertpapierdetail ansehen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Privatkundin sieht zu einem Wertpapier des festen Angebots Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf über einen Tag, eine Woche, einen Monat und ein Jahr und ihren eigenen Bestand, um zu entscheiden, ob sie es kauft oder verkauft.  
**Ziele:** Z-20  
**Anforderungen:** NFR-001, NFR-010, C-001

## Vorbedingungen

- Die Privatkundin ist im Online-Banking angemeldet.

## Standardablauf

1. Die Kundin öffnet das Wertpapierdetail eines Wertpapiers über einen Treffer der Wertpapiersuche (UC-028) oder über die Zeile einer Position im Depot (UC-027 A3); die Seite /wertpapier zeigt das Wertpapier mit dessen ISIN.
2. Das System ruft GET /api/wertpapiere/{isin} auf.
3. Das System zeigt Name, Art, WKN, ISIN, den aktuellen Kurs und die Veränderung heute in Euro und Prozent gegenüber dem Vortagesschluss (BR-0118).
4. Das System zeigt Geldkurs, Briefkurs, Tageshoch, Tagestief und Vortagesschluss (BR-0125).
5. Das System ruft GET /api/wertpapiere/{isin}/kursverlauf für den Zeitraum 1T auf und zeigt den Kursverlauf der letzten 24 Stunden mit dem Vortagesschluss als Bezugslinie (BR-0124).
6. Die Kundin wählt einen anderen Zeitraum (1T, 1W, 1M oder 1J), und das System zeigt den Kursverlauf dieses Zeitraums (BR-0124).
7. Das System zeigt den Bestand der Kundin an diesem Wertpapier mit Stück, Einstandskurs, Kurswert und Gewinn/Verlust in Euro und Prozent, gerechnet wie im Depot (BR-0118).
8. Solange die Seite offen ist, fragt sie Kurs, Kennzahlen, Bestand und den Kursverlauf des gewählten Zeitraums im Takt von 5 Sekunden neu ab (BR-0117).

## Alternativabläufe

### A1: Wertpapier nicht im festen Angebot

**Auslöser:** Die ISIN gehört nicht zum festen Angebot handelbarer Aktien und ETFs (Schritt 2).  
**Ablauf:**

1. Der Dienst antwortet mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“ (BR-0123).
2. Die Seite zeigt die Meldung ohne Werte eines Wertpapiers und den Knopf „Wertpapiere suchen“, der zur Wertpapiersuche führt.

**Danach:** Abbruch

### A2: Wertpapier nicht im Depot

**Auslöser:** Die Kundin hat das Wertpapier nicht in ihrem Depot (Schritt 7).  
**Ablauf:**

1. Der Dienst liefert den Bestand als null, und die Seite zeigt anstelle des Bestands den Hinweis „Sie haben dieses Wertpapier nicht im Depot.“

**Danach:** weiter mit Schritt 8

### A3: Ungültiger Zeitraum

**Auslöser:** Der Aufruf des Kursverlaufs nennt einen anderen Zeitraum als 1T, 1W, 1M oder 1J (Schritt 5).  
**Ablauf:**

1. Der Dienst antwortet mit 400 und im Feld fehler mit „Der Zeitraum muss 1T, 1W, 1M oder 1J sein.“ (BR-0124).

**Danach:** Abbruch

### A4: Kursverlauf nicht abrufbar

**Auslöser:** Der Abruf des Kursverlaufs scheitert technisch, etwa weil der Dienst kurz nicht erreichbar ist; ein 404 kommt hier nicht vor, weil das Wertpapier in Schritt 2 gefunden wurde (Schritt 5).  
**Ablauf:**

1. Die Seite zeigt den zuletzt gezeigten Verlauf weiter, beim ersten Abruf eine leere Fläche, und fragt im nächsten Takt erneut ab; die übrigen Werte bleiben sichtbar.

**Danach:** weiter mit Schritt 6

### A5: Keine gültige Sitzung

**Auslöser:** Es besteht keine gültige Sitzung, etwa weil sie abgelaufen ist (Schritt 1).  
**Ablauf:**

1. Die Seite /wertpapier leitet auf die Anmeldeseite um; GET /api/wertpapiere/{isin} und der Kursverlauf antworten mit 401, und eine offene Seite wechselt zur Anmeldeseite (NFR-001).

**Danach:** Abbruch

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant ob as Online-Banking
    kundin->>ob: öffnet das Wertpapierdetail eines Treffers
    ob->>ob: GET /api/wertpapiere/{isin}
    ob->>ob: GET /api/wertpapiere/{isin}/kursverlauf?zeitraum=1T
    ob-->>kundin: Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief, Kursverlauf und Bestand
    kundin->>ob: wählt einen anderen Zeitraum
    ob-->>kundin: Kursverlauf des Zeitraums
    alt Wertpapier nicht im festen Angebot
        ob-->>kundin: 404 mit der Meldung
    else Wertpapier nicht im Depot
        ob-->>kundin: Hinweis statt des Bestands
    end
```

## Nachbedingungen

### Erfolg

- Die Privatkundin sieht Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief, Vortagesschluss, den Kursverlauf des gewählten Zeitraums und ihren Bestand an dem Wertpapier.

### Fehlschlag

- Die Seite zeigt keine Werte eines Wertpapiers, nur die Meldung zum unbekannten Wertpapier.

## Geschäftsregeln

### BR-0123: Wertpapier nur aus dem festen Angebot

Der Dienst liefert Wertpapierdetail und Kursverlauf nur zu einer ISIN des festen Angebots handelbarer Aktien und ETFs; Groß- und Kleinschreibung der ISIN zählen nicht. Eine andere ISIN beantwortet er mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“

### BR-0124: Auflösung des Kursverlaufs je Zeitraum

Der Kursverlauf eines Zeitraums ist eine Folge von Punkten aus Zeit und Kurs, ältester Punkt zuerst; der letzte Punkt ist immer der aktuelle Takt mit dem aktuellen Kurs. Jeder Zeitraum deckt genau seine Länge ab und endet mit dem aktuellen Kurs. 1T: ein Punkt alle 15 Minuten der letzten 24 Stunden. 1W: ein Punkt zu jeder vollen Stunde der letzten 7 Tage. 1M: der Kurs zu Beginn jedes der letzten 30 Tage und des heutigen Tags. 1J: der Kurs zu Beginn jedes siebten Tags der letzten 52 Wochen. Ohne Angabe gilt 1T; einen anderen Zeitraum beantwortet der Dienst mit 400 und im Feld fehler mit „Der Zeitraum muss 1T, 1W, 1M oder 1J sein.“ Ein Tag beginnt um 0 Uhr in Frankfurt; gezählt werden Kalendertage, denn die Demo-Kurse bewegen sich an jedem Tag und einen Börsenkalender gibt es nicht (C-001). Die Punkte, auch die vor dem heutigen Tag, rechnet der Dienst mit derselben Kursbewegung aus der Zeit wie den aktuellen Kurs (BR-0117); gespeichert werden sie nicht.

### BR-0125: Geldkurs, Briefkurs, Tageshoch und Tagestief

Geld- und Briefkurs liegen symmetrisch um den Kurs: Die halbe Spanne beträgt bei Aktien 0,05 % und bei ETFs 0,025 % des Kurses, kaufmännisch auf Cent gerundet und mindestens 0,01 €; der Geldkurs ist der Kurs minus die halbe Spanne, mindestens aber 0,01 €, der Briefkurs der Kurs plus die halbe Spanne. Tageshoch und Tagestief sind der höchste und der niedrigste Kurs aller Takte seit Beginn des Handelstags (0 Uhr in Frankfurt), der Kurs zu Beginn des Handelstags eingeschlossen; sie umschließen damit den aktuellen Kurs. Der Vortagesschluss ist der Kurs zu Beginn des Handelstags (BR-0118).

## Notizen

Das Wertpapierdetail folgt dem Muster von UC-027 (Wertpapierdepot ansehen) und UC-028 (Wertpapiere suchen): Geldkurs, Briefkurs, Tageshoch, Tagestief und die Punkte des Kursverlaufs speichert der Dienst nicht, er rechnet sie aus der Zeit wie die Kurse (BR-0117, C-001); nach dem Test-Reset stehen sie 15 Minuten auf dem Ausgangsstand. Der Kursverlauf hat einen eigenen Aufruf je Zeitraum, damit die Seite im Takt nur den gezeigten Zeitraum abfragt. „Zurück“ führt zur Wertpapiersuche. „Kaufen“ und „Verkaufen“ im Kopf des Details führen zur Wertpapierorder (UC-031) mit vorbelegter Richtung; „Verkaufen“ ist nur mit eigenem Bestand wählbar und sonst gesperrt mit dem Hinweis „Sie haben dieses Wertpapier nicht im Depot.“.
