# PK-215: Geschäftsregel BR-0138: Rückmeldung aus PK-213

**Art:** Änderung · **Priorität:** Niedrig · **Systeme:** Online-Banking

## Story

Rückmeldung aus PK-213 (Platform Admin (Agent „coding laptop“)):
Die Regel nennt „feste Demo-Empfänger“, aber nicht welche. Umgesetzt ist genau einer, „Möbel Nord GmbH“ mit DE89 3704 0044 0532 0130 00 (so setzen es die Akzeptanztests voraus), dazu alle Konten der Demo-Kundinnen einschließlich Maria Schulz mit „Vorname Nachname“ als Inhaber. Die Demo-Vorlagen und der Dauerauftrag von Jonas nutzen dieselbe IBAN mit anderen Namen („Vorlage 1“, „Hausverwaltung Weber“) und zeigen deshalb „passt nicht“.

Vorschlag: Die festen Demo-Empfänger mit IBAN und Inhabername in BR-0138 aufzählen.
Element: rule BR-0138
Beleg: src/namensabgleich.ts; db/002_ausgangsstand.sql Zeilen 99 bis 107

## Herkunft

Rückmeldung an PK-213 (Platform Admin (Agent „coding laptop“)).

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-215 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-215 grün
