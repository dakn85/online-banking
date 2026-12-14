# PK-118: CSV-Export gefilterter Umsätze mit wählbaren Spalten

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich beim CSV-Export gefilterter Umsätze die Spalten auswählen, damit ich nur die für meine Buchhaltung benötigten Angaben weitergebe.

## Nicht im Scope

- Spaltenauswahl dauerhaft speichern: Die Idee sagt ausdrücklich, die Auswahl gilt nur für den aktuellen Export; ein gespeichertes Profil ist nicht gefordert.
- Spaltenreihenfolge ändern: Die Idee verlangt, dass die Reihenfolge erhalten bleibt; Umsortieren ist nicht gefordert.
- Weitere Exportformate (PDF, XLSX): Nur der bestehende CSV-Export wird erweitert; andere Formate sind nicht Thema.
- Spaltenauswahl auch für Kontoauszug-PDF: Betrifft einen anderen Export (UC-024) und ist nicht Teil der Idee.
- Administration oder Vorlagen für Spaltensets: Kein Hintergrund- oder Verwaltungsbedarf in der Idee genannt.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Umsätze eines Kontos als CSV-Datei exportieren | Geändert | Beschreibung geändert, Parameter spalten (query) neu, Antwort 200 geändert, und 1 weitere |
| Zugriffsschutz des Finanzstatus | Geändert | Anforderung geändert, Maß geändert, Gilt für geändert |
| Umsätze | Geändert | Aktion Als CSV exportieren geändert, Aktion Notiz erfassen geändert, Aktion Notiz ändern geändert, und 4 weitere |
| Spalten des CSV-Exports | Neu | Maske neu |
| UC-003 Umsätze eines Kontos anzeigen | Geändert | Ziel geändert, Schritt 9 geändert, Schritt 10 neu, und 16 weitere |
| BR-0075 Export mit den Umsätzen der Liste | Geändert | Text geändert |
| BR-0113 Spaltenauswahl des CSV-Exports | Neu | Neu in UC-003 |

## Akzeptanztests

- `acceptance/specs/csv-export-ohne-spaltenvorgabe.spec`: Der vollständige Name der Gegenpartei Bäckerei Krause liefert genau ihre Buchung im Standardexport
- `acceptance/specs/csv-export-ohne-spaltenvorgabe.spec`: Die Suche nach Bäckerei filtert die Zeilen und erhält alle fünf CSV-Spalten
- `acceptance/specs/csv-export-ohne-spaltenvorgabe.spec`: Zwei aufeinanderfolgende Standardexporte behalten alle fünf Spalten und das CSV-Format
- `acceptance/specs/umsaetze.spec`: Bleibt nur die Spalte Saldo danach ausgewählt, enthält die CSV-Kopfzeile genau Saldo danach
- `acceptance/specs/umsaetze.spec`: Das Abwählen der letzten Spalte zeigt den Hinweis und sperrt den Export
- `acceptance/specs/umsaetze.spec`: Der CSV-Export enthält nur die ausgewählten Spalten in der bisherigen Reihenfolge
- `acceptance/specs/umsaetze.spec`: Die Spaltenauswahl des CSV-Exports zeigt beim Öffnen alle bisherigen Spalten
- `acceptance/specs/umsaetze.spec`: Die Spaltenauswahl gilt nur für den aktuellen Export
- `acceptance/specs/umsaetze.spec`: Nach dem Abwählen aller Spalten macht das Anwählen von nur Betrag den CSV-Export wieder ausführbar

## Aufgaben für die Umsetzung

- [ ] Umsätze eines Kontos als CSV-Datei exportieren: Beschreibung geändert
- [ ] Umsätze eines Kontos als CSV-Datei exportieren: Parameter spalten (query) neu
- [ ] Umsätze eines Kontos als CSV-Datei exportieren: Antwort 200 geändert
- [ ] Umsätze eines Kontos als CSV-Datei exportieren: Antwort 400 geändert
- [ ] Zugriffsschutz des Finanzstatus: Anforderung geändert
- [ ] Zugriffsschutz des Finanzstatus: Maß geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Umsätze: Aktion Als CSV exportieren geändert
- [ ] Umsätze: Aktion Notiz erfassen geändert
- [ ] Umsätze: Aktion Notiz ändern geändert
- [ ] Umsätze: Aktion Speichern geändert
- [ ] Umsätze: Aktion Notiz löschen geändert
- [ ] Umsätze: Aktion Bestätigen geändert
- [ ] Umsätze: Aktion Abbrechen geändert
- [ ] Spalten des CSV-Exports: Maske neu
- [ ] UC-003: Ziel geändert
- [ ] UC-003: Schritt 9 geändert
- [ ] UC-003: Schritt 10 neu
- [ ] UC-003: Schritt 11 geändert
- [ ] UC-003: A1 geändert
- [ ] UC-003: A5 geändert
- [ ] UC-003: A6 geändert
- [ ] UC-003: A7 geändert
- [ ] UC-003: A8 geändert
- [ ] UC-003: A11 geändert
- [ ] UC-003: A13 geändert
- [ ] UC-003: A15 geändert
- [ ] UC-003: A16 geändert
- [ ] UC-003: A17 geändert
- [ ] UC-003: A18 geändert
- [ ] UC-003: A19 neu: Alle Spalten abgewählt
- [ ] UC-003: Erfolg 3 geändert
- [ ] UC-003: BR-0075 geändert
- [ ] UC-003: BR-0113 neu: Spaltenauswahl des CSV-Exports
- [ ] BR-0075: Text geändert
- [ ] BR-0113: Neu in UC-003
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-118 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-118 grün

## Entscheidungen

- Was liefert der CSV-Export, wenn ein Aufruf keine Spaltenauswahl mitschickt?
  **Antwort:** Ohne Angabe liefert der Export alle fünf bisherigen Spalten wie heute; nur eine mitgeschickte Auswahl schränkt die Spalten ein.
  _→ eingearbeitet in UC-003, BR-0075, BR-0113, GET /api/konten/{iban}/umsaetze/export, umsatz-export-spalten, umsaetze, NFR-001 · 230558d_
- Wie zeigt die Maske der Spaltenauswahl, dass mindestens eine Spalte ausgewählt bleiben muss?
  **Antwort:** Beim Abwählen der letzten Spalte erscheint der Hinweis an der Auswahl, und der Export bleibt gesperrt, bis wieder eine Spalte gewählt ist.
  _→ eingearbeitet in UC-003, BR-0075, BR-0113, GET /api/konten/{iban}/umsaetze/export, umsatz-export-spalten, umsaetze, NFR-001 · 230558d_
