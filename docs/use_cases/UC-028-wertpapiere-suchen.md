# Use Case: Wertpapiere suchen

## Überblick

**Use Case ID:** UC-028  
**Name:** Wertpapiere suchen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Privatkundin findet im festen Angebot handelbarer Aktien und ETFs ein Wertpapier über Name, WKN oder ISIN und sieht zu jedem Treffer Kurs und Veränderung heute, um sein Detail zu öffnen.  
**Ziele:** Z-19  
**Anforderungen:** NFR-001, NFR-010, C-001

## Vorbedingungen

- Die Privatkundin ist im Online-Banking angemeldet.

## Standardablauf

1. Die Kundin öffnet die Maske Wertpapiersuche (Menüpunkt „Wertpapiersuche“, Seite /wertpapiere).
2. Die Kundin gibt im Suchfeld mindestens zwei Zeichen ein.
3. Das System sucht im festen Angebot handelbarer Aktien und ETFs als Teilzeichenfolge in Name, WKN oder ISIN, ohne Rücksicht auf Groß- und Kleinschreibung und ohne die Randleerzeichen des Suchbegriffs (BR-0119); die Seite ruft dafür GET /api/wertpapiere mit dem Suchbegriff auf.
4. Das System zeigt die Treffer nach Name sortiert, je Treffer Name, Art, WKN, ISIN, aktuellen Kurs und Veränderung heute in Prozent; die Kurse laufen im Takt von 5 Sekunden mit (BR-0117), die Veränderung heute ist gerechnet wie im Depot (BR-0118).
5. Die Kundin öffnet das Wertpapierdetail eines Treffers (PK-192) mit „Öffnen“ oder einem Klick auf die Zeile.

## Alternativabläufe

### A1: Weniger als zwei Zeichen im Suchfeld

**Auslöser:** Im Suchfeld stehen weniger als zwei Zeichen ohne Randleerzeichen (Schritt 2).  
**Ablauf:**

1. Das System zeigt keinen Treffer und den Hinweis „Bitte geben Sie mindestens zwei Zeichen ein.“; die Seite fragt die Schnittstelle nicht ab.

**Danach:** weiter mit Schritt 2

### A2: Kein Treffer

**Auslöser:** Der Suchbegriff passt auf kein Wertpapier des festen Angebots (Schritt 4).  
**Ablauf:**

1. Das System zeigt keinen Treffer und den Hinweis „Kein Wertpapier gefunden.“

**Danach:** weiter mit Schritt 2

### A3: Keine gültige Sitzung

**Auslöser:** Es besteht keine gültige Sitzung, etwa weil sie abgelaufen ist (Schritt 1).  
**Ablauf:**

1. Beim Öffnen der Seite /wertpapiere leitet das System auf die Anmeldeseite um; läuft die Sitzung ab, während die Seite offen ist, antwortet der Dienst auf GET /api/wertpapiere mit 401 und die Seite leitet auf die Anmeldeseite um.

**Danach:** weiter mit Schritt 1

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant ob as Online-Banking
    kundin->>ob: öffnet die Maske Wertpapiersuche
    kundin->>ob: gibt mindestens zwei Zeichen ein
    ob->>ob: GET /api/wertpapiere?q=<Suchbegriff>
    ob-->>kundin: Treffer nach Name sortiert, je Treffer Name, Art, WKN, ISIN, Kurs und Veränderung heute in Prozent
    alt weniger als zwei Zeichen
        ob-->>kundin: Hinweis „Bitte geben Sie mindestens zwei Zeichen ein.“
    else kein Treffer
        ob-->>kundin: Hinweis „Kein Wertpapier gefunden.“
    else keine gültige Sitzung
        ob-->>kundin: 401, die Seite leitet auf die Anmeldeseite um
    end
    kundin->>ob: öffnet das Wertpapierdetail eines Treffers mit „Öffnen“
```

## Nachbedingungen

### Erfolg

- Die Privatkundin sieht die Treffer nach Name sortiert mit Name, Art, WKN, ISIN, Kurs und Veränderung heute in Prozent und kann das Wertpapierdetail öffnen.

## Geschäftsregeln

### BR-0119: Suche in Name, WKN und ISIN

Die Suche findet jedes Wertpapier des festen Angebots handelbarer Aktien und ETFs, dessen Name, WKN oder ISIN den Suchbegriff als Teilzeichenfolge enthält. Groß- und Kleinschreibung zählen nicht, die Randleerzeichen des Suchbegriffs zählen nicht. Die Treffer stehen nach Name sortiert. Der Dienst prüft keine Länge: Ein Suchbegriff, der ohne Randleerzeichen leer ist, ist Teilzeichenfolge jedes Wertpapiers und liefert das ganze Angebot; die Mindestlänge von zwei Zeichen ohne Randleerzeichen prüft die Maske (A1).

## Notizen

Seite /wertpapiere, erreichbar über den Menüpunkt „Wertpapiersuche“; der Knopf in der Maske Depot, der zur Suche führt (UC-027), führt hierher. Die Seite ruft GET /api/wertpapiere mit dem Suchbegriff auf, fragt im Takt von 5 Sekunden nach, solange sie offen ist, und zeigt so denselben Kurs wie das Depot (BR-0117); die Veränderung heute rechnet gegen den Vortagesschluss (BR-0118). Ein Klick auf einen Treffer öffnet das Wertpapierdetail; die Story PK-192 folgt. Die Seite fragt erst ab zwei Zeichen ab; der Dienst selbst nimmt jeden Suchbegriff.
