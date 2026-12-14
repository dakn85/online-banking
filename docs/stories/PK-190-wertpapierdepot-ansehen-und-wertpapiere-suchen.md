# PK-190: Wertpapierdepot ansehen und Wertpapiere suchen

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich im Online-Banking mein Wertpapierdepot ansehen und Wertpapiere suchen, damit ich jederzeit weiß, was mein Depot wert ist, und eine Anlage beurteilen kann.

## Nicht im Scope

Ordererfassung Kaufen und Verkaufen: Die Knöpfe „Kaufen“ und „Verkaufen“ sind nur vorhanden; die Ordererfassung folgt in einer eigenen Story.
Akzeptanztests und Lastprofil: Die Story schreibt bewusst keine Akzeptanztests und kein Lastprofil; beides entsteht in eigenen Test-Stories.
Börsenanschluss und echte Kurse: Es gibt keinen Börsenanschluss; der Dienst führt Demo-Daten und simuliert die Kursbewegung.
Änderung des Finanzstatus: Der Finanzstatus bleibt unverändert.
Depot-Eröffnung und Verwaltung: Jede Kundin hat ein Depot; ein Anlegen oder Verwalten des Depots wird nicht verlangt.
Verrechnungskonto-Buchungen: Das Verrechnungskonto ist das Girokonto der Kundin; Buchungen daraus entstehen erst mit der Ordererfassung.
Kurshistorie über ein Jahr hinaus: Der Kursverlauf wird nur für 1 Tag, 1 Woche, 1 Monat und 1 Jahr verlangt.
Benachrichtigungen zu Kursänderungen: Die Kurse aktualisieren sich nur, solange die Seite offen ist; Push oder E-Mail werden nicht verlangt.
Wertpapiere suchen: Eigene Story PK-191
Wertpapierdetail anzeigen: Eigene Story PK-192
Lastverhalten zum Handelsstart: Eigene Story

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Demo-Testdaten zurücksetzen (nur Testbetrieb) | Geändert | Beschreibung geändert |
| Wertpapierdepot der angemeldeten Kundin mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und Positionen | Neu | Endpunkt neu |
| Depot | Neu | Schema neu, Maske neu |
| Depotposition | Neu | Schema neu, Entität neu |
| Wertpapier | Neu | Schema neu, Entität neu |
| Wertpapierdepot | Neu | Entität neu |
| Zugriffsschutz des Finanzstatus | Geändert | Anforderung geändert, Maß geändert, Gilt für geändert |
| Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart | Neu | Qualitätsanforderung neu |
| Demo-Konten statt Kernbank | Geändert | Anforderung geändert, Gilt für geändert |
| UC-027 Wertpapierdepot ansehen | Neu | Use Case neu |
| BR-0116 Depot der angemeldeten Kundin | Neu | Neu in UC-027 |
| BR-0117 Demo-Kurse und Test-Reset | Neu | Neu in UC-027 |
| BR-0118 Depotwert, Veränderung heute und Gewinn/Verlust | Neu | Neu in UC-027 |
| Vision | Geändert | Abschnitt „Zweck“ geändert, Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/depot.spec`: Das Depot ist ohne Anmeldung nicht erreichbar
- `acceptance/specs/depot.spec`: Das Depot zeigt Depotwert, Kennzahlen und je Position die Werte
- `acceptance/specs/depot.spec`: Der Test-Reset setzt die Kurse auf den festen Ausgangsstand und hält sie an
- `acceptance/specs/depot.spec`: Ein Depot ohne Position zeigt den Depotwert 0,00 € und den Hinweis mit dem Weg zur Suche
- `acceptance/specs/depot.spec`: GET /api/depot ohne Anmeldung wird mit 401 abgelehnt

## Aufgaben für die Umsetzung

- [ ] Demo-Testdaten zurücksetzen (nur Testbetrieb): Beschreibung geändert
- [ ] Wertpapierdepot der angemeldeten Kundin mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und Positionen: Endpunkt neu
- [ ] Depot: Schema neu
- [ ] Depotposition: Schema neu
- [ ] Wertpapier: Schema neu
- [ ] Wertpapier: Entität neu
- [ ] Wertpapierdepot: Entität neu
- [ ] Depotposition: Entität neu
- [ ] Zugriffsschutz des Finanzstatus: Anforderung geändert
- [ ] Zugriffsschutz des Finanzstatus: Maß geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Antwortzeit und Fehlerrate von Depot, Suche und Detail zum Handelsstart: Qualitätsanforderung neu
- [ ] Demo-Konten statt Kernbank: Anforderung geändert
- [ ] Demo-Konten statt Kernbank: Gilt für geändert
- [ ] Depot: Maske neu
- [ ] UC-027: Use Case neu
- [ ] BR-0116: Neu in UC-027
- [ ] BR-0117: Neu in UC-027
- [ ] BR-0118: Neu in UC-027
- [ ] Vision: Zweck geändert
- [ ] Vision: Z-18 neu
- [ ] Vision: Abgrenzung neu
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-190 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-190 grün

## Entscheidungen

- Welche Demo-Kundin hat im Ausgangsstand Positionen im Depot, sodass auch der leere Fall vorkommt?
  **Antwort:** lena.hoffmann hat Positionen, jonas.weber hat ein leeres Depot; der Hinweis mit Weg zur Suche ist damit im Ausgangsstand prüfbar. Die Lastkunden haben je dieselben Positionen wie lena.hoffmann, damit ein Lasttest volle Depots abruft.
  _→ eingearbeitet in vision, Wertpapier, Wertpapierdepot, Depotposition, UC-027, BR-0116, BR-0117, BR-0118, POST /api/test/reset, GET /api/depot, Schema Depot, Schema Depotposition, Schema Wertpapier, NFR-001, NFR-010, C-001, depot_
- Wie oft und wodurch bewegen sich die simulierten Kurse, solange die Seite offen ist?
  **Antwort:** Der Dienst bewegt alle Kurse in festem Takt von 5 Sekunden; jede offene Seite fragt im selben Takt ab und sieht denselben Kurs wie alle anderen. Im Testbetrieb setzt der Test-Reset (POST /api/test/reset) die Kurse auf ihren festen Ausgangsstand und hält sie an; ohne weiteren Reset bewegen sie sich nach 15 Minuten wieder.
  _→ eingearbeitet in vision, Wertpapier, Wertpapierdepot, Depotposition, UC-027, BR-0116, BR-0117, BR-0118, POST /api/test/reset, GET /api/depot, Schema Depot, Schema Depotposition, Schema Wertpapier, NFR-001, NFR-010, C-001, depot_
