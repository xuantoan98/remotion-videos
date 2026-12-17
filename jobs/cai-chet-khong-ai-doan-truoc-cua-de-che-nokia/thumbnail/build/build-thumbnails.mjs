// v2 — hand-drawn pass. Composes the three thumbnail concepts from:
//   • the job's original SVG assets, roughened by scripts/roughen-svg.mjs (thumbnail/art/*-rough.svg)
//   • an Open Peeps character (CC0, Pablo Stanley) generated with @dicebear/open-peeps (thumbnail/art/manager-peep.svg)
//   • Rough.js backgrounds/shapes and perfect-freehand marker strokes generated here (deterministic seeds)
//   • editable HTML typography
// then screenshots each with headless Chrome.
// Usage: node jobs/cai-chet-khong-ai-doan-truoc-cua-de-che-nokia/thumbnail/build/build-thumbnails.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const thumbDir = resolve(here, '..');
const art = join(thumbDir, 'art');
const require = createRequire(resolve(thumbDir, '../../../package.json'));
const rough = require('roughjs');
const { getStroke } = require('perfect-freehand');

const W = 3840, H = 2160;
const C = { ink: '#171717', secondary: '#334155', red: '#D62828', navy: '#172554', yellow: '#F4C542', blue: '#2563EB', white: '#FFFFFF', water: '#BFDBFE' };
const img = (name, style) => `<img src="file://${join(art, name)}" style="position:absolute;${style}">`;

const base = (body) => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.t{position:absolute;font-family:"Noto Sans",Arial,sans-serif;font-weight:700;color:${C.ink};letter-spacing:-0.02em;line-height:0.98}
svg.ov{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible}
</style></head><body><div class="stage">${body}</div></body></html>`;
const layer = (inner) => `<svg class="ov" viewBox="0 0 ${W} ${H}">${inner}</svg>`;

// ---- Rough.js shapes (solid wobble fill + optional hachure shading) ----
const gen = rough.generator();
const toSvg = (drawable, extra = '') => gen.toPaths(drawable).map((p) =>
  `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`).join('');
function roughShape(d, { fill, stroke = 'none', strokeWidth = 0, seed = 1, shade = null, shadeOpacity = 0.45, gap = 26, angle = -41, roughness = 1.6 }) {
  let out = toSvg(gen.path(d, { fill, fillStyle: 'solid', stroke, strokeWidth, roughness, bowing: 1.2, seed }));
  if (shade) out += `<g opacity="${shadeOpacity}">` + toSvg(gen.path(d, { fill: shade, fillStyle: 'hachure', hachureGap: gap, hachureAngle: angle, fillWeight: 7, stroke: 'none', roughness: 2.2, seed: seed + 100 })) + '</g>';
  return out;
}

// ---- perfect-freehand marker strokes from simple M/L/C paths ----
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
function marker(d, color, size = 26, opts = {}) {
  const o = getStroke(samplePath(d), { size, thinning: 0.55, smoothing: 0.6, streamline: 0.4, simulatePressure: true, start: { taper: size * 3 }, end: { taper: size * 4 }, ...opts });
  if (!o.length) return '';
  const path = o.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
  return `<path d="${path}" fill="${color}"/>`;
}
const markers = (list, color, size) => list.map((d) => marker(d, color, size)).join('');
const shadow = (px) => `filter:drop-shadow(${px}px ${Math.round(px * 1.25)}px 0 rgba(23,23,23,0.16))`;

// ---------- A — Subject / Stakes: the cracked king phone losing its crown ----------
const conceptA = base(`
${layer(roughShape('M2340 380 C2800 240 3480 330 3600 760 C3720 1220 3520 1820 3000 1910 C2480 2000 2120 1680 2110 1180 C2100 760 2110 450 2340 380 Z', { fill: C.yellow, seed: 11, shade: '#C98A0B', shadeOpacity: 0.35 }))}
${img('broken-phone-rough.svg', `left:2440px;top:340px;height:1660px;transform:rotate(-9deg);${shadow(24)}`)}
${img('crown-rough.svg', 'left:2860px;top:40px;width:820px;transform:rotate(28deg)')}
${layer(markers(['M2600 260 C2690 170 2790 140 2890 150', 'M2540 400 C2630 300 2720 270 2810 272', 'M3650 520 L3720 565', 'M3700 430 L3790 452', 'M3690 650 L3765 712'], C.ink, 22))}
<div class="t" style="left:190px;top:400px;font-size:260px;color:${C.secondary}">Thủ phạm</div>
<div class="t" style="left:190px;top:720px;font-size:290px">không phải</div>
<div class="t" style="left:190px;top:1080px;font-size:420px;color:${C.red}">iPhone</div>
${layer(markers(['M200 1600 C700 1572 1250 1588 1720 1556', 'M300 1660 C780 1636 1150 1646 1560 1626'], C.ink, 34))}
`);

// ---------- B — Scale / Contrast: 49% → 3,5% smartphone share ----------
const conceptB = base(`
${layer(roughShape('M260 700 C420 560 900 540 1100 650 C1300 760 1330 1450 1180 1760 C1030 2040 500 2060 330 1850 C170 1650 120 860 260 700 Z', { fill: C.yellow, seed: 21, shade: '#C98A0B', shadeOpacity: 0.35 }))}
${img('crown-rough.svg', 'left:400px;top:330px;width:600px;transform:rotate(-6deg)')}
${img('candybar-phone-rough.svg', `left:390px;top:700px;height:1300px;${shadow(20)}`)}
${img('broken-phone-rough.svg', `left:3330px;top:1240px;height:460px;transform:rotate(14deg);${shadow(10)}`)}
<div class="t" style="left:1260px;top:250px;font-size:560px;color:${C.navy}">49%</div>
<div class="t" style="left:2560px;top:860px;font-size:400px;color:${C.red}">3,5%</div>
${layer(['M1700 900 C2050 1000 2250 1150 2500 1060', 'M2390 955 L2525 1058', 'M2525 1058 L2385 1160'].map((d) => marker(d, C.red, 58, { thinning: 0.3 })).join(''))}
<div class="t" style="left:1300px;top:860px;font-size:150px;color:${C.secondary}">2007</div>
<div class="t" style="left:2600px;top:1330px;font-size:150px;color:${C.secondary}">2012</div>
<div class="t" style="left:1300px;top:1700px;font-size:170px;color:${C.ink}">thị phần smartphone</div>
${layer(marker('M1300 1930 C1900 1905 2500 1915 3120 1895', C.red, 30))}
`);

// ---------- C — Metaphor: the iceberg — the cause hides below the waterline ----------
const conceptC = base(`
${layer(
  roughShape('M2050 905 L3880 895 L3880 2200 L2050 2200 Z', { fill: C.water, seed: 31, shade: C.blue, shadeOpacity: 0.14, gap: 34, angle: -20 }) +
  roughShape('M2600 900 L2280 1330 L2420 1880 L3000 2080 L3580 1860 L3700 1300 L3340 900 Z', { fill: '#E8F1FE', stroke: C.ink, strokeWidth: 10, seed: 32, roughness: 2.4 }) +
  roughShape('M2600 900 L2780 560 L2920 660 L3080 470 L3340 900 Z', { fill: C.white, stroke: C.ink, strokeWidth: 16, seed: 33, shade: C.secondary, shadeOpacity: 0.18, gap: 30 }) +
  marker('M2050 900 C2200 860 2300 940 2450 900 C2600 860 2700 940 2850 900 C3000 860 3100 940 3250 900 C3400 860 3500 940 3650 900 C3750 870 3820 910 3880 900', C.blue, 26)
)}
${img('candybar-phone-rough.svg', 'left:2840px;top:250px;height:420px;transform:rotate(6deg)')}
${img('manager-peep.svg', 'left:2620px;top:1180px;width:760px')}
${layer(marker('M2920 1110 C3240 1080 3420 1300 3390 1560 C3360 1860 3070 1990 2820 1960 C2550 1930 2460 1660 2500 1420 C2540 1200 2700 1120 2990 1140', C.red, 34))}
<div class="t" style="left:190px;top:470px;font-size:300px;color:${C.secondary}">Căn bệnh</div>
<div class="t" style="left:190px;top:820px;font-size:350px;color:${C.red}">bên trong</div>
${layer(markers(['M1900 1260 C2100 1330 2300 1400 2460 1470', 'M2350 1455 L2468 1474', 'M2468 1474 L2436 1360'], C.red, 36))}
`);

const concepts = { a: conceptA, b: conceptB, c: conceptC };
for (const [k, html] of Object.entries(concepts)) {
  const htmlPath = join(here, `thumbnail-${k}.html`);
  writeFileSync(htmlPath, html);
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    `--window-size=${W},${H}`, '--force-device-scale-factor=1', `--screenshot=${join(thumbDir, `thumbnail-${k}.png`)}`, `file://${htmlPath}`], { stdio: 'ignore' });
  console.log(`rendered thumbnail-${k}.png`);
}
