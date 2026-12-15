# PK-196: 3 Blocker des Produktgraphen beheben

**Art:** Änderung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

3 Blocker des Produktgraphen beheben

Der Produktgraph meldet auf main diese Befunde:

1. Blocker: Szenario „Eine Vorlage wird erst nach der Sicherheitsabfrage gelöscht“ wählt „Ja“, keine Maskenskizze zeigt es
   Der Test wählt „Ja“ im Schritt „Die Kundin wählt die Vorlage "Möbel Nord GmbH" zum Löschen und antwortet auf die Sicherheitsabfrage "Ja"“; die Masken, auf denen der Test dort steht (empfaengervorlagen), zeigen kein Bedienelement mit diesem Namen. Zu entscheiden: Fehlt das Element in der Skizze, oder bedient der Test etwas, das die Spezifikation nicht vorsieht?
   Fundstellen: acceptance/specs/empfaengervorlagen.spec:29, acceptance/tests/StepImplementation.ts:835
2. Blocker: Szenario „Der vorgemerkte Auftrag einer Kundin erscheint nicht in der Liste einer anderen Kundin“ wählt „Abmelden“, keine Maskenskizze zeigt es
   Der Test wählt „Abmelden“ im Schritt „Die Kundin meldet sich ab“; die Masken, auf denen der Test dort steht (ueberweisung, vorgemerkte-ueberweisungen, finanzstatus, ueberweisung-bestaetigen), zeigen kein Bedienelement mit diesem Namen. Zu entscheiden: Fehlt das Element in der Skizze, oder bedient der Test etwas, das die Spezifikation nicht vorsieht?
   Fundstellen: acceptance/specs/vorgemerkte-ueberweisungen.spec:116, acceptance/tests/StepImplementation.ts:138
3. Blocker: Szenario „Ein Auftrag einer anderen Kundin wird beim Löschen mit 404 abgelehnt“ wählt „Abmelden“, keine Maskenskizze zeigt es
   Der Test wählt „Abmelden“ im Schritt „Die Kundin meldet sich ab“; die Masken, auf denen der Test dort steht (ueberweisung, vorgemerkte-ueberweisungen), zeigen kein Bedienelement mit diesem Namen. Zu entscheiden: Fehlt das Element in der Skizze, oder bedient der Test etwas, das die Spezifikation nicht vorsieht?
   Fundstellen: acceptance/specs/vorgemerkte-ueberweisungen.spec:133, acceptance/tests/StepImplementation.ts:138

Behebe jeden Befund an seiner Ursache: Ergänze oder berichtige die Spezifikation (Use Case, Maskenskizze, OpenAPI), wo sie das geprüfte Verhalten nicht beschreibt, und den Test, wo er etwas anderes prüft, als die Spezifikation sagt.

## Aufgaben für die Umsetzung

- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-196 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-196 grün
