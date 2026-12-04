// Vakfijn — formulieren (Web3Forms) + kit-calculator
(function () {
  // ---- Formulieren: versturen zonder paginawissel ----
  // klikbare keuzes (pillen) -> één verborgen veld per groep
  document.querySelectorAll('.keuzes').forEach(function (g) {
    var veld = g.parentNode.querySelector('input[type=hidden][name="' + g.getAttribute('data-naam') + '"]');
    g.addEventListener('change', function () {
      veld.value = Array.prototype.map.call(g.querySelectorAll('input:checked'), function (i) { return i.value; }).join(', ');
    });
  });

  document.querySelectorAll('form[data-web3forms]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      var ok = form.querySelector('.ok');
      var oud = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Versturen…';
      var fd = new FormData(form);
      Array.from(fd.keys()).forEach(function (k) { if (k.indexOf('kz-') === 0) fd.delete(k); });
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: fd
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) {
            form.reset();
            if (ok) { ok.style.display = 'block'; }
            btn.textContent = 'Verzonden';
          } else {
            btn.disabled = false;
            btn.textContent = oud;
            alert('Versturen lukte niet. Stuur je bericht via WhatsApp of e-mail.');
          }
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = oud;
          alert('Versturen lukte niet. Stuur je bericht via WhatsApp of e-mail.');
        });
    });
  });

  // ---- Hero-diashows: home elke 4 s, vakpagina's rustiger (data-interval) ----
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.slides').forEach(function (sl) {
      var figs = sl.querySelectorAll('figure'), idx = 0;
      if (figs.length < 2) return;
      var ms = parseInt(sl.getAttribute('data-interval'), 10) || 4000;
      if (ms > 4000) sl.classList.add('traag');
      setInterval(function () {
        figs[idx].classList.remove('on');
        idx = (idx + 1) % figs.length;
        figs[idx].classList.add('on');
      }, ms);
    });
  }

  // ---- Roterende weetjes (kitwerk): elke 6 seconden het volgende ----
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.weetjes').forEach(function (wj) {
      var wps = wj.querySelectorAll('.wtxt p'), wds = wj.querySelectorAll('.wdots span'), wi = 0;
      setInterval(function () {
        wps[wi].classList.remove('on'); wds[wi].classList.remove('on');
        wi = (wi + 1) % wps.length;
        wps[wi].classList.add('on'); wds[wi].classList.add('on');
      }, 6000);
    });
  }

  // ---- Kaart werkgebied (home) ----
  var kaartEl = document.getElementById('kaart');
  if (kaartEl) {
    var tekenKaart = function () {
      if (!window.L) return setTimeout(tekenKaart, 100);
      var start = [51.788, 6.138]; // Kleve, net over de grens
      var map = L.map(kaartEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView(start, 9);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18
      }).addTo(map);
      L.circle(start, { radius: 45000, color: '#D4A82C', weight: 2, fillColor: '#D4A82C', fillOpacity: 0.12 }).addTo(map);
      L.circleMarker(start, { radius: 7, color: '#2C2A28', weight: 2, fillColor: '#D4A82C', fillOpacity: 1 }).addTo(map).bindTooltip('Vakfijn · Kleve', { permanent: true, direction: 'bottom', offset: [0, 8], className: 'kaart-label' });
    };
    tekenKaart();
  }

  // ---- Schilder-calculator (binnenwerk) ----
  var sc = document.getElementById('schildercalc');
  if (sc) {
    var S = {  // prijzen excl. btw, incl. materiaal en arbeid — afgestemd op offertes 2026-0019 en 2026-0038
      muur: { licht: 16, nieuw: 18, donker: 20 },                // per m², 2 lagen, incl. verf (markt 2026: € 10–22 incl. btw)
      ondergrond: { goed: 0, nieuw: 5, herstel: 21.5 },          // per m² muur: voorstrijk €5, herstel + voorstrijk €16,50 + €5
      plafond: { wit: 22, kleur: 24, donker: 26 },               // per m², reinigen, schuren, 2 lagen (markt 2026: € 12–24 incl. btw)
      gatenRuimte: 45, scheurM: 8, schadePlek: 145,              // stucherstel losse posten
      // lakwerk: prijs per laag, incl. voorbereiding en materiaal
      lagen: { compleet: 2.7, standaard: 2, onderhoud: 1 },   // primer + 2 lak (primer telt 0,7: sneller dan een aflak) / 2 lak / 1 laag
      deurZijdeLaag: { vlak: 35, panelen: 48 },   // binnendeur per zijde per laag
      voordeurLaag: 120,         // voordeur binnenzijde met raam en lijsten, per laag
      raamLaag: 65,              // binnenraam / dagraam per laag
      kozijnMLaag: 12,           // per strekkende meter per laag (kozijn ca. 5 m = €60/laag)
      vensterbankMLaag: 18,      // per meter per laag
      plintMLaag: { laag: 4, hoog: 6, profiel: 8 },   // per meter per laag, naar hoogte
      radiatorLaag: 40,          // per radiator per laag
      lakKleur: { wit: 0, kleur: 0.10, wissel: 0.15 },      // toeslag op lakwerk: andere kleur +10%, kleurwissel +15%
      lakGlans: { zijdeglans: 0, mat: 0.10, hoogglans: 0.15 },
      opstart: [{ tot: 30, prijs: 60 }, { tot: 60, prijs: 120 }, { tot: Infinity, prijs: 175 }],  // afplakken/afdekken/opruimen, naar m²
      ritPrijs: 65,              // voorrijkosten per werkdag
      werkPerDag: 550,           // ritten = ceil(werk / 550), minimaal 1: een dag sauzen is één werkmoment
      extraRitten: { goed: 0, nieuw: 1, herstel: 2 },   // droogtijd: voorstrijk moet drogen (+1), pleisterherstel én voorstrijk (+2)
      lakStaffel: [{ vanaf: 1800, korting: 0.15 }, { vanaf: 900, korting: 0.10 }],   // meeschalen: groter lakwerk goedkoper per onderdeel
      lastigPct: 15,             // lastige ruimte (trapgat, schuine wanden, veel hoeken): toeslag op sauswerk
      mengkleur: 35,             // per op maat gemengde muur-/plafondverf: aangemaakte emmer is niet terug te brengen; restant blijft bij de klant
      onderhoudFactor: 0.65,     // onderhoudslaag (1 laag) = 65% van de 2-lagenprijs, voor sauswerk en lakwerk
      btwLaag: 0.09, btwHoog: 0.21
    };
    var g = function (id) { return sc.querySelector('#' + id); };
    var n = function (id) { var v = Number(g(id).value); return isNaN(v) || v < 0 ? 0 : v; };
    var sInclOut = sc.querySelector('[data-incl]'), sExclOut = sc.querySelector('[data-excl]'), sNote = sc.querySelector('[data-note]'), sWa = sc.querySelector('[data-wa]');
    var sFmt = function (x) { return Math.round(x).toLocaleString('nl-NL'); };
    var MK = { licht: 'zelfde/lichte kleur', nieuw: 'nieuwe kleur', donker: 'donkere kleur' };
    var PK = { wit: 'wit/licht', kleur: 'kleur', donker: 'donker' };

    function sUpdate() {
      var muurAfw = (sc.querySelector('input[name=s-muurafw]:checked') || {}).value || 'volledig';
      var lakAfw = (sc.querySelector('input[name=s-lakafw]:checked') || {}).value || 'compleet';
      var muurOnderhoud = muurAfw === 'onderhoud', lakOnderhoud = lakAfw === 'onderhoud';
      // onderhoud: alleen zelfde kleur en bestaande, intacte ondergrond
      ['s-muurkleur', 's-plafondkleur', 's-ondergrond'].forEach(function (id) { var el = g(id); el.disabled = muurOnderhoud; if (muurOnderhoud) el.selectedIndex = 0; });
      (function () { var el = g('s-lakkleur'); el.disabled = lakOnderhoud; if (lakOnderhoud) el.selectedIndex = 0; })();
      sc.querySelector('[data-muur-hint]').hidden = !muurOnderhoud;
      sc.querySelector('[data-lak-hint]').hidden = !lakOnderhoud;
      var f = muurOnderhoud ? S.onderhoudFactor : 1, lagen = muurOnderhoud ? ' (1 laag)' : '';
      var regels = [], werk = 0;
      function post(bedrag, tekst) { if (bedrag > 0) { werk += bedrag; regels.push('• ' + tekst); } }
      var mk = g('s-muurkleur').value, pk = g('s-plafondkleur').value, og = g('s-ondergrond').value;
      var lf = g('s-lastig').checked ? 1 + S.lastigPct / 100 : 1;
      post(n('s-muur') * S.muur[mk] * f * lf, 'Muren sauzen ' + n('s-muur') + ' m² (' + MK[mk] + ')' + lagen);
      post(n('s-muur') * S.ondergrond[og], og === 'nieuw' ? 'Voorstrijken nieuw stucwerk' : 'Stuc herstellen en voorstrijken');
      post(n('s-plafond') * S.plafond[pk] * f * lf, 'Plafond sauzen ' + n('s-plafond') + ' m² (' + PK[pk] + ')' + lagen);
      var mengkleuren = (n('s-muur') > 0 && mk !== 'licht' && !muurOnderhoud ? 1 : 0) + (n('s-plafond') > 0 && pk !== 'wit' && !muurOnderhoud ? 1 : 0);
      post(mengkleuren * S.mengkleur, 'Verf op kleur gemengd: ' + mengkleuren + ' kleur(en), restant blijft bij jou voor bijwerken');
      post(n('s-gaten') * S.gatenRuimte, 'Gaten vullen: ' + n('s-gaten') + ' ruimte(s)');
      post(n('s-scheur') * S.scheurM, 'Haarscheuren: ' + n('s-scheur') + ' m');
      post(n('s-schade') * S.schadePlek, 'Herstelplekken: ' + n('s-schade'));
      // lakwerk: per laag, met kleur- en glanstoeslag over het lakwerk
      var lagen = S.lagen[lakAfw], lk = g('s-lakkleur').value, gl = g('s-glans').value;
      var lak = n('s-deur') * S.deurZijdeLaag[g('s-deurtype').value] + n('s-voordeur') * S.voordeurLaag + n('s-raam') * S.raamLaag + n('s-kozijn') * S.kozijnMLaag + n('s-vensterbank') * S.vensterbankMLaag +
                n('s-plint') * S.plintMLaag[g('s-plinttype').value] + n('s-radiator') * S.radiatorLaag;
      lak = lak * lagen;
      var lakToeslag = lak * (S.lakKleur[lk] + S.lakGlans[gl]);
      var korting = 0;
      S.lakStaffel.some(function (t) { if (lak >= t.vanaf) { korting = t.korting; return true; } return false; });
      if (lak > 0) {
        if (n('s-deur')) regels.push('• Binnendeuren: ' + n('s-deur') + ' zijde(n), ' + (g('s-deurtype').value === 'vlak' ? 'vlak' : 'met ramen/panelen'));
        if (n('s-voordeur')) regels.push('• Voordeur binnenzijde: ' + n('s-voordeur'));
        if (n('s-raam')) regels.push('• Binnenramen/dagramen: ' + n('s-raam'));
        if (n('s-kozijn')) regels.push('• Kozijnen binnen: ' + n('s-kozijn') + ' m');
        if (n('s-vensterbank')) regels.push('• Vensterbanken: ' + n('s-vensterbank') + ' m');
        if (n('s-plint')) regels.push('• Plinten: ' + n('s-plint') + ' m, ' + g('s-plinttype').options[g('s-plinttype').selectedIndex].text.toLowerCase());
        if (n('s-radiator')) regels.push('• Radiatoren: ' + n('s-radiator'));
        regels.push('• Lak: ' + g('s-lakkleur').options[g('s-lakkleur').selectedIndex].text.toLowerCase() + ', ' + gl);
        if (korting) regels.push('• Staffelkorting lakwerk: ' + Math.round(korting * 100) + '%');
        werk += (lak + lakToeslag) * (1 - korting);
      }
      if (regels.length && g('s-lastig').checked) regels.push('• Lastige ruimte: trapgat / schuine wanden / veel hoeken');
      var LAFW = { compleet: 'compleet, hechtprimer + 2 lagen, met garantie', standaard: 'standaard, 2 lagen zonder primer, zonder hechtgarantie', onderhoud: 'onderhoud, 1 laag, zonder garantie' };
      if (lak > 0) regels.push('• Lakwerk afwerking: ' + LAFW[lakAfw]);
      if (n('s-muur') + n('s-plafond') > 0) regels.push('• Sauswerk: ' + (muurOnderhoud ? 'onderhoud, 1 laag, zonder garantie' : '2 lagen, met garantie'));

      // samenvatting in de ingeklapte balken
      var KORT = { 's-muur': ['m² muur', 'm² muur'], 's-plafond': ['m² plafond', 'm² plafond'], 's-gaten': ['ruimte', 'ruimtes'], 's-scheur': ['m scheur', 'm scheuren'], 's-schade': ['plek', 'plekken'],
        's-deur': ['deurzijde', 'deurzijden'], 's-raam': ['raam', 'ramen'], 's-voordeur': ['voordeur', 'voordeuren'], 's-kozijn': ['m kozijn', 'm kozijn'],
        's-vensterbank': ['m vensterbank', 'm vensterbank'], 's-plint': ['m plint', 'm plinten'], 's-radiator': ['radiator', 'radiatoren'] };
      sc.querySelectorAll('details.cdet').forEach(function (d) {
        var delen = [];
        d.querySelectorAll('input[type=number]').forEach(function (inp) {
          var v = Number(inp.value), k = KORT[inp.id];
          if (v > 0 && k) delen.push(v + ' ' + (v === 1 ? k[0] : k[1]));
        });
        d.querySelector('[data-sum]').textContent = delen.length ? '· ' + delen.join(', ') : '';
      });

      var leeg = werk === 0;
      var m2 = n('s-muur') + n('s-plafond');
      var opstart = S.opstart.filter(function (t) { return m2 <= t.tot; })[0].prijs;
      var ritten = Math.max(1, Math.ceil(werk / S.werkPerDag));
      if (n('s-muur') > 0 && !muurOnderhoud) ritten += S.extraRitten[og];   // terugkomen na drogen van stuc / voorstrijk
      var excl = werk + opstart + ritten * S.ritPrijs;
      var note = 'incl. opstart (afplakken, afdekken, opruimen) en voorrijkosten voor ' + ritten + (ritten === 1 ? ' werkmoment' : ' werkmomenten') + ((n('s-muur') > 0 && !muurOnderhoud && S.extraRitten[og]) ? ' (incl. droogtijd stuc/voorstrijk)' : '');
      var btw = g('s-oud').checked ? S.btwLaag : S.btwHoog;
      var incl = Math.round(excl * (1 + btw) / 5) * 5;

      sInclOut.textContent = leeg ? '€ —' : '€ ' + sFmt(incl);
      sExclOut.textContent = leeg ? 'Vul hierboven in wat er geschilderd moet worden.' : '€ ' + sFmt(excl) + ' excl. ' + Math.round(btw * 100) + '% btw';
      sNote.textContent = leeg ? '' : note;

      var msg = ['Hallo Dennis, ik wil graag een vaste prijs voor schilderwerk binnen.', '', 'Overzicht via de calculator:'].concat(regels)
        .concat(['• Richtprijs: € ' + sFmt(incl) + ' incl. ' + Math.round(btw * 100) + '% btw', '', 'Foto\'s van de ruimte stuur ik hierna.']).join('\n');
      sWa.href = 'https://wa.me/' + sWa.getAttribute('data-nummer') + '?text=' + encodeURIComponent(msg);
    }
    sc.querySelectorAll('input, select').forEach(function (el) { el.addEventListener('input', sUpdate); el.addEventListener('change', sUpdate); });
    sUpdate();
  }

  // ---- Kit-calculator ----
  var calc = document.getElementById('kitcalc');
  if (!calc) return;

  var T = {
    voorrijkosten: 65,
    opslagPct: 10,
    btw: 0.21,
    oudeKitPerM: 9,           // oude kit verwijderen, per meter — het grootste deel van de tijd bij renovatie; null = optie verborgen
    drainVast: 55,            // RVS put meekitten (siliconen), vast per klus bij renovatie: afplakken, flens uitkrabben, rugvulling, schuin afstrijken
    drainNieuw: 30,           // zelfde zonder oude kit eruit (nieuwbouw)
    gootVast: 155,            // douchegoot / drain met 2poxy (3 jaar garantie): €55 arbeid + koker €100 (inkoop €80 × 1,25)
    gootNieuw: 130,           // zonder oude kit eruit: €30 arbeid + koker €100
    spoedVast: 65,            // start binnen 3 werkdagen na akkoord, vast per klus
    lastigPct: 25,            // veel hoeken / nissen / krap: toeslag op de arbeid (afgestemd op offerte 2026-0036)
    breedPct: 15,             // brede naden > 10 mm: iets meer afstrijkwerk, toeslag op de arbeid
    breedKokerFactor: 2.5,    // brede naden: ca. 2,5x zoveel kit
    breedRugPerM: 1,          // PE-rondsnoer (rugvulling), per meter
    siliconen: {
      reinigenPerM: 2,        // ontvetten / reinigen, per meter (nieuw tegelwerk: stof en cementsluier; bij renovatie zit het zware werk in oude kit eruit)
      kitPerM: [              // arbeid kitten (nieuwe kit erin), oplopende staffel: eerste 10 m, 10–20 m, daarboven
        { tot: 10, prijs: 7 },
        { tot: 20, prijs: 4.5 },
        { tot: Infinity, prijs: 3.5 }
      ],
      meterPerKoker: 8,
      kokerStandaard: 17.5,   // S100 wit / grijs / transparant (inkoop lager dan S70, verkoop gelijk gehouden)
      kokerKleur: 20,         // andere kleur uit het S100-palet
      kokerNeutraal: 20,      // S70 neutraal: natuursteen, betonlook, RVS (ook in kleur € 20)
      kleuren: 81             // aantal meerprijs-kleuren in het S100-palet
    },
    beglazing: {              // beglazingskit, één kleur
      reinigenPerM: 0,        // zit in oudeKitPerM (uitkrabben + ontvetten samen)
      oudeKitPerM: [          // oude, verharde kit uitsnijden én ontvetten — verreweg het meeste werk; scherpe staffel om met schilders te concurreren
        { tot: 10, prijs: 10 },
        { tot: 30, prijs: 8 },
        { tot: Infinity, prijs: 7 }
      ],
      kitPerM: [              // nieuwe kit erin: rechte, goed bereikbare naden
        { tot: 10, prijs: 5 },
        { tot: 20, prijs: 4 },
        { tot: Infinity, prijs: 3.5 }
      ],
      meterPerKoker: 8,
      kokerStandaard: 17.5,
      kokerKleur: 20,
      kleuren: 0              // beglazingskit: één kleur, geen palet
    },
    acryl: {
      reinigenPerM: 0,        // zit in de all-in meterprijs
      oudeKitPerM: 5,         // oude kit verwijderen, per meter
      kitPerM: [              // all-in per meter, oplopende staffel: grote meters zichtbaar goedkoper
        { tot: 10, prijs: 5 },
        { tot: 25, prijs: 4.5 },
        { tot: 60, prijs: 4 },
        { tot: Infinity, prijs: 3.5 }
      ],
      meterPerKoker: 10,
      kokerStandaard: 10,     // wit
      kokerKleur: 12.5,       // kleur / structuur — AANNAME, aanpassen
      hybrideKoker: 20,       // hybride (STP) kit voor werkende naden — AANNAME: 2× inkoop
      hybrideMeterPerKoker: 8,
      kleuren: 4
    },
    natuursteen: { kleuren: 27 },   // S70-palet (neutraal): alle kleuren € 20 per koker, zie kokerNeutraal
    vloer: {                  // vloernaden PVC, laminaat, parket, trap — neutrale vloersiliconen (S125)
      reinigenPerM: 0,        // zit in de meterprijs
      oudeKitPerM: 5,         // oude kit verwijderen, per meter
      kitPerM: [              // tussen acrylaat en sanitair: minder risico dan sanitair, wel primer en duurdere kit
        { tot: 10, prijs: 6 },
        { tot: 30, prijs: 5.5 },
        { tot: Infinity, prijs: 5 }
      ],
      primerPerM: 0.5,        // primer op de vloerkant (PVC, laminaat): materiaal + handeling
      meterPerKoker: 8,       // kleine naad, maar verlies bij korte stukken (trap)
      kokerStandaard: 12.5,   // wit / transparant grijs / transparant
      kokerKleur: 15,         // andere kleur uit het S125-palet — AANNAME
      kleuren: 45
    }
  };

  // Per soort klus: type kit, bereik, standaardwaarde, hulptekst en minimum (INCL. btw)
  var SOORT = {
    'douche of bad': { type: 'siliconen', min: 2, max: 40, start: 8,  minimum: 150, hint: 'Wastafel of toilet 2–3 m, douchehoek 4–6 m, met douchewand 11–14 m, complete badkamer 25–35 m' },
    'keuken':        { type: 'siliconen', min: 2, max: 16, start: 8,  minimum: 125, hint: 'Keukens doorgaans 6–12 m (aanrecht en spatwand)' },
    'beglazing':     { type: 'beglazing', min: 2, max: 50, start: 12, minimum: 125, hint: 'Per raam ca. 4–5 m, hele woning tot ca. 46 m. Prijs gaat uit van oude, verharde kit uitsnijden; bij nieuwe kozijnen of losse kit zet je het renovatie-vinkje uit' },
    'stucnaden':     { type: 'acryl',     min: 3, max: 120, start: 20, minimum: 100, hint: 'Plinten en plafondnaden lopen snel op: een hele woning is al gauw 60–100 m' },
    'vloer':         { type: 'vloer',     min: 3, max: 100, start: 25, minimum: 100, hint: 'Woonkamer 25–40 m langs de plinten, trap ca. 20–30 m (treden en stootborden)' }
  };

  var range = calc.querySelector('#meters');
  var soort = calc.querySelector('#soort');
  var kleurGroep = calc.querySelectorAll('input[name=kleur]');
  function kleurEl() { return calc.querySelector('input[name=kleur]:checked') || kleurGroep[0]; }
  var oudekit = calc.querySelector('#oudekit');
  var drain = calc.querySelector('#drain');
  var goot = calc.querySelector('#goot');
  var spoed = calc.querySelector('#spoed');
  var hybride = calc.querySelector('#hybride');
  var lastig = calc.querySelector('#lastig');
  var breed = calc.querySelector('#breed');
  var primer = calc.querySelector('#primer');
  var natuursteen = calc.querySelector('#natuursteen');
  if (T.oudeKitPerM == null) calc.querySelector('[data-opt=oudekit]').hidden = true;
  if (T.drainVast == null) calc.querySelector('[data-opt=drain]').hidden = true;
  // labels tonen het meerbedrag zoals het in de richtprijs komt (incl. opslag en btw, afgerond op €5)
  function meer(v) { return Math.round(v * (1 + T.opslagPct / 100) * (1 + T.btw) / 5) * 5; }
  calc.querySelectorAll('[data-prijs]').forEach(function (el) {
    var v = T[el.getAttribute('data-prijs')];
    if (v != null) el.textContent = '+ ca. € ' + meer(v);
  });
  var mOut = calc.querySelector('[data-m]');
  var inclOut = calc.querySelector('[data-incl]');
  var exclOut = calc.querySelector('[data-excl]');
  var wa = calc.querySelector('[data-wa]');
  var nummer = wa.getAttribute('data-nummer');
  var minOut = calc.querySelector('[data-min]');
  var maxOut = calc.querySelector('[data-max]');
  var hintOut = calc.querySelector('[data-hint]');
  var gekozen = calc.querySelector('[data-gekozen]');

  var aantalOut = calc.querySelector('[data-aantal]');
  var meer = calc.querySelector('#meerkleur');
  function huidig() { return SOORT[soort.value] || SOORT['douche of bad']; }
  // toeslag-optie (zelfde % arbeid), tekst per soort klus
  var LASTIG = {
    'douche of bad': ['Veel hoeken, nissen of krap (douchecabine, ombouw)', 'veel hoeken/nissen/krap'],
    'keuken': ['Veel hoeken of slecht bereikbaar (hoekopstelling, nissen)', 'veel hoeken/slecht bereikbaar'],
    'beglazing': ['Werken op hoogte (bovenramen, bovenverdieping, ladder)', 'werken op hoogte'],
    'stucnaden': ['Werken op hoogte (trapgat, plafond boven 3 m)', 'werken op hoogte'],
    'vloer': ['Trap of veel korte stukken (treden, stootborden, deuropeningen)', 'trap/veel korte stukken']
  };
  var lastigTxt = calc.querySelector('[data-lastig]');
  function lastigInfo() { return LASTIG[soort.value] || LASTIG['douche of bad']; }

  // kleurstalen van één palet tonen en terug naar de eerste (standaard)kleur
  function showPalet(type) {
    calc.querySelectorAll('.sw').forEach(function (l) { l.hidden = l.getAttribute('data-type') !== type; });
    var eerste = calc.querySelector('.sw[data-type=' + type + '] input');
    if (eerste) eerste.checked = true;
    gekozen.textContent = '';
    meer.open = false;
    var k = T[type].kleuren;
    aantalOut.textContent = (type === 'natuursteen' ? 'neutrale kit · ' : 'meerprijs · ') + k + (k === 1 ? ' kleur' : ' kleuren');
    meer.hidden = k === 0;
  }
  function applySoort() {
    var c = huidig();
    range.min = c.min; range.max = c.max; range.value = c.start;
    minOut.textContent = c.min + ' m';
    maxOut.textContent = c.max + ' m';
    hintOut.textContent = c.hint;
    showPalet(c.type);
    // drain/put alleen zinvol bij douche of bad
    calc.querySelector('[data-opt=drain]').hidden = (T.drainVast == null) || c.type !== 'siliconen' || soort.value !== 'douche of bad';
    calc.querySelector('[data-opt=goot]').hidden = soort.value !== 'douche of bad';
    calc.querySelector('[data-opt=hybride]').hidden = c.type !== 'acryl';
    calc.querySelector('[data-opt=primer]').hidden = c.type !== 'vloer';
    calc.querySelector('[data-opt=natuursteen]').hidden = c.type !== 'siliconen';
    natuursteen.checked = false;
    primer.checked = c.type === 'vloer';
    lastigTxt.textContent = lastigInfo()[0];
    hybride.checked = false;
    if (soort.value !== 'douche of bad') { drain.checked = false; goot.checked = false; }
    spoed.checked = false;
    breed.checked = false;
    // oude kit verwijderen: standaard aan bij siliconen en beglazing, uit bij acryl
    oudekit.checked = c.type === 'siliconen' || c.type === 'beglazing';
  }

  var extrasOut = calc.querySelector('[data-extras]');
  var EXTRA_KORT = { drain: 'RVS put', goot: 'douchegoot', breed: 'brede naden', hybride: 'hybride kit', spoed: 'spoed' };
  function extrasSamenvatting() {
    var d = [];
    Object.keys(EXTRA_KORT).forEach(function (k) { var el = calc.querySelector('#' + k); var wrap = calc.querySelector('[data-opt=' + k + ']'); if (el && el.checked && wrap && !wrap.hidden) d.push(EXTRA_KORT[k]); });
    extrasOut.textContent = d.length ? '· ' + d.join(', ') : '';
  }

  function fmt(n) { return n.toLocaleString('nl-NL'); }

  function update() {
    var m = Number(range.value);
    var c = huidig(); var K = T[c.type];
    // oplopende staffel: elke meter tegen het tarief van zijn eigen schijf (geen sprongen); vast tarief mag ook
    function staffel(meters, tarieven) {
      if (!Array.isArray(tarieven)) return tarieven * meters;
      var tot = 0, vorige = 0;
      tarieven.forEach(function (t) {
        var grens = Math.min(meters, t.tot);
        if (grens > vorige) tot += (grens - vorige) * t.prijs;
        vorige = Math.max(vorige, grens);
      });
      return tot;
    }
    var hyb = c.type === 'acryl' && hybride.checked;
    var kokers = Math.max(1, Math.ceil(m * (breed.checked ? T.breedKokerFactor : 1) / (hyb ? K.hybrideMeterPerKoker : K.meterPerKoker)));
    var kleurExtra = !!kleurEl().getAttribute('data-extra');
    var neutraal = c.type === 'siliconen' && natuursteen.checked;
    var materiaal = kokers * (hyb ? K.hybrideKoker : (neutraal ? Math.max(K.kokerNeutraal, kleurExtra ? K.kokerKleur : 0) : (kleurExtra ? K.kokerKleur : K.kokerStandaard)));
    var oudePerM = K.oudeKitPerM != null ? K.oudeKitPerM : T.oudeKitPerM;
    var arbeid = K.reinigenPerM * m + staffel(m, K.kitPerM) + ((oudePerM != null && oudekit.checked) ? staffel(m, oudePerM) : 0);
    if (lastig.checked) arbeid *= 1 + T.lastigPct / 100;
    if (breed.checked) { arbeid *= 1 + T.breedPct / 100; arbeid += T.breedRugPerM * m; }
    if (c.type === 'vloer' && primer.checked) arbeid += K.primerPerM * m;
    var sub = arbeid + materiaal + T.voorrijkosten;
    var reno = T.oudeKitPerM != null && oudekit.checked;
    if (T.drainVast != null && drain.checked) sub += reno ? T.drainVast : T.drainNieuw;
    if (goot.checked) sub += reno ? T.gootVast : T.gootNieuw;
    if (spoed.checked) sub += T.spoedVast;
    var excl = sub * (1 + T.opslagPct / 100);
    var incl = excl * (1 + T.btw);
    if (incl < c.minimum) { incl = c.minimum; excl = c.minimum / (1 + T.btw); }
    incl = Math.round(incl / 5) * 5;
    excl = Math.round(excl);

    mOut.textContent = m + ' m';
    extrasSamenvatting();
    inclOut.textContent = '€ ' + fmt(incl);
    exclOut.textContent = '€ ' + fmt(excl) + ' excl. 21% btw · incl. materiaal en voorrijkosten';

    var extras = [];
    if (T.oudeKitPerM != null && oudekit.checked) extras.push('oude kit verwijderen');
    if (T.drainVast != null && drain.checked) extras.push('RVS put meekitten');
    if (goot.checked) extras.push('douchegoot/drain in 2poxy (3 jaar garantie)');
    if (spoed.checked) extras.push('spoed: start binnen 3 werkdagen');
    if (hyb) extras.push('werkende naden met hybride kit');
    if (neutraal) extras.push('natuursteen/betonlook/RVS: neutrale kit');
    if (lastig.checked) extras.push(lastigInfo()[1]);
    if (breed.checked) extras.push('brede naden > 10 mm (rugvulling)');
    if (c.type === 'vloer' && primer.checked) extras.push('primer op de vloerkant');
    var SOORTNAAM = { 'douche of bad': 'Douche of bad', 'keuken': 'Keuken', 'beglazing': 'Beglazing', 'stucnaden': 'Stucnaden en plinten', 'vloer': 'Vloernaden (PVC, laminaat, trap)' };
    var regels = [
      'Hallo Dennis, ik wil graag een vaste prijs voor kitwerk.',
      '',
      'Overzicht via de kit-calculator:',
      '• Klus: ' + (SOORTNAAM[soort.value] || soort.value),
      '• Meters: ca. ' + m + ' m',
      '• Kleur: ' + kleurEl().value
    ];
    extras.forEach(function (x) { regels.push('• Extra: ' + x); });
    regels.push('• Richtprijs: € ' + fmt(incl) + ' incl. btw');
    regels.push('', 'Foto\'s (overzicht + close-ups) stuur ik hierna.');
    var msg = regels.join('\n');
    wa.href = 'https://wa.me/' + nummer + '?text=' + encodeURIComponent(msg);
  }

  range.addEventListener('input', update);
  soort.addEventListener('change', function () { applySoort(); update(); });
  kleurGroep.forEach(function (r) {
    r.addEventListener('change', function () {
      // naam van de gekozen meerprijs-kleur tonen in de uitklapbalk; leeg bij standaardkleur
      gekozen.textContent = r.getAttribute('data-extra') ? '· ' + r.value : '';
      update();
    });
  });
  oudekit.addEventListener('change', update);
  drain.addEventListener('change', update);
  goot.addEventListener('change', update);
  spoed.addEventListener('change', update);
  hybride.addEventListener('change', update);
  lastig.addEventListener('change', update);
  breed.addEventListener('change', update);
  primer.addEventListener('change', update);
  natuursteen.addEventListener('change', function () { showPalet(natuursteen.checked ? 'natuursteen' : huidig().type); update(); });
  applySoort();
  update();
})();

/* galerij: klik opent de klus groot, met verhaal en richtprijs-knop */
(function () {
  var d = document;
  var figs = d.querySelectorAll('.gal.carrousel figure');
  if (!figs.length) return;
  var m = d.createElement('div');
  m.className = 'glb';
  m.innerHTML = '<div class="glb-achter"></div><div class="glb-kaart" role="dialog" aria-label="Klus bekijken">' +
    '<button class="glb-x" type="button" aria-label="Sluiten">&times;</button>' +
    '<figure class="glb-foto"><img alt=""></figure>' +
    '<div class="glb-tekst"><span class="glb-label">Echt werk van Vakfijn</span><h3></h3><p class="glb-verhaal"></p>' +
    '<p class="glb-slot">Zoiets ook bij jou? Binnen 10 seconden weet je waar je aan toe bent \u2014 en op twee foto\u2019s krijg je dezelfde werkdag een vaste prijs.</p>' +
    '<div class="glb-acties"><a class="btn btn-goud" href="#calc">Bereken je richtprijs</a>' +
    '<a class="btn btn-lijn glb-wa" data-wa href="https://wa.me/31639784959?text=' + encodeURIComponent('Hoi Dennis, ik zag jullie werk op de site. Ik heb iets vergelijkbaars \u2014 foto\u2019s volgen.') + '" target="_blank" rel="noopener">Stuur je eigen foto\u2019s</a></div></div>' +
    '</div>';
  d.body.appendChild(m);
  var img = m.querySelector('.glb-foto img'), kop = m.querySelector('.glb-kaart h3'), verhaal = m.querySelector('.glb-verhaal');
  function dicht() { m.classList.remove('open'); d.body.style.overflow = ''; }
  m.querySelector('.glb-achter').addEventListener('click', dicht);
  m.querySelector('.glb-x').addEventListener('click', dicht);
  m.querySelector('.glb-acties a[href="#calc"]').addEventListener('click', dicht);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') dicht(); });
  figs.forEach(function (f) {
    function open_() {
      var bron = f.querySelector('img');
      img.src = bron.currentSrc || bron.src; img.alt = bron.alt || '';
      var t = f.querySelector('.gtit'); var i = f.querySelector('.ginfo');
      kop.textContent = t ? t.textContent.replace(/\+\s*$/, '').trim() : '';
      verhaal.textContent = i ? i.textContent.trim() : '';
      m.classList.add('open'); d.body.style.overflow = 'hidden';
    }
    f.addEventListener('click', open_);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open_(); } });
  });
})();

/* WhatsApp-keuzemenu: generieke knoppen krijgen eerst een kort onderwerp-menu */
(function () {
  var NR = '31639784959';
  var OPTIES = [
    ['Kitrand zwart of los', 'badkamer of douche', "Hoi, de kitrand in mijn badkamer of douche is zwart of laat los. Graag een offerte. Foto's volgen."],
    ['Lekkage of kapotte kit', 'liefst snel geholpen', "Hoi, ik heb een lekkage of kapotte kitrand en wil snel geholpen worden. Foto's volgen."],
    ['Nieuwbouw of renovatie afkitten', 'badkamer, keuken of hele woning', "Hoi, ik wil nieuw werk laten afkitten (nieuwbouw of renovatie). Graag een offerte. Foto's volgen."],
    ['Keukenblad', 'naad tussen blad en wand', "Hoi, de kitnaad van mijn keukenblad moet vervangen worden. Graag een offerte. Foto's volgen."],
    ['Beglazing of kozijnen', 'kit langs het glas', "Hoi, de beglazingskit van mijn ramen of kozijnen moet vervangen worden. Graag een offerte. Foto's volgen."],
    ['Vloer, plinten of stucnaden', 'ook PVC en laminaat', "Hoi, ik wil vloernaden, plinten of stucnaden laten kitten. Graag een offerte. Foto's volgen."],
    ['Iets anders', 'vertel het in je bericht', "Hoi, ik wil graag een offerte van Vakfijn. Foto's volgen."]
  ];
  var doelen = [].filter.call(document.querySelectorAll('a[href*="wa.me/' + NR + '"]'), function (a) {
    if (a.hasAttribute('data-wa')) return false;
    var t = decodeURIComponent(a.href);
    return t.indexOf('offerte van Vakfijn') > -1 || t.indexOf('foto-offerte voor kitwerk') > -1 || t.indexOf('foto-offerte van Vakfijn') > -1;
  });
  if (!doelen.length) return;
  var wam = document.createElement('div');
  wam.className = 'wam';
  wam.innerHTML = '<div class="wamachter"></div><div class="wamkaart" role="dialog" aria-label="Waar gaat het om?">' +
    '<button class="wamx" type="button" aria-label="Sluiten">&times;</button>' +
    '<h3>Waar gaat het om?</h3><p class="wamsub">Eén tik — dan opent WhatsApp met je bericht al klaar.</p>' +
    OPTIES.map(function (o, i) { return '<button class="wamopt" type="button" data-i="' + i + '"><b>' + o[0] + '</b><small>' + o[1] + '</small></button>'; }).join('') +
    '</div>';
  document.body.appendChild(wam);
  function dicht() { wam.classList.remove('open'); }
  wam.querySelector('.wamachter').addEventListener('click', dicht);
  wam.querySelector('.wamx').addEventListener('click', dicht);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dicht(); });
  wam.querySelectorAll('.wamopt').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = OPTIES[Number(b.getAttribute('data-i'))];
      window.open('https://wa.me/' + NR + '?text=' + encodeURIComponent(o[2]), '_blank', 'noopener');
      dicht();
    });
  });
  doelen.forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); wam.classList.add('open'); });
  });
})();


/* reviewbalk voedt zichzelf uit /reviews.json */
(function () {
  var bar = document.querySelector('.reviewbar');
  if (!bar) return;
  fetch('reviews.json').then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.score) return;
    var a = bar.querySelector('.feiten3 a');
    if (a) {
      a.innerHTML = '<span class="fs-ster" aria-hidden="true">★★★★★</span><span class="fs-tekst"><b>' + j.score + '</b><small>op ' + j.bron + ' · ' + j.aantal + ' reviews</small></span>';
    }
    if (j.quotes && j.quotes.length && (a || document.getElementById('reviewplek'))) {
      var q = document.createElement('div');
      q.className = 'reviewquote';
      q.innerHTML = '<span class="q on"></span>';
      (document.getElementById('reviewplek') || bar).appendChild(q);
      var el = q.querySelector('.q'), i = 0;
      function toon() {
        el.innerHTML = '“' + j.quotes[i].t + '”<span class="wie">★★★★★ · ' + (j.quotes[i].wie || j.bron) + ' · ' + j.bron + '</span>';
      }
      toon();
      if (j.quotes.length > 1) setInterval(function () {
        el.classList.remove('on');
        setTimeout(function () { i = (i + 1) % j.quotes.length; toon(); el.classList.add('on'); }, 500);
      }, 8000);
    }
  }).catch(function () {});
})();


/* proef: tekst-animaties bij scrollen + zwevende WhatsApp-knop */
(function start() {
  var d = document, w = window;
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', start); return; }
  var rust = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!rust && 'IntersectionObserver' in w) {
    var els = [].slice.call(d.querySelectorAll('.sec .wrap > *'));
    els.forEach(function (el) {
      if (el.closest('.strook')) return;
      var r = el.getBoundingClientRect();
      if (r.top < w.innerHeight * 0.85) return; // al in beeld bij laden: niet verstoppen
      if (r.height > w.innerHeight * 0.7) return; // hoge blokken niet verstoppen
      el.classList.add('op');
    });
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add('zicht'); io.unobserve(it.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    d.querySelectorAll('.op').forEach(function (el) { io.observe(el); });
    setTimeout(function () { d.querySelectorAll('.op:not(.zicht)').forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < w.innerHeight) el.classList.add('zicht'); }); }, 4000);
  }
  var wa = d.getElementById('waZwevend');
  if (wa) {
    var rijst = false;
    function stand() { wa.classList.toggle('toon', w.scrollY > w.innerHeight * 0.6); rijst = false; }
    w.addEventListener('scroll', function () { if (!rijst) { rijst = true; requestAnimationFrame(stand); } }, { passive: true });
    stand();
    if (w.matchMedia('(hover: hover)').matches && !rust) {
      wa.addEventListener('mousemove', function (e) {
        var r = wa.getBoundingClientRect();
        wa.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.35).toFixed(1) + 'px');
        wa.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px');
      });
      wa.addEventListener('mouseleave', function () { wa.style.setProperty('--mx', '0px'); wa.style.setProperty('--my', '0px'); });
    }
  }
})();


/* slot-naad tekent zichzelf bij in beeld komen */
(function () {
  var els = document.querySelectorAll('.slot');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(els, function (e) { e.classList.add('zicht'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('zicht'); io.unobserve(en.target); } });
  }, { threshold: 0.3 });
  Array.prototype.forEach.call(els, function (e) { io.observe(e); });
})();


/* kaart-animatie bij in beeld komen */
(function () {
  var els = document.querySelectorAll('.kaart-licht');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(els, function (e) { e.classList.add('zicht'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('zicht'); io.unobserve(en.target); } });
  }, { threshold: 0.25 });
  Array.prototype.forEach.call(els, function (e) { io.observe(e); });
})();


/* header: blijft plakken, weg bij omlaag scrollen, terug bij omhoog */
(function () {
  var nav = document.querySelector('header.nav');
  if (!nav) return;
  var vorige = 0, bezig = false;
  function stand() {
    var y = window.scrollY;
    nav.classList.toggle('vast', y > 40);
    if (y > 500 && y > vorige + 4) nav.classList.add('weg');
    if (y < vorige - 4) nav.classList.remove('weg');
    vorige = y; bezig = false;
  }
  window.addEventListener('scroll', function () { if (!bezig) { bezig = true; requestAnimationFrame(stand); } }, { passive: true });
  stand();
})();


/* overzichtelijke rekenhulp (zelfde tarieven als altijd) */
(function(){
  var d = document;
  var calc = d.getElementById('rekenhulp-app');
  if (calc) {
    var T = { voorrijkosten: 65, opslagPct: 10, btw: 0.21, oudeKitPerM: 9, drainVast: 55, drainNieuw: 30, gootVast: 155, gootNieuw: 130, spoedVast: 65, lastigPct: 25, breedPct: 15, breedKokerFactor: 2.5, breedRugPerM: 1,
      siliconen: { reinigenPerM: 2, kitPerM: [{ tot: 10, prijs: 7 }, { tot: 20, prijs: 4.5 }, { tot: Infinity, prijs: 3.5 }], meterPerKoker: 8, koker: 17.5 },
      beglazing: { reinigenPerM: 0, oudeKitPerM: [{ tot: 10, prijs: 10 }, { tot: 30, prijs: 8 }, { tot: Infinity, prijs: 7 }], kitPerM: [{ tot: 10, prijs: 5 }, { tot: 20, prijs: 4 }, { tot: Infinity, prijs: 3.5 }], meterPerKoker: 8, koker: 17.5 },
      acryl: { reinigenPerM: 0, oudeKitPerM: 5, kitPerM: [{ tot: 10, prijs: 5 }, { tot: 25, prijs: 4.5 }, { tot: 60, prijs: 4 }, { tot: Infinity, prijs: 3.5 }], meterPerKoker: 10, koker: 10 },
      vloer: { reinigenPerM: 0, oudeKitPerM: 5, kitPerM: [{ tot: 10, prijs: 6 }, { tot: 30, prijs: 5.5 }, { tot: Infinity, prijs: 5 }], primerPerM: 0.5, meterPerKoker: 8, koker: 12.5 }
    };
    var SOORT = {
      'douche of bad': { type: 'siliconen', product: 'S100 — schimmelwerende sanitairkit', min: 2, max: 40, start: 8, minimum: 150, hint: '', lastig: 'Veel hoeken, nissen of krap (douchecabine, ombouw)' },
      'keuken': { type: 'siliconen', product: 'S100 — schimmelwerende sanitairkit', min: 2, max: 16, start: 8, minimum: 125, hint: 'Keukens doorgaans 6 tot 12 m (aanrecht en spatwand).', lastig: 'Veel hoeken of slecht bereikbaar' },
      'beglazing': { type: 'beglazing', product: 'neutrale beglazingskit', min: 2, max: 50, start: 12, minimum: 125, hint: 'Per raam ongeveer 4 tot 5 m, een hele woning tot zo\'n 46 m.', lastig: 'Werken op hoogte (bovenramen, ladder)' },
      'stucnaden': { type: 'acryl', product: 'overschilderbare acrylaatkit', min: 3, max: 120, start: 20, minimum: 100, hint: 'Plinten en plafondnaden lopen snel op: een hele woning is al gauw 60 tot 100 m.', lastig: 'Werken op hoogte (trapgat, plafond boven 3 m)' },
      'vloer': { type: 'vloer', product: 'S125 — elastische vloerkit', min: 3, max: 100, start: 25, minimum: 100, hint: 'Woonkamer 25 tot 40 m langs de plinten, trap ongeveer 20 tot 30 m.', lastig: 'Trap of veel korte stukken' }
    };
    var q = function (s) { return calc.querySelector(s); };
    var soort = q('#soort'), meters = q('#meters'), oudekit = q('#oudekit'), lastig = q('#lastig'), spoed = q('#spoed'), breedN = q('#breed'), drain = q('#drain'), goot = q('#goot');
    var fmt = function (n) { return n.toLocaleString('nl-NL'); };
    var meer = function (v) { return Math.round(v * (1 + T.opslagPct / 100) * (1 + T.btw) / 5) * 5; };
    calc.querySelectorAll('[data-prijs]').forEach(function (el) { el.textContent = '+ ca. € ' + meer(T[el.getAttribute('data-prijs')]); });
    function staffel(m, t) {
      if (!Array.isArray(t)) return t * m;
      var tot = 0, vor = 0;
      t.forEach(function (s) { var g = Math.min(m, s.tot); if (g > vor) tot += (g - vor) * s.prijs; vor = Math.max(vor, g); });
      return tot;
    }
    function huidig() { return SOORT[soort.value] || SOORT['douche of bad']; }
    function kiesSoort() {
      var c = huidig();
      meters.min = c.min; meters.max = c.max; meters.value = c.start;
      q('[data-min]').textContent = c.min + ' m'; q('[data-max]').textContent = c.max + ' m';
      q('[data-hint]').textContent = c.hint; q('[data-lastig]').textContent = c.lastig;
      var bad = soort.value === 'douche of bad';
      q('[data-opt=drain]').hidden = !bad; q('[data-opt=goot]').hidden = !bad;
      if (!bad) { drain.checked = false; goot.checked = false; }
      var nsOpt = q('[data-opt=ns]');
      if (nsOpt) { var sil = c.type === 'siliconen'; nsOpt.hidden = !sil; if (!sil && q('#natuursteen')) q('#natuursteen').checked = false; }
      oudekit.checked = c.type === 'siliconen' || c.type === 'beglazing';
      reken();
    }
    function reken() {
      var m = Number(meters.value), c = huidig(), K = T[c.type];
      var kokers = Math.max(1, Math.ceil(m * (breedN.checked ? T.breedKokerFactor : 1) / K.meterPerKoker));
      var materiaal = kokers * K.koker;
      var oudePerM = K.oudeKitPerM != null ? K.oudeKitPerM : T.oudeKitPerM;
      var arbeid = K.reinigenPerM * m + staffel(m, K.kitPerM) + (oudekit.checked ? staffel(m, oudePerM) : 0);
      if (lastig.checked) arbeid *= 1 + T.lastigPct / 100;
      if (breedN.checked) { arbeid *= 1 + T.breedPct / 100; arbeid += T.breedRugPerM * m; }
      if (c.type === 'vloer') arbeid += K.primerPerM * m;
      var sub = arbeid + materiaal + T.voorrijkosten;
      if (drain.checked) sub += oudekit.checked ? T.drainVast : T.drainNieuw;
      if (goot.checked) sub += oudekit.checked ? T.gootVast : T.gootNieuw;
      if (spoed.checked) sub += T.spoedVast;
      var incl = sub * (1 + T.opslagPct / 100) * (1 + T.btw);
      if (incl < c.minimum) incl = c.minimum;
      incl = Math.round(incl / 5) * 5;
      var ns = q('#natuursteen') && q('#natuursteen').checked;
      var product = ns ? 'neutrale kit voor natuursteen en RVS' : (c.product || '');
      var pr = q('[data-product]'); if (pr) pr.textContent = product;
      q('[data-m]').textContent = fmt(m) + ' m';
      q('[data-incl]').textContent = '€ ' + fmt(incl);
      var extra = [];
      if (oudekit.checked) extra.push('oude kit eruit');
      if (lastig.checked) extra.push(c.lastig.toLowerCase());
      if (breedN.checked) extra.push('brede naden');
      if (drain.checked) extra.push('RVS put');
      if (goot.checked) extra.push('douchegoot');
      if (spoed.checked) extra.push('spoed');
      var kleurSel = q('#kleur');
      if (kleurSel && kleurSel.value !== 'standaard wit') extra.push('kleur: ' + kleurSel.value);
      var tekst = ['Hoi Dennis, ik wil graag een vaste prijs voor kitwerk.', '', 'Via de rekenhulp:', '• Soort: ' + soort.options[soort.selectedIndex].text, '• Product: ' + product, '• Meters: ' + fmt(m) + ' m']
        .concat(extra.length ? ['• Extra: ' + extra.join(', ')] : []).concat(['• Richtprijs: € ' + fmt(incl) + ' incl. btw', '', 'Foto\'s stuur ik hierna.']).join('\n');
      q('[data-wa]').href = 'https://wa.me/31639784959?text=' + encodeURIComponent(tekst);
    }
    soort.addEventListener('change', kiesSoort);
    calc.querySelectorAll('input, #kleur').forEach(function (el) { el.addEventListener('input', reken); el.addEventListener('change', reken); });
    var hash = (location.hash || '').replace('#', '');
    var vanHash = { badkamer: 'douche of bad', keuken: 'keuken', beglazing: 'beglazing', vloer: 'vloer' }[hash];
    if (vanHash) soort.value = vanHash;
    kiesSoort();
  }
})();


/* weetjes-lampje: wint vertrouwen, wijst naar de planner */
(function () {
  var d = document;
  if (!d.body.classList.contains('met-lampje')) return;
  var SETS = {
    kit: [
      'Sanitairkit heeft zo\u2019n 24 uur nodig om uit te harden. De douche gebruik je dus pas de volgende dag.',
      'Schimmel onder oude kit komt terug als je eroverheen kit. Daarom haal ik oude kit volledig weg en ontvet ik de naad.',
      'Kit hoort aan twee kanten te hechten, niet aan drie. Daarom gaat er in een diepe naad eerst rugvulling.',
      'Siliconenkit is niet overschilderbaar. Waar verf overheen komt, hoort acrylaat of een hybride kit.',
      'Een badrand kit ik met het bad vol water. Zo scheurt de naad niet als het bad later vol staat.',
      'Goed aangebrachte sanitairkit gaat bij normaal gebruik en ventilatie 5 tot 10 jaar mee.',
      'Wist je dat een complete badkamer al gauw 25 tot 30 meter kitnaad heeft? Douchehoek, bad, wastafel, toilet en de vloerranden tellen snel op.'
    ],
    speciaal: [
      'Een brandwerende voeg werkt alleen als systeem: kit, rugvulling en voegdiepte horen bij elkaar. Daarom begint brandwerend kitwerk altijd met een opname.',
      'Gevel- en dilatatievoegen bewegen het hele jaar door. De voegbreedte bepaalt welke kit erin mag \u2014 te smal of te breed en de voeg scheurt.',
      'In grootkeukens gelden HACCP-eisen: daar hoort kit die tegen intensieve reiniging, vet en hoge temperaturen kan.',
      'Zwembadkit moet tegen chloor en constante vochtbelasting kunnen. Gewone sanitairkit laat daar snel los.',
      'Bij bedrijfsvloeren vangt een elastische voeg de werking van de vloer op. Hard voegsel breekt er juist uit.'
    ],
    zakelijk: [
      'Kitwerk in winkels, horeca en kantoren plan ik in overleg buiten openingstijden. Zo blijft de zaak gewoon open.',
      'Voor verhuurders: een complete badkamer opnieuw afkitten past vaak precies tussen twee huurders in.',
      'Degene die de offerte maakt, voert het werk ook uit. E\u00e9n aanspreekpunt, van eerste foto tot oplevering.',
      'Voor tegelzetters, keukenmonteurs en aannemers kit ik projecten af als vaste afkitpartner \u2014 jij levert op, ik maak het dicht.'
    ],
    schilder: [
      'Siliconenkit is niet overschilderbaar. Daarom zet ik langs plinten en aftimmerwerk overschilderbare acrylaatkit.',
      'Goed schilderwerk zit in de voorbereiding: schuren, ontvetten en plamuren bepalen het eindresultaat, niet de laatste laag.',
      'Zacht hout bij een verfblaar is houtrot in wording. Vroeg aanpakken scheelt een heel kozijn.'
    ],
    timmer: [
      'Een valdorpel sluit de kier onder de deur pas echt als hij strak is ingefreesd, niet opgeschroefd.',
      'Renovatiestrips in het kozijn zijn de snelste tochtwering die er is \u2014 direct merkbaar in comfort.',
      'Houtrot stopt niet vanzelf. Aangetast hout eruit, verduurzamen en pas daarna afwerken.'
    ],
    isolatie: [
      'Isoleren zonder luchtdichte afwerking kan vocht in de constructie trekken. Daarom hoort bij PIR tegen het dak een nette dampremmende laag.',
      'Massieve muren isoleer je dampopen, zodat vocht kan blijven drogen en niet opgesloten raakt.',
      'Isolatie werkt pas als ook de kieren dicht zijn. Daarom combineer ik isoleren met tochtwering en afkitten.'
    ]
  };
  var naam = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'index';
  var KEUZE = { 'index': 'kit', 'kitwerk': 'kit', 'kitter-nijmegen': 'kit', 'kitter-arnhem': 'kit', 'kitter-betuwe': 'kit', 'speciaal-kitwerk': 'speciaal', 'zakelijk': 'zakelijk', 'schilderwerk': 'schilder', 'timmerwerk': 'timmer', 'isolatie': 'isolatie' };
  var WEETJES = SETS[KEUZE[naam]] || SETS.kit;
  var i = Math.floor(Math.random() * WEETJES.length);
  var el = d.createElement('div');
  el.className = 'lampje';
  el.innerHTML = '<span class="lamp-chip" aria-hidden="true">Wist je dit?</span>' +
    '<button class="lamp-knop" type="button" aria-expanded="false" aria-label="Weetje van de vakman">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.7.55 1.1 1.2 1.2 2h5.2c.1-.8.5-1.45 1.2-2A6.5 6.5 0 0 0 12 2.5Z"/><path class="voet" d="M9.8 19h4.4M10.6 21.3h2.8"/></svg></button>' +
    '<div class="lamp-kaart" hidden><button class="lamp-x" type="button" aria-label="Sluiten">&times;</button>' +
    '<span class="lamp-label">Weetje</span><p class="lamp-tekst"></p>' +
    '<div class="lamp-acties"><button class="lamp-volgende" type="button">Nog een weetje</button>' +
    '<a class="btn btn-goud lamp-plan" href="/plan">Plan direct een dagdeel</a></div></div>';
  d.body.appendChild(el);
  var knop = el.querySelector('.lamp-knop'), kaart = el.querySelector('.lamp-kaart'), tekst = el.querySelector('.lamp-tekst');
  function toon() { tekst.textContent = WEETJES[i % WEETJES.length]; }
  toon();
  function zet(open) {
    kaart.hidden = !open;
    knop.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.classList.toggle('open', open);
    el.classList.add('chip-weg');
  }
  knop.addEventListener('click', function () { zet(kaart.hidden); });
  el.querySelector('.lamp-x').addEventListener('click', function () { zet(false); });
  el.querySelector('.lamp-volgende').addEventListener('click', function () { i++; toon(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  d.addEventListener('click', function (e) { if (!el.contains(e.target)) zet(false); });
  // verschijnt na een stukje scrollen; chipje verdwijnt vanzelf
  var w = window, rees = false, chipTimer = 0;
  function stand() {
    var zichtbaar = w.scrollY > w.innerHeight * 0.35;
    if (zichtbaar && !el.classList.contains('toon') && !chipTimer) {
      chipTimer = setTimeout(function () { el.classList.add('chip-weg'); }, 9000);
    }
    el.classList.toggle('toon', zichtbaar);
    rees = false;
  }
  w.addEventListener('scroll', function () { if (!rees) { rees = true; requestAnimationFrame(stand); } }, { passive: true });
  stand();
})();


/* zwevende kleurenkaart: S100-waaier, of neutrale kit bij natuursteen/RVS */
(function () {
  var d = document;
  var triggers = d.querySelectorAll('[data-kleurkaart]');
  if (!triggers.length) return;
  var GLANS = [
    ['Transparant','C00','trans'],['Wit','C01','#F4F3EE'],['Sneeuwwit','C116','#FAFAF7'],['Voegwit','C69','#F0EEE6'],
    ['Oudwit','C51','#EDE8DB'],['Grijswit','C70','#E6E4DC'],['Jasmijn','C08','#E9E3D0'],['Pergamon','C84','#E5DCCD'],
    ['Natura','C55','#E0D6C2'],['Vanillebeige','C1107','#E7DCBE'],['Melba','C1169','#E3D2B8'],['Bahamabeige','C10','#D9C9AC'],
    ['Strandbeige','C1106','#D5C3A4'],['Zandbeige','C6672','#CFBD9E'],['Sahara','C103','#C9B48D'],['Bali','C21','#D9CFC0'],
    ['Anemoon','C22','#D8CCC4'],['Bermuda','C25','#CBD3CE'],['Mint','C40','#BFD2C4'],['Mosgroen','C11','#7E8A6A'],
    ['Curry','C19','#C9A24B'],['Caramel','C09','#B98A54'],['Cotto','C75','#B06E4A'],['Vuurrood','C35','#B33A2B'],
    ['Robijnrood','C59','#8E2F38'],['Roodbeige','C82','#C9A38C'],['Roodbruin','C7116','#7D4A38'],['Kastanje','C1082','#6E4530'],
    ['Reebruin','C07','#8A6A4F'],['Middenbruin','C15','#7C5B40'],['Amandelbruin','C1104','#A98F72'],['Tabaksbruin','C1167','#6B4F3A'],
    ['Intensiefbruin','C7117','#5A3E2B'],['Bruin','C05','#6B4B35'],['Umbra','C60','#5E4A38'],['Fango','C6777','#9A9184'],
    ['Vulkaanzand','C6776','#8F887C'],['Chinchilla','C45','#B4ACA0'],['Manhattan','C43','#BDB5A6'],['Nevel','C230','#C6C2B6'],
    ['Bleekgrijs','C86','#CFCDC4'],['Lichtgrijs','C38','#C9C9C5'],['Lichtgrijs 21','C501','#C4C6C3'],['Zilvergrijs','C94','#C5C7C7'],
    ['Zandgrijs 18','C2044','#BEBCB2'],['Distelgrijs','C81','#AFADA6'],['Agaatgrijs','C62','#B2B0AB'],['Platinagrijs','C52','#AEB0AF'],
    ['Morgengrijs','C961','#A5A7A6'],['Grijs','C02','#9C9C98'],['Grijs 15','C776','#949692'],['Steengrijs','C79','#8E908C'],
    ['Voeggrijs','C71','#8A8C88'],['Flanelgrijs','C72','#8C8880'],['Betongrijs','C56','#7E8280'],['Cementgrijs','C706','#87898A'],
    ['Sanitairgrijs','C18','#B7BCBA'],['Alu','C14','#A8ACAE'],['Flashgrijs','C787','#75797B'],['Asfaltgrijs','C808','#6A6D6C'],
    ['Lichtgrafiet','C1168','#5F6264'],['Basalt','C1105','#5A5D5F'],['Oudgrijs','C1170','#6E6F6B'],['Grijsrood','C1010','#8A7C78'],
    ['Crocusblauw','C753','#8A96A8'],['Sorrentoblauw','C42','#5E7A96'],['Antraciet','C67','#43464A'],['Fluweelzwart','C5176','#2B2B2C'],
    ['Zwart','C04','#1F1F1F']
  ];
  var MAT = [
    ['Mat wit','C8687','#F2F1EC'],['Mat zilvergrijs','C8678','#C3C5C5'],['Mat sanitairgrijs','C8681','#B5BAB8'],
    ['Mat grijs','C8680','#9A9A96'],['Mat cementgrijs 31','C8682','#85878A'],['Mat manhattan','C8679','#BBB3A4'],
    ['Mat pergamon','C8684','#E3DACB'],['Mat bahamabeige','C8685','#D7C7AA'],['Mat caramel','C8686','#B78852'],['Mat antraciet','C8683','#414448']
  ];
  var NS = [
    ['Transparant','C00','trans'],['Bahamabeige','C10','#D9C9AC'],['Sandsteenbeige','C1110','#D2BF9E'],['Sunset','C26','#C98E5E'],
    ['Roodbeige','C82','#C9A38C'],['Bruin','C05','#6B4B35'],['Donkergroen','C37','#3E5A46'],['Adriablauw','C990','#4A6A86'],
    ['Manhattan','C43','#BDB5A6'],['Chinchilla','C45','#B4ACA0'],['Perlgrijs','C80','#C2C2BE'],['Voeggrijs','C71','#8A8C88'],
    ['Flashgrijs','C787','#75797B'],['Betongrijs','C56','#7E8280'],['Antracietgrijs','C137','#4A4D50'],['Antraciet','C67','#43464A'],
    ['Edelstaal','C197','#9FA4A7'],['Voeggrijs structuur','C110','#8A8C88'],['Distelgrijs structuur','C111','#AFADA6'],
    ['Mat jasmijn','C6117','#E7E1CE'],['Mat bahamabeige','C6115','#D7C7AA'],['Mat betongrijs','C6113','#7C807E'],
    ['Mat antracietgrijs','C6116','#45484C'],['Mat zwart','C6114','#222']
  ];
  function rij(lijst) {
    return lijst.map(function (k) {
      return '<span><i ' + (k[2] === 'trans' ? 'class="kk-trans"' : 'style="background:' + k[2] + '"') + '></i>' + k[0] + '<em>' + k[1] + '</em></span>';
    }).join('');
  }
  var m = d.createElement('div');
  m.className = 'kkm';
  m.innerHTML = '<div class="kkm-achter"></div><div class="kkm-kaart" role="dialog" aria-label="Kleurenkaart kitwerk">' +
    '<button class="kkm-x" type="button" aria-label="Sluiten">&times;</button>' +
    '<div id="kkmStandaard"><span class="kkm-label">Kleurenkaart \u00b7 ruim 90 kleuren leverbaar</span>' +
    '<h3>Kit in de kleur van je tegel of blad.</h3>' +
    '<div class="kkm-rij">' + rij(GLANS) + '</div>' +
    '<p class="kkm-groep">Matte kleuren</p><div class="kkm-rij">' + rij(MAT) + '</div></div>' +
    '<div id="kkmNS" hidden><span class="kkm-label">Kleurenkaart \u00b7 neutrale kit</span>' +
    '<h3>Kleuren voor natuursteen en RVS.</h3>' +
    '<p class="kkm-noot" style="margin-top:0">Op natuursteen en RVS gebruik ik neutrale kit die de ondergrond niet aantast. Dit is een greep uit dat programma \u2014 er zijn zo\u2019n 50 kleuren leverbaar, ook mat en met steenstructuur.</p>' +
    '<div class="kkm-rij">' + rij(NS) + '</div></div>' +
    '<p class="kkm-noot">Schermkleuren zijn een indicatie \u2014 de echte kitkleur kan iets afwijken. Wit, zilvergrijs en transparant heb ik altijd bij me; andere kleuren bestel ik vooraf (kleine meerprijs). De originele waaier neem ik mee op de werkdag.</p>' +
    '<a class="btn btn-goud btn-wa" data-wa href="https://wa.me/31639784959?text=' + encodeURIComponent('Hoi, ik wil kitwerk in een kleur. Mijn voorkeur: ') + '" target="_blank" rel="noopener">App je kleur door</a>' +
    '</div>';
  d.body.appendChild(m);
  function dicht() { m.classList.remove('open'); d.body.style.overflow = ''; }
  function open_() {
    var ns = (d.getElementById('natuursteen') && d.getElementById('natuursteen').checked) ||
             (d.getElementById('drain') && d.getElementById('drain').checked);
    d.getElementById('kkmStandaard').hidden = !!ns;
    d.getElementById('kkmNS').hidden = !ns;
    m.classList.add('open'); d.body.style.overflow = 'hidden';
  }
  m.querySelector('.kkm-achter').addEventListener('click', dicht);
  m.querySelector('.kkm-x').addEventListener('click', dicht);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') dicht(); });
  Array.prototype.forEach.call(triggers, function (t) {
    t.addEventListener('click', function (e) { e.preventDefault(); open_(); });
  });
})();
