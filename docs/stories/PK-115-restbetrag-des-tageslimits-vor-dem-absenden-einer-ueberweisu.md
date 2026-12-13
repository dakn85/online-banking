# PK-115: Restbetrag des Tageslimits vor dem Absenden einer Überweisung anzeigen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich vor dem Absenden einer Überweisung sehen, wie viel von meinem Tageslimit danach noch übrig ist, damit ich meinen Betrag selbst einschätzen kann, ohne dass der Dienst den Auftrag ablehnt.

## Nicht im Scope

Warnung oder Sperre bei Überschreiten des Tageslimits: Die Idee verlangt nur die Anzeige des Restbetrags, keine Prüfung oder Ablehnung des Auftrags.
Anzeige des Restbetrags in der Auftragsbestätigung oder im Postfach: Die Idee nennt nur die Anzeige vor dem Absenden.
Restbetrag auch bei Terminüberweisungen und Umbuchungen: Die Idee spricht nur von der Überweisung.
Verlauf oder Report der Tageslimit-Nutzung: Ein Bericht ist nicht gefordert.
Änderung des Tageslimits aus der Überweisungsmaske: Das Festlegen des Limits ist bereits UC-015 und nicht Teil dieser Idee.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Tageslimit der angemeldeten Kundin | Geändert | Beschreibung geändert, Use Cases geändert, Antwort 200 geändert |
| Tageslimit | Geändert | Eigenschaft tagesausgang neu |
| Kunde | Geändert | Attribut tagesausgang neu, Attribut verbleibendesTageslimit neu |
| Überweisung | Geändert | Feld Empfänger geändert, Feld Betrag in Euro geändert, Feld Verwendungszweck geändert, und 2 weitere |
| UC-002 Überweisung vom Girokonto | Geändert | A13 neu: Restbetrag des Tageslimits vor dem Absenden, BR-0112 neu: Restbetrag des Tageslimits vor dem Absenden |
| BR-0112 Restbetrag des Tageslimits vor dem Absenden | Neu | Neu in UC-002 |
| UC-015 Tageslimit für Überweisungen festlegen | Geändert | Schritt 2 geändert, Sequenzdiagramm geändert |

## Akzeptanztests

- `acceptance/specs/ueberweisung.spec`: Der Restbetrag des Tageslimits bleibt beim Tippen unverändert und wird beim Verlassen des Betragsfelds gerechnet
- `acceptance/specs/ueberweisung.spec`: Die Überweisung zeigt vor dem Absenden den Restbetrag des Tageslimits
- `acceptance/specs/ueberweisung.spec`: Ein Betrag über dem Rest des Tageslimits zeigt 0,00 € als Restbetrag
- `acceptance/specs/ueberweisung.spec`: Ein ungültiger Betrag zeigt keinen Restbetrag des Tageslimits

## Aufgaben für die Umsetzung

- [ ] Tageslimit der angemeldeten Kundin: Beschreibung geändert
- [ ] Tageslimit der angemeldeten Kundin: Use Cases geändert
- [ ] Tageslimit der angemeldeten Kundin: Antwort 200 geändert
- [ ] Tageslimit: Eigenschaft tagesausgang neu
- [ ] Kunde: Attribut tagesausgang neu
- [ ] Kunde: Attribut verbleibendesTageslimit neu
- [ ] Überweisung: Feld Empfänger geändert
- [ ] Überweisung: Feld Betrag in Euro geändert
- [ ] Überweisung: Feld Verwendungszweck geändert
- [ ] Überweisung: Feld Verbleibendes Tageslimit neu
- [ ] Überweisung: Skizze geändert
- [ ] UC-002: A13 neu: Restbetrag des Tageslimits vor dem Absenden
- [ ] UC-002: BR-0112 neu: Restbetrag des Tageslimits vor dem Absenden
- [ ] BR-0112: Neu in UC-002
- [ ] UC-015: Schritt 2 geändert
- [ ] UC-015: Sequenzdiagramm geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-115 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-115 grün

## Entscheidungen

- Woher nimmt die Maske den heute bereits genutzten Betrag, den sie vom Tageslimit abzieht?
  **Antwort:** GET /api/tageslimit liefert zusätzlich den heute genutzten Betrag des Tages, die Maske zieht den eingegebenen Betrag selbst ab.
  _→ eingearbeitet in UC-002, BR-0112, Kunde, GET /api/tageslimit, Schema Tageslimit, ueberweisung · 63fab47_
- Was zeigt der Restbetrag, wenn der eingegebene Betrag größer ist als der heute noch verfügbare Rest?
  **Antwort:** 0,00 €, der Restbetrag wird nie negativ angezeigt.
  _→ eingearbeitet durch „UC-002/Maske ueberweisung: Restbetrag des Tageslimits vor dem Absenden anzeigen“ in UC-002, BR-NEU1, Kunde, GET /api/tageslimit, Schema Tageslimit, ueberweisung · 63fab47_
- Wann sieht die Kundin den Restbetrag nach dem eingegebenen Betrag?
  **Antwort:** Beim Verlassen des Betragsfelds, nicht bei jedem Zeichen.
  _→ eingearbeitet in UC-002, BR-0112, Kunde, GET /api/tageslimit, Schema Tageslimit, ueberweisung · 63fab47_
- Was zeigt die Maske „Tageslimit“, nachdem das Lesen des Tageslimits zusätzlich den heute genutzten Betrag liefert?
  **Antwort:** Die Maske zeigt weiterhin nur Tageslimit und Standardlimit; den heute genutzten Betrag liest nur die Überweisung.
  _→ eingearbeitet durch „UC-002 A13/BR-0112: Restbetrag ohne Wert bei ungültigem Betrag; Maske Tageslimit unverändert“ in UC-002, BR-0112, Kunde · cf22611_
- Was zeigt die Überweisung als verbleibendes Tageslimit, wenn die Kundin das Betragsfeld mit einem ungültigen oder unvollständigen Wert verlässt?
  **Antwort:** Die Anzeige zeigt an dieser Stelle keinen Wert, bis ein gültiger Betrag eingegeben ist.
  _→ eingearbeitet in UC-002, BR-0112, Kunde · cf22611_
- Soll „Betrag in Euro“ ein Textfeld im deutschen Format mit Komma bleiben, oder ein Zahlenfeld, in dem die Szenarien Beträge mit Punkt tippen?
  **Antwort:** Textfeld im deutschen Format mit Komma, wie heute in der Seite umgesetzt (Skizze als Textfeld, Szenarien tippen „12,3“ und „1.000,00“)
  _→ eingearbeitet in UC-015, ueberweisung · f45fb83_
- Sollen die Bausteine der Oberfläche trotzdem je einer Komponente der Anwendung zugeordnet werden?
  **Antwort:** Nein, die Bausteine setzen Kit-Regeln und public/styles.css um, der Befund ist damit abgelehnt
  _→ eingearbeitet in UC-015, ueberweisung · f45fb83_
