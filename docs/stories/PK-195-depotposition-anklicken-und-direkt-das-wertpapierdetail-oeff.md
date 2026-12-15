# PK-195: Depotposition anklicken und direkt das Wertpapierdetail öffnen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Kundin möchte ich im Depot eine Position anklicken und direkt das Wertpapierdetail dieses Wertpapiers öffnen, damit ich Kurs, Kursverlauf, eigenen Bestand und Kaufen/Verkaufen ohne Umweg über die Wertpapiersuche erreiche. Die ganze Zeile führt ins Detail, wie die Treffer der Wertpapiersuche.

## Nicht im Scope

Kaufen/Verkaufen direkt aus der Depotzeile: Die Idee verlangt nur den Weg ins Wertpapierdetail; die Order selbst bleibt bei UC-031.
Sortierung oder Filter des Depots: Nicht gefordert; das Depot zeigt die Positionen wie bisher.
Kennzeichnung der Positionen mit Gewinn/Verlust in der Zeile: Nicht gefordert; Depotwert und Gewinn/Verlust zeigt das Depot bereits nach BR-0118.
Tastatur- oder Screenreader-Bedienung der Zeile: Nicht ausdrücklich gefordert; Barrierefreiheit ist nicht Teil dieser Story.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Depot | Geändert | Aktion Öffnen neu, Skizze geändert |
| UC-027 Wertpapierdepot ansehen | Geändert | Schritt 5 geändert, A3 neu: Position anklicken und ins Wertpapierdetail wechseln |
| UC-030 Wertpapierdetail ansehen | Geändert | Schritt 1 geändert |

## Akzeptanztests

- `acceptance/specs/depot.spec`: Das Depot ist ohne Anmeldung nicht erreichbar
- `acceptance/specs/depot.spec`: Die Zeile einer Depotposition öffnet das Wertpapierdetail ihres Wertpapiers
- `acceptance/specs/wertpapier.spec`: Das Wertpapierdetail ist ohne Anmeldung nicht erreichbar

## Aufgaben für die Umsetzung

- [ ] Depot: Aktion Öffnen neu
- [ ] Depot: Skizze geändert
- [ ] UC-027: Schritt 5 geändert
- [ ] UC-027: A3 neu: Position anklicken und ins Wertpapierdetail wechseln
- [ ] UC-030: Schritt 1 geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-195 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-195 grün

## Entscheidungen

- Wenn das Wertpapierdetail aus dem Depot geöffnet wurde: Wohin führt der Weg von dort zurück?
  **Antwort:** Wie heute: Der Knopf „Wertpapiersuche“ bleibt und führt zur Wertpapiersuche, auch wenn das Detail aus dem Depot geöffnet wurde; UC-030 und die Maske Wertpapier bleiben unverändert.
  _→ eingearbeitet in UC-027, depot, UC-030_
