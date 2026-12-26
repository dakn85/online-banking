# PK-211: Anmeldung mit Kennung und PIN und Abmeldung als Use Case beschreiben

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Kundin möchte ich mich mit meiner Kennung und PIN am Online-Banking anmelden und wieder abmelden, damit nur ich meine Konten sehe.

## Nicht im Scope

Passwort vergessen / PIN zurücksetzen: Die Idee nennt nur Anmeldung und Abmeldung, keine Wiederherstellung der Zugangsdaten.
Sperre des Zugangs nach mehreren Fehlversuchen: Die Idee verlangt nur die Abweisung einer falschen PIN, keine Sperrlogik.
Sitzungs-Timeout und automatische Abmeldung: Nicht gefordert; die Abmeldung erfolgt durch die Kundin.
Registrierung neuer Kundinnen: Nicht Teil der Idee.
Protokollierung und Auswertung der Anmeldungen: Kein Bericht und keine Administration gefordert.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| UC-032 Anmelden mit Kennung und PIN und abmelden | Neu | Use Case neu |
| BR-0133 Falsche PIN wird abgewiesen | Neu | Neu in UC-032 |
| BR-0134 Nach dem Abmelden ist die Anmeldeseite zu sehen | Neu | Neu in UC-032 |
| Vision | Geändert | Abschnitt „Ziele“ geändert |

## Akzeptanztests

- `acceptance/specs/anmeldung.spec`: Abmelden führt zurück zur Anmeldung
- `acceptance/specs/anmeldung.spec`: Die Kundin meldet sich an und sieht ihren Namen im Rahmen
- `acceptance/specs/anmeldung.spec`: Eine Abmeldung ohne gültige Sitzung beantwortet der Dienst mit dem Status 204
- `acceptance/specs/anmeldung.spec`: Eine falsche PIN wird abgewiesen
- `acceptance/specs/anmeldung.spec`: Nach der Abmeldung ist die Sitzung beendet und ein geschützter Aufruf wird mit 401 abgelehnt

## Aufgaben für die Umsetzung

- [ ] UC-032: Use Case neu
- [ ] BR-0133: Neu in UC-032
- [ ] BR-0134: Neu in UC-032
- [ ] Vision: Z-22 neu
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-211 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-211 grün

## Entscheidungen

- PK-100 „Nachricht im Postfach wieder als ungelesen markieren“ ist offen und ändert schon alles, was PK-211 ändern will: Vision vision. Soll PK-211 einen eigenen Entwurf bekommen, oder geht die Arbeit in PK-100 weiter?
  **Antwort:** Mit PK-211 weitermachen
  _→ ohne Änderung: PK-211 bekommt einen eigenen Entwurf; PK-100 bleibt eine eigene Story._
- PK-113 „Dauerauftrag pausieren und danach im Turnus fortsetzen“ ist offen und ändert schon alles, was PK-211 ändern will: Vision vision. Soll PK-211 einen eigenen Entwurf bekommen, oder geht die Arbeit in PK-113 weiter?
  **Antwort:** Mit PK-211 weitermachen
  _→ ohne Änderung: PK-211 bekommt einen eigenen Entwurf; PK-113 bleibt eine eigene Story._
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ist offen und ändert schon alles, was PK-211 ändern will: Vision vision. Soll PK-211 einen eigenen Entwurf bekommen, oder geht die Arbeit in PK-119 weiter?
  **Antwort:** Mit PK-211 weitermachen
  _→ ohne Änderung: PK-211 bekommt einen eigenen Entwurf; PK-119 bleibt eine eigene Story._
- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Anmeldung mit Kennung und PIN: Die Kundin gibt ihre Kennung und ihre PIN ein und meldet sich damit am Online-Banking an; eine falsche PIN wird abgewiesen. Gehört dazu: Abmeldung: Die Kundin meldet sich ab; danach ist die Anmeldeseite zu sehen. Gehört nicht dazu: Passwort vergessen / PIN zurücksetzen: Die Idee nennt nur Anmeldung und Abmeldung, keine Wiederherstellung der Zugangsdaten. Gehört nicht dazu: Sperre des Zugangs nach mehreren Fehlversuchen: Die Idee verlangt nur die Abweisung einer falschen PIN, keine Sperrlogik. Gehört nicht dazu: Sitzungs-Timeout und automatische Abmeldung: Nicht gefordert; die Abmeldung erfolgt durch die Kundin. Gehört nicht dazu: Registrierung neuer Kundinnen: Nicht Teil der Idee. Gehört nicht dazu: Protokollierung und Auswertung der Anmeldungen: Kein Bericht und keine Administration gefordert. Ändert: Vision: Die Vision erhält das Ziel, dass nur die angemeldete Kundin ihre Konten sieht. Legt neu an: Use Case „Anmelden mit Kennung und PIN und abmelden“: Kein bestehender Use Case hat das Ziel der Anmeldung und Abmeldung; die Anwendung kann es bereits, es fehlt die Beschreibung. Legt neu an: Geschäftsregel „Falsche PIN wird abgewiesen“: Die Abweisung einer falschen PIN ist eine Regel der Anmeldung, die der Use Case beschreiben muss. Legt neu an: Geschäftsregel „Nach dem Abmelden ist die Anmeldeseite zu sehen“: Die sichtbare Folge der Abmeldung ist eine Regel, die der Use Case beschreiben muss.
  **Antwort:** Grenze wie aufgeführt
  _→ eingearbeitet in vision, UC-032, BR-0133, BR-0134 · 6a6eb4c_
- Wie behandelt die Anmeldung eine leere Eingabe oder eine PIN, die nicht fünfstellig ist?
  **Antwort:** Jede Eingabe, die nicht zur Kennung und PIN einer Kundin passt, auch eine leere oder nicht fünfstellige, beantwortet der Dienst mit Status 401 und der Meldung „Kennung oder PIN ist falsch.“; Endpunkt und Maske bleiben unverändert.
  _→ eingearbeitet in vision, UC-032, BR-0133, BR-0134 · 6a6eb4c_
- Folgende Punkte schlage ich so vor; übernehmt sie wie aufgeführt oder schreibt Abweichungen in eigenen Worten. 1. Nach erfolgreicher Anmeldung erscheint der Finanzstatus, und der Rahmen zeigt den Namen der angemeldeten Kundin.: Nach der Anmeldung erscheint der Finanzstatus (UC-001), der Rahmen zeigt den Namen der Kundin; eine andere Startseite gibt es nicht. (Grundlage: Ziel Z-4 und GET /api/sitzung; Stück Anmeldung mit Kennung und PIN) 2. Eine abgewiesene Anmeldung lässt die Anmeldeseite stehen, legt keine Sitzung an und zeigt die Meldung „Kennung oder PIN ist falsch.“, auch bei unbekannter Kennung.: So: Status 401, gleiche Meldung für unbekannte Kennung und falsche PIN, ohne zu sagen, was nicht stimmt; die Kundin kann es erneut versuchen. (Grundlage: POST /api/anmeldung; Stück Anmeldung mit Kennung und PIN) 3. Die Abmeldung ist von jeder Seite aus über den Knopf „Abmelden“ im Rahmen der Oberfläche möglich.: So: der Rahmen zeigt den Knopf „Abmelden“ auf allen Seiten der angemeldeten Kundin. (Grundlage: Rahmen der Oberfläche (GET /api/sitzung) und der bestehende Schritt „Die Kundin meldet sich ab“; Stück Abmeldung) 4. Nach dem Abmelden ist die Anmeldeseite ohne weitere Meldung zu sehen; geschützte Seiten und Endpunkte führen danach nur auf die Anmeldeseite beziehungsweise antworten mit 401.: So: kein „Sie sind abgemeldet.“, nur die Anmeldeseite; die Abmeldung ohne gültige Sitzung antwortet mit 204 und ändert nichts. (Grundlage: POST /api/abmeldung und UC-001 A1; Stück Abmeldung)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in vision, UC-032, BR-0133, BR-0134 · 6a6eb4c_
