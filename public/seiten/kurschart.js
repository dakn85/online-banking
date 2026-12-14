/* Kursverlauf als Linie (Wertpapierdetail): eine Reihe, keine Legende, Achse rechts, Vortagesschluss als gestrichelte
   Bezugslinie, Fadenkreuz mit Wert beim Überfahren. Zeichnet in reinem SVG nach der Breite des Orts. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const HOEHE = 260;
  const RAND = { oben: 18, rechts: 74, unten: 30, links: 8 };
  const euro = wert => wert.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const zeitFormat = {
    '1T': new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }),
    tag: new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'Europe/Berlin' }),
    monat: new Intl.DateTimeFormat('de-DE', { month: 'short', timeZone: 'Europe/Berlin' }),
    voll: new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }),
    datum: new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' }),
  };

  const STUNDE = new Intl.DateTimeFormat('de-DE', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Berlin' });

  function element(name, attribute = {}, text) {
    const e = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attribute)) e.setAttribute(k, String(v));
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /** Runde Teilung der Kursachse: 4 bis 6 Linien in Schritten 1, 2, 2,5 oder 5 mal einer Zehnerpotenz. */
  function teilung(min, max) {
    const spanne = Math.max(max - min, 0.01);
    const roh = spanne / 4;
    const potenz = 10 ** Math.floor(Math.log10(roh));
    const schritt = [1, 2, 2.5, 5, 10].map(f => f * potenz).find(s => s >= roh);
    const unten = Math.floor(min / schritt) * schritt;
    const oben = Math.ceil(max / schritt) * schritt;
    const linien = [];
    for (let w = unten; w <= oben + schritt / 2; w += schritt) linien.push(Math.round(w * 100) / 100);
    return { unten, oben, linien };
  }

  /** Beschriftungen der Zeitachse: Uhrzeiten (1T), Tage (1W, 1M) oder Monate (1J), höchstens etwa alle 90 px. */
  function zeitmarken(punkte, zeitraum, breite) {
    const zeiten = punkte.map(p => Date.parse(p.zeit));
    const anfang = zeiten[0];
    const ende = zeiten[zeiten.length - 1];
    const marken = [];
    if (zeitraum === '1T') {
      const stunden = [1, 2, 3, 4, 6].find(h => ((ende - anfang) / (h * 3600e3)) * 90 <= breite) || 6;
      for (let t = Math.ceil(anfang / 3600e3) * 3600e3; t <= ende; t += 3600e3) {
        const stunde = Number(STUNDE.formatToParts(t).find(teil => teil.type === 'hour').value);
        if (stunde % stunden === 0) marken.push({ t, text: `${stunde} Uhr` });
      }
    } else if (zeitraum === '1J') {
      // Monatsanfänge (Ortszeit) zwischen erstem und letztem Punkt
      let vorher = '';
      for (let t = anfang; t <= ende; t += 86400e3) {
        const monat = zeitFormat.monat.format(t);
        if (monat !== vorher && vorher) marken.push({ t, text: monat.replace('.', '') });
        vorher = monat;
      }
      const jede = Math.ceil(marken.length / Math.max(1, Math.floor(breite / 70)));
      return marken.filter((_, i) => i % jede === 0);
    } else {
      const tage = zeitraum === '1W' ? 1 : 7;
      const kandidaten = [];
      for (let k = 0; ; k++) {
        const t = ende - k * tage * 86400e3;
        if (t < anfang) break;
        kandidaten.unshift({ t, text: zeitFormat.tag.format(t) });
      }
      const jede = Math.ceil(kandidaten.length / Math.max(1, Math.floor(breite / 80)));
      return kandidaten.filter((_, i) => (kandidaten.length - 1 - i) % jede === 0);
    }
    return marken;
  }

  /**
   * Zeichnet den Kursverlauf in ort (leert ihn vorher).
   * punkte: [{zeit, kurs}] ältester zuerst; optionen: {zeitraum, vortagesschluss?, beschriftung}
   */
  function zeichnen(ort, punkte, optionen) {
    const { zeitraum, vortagesschluss } = optionen;
    ort.textContent = '';
    if (!punkte.length) return;
    const breite = Math.max(280, Math.round(ort.clientWidth || 640));
    const innen = { b: breite - RAND.links - RAND.rechts, h: HOEHE - RAND.oben - RAND.unten };
    const kurse = punkte.map(p => p.kurs);
    const bezug = zeitraum === '1T' && vortagesschluss !== undefined ? vortagesschluss : undefined;
    const achse = teilung(Math.min(...kurse, bezug ?? Infinity), Math.max(...kurse, bezug ?? -Infinity));
    const zeiten = punkte.map(p => Date.parse(p.zeit));
    const t0 = zeiten[0];
    const t1 = zeiten[zeiten.length - 1];
    const x = t => RAND.links + (t1 === t0 ? innen.b : ((t - t0) / (t1 - t0)) * innen.b);
    const y = k => RAND.oben + (1 - (k - achse.unten) / (achse.oben - achse.unten || 1)) * innen.h;

    const erster = kurse[0];
    const letzter = kurse[kurse.length - 1];
    const svg = element('svg', {
      class: 'kurschart__svg', width: breite, height: HOEHE, viewBox: `0 0 ${breite} ${HOEHE}`, role: 'img', tabindex: 0,
      'aria-label': `${optionen.beschriftung}: von ${euro(erster)} auf ${euro(letzter)}, höchster Kurs ${euro(Math.max(...kurse))}, niedrigster ${euro(Math.min(...kurse))}`,
    });

    // Gitter und Kursachse rechts: Haarlinien, zurückhaltend
    const gitter = element('g', { class: 'kurschart__gitter' });
    const endeY = y(kurse[kurse.length - 1]);
    for (const w of achse.linien) {
      gitter.append(element('line', { x1: RAND.links, x2: RAND.links + innen.b, y1: y(w), y2: y(w) }));
      // Die Wertmarke am Ende verdeckt sonst die Beschriftung daneben.
      if (Math.abs(y(w) - endeY) > 16) gitter.append(element('text', { x: breite - 8, y: y(w) + 4, 'text-anchor': 'end' }, euro(w)));
    }
    for (const m of zeitmarken(punkte, zeitraum, innen.b)) {
      gitter.append(element('text', { x: x(m.t), y: HOEHE - 8, 'text-anchor': 'middle', class: 'kurschart__zeit' }, m.text));
    }
    svg.append(gitter);

    // Fläche unter der Linie mit weichem Verlauf, dann die Linie
    const linie = punkte.map((p, i) => `${i ? 'L' : 'M'}${x(zeiten[i]).toFixed(1)},${y(p.kurs).toFixed(1)}`).join('');
    const verlaufId = `kurschart-verlauf-${Math.random().toString(36).slice(2, 8)}`;
    const defs = element('defs');
    const grad = element('linearGradient', { id: verlaufId, x1: 0, x2: 0, y1: 0, y2: 1 });
    grad.append(element('stop', { offset: '0%', class: 'kurschart__verlauf-oben' }), element('stop', { offset: '100%', class: 'kurschart__verlauf-unten' }));
    defs.append(grad);
    svg.append(defs);
    svg.append(element('path', { class: 'kurschart__flaeche', d: `${linie}L${x(t1).toFixed(1)},${RAND.oben + innen.h}L${x(t0).toFixed(1)},${RAND.oben + innen.h}Z`, fill: `url(#${verlaufId})` }));

    // Bezugslinie Vortagesschluss (nur 1T): gestrichelt, mit Name und Wert
    if (bezug !== undefined) {
      svg.append(element('line', { class: 'kurschart__bezug', x1: RAND.links, x2: RAND.links + innen.b, y1: y(bezug), y2: y(bezug) }));
      // Name und Wert am rechten Ende der Linie; über oder unter ihr, je nachdem, wo der Verlauf dort weniger Platz braucht.
      const darueber = y(kurse[kurse.length - 1]) > y(bezug);
      svg.append(element('text', { class: 'kurschart__bezugtext', x: RAND.links + innen.b - 10, y: y(bezug) + (darueber ? -7 : 15), 'text-anchor': 'end' }, `Vortagesschluss ${euro(bezug)}`));
    }
    svg.append(element('path', { class: 'kurschart__linie', d: linie }));

    // Endpunkt mit Wertmarke an der Achse
    const ex = x(t1);
    const ey = y(letzter);
    svg.append(element('circle', { class: 'kurschart__ende', cx: ex, cy: ey, r: 4.5 }));
    const marke = element('g', { class: 'kurschart__marke' });
    marke.append(element('rect', { x: breite - RAND.rechts + 4, y: ey - 11, width: RAND.rechts - 6, height: 22, rx: 6 }));
    marke.append(element('text', { x: breite - 8, y: ey + 4, 'text-anchor': 'end' }, euro(letzter)));
    svg.append(marke);

    // Fadenkreuz: rastet am nächsten Punkt ein und zeigt Zeit und Kurs
    const kreuz = element('g', { class: 'kurschart__kreuz', visibility: 'hidden' });
    const senkrecht = element('line', { y1: RAND.oben, y2: RAND.oben + innen.h });
    const punkt = element('circle', { r: 5 });
    kreuz.append(senkrecht, punkt);
    svg.append(kreuz);
    const tipp = document.createElement('div');
    tipp.className = 'kurschart__tipp';
    tipp.hidden = true;
    ort.append(svg, tipp);

    const zeigen = i => {
      const px = x(zeiten[i]);
      const py = y(kurse[i]);
      senkrecht.setAttribute('x1', px); senkrecht.setAttribute('x2', px);
      punkt.setAttribute('cx', px); punkt.setAttribute('cy', py);
      kreuz.setAttribute('visibility', 'visible');
      const wann = zeitraum === '1T' ? `${zeitFormat['1T'].format(zeiten[i])} Uhr` : zeitraum === '1W' ? `${zeitFormat.voll.format(zeiten[i])} Uhr` : zeitFormat.datum.format(zeiten[i]);
      tipp.textContent = '';
      const zeile1 = document.createElement('span');
      zeile1.textContent = wann;
      const zeile2 = document.createElement('strong');
      zeile2.textContent = euro(kurse[i]);
      tipp.append(zeile1, zeile2);
      tipp.hidden = false;
      const links = Math.min(Math.max(px - tipp.offsetWidth / 2, 0), breite - tipp.offsetWidth);
      tipp.style.left = `${links}px`;
      tipp.style.top = `${Math.max(py - tipp.offsetHeight - 14, 0)}px`;
    };
    const naechster = px => {
      const t = t0 + ((px - RAND.links) / innen.b) * (t1 - t0);
      let best = 0;
      for (let i = 1; i < zeiten.length; i++) if (Math.abs(zeiten[i] - t) < Math.abs(zeiten[best] - t)) best = i;
      return best;
    };
    let aktuell = zeiten.length - 1;
    svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); aktuell = naechster(e.clientX - r.left); zeigen(aktuell); });
    svg.addEventListener('pointerleave', () => { kreuz.setAttribute('visibility', 'hidden'); tipp.hidden = true; });
    svg.addEventListener('focus', () => zeigen(aktuell));
    svg.addEventListener('blur', () => { kreuz.setAttribute('visibility', 'hidden'); tipp.hidden = true; });
    svg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      aktuell = Math.min(Math.max(aktuell + (e.key === 'ArrowRight' ? 1 : -1), 0), zeiten.length - 1);
      zeigen(aktuell);
    });
  }

  window.Kurschart = { zeichnen };
})();
