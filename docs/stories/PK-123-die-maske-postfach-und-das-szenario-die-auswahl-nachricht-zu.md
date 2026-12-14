# PK-123: Die Maske postfach und das Szenario „Die Auswahl ‚Nachricht zum Öffnen‘ bietet…

**Art:** Änderung · **Priorität:** Niedrig · **Systeme:** Online-Banking

## Story

Rückmeldung aus PK-122 (Platform Admin (Agent „coding laptop“)):
Die Maske postfach und das Szenario „Die Auswahl ‚Nachricht zum Öffnen‘ bietet gelesene und ungelesene Nachrichten an“ verlangen eine Auswahlliste „Nachricht zum Öffnen“ mit „Öffnen“. Die bestehende Oberfläche öffnet per Klick auf die Zeile, und das Leitbild verbietet Auswahllisten für den Gegenstand einer Aktion. Ich habe die Auswahl zusätzlich zum Zeilenklick gebaut (Status je Eintrag als data-Attribut, nicht sichtbar).

Vorschlag: Entweder die Auswahl in der Maske beibehalten oder das Szenario so formulieren, dass es die Zeilen der Liste prüft.
Element: screen postfach
Beleg: public/seiten/postfach.js, acceptance/specs/postfach.spec:246

## Herkunft

Rückmeldung an PK-122 (Platform Admin (Agent „coding laptop“)).

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-123 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-123 grün
