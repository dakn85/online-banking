import { randomUUID } from 'node:crypto';
import { trace } from '@opentelemetry/api';
import type { NextFunction, Request, Response } from 'express';
import { Auswahl, istDemokunde, Kunde, kundeMitKennung } from './kunden';

/* Sitzungen im Speicher, über ein HttpOnly-Cookie, auch mit Datenbank. Nach einem Neustart meldet man sich neu an. */

const COOKIE = 'aventa_sitzung';
const sitzungen = new Map<string, { kennung: string; seit: string }>();

export function anlegen(res: Response, kunde: Kunde): void {
  const id = randomUUID();
  sitzungen.set(id, { kennung: kunde.kennung, seit: new Date().toISOString() });
  res.cookie(COOKIE, id, { httpOnly: true, sameSite: 'lax', path: '/' });
}

export function beenden(req: Request, res: Response): void {
  const id = cookieWert(req);
  if (id) sitzungen.delete(id);
  res.clearCookie(COOKIE, { path: '/' });
}

/** Beendet die Sitzungen der ausgewählten Kennungen; ohne Auswahl die der Demo-Kundinnen. */
export function beendenFuer(auswahl: Auswahl = istDemokunde): void {
  for (const [id, sitzung] of sitzungen) if (auswahl(sitzung.kennung)) sitzungen.delete(id);
}

/** Zahl der offenen Sitzungen der ausgewählten Kennungen (für Tests). */
export function anzahl(auswahl: Auswahl): number {
  let n = 0;
  for (const sitzung of sitzungen.values()) if (auswahl(sitzung.kennung)) n++;
  return n;
}

export async function angemeldeterKunde(req: Request): Promise<Kunde | undefined> {
  const id = cookieWert(req);
  const sitzung = id ? sitzungen.get(id) : undefined;
  return sitzung ? kundeMitKennung(sitzung.kennung) : undefined;
}

/** Schützt Seiten (Umleitung zur Anmeldung) und API (401). */
export function nurAngemeldet(art: 'seite' | 'api') {
  return (req: Request, res: Response, next: NextFunction) => {
    angemeldeterKunde(req).then(kunde => {
      if (kunde) {
        res.locals.kunde = kunde;
        // OpenTelemetry-Konvention enduser.id: Der Betrieb zählt so, wie viele Kundinnen ein Fehler trifft.
        // Ohne OpenTelemetry-SDK im Prozess tut das nichts.
        trace.getActiveSpan()?.setAttribute('enduser.id', kunde.kennung);
        return next();
      }
      if (art === 'seite') return res.redirect('/anmelden');
      res.status(401).json({ fehler: 'Bitte melden Sie sich an.' });
    }, next);
  };
}

function cookieWert(req: Request): string | undefined {
  const kopf = req.headers.cookie || '';
  const teil = kopf.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  return teil ? decodeURIComponent(teil.slice(COOKIE.length + 1)) : undefined;
}
