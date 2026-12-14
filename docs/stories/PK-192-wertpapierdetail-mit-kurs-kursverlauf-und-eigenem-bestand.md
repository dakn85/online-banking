# PK-192: Wertpapierdetail mit Kurs, Kursverlauf und eigenem Bestand

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich zu einem Wertpapier des festen Angebots Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf über einen Tag, eine Woche, einen Monat und ein Jahr und meinen eigenen Bestand sehen, damit ich entscheiden kann, ob ich es kaufe oder verkaufe.

## Herkunft

Story PK-190 „Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen“.

## Nicht im Scope

Ordererfassung mit „Kaufen“ und „Verkaufen“; Kursaktualisierung, solange das Wertpapierdetail offen ist; Kurshistorie über ein Jahr hinaus; Benachrichtigungen zu Kursänderungen; Aufruf des Details aus der Maske Depot; Merkzettel, Suche oder Sortierung im Detail; weitere Kennzahlen wie Eröffnungskurs, 52-Wochen-Hoch oder Umsatz.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Wertpapier des festen Angebots mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, Kursverlauf und eigenem Bestand | Neu | Endpunkt neu |
| Wertpapierdetail | Neu | Schema neu |
| Kursverlaufspunkt | Neu | Schema neu, Entität neu |
| Wertpapier | Geändert | Attribut geldkurs neu, Attribut briefkurs neu, Attribut tageshoch neu, und 2 weitere |
| UC-030 Wertpapierdetail ansehen | Neu | Use Case neu |
| BR-0123 Wertpapier nur aus dem festen Angebot | Neu | Neu in UC-030 |
| BR-0124 Auflösung des Kursverlaufs je Zeitraum | Neu | Neu in UC-030 |
| BR-0125 Geldkurs, Briefkurs, Tageshoch und Tagestief | Neu | Neu in UC-030 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/wertpapierdetail.spec`: Das Wertpapierdetail zeigt den eigenen Bestand der Kundin
- `acceptance/specs/wertpapierdetail.spec`: Das Wertpapierdetail zeigt Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief
- `acceptance/specs/wertpapierdetail.spec`: Der Kursverlauf hat je Zeitraum die festgelegte Auflösung
- `acceptance/specs/wertpapierdetail.spec`: Ein Wertpapier außerhalb des festen Angebots wird mit 404 und Meldung abgewiesen
- `acceptance/specs/wertpapierdetail.spec`: Geldkurs liegt nicht über dem Briefkurs und der Kurs zwischen Tagestief und Tageshoch
- `acceptance/specs/wertpapierdetail.spec`: Ohne Position im Depot zeigt das Wertpapierdetail einen Hinweis statt des Bestands

## Aufgaben für die Umsetzung

- [ ] Wertpapier des festen Angebots mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, Kursverlauf und eigenem Bestand: Endpunkt neu
- [ ] Wertpapierdetail: Schema neu
- [ ] Kursverlaufspunkt: Schema neu
- [ ] Wertpapier: Attribut geldkurs neu
- [ ] Wertpapier: Attribut briefkurs neu
- [ ] Wertpapier: Attribut tageshoch neu
- [ ] Wertpapier: Attribut tagstief neu
- [ ] Wertpapier: Einschränkungen geändert
- [ ] Kursverlaufspunkt: Entität neu
- [ ] UC-030: Use Case neu
- [ ] BR-0123: Neu in UC-030
- [ ] BR-0124: Neu in UC-030
- [ ] BR-0125: Neu in UC-030
- [ ] Vision: Z-20 neu
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-192 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-192 grün

## Entscheidungen

- Wie fein soll der Kursverlauf je Zeitraum aufgelöst sein?
  **Antwort:** Marktüblich abgestuft: 1 Tag in 15-Minuten-Schritten, 1 Woche in Stunden, 1 Monat in Tagen, 1 Jahr in Wochen.
  _→ noch nicht in der Spezifikation_
