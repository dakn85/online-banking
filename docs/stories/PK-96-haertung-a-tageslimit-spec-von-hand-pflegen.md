# PK-96: Härtung A: Tageslimit-Spec von Hand pflegen

**Art:** Testpflege · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

_Noch kein Story-Satz._

## Akzeptanztests

- `acceptance/specs/persoenliche-daten.spec`: Die persönlichen Daten zeigen die gespeicherten Angaben
- `acceptance/specs/persoenliche-daten.spec`: Eine falsche TAN speichert nichts und legt keine Nachricht an
- `acceptance/specs/tageslimit.spec`: Die Kundin senkt ihr Tageslimit
- `acceptance/specs/tageslimit.spec`: Eine Überweisung über dem gesenkten Tageslimit wird abgelehnt und das Tageslimit bleibt bestehen

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-96 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-96 grün
