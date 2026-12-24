// Reel cover (9:16, 2160x3840) — three concepts composed from the job's own art:
//   • Open Peeps characters (CC0, Pablo Stanley via @dicebear/open-peeps) from scripts/make-peep.mjs
//   • job SVGs roughened by scripts/roughen-svg.mjs (messy desk, beach photo, ruler)
//   • Rough.js shapes + perfect-freehand marker strokes generated here (deterministic seeds)
//   • editable HTML typography (Noto Sans + Sriracha bundled in public/fonts)
// then screenshots each with headless Chrome.
// Usage: node jobs/tai-sao-chung-ta-hay-so-sanh-ban-than-voi-nguoi-khac/thumbnail/build/build-thumbnails.mjs
// All key content stays inside the centre square (y 840–3000): Facebook's uploader crops the cover to it.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const thumbDir = resolve(here, '..');
const art = join(thumbDir, 'art');
const root = resolve(thumbDir, '../../..');
const require = createRequire(join(root, 'package.json'));
const rough = require('roughjs');
const { getStroke } = require('perfect-freehand');

const W = 2160, H = 3840;
const C = { ink: '#171717', secondary: '#334155', red: '#D62828', navy: '#172554', yellow: '#F4C542', blue: '#2563EB', white: '#FFFFFF', gray: '#94A3B8' };
const img = (name, style) => `<img src="file://${join(art, name)}" style="position:absolute;${style}">`;
const fonts = join(root, 'public/fonts');

const base = (body) => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>
@font-face{font-family:"Noto Sans";src:url("file://${fonts}/NotoSans-Variable.ttf");font-weight:100 900}
@font-face{font-family:"Sriracha";src:url("file://${fonts}/Sriracha-Regular.ttf")}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.t{position:absolute;font-family:"Noto Sans",Arial,sans-serif;font-weight:800;color:${C.ink};letter-spacing:-0.025em;line-height:1}
.h{position:absolute;font-family:"Sriracha",cursive;color:${C.ink};line-height:1.05}
svg.ov{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible}
</style></head><body><div class="stage">${body}</div></body></html>`;
const layer = (inner) => `<svg class="ov" viewBox="0 0 ${W} ${H}">${inner}</svg>`;

const gen = rough.generator();
const toSvg = (drawable) => gen.toPaths(drawable).map((p) =>
  `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
function blob(d, fill, seed, shade) {
  let out = toSvg(gen.path(d, { fill, fillStyle: 'solid', stroke: 'none', roughness: 1.6, bowing: 1.2, seed }));
  if (shade) out += `<g opacity="0.35">${toSvg(gen.path(d, { fill: shade, fillStyle: 'hachure', hachureGap: 26, hachureAngle: -41, fillWeight: 7, stroke: 'none', roughness: 2.2, seed: seed + 100 }))}</g>`;
  return out;
}
const circle = (x, y, d, o) => toSvg(gen.circle(x, y, d, { roughness: 1.4, bowing: 1, ...o }));

function samplePath(d) {
  const tok = d.match(/[MLC]|-?\d*\.?\d+/g); const pts = []; let i = 0, cmd = 'M', cur = [0, 0];
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[MLC]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M' || cmd === 'L') { cur = [num(), num()]; pts.push(cur); }
    else if (cmd === 'C') {
      const p1 = [num(), num()], p2 = [num(), num()], p3 = [num(), num()], p0 = cur;
      for (let t = 0.05; t <= 1.0001; t += 0.05) {
        const u = 1 - t;
        pts.push([u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
          u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]]);
      }
      cur = p3;
    }
  }
  return pts;
}
function marker(d, color, size = 26) {
  const o = getStroke(samplePath(d), { size, thinning: 0.55, smoothing: 0.6, streamline: 0.4, simulatePressure: true, start: { taper: size * 3 }, end: { taper: size * 4 } });
  return o.length ? `<path d="${o.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z" fill="${color}"/>` : '';
}
const markers = (list, color, size) => list.map((d) => marker(d, color, size)).join('');
const shadow = (px) => `filter:drop-shadow(${px}px ${Math.round(px * 1.25)}px 0 rgba(23,23,23,0.16))`;

const roughShape = (d, fill) => toSvg(gen.path(d, { fill, fillStyle: 'solid', stroke: C.ink, strokeWidth: 10, roughness: 1.3, bowing: 1, seed: d.length }));
const BLOB = 'M380 1660 C760 1500 1420 1500 1800 1660 C2020 1860 2000 2780 1780 2920 C1420 3040 740 3040 380 2920 C160 2760 170 1860 380 1660 Z';
const title = (html, top = 900, size = 250) => `<div class="t" style="left:0;width:${W}px;text-align:center;top:${top}px;font-size:${size}px;line-height:1.12">${html}</div>`;

// ---------- A — Subject / Stakes: An looks on while someone else is already a step higher ----------
const conceptA = base(`
${title(`Sao mình<br><span style="color:${C.red}">chậm hơn?</span>`, 875)}
${layer(markers(['M480 1508 C850 1490 1300 1498 1680 1480'], C.ink, 30))}
${layer(blob(BLOB, C.yellow, 11, '#C98A0B'))}
${layer(roughShape('M1320 2325 L1930 2325 L1930 2850 L1320 2850 Z', C.navy))}
${img('peer-a.svg', `left:1330px;top:1715px;width:610px;${shadow(14)}`)}
${img('an-concerned.svg', `left:290px;top:1950px;width:960px;${shadow(16)}`)}
`);

// ---------- B — Contrast: my backstage vs their highlight ----------
const conceptB = base(`
${title(`Đời mình <span style="color:${C.red}">≠</span> Ảnh họ`, 980, 210)}
${img('messy-desk-rough.svg', `left:200px;top:1560px;width:1000px;${shadow(14)}`)}
${img('beach-photo-rough.svg', `left:1130px;top:2020px;width:800px;transform:rotate(6deg);${shadow(18)}`)}
${img('an-tired.svg', `left:240px;top:2360px;width:620px;${shadow(12)}`)}
`);

// ---------- C — Metaphor: someone else used as the ruler ----------
const conceptC = base(`
${title(`Ai là <span style="color:${C.red}">thước đo?</span>`, 980, 240)}
${layer(blob(BLOB, C.blue, 21, '#172554'))}
${img('ruler-rough.svg', `left:380px;top:2110px;width:1400px;transform:rotate(-90deg);${shadow(12)}`)}
${img('an-tired.svg', `left:310px;top:2250px;width:600px;${shadow(14)}`)}
${img('peer-a.svg', `left:1290px;top:1660px;width:600px;${shadow(14)}`)}
`);

const concepts = { a: conceptA, b: conceptB, c: conceptC };
for (const [k, html] of Object.entries(concepts)) {
  const htmlPath = join(here, `thumbnail-${k}.html`);
  writeFileSync(htmlPath, html);
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=4000',
    `--window-size=${W},${H}`, '--force-device-scale-factor=1', `--screenshot=${join(thumbDir, `thumbnail-${k}.png`)}`, `file://${htmlPath}`], { stdio: 'ignore' });
  console.log(`thumbnail-${k}.png`);
}
