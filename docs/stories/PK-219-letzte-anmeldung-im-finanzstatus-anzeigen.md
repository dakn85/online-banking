# PK-219: Letzte Anmeldung im Finanzstatus anzeigen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Kundin möchte ich im Finanzstatus sehen, wann ich mich zuletzt angemeldet habe, damit ich eine fremde Anmeldung bemerke.

## Nicht im Scope

Anmeldeverlauf mit mehreren Anmeldungen: Die Idee fragt nur nach der letzten Anmeldung, nicht nach einer Liste.
Benachrichtigung bei neuer Anmeldung (Postfach, E-Mail): Die Idee verlangt nur die Anzeige, keine aktive Meldung.
Gerät, Ort oder IP-Adresse der Anmeldung: Nicht genannt; die Idee nennt nur den Zeitpunkt.
Sperren des Zugangs oder Melden einer fremden Anmeldung: Reaktion auf eine fremde Anmeldung ist nicht gefordert.
Anzeige in der Administration oder in Berichten: Nicht gefordert.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Zustand nur im Speicher, Ausgangsstand über den Test-Reset | Geändert | Entscheidung geändert |
| Anmelden mit Kennung und PIN | Geändert | Beschreibung geändert, Use Cases neu |
| Angemeldete Kundin | Geändert | Beschreibung geändert, Use Cases neu |
| Sitzung | Geändert | Entität neu, Eigenschaft vorherigeAnmeldung neu |
| Architektur | Geändert | Laufzeitsicht geändert |
| Kunde | Geändert | Attribut letzteAnmeldung neu, Attribut vorherigeAnmeldung neu, Einschränkungen geändert |
| Finanzstatus | Geändert | Feld Letzte Anmeldung neu, Aktion Überweisen entfällt, Skizze neu |
| UC-001 Finanzstatus anzeigen | Geändert | Ziele geändert, Notizen geändert, Schritt 12 neu, und 3 weitere |
| BR-0144 Anzeige der letzten Anmeldung | Neu | Neu in UC-001 |
| BR-0145 Zeitpunkt der Anmeldung festhalten | Neu | Neu in UC-001 |
| Vision | Geändert | Abschnitt „Ziele“ geändert |

## Akzeptanztests

- `acceptance/specs/finanzstatus.spec`: Der Zeitpunkt der letzten Anmeldung bleibt beim erneuten Aufruf des Finanzstatus gleich
- `acceptance/specs/finanzstatus.spec`: Die erste Anmeldung zeigt den Hinweis statt eines Zeitpunkts
- `acceptance/specs/finanzstatus.spec`: Die zweite Anmeldung liefert den Zeitpunkt der ersten Anmeldung als vorherigeAnmeldung
- `acceptance/specs/finanzstatus.spec`: Die zweite Anmeldung zeigt einen Zeitpunkt statt des Hinweises
- `acceptance/specs/finanzstatus.spec`: Eine fehlgeschlagene Anmeldung zählt nicht als letzte Anmeldung

## Aufgaben für die Umsetzung

- [ ] Zustand nur im Speicher, Ausgangsstand über den Test-Reset: Entscheidung geändert
- [ ] Anmelden mit Kennung und PIN: Beschreibung geändert
- [ ] Anmelden mit Kennung und PIN: Use Cases neu
- [ ] Angemeldete Kundin: Beschreibung geändert
- [ ] Angemeldete Kundin: Use Cases neu
- [ ] Sitzung: Entität neu
- [ ] Sitzung: Eigenschaft vorherigeAnmeldung neu
- [ ] Architektur: Laufzeitsicht geändert
- [ ] Kunde: Attribut letzteAnmeldung neu
- [ ] Kunde: Attribut vorherigeAnmeldung neu
- [ ] Kunde: Einschränkungen geändert
- [ ] Finanzstatus: Feld Letzte Anmeldung neu
- [ ] Finanzstatus: Aktion Überweisen entfällt
- [ ] Finanzstatus: Skizze neu
- [ ] UC-001: Ziele geändert
- [ ] UC-001: Notizen geändert
- [ ] UC-001: Schritt 12 neu
- [ ] UC-001: A6 neu: Erste Anmeldung
- [ ] UC-001: BR-0144 neu: Anzeige der letzten Anmeldung
- [ ] UC-001: BR-0145 neu: Zeitpunkt der Anmeldung festhalten
- [ ] BR-0144: Neu in UC-001
- [ ] BR-0145: Neu in UC-001
- [ ] Vision: Z-23 neu
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-219 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-219 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Zeitpunkt der letzten Anmeldung anzeigen: Die Kundin sieht im Finanzstatus Datum und Uhrzeit ihrer letzten Anmeldung, damit sie eine fremde Anmeldung bemerkt. Gehört dazu: Zeitpunkt der Anmeldung speichern: Bei jeder erfolgreichen Anmeldung wird der Zeitpunkt am Kunden gespeichert; angezeigt wird der Zeitpunkt der vorherigen Anmeldung, nicht der aktuellen. Gehört nicht dazu: Anmeldeverlauf mit mehreren Anmeldungen: Die Idee fragt nur nach der letzten Anmeldung, nicht nach einer Liste. Gehört nicht dazu: Benachrichtigung bei neuer Anmeldung (Postfach, E-Mail): Die Idee verlangt nur die Anzeige, keine aktive Meldung. Gehört nicht dazu: Gerät, Ort oder IP-Adresse der Anmeldung: Nicht genannt; die Idee nennt nur den Zeitpunkt. Gehört nicht dazu: Sperren des Zugangs oder Melden einer fremden Anmeldung: Reaktion auf eine fremde Anmeldung ist nicht gefordert. Gehört nicht dazu: Anzeige in der Administration oder in Berichten: Nicht gefordert. Ändert: Use Case UC-001: Finanzstatus anzeigen bekommt die Anzeige der letzten Anmeldung. Ändert: Maske finanzstatus: Die Maske zeigt zusätzlich den Zeitpunkt der letzten Anmeldung; offene Stories PK-71, PK-72 ändern sie ebenfalls. Ändert: Endpunkt POST /api/anmeldung: Bei erfolgreicher Anmeldung wird der Zeitpunkt festgehalten. Ändert: Endpunkt GET /api/sitzung: Liefert die angemeldete Kundin; könnte den Zeitpunkt der letzten Anmeldung mitliefern. Ändert: Entität Kunde: Entität erhält das Feld Zeitpunkt der letzten Anmeldung. Legt neu an: Geschäftsregel „Anzeige der letzten Anmeldung“: Regel: Angezeigt wird der Zeitpunkt der vorherigen erfolgreichen Anmeldung; bei der ersten Anmeldung gibt es keinen Zeitpunkt und es erscheint ein fester Hinwe… Legt neu an: Geschäftsregel „Zeitpunkt der Anmeldung festhalten“: Regel: Jede erfolgreiche Anmeldung speichert den Zeitpunkt und merkt sich den vorherigen. Offen, ob es sich mit ändert: Vision Z-4 (Online-Banking), erfüllt von Use Case UC-001: Ob die Anzeige der letzten Anmeldung zum Einstieg nach der Anmeldung zählt und ein Ziel oder eine Messgröße ergänzt wird, entscheidet die Besitzerin der Änderu…
  **Antwort:** Grenze wie aufgeführt
  _→ eingearbeitet in UC-001, BR-0144, BR-0145, Kunde, POST /api/anmeldung, GET /api/sitzung, Schema Sitzung, finanzstatus, architektur, ADR-002, vision · ff76359_
- Wie lange zeigt der Finanzstatus den Zeitpunkt der vorherigen Anmeldung an?
  **Antwort:** Solange die Sitzung besteht: Jeder Aufruf des Finanzstatus zeigt denselben Zeitpunkt der Anmeldung vor dieser Sitzung, auch wenn sich die Kundin zwischendurch anderswo anmeldet.
  _→ eingearbeitet in UC-001, BR-0144, BR-0145, Kunde, POST /api/anmeldung, GET /api/sitzung, Schema Sitzung, finanzstatus, architektur, ADR-002, vision · ff76359_
- Soll die Vision für die Anzeige der letzten Anmeldung ein eigenes Ziel bekommen?
  **Antwort:** Neues Ziel Z-23 „Letzte Anmeldung im Finanzstatus sehen“ mit Maß: Anteil der Finanzstatus-Aufrufe, die den Zeitpunkt der vorherigen Anmeldung oder den Hinweis auf die erste Anmeldung zeigen, Zielwert 100 %; UC-001 wird dem Ziel zugeordnet, Z-4 bleibt unverändert.
  _→ eingearbeitet in UC-001, BR-0144, BR-0145, Kunde, POST /api/anmeldung, GET /api/sitzung, Schema Sitzung, finanzstatus, architektur, ADR-002, vision · ff76359_
- Diese Punkte setzt die Story nach dem Muster der bestehenden Elemente; bitte bestätigen oder abweichend beantworten. 1. Darstellung des Zeitpunkts im Finanzstatus: Datum und Uhrzeit als „TT.MM.JJJJ, HH:mm Uhr“ ohne Sekunden in der Zeit von Europe/Berlin, wie die Zeile „Stand“ beim Gesamtvermögen. (Grundlage: Maske finanzstatus, Zeile „Stand“) 2. Platz und Beschriftung auf der Maske: Eine Zeile mit der Beschriftung „Letzte Anmeldung“ im Kopf der Maske unter der Begrüßung; beim ersten Anmelden steht dort statt des Zeitpunkts der feste Hinweistext. (Grundlage: Maske finanzstatus, Kopf) 3. Ausgangsstand und Test-Reset: Nach dem Test-Reset und für die Lastkunden gibt es keine frühere Anmeldung: Die erste Anmeldung danach zeigt den Hinweistext, die zweite den Zeitpunkt der ersten. Der Zeitpunkt liegt wie die übrigen Kundendaten nur im Speicher (ADR-002). (Grundlage: Entität Kunde, ADR-002, Test-Reset) 4. Was zählt als Anmeldung: Nur eine erfolgreiche Anmeldung speichert den Zeitpunkt; 401 bei falscher Kennung oder PIN ändert nichts, und das Abrufen von GET /api/sitzung zählt nicht als Anmeldung. (Grundlage: POST /api/anmeldung) 5. Fehler- und Randfälle im Use Case: Keine neue Fehlermeldung: Ohne gültige Sitzung gilt weiter A1 (401, Umleitung); der Zeitpunkt wird nur gezeigt, wenn eine Sitzung besteht. Geändert werden nur UC-001 (Standardablauf plus eine Alternative für die erste Anmeldung) und die Maske finanzstatus, kein weiterer Use Case. (Grundlage: UC-001 A1, NFR-001)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-001, BR-0144, BR-0145, Kunde, POST /api/anmeldung, GET /api/sitzung, Schema Sitzung, finanzstatus, architektur, ADR-002, vision · ff76359_
- Die README sagt: Mit DATABASE_URL liegen Kundinnen, Konten und persönliche Daten in Postgres, nur die Sitzungen bleiben im Speicher. BR-0145 und ADR-002 legen den Zeitpunkt der letzten Anmeldung dagegen nur in den Speicher. Wo steht der Zeitpunkt, wenn der Dienst mit DATABASE_URL läuft? (Aussage „Der Zeitpunkt der letzten Anmeldung liegt wie die übrigen Kundendaten nur im…“)
  **Antwort:** Mit DATABASE_URL in Postgres am Kunden, ohne DATABASE_URL im Speicher: Der Zeitpunkt übersteht einen Neustart, Test-Reset und Ausgangsstand der Datenbank setzen ihn zurück; ADR-002, die Entität Kunde und BR-0145 nennen beide Ablagen.
  _→ eingearbeitet in ADR-002, Kunde, UC-001, BR-0145 · 2acb1d5_
