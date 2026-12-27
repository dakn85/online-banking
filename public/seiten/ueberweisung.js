/* UC-002 Überweisung vom Girokonto: Auftrag erfassen, Zusammenfassung bestätigen.
   Masken: docs/ui/ueberweisung.html, docs/ui/ueberweisung-bestaetigen.html */
(function () {
  const SEPA = new Set(('AD AT BE BG CH CY CZ DE DK EE ES FI FR GB GI GR HR HU IE IS IT LI LT LU LV MC MT NL NO PL PT RO SE SI SK SM VA').split(' '));
  const IBAN_FEHLER = 'Die IBAN ist ungültig oder gehört zu keinem SEPA-Land.';
  const BETRAG_FEHLER = 'Der Betrag übersteigt den verfügbaren Betrag des Girokontos.';
  const MINDESTBETRAG_FEHLER = 'Der Betrag muss mindestens 0,10 € betragen.';
  const TAGESLIMIT_FEHLER = 'Mit dieser Überweisung würde Ihr Tageslimit überschritten.';
  const ABGELEHNT = 'Die Überweisung konnte nicht ausgeführt werden.';
  const AUSFUEHRUNGSTAG_FEHLER = 'Der Ausführungstag muss zwischen morgen und 365 Tagen ab heute liegen.';
  const KENNUNG_FEHLER = 'Diese Auftrags-Kennung wurde bereits verwendet.';
  const NICHT_VORGEMERKT = 'Die Terminüberweisung konnte nicht vorgemerkt werden.';
  /** BR-0138: Anzeige je Ergebnis des Namensabgleichs. */
  const NAMENSABGLEICH = {
    passt: { text: 'Der Name passt zur IBAN.', klasse: 'meldung meldung--erfolg', rolle: 'status' },
    passt_nicht: { text: 'Der Name passt nicht zur IBAN. Bitte prüfen Sie, ob Name und IBAN zusammengehören.', klasse: 'meldung meldung--fehler', rolle: 'alert' },
    keine_pruefung_moeglich: { text: 'Der Name konnte nicht geprüft werden.', klasse: 'meldung', rolle: 'status' },
  };
  const abgleichMeldung = ergebnis => {
    const { text, klasse, rolle } = NAMENSABGLEICH[ergebnis];
    return `<p class="${klasse}" role="${rolle}" data-feld="Namensabgleich">${text}</p>`;
  };
  /** BR-0079: heute ist der Kalendertag in Europe/Berlin (JJJJ-MM-TT), wie im Dienst. */
  const heute = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const plusTage = (tag, n) => { const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  /** „2026-12-24“ → „24.12.2026“ (Anzeigeformat TT.MM.JJJJ) */
  const datum = tag => tag.split('-').reverse().join('.');
  const normal = wert => wert.replace(/\s+/g, '').toUpperCase();
  const gruppiert = wert => normal(wert).replace(/(.{4})/g, '$1 ').trim();
  const { html, symbol } = Aventa;

  // BR-0003 wie im Dienst (src/ueberweisung.ts); der Dienst prüft beim Bestätigen noch einmal.
  function ibanGueltig(eingabe) {
    const iban = normal(eingabe);
    if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban) || !SEPA.has(iban.slice(0, 2))) return false;
    let rest = 0;
    for (const z of iban.slice(4) + iban.slice(0, 4)) for (const d of (/[A-Z]/.test(z) ? String(z.charCodeAt(0) - 55) : z)) rest = (rest * 10 + Number(d)) % 97;
    return rest === 1;
  }
  /** „3.200,00 €“ → 3200; null, wenn es kein Betrag mit höchstens zwei Nachkommastellen ist. */
  function alsBetrag(text) {
    const t = text.replace(/[\s €]/g, '');
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(t)) return null;
    return Number(t.replace(/\./g, '').replace(',', '.'));
  }
  /** BR-0005: neue Auftrags-Kennung je Zusammenfassung und nach jeder Ablehnung. */
  const kennung = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

  Aventa.seite('/ueberweisung', {
    titel: 'Überweisung',
    async zeigen(flaeche, _kunde, parameter) {
      const [{ konten }, vorlagen] = await Promise.all([Aventa.api('/api/konten'), Aventa.api('/api/empfaengervorlagen')]);
      const giro = konten.find(k => k.art === 'Girokonto');
      let eingabe = { vorlage: '', empfaenger: '', empfaengerIban: '', betrag: '', verwendungszweck: '', ausfuehrungstag: '' };

      const schritte = aktiv => `<ol class="schritte" aria-label="Schritte">${['Auftrag', 'Bestätigen'].map((s, i) =>
        `<li${i === aktiv ? ' aria-current="step"' : ''}${i < aktiv ? ' class="erledigt"' : ''}><span>${i + 1}</span>${s}</li>`).join('')}</ol>`;
      const kontoKarte = `<aside class="seitenkarte" aria-label="Auftraggeberkonto">
          <div><p class="seitenkarte__titel">Von</p><p class="seitenkarte__name">${html(giro.kontoname)}</p><p class="iban leise">${gruppiert(giro.iban)}</p></div>
          <dl class="werte"><div><dt>Saldo</dt><dd>${Aventa.euro(giro.saldo)}</dd></div>
              <div><dt>Verfügbarer Betrag</dt><dd id="verfuegbar">${Aventa.euro(giro.verfuegbarerBetrag)}</dd></div></dl>
          <ul class="verweise" style="margin:0 -12px -12px;padding:8px 0 0;border-top:1px solid var(--linie)">
            <li><a href="/vorgemerkte-ueberweisungen"><span class="zeile__symbol zeile__symbol--messing">${symbol('uhr', 18)}</span><span>Vorgemerkte Überweisungen<small>Terminaufträge ansehen und löschen</small></span></a></li>
            <li><a href="/tageslimit"><span class="zeile__symbol zeile__symbol--tanne">${symbol('tageslimit', 18)}</span><span>Tageslimit<small>Höchstbetrag je Kalendertag</small></span></a></li>
          </ul>
        </aside>`;
      // Aus den Empfängervorlagen: „Überweisen“ an einer Vorlage öffnet die Überweisung mit dieser Vorlage.
      const vorgabe = vorlagen.find(v => v.vorlagenId === (parameter && parameter.get('vorlage')));
      if (vorgabe) eingabe = { ...eingabe, vorlage: vorgabe.vorlagenId, empfaenger: vorgabe.name, empfaengerIban: gruppiert(vorgabe.empfaengerIban), verwendungszweck: vorgabe.verwendungszweck ?? '' };

      // BR-0138: `abgleich` steht nur bei der Rückkehr aus der Zusammenfassung einer sofortigen Überweisung.
      function auftrag(meldung = '', fehlerfeld = '', abgleich = '') {
        const feld = (name, label, attr, hinweis = '', klasse = '') => `
          <div class="feld ${klasse}${fehlerfeld === name ? ' feld--fehler' : ''}">
            <label for="${name}">${label}</label>
            <input id="${name}" name="${name}" ${attr} value="${html(eingabe[name])}"${fehlerfeld === name ? ' aria-invalid="true"' : ''}>
            ${hinweis ? `<p class="hinweis">${hinweis}</p>` : ''}
          </div>`;
        flaeche.innerHTML = `<div class="formseite ueberweisung"><div class="seite">${schritte(0)}
          ${abgleich ? `<section class="formkarte" aria-label="Namensabgleich"><h3>Namensabgleich</h3>${abgleichMeldung(abgleich)}</section>` : ''}
          <form class="formkarte" novalidate aria-label="Überweisung">
            <div class="formkarte__kopf"><div><h2>Empfänger und Betrag</h2><p>Einmalige Überweisung von Ihrem Girokonto.</p></div>
</div>
            <p class="meldung meldung--fehler" role="alert"${meldung ? '' : ' hidden'}>${html(meldung)}</p>
            <div class="feld"><label for="auftraggeberkonto">Auftraggeberkonto</label>
              <input id="auftraggeberkonto" name="auftraggeberkonto" value="${html(giro.kontoname)} · ${gruppiert(giro.iban)}" readonly></div>
            <div class="feld"><div class="feld__kopf"><label for="vorlage">Vorlage</label><a href="/empfaengervorlagen">Vorlagen verwalten</a></div>
              <select id="vorlage" name="vorlage"><option value="">Keine Vorlage</option>${vorlagen.map(v =>
                `<option value="${html(v.vorlagenId)}"${v.vorlagenId === eingabe.vorlage ? ' selected' : ''}>${html(v.name)}</option>`).join('')}</select></div>
            ${feld('empfaenger', 'Empfänger', 'autocomplete="off" maxlength="70"')}
            ${feld('empfaengerIban', 'IBAN des Empfängers', 'autocomplete="off" spellcheck="false" maxlength="42"', 'Inland und SEPA-Raum')}
            <div class="raster-2">
              ${feld('betrag', 'Betrag in Euro', 'inputmode="decimal" autocomplete="off" placeholder="0,00"', `Höchstens ${Aventa.euro(giro.verfuegbarerBetrag)}`, 'feld--betrag')}
              ${feld('ausfuehrungstag', 'Ausführungstag', `type="date" min="${plusTage(heute(), 1)}" max="${plusTage(heute(), 365)}"`, 'Optional: leer lassen, um sofort zu überweisen. Mit Ausführungstag wird der Auftrag nur vorgemerkt.')}
            </div>
            <div class="feld"><label for="verwendungszweck">Verwendungszweck</label>
              <textarea id="verwendungszweck" name="verwendungszweck" maxlength="140" rows="2">${html(eingabe.verwendungszweck)}</textarea></div>
            <div class="formkarte__aktionen"><a class="knopf knopf--still" href="/finanzstatus">Abbrechen</a><button class="knopf knopf--haupt" type="submit">Weiter</button></div>
          </form></div>${kontoKarte}</div>`;
        const form = flaeche.querySelector('form');
        // BR-0138: Das Ergebnis gilt nur für den geprüften Namen und die geprüfte IBAN.
        const abgleichVerwerfen = () => flaeche.querySelector('section[aria-label="Namensabgleich"]')?.remove();
        form.empfaenger.addEventListener('input', abgleichVerwerfen);
        form.empfaengerIban.addEventListener('input', abgleichVerwerfen);
        // BR-0017: Name, IBAN und, falls vorhanden, Verwendungszweck übernehmen; den Betrag nicht. Alles bleibt änderbar.
        form.vorlage.addEventListener('change', () => {
          const v = vorlagen.find(x => x.vorlagenId === form.vorlage.value);
          if (!v) return;
          abgleichVerwerfen();
          form.empfaenger.value = v.name;
          form.empfaengerIban.value = gruppiert(v.empfaengerIban);
          form.verwendungszweck.value = v.verwendungszweck ?? '';
        });
        form.addEventListener('submit', e => {
          e.preventDefault();
          eingabe = { vorlage: form.vorlage.value, empfaenger: form.empfaenger.value.trim(), empfaengerIban: form.empfaengerIban.value.trim(), betrag: form.betrag.value.trim(), verwendungszweck: form.verwendungszweck.value.trim(), ausfuehrungstag: form.ausfuehrungstag.value };
          const tagUngueltig = form.ausfuehrungstag.validity.badInput;
          const betrag = alsBetrag(eingabe.betrag);
          if (!eingabe.empfaenger || !eingabe.empfaengerIban || !eingabe.betrag || !eingabe.verwendungszweck) return auftrag('Bitte füllen Sie alle Felder aus.');
          if (!ibanGueltig(eingabe.empfaengerIban)) return auftrag(IBAN_FEHLER, 'empfaengerIban');
          // UC-002 A8: mindestens 0,10 € (Feldregel Überweisung.betrag)
          if (betrag === null || !(Math.round(betrag * 100) >= 10)) return auftrag(MINDESTBETRAG_FEHLER, 'betrag');
          // BR-0004: höchstens der verfügbare Betrag
          if (Math.round(betrag * 100) > Math.round(giro.verfuegbarerBetrag * 100)) return auftrag(BETRAG_FEHLER, 'betrag');
          // UC-002 A10, BR-0079: frühestens morgen, höchstens 365 Tage nach heute; ohne Tag sofortige Überweisung
          const tag = eingabe.ausfuehrungstag;
          if (tagUngueltig || (tag && !(tag > heute() && tag <= plusTage(heute(), 365)))) return auftrag(AUSFUEHRUNGSTAG_FEHLER, 'ausfuehrungstag');
          if (tag) return bestaetigen(betrag);
          form.querySelector('[type="submit"]').disabled = true;
          abgleichen(betrag);
        });
        if (meldung) (form.querySelector('[aria-invalid="true"]') || form.querySelector('[role="alert"]')).focus?.();
      }

      // UC-002 Schritt 4: der Namensabgleich vor der Zusammenfassung. Er hält die Freigabe nie auf (BR-0138).
      async function abgleichen(betrag) {
        const abfrage = new URLSearchParams({ empfaenger: eingabe.empfaenger, empfaengerIban: normal(eingabe.empfaengerIban) });
        let ergebnis = 'keine_pruefung_moeglich';
        try {
          ergebnis = (await Aventa.api(`/api/ueberweisungen/namensabgleich?${abfrage}`)).namensabgleich;
        } catch { /* Ohne Antwort bleibt es bei „keine Prüfung möglich“. */ }
        bestaetigen(betrag, ergebnis);
      }

      function bestaetigen(betrag, abgleich = '') {
        const auftragsId = kennung();
        const tag = eingabe.ausfuehrungstag; // UC-002 A9: mit Ausführungstag nur vormerken
        flaeche.innerHTML = `<div class="formseite ueberweisung"><div class="seite">${schritte(1)}
          <section class="formkarte" aria-label="Zusammenfassung">
            <div class="formkarte__kopf"><div><h2>Überweisung bestätigen</h2><p>Bitte prüfen Sie Ihre Angaben.${tag ? ' Mit einem Ausführungstag wird der Auftrag nur vorgemerkt und noch nicht gebucht.' : ''}</p></div></div>
            <div><p class="betrag-gross zahl">${Aventa.euro(betrag)}</p><p class="leise">an ${html(eingabe.empfaenger)}${tag ? `, am ${datum(tag)}` : ', sofort'}</p></div>
            <dl class="zusammenfassung">
              <div><dt>Auftraggeberkonto</dt><dd>${html(giro.kontoname)} · ${gruppiert(giro.iban)}</dd></div>
              <div><dt>Empfänger</dt><dd>${html(eingabe.empfaenger)}</dd></div>
              <div><dt>IBAN des Empfängers</dt><dd class="iban">${gruppiert(eingabe.empfaengerIban)}</dd></div>
              <div><dt>Betrag in Euro</dt><dd>${Aventa.euro(betrag)}</dd></div>
              <div><dt>Verwendungszweck</dt><dd>${html(eingabe.verwendungszweck)}</dd></div>
              ${tag ? `<div><dt>Ausführungstag</dt><dd>${datum(tag)}</dd></div>` : ''}
              ${abgleich ? `<div><dt>Namensabgleich</dt><dd>${abgleichMeldung(abgleich)}</dd></div>` : ''}
            </dl>
            <div class="formkarte__aktionen"><a class="knopf knopf--still" href="/finanzstatus">Abbrechen</a><button class="knopf knopf--haupt" type="button" id="bestaetigen">Bestätigen</button></div>
          </section></div>${kontoKarte}</div>`;
        const knopf = flaeche.querySelector('#bestaetigen');
        knopf.addEventListener('click', async () => {
          if (knopf.disabled) return;
          knopf.disabled = true; // BR-0005: Sperre während des Absendens
          const daten = { auftragsId, auftraggeberIban: giro.iban, empfaenger: eingabe.empfaenger, empfaengerIban: normal(eingabe.empfaengerIban), betrag, verwendungszweck: eingabe.verwendungszweck, waehrung: 'EUR' };
          try {
            await Aventa.api(tag ? '/api/terminueberweisungen' : '/api/ueberweisungen', {
              method: 'POST',
              body: JSON.stringify(tag ? { ...daten, ausfuehrungstag: tag } : daten),
            });
            location.href = tag ? '/finanzstatus?vorgemerkt=1' : '/finanzstatus?ausgefuehrt=1';
          } catch (fehler) {
            // Zurück in die Maske mit den Eingaben; das Ergebnis des Namensabgleichs bleibt sichtbar (BR-0138).
            const zurueck = (meldung, fehlerfeld = '') => auftrag(meldung, fehlerfeld, abgleich);
            // UC-002 A8.2: den Mindestbetrag lehnt der Dienst ebenfalls mit 400 ab, erkennbar an der Meldung
            if (fehler.status === 400 && fehler.message === MINDESTBETRAG_FEHLER) return zurueck(MINDESTBETRAG_FEHLER, 'betrag');
            // UC-002 A10 Schritt 3: kein gültiges Datum
            if (fehler.status === 400 && tag && fehler.message !== IBAN_FEHLER) return zurueck(fehler.message, 'ausfuehrungstag');
            if (fehler.status === 400) return zurueck(IBAN_FEHLER, 'empfaengerIban');
            // UC-002 A11: Kennung verbraucht; die nächste Zusammenfassung vergibt eine neue
            if (fehler.status === 422 && fehler.message === KENNUNG_FEHLER) return zurueck(KENNUNG_FEHLER);
            // UC-002 A10 Schritt 2
            if (fehler.status === 422 && fehler.message === AUSFUEHRUNGSTAG_FEHLER) return zurueck(AUSFUEHRUNGSTAG_FEHLER, 'ausfuehrungstag');
            // UC-002 A12, ADR-004: Meldung des Dienstes im Formular, ohne Feldbezug
            if (fehler.status === 422 && fehler.message === TAGESLIMIT_FEHLER) return zurueck(TAGESLIMIT_FEHLER);
            if (fehler.status === 422) return zurueck(BETRAG_FEHLER, 'betrag');
            zurueck(tag ? NICHT_VORGEMERKT : ABGELEHNT); // A6, bei der Terminüberweisung A9 Schritt 5
          }
        });
      }

      auftrag();
    },
  });
})();
