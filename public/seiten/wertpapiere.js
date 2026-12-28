/* UC-028 Wertpapiere suchen: Suchfeld, darunter die Treffer mit Kurs und Veränderung heute; die Kurse laufen im Takt mit.
   Maske: docs/ui/wertpapiere.html (Inhalt und Namen; Anordnung nach .claude/skills/oberflaeche/SKILL.md). */
(function () {
  const { html } = Aventa;
  const TAKT_MS = 5000;
  const WARTEN_MS = 200;
  const prozentFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const prozent = wert => `${prozentFormat.format(wert)} %`;
  const richtung = wert => (wert > 0 ? 'plus' : wert < 0 ? 'minus' : '');
  // UC-028 A1 und A2
  const MINDESTENS = 'Bitte geben Sie mindestens zwei Zeichen ein.';
  const KEIN_TREFFER = 'Kein Wertpapier gefunden.';
  /** Die Felder je Treffer, wie die Maske sie nennt; data-feld trägt genau den angezeigten Text. */
  const FELDER = 'Name|Art|WKN|ISIN|Kurs|Veränderung heute';

  const detail = isin => `/wertpapier?isin=${encodeURIComponent(isin)}`;

  function trefferzeile(w) {
    return `<li data-zeile data-isin="${html(w.isin)}"><div class="treffer" data-ziel="${detail(w.isin)}">
      <span class="zeile__symbol position__symbol position__symbol--${w.art === 'ETF' ? 'etf' : 'aktie'}" aria-hidden="true">${html(Aventa.kuerzel(w.name))}</span>
      <span class="position__papier">
        <span class="zeile__titel" data-feld="Name">${html(w.name)}</span>
        <span class="position__kennung"><span class="etikett position__art" data-feld="Art">${html(w.art)}</span>
          <span><abbr title="Wertpapierkennnummer">WKN</abbr> <span class="nummer" data-feld="WKN">${html(w.wkn)}</span></span>
          <span>ISIN <span class="nummer" data-feld="ISIN">${html(w.isin)}</span></span></span>
      </span>
      <span class="treffer__kurs"><span class="zahl kurs" data-feld="Kurs" data-wert="${w.kurs}">${Aventa.euro(w.kurs)}</span>
        <span class="tendenz ${richtung(w.veraenderungHeuteProzent)}" data-feld="Veränderung heute">${prozent(w.veraenderungHeuteProzent)}</span></span>
      <a class="knopf knopf--klein knopf--still treffer__oeffnen" href="${detail(w.isin)}" aria-label="${html(w.name)} öffnen">Öffnen${Aventa.symbol('weiter', 16)}</a>
    </div></li>`;
  }

  /** Neue Kurse in die vorhandenen Zeilen; ein neuer Kurs blinkt kurz in seiner Richtung. */
  function kurseSetzen(ort, treffer) {
    for (const w of treffer) {
      const zeile = ort.querySelector(`[data-zeile][data-isin="${w.isin}"]`);
      const kurs = zeile && zeile.querySelector('[data-feld="Kurs"]');
      if (!kurs) continue;
      const vorher = Number(kurs.dataset.wert);
      if (vorher !== w.kurs) {
        kurs.dataset.wert = String(w.kurs);
        kurs.textContent = Aventa.euro(w.kurs);
        kurs.classList.remove('kurs--hoch', 'kurs--runter');
        void kurs.offsetWidth; // Blinken neu starten
        kurs.classList.add(w.kurs > vorher ? 'kurs--hoch' : 'kurs--runter');
      }
      const tendenz = zeile.querySelector('[data-feld="Veränderung heute"]');
      tendenz.textContent = prozent(w.veraenderungHeuteProzent);
      tendenz.className = `tendenz ${richtung(w.veraenderungHeuteProzent)}`;
    }
  }

  Aventa.seite('/wertpapiere', {
    titel: 'Wertpapiersuche',
    async zeigen(flaeche, _kunde, parameter) {
      const anfang = (parameter && parameter.get('q')) || '';
      flaeche.innerHTML = `<div class="seite wertpapiersuche">
        <form class="suchkarte flaeche" role="search" aria-label="Wertpapiere suchen" onsubmit="return false">
          <label class="feld feld--gross"><span>Suchbegriff</span>
            <input name="q" type="search" placeholder="Name, WKN oder ISIN" autocomplete="off" spellcheck="false" value="${html(anfang)}"></label>
          <p class="suchkarte__hilfe">Im festen Angebot handelbarer Aktien und ETFs nach Name, WKN oder ISIN suchen.</p>
        </form>
        <section class="abschnitt" aria-labelledby="treffer-titel">
          <div class="abschnitt__kopf"><h2 id="treffer-titel">Treffer</h2><span class="zusatz" data-treffer-zahl></span></div>
          <div id="treffer" aria-live="polite"></div>
        </section>
      </div>`;
      const eingabe = flaeche.querySelector('input[name="q"]');
      const ort = flaeche.querySelector('#treffer');
      const zahl = flaeche.querySelector('[data-treffer-zahl]');
      /** Die ISINs der gezeigten Treffer in ihrer Reihenfolge; leer, solange kein Treffer steht. */
      let gezeigt = '';
      let anfrage = 0;

      const hinweis = text => `<div class="flaeche leer"><p data-meldung>${html(text)}</p></div>`;

      async function laden({ nurKurse = false } = {}) {
        const suchbegriff = eingabe.value;
        const nummer = ++anfrage;
        // UC-028 A1: unter zwei Zeichen (ohne Randleerzeichen) fragt die Seite nicht ab.
        if (suchbegriff.trim().length < 2) {
          gezeigt = '';
          zahl.textContent = '';
          ort.innerHTML = hinweis(MINDESTENS);
          return;
        }
        const treffer = await Aventa.api(`/api/wertpapiere?q=${encodeURIComponent(suchbegriff)}`);
        if (nummer !== anfrage) return; // eine neuere Eingabe ist schon unterwegs
        const kennung = treffer.map(w => w.isin).join(',');
        if (nurKurse && kennung === gezeigt) return kurseSetzen(ort, treffer);
        gezeigt = kennung;
        zahl.textContent = treffer.length ? `${treffer.length} ${treffer.length === 1 ? 'Wertpapier' : 'Wertpapiere'}` : '';
        ort.innerHTML = treffer.length
          ? `<ul class="liste flaeche trefferliste" aria-label="Gefundene Wertpapiere" data-felder="${FELDER}">${treffer.map(trefferzeile).join('')}</ul>`
          : hinweis(KEIN_TREFFER);
      }

      // Die ganze Zeile öffnet das Detail wie „Öffnen“ (UC-028 Schritt 5).
      ort.addEventListener('click', e => {
        const zeile = e.target.closest('.treffer');
        if (zeile && !e.target.closest('a')) location.href = zeile.dataset.ziel;
      });

      let warten;
      eingabe.addEventListener('input', () => {
        clearTimeout(warten);
        warten = setTimeout(() => {
          // Der Suchbegriff steht in der Adresse, damit „Zurück“ aus dem Detail dieselben Treffer zeigt.
          const q = new URLSearchParams(location.search);
          if (eingabe.value) q.set('q', eingabe.value); else q.delete('q');
          history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}`);
          laden().catch(() => {});
        }, WARTEN_MS);
      });
      await laden();
      eingabe.focus();
      // BR-0117: solange Treffer stehen, im Takt neu abrufen; ohne Sitzung (401) leitet Aventa.api zur Anmeldung (A3).
      const uhr = setInterval(() => {
        if (document.hidden || !gezeigt) return;
        laden({ nurKurse: true }).catch(fehler => { if (fehler.message === 'abgemeldet') clearInterval(uhr); });
      }, TAKT_MS);
    },
  });
})();
