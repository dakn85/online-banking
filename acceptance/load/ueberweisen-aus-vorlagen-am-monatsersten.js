// Lasttest „Überweisen aus Vorlagen am Monatsersten“ (PK-117).
//
// Ablauf je Nutzerin (Steckbrief, need ablauf):
//   POST /api/anmeldung → GET /api/empfaengervorlagen → POST /api/ueberweisungen
// Anmeldung (Steckbrief, need anfragen): Jede virtuelle Nutzerin meldet sich
//   einmal an und bleibt angemeldet. Darum meldet sich jede VU in ihrer ersten
//   Iteration an, danach laufen GET und POST über die bestehende Sitzung
//   (noCookiesReset: true haelt das Sitzungs-Cookie über die Iterationen).
// Last (Steckbrief, need lastmodell): 200 gleichzeitige Nutzerinnen, 5 min
//   halten, jeder Durchlauf geht den Ablauf einmal durch; die Last zählt
//   Durchläufe. Das ist ein geschlossenes Modell (ramping-vus + Denkzeit).
// Randbedingungen: Umgebung QA (für Last freigegeben), alle Nutzerinnen melden
//   sich mit demselben Testnutzer an, der Test räumt eigene Daten auf
//   (Präfix LAST-, am Ende Lastdaten-Reset).
//
// Warum die Vorlage im setup(): Der Lastkunde lasttest-001 hat im
// Ausgangsstand keine Empfängervorlage (Probe load/kontext/bausteine/
// get-api-empfaengervorlagen.json → []). Der Ablauf „aus einer Vorlage
// überweisen“ braucht eine, also legt der Test sie selbst an — mit Präfix
// LAST- und dem Reset im setup als sauberem Ausgangsstand.
//
// Tageslimit (NFR-003/Brief): Lastaufträge bleiben je Kundin und UTC-Tag
//   unter dem Tageslimit. Nach dem Reset gilt Standardlimit 5.000 € und leere
//   Tagesausgänge. Der Betrag ist das erlaubte Minimum von 0,10 €; bei 200
//   Nutzerinnen mit 2 s Denkzeit bleiben ~31.000 Überweisungen ≈ 3.100 €, also
//   deutlich unter 5.000 €. Deshalb 0,10 € und 2 s Denkzeit.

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

// Empfänger-IBAN der Vorlage: gültige SEPA-IBAN aus dem Testdaten-Pool
// (env/default/testdaten.properties, IBAN_GIRO_LENA).
const empfaengerIban = 'DE02500105175407324911';
const vorlagenName = 'LAST-Monatserste-Vorlage';
const verwendungszweck = 'LAST-Monatserste';

// Eine Überweisung je Durchlauf; das Minimum von 0,10 € hält die Summe im
// Tageslimit (siehe Kopf).
const betrag = 0.10;

const namen = {
  anmeldung: 'POST /api/anmeldung',
  vorlagen: 'GET /api/empfaengervorlagen',
  ueberweisung: 'POST /api/ueberweisungen',
};

export const options = {
  scenarios: {
    monatserste: {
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
  // „meldet sich einmal an und bleibt angemeldet“).
  noCookiesReset: true,
  thresholds: {
    // Ziel des Steckbriefs: Antwortzeiten unter einer Sekunde (p95).
    'http_req_duration{name:POST /api/anmeldung}': ['p(95)<1000'],
    'http_req_duration{name:GET /api/empfaengervorlagen}': ['p(95)<1000'],
    'http_req_duration{name:POST /api/ueberweisungen}': ['p(95)<1000'],
    // Eine schnelle Abweisung darf kein Zeitlimit bestehen: Erfolgsquote je
    // benanntem Request. Die Anmeldung bricht einen hoffnungslosen Lauf ab.
    'checks{name:POST /api/anmeldung}': [
      { threshold: 'rate>0.99', abortOnFail: true, delayAbortEval: '30s' },
    ],
    'checks{name:GET /api/empfaengervorlagen}': ['rate>0.99'],
    'checks{name:POST /api/ueberweisungen}': ['rate>0.99'],
  },
};

const jsonHeader = { 'Content-Type': 'application/json' };

/**
 * Ausgangsstand herstellen und die Vorlage anlegen, aus der überwiesen wird.
 * Der Reset (nur Testbetrieb) beendet die Sitzungen der Lastkunden, setzt die
 * Girokonten, das Tageslimit (Standardlimit, leere Tagesausgänge) und die
 * persönlichen Daten auf den Ausgangsstand und vergisst Vorlagen/Aufträge.
 */
export function setup() {
  const reset = http.post(`${ziel}/api/test/lasttest/reset`, null, {
    tags: { name: 'POST /api/test/lasttest/reset' },
  });
  if (reset.status !== 204) {
    throw new Error(`Lastdaten-Reset fehlgeschlagen: ${reset.status} ${reset.body}`);
  }

  const anmeldung = http.post(`${ziel}/api/anmeldung`, JSON.stringify({ kennung, pin }), {
    headers: jsonHeader,
    tags: { name: 'POST /api/anmeldung' },
  });
  if (anmeldung.status !== 200) {
    throw new Error(`Anmeldung im setup fehlgeschlagen: ${anmeldung.status} ${anmeldung.body}`);
  }

  const angelegt = http.post(
    `${ziel}/api/empfaengervorlagen`,
    JSON.stringify({ name: vorlagenName, empfaengerIban, verwendungszweck }),
    { headers: jsonHeader, tags: { name: 'POST /api/empfaengervorlagen' } }
  );
  if (angelegt.status !== 201) {
    throw new Error(`Vorlage anlegen fehlgeschlagen: ${angelegt.status} ${angelegt.body}`);
  }

  return { vorlagenId: angelegt.json('vorlagenId') };
}

// Je virtuelle Nutzerin: meldet sie sich schon angemeldet? (Variable lebt pro VU.)
let angemeldet = false;

export default function (daten) {
  // 1. Anmeldung — nur beim ersten Durchlauf dieser Nutzerin (Steckbrief).
  if (!angemeldet) {
    const anmeldung = http.post(`${ziel}/api/anmeldung`, JSON.stringify({ kennung, pin }), {
      headers: jsonHeader,
      tags: { name: namen.anmeldung },
    });
    check(anmeldung, { 'Anmeldung 200': (r) => r.status === 200 }, { name: namen.anmeldung });
    angemeldet = anmeldung.status === 200;
  }

  // 2. Empfängervorlagen der Kundin öffnen; die eigene Vorlage (Präfix LAST-)
  //    heraussuchen und daraus die Überweisung bauen.
  const vorlagen = http.get(`${ziel}/api/empfaengervorlagen`, { tags: { name: namen.vorlagen } });
  let vorlage;
  check(
    vorlagen,
    {
      'Vorlagen 200': (r) => r.status === 200,
      'eigene Vorlage vorhanden': (r) => {
        if (r.status !== 200) return false;
        try {
          vorlage = (r.json() || []).find((v) => v && v.name === vorlagenName);
          return !!vorlage;
        } catch (e) {
          return false;
        }
      },
    },
    { name: namen.vorlagen }
  );

  // 3. Aus der Vorlage überweisen; auftragsId eindeutig je Kundin und Durchlauf.
  const auftragsId = `LAST-${__VU}-${__ITER}-${Date.now()}`;
  const empfaenger = vorlage ? vorlage.name : vorlagenName;
  const zielIban = vorlage ? vorlage.empfaengerIban : empfaengerIban;
  const zweck = (vorlage && vorlage.verwendungszweck) || verwendungszweck;

  const ueberweisung = http.post(
    `${ziel}/api/ueberweisungen`,
    JSON.stringify({
      auftragsId,
      auftraggeberIban: 'DE88500105179900000001',
      empfaenger,
      empfaengerIban: zielIban,
      verwendungszweck: zweck,
      betrag,
      waehrung: 'EUR',
    }),
    { headers: jsonHeader, tags: { name: namen.ueberweisung } }
  );
  check(
    ueberweisung,
    { 'Überweisung ausgeführt (201)': (r) => r.status === 201 },
    { name: namen.ueberweisung }
  );

  // Denkzeit zwischen zwei Durchläufen — auch nach einem Fehler, damit ein
  // gescheiterter Durchlauf nicht sofort erneut losrennt.
  sleep(2);
}

/**
 * Eigene Daten aufräumen: Der Lastdaten-Reset vergisst die Empfängervorlagen,
 * Aufträge und Tagesausgänge der Lastkunden und stellt Konten, Tageslimit und
 * persönliche Daten auf den Ausgangsstand zurück. Damit bleibt vom Lauf
 * (Präfix LAST-) nichts liegen.
 */
export function teardown() {
  const reset = http.post(`${ziel}/api/test/lasttest/reset`, null, {
    tags: { name: 'POST /api/test/lasttest/reset' },
  });
  if (reset.status !== 204) {
    console.warn(`Aufräumen (Lastdaten-Reset) fehlgeschlagen: ${reset.status} ${reset.body}`);
  }
}
