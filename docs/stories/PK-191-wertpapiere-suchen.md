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
| Zugriffsschutz des Finanzstatus | Geändert | Gilt für geändert |
| Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart | Geändert | Gilt für geändert |
| Wertpapiersuche | Neu | Maske neu |
| UC-028 Wertpapiere suchen | Neu | Use Case neu |
| BR-0119 Suche in Name, WKN und ISIN | Neu | Neu in UC-028 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/wertpapiere-suchen.spec`: Kein Wertpapier im festen Angebot passt zum Suchbegriff
- `acceptance/specs/wertpapiere-suchen.spec`: Standardablauf: Treffer mit Kurs und Veränderung heute
- `acceptance/specs/wertpapiere-suchen.spec`: Suche nach Name, WKN und ISIN, unabhängig von Groß- und Kleinschreibung, nach Name sortiert
- `acceptance/specs/wertpapiere-suchen.spec`: Weniger als zwei Zeichen im Suchfeld
- `acceptance/specs/wertpapiere-suchen.spec`: Wertpapiersuche ohne Anmeldung
- `acceptance/specs/wertpapiere-suchen.spec`: Zugriffsschutz der Masken Wertpapiersuche und Depot

## Aufgaben für die Umsetzung

- [ ] Wertpapiere des festen Angebots nach Name, WKN oder ISIN suchen: Endpunkt neu
- [ ] WertpapierTreffer: Schema neu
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
  _→ noch nicht in der Spezifikation_
