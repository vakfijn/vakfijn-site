/* Vakfijn gratis kitcheck. Vijf vragen, score, advies. Geen server, geen externe bronnen. */
(function () {
  'use strict';
  var d = document, w = window;
  var rust = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var WA = 'https://wa.me/31639784959';

  function waLink(tekst) { return WA + '?text=' + encodeURIComponent(tekst); }
  function wis(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function maak(tag, klas, tekst) {
    var e = d.createElement(tag);
    if (klas) e.className = klas;
    if (tekst !== undefined && tekst !== null) e.textContent = tekst;
    return e;
  }

  var wrap = d.getElementById('kitcheck');
  if (!wrap) return;

  var VRAGEN = [
    { sleutel: 'schimmel', kort: 'Zwart of schimmel', vraag: 'Zie je zwarte puntjes of schimmel op de kit?',
      hulp: 'Een zwarte rand die niet meer schoon te krijgen is, is een teken dat de kit vervangen moet worden.',
      opties: [['Nee, de kit is schoon', 0], ['Een paar puntjes, vooral in de hoeken', 10], ['Veel zwart of schimmel, het gaat niet meer weg', 25]] },
    { sleutel: 'los', kort: 'Loslaten of gaten', vraag: 'Laat de kit los, of zitten er gaten en scheuren in?',
      hulp: 'Loslaten van tegel of bad, of scheuren in een hoek, zijn tekens dat het tijd is.',
      opties: [['Nee, hij zit overal strak vast', 0], ['Op een enkele plek, bijvoorbeeld in een hoek', 12], ['Ja, op meerdere plekken', 25]] },
    { sleutel: 'water', kort: 'Water of vocht', vraag: 'Komt er water achter de kit, of zie je vochtplekken?',
      hulp: 'Wachten tot het lekt kost meer: dan zit het vocht al onder de tegels.',
      opties: [['Nee, niets te zien', 0], ['Ik weet het niet zeker', 10], ['Ja, ik zie vochtplekken of water achter de kit', 30]] },
    { sleutel: 'leeftijd', kort: 'Leeftijd van de kit', vraag: 'Hoe oud is de kit ongeveer?',
      hulp: 'Goed aangebrachte sanitairkit gaat bij normaal gebruik en ventilatie 5 tot 10 jaar mee.',
      opties: [['Jonger dan 2 jaar', 0], ['2 tot 5 jaar', 4], ['Ouder dan 5 jaar', 10], ['Weet ik niet', 6]] },
    { sleutel: 'plek', kort: 'Plek', vraag: 'Waar zit de kit?',
      hulp: 'Dan geef ik je ook meteen de juiste vanaf-prijs.',
      opties: [['Douche of bad', 5, 'badkamer', 'Douche en bad, vanaf € 150'], ['Keuken', 3, 'keuken', 'Keuken, vanaf € 125'], ['Kozijn of beglazing', 4, 'beglazing', 'Beglazing en kozijnen, vanaf € 125'], ['Vloer of plint', 0, 'vloer', 'Plinten, stucnaden en vloeren, vanaf € 100']] }
  ];
  var NIVEAUS = {
    1: { naam: 'Nog goed, houd het in de gaten',
      tekst: ['Je kit lijkt nog in orde. Goed aangebrachte sanitairkit gaat bij normaal gebruik en ventilatie 5 tot 10 jaar mee.',
        'Let op een zwarte rand die niet meer schoon te krijgen is, kit die loslaat van tegel of bad, of een scheur in een hoek. Dan is het tijd om opnieuw te kitten.'] },
    2: { naam: 'Binnenkort opnieuw kitten',
      tekst: ['Er zijn tekenen van slijtage. Schimmel en een zwarte rand gaan niet weg door schoonmaken: zolang de oude kit blijft zitten, komt de zwarte rand binnen een paar maanden terug.',
        'Nieuwe kit over oude kit hecht niet en sluit de schimmel in. Daarom gaat alle oude kit eruit, wordt de naad ontvet en pas daarna opnieuw gekit. Plan dat in voordat het gaat lekken.'] },
    3: { naam: 'Zo snel mogelijk opnieuw kitten, er kan water achter komen',
      tekst: ['De kit sluit niet meer goed af, of er zit al vocht. Wachten tot het lekt kost meer: dan zit het vocht al onder de tegels.',
        'Laat de kit zo snel mogelijk vervangen: alle oude kit eruit, de naad ontvet, dan nieuwe schimmelwerende kit. Is het een lekkage of is de douche onbruikbaar? Met spoed start ik meestal binnen 3 werkdagen na je akkoord, tegen een vaste toeslag van ca. € 85. Zie je een vochtplek, zet die dan ook op je foto’s.'] }
  };
  var PLEKTEKST = {
    badkamer: 'Bij douche en bad gaat het om schimmelwerende sanitairkit, waterdicht aangesloten, ook rond RVS putten en douchegoten.',
    keuken: 'In de keuken gaat het om de naad tussen aanrecht en achterwand, rond de spoelbak en langs de spatwand, zodat vocht en vet er niet achter komen.',
    beglazing: 'Bij kozijnen voorkomt nieuwe beglazingskit inwatering en daarmee houtrot in de sponning.',
    vloer: 'Langs plinten, plafonds en kozijnen gaat overschilderbare acrylaatkit, langs PVC, laminaat en parket een neutrale vloersiliconen met primer.'
  };

  var scherm = d.getElementById('kcScherm');
  var balk = d.getElementById('kcBalk');
  var voortgangTekst = d.getElementById('kcVoortgangTekst');
  var voortgang = d.getElementById('kcVoortgang');
  var antwoorden = [], stap = 0;

  function zetBalk(n) {
    var pct = Math.round(n / VRAGEN.length * 100);
    balk.style.width = pct + '%';
    voortgang.setAttribute('aria-valuenow', String(pct));
  }

  function toonVraag() {
    var v = VRAGEN[stap];
    wrap.classList.remove('is-uitslag');
    voortgang.hidden = false;
    voortgangTekst.textContent = 'Vraag ' + (stap + 1) + ' van ' + VRAGEN.length;
    zetBalk(stap);
    wis(scherm);
    var blok = maak('div', 'kc-vraag');
    var kop = maak('h2', '', v.vraag);
    kop.tabIndex = -1;
    blok.appendChild(kop);
    blok.appendChild(maak('p', 'kc-hulp', v.hulp));
    var opties = maak('div', 'kc-opties');
    opties.setAttribute('role', 'group');
    opties.setAttribute('aria-label', v.vraag);
    v.opties.forEach(function (o, i) {
      var b = maak('button', 'kc-optie');
      b.type = 'button';
      b.setAttribute('aria-pressed', antwoorden[stap] === i ? 'true' : 'false');
      b.appendChild(maak('span', 'let', String.fromCharCode(65 + i)));
      b.appendChild(maak('span', '', o[0]));
      b.addEventListener('click', function () { kies(i, b, opties); });
      opties.appendChild(b);
    });
    blok.appendChild(opties);
    var terug = maak('button', 'kc-terug', '← Vorige vraag');
    terug.type = 'button';
    terug.hidden = stap === 0;
    terug.addEventListener('click', function () { stap -= 1; toonVraag(); });
    blok.appendChild(terug);
    scherm.appendChild(blok);
    kop.focus({ preventScroll: true });
  }

  function kies(i, knop, opties) {
    antwoorden[stap] = i;
    [].forEach.call(opties.children, function (b) { b.setAttribute('aria-pressed', b === knop ? 'true' : 'false'); });
    zetBalk(stap + 1);
    var vooruit = function () {
      if (stap < VRAGEN.length - 1) { stap += 1; toonVraag(); } else { toonUitslag(); }
    };
    if (rust) vooruit(); else setTimeout(vooruit, 320);
  }

  function bereken() {
    var straf = 0;
    VRAGEN.forEach(function (v, k) { straf += v.opties[antwoorden[k]][1]; });
    var score = Math.max(0, 100 - straf);
    var waterJa = antwoorden[2] === 2;
    var niveau = (waterJa || score < 40) ? 3 : (score < 80 ? 2 : 1);
    return { score: score, niveau: niveau };
  }

  function toonUitslag() {
    var uit = bereken(), plek = VRAGEN[4].opties[antwoorden[4]];
    wrap.classList.add('is-uitslag');
    voortgangTekst.textContent = 'Uitslag';
    zetBalk(VRAGEN.length);
    voortgang.hidden = true;
    wis(scherm);
    var n = NIVEAUS[uit.niveau];
    var blok = maak('div', 'niv-' + uit.niveau);

    var boven = maak('div', 'kc-uitslag');
    var ring = maak('div', 'ring');
    ring.setAttribute('role', 'img');
    ring.setAttribute('aria-label', 'Kitscore ' + uit.score + ' van 100');
    ring.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="spoor" cx="60" cy="60" r="52"/><circle class="vul" cx="60" cy="60" r="52"/></svg>';
    var getal = maak('div', 'ring-getal');
    var b = maak('b', '', rust ? String(uit.score) : '0');
    getal.appendChild(b);
    getal.appendChild(maak('span', '', 'van 100'));
    ring.appendChild(getal);
    boven.appendChild(ring);

    var tekst = maak('div');
    tekst.appendChild(maak('span', 'kc-niveau', 'Jouw kitscore'));
    var kop = maak('h2', '', n.naam);
    kop.tabIndex = -1;
    tekst.appendChild(kop);
    n.tekst.forEach(function (t) { tekst.appendChild(maak('p', '', t)); });
    tekst.appendChild(maak('p', 'kc-plek', PLEKTEKST[plek[2]]));
    boven.appendChild(tekst);
    blok.appendChild(boven);

    var dl = maak('dl', 'kc-antwoorden');
    VRAGEN.forEach(function (v, k) {
      dl.appendChild(maak('dt', '', v.kort));
      dl.appendChild(maak('dd', '', v.opties[antwoorden[k]][0]));
    });
    blok.appendChild(dl);

    var bericht = 'Hoi Dennis, ik heb de gratis kitcheck gedaan. Uitslag: ' + n.naam + ' (kitscore ' + uit.score + ' van 100).\n' +
      VRAGEN.map(function (v, k) { return v.kort + ': ' + v.opties[antwoorden[k]][0]; }).join('\n') +
      '\nIk stuur er foto’s bij, kun je een vaste prijs geven?';
    var acties = maak('div', 'kc-acties');
    var wa = maak('a', 'btn btn-goud btn-wa');
    wa.href = waLink(bericht); wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('data-wa', '');
    wa.textContent = 'Stuur je uitslag via WhatsApp';
    acties.appendChild(wa);
    var rek = maak('a', 'kc-link', 'Bereken je richtprijs →');
    rek.href = '/kitwerk#calc';
    acties.appendChild(rek);
    var pr = maak('a', 'kc-link', plek[3] + ' →');
    pr.href = '/kitwerk#calc';
    acties.appendChild(pr);
    if (uit.niveau > 1) {
      var pl = maak('a', 'kc-link', 'Plan een dagdeel in →');
      pl.href = '/plan';
      acties.appendChild(pl);
    }
    var opn = maak('button', 'kc-terug', 'Opnieuw doen');
    opn.type = 'button';
    opn.addEventListener('click', function () { antwoorden = []; stap = 0; toonVraag(); });
    acties.appendChild(opn);
    blok.appendChild(acties);
    scherm.appendChild(blok);

    var vul = ring.querySelector('.vul');
    var lengte = 2 * Math.PI * 52;
    var doel = lengte * (1 - uit.score / 100);
    if (rust) { vul.style.transition = 'none'; vul.style.strokeDashoffset = String(doel); }
    else {
      requestAnimationFrame(function () { requestAnimationFrame(function () { vul.style.strokeDashoffset = String(doel); }); });
      var t0 = null, duur = 1300;
      var tel = function (ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / duur), e = 1 - Math.pow(1 - p, 3);
        b.textContent = String(Math.round(uit.score * e));
        if (p < 1) requestAnimationFrame(tel); else b.textContent = String(uit.score);
      };
      requestAnimationFrame(tel);
    }
    kop.focus({ preventScroll: true });
  }

  toonVraag();
})();
