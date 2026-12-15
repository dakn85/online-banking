/* UC-027 Wertpapierdepot ansehen: Depotwert als kräftige Karte, darunter die Positionen; die Kurse laufen im Takt von 5 Sekunden mit.
   Maske: docs/ui/depot.html (Inhalt und Namen; Anordnung nach .claude/skills/oberflaeche/SKILL.md). */
(function () {
  const { html } = Aventa;
  const TAKT_MS = 5000;
  const mitVorzeichen = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', signDisplay: 'exceptZero' });
  const prozentFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const stueckFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
  const euroPlus = wert => mitVorzeichen.format(wert);
  const prozent = wert => `${prozentFormat.format(wert)} %`;
  const richtung = wert => (wert > 0 ? 'plus' : wert < 0 ? 'minus' : '');
  const uhrzeit = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  /** Die Felder je Position, wie die Maske sie nennt; data-feld trägt genau den angezeigten Text. */
  const FELDER = 'Wertpapier|Art|WKN|ISIN|Stück|Einstandskurs|Aktueller Kurs|Kurswert|Veränderung heute|Gewinn/Verlust in Euro|Gewinn/Verlust in Prozent';

  /** Das Wertpapierdetail einer Position, wie es die Wertpapiersuche öffnet (UC-030). */
  const detail = isin => `/wertpapier?isin=${encodeURIComponent(isin)}`;

  function positionszeile(p) {
    const w = p.wertpapier;
    return `<li data-zeile data-isin="${html(w.isin)}"><div class="position" data-ziel="${detail(w.isin)}">
      <span class="zeile__symbol position__symbol position__symbol--${w.art === 'ETF' ? 'etf' : 'aktie'}" aria-hidden="true">${html(Aventa.kuerzel(w.name))}</span>
      <div class="position__papier">
        <span class="zeile__titel" data-feld="Wertpapier">${html(w.name)}</span>
        <span class="position__kennung"><span class="etikett position__art" data-feld="Art">${html(w.art)}</span>
          <span><abbr title="Wertpapierkennnummer">WKN</abbr> <span class="nummer" data-feld="WKN">${html(w.wkn)}</span></span>
          <span>ISIN <span class="nummer" data-feld="ISIN">${html(w.isin)}</span></span></span>
      </div>
      <div class="position__wert position__wert--stueck"><small>Stück</small><span class="zahl" data-feld="Stück">${stueckFormat.format(p.stueck)}</span></div>
      <div class="position__wert"><small>Einstandskurs</small><span class="zahl" data-feld="Einstandskurs">${Aventa.euro(p.einstandskurs)}</span></div>
      <div class="position__wert position__wert--kurs"><small>Aktueller Kurs</small><span class="zahl kurs" data-feld="Aktueller Kurs" data-wert="${w.kurs}">${Aventa.euro(w.kurs)}</span></div>
      <div class="position__wert position__wert--haupt"><small>Kurswert</small><span class="zahl" data-feld="Kurswert">${Aventa.euro(p.kurswert)}</span></div>
      <div class="position__wert"><small>Veränderung heute</small><span class="tendenz ${richtung(p.veraenderungHeuteProzent)}" data-feld="Veränderung heute">${prozent(p.veraenderungHeuteProzent)}</span></div>
      <div class="position__wert position__wert--gv"><small>Gewinn/Verlust</small>
        <span class="zahl ${richtung(p.gewinnVerlustEuro)}" data-feld="Gewinn/Verlust in Euro">${euroPlus(p.gewinnVerlustEuro)}</span>
        <span class="zahl position__klein ${richtung(p.gewinnVerlustProzent)}" data-feld="Gewinn/Verlust in Prozent">${prozent(p.gewinnVerlustProzent)}</span></div>
      <a class="knopf knopf--klein knopf--still position__oeffnen" href="${detail(w.isin)}" aria-label="${html(w.name)} öffnen">Öffnen${Aventa.symbol('weiter', 16)}</a>
    </div></li>`;
  }

  /** Kennzahl in der Depotkarte: Euro groß, Prozent als Tendenz daneben. */
  const kennzahl = (titel, euro, prozentWert, feldEuro, feldProzent) => `<div class="depotkarte__kennzahl">
      <dt>${titel}</dt>
      <dd><span class="zahl" data-feld="${feldEuro}">${euroPlus(euro)}</span>
        <span class="tendenz tendenz--hell ${richtung(prozentWert)}" data-feld="${feldProzent}">${prozent(prozentWert)}</span></dd>
    </div>`;

  function karte(depot) {
    return `<section class="depotkarte" aria-label="Depotwert">
      ${Marke.guilloche(900, 300).replace('class="guilloche"', 'class="guilloche depotkarte__muster"')}
      <div class="depotkarte__kopf">
        <div>
          <p class="depotkarte__titel">Depotwert</p>
          <p class="depotkarte__summe zahl" data-feld="Depotwert">${Aventa.euro(depot.depotwert)}</p>
        </div>
        <p class="live" aria-live="off"><span class="live__punkt" aria-hidden="true"></span>Kurse live · Stand <span data-stand>${uhrzeit()}</span> Uhr</p>
      </div>
      <dl class="depotkarte__kennzahlen">
        ${kennzahl('Veränderung heute', depot.veraenderungHeuteEuro, depot.veraenderungHeuteProzent, 'Veränderung heute in Euro', 'Veränderung heute in Prozent')}
        ${kennzahl('Gewinn/Verlust gesamt', depot.gewinnVerlustGesamtEuro, depot.gewinnVerlustGesamtProzent, 'Gewinn/Verlust gesamt in Euro', 'Gewinn/Verlust gesamt in Prozent')}
      </dl>
    </section>`;
  }

  function positionen(depot) {
    if (!depot.positionen.length) {
      // UC-027 A2: leeres Depot mit dem Weg zur Wertpapiersuche.
      return `<div class="flaeche leer depot__leer">
        ${Aventa.symbol('depot')}
        <p><strong>Ihr Depot ist leer.</strong></p>
        <a class="knopf knopf--haupt" href="/wertpapiere">Wertpapiere suchen</a>
      </div>`;
    }
    return `<div class="flaeche depot__liste">
      <div class="position position--kopf" aria-hidden="true">
        <span></span><span>Wertpapier</span><span>Stück</span><span>Einstandskurs</span><span>Aktueller Kurs</span><span>Kurswert</span><span>Heute</span><span>Gewinn/Verlust</span><span></span>
      </div>
      <ul class="liste" aria-label="Positionen des Wertpapierdepots" data-felder="${FELDER}">${depot.positionen.map(positionszeile).join('')}</ul>
    </div>`;
  }

  /** Setzt einen Wert nur, wenn er sich ändert; ein neuer Kurs blinkt kurz in seiner Richtung. */
  function setzen(ort, text, klasse) {
    if (!ort || ort.textContent === text) return;
    ort.textContent = text;
    if (klasse !== undefined) ort.className = ort.className.replace(/\b(plus|minus)\b/g, '').trim() + (klasse ? ` ${klasse}` : '');
  }

  /** Neuer Stand in die vorhandene Seite, ohne sie neu zu bauen (kein Flackern, Fokus und Scroll bleiben). */
  function aktualisieren(flaeche, depot) {
    const feld = (wurzel, name) => wurzel.querySelector(`[data-feld="${name}"]`);
    const kopf = flaeche.querySelector('.depotkarte');
    setzen(feld(kopf, 'Depotwert'), Aventa.euro(depot.depotwert));
    setzen(feld(kopf, 'Veränderung heute in Euro'), euroPlus(depot.veraenderungHeuteEuro));
    setzen(feld(kopf, 'Veränderung heute in Prozent'), prozent(depot.veraenderungHeuteProzent), richtung(depot.veraenderungHeuteProzent));
    setzen(feld(kopf, 'Gewinn/Verlust gesamt in Euro'), euroPlus(depot.gewinnVerlustGesamtEuro));
    setzen(feld(kopf, 'Gewinn/Verlust gesamt in Prozent'), prozent(depot.gewinnVerlustGesamtProzent), richtung(depot.gewinnVerlustGesamtProzent));
    kopf.querySelector('[data-stand]').textContent = uhrzeit();
    for (const p of depot.positionen) {
      const zeile = flaeche.querySelector(`[data-zeile][data-isin="${p.wertpapier.isin}"]`);
      if (!zeile) continue;
      const kurs = feld(zeile, 'Aktueller Kurs');
      const vorher = Number(kurs.dataset.wert);
      if (vorher !== p.wertpapier.kurs) {
        kurs.dataset.wert = String(p.wertpapier.kurs);
        kurs.textContent = Aventa.euro(p.wertpapier.kurs);
        kurs.classList.remove('kurs--hoch', 'kurs--runter');
        void kurs.offsetWidth; // Blinken neu starten
        kurs.classList.add(p.wertpapier.kurs > vorher ? 'kurs--hoch' : 'kurs--runter');
      }
      setzen(feld(zeile, 'Kurswert'), Aventa.euro(p.kurswert));
      setzen(feld(zeile, 'Veränderung heute'), prozent(p.veraenderungHeuteProzent), richtung(p.veraenderungHeuteProzent));
      setzen(feld(zeile, 'Gewinn/Verlust in Euro'), euroPlus(p.gewinnVerlustEuro), richtung(p.gewinnVerlustEuro));
      setzen(feld(zeile, 'Gewinn/Verlust in Prozent'), prozent(p.gewinnVerlustProzent), richtung(p.gewinnVerlustProzent));
    }
  }

  function darstellen(flaeche, depot) {
    flaeche.innerHTML = `<div class="seite depot">
      ${karte(depot)}
      <section class="abschnitt" aria-labelledby="positionen-titel">
        <div class="abschnitt__kopf"><h2 id="positionen-titel">Ihre Positionen</h2>
          ${depot.positionen.length ? `<span class="zusatz">${depot.positionen.length} ${depot.positionen.length === 1 ? 'Wertpapier' : 'Wertpapiere'}</span>` : ''}</div>
        ${positionen(depot)}
      </section>
    </div>`;
  }

  Aventa.seite('/depot', {
    titel: 'Depot',
    async zeigen(flaeche) {
      let depot = await Aventa.api('/api/depot');
      darstellen(flaeche, depot);
      // UC-027 A3: die ganze Zeile einer Position öffnet ihr Wertpapierdetail wie „Öffnen“, so wie ein Treffer der Suche.
      flaeche.addEventListener('click', e => {
        const zeile = e.target.closest('.position[data-ziel]');
        if (zeile && !e.target.closest('a')) location.href = zeile.dataset.ziel;
      });
      // UC-027 Schritt 7: solange die Seite offen ist, im Takt neu abrufen. Eine verpasste Antwort lässt den letzten Stand stehen;
      // ohne Sitzung (401) leitet Aventa.api zur Anmeldung (A1). Im Hintergrund wartet der Abruf, bis die Seite wieder sichtbar ist.
      const takt = async () => {
        if (document.hidden) return;
        try {
          const neu = await Aventa.api('/api/depot');
          // Ändern sich die Positionen selbst (andere Anzahl), wird die Seite neu gebaut.
          if (neu.positionen.length !== depot.positionen.length) darstellen(flaeche, neu); else aktualisieren(flaeche, neu);
          depot = neu;
        } catch (fehler) {
          if (fehler.message === 'abgemeldet') clearInterval(uhr);
        }
      };
      const uhr = setInterval(takt, TAKT_MS);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) takt(); });
    },
  });
})();
