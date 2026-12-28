#!/bin/sh
# Stufe Entwicklung: Dienst aus dem Arbeitsstand bauen und starten, dann die Akzeptanztests dagegen.
#   scripts/akzeptanztests.sh                          alle Specs
#   scripts/akzeptanztests.sh specs/ueberweisung.spec  nur diese
# Voraussetzung: Node 22, Gauge (die Plugins aus acceptance/manifest.json installiert Gauge beim ersten Lauf),
# Docker (sonst startet der Dienst mit Node).
# Ergebnis: acceptance/reports/xml-report/result.xml (JUnit); KnippQAi nimmt es mit akzeptanztests_melden an.
set -e
cd "$(dirname "$0")/.."
command -v gauge >/dev/null || { echo "Gauge fehlt: https://docs.gauge.org/getting_started/installing-gauge" >&2; exit 2; }
scripts/testumgebung.sh

cd acceptance
[ -d node_modules ] || npm ci --no-audit --no-fund
# Die PINs der Testdaten stehen lokal in password.properties (nicht im Repo); ohne sie scheitert jede Anmeldung.
[ -f env/default/password.properties ] || echo "Hinweis: acceptance/env/default/password.properties fehlt. Vorlage: password.properties.example, PINs siehe README „Zugänge“." >&2
npx --no-install playwright install chromium >/dev/null
rm -rf reports
status=0
log=$(mktemp)
BANKING_URL=http://localhost:${PORT:-18300} gauge run --env default "${@:-specs}" > "$log" 2>&1 || status=$?
mkdir -p reports && mv "$log" reports/gauge.log
# Nur Zusammenfassung und Fehler ausgeben; die ganze Ausgabe steht in acceptance/reports/gauge.log.
grep -E "Failed Step:|Specification: |Error Message:|^\s+Error:|Specifications:|Scenarios:|Total time" reports/gauge.log | head -80

echo
echo "Stand: $(git rev-parse HEAD)$(git diff --quiet HEAD || echo ' (mit ungespeicherten Änderungen: nicht melden)')"
echo "Ergebnis: acceptance/$(find reports -name '*.xml' -path '*xml-report*' | head -1), Protokoll: acceptance/reports/gauge.log"
exit $status
