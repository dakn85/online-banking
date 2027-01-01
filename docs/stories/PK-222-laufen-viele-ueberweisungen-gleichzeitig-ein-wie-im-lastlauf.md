# PK-222: Laufen viele Überweisungen gleichzeitig ein, wie im Lastlauf am Monatsersten, reichen die Verbindungen des nie begrenzten Verbindungspools nicht, die Anfragen…

**Art:** Fehler · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Im Betrieb (test) tritt der Fehler „timeout exceeded when trying to connect“ auf: 4031 Vorkommen seit 13.12.2026, 17:19:55.
## Befund aus dem Betrieb
- Fehler: `Error` (Zeitüberschreitung) im Dienst `online-banking`
- Aufruf: `POST /api/ueberweisungen` → POST /api/ueberweisungen (UC-002)
- Zuerst in Version `fa40b53`
- Während Lastlauf „Überweisen aus Vorlagen am Monatsersten“ 27.12. 00:33–00:39
- Akzeptanztests zu diesen Use Cases: 45, davon rot: 0

## Stacktrace (eigener Code)

```
Error: timeout exceeded when trying to connect
  at geprueft (dist/datenbank.js:40)
  at kundeMitKennung (dist/kunden.js:32)
```

## Urteil der KI: Codefehler

Laufen viele Überweisungen gleichzeitig ein, wie im Lastlauf am Monatsersten, reichen die Verbindungen des nie begrenzten Verbindungspools nicht, die Anfragen warten länger als fünf Sekunden, und der Dienst meldet die Datenbank fälschlich als nicht erreichbar mit 503, statt die Überweisung…

**Ursache:** im Code

**Soll:** Die Spezifikation verlangt etwas anderes.

**Belege:**
- Der Verbindungspool wird ohne Obergrenze angelegt und wartet je Anfrage höchstens fünf Sekunden auf eine freie Verbindung. (datenbank.ts:16)
- Jede Überweisung belegt eine Poolverbindung für eine ganze Transaktion mit vielen Abfragen hintereinander. (ueberweisung.ts:169)
- Ein abgelaufener Verbindungswunsch wird als nicht erreichbare Datenbank gemeldet und mit 503 beantwortet. (main.ts:420)
- Während des Lastlaufs mit vielen gleichzeitigen Überweisungen tritt der Verbindungszeitüberschreitung salvenartig auf. (Log 00:39:39)

## Was zu klären ist

- Weicht das Verhalten von der Spezifikation ab? Dann zuerst ein Akzeptanztest mit dem Tag dieser Story, der den Fehler nachstellt: Er geht diesen Weg und ist rot, solange die Behebung fehlt. Dieselbe Fassung des Tests muss danach grün werden, erst dann gilt der Fehler als nachgewiesen behoben; dazu 24 Stunden ohne Vorkommen im Betrieb.
- Stimmt das Verhalten, und nur die Technik passt nicht (Protokollstufe, Konfiguration, Fehlerbehandlung)? Dann wird die Story zur Art Technik: ohne Änderung an der Spezifikation, ohne Akzeptanztest und ohne Abnahme.

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-222 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-222 grün
