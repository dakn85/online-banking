# Online-Banking

Das Online-Banking der Aventa Bank für Privatkunden. Der Stand der Vorlage: Anmeldung mit Kennung und PIN (Demo-Kunden, noch ohne Kernbanksystem), der Rahmen mit Navigation und je ein Platzhalter für Finanzstatus und Überweisung.

## Starten

```sh
npm ci
npm run dev                    # http://localhost:8080, Testbetrieb
scripts/testumgebung.sh        # Docker, http://localhost:18300
```

## Zugänge

Alle Zugänge sind öffentliche Testdaten, es gibt noch kein Kernbanksystem.

| Kennung | PIN | Wofür |
|---|---|---|
| `lena.hoffmann` | `24680` | Demo und Akzeptanztests: Girokonto, Kreditkarte, Demo-Umsätze, Depot mit vier Positionen |
| `jonas.weber` | `13579` | Demo und Akzeptanztests: eigene Kopie von Lenas Konten (eigene IBANs), 50 Empfängervorlagen, leeres Depot |
| `lasttest-001` … `lasttest-300` | `LASTTEST_PIN`, Vorgabe `97531` | Lasttests, nur mit `TEST_MODE=1`: je ein Girokonto mit 10.000 € und Dispositionsrahmen 1.000 €, ohne Umsätze, im Depot dieselben Positionen wie Lena |

Die Vorgabe-PIN der Lastkunden ist öffentlich und nur für die Testumgebung gedacht; wer sie dort ändern will, setzt `LASTTEST_PIN`. Ohne `TEST_MODE=1` gibt es die Lastkunden nicht.

Im Testbetrieb setzt `POST /api/test/reset` nur die Demo-Kundinnen zurück (Akzeptanztests) und hält die Wertpapierkurse 15 Minuten auf ihrem Ausgangsstand (UC-027) und `POST /api/test/lasttest/reset` nur die Lastkunden (vor und nach einem Lastlauf); beide antworten mit 204 und lassen die andere Gruppe stehen. Für Lastkunden hält der Dienst je Konto die jüngsten 200 Umsätze und je Kundin die jüngsten 200 Auftrags-Kennungen. Sitzungen laufen nicht ab: Ein Lastskript meldet sich je virtuellem Nutzer einmal an (`POST /api/anmeldung`, Cookie `aventa_sitzung`), nicht je Iteration. Einzelheiten in `docs/architecture.md` unter „Testbetrieb und Daten je Kundin“.

## Datenbank

Ohne `DATABASE_URL` hält der Dienst alles im Speicher wie bisher (ADR-002). Mit `DATABASE_URL` liegen Kundinnen, Konten, Salden, Umsätze, Aufträge, Umbuchungen, Daueraufträge, Debitkarten, Empfängervorlagen, Tageslimits, Nachrichten und persönliche Daten in Postgres; nur die Sitzungen bleiben im Speicher des Prozesses. Beim Start legt der Dienst Schema und Ausgangsstand an (`db/001_schema.sql`, `db/002_ausgangsstand.sql`, beide idempotent: fehlende Demo-Kundinnen kommen dazu, vorhandene Daten bleiben). Im Testbetrieb löscht `POST /api/test/reset` alle Kundinnen außer den Lastkunden mit ihren Daten und spielt den Ausgangsstand neu ein, auch Kundinnen, die jemand direkt in der Datenbank angelegt hat; `POST /api/test/lasttest/reset` legt die Lastkunden neu an. Ohne Testbetrieb entfernt der Start Lastkunden aus der Datenbank. Die beiden Demo-Lastschriften behalten bei jedem Start ihr Datum relativ zu heute, solange sie nicht zurückgegeben sind und danach nichts gebucht ist.

Ist die Datenbank nicht erreichbar (etwa während `kernbank-db` neu startet), antwortet der Dienst mit 503 und läuft weiter; danach geht es von selbst wieder. Ein NUL-Zeichen in einer Eingabe lehnt er mit 400 ab, mit und ohne Datenbank. Wie im Speicher behält er für Lastkunden die jüngsten 200 Umsätze je Konto in der Liste, zählt für die Ausgabenanalyse aber alle; auch im Speicher war deren Zahl nicht begrenzt, sie wächst bis zum Last-Reset.

| Variable | Bedeutung |
|---|---|
| `DATABASE_URL` | `postgres://<benutzer>:<passwort>@<host>:5432/<datenbank>`; fehlt sie, bleibt alles im Speicher |
| `TEST_MODE` | `1` schaltet Testbetrieb, Lastkunden und die Reset-Routen ein |
| `LASTTEST_PIN` | PIN der Lastkunden im Testbetrieb, Vorgabe `97531` |
| `PORT`, `VERSION` | Port (Vorgabe 8080) und gemeldeter Stand |

Die Tabellen heißen wie das Datenmodell (`kunde`, `konto`, `umsatz`, `debitkarte`, `ueberweisung`, `terminueberweisung`, `umbuchung`, `tagesausgang`, `tageslimit`, `empfaengervorlage`, `dauerauftrag`, `nachricht`); Beträge in Euro als `numeric(14,2)`, Zeitpunkte in UTC. Lesen und Anlegen von Testdaten direkt per SQL, etwa `SELECT iban, saldo FROM konto WHERE kennung = 'lena.hoffmann'`.

Unit-Tests gegen ein Postgres (die Tabellen der Zieldatenbank werden vor jeder Testdatei gelöscht):

```sh
docker run --rm -d --name ob-pg-test -p 55433:5432 -e POSTGRES_PASSWORD=<passwort> postgres:16-alpine
TEST_DATABASE_URL=postgres://postgres:<passwort>@localhost:55433/postgres npm run test:postgres
docker stop ob-pg-test
```

### Kubernetes

`deploy/postgres.yaml` legt im Namespace `online-banking` das StatefulSet und den Service `kernbank-db` an (postgres:16-alpine, 2 Gi Volume, `max_wal_size` 256 MB, Datenbank `kernbank`). Benutzer und Passwort stehen im Secret `kernbank-db`, das nicht im Repo steht; das Passwort nur aus Buchstaben und Ziffern, weil es in der URL steht:

```sh
kubectl -n online-banking create secret generic kernbank-db \
  --from-literal=username=kernbank --from-literal=password="$(openssl rand -hex 24)"
kubectl apply -f deploy/postgres.yaml
```

Das Deployment des Online-Bankings bekommt die Zugangsdaten aus demselben Secret und setzt daraus `DATABASE_URL`:

```yaml
env:
  - name: KERNBANK_DB_USER
    valueFrom: { secretKeyRef: { name: kernbank-db, key: username } }
  - name: KERNBANK_DB_PASSWORT
    valueFrom: { secretKeyRef: { name: kernbank-db, key: password } }
  - name: DATABASE_URL
    value: postgres://$(KERNBANK_DB_USER):$(KERNBANK_DB_PASSWORT)@kernbank-db.online-banking:5432/kernbank
```

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/` | Dienst (Node, Express): Anmeldung, Sitzung, Seiten und API; `datenbank.ts` die Ablage in Postgres |
| `db/` | Schema und Ausgangsstand für Postgres (SQL, läuft bei jedem Start) |
| `deploy/` | Kubernetes-Manifest der Datenbank `kernbank-db` |
| `public/` | Oberfläche: `anmelden.html`, der Rahmen `app.html` mit `app.js`; jede Seite meldet sich mit `Aventa.seite(pfad, …)` an |
| `acceptance/` | Gauge-Akzeptanztests (TypeScript, Playwright) |
| `docs/` | Spezifikation, entsteht mit den Stories in KnippQAi |

## Akzeptanztests

```sh
scripts/akzeptanztests.sh                          # Dienst bauen und starten, alle Specs
scripts/akzeptanztests.sh specs/ueberweisung.spec  # nur diese Spec
```

Voraussetzungen: Node 22, [Gauge](https://docs.gauge.org/getting_started/installing-gauge) (die Plugins aus `acceptance/manifest.json` installiert Gauge beim ersten Lauf) und Docker; ohne Docker startet der Dienst mit Node. Das Skript nennt am Ende den Stand und den JUnit-Bericht `acceptance/reports/xml-report/result.xml`, den KnippQAi mit `akzeptanztests_melden` als Stufe Entwicklung annimmt.

`env/default` zielt auf die lokale Testumgebung, `env/platform` auf den Dienst im Netz der Plattform. Die Testumgebung der Plattform hält `main`; ein Story-Zweig mit Produktcode wird lokal geprüft.

### Testdaten

Was sich je Umgebung ändert (Kennungen, Namen der Kundinnen, IBANs, Kartennummer), steht in den Specs als `{{NAME}}`, der Wert in `acceptance/env/<umgebung>/testdaten.properties`; `env/default` gilt überall, wo eine Umgebung den Namen nicht selbst setzt. Beträge, Meldungen, Status und absichtlich falsche Eingaben bleiben wörtlich im Test.

PINs sind Geheimnisse und stehen nie im Repo. `env/default/password.properties.example` nennt sie ohne Wert; lokal legst du daneben `password.properties` an (steht in `.gitignore`) und trägst die PINs ein, für die lokale Testumgebung die aus „Zugänge“:

```sh
cd acceptance
cp env/default/password.properties.example env/default/password.properties   # PINs eintragen
npm ci
gauge run --env default specs
```

Fehlt ein Wert, bricht der Schritt mit „Testdatum KUNDE_LENA_PIN ist in Umgebung default nicht gesetzt …“ ab und nennt die Datei. Auf der Plattform setzt KnippQAi die PINs als Override der Umgebung. Wie sich prüfen, finden und herstellen lässt, ob die Testdaten einer Umgebung stimmen, steht in `acceptance/testdaten/regeln.yaml`. Der Helfer, der `{{NAME}}` auflöst, ist `acceptance/tests/testdaten.ts`.
