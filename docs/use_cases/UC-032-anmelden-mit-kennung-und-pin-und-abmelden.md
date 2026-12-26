# Use Case: Anmelden mit Kennung und PIN und abmelden

## Überblick

**Use Case ID:** UC-032  
**Name:** Anmelden mit Kennung und PIN und abmelden  
**Bereich:** Anmeldung  
**Primärakteur:** Privatkundin  
**Ziel:** Die Kundin meldet sich mit ihrer Kennung und ihrer PIN am Online-Banking an, sieht danach nur ihre eigenen Konten und meldet sich wieder ab; danach ist die Anmeldeseite zu sehen.  
**Ziele:** Z-4, Z-22  
**Anforderungen:** NFR-001, C-001

## Vorbedingungen

- Die Kundin hat eine Kennung und eine PIN der Aventa Bank (Demo-Kunden, C-001).

## Standardablauf

1. Die Kundin öffnet das Online-Banking; ohne gültige Sitzung zeigt das System die Anmeldeseite mit den Feldern „Kennung“ und „PIN“ und dem Knopf „Anmelden“.
2. Die Kundin gibt ihre Kennung und ihre PIN ein und wählt „Anmelden“.
3. Das System ruft POST /api/anmeldung mit Kennung und PIN auf; die Kennung zählt ohne führende und folgende Leerzeichen und ohne Rücksicht auf Groß- und Kleinschreibung.
4. Das System legt die Sitzung der Kundin an und setzt das Cookie aventa_sitzung (HttpOnly, SameSite Lax, Pfad /).
5. Das System zeigt den Finanzstatus der angemeldeten Kundin (UC-001); der Rahmen zeigt ihren Namen und auf allen Seiten den Knopf „Abmelden“.
6. Die Kundin sieht ihre Konten und wählt auf der Seite, auf der sie gerade ist, „Abmelden“.
7. Das System ruft POST /api/abmeldung auf; der Dienst beendet die Sitzung und löscht das Cookie.
8. Das System zeigt die Anmeldeseite; danach führen geschützte Seiten nur auf die Anmeldeseite, und geschützte Endpunkte antworten mit Status 401 (BR-0134).

## Alternativabläufe

### A1: Anmeldung abgewiesen

**Auslöser:** Kennung unbekannt oder PIN falsch, auch bei leerer Eingabe oder einer PIN, die nicht fünfstellig ist (BR-0133). (Schritt 2).  
**Ablauf:**

1. Der Dienst antwortet auf POST /api/anmeldung mit Status 401 und der Meldung „Kennung oder PIN ist falsch.“; er sagt nicht, was nicht stimmt.
2. Das System legt keine Sitzung an und lässt die Anmeldeseite stehen; die Anmeldung meldet „Kennung oder PIN ist falsch.“.
3. Die Kundin korrigiert Kennung oder PIN; der Ablauf geht bei Schritt 2 weiter, oder sie bricht ab.

**Danach:** weiter mit Schritt 2

### A2: Abmelden ohne gültige Sitzung

**Auslöser:** Die Kundin wählt „Abmelden“, während keine gültige Sitzung mehr besteht, etwa weil sie sich in einem anderen Fenster schon abgemeldet hat (BR-0134). (Schritt 7).  
**Ablauf:**

1. Der Dienst antwortet auf POST /api/abmeldung auch ohne oder mit abgelaufener Sitzung mit Status 204 und ändert nichts (BR-0134).
2. Das System zeigt die Anmeldeseite.

**Danach:** Ende

## Sequenzdiagramm

```mermaid
sequenceDiagram
    actor kundin as Privatkundin
    participant banking as Online-Banking
    kundin->>banking: Anmeldeseite öffnen und Kennung und PIN eingeben
    banking->>banking: POST /api/anmeldung
    alt Kennung unbekannt oder PIN falsch
        banking-->>kundin: 401 „Kennung oder PIN ist falsch.“, Anmeldeseite bleibt
    else Kennung und PIN passen
        banking-->>kundin: 200, Sitzung und Cookie aventa_sitzung, Finanzstatus (UC-001)
        kundin->>banking: „Abmelden“ wählen
        banking->>banking: POST /api/abmeldung
        banking-->>kundin: 204, Sitzung beendet, Anmeldeseite
    end
```

## Nachbedingungen

### Erfolg

- Die Kundin war mit ihrer Sitzung angemeldet und hat nur ihre eigenen Konten gesehen; nach der Abmeldung ist die Sitzung beendet, das Cookie gelöscht und die Anmeldeseite zu sehen.

### Fehlschlag

- Bei abgewiesener Anmeldung wurde keine Sitzung angelegt und keine geschützte Seite gezeigt; die Anmeldeseite bleibt zu sehen.

## Geschäftsregeln

### BR-0133: Falsche PIN wird abgewiesen

Passt die eingegebene Kennung und PIN nicht zu einer Kundin, lehnt der Dienst die Anmeldung ab: Er antwortet auf POST /api/anmeldung mit Status 401 und der Meldung „Kennung oder PIN ist falsch.“, legt keine Sitzung an und sagt nicht, was nicht stimmt. So beantwortet er auch eine leere Eingabe und eine PIN, die nicht fünfstellig ist. Die Anmeldeseite bleibt stehen, und die Kundin kann es erneut versuchen; eine Sperre des Zugangs nach mehreren Fehlversuchen gibt es nicht.

### BR-0134: Nach dem Abmelden ist die Anmeldeseite zu sehen

Bei der Abmeldung beendet der Dienst die Sitzung aus dem Cookie aventa_sitzung und löscht das Cookie; das System zeigt die Anmeldeseite ohne weitere Meldung. Danach führen geschützte Seiten nur auf die Anmeldeseite, und geschützte Endpunkte antworten mit Status 401 (NFR-001). POST /api/abmeldung antwortet auch ohne oder mit abgelaufener Sitzung mit Status 204 und ändert nichts.

## Notizen

Die Anmeldung und die Abmeldung kann die Anwendung bereits; der Use Case beschreibt sie nachträglich. Die Sitzung liegt nur im Speicher (ADR-002) und wird nicht als Entität geführt; Kennung und PIN sind keine Attribute der Entität Kunde, die Demo-Kundin ist über ihre Kennung und ihre PIN angemeldet (C-001). Den Knopf „Abmelden“ zeigt der Rahmen der Oberfläche auf allen Seiten der angemeldeten Kundin; seinen Inhalt liefert GET /api/sitzung. Nicht Teil dieses Use Case sind das Zurücksetzen der PIN, eine Sperre des Zugangs nach mehreren Fehlversuchen, ein Sitzungs-Timeout mit automatischer Abmeldung, die Registrierung neuer Kundinnen und eine Protokollierung der Anmeldungen.
