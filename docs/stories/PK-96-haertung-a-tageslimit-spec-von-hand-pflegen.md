# PK-96: Härtung A: Tageslimit-Spec von Hand pflegen

**Art:** Testpflege · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

_Noch kein Story-Satz._

## Akzeptanztests

- `acceptance/specs/persoenliche-daten.spec`: Die Bestätigungsnachricht kommt von der Aventa Bank und trägt das Datum der Änderung
- `acceptance/specs/persoenliche-daten.spec`: Die Kundin ändert ihre E-Mail-Adresse mit richtiger TAN
- `acceptance/specs/persoenliche-daten.spec`: Die persönlichen Daten zeigen die gespeicherten Angaben
- `acceptance/specs/persoenliche-daten.spec`: Eine Änderung der Anschrift legt eine Bestätigungsnachricht im Postfach an
- `acceptance/specs/persoenliche-daten.spec`: Eine falsche TAN speichert nichts und legt keine Nachricht an
- `acceptance/specs/persoenliche-daten.spec`: Eine falsche TAN wird vom Dienst mit 422 beantwortet
- `acceptance/specs/persoenliche-daten.spec`: Eine Postleitzahl ohne 5 Ziffern wird abgelehnt
- `acceptance/specs/persoenliche-daten.spec`: Eine TAN ohne 6 Ziffern wird abgelehnt
- `acceptance/specs/persoenliche-daten.spec`: Eine ungültige Postleitzahl wird vom Dienst mit 400 beantwortet
- `acceptance/specs/persoenliche-daten.spec`: Mehrere geänderte Angaben ergeben genau eine Nachricht in fester Reihenfolge
- `acceptance/specs/persoenliche-daten.spec`: Ungültiges Feld und falsche TAN werden mit 400 beantwortet, die TAN wird erst danach geprüft
- `acceptance/specs/persoenliche-daten.spec`: Unveränderte Angaben legen keine Bestätigungsnachricht an
- `acceptance/specs/tageslimit.spec`: Das Tageslimit zeigt anfangs das Standardlimit
- `acceptance/specs/tageslimit.spec`: Die Kundin hebt ihr gesenktes Tageslimit bis zum Standardlimit an
- `acceptance/specs/tageslimit.spec`: Die Kundin senkt ihr Tageslimit
- `acceptance/specs/tageslimit.spec`: Ein Tageslimit über dem Standardlimit wird abgelehnt

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-96 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-96 grün
