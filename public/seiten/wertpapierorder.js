/* UC-031 Wertpapierorder erfassen und bestätigen: Order angeben, Zusammenfassung mit Kosten bestätigen, Ergebnis sehen.
   Maske: docs/ui/wertpapierorder.html (Inhalt und Namen; Anordnung nach .claude/skills/oberflaeche/SKILL.md).
   Die Seite prüft vorab und schätzt die Kosten (ADR-004), maßgeblich ist der Dienst. */
(function () {
  const { html, symbol } = Aventa;
  const TAKT_MS = 5000;
  const PRUEFEN = '/api/wertpapierorders/vorschau';
  const ANLEGEN = '/api/wertpapierorders';
  const STUECK_MAX = 10000;
  const GUELTIG_TAGE_MAX = 90;
  // Meldungen des Dienstes (src/order.ts); die Seite zeigt dieselben vorab.
  const STUECK_FEHLER = 'Bitte geben Sie eine ganze Stückzahl von 1 bis 10.000 ein.';
  const LIMIT_FEHLER = 'Bitte geben Sie ein Limit größer 0 mit höchstens zwei Nachkommastellen ein.';
  const GUELTIGKEIT_FEHLER = 'Die Gültigkeit muss zwischen heute und 90 Tagen ab heute liegen.';
  const ABGELEHNT = 'Die Order konnte nicht angelegt werden. Bitte versuchen Sie es erneut.';
  // Kosten wie im Dienst: 0,25 % des Kurswerts, mindestens 4,90 €, höchstens 29,90 €, dazu das Handelsplatzentgelt.
  const ENTGELT = { 'Börse': 1.5, Direkthandel: 0 };
  const runden = wert => Math.round(wert * 100) / 100;
  const provisionVon = kurswert => runden(Math.min(29.9, Math.max(4.9, kurswert * 0.0025)));

  const heute = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const plusTage = (tag, n) => { const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const datum = tag => tag.split('-').reverse().join('.');
  const gruppiert = wert => String(wert).replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
  const kennung = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  /** „1.234,5“ → 1234.5; null, wenn es keine Zahl mit höchstens zwei Nachkommastellen ist. */
  function alsBetrag(text) {
    const t = String(text).replace(/[\s €]/g, '');
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(t)) return null;
    return Number(t.replace(/\./g, '').replace(',', '.'));
  }
  const betragText = wert => (wert === null || wert === undefined ? '' : String(wert.toFixed(2)).replace('.', ','));

  const segmente = (name, werte, gewaehlt, gesperrt = []) => `<div class="segmente" role="radiogroup" aria-label="${html(name)}">${werte.map(([wert, text]) =>
    `<label><input type="radio" name="${name}" value="${html(wert)}"${wert === gewaehlt ? ' checked' : ''}${gesperrt.includes(wert) ? ' disabled' : ''}>${html(text)}</label>`).join('')}</div>`;

  Aventa.seite('/wertpapierorder', {
    titel: 'Wertpapierorder',
    async zeigen(flaeche, _kunde, parameter) {
      const isin = String((parameter && parameter.get('isin')) || '').toUpperCase();
      let detail;
      try {
        detail = await Aventa.api(`/api/wertpapiere/${encodeURIComponent(isin)}`);
      } catch (fehler) {
        if (fehler.status !== 404) throw fehler;
        flaeche.innerHTML = `<a class="zurueck" href="/wertpapiere">${symbol('zurueck', 16)}Wertpapiersuche</a>
          <div class="flaeche leer"><p data-meldung>${html(fehler.message)}</p><a class="knopf knopf--haupt" href="/wertpapiere">Wertpapiere suchen</a></div>`;
        return;
      }
      const { konten } = await Aventa.api('/api/konten');
      const giro = konten.find(k => k.art === 'Girokonto');
      const papier = detail.wertpapier;
      const zumPapier = `/wertpapier?isin=${encodeURIComponent(papier.isin)}`;
      const richtungVorgabe = (parameter && parameter.get('richtung')) === 'verkauf' && detail.bestand ? 'Verkauf' : 'Kauf';
      let eingabe = { richtung: richtungVorgabe, stueck: '', orderart: 'Market', limit: '', gueltigkeit: 'heute', gueltigBis: '', handelsplatz: 'Börse' };
      let uhr;

      const schritte = aktiv => `<ol class="schritte" aria-label="Schritte">${['Order', 'Bestätigen'].map((s, i) =>
        `<li${i === aktiv ? ' aria-current="step"' : ''}${i < aktiv ? ' class="erledigt"' : ''}><span>${i + 1}</span>${s}</li>`).join('')}</ol>`;

      /** Seitenkarte: das Wertpapier mit Geld- und Briefkurs im Takt, der Bestand und das Verrechnungskonto. */
      const seitenkarte = () => `<aside class="seitenkarte orderkarte" aria-label="Wertpapier und Verrechnungskonto">
          <div class="orderkarte__papier"><span class="zeile__symbol position__symbol position__symbol--${papier.art === 'ETF' ? 'etf' : 'aktie'}" aria-hidden="true">${html(Aventa.kuerzel(papier.name))}</span>
            <div><p class="seitenkarte__name">${html(papier.name)}</p><p class="leise">${html(papier.art)} · WKN ${html(papier.wkn)}</p></div></div>
          <div class="orderkarte__kurse">
            <div><p class="orderkarte__titel">Geldkurs</p><p class="zahl kurs" data-feld="Geldkurs">${Aventa.euro(detail.geldkurs)}</p><p class="leise">Verkauf</p></div>
            <div><p class="orderkarte__titel">Briefkurs</p><p class="zahl kurs" data-feld="Briefkurs">${Aventa.euro(detail.briefkurs)}</p><p class="leise">Kauf</p></div>
          </div>
          <p class="live"><span class="live__punkt" aria-hidden="true"></span>Kurse live · <span data-stand>Stand ${new Date().toLocaleTimeString('de-DE')}</span></p>
          <dl class="werte">
            <div><dt>Im Depot</dt><dd data-feld="Bestand">${detail.bestand ? `${detail.bestand.stueck.toLocaleString('de-DE')} Stück` : 'keine Stücke'}</dd></div>
            <div><dt>Verrechnungskonto</dt><dd>${html(giro.kontoname)}<br><span class="iban leise">${gruppiert(giro.iban)}</span></dd></div>
            <div><dt>Verfügbarer Betrag</dt><dd>${Aventa.euro(giro.verfuegbarerBetrag)}</dd></div>
          </dl>
        </aside>`;

      /** Geld- und Briefkurs im Takt nachziehen, solange die Seite offen ist. */
      function kurseNachziehen(beiNeu) {
        clearInterval(uhr);
        uhr = setInterval(async () => {
          if (document.hidden || !document.body.contains(flaeche.querySelector('.orderkarte'))) return;
          try {
            detail = await Aventa.api(`/api/wertpapiere/${encodeURIComponent(papier.isin)}`, { nebenbei: true });
          } catch { return; }
          const setzen = (feld, wert) => { const ort = flaeche.querySelector(`[data-feld="${feld}"]`); if (ort) ort.textContent = Aventa.euro(wert); };
          setzen('Geldkurs', detail.geldkurs);
          setzen('Briefkurs', detail.briefkurs);
          const stand = flaeche.querySelector('[data-stand]');
          if (stand) stand.textContent = `Stand ${new Date().toLocaleTimeString('de-DE')}`;
          if (beiNeu) beiNeu();
        }, TAKT_MS);
      }

      function auftrag(meldung = '', fehlerfeld = '') {
        const limitOrder = eingabe.orderart === 'Limit';
        const datumGewaehlt = eingabe.gueltigkeit === 'datum';
        const fehler = name => (fehlerfeld === name ? ' aria-invalid="true"' : '');
        flaeche.innerHTML = `<a class="zurueck" href="${zumPapier}">${symbol('zurueck', 16)}${html(papier.name)}</a>
          <div class="formseite orderseite"><div class="seite">${schritte(0)}
          <form class="formkarte" novalidate aria-label="Wertpapierorder">
            <div class="formkarte__kopf"><div><h2>Order erfassen</h2><p>${html(papier.name)} · ISIN ${html(papier.isin)}</p></div></div>
            <p class="meldung meldung--fehler" role="alert"${meldung ? '' : ' hidden'}>${html(meldung)}</p>
            <div class="feld"><span class="feld__titel" id="richtung-titel">Richtung</span>
              ${segmente('richtung', [['Kauf', 'Kauf'], ['Verkauf', 'Verkauf']], eingabe.richtung, detail.bestand ? [] : ['Verkauf'])}
              ${detail.bestand ? '' : '<p class="hinweis">Verkaufen geht nur mit Stücken im Depot.</p>'}</div>
            <div class="raster-2">
              <div class="feld${fehlerfeld === 'stueck' ? ' feld--fehler' : ''}"><label for="stueck">Stück</label>
                <input id="stueck" name="stueck" inputmode="numeric" autocomplete="off" placeholder="10" value="${html(eingabe.stueck)}"${fehler('stueck')}>
                <p class="hinweis" data-hinweis="stueck"></p></div>
              <div class="feld"><span class="feld__titel">Handelsplatz</span>
                ${segmente('handelsplatz', [['Börse', 'Börse'], ['Direkthandel', 'Direkthandel']], eingabe.handelsplatz)}
                <p class="hinweis">Börse 1,50 € Entgelt, Direkthandel ohne Entgelt</p></div>
            </div>
            <div class="feld"><span class="feld__titel">Orderart</span>
              ${segmente('orderart', [['Market', 'Market'], ['Limit', 'Limit']], eingabe.orderart)}
              <p class="hinweis" data-hinweis="orderart"></p></div>
            <div class="raster-2 orderseite__limit"${limitOrder ? '' : ' hidden'}>
              <div class="feld feld--betrag${fehlerfeld === 'limit' ? ' feld--fehler' : ''}"><label for="limit">Limit in Euro</label>
                <input id="limit" name="limit" inputmode="decimal" autocomplete="off" placeholder="${betragText(eingabe.richtung === 'Kauf' ? detail.briefkurs : detail.geldkurs)}" value="${html(eingabe.limit)}"${fehler('limit')}></div>
              <div class="feld${fehlerfeld === 'gueltigBis' ? ' feld--fehler' : ''}"><span class="feld__titel">Gültigkeit</span>
                ${segmente('gueltigkeit', [['heute', 'Heute'], ['datum', 'Bis Datum']], eingabe.gueltigkeit)}
                <input id="gueltigBis" name="gueltigBis" type="date" aria-label="Gültig bis" min="${heute()}" max="${plusTage(heute(), GUELTIG_TAGE_MAX)}" value="${html(eingabe.gueltigBis)}"${datumGewaehlt ? '' : ' hidden'}${fehler('gueltigBis')}></div>
            </div>
            <div class="schaetzung" aria-live="polite" data-schaetzung></div>
            <div class="formkarte__aktionen"><a class="knopf knopf--still" href="${zumPapier}">Abbrechen</a><button class="knopf knopf--haupt" type="submit">Weiter</button></div>
          </form></div>${seitenkarte()}</div>`;
        const form = flaeche.querySelector('form');
        const wert = name => (form.querySelector(`[name="${name}"]:checked`) || form[name] || {}).value;

        /** Hinweise und Schätzung nach jeder Eingabe und jedem Kurstakt: so sieht die Kundin die Kosten schon vor „Weiter“. */
        function auffrischen() {
          const richtung = wert('richtung');
          const orderart = wert('orderart');
          form.querySelector('.orderseite__limit').hidden = orderart !== 'Limit';
          form.gueltigBis.hidden = wert('gueltigkeit') !== 'datum';
          const frei = detail.bestand ? detail.bestand.stueck : 0;
          form.querySelector('[data-hinweis="stueck"]').textContent = richtung === 'Verkauf' ? `Ganze Zahl, höchstens ${frei.toLocaleString('de-DE')} im Depot` : 'Ganze Zahl von 1 bis 10.000';
          form.querySelector('[data-hinweis="orderart"]').textContent = orderart === 'Market'
            ? `Sofort zum ${richtung === 'Kauf' ? 'Briefkurs' : 'Geldkurs'} des aktuellen Takts`
            : `Ausführung, sobald der ${richtung === 'Kauf' ? 'Briefkurs das Limit erreicht oder unterschreitet' : 'Geldkurs das Limit erreicht oder überschreitet'}`;
          const stueck = Number(form.stueck.value.trim());
          const limit = alsBetrag(form.limit.value);
          const kurs = orderart === 'Limit' ? limit : richtung === 'Kauf' ? detail.briefkurs : detail.geldkurs;
          const ort = form.querySelector('[data-schaetzung]');
          if (!Number.isInteger(stueck) || stueck < 1 || stueck > STUECK_MAX || !kurs) { ort.innerHTML = '<p class="leise">Mit Stückzahl und Kurs sehen Sie hier Kurswert, Kosten und Gesamtbetrag.</p>'; return; }
          const kurswert = runden(stueck * kurs);
          const kosten = runden(provisionVon(kurswert) + ENTGELT[wert('handelsplatz')]);
          const gesamt = runden(richtung === 'Kauf' ? kurswert + kosten : kurswert - kosten);
          ort.innerHTML = `<p class="schaetzung__titel">Voraussichtlich${orderart === 'Market' ? ' zum aktuellen Kurs' : ' zum Limit'}</p>
            <dl><div><dt>Kurswert</dt><dd class="zahl">${Aventa.euro(kurswert)}</dd></div>
              <div><dt>Kosten</dt><dd class="zahl">${Aventa.euro(kosten)}</dd></div>
              <div class="schaetzung__summe"><dt>${richtung === 'Kauf' ? 'Belastung' : 'Gutschrift'}</dt><dd class="zahl">${Aventa.euro(gesamt)}</dd></div></dl>`;
        }
        form.addEventListener('input', auffrischen);
        form.addEventListener('change', auffrischen);
        auffrischen();
        kurseNachziehen(auffrischen);

        form.addEventListener('submit', async e => {
          e.preventDefault();
          eingabe = {
            richtung: wert('richtung'), stueck: form.stueck.value.trim(), orderart: wert('orderart'), limit: form.limit.value.trim(),
            gueltigkeit: wert('gueltigkeit'), gueltigBis: form.gueltigBis.value, handelsplatz: wert('handelsplatz'),
          };
          const stueck = Number(eingabe.stueck);
          if (!/^\d+$/.test(eingabe.stueck) || stueck < 1 || stueck > STUECK_MAX) return auftrag(STUECK_FEHLER, 'stueck');
          const daten = { isin: papier.isin, richtung: eingabe.richtung, stueck, orderart: eingabe.orderart, handelsplatz: eingabe.handelsplatz };
          if (eingabe.orderart === 'Limit') {
            const limit = alsBetrag(eingabe.limit);
            if (limit === null || !(limit > 0)) return auftrag(LIMIT_FEHLER, 'limit');
            const bis = eingabe.gueltigkeit === 'datum' ? eingabe.gueltigBis : heute();
            if (!bis || bis < heute() || bis > plusTage(heute(), GUELTIG_TAGE_MAX)) return auftrag(GUELTIGKEIT_FEHLER, 'gueltigBis');
            Object.assign(daten, { limit, gueltigBis: bis });
          }
          try {
            const vorschau = await Aventa.api(PRUEFEN, { method: 'POST', body: JSON.stringify(daten) });
            bestaetigen(daten, vorschau);
          } catch (fehler) {
            if (fehler.status === 400 || fehler.status === 422) return auftrag(fehler.message, (fehler.daten && fehler.daten.feld) || '');
            auftrag(ABGELEHNT);
          }
        });
        if (meldung) (flaeche.querySelector('[aria-invalid="true"]') || flaeche.querySelector('[role="alert"]')).focus?.();
      }

      function bestaetigen(daten, v) {
        clearInterval(uhr);
        const auftragsId = kennung();
        const kauf = v.richtung === 'Kauf';
        const kursName = v.orderart === 'Limit' ? 'Limit' : kauf ? 'Briefkurs' : 'Geldkurs';
        flaeche.innerHTML = `<a class="zurueck" href="${zumPapier}">${symbol('zurueck', 16)}${html(papier.name)}</a>
          <div class="formseite orderseite"><div class="seite">${schritte(1)}
          <section class="formkarte" aria-label="Zusammenfassung">
            <div class="formkarte__kopf"><div><h2>Order bestätigen</h2><p>Bitte prüfen Sie Ihre Angaben.${v.orderart === 'Market' ? ' Eine Market-Order wird zum Kurs des aktuellen Takts ausgeführt; er kann vom hier gezeigten abweichen.' : ''}</p></div></div>
            <p class="meldung meldung--fehler" role="alert" hidden></p>
            <div><p class="betrag-gross zahl">${Aventa.euro(v.gesamtbetrag)}</p>
              <p class="leise">${kauf ? 'Kauf' : 'Verkauf'} von ${v.stueck.toLocaleString('de-DE')} Stück ${html(papier.name)}, ${kauf ? 'Belastung' : 'Gutschrift'} auf dem Verrechnungskonto</p></div>
            <dl class="zusammenfassung">
              <div><dt>Wertpapier</dt><dd>${html(papier.name)}</dd></div>
              <div><dt>ISIN</dt><dd>${html(papier.isin)}</dd></div>
              <div><dt>Richtung</dt><dd>${html(v.richtung)}</dd></div>
              <div><dt>Stück</dt><dd>${v.stueck.toLocaleString('de-DE')}</dd></div>
              <div><dt>Orderart</dt><dd>${html(v.orderart)}</dd></div>
              ${v.orderart === 'Limit' ? `<div><dt>Limit</dt><dd>${Aventa.euro(v.limit)}</dd></div><div><dt>Gültig bis</dt><dd>${datum(v.gueltigBis)}</dd></div>` : ''}
              <div><dt>Handelsplatz</dt><dd>${html(v.handelsplatz)}</dd></div>
              <div><dt>Kurs</dt><dd>${Aventa.euro(v.kurs)} (${kursName})</dd></div>
              <div><dt>Kurswert</dt><dd>${Aventa.euro(v.kurswert)}</dd></div>
              <div><dt>Orderprovision</dt><dd>${Aventa.euro(v.provision)}</dd></div>
              <div><dt>Handelsplatzentgelt</dt><dd>${Aventa.euro(v.handelsplatzentgelt)}</dd></div>
              <div><dt>Kosten</dt><dd>${Aventa.euro(v.kosten)}</dd></div>
              <div><dt>Gesamtbetrag</dt><dd>${Aventa.euro(v.gesamtbetrag)}</dd></div>
              <div><dt>Verrechnungskonto</dt><dd class="iban">${gruppiert(v.verrechnungskonto)}</dd></div>
            </dl>
            <div class="formkarte__aktionen"><button class="knopf knopf--still" type="button" id="aendern">Ändern</button><a class="knopf knopf--still" href="${zumPapier}">Abbrechen</a><button class="knopf knopf--haupt" type="button" id="bestaetigen">Bestätigen</button></div>
          </section></div>${seitenkarte()}</div>`;
        kurseNachziehen();
        flaeche.querySelector('#aendern').addEventListener('click', () => auftrag());
        const knopf = flaeche.querySelector('#bestaetigen');
        knopf.addEventListener('click', async () => {
          if (knopf.disabled) return;
          knopf.disabled = true; // genau einmal: Sperre während des Absendens, dieselbe Auftrags-Kennung bei Wiederholung
          try {
            const order = await Aventa.api(ANLEGEN, { method: 'POST', body: JSON.stringify({ ...daten, auftragsId }) });
            ergebnis(order);
          } catch (fehler) {
            if (fehler.status === 400 || fehler.status === 422) return auftrag(fehler.message, (fehler.daten && fehler.daten.feld) || '');
            auftrag(ABGELEHNT);
          }
        });
      }

      function ergebnis(o) {
        clearInterval(uhr);
        const ausgefuehrt = o.status === 'ausgeführt';
        const kauf = o.richtung === 'Kauf';
        flaeche.innerHTML = `<div class="formseite orderseite"><div class="seite">
          <section class="formkarte ergebnis" aria-label="Ergebnis">
            <div class="ergebnis__zeichen ergebnis__zeichen--${ausgefuehrt ? 'plus' : 'offen'}" aria-hidden="true">${symbol(ausgefuehrt ? 'haken' : 'uhr', 28)}</div>
            <h2 role="status" data-meldung>${ausgefuehrt ? 'Order ausgeführt.' : 'Order angenommen.'}</h2>
            <p class="leise">${ausgefuehrt
              ? `${kauf ? 'Gekauft' : 'Verkauft'}: ${o.stueck.toLocaleString('de-DE')} Stück ${html(o.wertpapier.name)} zu ${Aventa.euro(o.ausfuehrungskurs)}. ${kauf ? 'Belastet' : 'Gutgeschrieben'}: ${Aventa.euro(o.gesamtbetrag)}.`
              : `Die Limit-Order über ${o.stueck.toLocaleString('de-DE')} Stück ${html(o.wertpapier.name)} zu ${Aventa.euro(o.limit)} ${o.status === 'offen'
                ? `ist offen bis ${datum(o.gueltigBis)} und wird ausgeführt, sobald der Kurs das Limit erreicht.`
                : o.status === 'abgelaufen' ? 'ist abgelaufen, ohne dass der Kurs das Limit erreicht hat.' : 'wurde abgelehnt, weil Deckung oder Bestand bei der Ausführung nicht reichten.'}`}</p>
            <dl class="zusammenfassung">
              <div><dt>Status</dt><dd data-feld="Status">${html(o.status)}</dd></div>
              ${ausgefuehrt ? `<div><dt>Ausführungskurs</dt><dd>${Aventa.euro(o.ausfuehrungskurs)}</dd></div>` : ''}
              <div><dt>Gesamtbetrag</dt><dd>${Aventa.euro(o.gesamtbetrag)}</dd></div>
            </dl>
            <div class="formkarte__aktionen"><a class="knopf knopf--still" href="${zumPapier}">Zum Wertpapier</a><a class="knopf knopf--haupt" href="/depot">Zum Depot</a></div>
          </section></div></div>`;
      }

      auftrag();
    },
  });
})();
