// Composes the three thumbnail concepts from the job's own original SVG assets
// plus editable HTML typography, then screenshots them with headless Chrome.
// Usage: node jobs/cai-chet-khong-ai-doan-truoc-cua-de-che-nokia/thumbnail/build/build-thumbnails.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const thumbDir = resolve(here, '..');
const assets = resolve(thumbDir, '..', 'assets');
const W = 3840, H = 2160;
const C = { ink: '#171717', secondary: '#334155', red: '#D62828', navy: '#172554', yellow: '#F4C542', blue: '#2563EB', white: '#FFFFFF' };
const img = (name, style) => `<img src="file://${join(assets, name)}" style="position:absolute;${style}">`;

const base = (body) => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${C.white}}
.t{position:absolute;font-family:"Noto Sans",Arial,sans-serif;font-weight:700;color:${C.ink};letter-spacing:-0.02em;line-height:0.98}
svg.ov{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible}
</style></head><body><div class="stage">${body}</div></body></html>`;

// Rough hand-drawn helpers (deterministic).
const stroke = (d, color, w = 22, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// ---------- A — Subject / Stakes: the cracked king phone losing its crown ----------
const conceptA = base(`
<svg class="ov" viewBox="0 0 ${W} ${H}">
  <path d="M2340 380 C2800 240 3480 330 3600 760 C3720 1220 3520 1820 3000 1910 C2480 2000 2120 1680 2110 1180 C2100 760 2110 450 2340 380 Z" fill="${C.yellow}"/>
</svg>
${img('broken-phone.svg', 'left:2440px;top:340px;height:1660px;transform:rotate(-9deg);filter:drop-shadow(24px 30px 0 rgba(23,23,23,0.18))')}
${img('crown.svg', 'left:2860px;top:40px;width:820px;transform:rotate(28deg)')}
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M2620 250 C2700 170 2790 140 2880 150', C.ink, 16)}
  ${stroke('M2560 390 C2640 300 2720 270 2800 270', C.ink, 16)}
  ${stroke('M3640 520 l60 40 M3700 430 l80 20 M3690 640 l70 60', C.ink, 16)}
</svg>
<div class="t" style="left:190px;top:400px;font-size:260px;color:${C.secondary}">Thủ phạm</div>
<div class="t" style="left:190px;top:720px;font-size:290px">không phải</div>
<div class="t" style="left:190px;top:1080px;font-size:420px;color:${C.red}">iPhone</div>
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M200 1600 C700 1570 1250 1585 1700 1560', C.ink, 26)}
  ${stroke('M260 1650 C760 1630 1150 1640 1560 1625', C.ink, 14)}
</svg>
`);

// ---------- B — Scale / Contrast: 49% → 3,5% smartphone share ----------
const conceptB = base(`
<svg class="ov" viewBox="0 0 ${W} ${H}">
  <path d="M260 700 C420 560 900 540 1100 650 C1300 760 1330 1450 1180 1760 C1030 2040 500 2060 330 1850 C170 1650 120 860 260 700 Z" fill="${C.yellow}"/>
</svg>
${img('crown.svg', 'left:400px;top:330px;width:600px;transform:rotate(-6deg)')}
${img('candybar-phone.svg', 'left:390px;top:700px;height:1300px;filter:drop-shadow(20px 26px 0 rgba(23,23,23,0.18))')}
${img('broken-phone.svg', 'left:3330px;top:1240px;height:460px;transform:rotate(14deg);filter:drop-shadow(10px 12px 0 rgba(23,23,23,0.18))')}
<div class="t" style="left:1260px;top:250px;font-size:560px;color:${C.navy}">49%</div>
<div class="t" style="left:2560px;top:860px;font-size:400px;color:${C.red}">3,5%</div>
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M1700 900 C2050 1000 2250 1150 2500 1060', C.red, 30)}
  ${stroke('M2400 960 L2520 1055 L2390 1150', C.red, 30)}
</svg>
<div class="t" style="left:1300px;top:860px;font-size:150px;color:${C.secondary}">2007</div>
<div class="t" style="left:2600px;top:1330px;font-size:150px;color:${C.secondary}">2012</div>
<div class="t" style="left:1300px;top:1700px;font-size:170px;color:${C.ink};font-weight:700">thị phần smartphone</div>
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M1300 1930 C1900 1905 2500 1915 3120 1895', C.red, 20)}
</svg>
`);

// ---------- C — Metaphor: the iceberg — the cause hides below the waterline ----------
const conceptC = base(`
<svg class="ov" viewBox="0 0 ${W} ${H}">
  <rect x="2050" y="900" width="2300" height="1300" fill="#BFDBFE" opacity="0.8"/>
  <path d="M2050 900 Q2230 860 2410 900 T2770 900 T2680 900 T3040 900 T3400 900 T3900 900" fill="none" stroke="${C.blue}" stroke-width="18"/>
  <path d="M2600 900 L2780 560 L2920 660 L3080 470 L3340 900 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="18" stroke-linejoin="round"/>
  <path d="M2600 900 L2280 1330 L2420 1880 L3000 2080 L3580 1860 L3700 1300 L3340 900" fill="${C.white}" fill-opacity="0.55" stroke="${C.ink}" stroke-width="14" stroke-dasharray="6 30" stroke-linecap="round"/>
</svg>
${img('candybar-phone.svg', 'left:2840px;top:250px;height:420px;transform:rotate(6deg)')}
${img('manager.svg', 'left:2700px;top:1150px;height:760px')}
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M2920 1110 C3240 1080 3400 1300 3370 1560 C3340 1860 3070 1990 2820 1960 C2550 1930 2460 1660 2500 1420 C2540 1200 2700 1120 2980 1130', C.red, 24)}
</svg>
<div class="t" style="left:190px;top:470px;font-size:300px;color:${C.secondary}">Căn bệnh</div>
<div class="t" style="left:190px;top:820px;font-size:350px;color:${C.red}">bên trong</div>
<svg class="ov" viewBox="0 0 ${W} ${H}">
  ${stroke('M1900 1260 C2100 1330 2300 1400 2460 1470', C.red, 24)}
  ${stroke('M2360 1460 L2470 1475 L2440 1365', C.red, 24)}
</svg>
`);

const concepts = { a: conceptA, b: conceptB, c: conceptC };
for (const [k, html] of Object.entries(concepts)) {
  const htmlPath = join(here, `thumbnail-${k}.html`);
  writeFileSync(htmlPath, html);
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    `--window-size=${W},${H}`, '--force-device-scale-factor=1', `--screenshot=${join(thumbDir, `thumbnail-${k}.png`)}`, `file://${htmlPath}`], { stdio: 'ignore' });
  console.log(`rendered thumbnail-${k}.png`);
}
