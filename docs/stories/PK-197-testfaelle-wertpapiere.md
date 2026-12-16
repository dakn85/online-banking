# PK-197: Testfälle Wertpapiere

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Wir wollen die Wertpapier Testfälle erfassen

## Akzeptanztests

- `acceptance/specs/wertpapierdepot.spec`: Das Depot zeigt die Positionen der Kundin mit Stück und Einstandskurs
- `acceptance/specs/wertpapierdepot.spec`: Der Depotwert und der Gewinn/Verlust gesamt sind aus den Positionen gebildet
- `acceptance/specs/wertpapierdepot.spec`: GET /api/depot 401: Der Abruf des Depots ohne Anmeldung wird abgelehnt
- `acceptance/specs/wertpapierdepot.spec`: Ohne Anmeldung ist das Depot nicht erreichbar

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-197 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-197 grün
