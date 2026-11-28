# PK-94: Nachprobe 29.11.: Tageslimit ungültige Eingaben

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Ein ungültiges Tageslimit (leer, negativ, mehr als zwei Nachkommastellen) wird mit der Meldung im Formular abgelehnt, und das aktuelle Tageslimit bleibt unverändert.

## Akzeptanztests

- `acceptance/specs/tageslimit.spec`: Ein leeres, negatives oder zu fein unterteiltes Tageslimit wird abgelehnt

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-94 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-94 grün
