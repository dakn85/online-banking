# PK-193: Wertpapierorder erfassen

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich im Online-Banking zu einem Wertpapier des festen Angebots eine Kauf- oder Verkaufsorder mit Stück, Orderart Market oder Limit, Gültigkeit und Handelsplatz erfassen, vor dem Bestätigen Kurswert, Kosten und Gesamtbetrag sehen und die Order bestätigen, damit ich mein Depot selbst aufbaue und umschichte.

## Nicht im Scope

Orderbuch mit der Liste der Orders und dem Streichen offener Orders: eigene Story.
Stop-Orders, Sparpläne, Teilausführungen und Bruchstücke.
Steuern und Abrechnungen als Dokument.
Akzeptanztests und Lastprofil: entstehen bewusst in eigenen Test-Stories.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen | Neu | Endpunkt neu |
| Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen | Neu | Endpunkt neu |
| Ordereingabe | Neu | Schema neu |
| Orderauftrag | Neu | Schema neu |
| Ordervorschau | Neu | Schema neu |
| Wertpapierorder | Neu | Schema neu, Entität neu, Maske neu |
| Orderfehler | Neu | Schema neu |
| Umsatz | Geändert | Beschreibung geändert, Attribut kategorie geändert |
| Zugriffsschutz des Finanzstatus | Geändert | Anforderung geändert, Gilt für geändert |
| Antwortzeit und Fehlerrate der Wertpapierorder zum Handelsstart | Neu | Qualitätsanforderung neu |
| Wertpapier | Geändert | Use Case UC-031 neu, Use Case UC-028 neu, Aktion Kaufen neu, und 2 weitere |
| UC-030 Wertpapierdetail ansehen | Geändert | Notizen geändert |
| UC-031 Wertpapierorder erfassen und bestätigen | Neu | Use Case neu |
| BR-0126 Kurswert, Kosten und Gesamtbetrag der Order | Neu | Neu in UC-031 |
| BR-0127 Deckung des Kaufbetrags | Neu | Neu in UC-031 |
| BR-0128 Verkaufbarer Bestand und Erlös | Neu | Neu in UC-031 |
| BR-0129 Ausführung und offene Orders | Neu | Neu in UC-031 |
| BR-0130 Depot und Girokonto nach der Ausführung | Neu | Neu in UC-031 |
| BR-0131 Genau einmalige Erfassung der Order | Neu | Neu in UC-031 |
| BR-0132 Umsatz einer ausgeführten Wertpapierorder | Neu | Neu in UC-031 |
| Vision | Geändert | Abschnitt „Ziele“ geändert, Abschnitt „Abgrenzung“ geändert |

## Aufgaben für die Umsetzung

- [ ] Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen: Endpunkt neu
- [ ] Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen: Endpunkt neu
- [ ] Ordereingabe: Schema neu
- [ ] Orderauftrag: Schema neu
- [ ] Ordervorschau: Schema neu
- [ ] Wertpapierorder: Schema neu
- [ ] Orderfehler: Schema neu
- [ ] Umsatz: Beschreibung geändert
- [ ] Umsatz: Attribut kategorie geändert
- [ ] Wertpapierorder: Entität neu
- [ ] Zugriffsschutz des Finanzstatus: Anforderung geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Antwortzeit und Fehlerrate der Wertpapierorder zum Handelsstart: Qualitätsanforderung neu
- [ ] Wertpapier: Use Case UC-031 neu
- [ ] Wertpapier: Use Case UC-028 neu
- [ ] Wertpapier: Aktion Kaufen neu
- [ ] Wertpapier: Aktion Verkaufen neu
- [ ] Wertpapier: Skizze geändert
- [ ] Wertpapierorder: Maske neu
- [ ] UC-030: Notizen geändert
- [ ] UC-031: Use Case neu
- [ ] BR-0126: Neu in UC-031
- [ ] BR-0127: Neu in UC-031
- [ ] BR-0128: Neu in UC-031
- [ ] BR-0129: Neu in UC-031
- [ ] BR-0130: Neu in UC-031
- [ ] BR-0131: Neu in UC-031
- [ ] BR-0132: Neu in UC-031
- [ ] Vision: Z-21 neu
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-193 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-193 grün

## Entscheidungen

- Welche Kosten fallen je Wertpapierorder an, und wovon hängen sie ab?
  **Antwort:** Orderprovision 0,25 % des Kurswerts, mindestens 4,90 €, höchstens 29,90 €, dazu das Handelsplatzentgelt: Börse 1,50 €, Direkthandel 0,00 €. Kosten = Provision + Entgelt, kaufmännisch auf Cent gerundet. Kurswert: Kauf Market Stück mal Briefkurs, Verkauf Market Stück mal Geldkurs, Limit Stück mal Limit. Gesamtbetrag: Kauf Kurswert plus Kosten, Verkauf Kurswert minus Kosten. So steht es in den Notizen der Story.
  _→ eingearbeitet in Umsatz, Wertpapierorder, UC-031, BR-0126, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, Schema OrdervorschauAnfrage, Schema Ordervorschau, Schema WertpapierorderAuftrag, Schema Wertpapierorder, wertpapierorder · 19ca48c_
- Wie verfährt der Dienst mit einer Order, deren Limitpreis im Augenblick der Bestätigung nicht erreicht ist?
  **Antwort:** Die Order wird mit Status „offen“ angelegt, ohne Buchung und ohne Reservierung des Kaufbetrags. Der Dienst prüft offene Orders in jedem Kurstakt (5 s): Eine Limit-Kauforder wird ausgeführt, sobald der Briefkurs das Limit erreicht oder unterschreitet, eine Limit-Verkaufsorder, sobald der Geldkurs das Limit erreicht oder überschreitet, jeweils zum dann geltenden Kurs. Endet die Gültigkeit vorher, ist sie „abgelaufen“. Reicht bei der Ausführung die Deckung (Kauf) oder der Bestand (Verkauf) nicht mehr, ist sie „abgelehnt“. Die Ausführung gehört zu dieser Story; nur Orderbuch und Streichen sind eine eigene Story.
  _→ eingearbeitet durch „PK-193: Antworten E1–E5 in Kosten, Gültigkeit, Handelsplatz, Ausführung offener Orders, Einstandskurs und Umsatz“ in Umsatz, Wertpapierorder, UC-031, BR-0126, BR-0127, BR-0128, BR-0129, BR-0130, BR-0131, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, Schema OrdervorschauAnfrage, Schema Ordervorschau, Schema WertpapierorderAuftrag, Schema Wertpapierorder, wertpapierorder · 19ca48c_
- Welche Gültigkeiten und Handelsplätze soll die Order anbieten?
  **Antwort:** Handelsplätze: „Börse“ (Entgelt 1,50 €) und „Direkthandel“ (0,00 €), keine echten Börsennamen (Demo-Kurse, C-001). Gültigkeit: Eine Market-Order gilt nur sofort. Eine Limit-Order gilt „Heute“ oder bis zu einem Tag, den die Kundin wählt, höchstens 90 Tage nach heute (Kalendertage, Frankfurter Zeit); sie gilt bis zum Ende dieses Tages. Unbefristet gibt es nicht.
  _→ eingearbeitet in Umsatz, Wertpapierorder, UC-031, BR-0126, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, Schema OrdervorschauAnfrage, Schema Ordervorschau, Schema WertpapierorderAuftrag, Schema Wertpapierorder, wertpapierorder · 19ca48c_
- Wie schreibt der Dienst den Einstandskurs einer Position nach einem weiteren Kauf fort?
  **Antwort:** Gewichteter Mittelwert aus bisherigem Einstand und neGenauer: nach Stück gewichtet aus bisherigem Einstandskurs und Ausführungskurs, ohne Kosten, auf Cent gerundet. Ein Verkauf mindert nur die Stücke, der Einstandskurs bleibt; bei 0 Stück entfällt die Position.uem Kurswert.
  _→ eingearbeitet durch „PK-193: Antworten E1–E5 in Kosten, Gültigkeit, Handelsplatz, Ausführung offener Orders, Einstandskurs und Umsatz“ in Umsatz, Wertpapierorder, UC-031, BR-0126, BR-0127, BR-0128, BR-0129, BR-0130, BR-0131, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, Schema OrdervorschauAnfrage, Schema Ordervorschau, Schema WertpapierorderAuftrag, Schema Wertpapierorder, wertpapierorder · 19ca48c_
- Soll eine ausgeführte Wertpapierorder einen Umsatz in der Umsatzliste des Girokontos erzeugen?
  **Antwort:** Ja, ein Umsatz mit dem Namen des Wertpapiers und deGenauer: Gegenpartei „Wertpapierkauf“ oder „Wertpapierverkauf“, Verwendungszweck Name des Wertpapiers, Stück und Ausführungskurs, Betrag der Gesamtbetrag (Kauf negativ, Verkauf positiv), gebucht beim Ausführen, auch wenn eine offene Limit-Order später ausgeführt wird.m Gesamtbetrag.
  _→ eingearbeitet durch „PK-193: Antworten E1–E5 in Kosten, Gültigkeit, Handelsplatz, Ausführung offener Orders, Einstandskurs und Umsatz“ in Umsatz, Wertpapierorder, UC-031, BR-0126, BR-0127, BR-0128, BR-0129, BR-0130, BR-0131, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, Schema OrdervorschauAnfrage, Schema Ordervorschau, Schema WertpapierorderAuftrag, Schema Wertpapierorder, wertpapierorder · 19ca48c_
- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-100: nichts (entfernt) PK-193: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an vision gilt; so steht sie schon in dieser Story._
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-119: nichts (entfernt) PK-193: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an vision gilt; so steht sie schon in dieser Story._
- PK-122 „Geöffnete Nachricht im Postfach wieder als ungelesen markieren“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-122: nichts (entfernt) PK-193: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an vision gilt; so steht sie schon in dieser Story._
- PK-72 „Sparziel mit monatlicher Sparrate und Dauerauftrag anlegen“ ändert vision an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-72: nichts (entfernt) PK-193: „- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche i…“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an vision gilt; so steht sie schon in dieser Story._
- PK-118 „CSV-Export gefilterter Umsätze mit wählbaren Spalten“ ändert NFR-001 an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-118: „Der Finanzstatus, seine Kontendaten, der Umsatzexport samt Spaltenauswahl, die Ausgabenanalyse, das Tageslimit, die vorgemerkten Überweisungen, die Daueraufträge, die Debitkarte, das Postfach mit seinen Nachrichten, die Umbuchung, die pers…“ PK-193: „Der Finanzstatus, seine Kontendaten, der Umsatzexport, die Ausgabenanalyse, das Tageslimit, die vorgemerkten Überweisungen, die Daueraufträge, die Debitkarte, das Postfach mit seinen Nachrichten, die Umbuchung, die persönlichen Daten samt …“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an NFR-001 gilt; so steht sie schon in dieser Story._
- PK-122 „Geöffnete Nachricht im Postfach wieder als ungelesen markieren“ ändert NFR-001 an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-122: „Der Finanzstatus, seine Kontendaten, der Umsatzexport, die Ausgabenanalyse, das Tageslimit, die vorgemerkten Überweisungen, die Daueraufträge, die Debitkarte, das Postfach mit seinen Nachrichten, die Umbuchung, die persönlichen Daten samt …“ PK-193: „Der Finanzstatus, seine Kontendaten, der Umsatzexport, die Ausgabenanalyse, das Tageslimit, die vorgemerkten Überweisungen, die Daueraufträge, die Debitkarte, das Postfach mit seinen Nachrichten, die Umbuchung, die persönlichen Daten samt …“
  **Antwort:** So wie PK-193
  _→ ohne Änderung: Die Fassung von PK-193 an NFR-001 gilt; so steht sie schon in dieser Story._
- Welche Order erhält die Kundin zurück, wenn die Bestätigung mit einer bereits verwendeten auftragsId eintrifft und die Order inzwischen ausgeführt, abgelaufen oder abgelehnt ist?
  **Antwort:** Immer die gespeicherte Order mit ihrem aktuellen Status, Ausführungskurs und Ausführungszeitpunkt; die Seite zeigt danach „Order ausgeführt.“ oder „Order angenommen.“ entsprechend dem Status. Schon eingearbeitet in A8 und BR-0131 (Commit 795020e); bei abgelaufen oder abgelehnt nennt die Seite den Status statt „ist offen“.
  _→ ohne Änderung: Steht schon in UC-031 A8 und BR-0131, Commit 795020e auf dem Story-Branch._
