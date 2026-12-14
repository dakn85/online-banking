# Use Case: Wertpapierdetail ansehen

## Überblick

**Use Case ID:** UC-030  
**Name:** Wertpapierdetail ansehen  
**Bereich:** Depot  
**Primärakteur:** Privatkundin  
**Ziel:** Die Privatkundin sieht zu einem Wertpapier des festen Angebots Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf über einen Tag, eine Woche, einen Monat und ein Jahr und ihren eigenen Bestand, um zu entscheiden, ob sie es kauft oder verkauft.  
**Ziele:** Z-20  
**Anforderungen:** NFR-010, NFR-001

## Vorbedingungen

- Die Privatkundin ist angemeldet.

## Standardablauf

1. Die Privatkundin öffnet in der Trefferliste der Wertpapiersuche das Wertpapierdetail zu einem Wertpapier.
2. Das System ruft GET /api/wertpapiere/{wkn} auf.
3. Das System zeigt Name, Art, WKN, ISIN, Kurs und Veränderung heute des Wertpapiers.
4. Das System zeigt Geldkurs, Briefkurs, Tageshoch und Tagestief (BR-0122).
5. Das System zeigt den Kursverlauf mit den Zeiträumen 1 Tag, 1 Woche, 1 Monat und 1 Jahr und beim Öffnen den Zeitraum 1 Tag.
6. Die Privatkundin wählt einen Zeitraum und das System zeigt den Kursverlauf dieses Zeitraums mit einem Punkt je Schritt (BR-0121).
7. Das System zeigt den Bestand der Privatkundin zu diesem Wertpapier aus ihrem Depot mit Stück, Einstandskurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und Prozent.

## Alternativabläufe

### A1: Wertpapier nicht im festen Angebot

**Auslöser:** Die WKN gehört nicht zum festen Angebot handelbarer Aktien und ETFs (BR-0120). (Schritt 2).  
**Ablauf:**

1. Das System antwortet mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“
2. Die Maske zeigt die Meldung und keine Werte des Wertpapiers.

**Danach:** Abbruch

### A2: Wertpapier nicht im Depot

**Auslöser:** Die Privatkundin hat das Wertpapier nicht in ihrem Depot. (Schritt 7).  
**Ablauf:**

1. Das System zeigt anstelle des Bestands den Hinweis „Sie haben dieses Wertpapier nicht im Depot.“

**Danach:** Ende

## Sequenzdiagramm

```mermaid
actor kundin as Privatkundin
participant ob as Online-Banking
kundin ->> ob: öffnet das Wertpapierdetail zu einem Treffer
ob ->> ob: GET /api/wertpapiere/{wkn}
ob -->> kundin: Wertpapierdetail mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief, Kursverlauf und Bestand
alt WKN nicht im festen Angebot
ob -->> kundin: 404 mit der Meldung
end
```

## Nachbedingungen

### Erfolg

- Die Privatkundin hat Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf der vier Zeiträume und ihren Bestand zu dem Wertpapier gesehen.

### Fehlschlag

- Das Wertpapierdetail wird nicht angezeigt; die Maske zeigt die Meldung zum unbekannten Wertpapier.

## Geschäftsregeln

### BR-0123: Wertpapier nur aus dem festen Angebot

Der Dienst liefert das Wertpapierdetail nur zu einer WKN des festen Angebots handelbarer Aktien und ETFs. Eine unbekannte WKN beantwortet er mit 404 und im Feld fehler mit „Das Wertpapier gehört nicht zum festen Angebot.“

### BR-0124: Auflösung des Kursverlaufs je Zeitraum

Der Dienst liefert den Kursverlauf eines Zeitraums in festen Schritten: für den Zeitraum TAG einen Punkt alle 15 Minuten, für WOCHE einen Punkt je Stunde, für MONAT einen Punkt je Tag, für JAHR einen Punkt je Woche (PK-192 E1). Die Punkte rechnet er aus der Zeit wie die Kurse (BR-0117); gespeichert werden sie nicht.

### BR-0125: Geldkurs, Briefkurs, Tageshoch und Tagestief

Der Dienst leitet Geldkurs, Briefkurs, Tageshoch und Tagestief aus dem simulierten Kursverlauf des Wertpapiers ab. Der Geldkurs liegt nicht über dem Briefkurs. Tageshoch und Tagestief sind der höchste und der niedrigste Kurs des laufenden Kalendertags und umschließen den aktuellen Kurs.

## Notizen

Das Wertpapierdetail folgt dem Muster von UC-027 (Wertpapierdepot ansehen) und UC-028 (Wertpapiere suchen). Geldkurs, Briefkurs, Tageshoch, Tagestief und die Punkte des Kursverlaufs speichert der Dienst nicht; er rechnet sie aus der Zeit wie die Kurse (BR-0117, C-001). Der Aufruf ist GET /api/wertpapiere/{wkn}. Kaufen und Verkaufen sind nicht Teil dieses Use Case.
