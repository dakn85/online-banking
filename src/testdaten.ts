/* Testbetrieb (ADR-002): Ausgangsstand der Demo-Kundinnen und, getrennt davon, Lastkunden für Lasttests.
   Der Demo-Reset berührt keine Lastkunden, der Last-Reset keine Demo-Kundinnen; so stören sich ein Akzeptanzlauf und ein Lastlauf nicht. */
import { abfrage, mitDatenbank, nachDemZuruecksetzen, zuruecksetzen as datenbankZuruecksetzen } from './datenbank';
import { ausgangsstandSetzen, Konto, zuruecksetzen as kontenZuruecksetzen } from './konten';
import { Auswahl, istDemokunde, istLastkunde, Kunde, kundenHinzufuegen, LAST_PRAEFIX } from './kunden';
import { beendenFuer } from './sitzung';
import { zuruecksetzen as auftraegeZuruecksetzen } from './ueberweisung';
import { zuruecksetzen as umbuchungenZuruecksetzen } from './umbuchung';
import { ausgangsstandVon, einspielen, zuruecksetzen as umsaetzeZuruecksetzen } from './umsaetze';
import { zuruecksetzen as vorlagenZuruecksetzen } from './empfaengervorlagen';
import { zuruecksetzen as tageslimitZuruecksetzen } from './tageslimit';
import { zuruecksetzen as dauerauftraegeZuruecksetzen } from './dauerauftraege';
import { zuruecksetzen as karteZuruecksetzen } from './debitkarte';
import { zuruecksetzen as nachrichtenZuruecksetzen } from './nachrichten';
import { lastkunde, zuruecksetzen as kundendatenZuruecksetzen } from './kundendaten';
import { AUSGANGSPOSITIONEN, zuruecksetzen as depotZuruecksetzen } from './depot';
import { zuruecksetzen as orderZuruecksetzen } from './order';
import { kurseAnhalten } from './wertpapiere';

export const LASTKUNDEN_ANZAHL = 300;
/** Öffentliche Testdaten: die PIN aller Lastkunden, wenn LASTTEST_PIN nicht gesetzt ist. */
export const LASTTEST_PIN_STANDARD = '97531';
/** Je Lastkunde hält der Dienst nur die jüngsten so vielen Umsätze je Konto und Auftrags-Kennungen. */
export const LAST_SPEICHERGRENZE = 200;
/** Saldo und Dispositionsrahmen des Girokontos eines Lastkunden in Euro. */
export const LAST_SALDO = 10000;
export const LAST_DISPOSITIONSRAHMEN = 1000;

/** Bankleitzahl der Demo-Konten; die Kontonummern der Lastkunden liegen bei 99000000nn, fern der Demo-Konten. */
const BLZ = '50010517';

/** Kennung des Lastkunden mit dieser Nummer (1 bis 300): lasttest-001 bis lasttest-300. */
export const lastKennung = (nr: number) => `${LAST_PRAEFIX}${String(nr).padStart(3, '0')}`;

/** Deutsche IBAN aus Bankleitzahl und Kontonummer, Prüfziffer nach ISO 7064 MOD 97-10. */
export function deutscheIban(blz: string, kontonummer: string): string {
  const bban = blz + kontonummer.padStart(10, '0');
  let rest = 0;
  for (const ziffer of `${bban}131400`) rest = (rest * 10 + Number(ziffer)) % 97; // „DE00“ hinten: D=13, E=14
  return `DE${String(98 - rest).padStart(2, '0')}${bban}`;
}

/** IBAN des Girokontos des Lastkunden mit dieser Nummer, eindeutig je Nummer. */
export const lastIban = (nr: number) => deutscheIban(BLZ, String(9900000000 + nr));

/** Demo-Reset (POST /api/test/reset): Sitzungen, Konten, Umsätze, Aufträge, Vorlagen, Tageslimits und Depots der Demo-Kundinnen.
    Dazu stehen die Kurse aller Wertpapiere 15 Minuten lang auf dem Ausgangsstand (BR-0117). */
export async function demoZuruecksetzen(): Promise<void> {
  await zuruecksetzenFuer(istDemokunde);
  kurseAnhalten();
}

/** Last-Reset (POST /api/test/lasttest/reset): dasselbe nur für die Lastkunden. */
export function lastdatenZuruecksetzen(): Promise<void> {
  return zuruecksetzenFuer(istLastkunde);
}

async function zuruecksetzenFuer(auswahl: Auswahl): Promise<void> {
  beendenFuer(auswahl);
  // Mit Datenbank: die Kundinnen der Gruppe mit allem, was an ihnen hängt, löschen und neu einspielen (Lastkunden: lastkundenEinspielen).
  if (mitDatenbank) return datenbankZuruecksetzen(auswahl);
  await kontenZuruecksetzen(auswahl);
  await auftraegeZuruecksetzen(auswahl); // ausgeführte und vorgemerkte Aufträge samt verbrauchter Auftrags-Kennungen
  await umbuchungenZuruecksetzen(auswahl); // ausgeführte Umbuchungen samt Auftrags-Kennungen
  await umsaetzeZuruecksetzen(auswahl); // nach den Konten: der Saldo danach ergibt sich aus dem Kontosaldo
  await vorlagenZuruecksetzen(auswahl);
  await tageslimitZuruecksetzen(auswahl);
  await dauerauftraegeZuruecksetzen(auswahl); // nach den Konten: das Auftraggeberkonto ist das Girokonto
  await karteZuruecksetzen(auswahl);
  await nachrichtenZuruecksetzen(auswahl);
  await kundendatenZuruecksetzen(auswahl);
  await depotZuruecksetzen(auswahl);
  await orderZuruecksetzen(auswahl); // Wertpapierorders samt Auftrags-Kennungen
}

/** Die Lastkunden mit ihrem Girokonto im Ausgangsstand. */
function lastbestand(pin: string): { kunde: Kunde; konto: Konto }[] {
  return Array.from({ length: LASTKUNDEN_ANZAHL }, (_, i) => {
    const nr = i + 1;
    const nummer = String(nr).padStart(3, '0');
    return {
      kunde: { kennung: lastKennung(nr), pin, vorname: 'Last', nachname: `Test ${nummer}`, kundennummer: `L-000 ${nummer}`, speichergrenze: LAST_SPEICHERGRENZE },
      konto: { kontoname: 'Girokonto', art: 'Girokonto', iban: lastIban(nr), saldo: LAST_SALDO, waehrung: 'EUR', dispositionsrahmen: LAST_DISPOSITIONSRAHMEN },
    };
  });
}

/** Mit Datenbank: PIN der angelegten Lastkunden; der Last-Reset legt sie damit neu an. Ohne angelegte Lastkunden undefined. */
let lastPin: string | undefined;

/** Mit Datenbank: legt die Lastkunden mit Konto, persönlichen Daten und Ausgangsumsätzen als Zeilen an. */
async function lastkundenEinspielen(pin: string): Promise<void> {
  const bestand = lastbestand(pin);
  const kunden = bestand.map(b => ({ ...b.kunde, ...lastkunde(b.kunde.kennung) }));
  const spalte = <T, K extends keyof T>(liste: T[], feld: K) => liste.map(z => z[feld]);
  await abfrage(`INSERT INTO kunde (kennung, pin, vorname, nachname, kundennummer, speichergrenze, strasse, postleitzahl, ort, email, telefonnummer)
    SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::integer[], $7::text[], $8::text[], $9::text[], $10::text[], $11::text[])`,
  (['kennung', 'pin', 'vorname', 'nachname', 'kundennummer', 'speichergrenze', 'strasse', 'postleitzahl', 'ort', 'email', 'telefonnummer'] as const)
    .map(feld => spalte(kunden, feld)));
  const konten = bestand.map(b => ({ ...b.konto, kennung: b.kunde.kennung }));
  await abfrage(`INSERT INTO konto (iban, kennung, kontoname, art, saldo, waehrung, dispositionsrahmen)
    SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::numeric[], $6::text[], $7::numeric[])`,
  (['iban', 'kennung', 'kontoname', 'art', 'saldo', 'waehrung', 'dispositionsrahmen'] as const).map(feld => spalte(konten, feld)));
  await einspielen(bestand.flatMap(({ kunde, konto }) => ausgangsstandVon(kunde.kennung, konto.iban, konto.saldo).map(umsatz => ({ iban: konto.iban, umsatz }))));
  // Depot: dieselben Positionen wie lena.hoffmann (PK-190 E1), in derselben Reihenfolge.
  const positionen = bestand.flatMap(({ kunde }) => AUSGANGSPOSITIONEN.map(p => ({ ...p, kennung: kunde.kennung })));
  await abfrage(`INSERT INTO depotposition (kennung, isin, stueck, einstandskurs)
    SELECT * FROM unnest($1::text[], $2::text[], $3::numeric[], $4::numeric[])`,
  (['kennung', 'isin', 'stueck', 'einstandskurs'] as const).map(feld => spalte(positionen, feld)));
}

nachDemZuruecksetzen(async auswahl => {
  if (lastPin !== undefined && auswahl(lastKennung(1))) await lastkundenEinspielen(lastPin);
});

/** Legt im Testbetrieb die Lastkunden mit einem Girokonto und dessen Ausgangsumsätzen an (umsaetze.ts, lastumsaetze). */
export async function lastkundenAnlegen(pin: string = LASTTEST_PIN_STANDARD): Promise<Kunde[]> {
  const bestand = lastbestand(pin);
  if (mitDatenbank) {
    lastPin = pin;
  } else {
    for (const { kunde, konto } of bestand) ausgangsstandSetzen(kunde.kennung, [konto]);
    kundenHinzufuegen(bestand.map(b => b.kunde));
  }
  await lastdatenZuruecksetzen();
  return bestand.map(b => b.kunde);
}
