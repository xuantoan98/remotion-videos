// Reel cover (9:16, 2160x3840) — three concepts composed from the job's own art:
//   • Open Peeps characters (CC0, Pablo Stanley via @dicebear/open-peeps) from scripts/make-peep.mjs
//   • job SVGs roughened by scripts/roughen-svg.mjs (phone, coffee cup)
//   • Rough.js shapes + perfect-freehand marker strokes generated here (deterministic seeds)
//   • editable HTML typography (Noto Sans + Sriracha bundled in public/fonts)
// then screenshots each with headless Chrome.
// Usage: node jobs/tai-sao-cang-lon-chung-ta-cang-it-ban-than/thumbnail/build/build-thumbnails.mjs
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

// ---------- A — Subject / Stakes: scrolling contacts, nobody to call ----------
const conceptA = base(`
${layer(blob('M420 1820 C760 1640 1440 1630 1760 1800 C2010 1960 2000 2700 1760 2900 C1440 3060 700 3060 420 2900 C200 2720 180 1990 420 1820 Z', C.yellow, 11, '#C98A0B'))}
<div class="t" style="left:0;width:${W}px;text-align:center;top:1150px;font-size:250px">Gọi ai <span style="color:${C.red}">bây giờ?</span></div>
${layer(markers(['M480 1470 C850 1445 1300 1462 1690 1430'], C.ink, 30))}
${img('ban-concerned.svg', `left:300px;top:1900px;width:1060px;${shadow(16)}`)}
${img('phone-blank-rough.svg', `left:1220px;top:1640px;width:600px;transform:rotate(9deg);${shadow(20)}`)}
${layer(`<g transform="rotate(9 1520 2210)">${markers(['M1340 1840 L1610 1840', 'M1340 1970 L1570 1970', 'M1340 2100 L1640 2100', 'M1340 2230 L1520 2230', 'M1340 2360 L1600 2360'], C.gray, 24)}</g>`)}
`);

// ---------- B — Contrast: then (the whole group) vs now (alone with a phone) ----------
const conceptB = base(`
${layer(blob('M160 700 C700 560 1500 580 2000 720 C2120 1100 2080 1500 1960 1720 C1400 1820 700 1810 200 1700 C80 1400 70 1000 160 700 Z', C.yellow, 21, '#C98A0B'))}
<div class="h" style="left:220px;top:500px;font-size:250px">Ngày trước</div>
${img('friend-a-smile.svg', 'left:140px;top:960px;width:720px')}
${img('ban-smileBig.svg', 'left:720px;top:880px;width:760px')}
${img('friend-c-smile.svg', 'left:1340px;top:960px;width:720px')}
${layer(markers(['M140 1960 C700 1920 1400 1990 2020 1930'], C.ink, 30))}
<div class="h" style="left:220px;top:2050px;font-size:250px;color:${C.red}">Bây giờ…</div>
${img('ban-tired.svg', `left:560px;top:2420px;width:1040px;${shadow(14)}`)}
${img('phone-blank-rough.svg', 'left:1620px;top:2560px;width:380px;transform:rotate(-8deg)')}
${layer(circle(380, 2900, 330, { stroke: C.gray, strokeWidth: 10, fill: 'none', seed: 4 }) + circle(1850, 2350, 260, { stroke: C.gray, strokeWidth: 10, fill: 'none', seed: 5 }))}
`);

// ---------- C — Metaphor/evidence: a wide loose network shrinking to a few close ties ----------
const faint = [[260, 1250], [620, 1080], [1900, 1180], [1600, 980], [220, 2050], [1960, 2100], [380, 2760], [1820, 2820], [1080, 960], [1080, 3000]];
const core = [[700, 1700], [1480, 1700], [1090, 2400]];
const conceptC = base(`
<div class="t" style="left:0;width:${W}px;text-align:center;top:420px;font-size:310px">Ít mà <span style="color:${C.red}">thân?</span></div>
${layer(faint.map(([x, y], i) => `<g opacity="0.55">${markers([`M${x} ${y} L${core[i % 3][0]} ${core[i % 3][1]}`], C.gray, 14)}</g>`).join(''))}
${layer(faint.map(([x, y], i) => circle(x, y, 150, { stroke: C.gray, strokeWidth: 9, fill: C.white, fillStyle: 'solid', seed: 30 + i })).join(''))}
${layer(markers(['M700 1700 L1480 1700', 'M1480 1700 L1090 2400', 'M1090 2400 L700 1700'], C.red, 46))}
${layer(core.map(([x, y], i) => circle(x, y, 640, { stroke: C.red, strokeWidth: 16, fill: C.white, fillStyle: 'solid', seed: 60 + i })).join(''))}
${img('friend-a-smile.svg', 'left:420px;top:1420px;width:560px')}
${img('ban-smileBig.svg', 'left:1200px;top:1420px;width:560px')}
${img('friend-b-smile.svg', 'left:810px;top:2120px;width:560px')}
`);

const concepts = { a: conceptA, b: conceptB, c: conceptC };
for (const [k, html] of Object.entries(concepts)) {
  const htmlPath = join(here, `thumbnail-${k}.html`);
  writeFileSync(htmlPath, html);
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=4000',
    `--window-size=${W},${H}`, '--force-device-scale-factor=1', `--screenshot=${join(thumbDir, `thumbnail-${k}.png`)}`, `file://${htmlPath}`], { stdio: 'ignore' });
  console.log(`thumbnail-${k}.png`);
}
