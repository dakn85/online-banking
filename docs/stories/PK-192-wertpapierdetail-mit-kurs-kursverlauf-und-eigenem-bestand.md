# PK-192: Wertpapierdetail mit Kurs, Kursverlauf und eigenem Bestand

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich zu einem Wertpapier des festen Angebots Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf über einen Tag, eine Woche, einen Monat und ein Jahr und meinen eigenen Bestand sehen, damit ich entscheiden kann, ob ich es kaufe oder verkaufe.

## Herkunft

Story PK-190 „Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen“.

## Nicht im Scope

Ordererfassung mit „Kaufen“ und „Verkaufen“; Kursaktualisierung, solange das Wertpapierdetail offen ist; Kurshistorie über ein Jahr hinaus; Benachrichtigungen zu Kursänderungen; Aufruf des Details aus der Maske Depot; Merkzettel, Suche oder Sortierung im Detail; weitere Kennzahlen wie Eröffnungskurs, 52-Wochen-Hoch oder Umsatz.

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-192 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-192 grün

## Entscheidungen

- Wie fein soll der Kursverlauf je Zeitraum aufgelöst sein?
  **Antwort:** Marktüblich abgestuft: 1 Tag in 15-Minuten-Schritten, 1 Woche in Stunden, 1 Monat in Tagen, 1 Jahr in Wochen.
  _→ noch nicht in der Spezifikation_
