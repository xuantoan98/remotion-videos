// Reel cover (9:16, 2160x3840) — three concepts composed from the job's own art:
//   • Open Peeps characters (CC0, Pablo Stanley via @dicebear/open-peeps) from scripts/make-peep.mjs
//   • job SVGs roughened by scripts/roughen-svg.mjs (phone, coffee cup)
//   • Rough.js shapes + perfect-freehand marker strokes generated here (deterministic seeds)
//   • editable HTML typography (Noto Sans + Sriracha bundled in public/fonts)
// then screenshots each with headless Chrome.
// Usage: node jobs/luong-tang-nhung-tai-khoan-van-khong-tang-tai-sao/thumbnail/build/build-thumbnails.mjs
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

// ---------- A — Subject / Stakes: a raise, and the wallet still looks the same ----------
const conceptA = base(`
${layer(blob('M300 1760 C700 1600 1460 1600 1840 1760 C2080 1960 2060 2720 1820 2900 C1460 3060 700 3060 330 2900 C100 2700 90 1960 300 1760 Z', C.yellow, 11, '#C98A0B'))}
<div class="t" style="left:0;width:${W}px;text-align:center;top:1080px;font-size:230px">Lương tăng,</div>
<div class="t" style="left:0;width:${W}px;text-align:center;top:1330px;font-size:230px;color:${C.red}">tiền dư đâu?</div>
${layer(markers(['M430 1610 C850 1585 1300 1600 1730 1570'], C.ink, 30))}
${img('an-concerned.svg', `left:220px;top:1840px;width:1040px;${shadow(16)}`)}
${img('wallet-rough.svg', `left:1200px;top:2170px;width:760px;transform:rotate(-6deg);${shadow(20)}`)}
<div class="h" style="left:1500px;top:1840px;font-size:260px;color:${C.red};transform:rotate(8deg)">??</div>
`);

// ---------- B — Contrast: salary up, spending up just as much ----------
const head = (x, y, color) => toSvg(gen.polygon([[x - 130, y + 170], [x, y], [x + 130, y + 170]], { fill: color, fillStyle: 'solid', stroke: color, strokeWidth: 10, roughness: 1.2, seed: x }));
const conceptB = base(`
<div class="t" style="left:180px;width:860px;text-align:center;top:1060px;font-size:210px;color:${C.blue}">Lương</div>
<div class="t" style="left:1120px;width:860px;text-align:center;top:1060px;font-size:210px;color:${C.red}">Chi tiêu</div>
${layer(markers(['M610 2620 C620 2250 630 1900 610 1500'], C.blue, 80) + head(610, 1360, C.blue))}
${layer(markers(['M1550 2620 C1540 2250 1530 1900 1550 1500'], C.red, 80) + head(1550, 1360, C.red))}
${layer(blob('M380 2560 C800 2480 1400 2480 1800 2560 C1880 2720 1860 2900 1760 2960 C1300 3010 800 3010 420 2960 C320 2880 310 2680 380 2560 Z', C.yellow, 21, '#C98A0B'))}
${img('wallet-rough.svg', `left:700px;top:2380px;width:760px;${shadow(18)}`)}
`);

// ---------- C — Metaphor: a leaking wallet, a little at a time ----------
const conceptC = base(`
<div class="t" style="left:0;width:${W}px;text-align:center;top:1060px;font-size:230px">Rò rỉ <span style="color:${C.red}">từng chút</span></div>
${img('wallet-rough.svg', `left:640px;top:1520px;width:880px;transform:rotate(4deg);${shadow(20)}`)}
${layer(markers(['M900 2200 C760 2400 560 2480 430 2540', 'M1080 2230 C1080 2400 1080 2480 1080 2560', 'M1260 2200 C1400 2400 1600 2480 1730 2540'], C.red, 34))}
${img('coffee-cup-rough.svg', 'left:150px;top:2440px;width:500px')}
${img('delivery-bag-rough.svg', 'left:860px;top:2500px;width:440px')}
${img('phone-blank-rough.svg', 'left:1560px;top:2420px;width:300px;transform:rotate(8deg)')}
`);

const concepts = { a: conceptA, b: conceptB, c: conceptC };
for (const [k, html] of Object.entries(concepts)) {
  const htmlPath = join(here, `thumbnail-${k}.html`);
  writeFileSync(htmlPath, html);
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=4000',
    `--window-size=${W},${H}`, '--force-device-scale-factor=1', `--screenshot=${join(thumbDir, `thumbnail-${k}.png`)}`, `file://${htmlPath}`], { stdio: 'ignore' });
  console.log(`thumbnail-${k}.png`);
}
