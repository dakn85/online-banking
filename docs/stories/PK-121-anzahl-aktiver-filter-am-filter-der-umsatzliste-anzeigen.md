# PK-121: Anzahl aktiver Filter am Filter der Umsatzliste anzeigen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich in der Umsatzliste direkt am Filter die Anzahl der belegten Filterfelder sehen, damit ich eingeschränkte Ergebnisse erkenne.

## Nicht im Scope

Änderung an der Textsuche: Die Idee schließt eine Änderung an der Suche ausdrücklich aus.
Änderung am Export: Die Idee schließt eine Änderung am Export ausdrücklich aus.
Filter zurücksetzen per Schaltfläche: Die Idee nennt kein Zurücksetzen der Filter; nicht gefordert.
Anzahl aktiver Filter in der Ausgabenanalyse oder anderen Listen: Die Idee betrifft nur die Umsatzliste.
Persistenz der Filter über Sitzungen: Die Idee sagt nichts über das Speichern von Filtern.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Umsätze | Geändert | Skizze geändert |
| UC-003 Umsätze eines Kontos anzeigen | Geändert | Schritt 4 geändert, Schritt 7 geändert, BR-0115 neu: Anzahl aktiver Filter der Umsatzliste |
| BR-0115 Anzahl aktiver Filter der Umsatzliste | Neu | Neu in UC-003 |

## Akzeptanztests

- `acceptance/specs/umsaetze.spec`: Bei abgewiesenem Betragsbereich bleibt die Anzahl am Filter sichtbar
- `acceptance/specs/umsaetze.spec`: Der Filter zählt jedes belegte Filterfeld mit eins
- `acceptance/specs/umsaetze.spec`: Nach dem Anwenden der Filter zeigt der Filter die neue Anzahl
- `acceptance/specs/umsaetze.spec`: Ohne belegtes Filterfeld zeigt der Filter keine Anzahl
- `acceptance/specs/umsaetze.spec`: Reine Leerzeichen zählen nicht als belegtes Filterfeld
- `acceptance/specs/umsaetze.spec`: Standardwerte zählen nicht als belegtes Filterfeld

## Aufgaben für die Umsetzung

- [ ] Umsätze: Skizze geändert
- [ ] UC-003: Schritt 4 geändert
- [ ] UC-003: Schritt 7 geändert
- [ ] UC-003: BR-0115 neu: Anzahl aktiver Filter der Umsatzliste
- [ ] BR-0115: Neu in UC-003
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-121 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-121 grün

## Entscheidungen

- Woher kommt die Zahl am Filter: nennt der Dienst sie in der Antwort der Umsatzliste, oder zählt allein die Maske die belegten Felder?
  **Antwort:** Die Maske zählt die belegten Felder selbst und zeigt die Zahl; die Schnittstelle der Umsatzliste bleibt unverändert.
  _→ noch nicht in der Spezifikation_
- Bleibt die Zahl der belegten Filter sichtbar, wenn der Dienst die angewendeten Filter abweist (Zeitraum ungültig nach A4, Betragsbereich ungültig nach A9)?
  **Antwort:** Ja, die Zahl bleibt am Filter sichtbar, weil sie nur die belegten Felder zählt; statt der Tabelle erscheint die Meldung.
  _→ eingearbeitet in UC-003, BR-0115, umsaetze · ea1ae3c_
- Wie soll der Befund „Die Maske zeigt „Belegte Filter“ zweimal, einmal leer und einmal mit Beispielwert“ gelöst werden?
  **Antwort:** Nur die doppelte Anzeige „Belegte Filter“ im Filterbereich von umsaetze beseitigen. Genau eine dynamische Anzeige, keine leere Beschriftung bei null und kein fester Beispielwert. Wie beantwortet zählt die Maske selbst, die API bleibt unverändert. Sonstige Felder und Szenarien unverändert lassen.
  _→ eingearbeitet in umsaetze_
