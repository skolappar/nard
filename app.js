/* Nard (takhte nard) – the tables game from Persia, for åk 7–9 (and 4–6 with the tutorial).
   Played as takhte nard / backgammon is played today, without money and without a doubling cube:
   - 24 points, 15 checkers each; you (light, side 0) move from point 24 down to point 1 and bear
     off; the other side (dark, side 1) moves the other way;
   - two dice, doubles count four times; you must use as many dice as you can, and if only one
     can be used it must be the higher one when that is possible;
   - two or more checkers close a point; a single checker (a blot) can be hit and goes to the bar;
     a checker on the bar must enter in the opponent's home board before anything else moves;
   - when all 15 are in your home board you bear them off; first to bear off all 15 wins.
   Kotten: Snäll picks a random legal turn; Klurig looks at every end position of the turn and
   scores it (pips, blots in reach of a shot, made points, home board, primes).
   Internally a point is 0–23 (the light side's point n is index n−1). Test hook: window.__nard. */
'use strict';

const $ = (s) => document.querySelector(s);
const SVGNS = 'http://www.w3.org/2000/svg';
let snabb = false;
const vanta = (ms) => new Promise((r) => setTimeout(r, snabb ? 0 : ms));

/* ---------------- engine (pure) ---------------- */
const DIR = [-1, 1];
function startLage() {
  const b = new Array(24).fill(0);
  b[23] = 2; b[12] = 5; b[7] = 3; b[5] = 5;
  b[0] = -2; b[11] = -5; b[16] = -3; b[18] = -5;
  return { b, bar: [0, 0], av: [0, 0] };
}
function kopia(s) { return { b: s.b.slice(), bar: s.bar.slice(), av: s.av.slice() }; }
function egna(s, p, i) { const v = s.b[i]; return p === 0 ? Math.max(0, v) : Math.max(0, -v); }
function andras(s, p, i) { return egna(s, 1 - p, i); }
function hemma(i, p) { return p === 0 ? i <= 5 : i >= 18; }
function allaHemma(s, p) {
  if (s.bar[p]) return false;
  for (let i = 0; i < 24; i++) if (egna(s, p, i) && !hemma(i, p)) return false;
  return true;
}
function enkla(s, p, d) {
  const ut = [];
  if (s.bar[p]) {
    const t = p === 0 ? 24 - d : d - 1;
    if (andras(s, p, t) < 2) ut.push({ fran: 'bar', till: t, d });
    return ut;
  }
  const hem = allaHemma(s, p);
  for (let i = 0; i < 24; i++) {
    if (!egna(s, p, i)) continue;
    const t = i + DIR[p] * d;
    if (t >= 0 && t <= 23) { if (andras(s, p, t) < 2) ut.push({ fran: i, till: t, d }); continue; }
    if (!hem) continue;
    const exakt = p === 0 ? t === -1 : t === 24;
    if (exakt) { ut.push({ fran: i, till: 'av', d }); continue; }
    /* a higher die may bear off from the highest point only */
    let langre = false;
    if (p === 0) { for (let j = i + 1; j <= 5; j++) if (egna(s, 0, j)) langre = true; } else { for (let j = 18; j < i; j++) if (egna(s, 1, j)) langre = true; }
    if (!langre) ut.push({ fran: i, till: 'av', d });
  }
  return ut;
}
function gor(s0, p, m) {
  const s = kopia(s0), sg = p === 0 ? 1 : -1;
  let slog = false;
  if (m.fran === 'bar') s.bar[p]--; else s.b[m.fran] -= sg;
  if (m.till === 'av') s.av[p]++;
  else {
    if (andras(s, p, m.till) === 1) { s.b[m.till] = 0; s.bar[1 - p]++; slog = true; }
    s.b[m.till] += sg;
  }
  s.slog = slog;
  return s;
}
function nyckel(s, t) { return s.b.join(',') + '|' + s.bar.join(',') + '|' + s.av.join(',') + '|' + (t || ''); }
function utanEn(t, d) { const i = t.indexOf(d); return t.slice(0, i).concat(t.slice(i + 1)); }
/* how many of the dice can still be used from here */
function maxAnv(s, p, t, memo) {
  if (!t.length) return 0;
  const k = nyckel(s, p + ':' + t.slice().sort().join(''));
  if (memo.has(k)) return memo.get(k);
  let best = 0;
  for (const d of new Set(t)) {
    for (const m of enkla(s, p, d)) {
      best = Math.max(best, 1 + maxAnv(gor(s, p, m), p, utanEn(t, d), memo));
      if (best === t.length) break;
    }
    if (best === t.length) break;
  }
  memo.set(k, best);
  return best;
}
/* the single moves that are legal now, with t = the dice not used yet this turn */
function lagliga(s, p, t) {
  const memo = new Map();
  const mx = maxAnv(s, p, t, memo);
  if (!mx) return [];
  let ut = [];
  for (const d of new Set(t)) {
    for (const m of enkla(s, p, d)) if (1 + maxAnv(gor(s, p, m), p, utanEn(t, d), memo) === mx) ut.push(m);
  }
  if (mx === 1 && t.length === 2 && t[0] !== t[1]) {
    const hog = Math.max(t[0], t[1]);
    if (ut.some((m) => m.d === hog)) ut = ut.filter((m) => m.d === hog);
  }
  return ut;
}
/* every end position of a whole turn (for Kotten) */
function slutLagen(s, p, t) {
  const ut = new Map();
  const sett = new Set();
  const steg = (x, rest, drag) => {
    const lag = lagliga(x, p, rest);
    if (!lag.length) { const k = nyckel(x); if (!ut.has(k)) ut.set(k, { lage: x, drag }); return; }
    for (const m of lag) {
      const y = gor(x, p, m), r = utanEn(rest, m.d), k = nyckel(y, r.join(''));
      if (sett.has(k)) continue;
      sett.add(k);
      steg(y, r, drag.concat([m]));
    }
  };
  steg(s, t, []);
  return [...ut.values()];
}
function pip(s, p) {
  let n = s.bar[p] * 25;
  for (let i = 0; i < 24; i++) n += egna(s, p, i) * (p === 0 ? i + 1 : 24 - i);
  return n;
}
function bakerst(s, p) {
  if (s.bar[p]) return p === 0 ? 24 : -1;
  if (p === 0) { for (let i = 23; i >= 0; i--) if (egna(s, 0, i)) return i; return -1; }
  for (let i = 0; i < 24; i++) if (egna(s, 1, i)) return i;
  return 24;
}
const SKOTT = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3];
function skottRisk(s, p, i) {
  const o = 1 - p;
  let miss = 1;
  const kollat = new Set();
  const fran = [];
  for (let j = 0; j < 24; j++) if (egna(s, o, j)) fran.push(j);
  if (s.bar[o]) fran.push(o === 0 ? 24 : -1);
  for (const j of fran) {
    const avst = (i - j) * DIR[o];
    if (avst >= 1 && avst <= 12 && !kollat.has(avst)) { kollat.add(avst); miss *= 1 - SKOTT[avst] / 36; }
  }
  return Math.min(0.9, 1 - miss);
}
function varde(s, p) {
  const o = 1 - p;
  if (s.av[p] === 15) return 1e6;
  if (s.av[o] === 15) return -1e6;
  let v = pip(s, o) - pip(s, p);
  const kontakt = p === 0 ? bakerst(s, 0) > bakerst(s, 1) : bakerst(s, 1) < bakerst(s, 0);
  if (!kontakt) return v + 3 * (s.av[p] - s.av[o]);
  v += 10 * s.bar[o] - 10 * s.bar[p];
  let rad = 0, langst = 0;
  const ordning = p === 0 ? [...Array(24).keys()] : [...Array(24).keys()].reverse();
  for (const i of ordning) {
    const n = egna(s, p, i);
    if (n >= 2) { v += 2 + (hemma(i, p) ? 3 : 0); rad++; langst = Math.max(langst, rad); } else rad = 0;
    if (n === 1) {
      const forlust = p === 0 ? 24 - i : i + 1;
      v -= skottRisk(s, p, i) * (8 + forlust / 2);
    }
    if (n > 3) v -= (n - 3) * 0.6;
  }
  v += langst * langst * 0.8;
  return v;
}
function valjTur(s, p, t, niva) {
  const alla = slutLagen(s, p, t);
  if (!alla.length || !alla[0].drag.length) return [];
  if (niva === 'snall') return alla[Math.floor(Math.random() * alla.length)].drag;
  let best = alla[0], bv = -Infinity;
  for (const a of alla) { const v = varde(a.lage, p) + Math.random() * 0.05; if (v > bv) { bv = v; best = a; } }
  return best.drag;
}

/* ---------------- game state ---------------- */
const G = { mode: 'kotten', niva: 'snall', s: startLage(), tur: 0, fas: 'meny', tarn: [], kvar: [], vald: null, lag: [],
  fore: null, vinnare: null, kod: 0, tut: -1, turer: 0, nyss: null };
const NAMN = () => (G.mode === 'tva' ? ['Spelare 1', 'Spelare 2'] : ['Du', 'Kotten']);
function arKotten(p) { return G.mode === 'kotten' && p === 1; }
function prat(t, bild) { $('#prat').textContent = t; $('#kottenbild').src = 'kotten/' + (bild || 'hej-utan') + '.svg'; }

/* ---------------- drawing ---------------- */
const BW = 744, BH = 520, FR = 16, PW = 50, BAR = 44, PL = 200, R = 22, TRAY = 68;
function kolX(c) { return c < 6 ? FR + c * PW : FR + 6 * PW + BAR + (c - 6) * PW; }
function spetsGeo(i) {
  if (i <= 11) return { x: kolX(11 - i), top: false };
  return { x: kolX(i - 12), top: true };
}
function liggande() { const W = document.documentElement.clientWidth, H = window.innerHeight; return W / H >= 1 && W >= 640; }
/* the board lies down: on a wide screen, or on a phone where that gives larger points (.tvars) */
function bradLigger() { return liggande() || $('.na-spel').classList.contains('tvars'); }
function el(name, a, parent) { const e = document.createElementNS(SVGNS, name); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }

function rita() {
  const svg = $('#brade');
  const lig = bradLigger();
  svg.setAttribute('viewBox', lig ? `0 0 ${BW} ${BH}` : `0 0 ${BH} ${BW}`);
  svg.classList.toggle('liggande', lig);
  svg.innerHTML = '';
  const g = el('g', lig ? {} : { transform: `translate(${BH} 0) rotate(90)` }, svg);
  const s = G.s;
  const txt = (x, y, t, attrs) => { const e = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, attrs || {}), g); if (!lig) e.setAttribute('transform', `rotate(-90 ${x} ${y})`); e.textContent = t; return e; };
  el('rect', { x: 0, y: 0, width: BW, height: BH, rx: 18, fill: '#6b3f22' }, g);
  el('rect', { x: FR, y: FR, width: 6 * PW, height: BH - 2 * FR, fill: '#e2c693' }, g);
  el('rect', { x: FR + 6 * PW + BAR, y: FR, width: 6 * PW, height: BH - 2 * FR, fill: '#e2c693' }, g);
  el('rect', { x: FR + 6 * PW, y: FR, width: BAR, height: BH - 2 * FR, fill: '#55311a' }, g);
  el('rect', { x: BW - TRAY + 6, y: FR, width: TRAY - 6 - FR + 10, height: BH / 2 - FR - 6, rx: 8, fill: '#55311a' }, g);
  el('rect', { x: BW - TRAY + 6, y: BH / 2 + 6, width: TRAY - 6 - FR + 10, height: BH / 2 - FR - 6, rx: 8, fill: '#55311a' }, g);
  const kanFran = new Set(G.fas === 'flytta' && !arKotten(G.tur) ? G.lag.map((m) => String(m.fran)) : []);
  const mal = new Set(G.fas === 'flytta' && G.vald != null ? G.lag.filter((m) => String(m.fran) === String(G.vald)).map((m) => String(m.till)) : []);
  for (let i = 0; i < 24; i++) {
    const { x, top } = spetsGeo(i);
    const y0 = top ? FR : BH - FR, y1 = top ? FR + PL : BH - FR - PL;
    const farg = i % 2 ? '#8a3b2a' : '#f3e2b8';
    el('path', { d: `M${x} ${y0} L${x + PW / 2} ${y1} L${x + PW} ${y0} Z`, fill: farg }, g);
    if (mal.has(String(i))) el('path', { class: 'mal', d: `M${x} ${y0} L${x + PW / 2} ${y1} L${x + PW} ${y0} Z` }, g);
    txt(x + PW / 2, top ? FR + PL + 14 : BH - FR - PL - 14, String(i + 1), { fill: 'rgba(63,58,52,.55)', style: 'font-size:13px' });
  }
  /* checkers on points */
  for (let i = 0; i < 24; i++) {
    const v = s.b[i]; if (!v) continue;
    const n = Math.abs(v), p = v > 0 ? 0 : 1;
    const { x, top } = spetsGeo(i);
    const vis = Math.min(n, 5);
    for (let k = 0; k < vis; k++) {
      const cy = top ? FR + R + k * 2 * R * 0.92 : BH - FR - R - k * 2 * R * 0.92;
      const sista = k === vis - 1;
      pjas(g, x + PW / 2, cy, p, sista && kanFran.has(String(i)), sista && String(G.vald) === String(i), G.nyss === i && sista);
      if (sista && n > 5) txt(x + PW / 2, cy, String(n), { fill: p === 0 ? '#3f3a34' : '#fffaf3' });
    }
  }
  /* bar: light side's checkers in the lower half, dark in the upper */
  const bx = FR + 6 * PW + BAR / 2;
  for (const p of [0, 1]) {
    for (let k = 0; k < Math.min(s.bar[p], 4); k++) {
      const cy = p === 0 ? BH / 2 + 40 + k * 2 * R * 0.9 : BH / 2 - 40 - k * 2 * R * 0.9;
      const sista = k === Math.min(s.bar[p], 4) - 1;
      pjas(g, bx, cy, p, sista && kanFran.has('bar') && G.tur === p, sista && G.vald === 'bar' && G.tur === p, false);
      if (sista && s.bar[p] > 4) txt(bx, cy, String(s.bar[p]), { fill: p === 0 ? '#3f3a34' : '#fffaf3' });
    }
  }
  /* borne off: thin slabs in the trays (light below, dark above) */
  const tx = BW - TRAY + 12, tw = TRAY - 24 + 4;
  for (const p of [0, 1]) {
    for (let k = 0; k < s.av[p]; k++) {
      const y = p === 0 ? BH - FR - 10 - k * 14 : FR + 4 + k * 14;
      el('rect', { x: tx, y, width: tw, height: 11, rx: 4, fill: p === 0 ? '#f6efe0' : '#3b2f2a', stroke: p === 0 ? '#a88f5e' : '#1d1714', 'stroke-width': 1.5 }, g);
    }
  }
  if (mal.has('av')) {
    const p = G.tur;
    el('rect', { class: 'mal', x: BW - TRAY + 6, y: p === 0 ? BH / 2 + 6 : FR, width: TRAY - 6 - FR + 10, height: BH / 2 - FR - 6, rx: 8 }, g);
  }
  /* tap areas: each point's whole strip, out over the frame at the edges (the points are narrow on
     a phone; the neighbours' strips are never covered) */
  const kant = kolX(11) + PW;
  for (let i = 0; i < 24; i++) {
    const { x, top } = spetsGeo(i);
    const x0 = x === FR ? 0 : x, x1 = x + PW === kant ? BW - TRAY : x + PW;
    el('rect', { class: 'hit', 'data-p': i, x: x0, y: top ? 0 : BH / 2, width: x1 - x0, height: BH / 2 }, g);
  }
  el('rect', { class: 'hit', 'data-p': 'bar', x: FR + 6 * PW, y: 0, width: BAR, height: BH }, g);
  el('rect', { class: 'hit', 'data-p': 'av', x: BW - TRAY, y: 0, width: TRAY, height: BH }, g);
}
function pjas(g, cx, cy, p, kan, vald, ny) {
  const c = el('circle', { cx, cy, r: R - 1.5, fill: p === 0 ? '#f6efe0' : '#3b2f2a', stroke: p === 0 ? '#a88f5e' : '#1d1714', 'stroke-width': 2.5 }, g);
  el('circle', { cx, cy, r: R - 9, fill: 'none', stroke: p === 0 ? '#d9c8a2' : '#5a4a40', 'stroke-width': 2 }, g);
  if (kan) c.setAttribute('class', 'kan');
  if (vald) c.setAttribute('class', 'vald');
  if (ny) el('circle', { cx, cy, r: R + 3, fill: 'none', stroke: '#4fae94', 'stroke-width': 3 }, g);
}

const PRICK = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
function tarningSvg(v, cls) {
  return `<svg viewBox="0 0 100 100" class="${cls}" role="img" aria-label="Tärning ${v}"><rect x="5" y="5" width="90" height="90" rx="18" fill="#fffaf3" stroke="#a88f5e" stroke-width="5"/>${PRICK[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#3f3a34"/>`).join('')}</svg>`;
}
function visaTarningar(rull) {
  const anv = G.kvar.slice();
  const liten = G.tarn.length > 2;
  $('#tarningar').classList.toggle('fyra', liten);
  $('#tarningar').innerHTML = G.tarn.map((v) => {
    const i = anv.indexOf(v);
    const used = i < 0;
    if (!used) anv.splice(i, 1);
    return tarningSvg(v, (liten ? 'liten ' : '') + (used ? 'anvand ' : '') + (rull ? 'rullar' : ''));
  }).join('');
}
function ritaSpelare() {
  const nm = NAMN();
  $('#spelare').innerHTML = [0, 1].map((p) => `<div class="${G.tur === p && G.fas !== 'slut' ? 'tur' : ''}"><span class="pj ${p ? 's' : 'v'}"></span><span class="namn">${nm[p]}</span><small>kvar ${pip(G.s, p)} · ute ${G.s.av[p]}</small></div>`).join('');
}
function uppdatera(rull) {
  rita(); ritaSpelare(); visaTarningar(rull);
  $('#kasta').disabled = !(G.fas === 'kasta' && !arKotten(G.tur));
  $('#kasta').hidden = G.fas === 'slut';
  $('#angra').hidden = !(G.fas === 'flytta' && G.angra.length && !arKotten(G.tur));
}

/* ---------------- flow ---------------- */
function nyttSpel(mode, niva) {
  G.kod++;
  G.mode = mode; G.niva = niva || 'snall';
  G.s = startLage(); G.tarn = []; G.kvar = []; G.vald = null; G.lag = []; G.vinnare = null; G.turer = 0; G.angra = []; G.nyss = null;
  G.tut = mode === 'lar' ? 0 : -1;
  $('#slut').hidden = true;
  VL.visa('spel');
  if (mode === 'lar') { tutStart(); VL.passa(); return; }
  /* who starts: one die each, the higher starts and plays both numbers */
  let a, b;
  do { a = 1 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * 6); } while (a === b);
  G.fore = [a, b];
  G.tur = a > b ? 0 : 1;
  const nm = NAMN();
  const vem = G.tur === 0 ? (mode === 'tva' ? 'Spelare 1 börjar' : 'Du börjar') : (mode === 'tva' ? 'Spelare 2 börjar' : 'Jag börjar');
  prat(`${nm[0]} slog ${a} och ${nm[1].toLowerCase() === 'kotten' ? 'jag' : nm[1]} slog ${b}. ${vem} med ${Math.max(a, b)} och ${Math.min(a, b)}.`);
  G.fas = 'start'; G.tarn = [a, b]; G.kvar = [];
  uppdatera(true);
  VL.passa();
  const kod = G.kod;
  setTimeout(() => { if (kod === G.kod) { VL.sparr(); borjaTur([a, b], true); } }, snabb ? 0 : 2200);
}

function borjaTur(t, start) {
  G.tarn = t[0] === t[1] ? [t[0], t[0], t[0], t[0]] : t.slice();
  G.kvar = G.tarn.slice();
  G.angra = []; G.vald = null; G.turer++;
  G.lag = lagliga(G.s, G.tur, G.kvar);
  const nm = NAMN(), jag = arKotten(G.tur);
  if (!G.lag.length) {
    G.fas = 'vantar';
    prat(`${jag ? 'Jag' : nm[G.tur]} slog ${t[0]} och ${t[1]} men kan inte flytta. Turen går över.`, 'granskar-utan');
    uppdatera(!start);
    const kod = G.kod;
    setTimeout(() => { if (kod === G.kod) nastaTur(); }, snabb ? 0 : 1800);
    return;
  }
  G.fas = 'flytta';
  if (jag) { uppdatera(!start); kottenSpelar(); return; }
  if (G.tut >= 0 && TUT[G.tut].efterKast) prat(TUT[G.tut].efterKast);
  else if (t[0] === t[1]) prat(`${G.mode === 'tva' ? nm[G.tur] + ' slog' : 'Du slog'} dubbel ${t[0]}! Det blir fyra drag med ${t[0]}.`);
  else if (G.s.bar[G.tur]) prat(`${t[0]} och ${t[1]}. Pjäsen på baren måste in först. Tryck på den.`);
  else prat(`${G.mode === 'tva' ? nm[G.tur] + ': ' : ''}${t[0]} och ${t[1]}. Tryck på en pjäs som lyser, sedan dit den ska.`);
  if (G.s.bar[G.tur]) G.vald = 'bar';
  uppdatera(!start);
}

function kasta(a, b) {
  if (G.fas !== 'kasta' || arKotten(G.tur)) return false;
  const tut = G.tut >= 0 ? TUT[G.tut] : null;
  const t = a ? [a, b || a] : (tut ? tut.tarn.slice() : [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
  VL.ljud('tarning');
  borjaTur(t);
  return true;
}

function tryck(id) {
  if (G.fas !== 'flytta' || arKotten(G.tur)) { window.__sma && window.__sma('pet'); return false; }
  const key = String(id);
  if (G.vald != null) {
    const val = G.lag.filter((m) => String(m.fran) === String(G.vald) && String(m.till) === key);
    if (val.length) { val.sort((x, y) => x.d - y.d); flytta(val[0]); return true; }
  }
  if (G.lag.some((m) => String(m.fran) === key)) { G.vald = id === 'bar' ? 'bar' : +id; VL.ljud('plock'); rita(); return true; }
  if (G.vald != null) {
    VL.ljud('fel');
    const s = G.s, i = +id;
    if (!isNaN(i) && andras(s, G.tur, i) >= 2) prat(`Spets ${i + 1} är stängd – där står två eller fler av motståndarens pjäser.`, 'granskar-utan');
    else prat('Dit kan den inte gå med de här tärningarna. Platserna som lyser går bra.', 'granskar-utan');
  } else if (G.lag.length) {
    prat('Tryck först på en pjäs som har en gul ring.', 'granskar-utan');
  }
  return false;
}

async function flytta(m) {
  const p = G.tur, nm = NAMN(), jag = arKotten(p);
  G.angra.push({ s: kopia(G.s), kvar: G.kvar.slice() });
  G.s = gor(G.s, p, m);
  G.kvar = utanEn(G.kvar, m.d);
  G.nyss = m.till === 'av' ? null : m.till;
  G.vald = null;
  if (G.s.slog) { VL.ljud(jag ? 'fel' : 'ratt'); prat(jag ? 'Jag slog ut din pjäs! Den får börja om från baren.' : `${G.mode === 'tva' ? nm[p] + ' slog' : 'Du slog'} ut en pjäs! Den får börja om från baren.`, jag ? 'granskar-utan' : 'jublar-utan'); }
  else if (m.till === 'av') { VL.ljud('plats'); if (!jag) prat(`Ut! ${15 - G.s.av[p]} kvar.`); }
  else VL.ljud('plats');
  if (G.s.av[p] === 15) { slut(p); return; }
  G.lag = lagliga(G.s, p, G.kvar);
  if (!jag && G.lag.length && G.s.bar[p]) G.vald = 'bar';
  if (!jag && G.lag.length && !G.s.slog && m.till !== 'av') {
    const t = G.kvar;
    prat(`${t.length === 1 ? 'En tärning kvar: ' + t[0] : 'Kvar: ' + t.join(', ')}.`);
  }
  uppdatera(false);
  if (!G.lag.length && !jag) {
    G.fas = 'klar';
    $('#angra').hidden = false;
    const kod = G.kod;
    await vanta(G.tut >= 0 ? 900 : 1300);
    if (kod !== G.kod || G.fas !== 'klar') return;
    if (G.tut >= 0) { tutNasta(); return; }
    nastaTur();
  }
}

function angra() {
  if (!(G.fas === 'flytta' || G.fas === 'klar') || !G.angra.length || arKotten(G.tur)) return false;
  const a = G.angra.pop();
  G.s = a.s; G.kvar = a.kvar; G.fas = 'flytta'; G.vald = null; G.nyss = null;
  G.lag = lagliga(G.s, G.tur, G.kvar);
  if (G.s.bar[G.tur]) G.vald = 'bar';
  prat('Ångrat. Gör ett annat drag.');
  uppdatera(false);
  return true;
}

async function kottenSpelar() {
  const kod = G.kod, p = G.tur;
  prat(`Jag slog ${G.tarn[0]} och ${G.tarn[G.tarn.length - 1]}. Jag tänker …`, 'granskar-utan');
  await vanta(700);
  if (kod !== G.kod) return;
  const drag = valjTur(G.s, p, G.kvar, G.niva);
  for (const m of drag) {
    if (kod !== G.kod) return;
    const ok = G.lag.find((x) => String(x.fran) === String(m.fran) && String(x.till) === String(m.till) && x.d === m.d);
    if (!ok) { window.__errs.push('kotten: olagligt drag ' + JSON.stringify(m)); break; }
    await flytta(ok);
    if (G.fas === 'slut') return;
    await vanta(550);
  }
  if (kod !== G.kod) return;
  nastaTur();
}

function nastaTur() {
  VL.sparr();
  G.tur = 1 - G.tur;
  G.fas = 'kasta'; G.tarn = []; G.kvar = []; G.lag = []; G.vald = null; G.angra = []; G.nyss = null;
  const nm = NAMN();
  if (arKotten(G.tur)) {
    prat('Nu är det min tur.');
    uppdatera(false);
    const kod = G.kod;
    setTimeout(() => {
      if (kod !== G.kod || G.fas !== 'kasta') return;
      VL.ljud('tarning');
      borjaTur([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
    }, snabb ? 0 : 900);
  } else {
    prat(G.mode === 'tva' ? `${nm[G.tur]}:s tur. Kasta tärningarna.` : 'Din tur! Kasta tärningarna.');
    uppdatera(false);
  }
}

function slut(p) {
  G.fas = 'slut'; G.vinnare = p;
  VL.sparr();
  const nm = NAMN();
  if (arKotten(p)) prat('Jag fick ut alla mina pjäser först. Bra kämpat! Vill du spela igen?', 'jublar-utan');
  else {
    prat(G.mode === 'tva' ? `${nm[p]} fick ut alla femton först och vann!` : 'Du fick ut alla femton först. Du vann!', 'jublar-utan');
    VL.ljud('vinst'); VL.fest();
  }
  $('#slut').hidden = false;
  uppdatera(false);
}

/* ---------------- tutorial ---------------- */
function lage(spec) {
  const s = { b: new Array(24).fill(0), bar: [spec.bar || 0, 0], av: [spec.av || 0, 0] };
  for (const k in spec.v || {}) s.b[+k - 1] = spec.v[k];
  for (const k in spec.m || {}) s.b[+k - 1] = -spec.m[k];
  const motPa = Object.values(spec.m || {}).reduce((a, b) => a + b, 0);
  s.av[1] = 15 - motPa;
  return s;
}
/* points here are the light side's numbers 1–24 */
const TUT = [
  { lage: { v: { 13: 2, 8: 1 }, m: { 19: 3, 1: 2 } }, tarn: [3, 1],
    text: 'Dina pjäser är ljusa. De går från spets 24 uppe till höger, åt vänster, ner och till höger mot spets 1. Tryck på Kasta tärningarna.',
    efterKast: '3 och 1. Tryck på en pjäs som har en gul ring, sedan på en spets som lyser. Du får flytta en pjäs 3 steg och en pjäs 1 steg.' },
  { lage: { v: { 13: 2 }, m: { 8: 2, 19: 3 } }, tarn: [5, 2],
    text: 'På spets 8 står två mörka pjäser. Då är spetsen stängd – där får du inte landa. Kasta!',
    efterKast: '5 och 2. Från 13 kan femman inte landa på 8. Gå 2 steg först, sedan 5.' },
  { lage: { v: { 11: 1, 10: 1 }, m: { 7: 1, 20: 2 } }, tarn: [4, 3],
    text: 'Kottens pjäs på spets 7 står ensam. En ensam pjäs kan slås ut! Kasta.',
    efterKast: '4 och 3. Flytta pjäsen på 11 fyra steg till 7 – då slår du ut Kottens pjäs.' },
  { lage: { bar: 1, v: { 6: 2 }, m: { 3: 2, 4: 2 } }, tarn: [3, 5],
    text: 'Nu är det du som blev utslagen. Din pjäs står på baren i mitten och måste in först, i Kottens hemfält uppe till höger. Kasta!',
    efterKast: '3 och 5. Pjäsen går in på spets 22 med trean eller på spets 20 med femman. Tryck på spetsen som lyser.' },
  { lage: { v: { 13: 2, 8: 2 }, m: { 19: 2 } }, tarn: [2, 2],
    text: 'Om båda tärningarna visar samma tal får du flytta fyra gånger. Kasta!' },
  { lage: { v: { 6: 3, 4: 2, 2: 2, 1: 2 }, av: 6, m: { 20: 3 } }, tarn: [6, 4],
    text: 'Alla dina pjäser är hemma, på spets 1–6. Nu får du flytta ut dem! Kasta.',
    efterKast: '6 och 4. Tryck på en pjäs och sedan på facket längst ut för att flytta ut den.' }
];
function tutStart() {
  VL.sparr();
  const t = TUT[G.tut];
  G.s = lage(t.lage); G.tur = 0; G.fas = 'kasta'; G.tarn = []; G.kvar = []; G.lag = []; G.vald = null; G.angra = []; G.nyss = null;
  prat(t.text);
  uppdatera(false);
}
function tutNasta() {
  VL.sparr();
  G.tut++;
  if (G.tut >= TUT.length) {
    G.tut = -1; G.fas = 'slut'; G.vinnare = 0;
    prat('Bra! Nu kan du nard. Den som först får ut alla femton pjäser vinner. Spela mot Kotten!', 'jublar-utan');
    VL.fest();
    $('#slut').hidden = false;
    uppdatera(false);
    return;
  }
  tutStart();
}

/* ---------------- origin card ---------------- */
const URSPRUNG = {
  plats: 'Iran (Persien)', platsKort: 'Iran', varldsdel: 'Asien', lat: 32.5, lon: 53.7,
  tid: [
    { ar: -3000, nar: 'Omkring 3000 f.Kr.', text: 'I "Brända staden" i östra Iran hittade forskare ett spelbräde, två tärningar och 60 pjäser. Är det nards förfader? Forskarna är inte överens.', osaker: true },
    { ar: 550, nar: '200–500-talet', text: 'Nard (nardšir) finns i Persien. Den äldsta beskrivningen av reglerna finns i en skrift från 500-talet.' },
    { ar: 1010, nar: 'Omkring år 1000', text: 'Diktverket Shahnameh berättar att vismannen Bozorgmehr uppfann nard.', osaker: true }
  ],
  fakta: [
    { text: 'Shahnameh berättar att en kung i Indien skickade schack till Persien som en gåta. Vismannen Bozorgmehr löste den – och svarade med ett eget spel: nard. Det är en berättelse, inte ett bevis.', osaker: true },
    { text: 'I Iran heter spelet takhte nard, "nardbrädet". I Turkiet heter det tavla och i Europa backgammon.' },
    { text: 'Med två tärningar finns 36 utfall. Summan 7 kommer oftast – på 6 av 36 sätt.' },
    { text: 'Spelet sprids från Persien till Georgien, Azerbajdzjan och Ryssland, där det kallas nardy.' }
  ],
  ord: { orig: 'نرد', lang: 'fa', dir: 'rtl', latin: 'nard', betyder: 'Spelets namn på persiska (farsi), som skrivs från höger till vänster. Takhte nard (تخته نرد) betyder "nardbrädet". Uttalas "nard".' },
  slakt: 'Brädspel med två tärningar (tables-familjen): kanske släkt med Urspelet från Mesopotamien → nard i Persien → tavla, tric-trac och backgammon. På svenska kallades backgammon förr "brädspel".',
  material: '<svg viewBox="0 0 96 72" aria-hidden="true"><rect x="2" y="6" width="92" height="60" rx="6" fill="#6b3f22"/><rect x="8" y="11" width="36" height="50" fill="#e2c693"/><rect x="52" y="11" width="36" height="50" fill="#e2c693"/><g fill="#8a3b2a"><path d="M8 11 l6 20 l6 -20z M26 11 l6 20 l6 -20z M52 11 l6 20 l6 -20z M70 11 l6 20 l6 -20z M14 61 l6 -20 l6 20z M32 61 l6 -20 l6 20z M58 61 l6 -20 l6 20z M76 61 l6 -20 l6 20z"/></g><circle cx="20" cy="54" r="5" fill="#f6efe0" stroke="#a88f5e"/><circle cx="76" cy="18" r="5" fill="#3b2f2a"/><rect x="40" y="28" width="16" height="16" rx="3" fill="#fffaf3" stroke="#3f3a34"/><circle cx="45" cy="33" r="1.6"/><circle cx="51" cy="39" r="1.6"/></svg>'
};

/* ---------------- wiring ---------------- */
$('#b-lar').addEventListener('click', () => nyttSpel('lar'));
$('#b-snall').addEventListener('click', () => nyttSpel('kotten', 'snall'));
$('#b-klurig').addEventListener('click', () => nyttSpel('kotten', 'klurig'));
$('#b-tva').addEventListener('click', () => nyttSpel('tva'));
$('#kasta').addEventListener('click', () => kasta());
$('#angra').addEventListener('click', () => angra());
$('#igen').addEventListener('click', () => nyttSpel(G.mode === 'lar' ? 'kotten' : G.mode, G.niva));
$('#brade').addEventListener('click', (e) => {
  const h = e.target.closest('[data-p]');
  if (h) tryck(h.dataset.p === 'bar' || h.dataset.p === 'av' ? h.dataset.p : +h.dataset.p);
});
window.addEventListener('resize', () => { if (G.fas !== 'meny') rita(); });
/* portrait: the board as large as the width allows while the whole game stays in view
   (landscape: the CSS sets it beside the side column) */
/* x is the width of one point in px, so that the layouts compare by what the child taps */
const bradBredd = () => (bradLigger() ? BW : BH) / PW;
VL.passa({
  ram: $('.na-spel'), min: 12, steg: 0.05, lagen: ['', 'tvars'],
  aktiv() { return !liggande(); },
  byt() { rita(); },
  satt(x) { $('#brade').style.maxWidth = x == null ? '' : (x * bradBredd()) + 'px'; },
  max() { return $('#brade').getBoundingClientRect().width / bradBredd(); }
});
VL.ursprung($('#ursprung'), URSPRUNG);
VL.narVisas((id) => { if (id !== 'spel') { G.kod++; G.fas = 'meny'; } });
G.angra = [];
rita();

/* ---------------- test hook ---------------- */
window.__nard = {
  start(mode, niva) { nyttSpel(mode || 'kotten', niva || 'snall'); return this.state(); },
  state() {
    return {
      mode: G.mode, niva: G.niva, fas: G.fas, tur: G.tur, tarn: G.tarn.slice(), kvar: G.kvar.slice(), tut: G.tut, turer: G.turer,
      b: G.s.b.slice(), bar: G.s.bar.slice(), av: G.s.av.slice(), pip: [pip(G.s, 0), pip(G.s, 1)],
      kan: G.lag.map((m) => ({ fran: m.fran, till: m.till, d: m.d })), vald: G.vald, vinnare: G.vinnare, errs: window.__errs.slice()
    };
  },
  kasta(a, b) { return kasta(a, b); },
  /* move one checker: fran = point index 0–23 or 'bar', till = index or 'av' */
  flytta(fran, till) { return tryck(fran) && tryck(till); },
  /* let Kotten's brain play the whole turn for the side to move (for tests) */
  async aiTur(niva) {
    const drag = valjTur(G.s, G.tur, G.kvar, niva || 'klurig');
    for (const m of drag) { tryck(m.fran); tryck(m.till); }
    return drag.length;
  },
  angra() { return angra(); },
  snabb(v) { snabb = v !== false; VL.tyst(snabb); return snabb; },
  motor: { startLage, lagliga, slutLagen, valjTur, varde, pip, gor }
};
