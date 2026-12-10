/* Världens spel – the shared frame (same file in every game of the series).
   VL.ursprung(el, cfg)  draws the "Var kommer spelet ifrån?" card: a world map with a pin, the
                         distance from Sweden, a timeline, "Visste du?" facts, one word in the
                         original language, a "Vi vet inte säkert" badge and the game family.
   VL.visa(id)           shows one screen (<section class="vl-skarm" id=...>).
   VL.ljud(namn)         small sounds made in the browser: tarning, ratt, fel, vinst, plock, plats.
   VL.fest()             a short shower of paper bits.
   VL.sparr()            no tap counts for 450 ms (call it when the game moves on by itself).
   VL.passa(cfg)         sizes the board so the whole game is in view without scrolling (below).
   Nothing is fetched from the web; everything here is drawn from the numbers below. */
(function () {
  'use strict';
  window.__errs = window.__errs || [];
  window.addEventListener('error', function (e) { window.__errs.push(String(e.message || e)); });
  window.addEventListener('unhandledrejection', function (e) { window.__errs.push(String(e.reason)); });

  /* ---- world map: rough coastlines, longitude/latitude pairs ---------------------------- */
  var LAND = [
    /* North America */ [-168,66,-162,70,-156,71.3,-140,69.6,-128,70,-115,68.5,-95,72,-82,73,-80,69,-88,64,-94,59,-92,57,-82,55,-79,52,-77,60,-70,61,-64,60,-61,56,-56,52,-60,48,-66,45,-70,43,-70,41.5,-74,40.5,-76,37,-75.5,35,-81,31,-80,25.5,-82,27,-83,29.5,-85,30,-89,30,-94,29.5,-97,27.5,-97.5,22,-95,18.6,-91,18.5,-90.5,21,-87,21.5,-88,16,-84,15,-83.5,11,-81.5,9,-79,9.3,-77.3,8.5,-78.5,7,-80,7.3,-83,8.3,-86,11,-88,13.3,-92,14.5,-96,15.7,-101,17.5,-105.5,20.5,-105.3,23,-109,26.5,-112,29.5,-114.8,31.8,-112,28,-110,24,-109.5,23,-112,25.5,-115,29.5,-117,32.5,-120.6,34.5,-122.5,37.5,-124.3,40.5,-124,46,-124.7,48.4,-127,50,-131,54,-133,57,-137,58.5,-142,60,-147,61,-152,59,-157,57,-162,55,-158,58,-162,60,-165,62.5,-164,64.5],
    /* Greenland */ [-73,78,-66,81,-40,83.5,-20,82,-18,77,-21,71,-25,68.5,-34,66,-42,60,-48,61,-51,64,-54,67,-55,72,-60,76],
    /* Cuba, Hispaniola */ [-85,21.9,-81,23.1,-77,22,-74.2,20.2,-77.5,19.9,-80,21.6], [-74.4,19.8,-70,19.7,-68.4,18.6,-71.5,17.7,-74.4,18.3],
    /* South America */ [-77.3,8.5,-75,11,-72,12,-70,11.5,-66,10.6,-61,10.6,-58,7,-52,5,-50,1.5,-48,-1,-44,-2.5,-38.5,-4,-35,-6,-35,-9,-37,-12,-39,-17,-40,-20.5,-42,-23,-47,-24.5,-48.5,-27.5,-50.5,-31,-53,-34,-57,-35,-57,-37,-62,-39,-65,-41,-65,-45,-67.5,-46.5,-66,-48.5,-69,-51,-68.5,-53,-71,-54,-74,-52.5,-75,-48,-73.5,-44,-73.5,-40,-73.5,-37,-71.5,-32,-71.3,-28,-70.3,-22,-70.3,-18.4,-75,-15.5,-77,-12,-79.5,-7.5,-81.2,-5,-80,-2,-80,1,-78.8,1.8,-77.3,4,-77.5,6.5],
    /* Africa */ [-17,21,-16.5,16,-17.2,14.7,-15,11,-13,8.5,-10.5,6.5,-7.5,4.4,-3,5,1,6,4.5,6.3,6,4.3,8.7,4.4,9.6,2,9,-1,11.8,-4.5,13,-8,12,-13,11.8,-17,14.5,-22.5,15.2,-27,17,-29.5,18.4,-34,20,-34.8,25.6,-34,30,-31.3,32.5,-28.5,32.6,-26,35.5,-24,35.3,-21.5,34.7,-19.8,36.8,-17.9,40.5,-15,40.5,-10.5,39.3,-7,39.2,-4.7,41,-2,43.5,0.5,46,2.2,49,6,51.2,11,48.5,11.3,44,10.4,43.3,12,42.5,15,39.5,15.6,37.3,21,35.5,23.5,33.6,27.5,32.5,29.9,32.3,31.3,29,30.9,25,31.6,20,30.8,19.5,30.3,15.5,32,11,33.3,10.2,36.9,7.5,37,3,36.8,-1,35.7,-5.9,35.8,-6.8,34,-9.6,30.4,-11.5,28,-14.5,26.2],
    /* Madagascar */ [49.3,-12,50.4,-15.5,49.5,-17,47.1,-24.9,45.2,-25.5,43.7,-23.5,44,-20,44.3,-16.5,47,-15],
    /* Europe and Asia */ [-9,43,-9.3,39,-8.9,37,-6,36.2,-5.4,36.1,-2,36.7,0.2,38.8,-0.3,39.5,3.2,41.9,3,43.2,6.5,43.1,8.7,44.4,10.5,43,12.4,41.7,15.6,40,15.7,38,16.6,38.9,18.5,40.2,16.9,41.2,13.6,43.5,12.3,45.3,13.6,45.8,15,44.6,19.4,41.9,19.4,40.3,21,38,22.8,36.5,23.2,38.2,22.6,40.3,26.3,40.9,26.2,39.4,27.2,37,30.5,36.3,36,36.8,35.9,35.3,35,33,34.2,31.3,34.5,29.5,36.6,26,39,21.5,42.7,16.5,43.4,12.7,45,12.8,48.7,14,52.2,15.6,55.5,17.6,57.7,19,59.8,22.5,56.4,24.9,56.1,26.2,54.5,24.3,51.5,24.5,50.8,25.8,50,26.6,48.6,28,48,29.9,50,30.1,51.5,27.9,54,26.7,57.3,25.8,61.6,25.2,66.6,25.4,68,23.7,70.3,21,72.8,19.5,73.5,16,74.8,12.8,76.3,9.5,77.5,8.1,78.2,8.9,79.9,10.3,80.3,13.5,80.2,15.8,82.3,16.6,86.9,20.2,88.3,21.6,90.4,22.1,92.3,20.7,94.2,16,97.6,16.5,98.5,13,98.3,8,100.3,5,101.3,2.8,103.5,1.3,104.2,1.4,103.4,4.8,102.2,6.2,100.6,7.2,100,12.6,102.5,12.4,105,8.6,106.8,10.3,109.2,11.6,109.3,13.4,108.8,15.4,106.7,17.4,105.7,19,106.6,20.4,108.2,21.5,110.2,20.4,111.6,21.6,114.1,22.3,117.3,23.6,120.8,28,122,30.8,121,32.4,119.2,34.4,120.5,36.2,122.5,36.9,118.9,37.4,117.8,38.9,121.5,40.9,122.2,39.9,125,39.6,126.6,37.5,126.3,34.6,129.3,35.3,129.4,36.8,128.4,38.6,127.5,39.8,129.7,40.9,129.7,42.4,131.7,43,133.1,42.8,135.5,43.9,138.2,46.6,140.3,48.8,140.5,51.3,141.4,53.3,137.8,53.8,137.2,54.5,135.2,54.7,140.2,57.7,142.2,59,148.6,59.4,152.3,59.1,155,59.2,156.8,61.6,160.1,61.6,155.7,57,156.7,51,160.4,54.3,163.3,56.1,162.2,58.6,163.5,59.9,170.3,60,177.4,62.5,180,65,180,68.9,177,69.4,170,70,160,70.8,150,71.6,140,72.5,130,71,128,72.7,120,73,113,73.6,105,77.6,100,76.4,88,75.5,80,72.6,73,72.8,69,73,66.5,70,60.5,69.8,55,68.4,44,68.4,43.5,66.2,40.5,64.5,37,66,41,67.8,33,69.3,28,71,23.5,71,15,68.5,12,65.5,10.5,64,5,62,5.3,59.3,7,58,8.5,58.2,10.5,59.5,11.5,58.5,12.5,56,12.9,55.4,14.3,55.5,16,56.2,16.6,57.5,16.5,59,18.5,59.5,17.5,60.6,17.3,62.3,20.6,63.8,22.4,65.9,25.3,65.1,25.4,64.4,21.4,62.8,21.5,60.6,23,60,29.6,60.2,28.4,59.3,23.5,59.2,23.5,58.4,24.3,57.2,21.1,57,21,55.8,19.7,54.4,18.6,54.4,17.3,54.8,14.3,53.9,12.5,54.4,10.9,54,9.9,54.8,10.6,56.5,10.3,57.6,8.6,57.1,8.1,55.6,8.6,53.9,7,53.3,4.6,52.4,3.4,51.4,1.6,50.9,1.3,50.1,-1.2,49.4,-1.6,48.7,-4.7,48.4,-4.3,47.8,-2.2,47.1,-1.2,46,-1.4,44,-1.8,43.4],
    /* Great Britain, Ireland, Iceland */ [-5.7,50.1,1.4,51.2,1.7,52.7,0.3,53.5,-1.6,55.6,-2,57.6,-3.1,58.6,-5,58.6,-6.2,56.8,-5.6,55.3,-3,54,-4.8,53.3,-4.6,52,-3.4,51.4], [-6,52.2,-6.2,54,-7.3,55.3,-8.5,54.4,-10,53.5,-10.2,51.6,-8,51.6], [-24,65.5,-22,66.4,-16,66.5,-13.6,65.3,-15,64.3,-18.7,63.4,-22.7,63.8],
    /* Japan */ [129.8,33.2,131,34.4,133,35.5,136,35.8,137,37.3,140,40,140,41.4,141.5,41.4,141.9,39,141,38,140.9,35.7,139.8,35,137,34.6,135.3,33.6,132.5,33.2,131.3,31.4,130.2,31.4], [140,41.8,141.4,43.3,141.9,45.4,145.5,43.3,143.3,42],
    /* Sri Lanka, Taiwan, Philippines */ [79.9,9.8,81.9,7.5,81.2,6.1,80,6.2], [120.1,23.1,121.9,25.1,121.4,22.7,120.8,21.9], [120.6,18.5,122.3,18.4,122,16.5,124,12.7,125.5,9.8,126.3,7,125.3,5.9,122,7.1,123,10.5,121.8,13.6,120.5,14.6],
    /* Sumatra, Java, Borneo, Sulawesi, New Guinea */ [95.3,5.6,98,4,103.7,-1,106,-3,105.8,-5.8,102.3,-4,100.3,-0.5,98.7,1.7], [105.2,-6.8,106,-5.9,110.4,-6.9,114.5,-7.7,114.4,-8.7,110,-8.1,106.4,-7.3], [109,1.5,109.6,-1,111,-3,114.5,-4,116.3,-3,117.5,0.5,119,1,117.8,4,119.2,5.3,117,7,115.5,5,113,3.2,111,1.8], [119.4,-5.5,120.4,-2.5,121.2,1.2,124.8,1.4,121.2,-1,123.3,-5.3,120.5,-3.5], [131,-1,134,-0.9,137.5,-1.5,141,-2.6,145.8,-5,147.5,-6.2,150.5,-10.5,147,-10,143.5,-9,142,-9.2,139,-8.1,137.8,-5.3,134.2,-4,132,-2.8],
    /* Australia, Tasmania, New Zealand */ [113.5,-22,114,-26,115,-34,118,-35,123.5,-34,127,-32.3,131,-31.5,134,-32.8,137.8,-35.5,138.5,-34.8,139.8,-37.2,143.5,-38.8,146.4,-39.1,150,-37.5,151.3,-33.9,153.3,-28.5,153,-25,150.7,-22.5,146,-18.5,145.4,-15,143.5,-12.8,142.5,-10.7,141.6,-12.6,141.6,-16.5,139.5,-17.5,136.8,-15.9,136,-12.2,131,-12.2,129.5,-15,126,-14,122,-17.3,120.5,-19.7,116.7,-20.6], [144.6,-40.7,148.3,-40.9,148,-43.2,146.5,-43.6,145.2,-42.2], [172.7,-34.4,174.5,-36.7,178.5,-37.7,177,-39.5,175.2,-41.6,174.6,-39.8,173.8,-39.2,174.6,-37], [172.7,-40.5,174.3,-41.7,173,-43.8,171.2,-44.5,170.5,-46,168.4,-46.6,166.5,-46,168.3,-44,170.6,-43]
  ];
  var WATER = [
    /* Black Sea, Caspian Sea, Gulf of Bothnia is open already */ [27.5,42.5,28.5,44,30.5,46.5,33.5,44.5,36.5,45.2,39,47,38,44.5,41.5,41.6,36,41.7,31,41.1,29,41.2],
    [49,46.5,53,46.8,53.2,45,51.3,44.5,52.8,41.8,54,40.8,53.9,37.3,50.5,37.1,49,38.4,49.6,40.4,47.6,41.8,47.5,43.2,47,44.8]
  ];
  var W0 = -170, N0 = 84, MW = 350, MH = 142;          /* x = lon + 170, y = 84 - lat */
  function px(lon) { return +(lon - W0).toFixed(1); }
  function py(lat) { return +(N0 - lat).toFixed(1); }
  function poly(a, cls) {
    var p = [];
    for (var i = 0; i < a.length; i += 2) p.push(px(a[i]) + ',' + py(a[i + 1]));
    return '<polygon class="' + cls + '" points="' + p.join(' ') + '"/>';
  }
  var SVERIGE = { lat: 59.33, lon: 18.07 };            /* Stockholm */

  function avstandKm(a, b) {
    var R = 6371, r = Math.PI / 180;
    var dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
    var h = Math.pow(Math.sin(dl / 2), 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.pow(Math.sin(dn / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function pin(x, y, farg, stor) {
    var s = stor ? 1.5 : 1.1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 C-2 -4 -5 -6 -5 -9.5 A5 5 0 1 1 5 -9.5 C5 -6 2 -4 0 0 Z" fill="' + farg + '" stroke="#fffaf3" stroke-width="1"/>' +
      '<circle cx="0" cy="-9.5" r="2" fill="#fffaf3"/></g>';
  }

  function karta(cfg) {
    var s = ['<svg class="vl-karta" viewBox="0 0 ' + MW + ' ' + MH + '" role="img" aria-label="Världskarta med ' +
      esc(cfg.plats) + ' och Sverige utmärkta">'];
    LAND.forEach(function (a) { s.push(poly(a, 'land')); });
    WATER.forEach(function (a) { s.push(poly(a, 'vatten')); });
    var x1 = px(SVERIGE.lon), y1 = py(SVERIGE.lat), x2 = px(cfg.lon), y2 = py(cfg.lat);
    var mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 12 - Math.abs(x2 - x1) * 0.08;
    s.push('<path class="linje" d="M' + x1 + ' ' + y1 + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2 + ' ' + y2 + '"/>');
    s.push(pin(x1, y1, '#4f93b3', false));
    s.push(pin(x2, y2, '#e0694d', true));
    var ax = x1 < x2 ? 'end' : 'start', dx = x1 < x2 ? -5 : 5;
    s.push('<text x="' + (x1 + dx) + '" y="' + (y1 - 12) + '" text-anchor="' + ax + '">Sverige</text>');
    var bx = x2 < x1 ? 'end' : 'start', ex = x2 < x1 ? -9 : 9;
    s.push('<text x="' + (x2 + ex) + '" y="' + (y2 + 4) + '" text-anchor="' + bx + '">' + esc(cfg.platsKort || cfg.plats) + '</text>');
    s.push('</svg>');
    return s.join('');
  }

  /* timeline from 3000 f.Kr. to today */
  function arText(y) { return y < 0 ? (-y) + ' f.Kr.' : String(y); }
  function tidslinje(marks) {
    var A = -3000, B = new Date().getFullYear(), X0 = 8, X1 = 352;
    function tx(y) { return (X0 + (y - A) / (B - A) * (X1 - X0)).toFixed(1); }
    var s = ['<svg class="vl-tid" viewBox="0 0 360 44" role="img" aria-label="Tidslinje från 3000 före Kristus till nu">'];
    s.push('<rect x="' + X0 + '" y="20" width="' + (X1 - X0) + '" height="8" rx="4" fill="#e6d2a6"/>');
    [-3000, -2000, -1000, 0, 1000].forEach(function (y) {
      s.push('<line x1="' + tx(y) + '" x2="' + tx(y) + '" y1="17" y2="31" stroke="#c9ae74"/>');
      if (y !== -2000) s.push('<text x="' + tx(y) + '" y="13" text-anchor="' + (y === -3000 ? 'start' : 'middle') + '">' + (y === 0 ? 'år 0' : arText(y)) + '</text>');
    });
    s.push('<text x="' + X1 + '" y="13" text-anchor="end">nu</text>');
    marks.forEach(function (m, i) {
      var x = tx(m.ar);
      s.push('<circle cx="' + x + '" cy="24" r="7" fill="' + (m.osaker ? '#f7c948' : '#e0694d') + '" stroke="#fffaf3" stroke-width="1.5"/>');
      s.push('<text x="' + x + '" y="27.5" text-anchor="middle" style="font-size:9px;fill:' + (m.osaker ? '#3f3a34' : '#fff') + '">' + (i + 1) + '</text>');
    });
    s.push('</svg><ol class="vl-tidlista">');
    marks.forEach(function (m) {
      s.push('<li><b>' + esc(m.nar || ('ca ' + arText(m.ar))) + ':</b> ' + esc(m.text) + (m.osaker ? ' ' + OSAKER : '') + '</li>');
    });
    s.push('</ol>');
    return s.join('');
  }

  var OSAKER = '<span class="vl-osaker" title="Det här är en berättelse – forskarna vet inte om den är sann.">Vi vet inte säkert</span>';

  function ursprung(el, cfg) {
    var km = avstandKm(SVERIGE, cfg);
    var mil = Math.round(km / 100) * 10;
    var h = [];
    h.push('<div class="vl-ursprung">');
    h.push('<div class="vl-ruta"><h2>Var kommer spelet ifrån?</h2>');
    h.push(karta(cfg));
    h.push('<p class="vl-plats"><b>' + esc(cfg.plats) + '</b> i ' + esc(cfg.varldsdel) + '. Ungefär <b>' + mil + ' mil</b> fågelvägen från Sverige.</p>');
    h.push('</div>');
    h.push('<div class="vl-ruta"><h2>Tidslinjen</h2>' + tidslinje(cfg.tid) + '</div>');
    h.push('<div class="vl-ruta"><h2>Visste du?</h2><ul class="vl-fakta">');
    cfg.fakta.forEach(function (f) { h.push('<li>' + esc(f.text) + (f.osaker ? ' ' + OSAKER : '') + '</li>'); });
    h.push('</ul>');
    if (cfg.fakta.some(function (f) { return f.osaker; })) {
      h.push('<p class="vl-osaker-text">' + OSAKER + ' betyder: det här är en berättelse eller något forskarna inte är överens om.</p>');
    }
    h.push('</div>');
    var o = cfg.ord;
    h.push('<div class="vl-ruta"><h2>Ett ord på originalspråket</h2><div class="vl-ord">' +
      '<span class="orig" lang="' + esc(o.lang) + '"' + (o.dir ? ' dir="' + o.dir + '"' : '') + '>' + esc(o.orig) + '</span>' +
      (o.latin ? '<span class="latin">' + esc(o.latin) + '</span>' : '') +
      '<span class="betyder">' + esc(o.betyder) + '</span></div></div>');
    h.push('<div class="vl-ruta"><h2>Släktträdet</h2><div class="vl-material">' + (cfg.material || '') +
      '<p style="margin:0">' + esc(cfg.slakt) + '</p></div></div>');
    h.push('</div>');
    el.innerHTML = h.join('');
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---- dubbeltryck ------------------------------------------------------------------------
     Ett andra tryck på samma ruta, pjäs eller knapp (eller samma ställe) inom 450 ms räknas inte:
     ett drag som görs två gånger, en knapp som dyker upp under fingret. När spelet går vidare av
     sig självt (Kottens tur är slut, ett nytt kort kommer, slutknapparna kommer) räknas inga tryck
     alls på 450 ms – VL.sparr(). */
  var SPARR = 450, sparrTill = 0, senastTryck = null, stoppaKlick = false;
  function sparr(ms) { sparrTill = Date.now() + (ms || SPARR); }
  function tryckNyckel(t) {
    var k = ['p', 'i', 'id', 'n'].map(function (a) { return t.getAttribute('data-' + a); }).join('|');
    return k === '|||' ? null : k;
  }
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest && e.target.closest('button, [data-visa], [data-p], [data-id], [data-i], [data-n]');
    if (!t) return;
    var nu = Date.now(), nyckel = tryckNyckel(t), f = senastTryck;
    var igen = f && nu - f.t < SPARR && (nyckel !== null && f.nyckel !== null ? nyckel === f.nyckel :
      Math.abs(e.clientX - f.x) < 40 && Math.abs(e.clientY - f.y) < 40);
    if (nu < sparrTill || igen) {
      stoppaKlick = true;
      e.stopImmediatePropagation(); e.preventDefault();
      return;
    }
    stoppaKlick = false;
    senastTryck = { t: nu, x: e.clientX, y: e.clientY, nyckel: nyckel };
  }, true);
  document.addEventListener('click', function (e) {
    var stopp = stoppaKlick;
    stoppaKlick = false;
    if (stopp && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  /* ---- screens ----------------------------------------------------------------------- */
  var lyssnare = [];
  function visa(id) {
    var all = document.querySelectorAll('.vl-skarm');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('syns', all[i].id === id);
    window.scrollTo(0, 0);
    lyssnare.forEach(function (f) { try { f(id); } catch (e) { window.__errs.push(String(e)); } });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-visa]');
    if (b) { e.preventDefault(); visa(b.getAttribute('data-visa')); }
  });

  /* ---- sounds ------------------------------------------------------------------------- */
  var ak = null;
  function actx() {
    if (!ak) {
      var T = window.AudioContext || window.webkitAudioContext;
      if (!T) return null;
      try { ak = new T(); } catch (e) { return null; }
    }
    if (ak.state === 'suspended') ak.resume().catch(function () {});
    return ak;
  }
  function ton(f, dur, typ, vol, fors, glid) {
    var a = actx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (fors || 0);
    o.type = typ || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (glid) o.frequency.exponentialRampToValueAtTime(glid, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  var tyst = false;
  function ljud(namn) {
    if (tyst) return;
    try {
      if (namn === 'tarning') { for (var i = 0; i < 5; i++) ton(180 + Math.random() * 260, 0.05, 'triangle', 0.05, i * 0.06); }
      else if (namn === 'ratt') { ton(660, 0.12, 'sine', 0.07); ton(990, 0.16, 'sine', 0.05, 0.08); }
      else if (namn === 'fel') { ton(300, 0.16, 'triangle', 0.05, 0, 220); }
      else if (namn === 'vinst') { [523, 659, 784, 1046].forEach(function (f, j) { ton(f, 0.22, 'sine', 0.07, j * 0.12); }); }
      else if (namn === 'plock') { ton(600, 0.06, 'triangle', 0.05, 0, 720); }
      else if (namn === 'plats') { ton(420, 0.09, 'triangle', 0.06, 0, 300); }
      else if (namn === 'glid') { ton(700, 0.45, 'sine', 0.05, 0, 200); }
      else if (namn === 'klattra') { [392, 494, 587, 698].forEach(function (f, j) { ton(f, 0.09, 'triangle', 0.05, j * 0.08); }); }
    } catch (e) { /* no sound is fine */ }
  }

  function fest() {
    if (document.querySelector('.vl-fest')) return;
    var d = document.createElement('div'); d.className = 'vl-fest';
    var f = ['#e0694d', '#f7c948', '#4fae94', '#4f93b3', '#c9ae74'];
    for (var i = 0; i < 40; i++) {
      var b = document.createElement('i');
      b.style.left = (Math.random() * 100) + 'vw';
      b.style.background = f[i % f.length];
      b.style.animationDelay = (Math.random() * 0.6) + 's';
      d.appendChild(b);
    }
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }

  /* ---- the game fits the screen --------------------------------------------------------
     VL.passa(cfg) sizes the board so that the whole game – the top row, the board, Kotten's
     bubble and the buttons – is in view without scrolling (small children do not know they can
     scroll). It counts the real heights: it tries a size, measures where the game screen ends and
     corrects. cfg:
       ram      the game's container; its bottom edge (padding included) must be in view
       satt(x)  sets the board's size x (the game decides what x is: a width, a cell)
       max()    the largest x the width allows (after satt(null))
       min      the smallest x worth having
       steg     optional: the step x is rounded down to (1)
       lagen    optional: class names on ram to try, one layout each ('' = none); the layout that
                gives the largest board wins (a later one only if it is clearly larger)
       byt(l)   optional: called when the layout changes (to draw the board for it)
       aktiv()  optional: false when the game sizes itself (e.g. a layout this does not handle)
     Call VL.passa() (no argument) when a game starts; it runs again by itself on resize. During
     one game the board only shrinks (when the bubble or the buttons grow), so it does not jump
     under the child's finger.
     Kotten's bubble keeps two lines where the board shares the height (the CSS sets --rader): a
     longer text gets a smaller font first. */
  var P = null, nuX = null, ivag = false, vantar = 0;
  function nedre() { return P.ram.getBoundingClientRect().bottom + (window.scrollY || 0); }
  function over(x) { P.satt(x); return nedre() - window.innerHeight; }
  /* the largest x that fits (secant steps: the height is close to linear in x) */
  function basta() {
    var x1 = Math.max(P.min, P.max()), o1 = over(x1), k = 0;
    if (o1 <= 0.5) return x1;
    var x2 = Math.max(P.min, x1 * 0.8), o2 = over(x2), bra = o2 <= 0.5 ? x2 : null;
    for (var i = 0; i < 6; i++) {
      k = (o1 - o2) / (x1 - x2);
      if (!(k > 0.02)) break;                              /* the board does not decide the height */
      var x3 = Math.max(P.min, Math.min(x1, x2 - o2 / k));
      if (Math.abs(x3 - x2) < 0.5) break;
      x1 = x2; o1 = o2; x2 = x3; o2 = over(x2);
      if (o2 <= 0.5 && (bra === null || x2 > bra)) bra = x2;
    }
    if (bra === null) return k > 0.02 ? P.min : Math.max(P.min, P.max());
    var d = P.steg || 1, x = Math.floor(bra / d) * d;
    while (x > P.min && over(x) > 0.5) x -= d;
    return x;
  }
  function synlig() { return P && P.ram.offsetParent !== null && (!P.aktiv || P.aktiv()); }
  function satsLage(l) {
    (P.lagen || []).forEach(function (m) { if (m) P.ram.classList.toggle(m, m === l); });
    if (P.byt && P.ram.getAttribute('data-lage') !== l) { P.ram.setAttribute('data-lage', l); P.byt(l); }
  }
  /* a new game or a new screen size: try every layout from the largest board */
  function passaNytt() {
    if (!P || ivag) return;
    if (!synlig()) {
      if (P.ram.offsetParent !== null) { satsLage(''); P.satt(null); }
      nuX = null;
      return;
    }
    ivag = true;
    try {
      document.querySelectorAll('.vl-prat p').forEach(rymPrat);
      var lagen = P.lagen || [''], bastX = -1, bastL = '';
      lagen.forEach(function (l, i) {
        satsLage(l);
        P.satt(null);
        var x = basta();
        if (i === 0 || x > bastX * 1.03) { bastX = x; bastL = l; }
      });
      satsLage(bastL);
      nuX = bastX;
      P.satt(nuX);
    } finally { ivag = false; }
  }
  /* during a game: smaller if something grew, never larger */
  function krymp() {
    if (!P || ivag || nuX === null || !synlig()) return;
    if (nedre() - window.innerHeight <= 0.5) return;
    ivag = true;
    try {
      var x = Math.min(nuX, basta());
      nuX = x;
      P.satt(nuX);
    } finally { ivag = false; }
  }
  function passa(cfg) {
    if (cfg) P = cfg;
    passaNytt();
  }
  /* Kotten's bubble: two lines (or three a little smaller) before it grows */
  function rymPrat(p) {
    p.style.fontSize = ''; p.style.lineHeight = '';
    var rader = parseFloat(getComputedStyle(p.parentNode).getPropertyValue('--rader')) || 0;
    if (!rader || !p.offsetHeight) return;
    var cs = getComputedStyle(p), f = parseFloat(cs.fontSize);
    var lh = parseFloat(cs.lineHeight) || f * 1.45;
    var tak = Math.ceil(rader * lh + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) + 1;
    while (p.offsetHeight > tak && f > 14) {
      f--;
      p.style.fontSize = f + 'px';
      p.style.lineHeight = f < 17 ? '1.2' : '';
    }
  }
  window.addEventListener('resize', function () {
    clearTimeout(vantar);
    vantar = setTimeout(passaNytt, 60);
  });
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.vl-prat p').forEach(function (p) {
      if (window.MutationObserver) {
        new MutationObserver(function () { rymPrat(p); krymp(); }).observe(p, { childList: true, characterData: true, subtree: true });
      }
    });
    if (window.ResizeObserver) {
      var ram = 0;
      var ro = new ResizeObserver(function () {
        /* after this frame: resizing inside the callback would loop */
        cancelAnimationFrame(ram);
        ram = requestAnimationFrame(krymp);
      });
      document.querySelectorAll('.vl-skarm').forEach(function (s) { ro.observe(s); });
    }
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  window.VL = {
    ursprung: ursprung, visa: visa, ljud: ljud, fest: fest, esc: esc, avstandKm: avstandKm, sparr: sparr, passa: passa,
    narVisas: function (f) { lyssnare.push(f); },
    tyst: function (v) { tyst = !!v; }
  };
})();
