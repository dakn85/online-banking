/* PK-192 Wertpapierdetail: Kopf mit Kurs und Veränderung heute als kräftige Karte, Kennzahlen, Kursverlauf je Zeitraum,
   eigener Bestand und die Knöpfe „Kaufen“ und „Verkaufen“ (UC-031); die Kurse laufen im Takt von 5 Sekunden mit (UC-030).
   Maske: docs/ui/wertpapier.html (Inhalt und Namen; Anordnung nach .claude/skills/oberflaeche/SKILL.md). */
(function () {
  const { html, symbol } = Aventa;
  const TAKT_MS = 5000;
  const ZEITRAEUME = [['1T', '1 Tag'], ['1W', '1 Woche'], ['1M', '1 Monat'], ['1J', '1 Jahr']];
  const mitVorzeichen = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', signDisplay: 'exceptZero' });
  const prozentFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const stueckFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
  const euroPlus = wert => mitVorzeichen.format(wert);
  const prozent = wert => `${prozentFormat.format(wert)} %`;
  const richtung = wert => (wert > 0 ? 'plus' : wert < 0 ? 'minus' : '');
  const uhrzeit = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const kennzahl = (titel, wert) => `<div><dt>${titel}</dt><dd class="zahl" data-feld="${titel}">${Aventa.euro(wert)}</dd></div>`;

  function bestand(d) {
    const b = d.bestand;
    if (!b) return `<div class="flaeche leer detail__ohne"><p data-meldung>Sie haben dieses Wertpapier nicht im Depot.</p></div>`;
    return `<dl class="flaeche detail__bestand">
      <div><dt>Stück</dt><dd class="zahl" data-feld="Stück">${stueckFormat.format(b.stueck)}</dd></div>
      <div><dt>Einstandskurs</dt><dd class="zahl" data-feld="Einstandskurs">${Aventa.euro(b.einstandskurs)}</dd></div>
      <div><dt>Kurswert</dt><dd class="zahl" data-feld="Kurswert">${Aventa.euro(b.kurswert)}</dd></div>
      <div><dt>Gewinn/Verlust</dt><dd><span class="zahl ${richtung(b.gewinnVerlustEuro)}" data-feld="Gewinn/Verlust in Euro">${euroPlus(b.gewinnVerlustEuro)}</span>
        <span class="tendenz ${richtung(b.gewinnVerlustProzent)}" data-feld="Gewinn/Verlust in Prozent">${prozent(b.gewinnVerlustProzent)}</span></dd></div>
    </dl>`;
  }

  function darstellen(flaeche, d, zeitraum) {
    const w = d.wertpapier;
    const orderLink = r => `/wertpapierorder?isin=${encodeURIComponent(w.isin)}&richtung=${r}`;
    flaeche.innerHTML = `<a class="zurueck" href="/wertpapiere">${symbol('zurueck', 16)}Wertpapiersuche</a>
      <div class="seite detail">
        <section class="depotkarte detailkarte" aria-label="Kurs">
          ${Marke.guilloche(900, 300).replace('class="guilloche"', 'class="guilloche depotkarte__muster"')}
          <div class="depotkarte__kopf">
            <div class="detailkarte__papier">
              <span class="zeile__symbol position__symbol position__symbol--${w.art === 'ETF' ? 'etf' : 'aktie'}" aria-hidden="true">${html(Aventa.kuerzel(w.name))}</span>
              <div>
                <h1 class="detailkarte__name" data-feld="Wertpapier">${html(w.name)}</h1>
                <p class="detailkarte__kennung"><span class="etikett etikett--hell" data-feld="Art">${html(w.art)}</span>
                  <span><abbr title="Wertpapierkennnummer">WKN</abbr> <span class="nummer" data-feld="WKN">${html(w.wkn)}</span></span>
                  <span>ISIN <span class="nummer" data-feld="ISIN">${html(w.isin)}</span></span></p>
              </div>
            </div>
            <p class="live" aria-live="off"><span class="live__punkt" aria-hidden="true"></span>Kurse live · Stand <span data-stand>${uhrzeit()}</span> Uhr</p>
          </div>
          <div class="detailkarte__unten">
            <div>
              <p class="depotkarte__titel">Aktueller Kurs</p>
              <p class="depotkarte__summe zahl kurs" data-feld="Aktueller Kurs" data-wert="${w.kurs}">${Aventa.euro(w.kurs)}</p>
              <p class="detailkarte__heute"><span class="zahl" data-feld="Veränderung heute in Euro">${euroPlus(d.veraenderungHeuteEuro)}</span>
                <span class="tendenz tendenz--hell ${richtung(d.veraenderungHeuteProzent)}" data-feld="Veränderung heute in Prozent">${prozent(d.veraenderungHeuteProzent)}</span>
                <span class="detailkarte__zusatz">heute</span></p>
            </div>
            <div class="detailkarte__aktionen">
              <a class="knopf knopf--messing" href="${orderLink('kauf')}" data-aktion="Kaufen">Kaufen</a>
              ${d.bestand ? `<a class="knopf knopf--hell" href="${orderLink('verkauf')}" data-aktion="Verkaufen">Verkaufen</a>`
                : `<button type="button" class="knopf knopf--hell" disabled title="Sie haben dieses Wertpapier nicht im Depot." data-aktion="Verkaufen">Verkaufen</button>`}
            </div>
          </div>
        </section>
        <dl class="kennzahlen detail__kennzahlen flaeche">
          ${kennzahl('Geldkurs', d.geldkurs)}${kennzahl('Briefkurs', d.briefkurs)}${kennzahl('Tageshoch', d.tageshoch)}${kennzahl('Tagestief', d.tagestief)}${kennzahl('Vortagesschluss', d.vortagesschluss)}
        </dl>
        <section class="abschnitt" aria-labelledby="verlauf-titel">
          <div class="abschnitt__kopf"><h2 id="verlauf-titel">Kursverlauf</h2>
            <div class="segmente segmente--klein" role="radiogroup" aria-label="Zeitraum">
              ${ZEITRAEUME.map(([z, t]) => `<label title="${t}"><input type="radio" name="zeitraum" value="${z}"${z === zeitraum ? ' checked' : ''}>${z}</label>`).join('')}
            </div></div>
          <div class="flaeche kurschart" data-kurschart></div>
        </section>
        <section class="abschnitt" aria-labelledby="bestand-titel">
          <div class="abschnitt__kopf"><h2 id="bestand-titel">Ihr Bestand</h2></div>
          <div data-bestand>${bestand(d)}</div>
        </section>
      </div>`;
  }

  function setzen(ort, text, klasse) {
    if (!ort || ort.textContent === text) return;
    ort.textContent = text;
    if (klasse !== undefined) ort.className = ort.className.replace(/\b(plus|minus)\b/g, '').trim() + (klasse ? ` ${klasse}` : '');
  }

  function aktualisieren(flaeche, d) {
    const feld = name => flaeche.querySelector(`[data-feld="${name}"]`);
    const kurs = feld('Aktueller Kurs');
    const vorher = Number(kurs.dataset.wert);
    if (vorher !== d.wertpapier.kurs) {
      kurs.dataset.wert = String(d.wertpapier.kurs);
      kurs.textContent = Aventa.euro(d.wertpapier.kurs);
      kurs.classList.remove('kurs--hoch', 'kurs--runter');
      void kurs.offsetWidth;
      kurs.classList.add(d.wertpapier.kurs > vorher ? 'kurs--hoch' : 'kurs--runter');
    }
    setzen(feld('Veränderung heute in Euro'), euroPlus(d.veraenderungHeuteEuro));
    setzen(feld('Veränderung heute in Prozent'), prozent(d.veraenderungHeuteProzent), richtung(d.veraenderungHeuteProzent));
    for (const name of ['Geldkurs', 'Briefkurs', 'Tageshoch', 'Tagestief', 'Vortagesschluss']) {
      setzen(feld(name), Aventa.euro(d[{ Geldkurs: 'geldkurs', Briefkurs: 'briefkurs', Tageshoch: 'tageshoch', Tagestief: 'tagestief', Vortagesschluss: 'vortagesschluss' }[name]]));
    }
    flaeche.querySelector('[data-bestand]').innerHTML = bestand(d);
    flaeche.querySelector('[data-stand]').textContent = uhrzeit();
  }

  Aventa.seite('/wertpapier', {
    titel: 'Wertpapier',
    async zeigen(flaeche, _kunde, parameter) {
      const isin = ((parameter && parameter.get('isin')) || '').trim().toUpperCase();
      const pfad = `/api/wertpapiere/${encodeURIComponent(isin)}`;
      let d;
      try {
        d = await Aventa.api(pfad);
      } catch (fehler) {
        if (fehler.status !== 404) throw fehler;
        flaeche.innerHTML = `<a class="zurueck" href="/wertpapiere">${symbol('zurueck', 16)}Wertpapiersuche</a>
          <div class="seite"><div class="flaeche leer"><p data-meldung>${html((fehler.daten && fehler.daten.fehler) || 'Das Wertpapier wurde nicht gefunden.')}</p>
          <a class="knopf knopf--haupt" href="/wertpapiere">Wertpapiere suchen</a></div></div>`;
        return;
      }
      document.title = `${d.wertpapier.name} · Aventa Bank`;
      let zeitraum = '1T';
      darstellen(flaeche, d, zeitraum);
      const chartOrt = flaeche.querySelector('[data-kurschart]');
      let verlauf = [];
      const zeichnen = () => Kurschart.zeichnen(chartOrt, verlauf, {
        zeitraum, vortagesschluss: d.vortagesschluss, beschriftung: `Kursverlauf ${ZEITRAEUME.find(z => z[0] === zeitraum)[1]}`,
      });
      const verlaufLaden = async () => {
        const gewuenscht = zeitraum;
        const punkte = await Aventa.api(`${pfad}/kursverlauf?zeitraum=${gewuenscht}`);
        if (gewuenscht !== zeitraum) return;
        verlauf = punkte;
        zeichnen();
      };
      await verlaufLaden().catch(() => {}); // UC-030 A4: leere Fläche, der nächste Takt fragt erneut ab
      flaeche.querySelector('.segmente').addEventListener('change', e => { zeitraum = e.target.value; verlaufLaden().catch(() => {}); });
      let breite = chartOrt.clientWidth;
      window.addEventListener('resize', () => { if (Math.abs(chartOrt.clientWidth - breite) > 8) { breite = chartOrt.clientWidth; zeichnen(); } });

      const takt = async () => {
        if (document.hidden) return;
        try {
          d = await Aventa.api(pfad);
          aktualisieren(flaeche, d);
          await verlaufLaden();
        } catch (fehler) {
          if (fehler.message === 'abgemeldet') clearInterval(uhr);
        }
      };
      const uhr = setInterval(takt, TAKT_MS);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) takt(); });
    },
  });
})();
