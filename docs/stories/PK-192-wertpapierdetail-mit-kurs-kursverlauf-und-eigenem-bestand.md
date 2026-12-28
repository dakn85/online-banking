# PK-192: Wertpapierdetail mit Kurs, Kursverlauf und eigenem Bestand

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich zu einem Wertpapier des festen Angebots Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, den Kursverlauf über einen Tag, eine Woche, einen Monat und ein Jahr und meinen eigenen Bestand sehen, damit ich entscheiden kann, ob ich es kaufe oder verkaufe.

## Herkunft

Story PK-190 „Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen“.

## Nicht im Scope

Ordererfassung mit „Kaufen“ und „Verkaufen“; Kurshistorie über ein Jahr hinaus; Benachrichtigungen zu Kursänderungen; Aufruf des Details aus der Maske Depot; Merkzettel, Suche oder Sortierung im Detail; weitere Kennzahlen wie Eröffnungskurs, 52-Wochen-Hoch oder Umsatz.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Wertpapierdetail mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief und eigenem Bestand | Neu | Endpunkt neu |
| Kursverlauf eines Wertpapiers für 1T, 1W, 1M oder 1J | Neu | Endpunkt neu |
| Wertpapierdetail | Neu | Schema neu |
| Wertpapierbestand | Neu | Schema neu |
| Kursverlaufspunkt | Neu | Schema neu, Entität neu |
| Wertpapier | Neu | Attribut vortagesschluss geändert, Attribut veraenderungHeuteEuro neu, Attribut geldkurs neu, und 4 weitere, Maske neu |
| Zugriffsschutz des Finanzstatus | Geändert | Gilt für geändert |
| Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart | Geändert | Gilt für geändert |
| UC-030 Wertpapierdetail ansehen | Neu | Use Case neu |
| BR-0123 Wertpapier nur aus dem festen Angebot | Neu | Neu in UC-030 |
| BR-0124 Auflösung des Kursverlaufs je Zeitraum | Neu | Neu in UC-030 |
| BR-0125 Geldkurs, Briefkurs, Tageshoch und Tagestief | Neu | Neu in UC-030 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Aufgaben für die Umsetzung

- [ ] Wertpapierdetail mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief und eigenem Bestand: Endpunkt neu
- [ ] Kursverlauf eines Wertpapiers für 1T, 1W, 1M oder 1J: Endpunkt neu
- [ ] Wertpapierdetail: Schema neu
- [ ] Wertpapierbestand: Schema neu
- [ ] Kursverlaufspunkt: Schema neu
- [ ] Wertpapier: Attribut vortagesschluss geändert
- [ ] Wertpapier: Attribut veraenderungHeuteEuro neu
- [ ] Wertpapier: Attribut geldkurs neu
- [ ] Wertpapier: Attribut briefkurs neu
- [ ] Wertpapier: Attribut tageshoch neu
- [ ] Wertpapier: Attribut tagestief neu
- [ ] Wertpapier: Einschränkungen geändert
- [ ] Kursverlaufspunkt: Entität neu
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart: Gilt für geändert
- [ ] Wertpapier: Maske neu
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
  _→ eingearbeitet durch „Wertpapierdetail: Kurs, Kursverlauf und eigener Bestand (PK-192)“ in vision, UC-030, BR-0123, BR-0124, BR-0125, Wertpapier, Kursverlaufspunkt, GET /api/wertpapiere/{wkn}, Schema Wertpapierdetail, Schema Kursverlaufspunkt_
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-113 „Dauerauftrag pausieren und danach im Turnus fortsetzen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-113: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-119: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-122 „Geöffnete Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-122: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-190 „Wertpapierdepot ansehen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-190: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; einen Börsenanschluss gibt…“ PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-71 „Echtzeitüberweisung vom Girokonto mit angezeigtem Entgelt“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-71: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-72 „Sparziel mit monatlicher Sparrate und Dauerauftrag anlegen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-72: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-113 „Dauerauftrag pausieren und danach im Turnus fortsetzen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-113: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-119: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-122 „Geöffnete Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-122: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-190 „Wertpapierdepot ansehen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-190: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; einen Börsenanschluss gibt…“ PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-71 „Echtzeitüberweisung vom Girokonto mit angezeigtem Entgelt“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-71: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- PK-72 „Sparziel mit monatlicher Sparrate und Dauerauftrag anlegen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-72: nichts (entfernt) PK-192: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-192
  _→ ohne Änderung: Die Fassung von PK-192 an vision gilt; so steht sie schon in dieser Story._
- Woran erkennt der Dienst Handelstage für die Zeiträume 1M und 1J?
  **Antwort:** Handelstag ist jeder Kalendertag; die Punkte liegen dann auf Kalendertagen.
  _→ ohne Änderung: Steht schon in BR-0124 (Commit 24ad099): Tage sind Kalendertage ab 0 Uhr Frankfurt, kein Börsenkalender._
