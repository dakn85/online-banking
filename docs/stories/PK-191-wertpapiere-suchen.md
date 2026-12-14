# PK-191: Wertpapiere suchen

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich im Online-Banking im festen Angebot handelbarer Aktien und ETFs nach Name, WKN oder ISIN suchen und zu jedem Treffer Kurs und Veränderung heute sehen, damit ich ein Wertpapier schnell finde und sein Detail öffnen kann.

## Herkunft

Story PK-190 „Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen“.

## Nicht im Scope

Wertpapierdetail mit Kursverlauf, Geld- und Briefkurs: eigene Story PK-192.
Ordererfassung: eigene Story.
Akzeptanztests und Lastprofil: entstehen bewusst in eigenen Test-Stories.
Wertpapiere außerhalb des festen Angebots (Börsenanschluss, Fonds, Anleihen, Zertifikate).

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Wertpapiere des festen Angebots nach Name, WKN oder ISIN suchen | Neu | Endpunkt neu |
| WertpapierTreffer | Neu | Schema neu |
| Wertpapier | Geändert | Attribut veraenderungHeuteProzent neu |
| Zugriffsschutz des Finanzstatus | Geändert | Maß geändert, Gilt für geändert |
| Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart | Geändert | Gilt für geändert |
| Wertpapiersuche | Neu | Maske neu |
| UC-028 Wertpapiere suchen | Neu | Use Case neu |
| BR-0119 Suche in Name, WKN und ISIN | Neu | Neu in UC-028 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Aufgaben für die Umsetzung

- [ ] Wertpapiere des festen Angebots nach Name, WKN oder ISIN suchen: Endpunkt neu
- [ ] WertpapierTreffer: Schema neu
- [ ] Wertpapier: Attribut veraenderungHeuteProzent neu
- [ ] Zugriffsschutz des Finanzstatus: Maß geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart: Gilt für geändert
- [ ] Wertpapiersuche: Maske neu
- [ ] UC-028: Use Case neu
- [ ] BR-0119: Neu in UC-028
- [ ] Vision: Z-19 neu
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-191 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-191 grün

## Entscheidungen

- Was zeigt die Wertpapiersuche, solange weniger als zwei Zeichen eingegeben sind?
  **Antwort:** Keinen Treffer und den Hinweis „Bitte geben Sie mindestens zwei Zeichen ein.“
  _→ eingearbeitet durch „PK-191: Wertpapiere suchen im festen Angebot“ in UC-028, BR-0119, GET /api/wertpapiere, Schema WertpapierTreffer, wertpapiere, vision, NFR-001, NFR-010_
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
- PK-113 „Dauerauftrag pausieren und danach im Turnus fortsetzen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-113: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-119: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
- PK-122 „Geöffnete Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-122: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
- PK-71 „Echtzeitüberweisung vom Girokonto mit angezeigtem Entgelt“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-71: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
- PK-72 „Sparziel mit monatlicher Sparrate und Dauerauftrag anlegen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-72: nichts (entfernt) PK-191: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-191
  _→ ohne Änderung: Die Fassung von PK-191 an vision gilt; so steht sie schon in dieser Story._
