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

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-191 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-191 grün

## Entscheidungen

- Was zeigt die Wertpapiersuche, solange weniger als zwei Zeichen eingegeben sind?
  **Antwort:** Keinen Treffer und den Hinweis „Bitte geben Sie mindestens zwei Zeichen ein.“
  _→ noch nicht in der Spezifikation_
