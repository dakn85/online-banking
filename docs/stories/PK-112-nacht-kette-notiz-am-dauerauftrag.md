# PK-112: NACHT-Kette: Notiz am Dauerauftrag

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

NACHT-Kette: Beim Anlegen eines Dauerauftrags kann der Kunde eine eigene Notiz (höchstens 140 Zeichen) hinterlegen, die nur er sieht und die in der Übersicht seiner Daueraufträge erscheint.

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-112 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-112 grün

## Entscheidungen

- Welche Meldung sieht die Kundin, wenn die Notiz eines neuen Dauerauftrags länger als 140 Zeichen ist?
  **Antwort:** Eine eigene neue Meldung „Die Notiz darf höchstens 140 Zeichen lang sein.“ mit Status 400 und eigener Alternative im Use Case.
  _→ noch nicht in der Spezifikation_
- Wie wird eine Notiz behandelt, die nur aus Leerzeichen besteht?
  **Antwort:** Sie gilt als nicht angegeben: nichts wird gespeichert, kein Fehler, das Feld bleibt in der Übersicht leer (wie BR-0018).
  _→ noch nicht in der Spezifikation_
