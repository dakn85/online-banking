# PK-217: Sammelauftrag: mehrere Überweisungen erfassen, prüfen, entfernen und mit einer Freigabe ausführen

**Art:** Neu · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich mehrere Überweisungen als Posten eines Sammelauftrags erfassen, die Posten vor dem Absenden als Liste mit Summe prüfen, einzelne Posten entfernen und den ganzen Auftrag mit einer Freigabe ausführen, damit ich meine Monatsrechnungen in einem Schritt bezahle und mein Tageslimit dabei für die Summe aller Posten gilt.

## Nicht im Scope

Sammelauftrag als Termin- oder Dauerauftrag vormerken: Die Idee nennt nur die sofortige Ausführung mit einer Freigabe, keine Terminierung oder Wiederholung.
Sammelauftrag speichern und später fortsetzen: Die Idee verlangt kein Wiederaufnehmen eines angefangenen Sammelauftrags.
Sammelauftrag als Empfängervorlage oder Vorlage speichern: Die Idee nennt keine Vorlagen für Sammelaufträge.
Posten nachträglich ändern oder neu sortieren: Die Idee nennt nur Erfassen, Prüfen und Entfernen einzelner Posten.
Teilausführung bei Überschreiten des Tageslimits: Die Idee sagt nur, dass das Tageslimit für die Summe aller Posten gilt; eine Teilausführung ist nicht gefordert.
Benachrichtigung oder Bestätigungsnachricht im Postfach: Die Idee verlangt keine Nachricht an die Kundin.
Historie oder Report ausgeführter Sammelaufträge: Die Idee nennt keine Auswertung oder Übersicht früherer Sammelaufträge.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Überweisung vom Girokonto ausführen | Geändert | Beschreibung geändert |
| Sammelauftrag anlegen und einen Posten hinzufügen | Neu | Endpunkt neu |
| Einzelnen Posten aus dem Sammelauftrag entfernen | Neu | Endpunkt neu |
| Sammelauftrag mit einer Freigabe ausführen | Neu | Endpunkt neu |
| Ueberweisung | Geändert | Eigenschaft sammelauftragId neu |
| SammelauftragspostenAuftrag | Neu | Schema neu |
| Sammelauftrag | Neu | Schema neu, Entität neu, Maske neu |
| Sammelauftragsposten | Neu | Schema neu, Entität neu |
| Architektur | Geändert | Bausteinsicht geändert, Querschnittliche Konzepte geändert |
| Überweisung | Geändert | Beschreibung geändert, Attribut auftragsId geändert, Attribut namensabgleich geändert, und 2 weitere, Use Case UC-033 neu, Aktion Als Posten hinzufügen neu, Aktion Sammelauftrag prüfen neu, und 1 weitere |
| Zugriffsschutz des Finanzstatus | Geändert | Anforderung geändert, Gilt für geändert |
| UC-002 Überweisung vom Girokonto | Geändert | Schritt 7 geändert, BR-0005 geändert |
| BR-0005 Genau einmalige Ausführung | Geändert | Text geändert |
| UC-015 Tageslimit für Überweisungen festlegen | Geändert | BR-0070 geändert |
| BR-0070 Tageslimit der Kundin | Geändert | Text geändert |
| UC-033 Sammelauftrag aus mehreren Überweisungen ausführen | Neu | Use Case neu |
| BR-0140 Posten eines Sammelauftrags | Neu | Neu in UC-033 |
| BR-0139 Freigabe nur mit mindestens einem Posten | Neu | Neu in UC-033 |
| BR-0142 Tageslimit für die Summe aller Posten des Sammelauftrags | Neu | Neu in UC-033 |
| BR-0141 Ausführung eines Sammelauftrags | Neu | Neu in UC-033 |
| Vision | Geändert | Abschnitt „Abgrenzung“ geändert |

## Akzeptanztests

- `acceptance/specs/sammelauftrag.spec`: Der letzte Posten lässt sich entfernen und die Maske zeigt den Hinweis
- `acceptance/specs/sammelauftrag.spec`: Die Endpunkte des Sammelauftrags sind ohne Anmeldung nicht erreichbar
- `acceptance/specs/sammelauftrag.spec`: Die Freigabe eines unbekannten Sammelauftrags wird mit 404 abgelehnt
- `acceptance/specs/sammelauftrag.spec`: Die Freigabe ohne Posten wird abgelehnt und die Maske zeigt den Hinweis
- `acceptance/specs/sammelauftrag.spec`: Die Kundin entfernt einen Posten und die Summe sinkt
- `acceptance/specs/sammelauftrag.spec`: Die Kundin erfasst zwei Posten und sieht sie als Liste mit der Summe
- `acceptance/specs/sammelauftrag.spec`: Die Kundin gibt den Sammelauftrag frei und der Saldo sinkt um die Summe
- `acceptance/specs/sammelauftrag.spec`: Die Summe genau in Höhe des Tageslimits wird angenommen
- `acceptance/specs/sammelauftrag.spec`: Die Summe über dem Tageslimit wird abgelehnt
- `acceptance/specs/sammelauftrag.spec`: Die Summe über dem verfügbaren Betrag wird abgelehnt und kein Posten ausgeführt
- `acceptance/specs/sammelauftrag.spec`: Ein doppelter Klick auf Freigeben führt den Sammelauftrag nur einmal aus
- `acceptance/specs/sammelauftrag.spec`: Ein Posten eines ausgeführten Sammelauftrags lässt sich nicht entfernen
- `acceptance/specs/sammelauftrag.spec`: Ein Posten mit der Kennung eines fremden Sammelauftrags wird angenommen
- `acceptance/specs/sammelauftrag.spec`: Ein Posten mit einem fremden Auftraggeberkonto wird mit 403 abgelehnt
- `acceptance/specs/sammelauftrag.spec`: Ein Posten mit einer IBAN außerhalb des SEPA-Raums wird mit 400 abgelehnt
- `acceptance/specs/sammelauftrag.spec`: Ein Posten zu einem ausgeführten Sammelauftrag wird mit 404 abgelehnt
- `acceptance/specs/sammelauftrag.spec`: Ein unbekannter Sammelauftrag wird beim Entfernen eines Postens mit 404 abgelehnt
- `acceptance/specs/terminueberweisung.spec`: Beim Vormerken gilt das Tageslimit nicht
- `acceptance/specs/terminueberweisung.spec`: Eine Terminüberweisung wird vorgemerkt und nichts gebucht
- `acceptance/specs/ueberweisung.spec`: Der Dienst lehnt bei Verletzung von verfügbarem Betrag und Tageslimit mit der Meldung zum verfügbaren Betrag ab

## Aufgaben für die Umsetzung

- [ ] Überweisung vom Girokonto ausführen: Beschreibung geändert
- [ ] Sammelauftrag anlegen und einen Posten hinzufügen: Endpunkt neu
- [ ] Einzelnen Posten aus dem Sammelauftrag entfernen: Endpunkt neu
- [ ] Sammelauftrag mit einer Freigabe ausführen: Endpunkt neu
- [ ] Ueberweisung: Eigenschaft sammelauftragId neu
- [ ] SammelauftragspostenAuftrag: Schema neu
- [ ] Sammelauftrag: Schema neu
- [ ] Sammelauftragsposten: Schema neu
- [ ] Architektur: Bausteinsicht geändert
- [ ] Architektur: Querschnittliche Konzepte geändert
- [ ] Überweisung: Beschreibung geändert
- [ ] Überweisung: Attribut auftragsId geändert
- [ ] Überweisung: Attribut namensabgleich geändert
- [ ] Überweisung: Attribut sammelauftragId neu
- [ ] Überweisung: Beziehung zu Sammelauftrag neu
- [ ] Sammelauftragsposten: Entität neu
- [ ] Sammelauftrag: Entität neu
- [ ] Zugriffsschutz des Finanzstatus: Anforderung geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Sammelauftrag: Maske neu
- [ ] Überweisung: Use Case UC-033 neu
- [ ] Überweisung: Aktion Als Posten hinzufügen neu
- [ ] Überweisung: Aktion Sammelauftrag prüfen neu
- [ ] Überweisung: Skizze geändert
- [ ] UC-002: Schritt 7 geändert
- [ ] UC-002: BR-0005 geändert
- [ ] BR-0005: Text geändert
- [ ] UC-015: BR-0070 geändert
- [ ] BR-0070: Text geändert
- [ ] UC-033: Use Case neu
- [ ] BR-0140: Neu in UC-033
- [ ] BR-0139: Neu in UC-033
- [ ] BR-0142: Neu in UC-033
- [ ] BR-0141: Neu in UC-033
- [ ] Vision: Abgrenzung geändert
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-217 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-217 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Sammelauftrag erfassen: Die Privatkundin erfasst mehrere Überweisungen als Posten e… Gehört dazu: Postenliste prüfen: Die Kundin sieht die Posten des Sammelauftrags als Liste mi… Gehört dazu: Einzelnen Posten entfernen: Die Kundin entfernt einen einzelnen Posten aus dem Sammelau… Gehört dazu: Sammelauftrag mit einer Freigabe ausführen: Die Kundin gibt den ganzen Sammelauftrag mit einer Freigabe… Gehört nicht dazu: Sammelauftrag als Termin- oder Dauerauftrag vormerken: Die Idee nennt nur die sofortige Ausführung mit einer Freig… Gehört nicht dazu: Sammelauftrag speichern und später fortsetzen: Die Idee verlangt kein Wiederaufnehmen eines angefangenen S… Gehört nicht dazu: Sammelauftrag als Empfängervorlage oder Vorlage speichern: Die Idee nennt keine Vorlagen für Sammelaufträge. Gehört nicht dazu: Posten nachträglich ändern oder neu sortieren: Die Idee nennt nur Erfassen, Prüfen und Entfernen einzelner… Gehört nicht dazu: Teilausführung bei Überschreiten des Tageslimits: Die Idee sagt nur, dass das Tageslimit für die Summe aller … Gehört nicht dazu: Benachrichtigung oder Bestätigungsnachricht im Postfach: Die Idee verlangt keine Nachricht an die Kundin. Gehört nicht dazu: Historie oder Report ausgeführter Sammelaufträge: Die Idee nennt keine Auswertung oder Übersicht früherer Sam… Ändert: Use Case UC-015: Das Tageslimit gilt künftig auch für die Summe aller Posten… Ändert: Geschäftsregel BR-0070: Das Tageslimit der Kundin wird auf die Summe aller Posten d… Ändert: Entität Überweisung: Die Überweisung wird um die Zuordnung zu einem Sammelauftra… Ändert: Maske ueberweisung: Die Überweisungsmaske erhält den Einstieg in den Sammelauft… Ändert: Use Case UC-002: Die Einzelüberweisung liefert die Felder, Prüfungen und Mel… Ändert: Endpunkt POST /api/ueberweisungen: Die Ausführung eines Postens übernimmt die Struktur der bes… Ändert: Geschäftsregel BR-0005: Die genau einmalige Ausführung gilt auch für den mit einer … Ändert: Qualitätsanforderung NFR-001: Hängt an Use Case UC-015: NFR-001 zählt die geschützten Mas… Legt neu an: Use Case „Sammelauftrag aus mehreren Überweisungen ausführen“: Kein bestehender Use Case hat das Ziel, mehrere Überweisung… Legt neu an: Entität „Sammelauftrag“: Der Sammelauftrag bündelt die Posten, ihre Summe und die Fr… Legt neu an: Entität „Sammelauftragsposten“: Jeder Posten trägt Empfänger-IBAN, Betrag und Verwendungszw… Legt neu an: Maske „Sammelauftrag“: Die Kundin erfasst die Posten, prüft sie als Liste mit Summ… Legt neu an: Endpunkt „POST /api/sammelauftraege“: Legt den Sammelauftrag mit seinen Posten an. Legt neu an: Endpunkt „DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}“: Entfernt einen einzelnen Posten aus dem Sammelauftrag. Legt neu an: Endpunkt „POST /api/sammelauftraege/{sammelauftragId}/freigabe“: Führt den ganzen Sammelauftrag mit einer Freigabe aus und p… Legt neu an: Geschäftsregel „Tageslimit für die Summe aller Posten des Sammelauftrags“: Das Tageslimit der Kundin wird gegen die Summe aller Posten…
  **Antwort:** Grenze wie aufgeführt
  _→ eingearbeitet in UC-033, BR-0140, BR-0139, BR-0142, BR-0141, Überweisung, Sammelauftragsposten, Sammelauftrag, POST /api/ueberweisungen, POST /api/sammelauftraege, DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}, POST /api/sammelauftraege/{sammelauftragId}/freigabe, Schema Ueberweisung, Schema SammelauftragspostenAuftrag, Schema Sammelauftrag, Schema Sammelauftragsposten, sammelauftrag, ueberweisung, UC-015, BR-0070, UC-002, BR-0005, NFR-001, architektur, vision · f38412c_
- Wo erfasst die Kundin die Posten eines Sammelauftrags?
  **Antwort:** In der Maske „Überweisung“: Die bekannten Felder und Prüfungen bleiben, eine Aktion „Als Posten hinzufügen“ legt den Posten im Sammelauftrag ab und die Maske zeigt die Postenliste mit Summe; die Maske „Sammelauftrag“ zeigt die Liste mit Summe und „Freigeben“.
  _→ eingearbeitet in UC-033, BR-0140, BR-0139, BR-0142, BR-0141, Überweisung, Sammelauftragsposten, Sammelauftrag, POST /api/ueberweisungen, POST /api/sammelauftraege, DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}, POST /api/sammelauftraege/{sammelauftragId}/freigabe, Schema Ueberweisung, Schema SammelauftragspostenAuftrag, Schema Sammelauftrag, Schema Sammelauftragsposten, sammelauftrag, ueberweisung, UC-015, BR-0070, UC-002, BR-0005, NFR-001, architektur, vision · f38412c_
- Woran erkennt der Dienst, dass eine Freigabe doppelt abgeschickt wurde und nicht erneut buchen darf?
  **Antwort:** An der sammelauftragId, die die Oberfläche beim Anlegen vergibt: Eine wiederholte Freigabe mit derselben sammelauftragId bucht nicht erneut und antwortet mit 200 wie beim ersten Mal; sie gilt getrennt von den Auftrags-Kennungen der Einzel- und Terminüberweisungen.
  _→ eingearbeitet in UC-033, BR-0140, BR-0139, BR-0142, BR-0141, Überweisung, Sammelauftragsposten, Sammelauftrag, POST /api/ueberweisungen, POST /api/sammelauftraege, DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}, POST /api/sammelauftraege/{sammelauftragId}/freigabe, Schema Ueberweisung, Schema SammelauftragspostenAuftrag, Schema Sammelauftrag, Schema Sammelauftragsposten, sammelauftrag, ueberweisung, UC-015, BR-0070, UC-002, BR-0005, NFR-001, architektur, vision · f38412c_
- Was geschieht, wenn die Kundin den letzten Posten eines Sammelauftrags entfernt?
  **Antwort:** Der letzte Posten lässt sich entfernen: Die Liste ist danach leer, die Maske zeigt den Hinweis „Der Sammelauftrag enthält keine Posten.“, und eine Freigabe ohne Posten lehnt der Dienst mit 422 ab; die Kundin kann neue Posten erfassen.
  _→ eingearbeitet in UC-033, BR-0140, BR-0139, BR-0142, BR-0141, Überweisung, Sammelauftragsposten, Sammelauftrag, POST /api/ueberweisungen, POST /api/sammelauftraege, DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}, POST /api/sammelauftraege/{sammelauftragId}/freigabe, Schema Ueberweisung, Schema SammelauftragspostenAuftrag, Schema Sammelauftrag, Schema Sammelauftragsposten, sammelauftrag, ueberweisung, UC-015, BR-0070, UC-002, BR-0005, NFR-001, architektur, vision · f38412c_
- Folgende Punkte sind aus meiner Sicht durch Muster oder Plan schon entschieden; ich nehme sie wie genannt in den Entwurf auf. 1. Ein Posten trägt auch den Empfängernamen als Pflichtfeld, nicht nur IBAN, Betrag und Verwendungszweck.: Empfänger ist wie bei der Einzelüberweisung Pflicht (1..70 Zeichen), die IBAN wird nach BR-0003 geprüft und der Namensabgleich läuft je Posten nach BR-0138, ohne die Freigabe zu blockieren. (Grundlage: UC-002 und BR-0138, Stück Sammelauftrag erfassen) 2. Reihenfolge und Summe der Postenliste.: Die Liste zeigt die Posten in der Reihenfolge der Erfassung, den zuletzt erfassten zuletzt, und darunter die Summe aller Posten in Euro im deutschen Format. (Grundlage: Stück Postenliste prüfen) 3. Ein Sammelauftrag mit einem einzigen Posten ist freigebbar.: Es gilt keine Mindestzahl an Posten; bei der Freigabe wird die Summe gegen den verfügbaren Betrag und das Tageslimit geprüft wie bei mehreren Posten. (Grundlage: Stück Sammelauftrag mit einer Freigabe ausführen) 4. Prüfung der Betragsgrenze bei der Freigabe.: Der Dienst prüft die Summe aller Posten gegen den verfügbaren Betrag des Girokontos (BR-0004) und danach gegen das Tageslimit (BR-0070); übersteigt die Summe beides, gilt allein die Meldung zu BR-0004, und bei jeder Ablehnung wird kein Posten ausgeführt. (Grundlage: BR-0004 und BR-0070) 5. Wirkung eines ausgeführten Sammelauftrags auf das Tageslimit danach.: Der Sammelauftrag zählt mit der Summe seiner Posten zu den Ausgängen des Tages und mindert den Rest des Tageslimits für weitere Überweisungen derselben Kundin. (Grundlage: BR-0070) 6. Umsätze eines ausgeführten Sammelauftrags.: Jeder Posten erzeugt genau einen Umsatz auf dem Girokonto mit dem Saldo danach, gebucht in der Reihenfolge der Erfassung, der erste Posten zuunterst; einen Sammelumsatz gibt es nicht. (Grundlage: BR-0012 und BR-0008) 7. Anzeige nach der Freigabe.: Das System zeigt den Finanzstatus mit dem um die Summe geminderten Saldo und der Meldung „Sammelauftrag ausgeführt.“. (Grundlage: UC-002, Stück Sammelauftrag mit einer Freigabe ausführen) 8. Ein begonnener, nicht freigegebener Sammelauftrag.: Er bleibt im Speicher des Dienstes, ist für die Kundin nicht wieder aufrufbar und wird beim Test-Reset verworfen. (Grundlage: ADR-002 und „Sammelauftrag speichern und später fortsetzen“ (Nicht im Scope))
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-033, BR-0140, BR-0139, BR-0142, BR-0141, Überweisung, Sammelauftragsposten, Sammelauftrag, POST /api/ueberweisungen, POST /api/sammelauftraege, DELETE /api/sammelauftraege/{sammelauftragId}/posten/{postenId}, POST /api/sammelauftraege/{sammelauftragId}/freigabe, Schema Ueberweisung, Schema SammelauftragspostenAuftrag, Schema Sammelauftrag, Schema Sammelauftragsposten, sammelauftrag, ueberweisung, UC-015, BR-0070, UC-002, BR-0005, NFR-001, architektur, vision · f38412c_
- PK-119 „UC-002 A13: Terminüberweisung am Ausführungsdatum ausführen“ ändert BR-0005 an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-119: „Ein Auftrag wird genau einmal ausgeführt. Auch die Ausführung einer Terminüberweisung durch den Lauf des Dienstes bucht genau einmal: Ein weiterer Lauf am selben Tag oder an einem folgenden Tag mindert den Saldo nicht erneut, auch wenn der…“ PK-217: „Ein Auftrag wird genau einmal ausgeführt. Die Seite sperrt den Knopf „Bestätigen“ während des Absendens, gibt je Überweisung eine Auftrags-Kennung mit und vergibt nach jeder Ablehnung eine neue Auftrags-Kennung; eine wiederholte Bestätigun…“
  **Antwort:** So wie PK-217
  _→ ohne Änderung: Die Fassung von PK-217 an BR-0005 gilt; so steht sie schon in dieser Story._
- PK-216 „Geplante Terminüberweisung vor der Ausführung löschen“ ändert Überweisung an derselben Stelle anders als diese Story. Welche Fassung gilt? PK-216: „… (Terminüberweisung) ist bis zu seiner Ausführung vorgemerkt und bucht nichts; ein gelöschter Auftrag bleibt mit seinem Löschzeitpunkt geloescht_am gespeichert, behält den Status vorgemerkt, steht nicht mehr in der Liste und wird nicht au…“ PK-217: „… (Terminüberweisung) ist bis zu seiner Ausführung oder Löschung vorgemerkt und bucht nichts. Ein Posten eines Sammelauftrags wird als Überweisung ausgeführt (BR-0141). auftragsId Kennung des Auftrags, von der Seite je Überweisung vergeben…“
  **Antwort:** So wie PK-217
  _→ ohne Änderung: Die Fassung von PK-217 an Überweisung gilt; so steht sie schon in dieser Story._
- Was geschieht, wenn die Kundin einen Posten mit einer sammelauftragId hinzufügt, die zu einem bereits ausgeführten Sammelauftrag gehört oder zu einem Sammelauftrag einer anderen Kundin?
  **Antwort:** Der Dienst legt einen neuen offenen Sammelauftrag mit dieser Kennung an und fügt den Posten hinzu (201); die Kennung ist je Kundin eindeutig und ein ausgeführter Sammelauftrag bleibt unter seiner Kennung gespeichert, sodass eine erneute Freigabe mit derselben Kennung nicht erneut bucht.
  _→ eingearbeitet in POST /api/sammelauftraege, UC-033, BR-0140 · 380917f_
- Was geschieht, wenn die Kundin einen Posten hinzufügt, während der Sammelauftrag bereits ausgeführt ist, oder wenn sie einen Posten entfernt, nachdem der Sammelauftrag freigegeben wurde?
  **Antwort:** Der Dienst antwortet mit 404 und der Meldung „Der Sammelauftrag wurde nicht gefunden.“; ein ausgeführter Sammelauftrag ist für die Kundin nicht mehr vorhanden, und es wird nichts geändert.
  _→ eingearbeitet in POST /api/sammelauftraege, UC-033, BR-0140 · 380917f_
- Soll der Test-Reset nur begonnene, nicht freigegebene Sammelaufträge verwerfen oder auch die ausgeführten?
  **Antwort:** Alle Sammelaufträge samt Posten der Gruppe, begonnene wie ausgeführte.
  _→ eingearbeitet in architektur · 5786aec_
- Was sieht die Kundin in der Maske „Überweisung“, wenn der Dienst das Hinzufügen eines Postens mit 404 ablehnt?
  **Antwort:** Die Meldung „Der Sammelauftrag wurde nicht gefunden.“ erscheint im Formular, die Postenliste bleibt stehen; neue Posten legt die Oberfläche in einem neuen offenen Sammelauftrag an.
  _→ eingearbeitet in UC-033, ueberweisung_
