# PK-212: Wertpapierorder mit Kurswert über 250.000 Euro automatisch ablehnen

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich, dass eine Wertpapierorder mit einem Kurswert über 250.000 Euro in der Vorschau und beim Bestätigen abgelehnt wird und ich die Meldung dazu am Feld Stück sehe, damit ich weiß, dass die Bank solche Aufträge nicht annimmt, und Stück oder Limit anpassen kann.

## Nicht im Scope

Konfigurierbare Grenze je Kunde oder Depot: Die Idee nennt nur eine feste Grenze von 250.000 Euro, keine individuelle Einstellung.
Freigabe oder Genehmigung durch die Bank bei Überschreitung: Die Idee verlangt eine automatische Ablehnung, keinen Genehmigungsweg.
Benachrichtigung im Postfach über die Ablehnung: Die Idee nennt nur die Ablehnung, keine Nachricht im Postfach.
Auswertung oder Report abgelehnter Orders: Die Idee verlangt keine Auswertung.
Grenze für Überweisungen, Daueraufträge oder Umbuchungen: Die Idee betrifft nur Wertpapieraufträge.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen | Geändert | Beschreibung geändert, Antwort 422 geändert, Weitere Angaben geändert |
| Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen | Geändert | Beschreibung geändert, Antwort 422 geändert, Weitere Angaben geändert |
| Wertpapierorder | Geändert | Skizze neu |
| UC-031 Wertpapierorder erfassen und bestätigen | Geändert | Schritt 4 geändert, Schritt 7 geändert, A11 neu: Kurswert der Order über der Grenze von 250.000 €, und 1 weitere |
| BR-0135 Betragsgrenze von 250.000 Euro für Wertpapierorders | Neu | Neu in UC-031 |
| Vision | Geändert | Abschnitt „Ziele“ geändert |

## Akzeptanztests

- `acceptance/specs/wertpapierorder.spec`: Ein Auftrag einen Cent über der Grenze wird schon in der Vorschau abgelehnt
- `acceptance/specs/wertpapierorder.spec`: Ein Auftrag einen Cent unter der Grenze wird angenommen
- `acceptance/specs/wertpapierorder.spec`: Ein Auftrag genau auf der Grenze wird angenommen

## Aufgaben für die Umsetzung

- [ ] Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen: Beschreibung geändert
- [ ] Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen: Antwort 422 geändert
- [ ] Kurswert, Kosten und Gesamtbetrag einer Wertpapierorder vor dem Bestätigen: Weitere Angaben geändert
- [ ] Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen: Beschreibung geändert
- [ ] Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen: Antwort 422 geändert
- [ ] Wertpapierorder bestätigen, genau einmal erfassen und ausführen oder offen anlegen: Weitere Angaben geändert
- [ ] Wertpapierorder: Skizze neu
- [ ] UC-031: Schritt 4 geändert
- [ ] UC-031: Schritt 7 geändert
- [ ] UC-031: A11 neu: Kurswert der Order über der Grenze von 250.000 €
- [ ] UC-031: BR-0135 neu: Betragsgrenze von 250.000 Euro für Wertpapierorders
- [ ] BR-0135: Neu in UC-031
- [ ] Vision: Z-21 geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-212 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-212 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Wertpapierorder mit Betragsgrenze prüfen: Beim Bestätigen einer Wertpapierorder wird der Gesamtbetrag der Order gegen die Grenze von 250.000 Euro geprüft; die Order wird nur erfasst und ausgeführt, wenn der Gesamtbetrag die Grenze nicht überschreitet. Gehört dazu: Order über der Grenze ablehnen und Meldung anzeigen: Überschreitet der Gesamtbetrag der Order 250.000 Euro, wird die Order nicht erfasst und nicht ausgeführt; die Kundin sieht eine Meldung, dass der Auftrag die Grenze von 250.000 Euro überschreitet und abgelehnt wurde. Gehört nicht dazu: Konfigurierbare Grenze je Kunde oder Depot: Die Idee nennt nur eine feste Grenze von 250.000 Euro, keine individuelle Einstellung. Gehört nicht dazu: Freigabe oder Genehmigung durch die Bank bei Überschreitung: Die Idee verlangt eine automatische Ablehnung, keinen Genehmigungsweg. Gehört nicht dazu: Benachrichtigung im Postfach über die Ablehnung: Die Idee nennt nur die Ablehnung, keine Nachricht im Postfach. Gehört nicht dazu: Auswertung oder Report abgelehnter Orders: Die Idee verlangt keine Auswertung. Gehört nicht dazu: Grenze für Überweisungen, Daueraufträge oder Umbuchungen: Die Idee betrifft nur Wertpapieraufträge. Ändert: Use Case UC-031: Der Bestätigungsschritt der Wertpapierorder erhält die Ablehnung über der Grenze als neuen Fall. Ändert: Geschäftsregel BR-0126: Der Gesamtbetrag der Order ist der Wert, gegen den die Grenze von 250.000 Euro geprüft wird. Ändert: Entität Wertpapierorder: Die Order trägt den Gesamtbetrag, der gegen die Grenze geprüft wird. Ändert: Endpunkt POST /api/wertpapierorders: Der Endpunkt bestätigt und erfasst die Order; er muss die Ablehnung über der Grenze liefern. Ändert: Vision: Das Ziel der automatischen Ablehnung über der Grenze ergänzt die Vision des Online-Bankings. Ändert: Vision Z-21: Hängt an Use Case UC-031: Die Vision Z-21 beschreibt nur Erfassen und Bestätigen der Wertpapierorder; die neue Ablehnung über der Grenze als Teil des Bestätigu… Ändert: Maske wertpapierorder: Hängt an Use Case UC-031: Die Maske Wertpapierorder zeigt die Bestätigung und muss die neue Ablehnung über der Grenze samt Meldung aufnehmen. Legt neu an: Geschäftsregel „Betragsgrenze von 250.000 Euro für Wertpapierorders“: Die Grenze und ihre Ablehnung sind eine neue Regel, die die Bestätigung der Order erweitert.
  **Antwort:** Maßgeblich ist der Auftragswert, also der Kurswert der Order (Stück mal Kurs, bei Limit Stück mal Limit), ohne Kosten, für Kauf und Verkauf. Ein Auftrag über genau 250.000,00 € ist zulässig. Erst ab 250.000,01 € lehnt die Bank ab.
  _→ ohne Änderung: Bleibt unverändert: Der geprüfte Wert ist der Kurswert ohne Kosten; BR-0126 und das Attribut kurswert der Entität Wertpapierorder bestimmen ihn bereits, deshalb bleiben beide unverändert._
- Wenn eine Order die Grenze von 250.000 Euro überschreitet und zugleich die Deckung nicht reicht (bzw. beim Verkauf der verkaufbare Bestand): Welche Meldung sieht die Kundin?
  **Antwort:** Die Meldung zur Grenze: der Dienst prüft den Kurswert der Order direkt nach den Feldregeln und vor Deckung und Bestand.
  _→ eingearbeitet in UC-031, BR-0135, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, vision, wertpapierorder · 3083b3d_
- Bitte bestätige diese Punkte zur Ablehnung über der Grenze. 1. Die Grenze von 250.000 Euro prüft der Dienst auch in der Vorschau („Weiter“), nicht erst beim Bestätigen: POST /api/wertpapierorders/vorschau antwortet bei Überschreitung mit 422 und derselben Meldung: Ja, die Vorschau prüft die Grenze mit und antwortet mit 422 und derselben Meldung. (Grundlage: Endpunkt POST /api/wertpapierorders/vorschau und BR-0127, die Deckung wird in Vorschau und Anlegen geprüft) 2. Bei Überschreitung antwortet der Dienst mit 422 und der Meldung am Feld Stück; die Seite bleibt bei den Angaben der Order.: Ja, 422, Meldung am Feld Stück, die Seite bleibt bei den Angaben. (Grundlage: Alternative A2 des Use Case UC-031 und BR-0127) 3. Es entsteht keine Order: der Dienst erfasst nichts und führt nichts aus, auch keine Order mit Status abgelehnt.: Ja, es wird keine Order erfasst; wie bei BR-0127 legt der Dienst nichts an. (Grundlage: BR-0127 und BR-0131) 4. Die Grenze gilt beim Bestätigen: eine offene Limit-Order führt der Dienst nach BR-0129 auch dann aus, wenn ihr Kurswert zum Ausführungskurs 250.000 Euro übersteigt.: Ja, BR-0129 bleibt unverändert; geprüft wird der Auftragswert (Stück mal Limit) beim Bestätigen. (Grundlage: BR-0129 und Entität Wertpapierorder)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-031, BR-0135, POST /api/wertpapierorders/vorschau, POST /api/wertpapierorders, vision, wertpapierorder · 3083b3d_
