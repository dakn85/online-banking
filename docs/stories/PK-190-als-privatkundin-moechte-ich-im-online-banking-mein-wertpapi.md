# PK-190: Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen

**Art:** Änderung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen, damit ich jederzeit weiß, was mein Depot wert ist, und eine Anlage beurteilen kann. Neuer Menüpunkt „Depot“: oben Depotwert, Veränderung heute in Euro und Prozent und Gewinn/Verlust gesamt gegenüber dem Einstandswert; darunter je Position Wertpapier (Name, WKN, ISIN), Stück, Einstandskurs, aktueller Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und Prozent. Die Kurse aktualisieren sich, solange die Seite offen ist. Jede Kundin hat ein Depot, Verrechnungskonto ist ihr Girokonto; ein leeres Depot zeigt einen Hinweis mit Weg zur Suche. „Wertpapiersuche“: Suche nach Name, WKN oder ISIN ab zwei Zeichen im festen Angebot handelbarer Aktien und ETFs; Treffer mit Name, WKN, ISIN, Art, aktuellem Kurs und Veränderung heute. „Wertpapierdetail“: Name, WKN, ISIN, Art, Geld- und Briefkurs, Veränderung heute, Tageshoch und Tagestief, Kursverlauf als Diagramm für 1 Tag, 1 Woche, 1 Monat und 1 Jahr, eigener Bestand mit Gewinn/Verlust und die Knöpfe „Kaufen“ und „Verkaufen“ (die Ordererfassung folgt in einer eigenen Story). Es gibt keinen Börsenanschluss: Der Dienst führt Wertpapiere und Kurse als Demo-Daten und simuliert die Kursbewegung; der Test-Reset setzt feste Kurse, damit Prüfungen reproduzierbar sind. Der Finanzstatus bleibt unverändert. Qualität: Depot, Suche und Detail nur mit gültiger Sitzung (NFR-001 erweitern); zum Handelsstart antworten Depot, Suche und Detail bei 100 gleichzeitigen Kundinnen über 5 Minuten in 95 % der Aufrufe in höchstens 500 ms mit höchstens 1 % Fehlern, Prüfung Lasttest. Diese Story schreibt bewusst keine Akzeptanztests und kein Lastprofil; beides entsteht in eigenen Test-Stories.

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-190 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-190 grün
