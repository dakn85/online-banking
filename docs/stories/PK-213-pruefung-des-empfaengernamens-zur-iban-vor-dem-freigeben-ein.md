# PK-213: Prüfung des Empfängernamens zur IBAN vor dem Freigeben einer Überweisung

**Art:** Erweiterung · **Priorität:** Mittel · **Systeme:** Online-Banking

## Story

Als Privatkundin möchte ich vor dem Freigeben einer Überweisung sehen, ob der Name des Empfängers zur IBAN passt, damit ich nicht versehentlich an die falsche Person überweise.

## Nicht im Scope

Namensabgleich bei Daueraufträgen, Terminüberweisungen und Umbuchungen: Die Idee nennt nur die Überweisung vom Girokonto; weitere Auftragsarten sind nicht gefordert.
Namensabgleich bei Empfängervorlagen beim Anlegen oder Ändern: Die Idee prüft erst vor dem Freigeben einer Überweisung, nicht beim Pflegen der Vorlage.
Sperren der Freigabe bei fehlender Übereinstimmung: Die Idee verlangt nur, dass die Kundin es sieht; ein Zwang ist nicht genannt.
Protokollierung oder Auswertung der Prüfergebnisse: Kein Bericht und keine Administration in der Idee.
Abgleich gegen ein echtes Kontoinhaber-Verzeichnis der Bank: Die Idee nennt keine Quelle; der Umfang der Prüfung ist offen.

## Änderungen

| Element | Änderung | Zusammenfassung |
|---|---|---|
| Überweisung vom Girokonto ausführen | Geändert | Beschreibung geändert |
| Namensabgleich zwischen Empfängername und IBAN des Empfängers vor dem Freigeben | Neu | Endpunkt neu |
| Namensabgleich | Neu | Schema neu |
| Überweisung | Geändert | Attribut namensabgleich neu, Feld Auftraggeberkonto geändert, Feld Empfänger geändert, Feld Betrag in Euro geändert, und 4 weitere |
| Zugriffsschutz des Finanzstatus | Geändert | Anforderung geändert, Gilt für geändert |
| Überweisung bestätigen | Geändert | Feld Namensabgleich neu, Skizze neu |
| UC-002 Überweisung vom Girokonto | Geändert | Notizen geändert, Schritt 5 geändert, Schritt 6 neu, und 13 weitere |
| BR-0136 Namensabgleich Name zu IBAN vor dem Freigeben | Neu | Neu in UC-002 |
| BR-0137 Hinweis bei fehlender Übereinstimmung und Freigabe trotzdem möglich | Neu | Neu in UC-002 |
| Vision | Geändert | Abschnitt „Ziele“ geändert |

## Akzeptanztests

- `acceptance/specs/ueberweisung.spec`: Der Namensabgleich ist ohne Anmeldung nicht erreichbar
- `acceptance/specs/ueberweisung.spec`: Der Namensabgleich lehnt eine ungültige IBAN mit 400 ab
- `acceptance/specs/ueberweisung.spec`: Der Namensabgleich zeigt bei fehlender Übereinstimmung den Hinweis und die Überweisung bleibt freigebbar
- `acceptance/specs/ueberweisung.spec`: Der Namensabgleich zeigt die Übereinstimmung vor dem Freigeben
- `acceptance/specs/ueberweisung.spec`: Die Zusammenfassung zeigt die erfasste Überweisung vor dem Absenden
- `acceptance/specs/ueberweisung.spec`: Ist zu der IBAN kein Inhaber bekannt, zeigt der Namensabgleich die neutrale Anzeige
- `acceptance/specs/ueberweisung.spec`: Überweisen öffnet die Überweisung mit vorbelegtem Girokonto

## Aufgaben für die Umsetzung

- [ ] Überweisung vom Girokonto ausführen: Beschreibung geändert
- [ ] Namensabgleich zwischen Empfängername und IBAN des Empfängers vor dem Freigeben: Endpunkt neu
- [ ] Namensabgleich: Schema neu
- [ ] Überweisung: Attribut namensabgleich neu
- [ ] Zugriffsschutz des Finanzstatus: Anforderung geändert
- [ ] Zugriffsschutz des Finanzstatus: Gilt für geändert
- [ ] Überweisung bestätigen: Feld Namensabgleich neu
- [ ] Überweisung bestätigen: Skizze neu
- [ ] Überweisung: Feld Auftraggeberkonto geändert
- [ ] Überweisung: Feld Empfänger geändert
- [ ] Überweisung: Feld Betrag in Euro geändert
- [ ] Überweisung: Feld Verwendungszweck geändert
- [ ] Überweisung: Feld Namensabgleich neu
- [ ] Überweisung: Aktion Weiter neu
- [ ] Überweisung: Skizze geändert
- [ ] UC-002: Notizen geändert
- [ ] UC-002: Schritt 5 geändert
- [ ] UC-002: Schritt 6 neu
- [ ] UC-002: Schritt 8 geändert
- [ ] UC-002: A1 geändert
- [ ] UC-002: A2 geändert
- [ ] UC-002: A3 geändert
- [ ] UC-002: A6 geändert
- [ ] UC-002: A8 geändert
- [ ] UC-002: A10 geändert
- [ ] UC-002: A11 geändert
- [ ] UC-002: A12 geändert
- [ ] UC-002: A13 neu: Name passt nicht zur IBAN
- [ ] UC-002: A14 neu: Name nicht prüfbar
- [ ] UC-002: BR-0136 neu: Namensabgleich Name zu IBAN vor dem Freigeben
- [ ] UC-002: BR-0137 neu: Hinweis bei fehlender Übereinstimmung und Freigabe trotzdem möglich
- [ ] BR-0136: Neu in UC-002
- [ ] BR-0137: Neu in UC-002
- [ ] Vision: Z-22 neu
- [ ] Fehlende Steps der Akzeptanztests mit Tag PK-213 implementieren
- [ ] Alle Akzeptanztests mit Tag PK-213 grün

## Entscheidungen

- Der Plan zieht diese Grenze des Umfangs. Stimmt sie? Weicht etwas ab, nenne es in eigenen Worten. Gehört dazu: Namensabgleich vor dem Freigeben anzeigen: Die Privatkundin sieht in der Überweisungsmaske vor dem Freigeben, ob der Name des Empfängers zur eingegebenen IBAN passt; die Prüfung nutzt den eingegebenen Empfängernamen und die IBAN des Empfängers. Gehört dazu: Hinweis bei fehlender Übereinstimmung: Passt der Name nicht zur IBAN, sieht die Kundin einen Hinweis und kann die Überweisung dennoch freigeben oder abbrechen. Gehört nicht dazu: Namensabgleich bei Daueraufträgen, Terminüberweisungen und Umbuchungen: Die Idee nennt nur die Überweisung vom Girokonto; weitere Auftragsarten sind nicht gefordert. Gehört nicht dazu: Namensabgleich bei Empfängervorlagen beim Anlegen oder Ändern: Die Idee prüft erst vor dem Freigeben einer Überweisung, nicht beim Pflegen der Vorlage. Gehört nicht dazu: Sperren der Freigabe bei fehlender Übereinstimmung: Die Idee verlangt nur, dass die Kundin es sieht; ein Zwang ist nicht genannt. Gehört nicht dazu: Protokollierung oder Auswertung der Prüfergebnisse: Kein Bericht und keine Administration in der Idee. Gehört nicht dazu: Abgleich gegen ein echtes Kontoinhaber-Verzeichnis der Bank: Die Idee nennt keine Quelle; der Umfang der Prüfung ist offen. Ändert: Use Case UC-002: Die Überweisung vom Girokonto bekommt vor dem Freigeben die Anzeige des Namensabgleichs und den Hinweis. Ändert: Entität Überweisung: Die Überweisung trägt das Ergebnis des Namensabgleichs bis zum Freigeben. Ändert: Vision: Das Ziel, nicht an die falsche Person zu überweisen, wird in der Vision ergänzt. Ändert: Qualitätsanforderung NFR-001: Hängt an Use Case UC-002: NFR-001 zählt die geschützten Masken und Endpunkte auf; der neue Endpunkt GET /api/ueberweisungen/namensabgleich und die erweiterte Ü… Ändert: Maske ueberweisung-bestaetigen: Hängt an Use Case UC-002: Die Maske „Überweisung bestätigen“ muss das Ergebnis des Namensabgleichs und den Hinweis bei fehlender Übereinstimmung anzeigen, da d… Ändert: Maske ueberweisung: Hängt an Use Case UC-002: Die Maske „Überweisung“ muss vor dem Freigeben die Anzeige des Namensabgleichs und den Hinweis bei fehlender Übereinstimmung aufnehme… Ändert: Endpunkt POST /api/ueberweisungen: Hängt an Use Case UC-002: Der Endpunkt POST /api/ueberweisungen muss das Ergebnis des Namensabgleichs an die Überweisung binden und im Ablauf vor dem Freigeben… Ändert: Endpunkt POST /api/terminueberweisungen: Hängt an Use Case UC-002: Auch die Terminüberweisung durchläuft UC-002 mit Namensabgleich vor dem Freigeben; der Endpunkt muss das Ergebnis entsprechend tragen. Legt neu an: Geschäftsregel „Namensabgleich Name zu IBAN vor dem Freigeben“: Legt fest, wann der Name zur IBAN passt und welche Anzeige die Kundin sieht. Legt neu an: Geschäftsregel „Hinweis bei fehlender Übereinstimmung und Freigabe trotzdem möglich“: Legt den Hinweistext und die Wahl zwischen Freigeben und Abbrechen fest. Legt neu an: Endpunkt „GET /api/ueberweisungen/namensabgleich“: Liefert das Ergebnis des Namensabgleichs für Name und IBAN vor dem Freigeben.
  **Antwort:** Grenze wie aufgeführt, aber ohne Terminüberweisungen: POST /api/terminueberweisungen bleibt unverändert.
  _→ ohne Änderung: Bleibt unverändert: Die Grenze des Umfangs nimmt die Terminüberweisung aus; POST /api/terminueberweisungen bleibt deshalb unverändert und trägt kein Ergebnis des Namensabgleichs._
- Woher nimmt der Dienst den Inhabernamen, gegen den er die eingegebene IBAN prüft?
  **Antwort:** Der Dienst führt ein Demo-Inhaberverzeichnis (IBAN zu Inhabername) mit den Konten der Demo-Kundinnen und festen Demo-Empfängern, wie er Konten und Kurse als Demo-Daten führt.
  _→ eingearbeitet in UC-002, BR-0136, BR-0137, Überweisung, POST /api/ueberweisungen, GET /api/ueberweisungen/namensabgleich, Schema Namensabgleich, NFR-001, ueberweisung, ueberweisung-bestaetigen, vision_
- Was sieht die Kundin, wenn der Dienst über den Inhaber der IBAN keine Aussage treffen kann?
  **Antwort:** Drei Ergebnisse: passt, passt nicht und keine Prüfung möglich; bei „keine Prüfung möglich“ erscheint kein Hinweis, sondern eine neutrale Anzeige, dass der Name nicht geprüft werden konnte.
  _→ eingearbeitet in UC-002, BR-0136, BR-0137, Überweisung, POST /api/ueberweisungen, GET /api/ueberweisungen/namensabgleich, Schema Namensabgleich, NFR-001, ueberweisung, ueberweisung-bestaetigen, vision_
- Wann ermittelt der Dienst das Ergebnis des Namensabgleichs und wo sieht die Kundin es?
  **Antwort:** Beim „Weiter“: Die Zusammenfassung zeigt das Ergebnis, und kehrt das System mit den Eingaben in die Maske „Überweisung“ zurück, steht es auch dort.
  _→ eingearbeitet in UC-002, BR-0136, BR-0137, Überweisung, POST /api/ueberweisungen, GET /api/ueberweisungen/namensabgleich, Schema Namensabgleich, NFR-001, ueberweisung, ueberweisung-bestaetigen, vision_
- Folgende Punkte setze ich wie angegeben um; weicht etwas ab, schreiben Sie es in eigenen Worten dazu. 1. Zwei Namen passen, wenn sie ohne Beachtung der Groß-/Kleinschreibung und ohne führende und folgende Leerzeichen gleich sind; es gibt keine Teilstring- oder Ähnlichkeitsprüfung.: So verglichen, wie BR-0013 es für Vorlagennamen tut. (Grundlage: Geschäftsregel „Namensabgleich Name zu IBAN vor dem Freigeben“) 2. Der Namensabgleich läuft nur bei gültiger IBAN; ist die IBAN ungültig, bleibt es bei der Meldung aus BR-0003 und dem Ablauf A1.: Die IBAN-Prüfung geht vor, wie die Prüfreihenfolge von POST /api/ueberweisungen. (Grundlage: Use Case UC-002 Schritt 4 und A1) 3. Der Dienst ermittelt den Namensabgleich beim Bestätigen erneut; der Hinweis blockiert die Freigabe nicht und ändert weder Status noch Buchung.: Wie ADR-004 es für fachliche Prüfungen verlangt: doppelt geführt, maßgeblich ist der Dienst. (Grundlage: ADR-004 und BR-0005) 4. Bei fehlender Übereinstimmung bleibt „Bestätigen“ ein Klick ohne Rückfrage; „Abbrechen“ führt wie bisher zum Finanzstatus.: Kein Zwischenschritt, damit die Story klein bleibt. (Grundlage: Use Case UC-002 A4) 5. Passt der Name, zeigt die Maske die Übereinstimmung an derselben Stelle wie den Hinweis; im Bereich „Meldungen“ steht nur der Hinweis bei fehlender Übereinstimmung.: Die Anzeige erscheint in beiden Fällen, der Meldungsbereich bleibt den Abweichungen vorbehalten. (Grundlage: Maske ueberweisung) 6. Trägt die Kundin einen Ausführungstag ein (Terminüberweisung), zeigt die Maske keinen Namensabgleich.: So bleibt die Anzeige bei der sofortigen Überweisung, wie die Grenze des Umfangs sie zieht. (Grundlage: Maske ueberweisung, Grenze des Umfangs zu Terminüberweisungen)
  **Antwort:** Alle Punkte wie aufgeführt übernehmen
  _→ eingearbeitet in UC-002, BR-0136, BR-0137, Überweisung, POST /api/ueberweisungen, GET /api/ueberweisungen/namensabgleich, Schema Namensabgleich, NFR-001, ueberweisung, ueberweisung-bestaetigen, vision_
