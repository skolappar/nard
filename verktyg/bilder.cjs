/* Makes delningsbild.png (1200x630), icon-180.png and icon-512.png from an HTML/SVG card.
   Run from the app folder: node verktyg/bilder.cjs */
const { chromium } = require('playwright');
const path = require('path');
const DIR = path.join(__dirname, '..');

const TITEL = 'Nard';
const UNDER = 'Två tärningar, femton pjäser var och en lång väg hem. Ett av världens äldsta brädspel, från Iran.';
const FARG = '#f4e7c9';

function konst() {
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500">';
  s += '<rect x="0" y="0" width="500" height="500" rx="40" fill="#6b4226"/>';
  s += '<rect x="24" y="24" width="452" height="452" rx="14" fill="#e9d3a3"/>';
  s += '<rect x="236" y="24" width="28" height="452" fill="#4f2f1b"/>';
  const w = 212 / 6;
  for (let i = 0; i < 12; i++) {
    const x = i < 6 ? 24 + i * w : 264 + (i - 6) * w;
    const f1 = i % 2 ? '#f3e6c4' : '#8a3a2b', f2 = i % 2 ? '#8a3a2b' : '#f3e6c4';
    s += `<path d="M${x} 24 L${x + w} 24 L${x + w / 2} 210 Z" fill="${f1}"/>`;
    s += `<path d="M${x} 476 L${x + w} 476 L${x + w / 2} 290 Z" fill="${f2}"/>`;
  }
  const pj = (cx, cy, svart) => `<circle cx="${cx}" cy="${cy}" r="16" fill="${svart ? '#3b2f2a' : '#f6efe0'}" stroke="${svart ? '#1d1714' : '#a88f5e'}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="${svart ? '#5a4a42' : '#d8c8a4'}" stroke-width="2"/>`;
  const stapel = (i, n, svart, upp) => { const x = (i < 6 ? 24 + i * w : 264 + (i - 6) * w) + w / 2; for (let k = 0; k < n; k++) s += pj(x, upp ? 42 + k * 33 : 458 - k * 33, svart); };
  stapel(0, 5, false, false); stapel(4, 3, true, false); stapel(6, 5, true, false); stapel(11, 2, false, false);
  stapel(0, 5, true, true); stapel(4, 3, false, true); stapel(6, 5, false, true); stapel(11, 2, true, true);
  const t = (x, y, r, prick) => { s += `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="96" height="96" rx="20" fill="#fffaf3" stroke="#3f3a34" stroke-width="5"/>`; prick.forEach(([a, b]) => { s += `<circle cx="${a}" cy="${b}" r="10" fill="#3f3a34"/>`; }); s += '</g>'; };
  t(120, 200, -14, [[26, 26], [48, 48], [70, 70]]);
  t(280, 210, 10, [[26, 26], [70, 26], [26, 70], [70, 70], [26, 48], [70, 48]]);
  return s + '</svg>';
}

const kort = `<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:${FARG};font-family:'Trebuchet MS',system-ui,sans-serif;color:#3f3a34;display:flex;align-items:center;gap:50px;padding:0 60px;box-sizing:border-box">
<div style="flex:1"><div style="font-size:30px;font-weight:800;color:#b94f37;letter-spacing:1px">VÄRLDENS SPEL</div>
<div style="font-size:86px;font-weight:800;line-height:1.02;margin:10px 0 22px">${TITEL}</div>
<div style="font-size:34px;line-height:1.3">${UNDER}</div>
<div style="font-size:26px;margin-top:28px;color:#6f675c">skolappar.org</div></div>
<div style="width:500px;height:500px">${konst()}</div></body></html>`;
const ikon = (n) => `<!doctype html><html><body style="margin:0;width:${n}px;height:${n}px;background:${FARG};display:flex;align-items:center;justify-content:center"><div style="width:${n * 0.86}px;height:${n * 0.86}px">${konst()}</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(kort); await p.screenshot({ path: path.join(DIR, 'delningsbild.png') });
  for (const n of [180, 512]) {
    await p.setViewportSize({ width: n, height: n });
    await p.setContent(ikon(n)); await p.screenshot({ path: path.join(DIR, `icon-${n}.png`) });
  }
  await b.close();
})();
