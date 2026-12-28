# Vision: Online-Banking

## Zweck

Online-Banking der Aventa Bank für Privatkunden. Die Kundin meldet sich mit Kennung und PIN an, sieht auf dem Finanzstatus alle ihre Konten mit Saldo und ihr Gesamtvermögen, sieht zu jedem Konto die Umsätze, analysiert die Ausgaben ihres Girokontos eines Monats nach Kategorien, überweist von ihrem Girokonto, bucht Geld zwischen Girokonto und Tagesgeldkonto um, verwaltet Daueraufträge vom Girokonto, sperrt ihre Debitkarte vorübergehend oder endgültig, liest die Nachrichten der Bank in ihrem Postfach, ändert ihre persönlichen Daten mit TAN und sieht in ihrem Wertpapierdepot den Depotwert, die Veränderung heute, den Gewinn/Verlust gesamt und je Position die Werte.

## Stakeholder

| ID | Stakeholder | Interesse |
|---|---|---|
| STK-1 | Privatkundin | sieht ihre Konten, Salden, Umsätze und ihr Gesamtvermögen ohne Filiale ein und überweist selbst. |

## Ziele

| ID | Ziel | Messgröße | Zielwert |
|---|---|---|---|
| Z-1 | Alle Konten und Salden auf einen Blick | Anteil der Konten der Kundin, die der Finanzstatus mit Kontoname, IBAN und Saldo in Euro zeigt | 100 % |
| Z-2 | Gesamtvermögen als Summe der Salden | Anteil der Finanzstatus-Aufrufe, in denen das angezeigte Gesamtvermögen der Summe der angezeigten Salden entspricht | 100 % |
| Z-3 | Verfügbarer Betrag des Girokontos sichtbar | Anteil der Girokonten, deren Zeile im Finanzstatus Dispositionsrahmen und verfügbaren Betrag zeigt | 100 % |
| Z-4 | Einstieg nach der Anmeldung | Anteil der Anmeldungen, nach denen der Finanzstatus erscheint | 100 % |
| Z-5 | Überweisung vom Girokonto ausführen | Anteil der bestätigten Überweisungen, die genau einmal ausgeführt werden, im neuen Saldo des Finanzstatus und als neuester Umsatz des Girokontos sichtbar sind | 100 % |
| Z-6 | Umsätze je Konto einsehen | Anteil der Umsätze eines Kontos, die die Umsatzliste mit Buchungstag, Gegenpartei, Verwendungszweck, Betrag und Saldo danach zeigt, den neuesten zuerst | 100 % |
| Z-7 | Empfänger aus Vorlage statt Neueingabe | Anteil der Überweisungen mit gewählter Empfängervorlage, bei denen das System Empfänger und IBAN des Empfängers unverändert aus der Vorlage übernimmt und den Verwendungszweck nur übernimmt, wenn die Vorlage einen hat | 100 % |
| Z-14 | Lastschrift zurückgeben | Anteil der bestätigten Rückgaben einer SEPA-Lastschrift innerhalb der Frist von 8 Wochen, deren Betrag genau einmal gutgeschrieben wird und als Umsatz mit Saldo danach sichtbar ist | 100 % |
| Z-13 | Umbuchung zwischen eigenen Konten | Anteil der Umbuchungen, die genau einmal ausgeführt werden und in den neuen Salden beider Konten und als Umsatz beider Konten sichtbar sind | 100 % |
| Z-9 | Ausgaben des Girokontos nach Kategorien verstehen | Anteil der Aufrufe der Ausgabenanalyse eines Monats, in denen die angezeigten Kategoriesummen zusammen den Ausgängen des Girokontos in diesem Monat entsprechen | 100 % |
| Z-8 | Debitkarte selbst sperren und entsperren | Anteil der Sperr-, Entsperr- und Endgültig-Sperren-Aktionen der Kundin am Girokonto, nach denen die Debitkarte-Maske den neuen Status zeigt | 100 % |
| Z-11 | Vorgemerkte Überweisungen im Blick | Anteil der vorgemerkten Terminüberweisungen, die die Kundin mit Ausführungstag, Empfänger, Betrag und Verwendungszweck in der Liste sieht und vor der Ausführung löschen kann | 100 % |
| Z-10 | Nachrichten der Bank im Postfach lesen | Anteil der ungelesenen Nachrichten, bei denen nach dem Öffnen der Lesestatus gelesen ist und die Zahl ungelesener Nachrichten in der Navigation um eins sinkt | 100 % |
| Z-12 | Daueraufträge vom Girokonto verwalten | Anteil der angelegten Daueraufträge, die die Maske Daueraufträge mit Empfänger, IBAN, Betrag, Verwendungszweck, Turnus, erstem Ausführungstag und ggf. Enddatum zeigt und die die Kundin ändern und löschen kann | 100 % |
| Z-15 | Persönliche Daten selbst aktuell halten | Anteil der mit richtiger TAN bestätigten Änderungen persönlicher Daten, die am Kunden gespeichert werden und für die geänderten Angaben eine Bestätigungsnachricht im Postfach auslösen | 100 % |
| Z-16 | Kontoauszug je Monat als PDF | Anteil der Kontoauszug-Abrufe, deren PDF Anfangssaldo, Endsaldo und alle Umsätze des gewählten Monats des Kontos zeigt | 100 % |
| Z-17 | Konten über eigene Namen unterscheiden | Anteil der Konten der Kundin, denen sie einen eigenen Namen gegeben hat und die der Finanzstatus in der Spalte „Eigener Name“ mit diesem Namen zeigt | 100 % |
| Z-18 | Wertpapierdepot einsehen | Anteil der Depots, die die Maske Depot mit Depotwert, Veränderung heute in Euro und Prozent, Gewinn/Verlust gesamt in Euro und Prozent und je Position Wertpapier, Stück, Einstandskurs, aktuellem Kurs, Kurswert, Veränderung heute in Prozent und Gewinn/Verlust in Euro und Prozent zeigt | 100 % |
| Z-19 | Wertpapiere im festen Angebot finden | Anteil der Suchvorgänge in der Wertpapiersuche, deren Treffer die Maske Wertpapiersuche nach Name sortiert mit Name, Art, WKN, ISIN, aktuellem Kurs und Veränderung heute in Prozent zeigt | 100 % |
| Z-20 | Wertpapierdetail mit Kursverlauf und eigenem Bestand einsehen | Anteil der Wertpapierdetails, die die Maske Wertpapierdetail mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch, Tagestief, dem Kursverlauf über 1 Tag, 1 Woche, 1 Monat und 1 Jahr und dem eigenen Bestand zeigen | 100 % |
| Z-21 | Wertpapierorder selbst erfassen und bestätigen | Anteil der Bestätigungen einer Kauf- oder Verkaufsorder zu einem Wertpapier des festen Angebots, die der Dienst erfasst und genau einmal ausführt oder offen anlegt | 100 % |
| Z-22 | Namensabgleich vor dem Freigeben einer Überweisung | Anteil der Zusammenfassungen einer sofortigen Überweisung, die vor dem Freigeben das Ergebnis des Namensabgleichs des Empfängernamens zur IBAN zeigen und bei fehlender Übereinstimmung den Hinweis, ohne die Freigabe zu blockieren | 100 % |

## Abgrenzung

- Überweisung: einmalige Überweisung vom Girokonto, sofort oder als Terminüberweisung mit Ausführungstag ab morgen bis 365 Tage voraus; ein Sammelauftrag bündelt mehrere Überweisungen als Posten, die die Kundin erfasst, als Liste mit Summe prüft, einzeln entfernt und mit einer Freigabe ausführt, wobei das Tageslimit für die Summe aller Posten gilt; ein Sammelauftrag ist weder Termin- noch Dauerauftrag, lässt sich nicht speichern und später fortsetzen, nicht als Vorlage sichern, seine Posten lassen sich nicht nachträglich ändern oder sortieren, es gibt keine Teilausführung, keine Benachrichtigung im Postfach und keine Historie ausgeführter Sammelaufträge; eine Terminüberweisung wird nur vorgemerkt, angezeigt und gelöscht, die Ausführung am Ausführungstag, das Ändern eines vorgemerkten Auftrags folgen später. Den Namensabgleich des Empfängernamens zur IBAN gibt es nur bei der sofortigen Überweisung vor dem Freigeben, nicht bei der Terminüberweisung und nicht beim Anlegen oder Ändern einer Empfängervorlage; ein Abgleich gegen ein echtes Kontoinhaber-Verzeichnis einer Bank gehört nicht dazu.
- Daueraufträge: nur Anlegen, Anzeigen, Ändern und Löschen mit den Turnus-Arten monatlich, vierteljährlich und jährlich; die automatische Ausführung zum Fälligkeitstermin mit Umsatzbuchung, die Prüfung von Deckung, Dispositionsrahmen und Tageslimit, Benachrichtigungen, Aussetzen, weitere Turnus-Arten, das Anlegen aus einer Empfängervorlage, die Anzeige ausgeführter Daueraufträge in den Umsätzen und eine Höchstzahl je Kundin folgen später.
- Kernbanksystem: Die Konten liefert der Dienst als Demo-Daten (C-001); eine Anbindung an eine Kernbank gibt es nicht.
- Konten anlegen, ändern oder schließen; ausgenommen ist der eigene Name, den die Kundin einem Konto gibt (UC-001, Z-17).
- Umsätze: nur die im Dienst erfassten Buchungen (C-001); Eingänge von Dritten, Beleg-Download und Storno von Umsätzen folgen später; ausgenommen vom Storno ist die Rückgabe einer SEPA-Lastschrift des Girokontos innerhalb von 8 Wochen ohne Rückgabegrund und ohne Abwicklung mit dem Einreicher; der Export der Umsätze eines Kontos als CSV-Datei mit den Filtern der Umsatzliste ist enthalten, weitere Exportformate folgen später; der Kontoauszug als PDF je Monat (Z-16) ist ebenfalls enthalten.
- Kontoauszug: nur der Download eines Kalendermonats als PDF je Konto auf Abruf; kein Versand per E-Mail oder Postfach, keine automatische Erstellung, kein frei wählbarer Zeitraum, kein CSV für den Kontoauszug, kein Archiv und kein Auszug für mehrere Konten.
- Empfängervorlagen: ein Empfänger je Vorlage mit genau einer IBAN, kein Adressbuch mit mehreren Konten je Empfänger, kein Teilen von Vorlagen zwischen Kundinnen, kein Import und Export und keine Vorlagen aus einer Kernbank.
- Tageslimit: kein Anheben über das Standardlimit, keine Freigabe per TAN oder zweitem Faktor, keine Benachrichtigung und keine Historie der Änderungen, kein befristetes Limit, keine Verwaltung der Standardlimits durch die Bank und kein Limit je Konto oder Empfänger.
- Umbuchung: nur sofort zwischen Girokonto und Tagesgeldkonto der Kundin; keine terminierte oder wiederkehrende Umbuchung, keine Umbuchung zu fremden Konten oder per IBAN, kein Tageslimit für Umbuchungen, keine Benachrichtigung, keine Stornierung oder Änderung.
- Ausgabenanalyse: nur die Ausgaben des Girokontos eines Monats mit fest vorgegebenen Kategorien; keine Änderung oder Zuordnung der Kategorien durch die Kundin, keine eigenen Kategorien, keine Budgets und Warnungen, keine Analyse weiterer Konten oder Einnahmen, kein Monatsvergleich und Trend, kein Export.
- Debitkarte: nur Sperren, Entsperren und endgültiges Sperren durch die Kundin; keine Ersatzkarte, keine Benachrichtigung per E-Mail, SMS oder Push, keine automatische Entsperrung nach Zeit, keine Sperre durch Bank oder Support, keine Auswirkung der Sperre auf Zahlungen und Überweisungen, keine Kartenlimits und Kartenumsätze, keine Sperrhistorie.
- Postfach: nur Nachrichten der Bank an die Kundin, die sie liest, wieder als ungelesen markiert und löscht; kein Erstellen oder Versenden durch die Bank (ausgenommen die Bestätigungsnachricht nach einer Änderung der persönlichen Daten), keine Antworten der Kundin, kein Markieren mehrerer Nachrichten auf einmal, keine Historie des Lesestatus, keine Benachrichtigung per E-Mail oder Push, keine Suche, kein Filter, kein Archiv, keine Anhänge und kein automatisches Löschen.
- Persönliche Daten: nur Anschrift in Deutschland, E-Mail-Adresse und Telefonnummer; kein Ändern von Name, Kennung oder PIN, keine echten TAN-Verfahren (die TAN ist ein Mock), keine Prüfung der neuen E-Mail-Adresse oder Telefonnummer durch Link oder Code, keine Historie der Änderungen, keine Benachrichtigung per E-Mail oder SMS; die Bestätigungsnachricht legt das Postfach auf, in dem die Kundin sie liest und löscht.
- Wertpapierdepot: nur das Ansehen des Depots mit Depotwert, Veränderung heute, Gewinn/Verlust gesamt und je Position den Werten, mit Kursaktualisierung, solange die Seite offen ist, und Hinweis bei leerem Depot; dazu die Wertpapiersuche im festen Angebot handelbarer Aktien und ETFs nach Name, WKN und ISIN mit Kurs und Veränderung heute je Treffer; einen Börsenanschluss gibt es nicht, der Dienst führt Wertpapiere und Kurse als Demo-Daten und simuliert die Kursbewegung; das Wertpapierdetail mit Kurs, Veränderung heute, Geld- und Briefkurs, Tageshoch und Tagestief, Kursverlauf über 1 Tag, 1 Woche, 1 Monat und 1 Jahr und eigenem Bestand ist enthalten, mit Kursaktualisierung im Takt von 5 Sekunden, solange das Detail offen ist; die Ordererfassung mit „Kaufen“ und „Verkaufen“ ist enthalten; Depot-Eröffnung und Verwaltung, ein Orderbuch mit der Liste der Orders und dem Streichen offener Orders, Benachrichtigungen zu Kursänderungen und eine Kurshistorie über ein Jahr hinaus folgen später.
- Wertpapiersuche: nur das feste Angebot handelbarer Aktien und ETFs und nur die Suche nach Name, WKN oder ISIN als Teilzeichenfolge; keine Suche nach Branche, Region, Kurs oder Fondsgesellschaft, keine Suchoperatoren, keine Sortierung durch die Kundin, kein Blättern, kein Merkzettel und keine Kurshistorie.

## Systemkontext

| Nachbar | Art | Richtung | Daten | Schnittstelle |
|---|---|---|---|---|
| Privatkundin | Person | beidseitig | Kennung und PIN zur Anmeldung; Konten, Salden und Gesamtvermögen | Browser, HTML-Seiten des Online-Bankings |

```mermaid
C4Context
  title Systemkontext von Online-Banking
  Person(n1Privatkundin, "Privatkundin")
  System(sys, "Online-Banking", "Online-Banking der Aventa Bank für Privatkunden.")
  BiRel(sys, n1Privatkundin, "Kennung und PIN zur Anmeldung; Konten, Salden und Gesamtvermögen", "Browser, HTML-Seiten des Online-Bankings")
  UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```
