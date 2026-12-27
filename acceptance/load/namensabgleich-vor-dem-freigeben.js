// Lasttest „Namensabgleich vor dem Freigeben“ (PK-213), misst NFR-012.
//
// Ablauf je Nutzerin (Steckbrief, need ablauf — Antwort: nur der Namensabgleich):
//   POST /api/anmeldung → GET /api/ueberweisungen/namensabgleich
// Anmeldung (Steckbrief, need anfragen, projektweit): über POST /api/anmeldung;
//   jede virtuelle Nutzerin meldet sich einmal an und bleibt angemeldet
//   (noCookiesReset: true hält das Sitzungs-Cookie über die Iterationen).
// Last (Steckbrief, need lastmodell): 200 gleichzeitige Nutzerinnen, 5 min
//   halten. Geschlossenes Modell (ramping-vus + Denkzeit): jede Nutzerin schickt
//   ihre nächste Anfrage erst nach der Antwort auf die vorige.
// Randbedingungen: Umgebung QA (für Last freigegeben), alle Nutzerinnen melden
//   sich mit demselben Testnutzer an (KUNDE_LAST). Der Namensabgleich ändert
//   weder Status noch Buchung eines Auftrags (BR-0138), der Test legt keine
//   Daten an und braucht kein Aufräumen.
//
// Ziel NFR-012: der Namensabgleich antwortet bei 200 gleichzeitigen Kundinnen
//   über 5 Minuten in mindestens 95 % der Aufrufe in höchstens 500 ms
//   (p95 < 500 ms auf GET /api/ueberweisungen/namensabgleich) und mit höchstens
//   1 % Fehlern. Ein gültiger Aufruf wird mit 200 und dem Feld `namensabgleich`
//   (passt | passt_nicht | keine_pruefung_moeglich) beantwortet.

import http from 'k6/http';
import { check, sleep } from 'k6';

const ziel = __ENV.BANKING_URL || 'http://online-banking.online-banking:8080';

// Testnutzer aus dem Steckbrief (randbedingungen.testdaten: derselbe Testnutzer
// für alle). Die PIN ist ein Geheimnis und kommt ausschließlich aus der
// Umgebung — ohne Wert bricht der Lauf ab, statt mit einem Literal zu laufen.
const kennung = __ENV.KUNDE_LAST || 'lasttest-001';
const pin = __ENV.KUNDE_LAST_PIN;
if (!pin) {
  throw new Error('KUNDE_LAST_PIN ist nicht gesetzt: PIN unter Verwaltung → Umgebungen anlegen.');
}

// Empfänger für den Namensabgleich aus dem Testdaten-Pool der Umgebung
// (Steckbrief, randbedingungen: KUNDE_LENA_NAME, IBAN_GIRO_LENA; env/default/
// testdaten.properties). Lena Hoffmanns eigenes Girokonto steht im
// Demo-Inhaberverzeichnis (BR-0138), der Abgleich kann also prüfen.
const empfaengerName = __ENV.KUNDE_LENA_NAME || 'Lena Hoffmann';
const empfaengerIban = __ENV.IBAN_GIRO_LENA || 'DE02500105175407324911';

const namensabgleichUrl =
  `${ziel}/api/ueberweisungen/namensabgleich` +
  `?empfaenger=${encodeURIComponent(empfaengerName)}` +
  `&empfaengerIban=${encodeURIComponent(empfaengerIban)}`;

const namensabgleichName = 'GET /api/ueberweisungen/namensabgleich';
const anmeldungName = 'POST /api/anmeldung';

export const options = {
  scenarios: {
    namensabgleich: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 200 }, // Anstieg auf 200 gleichzeitige Nutzerinnen
        { duration: '5m', target: 200 }, // 5 min halten (die Messstrecke)
        { duration: '30s', target: 0 }, // abklingen
      ],
      gracefulRampDown: '30s',
    },
  },
  // Sitzung der Nutzerin bleibt über die Iterationen bestehen (Steckbrief:
  // jede meldet sich einmal an und bleibt angemeldet).
  noCookiesReset: true,
  thresholds: {
    // Ziel NFR-012: p95 ≤ 500 ms auf der gemessenen Operation.
    [`http_req_duration{name:${namensabgleichName}}`]: ['p(95)<500'],
    // Eine schnelle Abweisung darf kein Zeitlimit bestehen: Erfolgsquote je
    // benanntem Request. Die Anmeldung bricht einen hoffnungslosen Lauf ab.
    [`checks{name:${anmeldungName}}`]: [
      { threshold: 'rate>0.99', abortOnFail: true, delayAbortEval: '30s' },
    ],
    [`checks{name:${namensabgleichName}}`]: ['rate>0.99'],
  },
};

const jsonHeader = { 'Content-Type': 'application/json' };

// Je virtuelle Nutzerin: ist sie schon angemeldet? (Variable lebt pro VU.)
let angemeldet = false;

export default function () {
  // 1. Anmeldung — nur beim ersten Durchlauf dieser Nutzerin.
  if (!angemeldet) {
    const anmeldung = http.post(`${ziel}/api/anmeldung`, JSON.stringify({ kennung, pin }), {
      headers: jsonHeader,
      tags: { name: anmeldungName },
    });
    check(anmeldung, { 'Anmeldung 200': (r) => r.status === 200 }, { name: anmeldungName });
    angemeldet = anmeldung.status === 200;
  }

  // 2. Namensabgleich des Empfängernamens zur IBAN prüfen.
  const antwort = http.get(namensabgleichUrl, {
    tags: { name: namensabgleichName },
  });
  check(
    antwort,
    {
      'Namensabgleich 200': (r) => r.status === 200,
      'Ergebnis namensabgleich gültig': (r) => {
        if (r.status !== 200) return false;
        try {
          const body = r.json();
          return (
            !!body &&
            ['passt', 'passt_nicht', 'keine_pruefung_moeglich'].includes(body.namensabgleich)
          );
        } catch (e) {
          return false;
        }
      },
    },
    { name: namensabgleichName }
  );

  // Denkzeit zwischen zwei Prüfungen — auch nach einem Fehler, damit ein
  // gescheiterter Durchlauf nicht sofort erneut losrennt.
  sleep(2);
}
