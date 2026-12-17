#!/usr/bin/env node
// Converts clean SVG assets into a hand-drawn version: wobbly solid-fill base
// (Rough.js via svg2roughjs) + a faint hachure "pencil shading" overlay.
// Runs fully offline in headless Chrome; output is a standalone SVG.
//
// Usage:
//   node scripts/roughen-svg.mjs <in.svg> [more.svg ...] [--out-dir <dir>] [--suffix -rough] [--seed 7] [--no-shade]
// Default output: next to the input as <name>-rough.svg. Deterministic for a given seed.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = join(root, 'node_modules/svg2roughjs/dist/svg2roughjs.umd.min.js');

const args = process.argv.slice(2);
const opt = { outDir: null, suffix: '-rough', seed: 7, shade: true };
const inputs = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--out-dir') opt.outDir = args[++i];
  else if (a === '--suffix') opt.suffix = args[++i];
  else if (a === '--seed') opt.seed = Number(args[++i]);
  else if (a === '--no-shade') opt.shade = false;
  else inputs.push(a);
}
if (!inputs.length) {
  console.error('Usage: node scripts/roughen-svg.mjs <in.svg> [...] [--out-dir dir] [--suffix -rough] [--seed 7] [--no-shade]');
  process.exit(1);
}

const BASE = { roughness: 1.4, bowing: 1.2, fillStyle: 'solid', strokeWidth: 3.5 };
const SHADE = { roughness: 1.6, bowing: 1.4, fillStyle: 'hachure', hachureAngle: -41, hachureGap: 9, fillWeight: 1.6, strokeWidth: 2 };
const sources = inputs.map((f) => readFileSync(f, 'utf8'));

const html = `<!DOCTYPE html><html><body>
<script src="file://${bundle}"></script>
<script>
const SOURCES = ${JSON.stringify(sources)};
const CFG = ${JSON.stringify({ BASE, SHADE, seed: opt.seed, shade: opt.shade })};
async function sketch(svgEl, cfg, seed) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const conv = new svg2roughjs.Svg2Roughjs(host, svg2roughjs.OutputType.SVG);
  conv.svg = svgEl; conv.seed = seed; conv.fontFamily = null; conv.roughConfig = cfg; conv.pencilFilter = false; conv.randomize = false;
  await conv.sketch();
  return host.querySelector('svg');
}
(async () => {
  const out = [];
  for (const [i, src] of SOURCES.entries()) {
    const wrap = document.createElement('div'); wrap.innerHTML = src; document.body.appendChild(wrap);
    const s = wrap.querySelector('svg');
    const vb = s.getAttribute('viewBox') || ('0 0 ' + (s.getAttribute('width') || 100) + ' ' + (s.getAttribute('height') || 100));
    const [, , w, h] = vb.split(/[ ,]+/).map(Number);
    const base = await sketch(s, CFG.BASE, CFG.seed + i);
    let shade = null;
    if (CFG.shade) shade = await sketch(s, CFG.SHADE, CFG.seed + i + 500);
    const NS = 'http://www.w3.org/2000/svg';
    const res = document.createElementNS(NS, 'svg');
    res.setAttribute('xmlns', NS); res.setAttribute('viewBox', vb);
    res.setAttribute('width', String(w)); res.setAttribute('height', String(h));
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<filter id="rs-dark" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.55 0 0 0 0  0 0.55 0 0 0  0 0 0.55 0 0  0 0 0 1 0"/></filter>';
    res.appendChild(defs);
    const g0 = document.createElementNS(NS, 'g'); g0.innerHTML = base.innerHTML; res.appendChild(g0);
    if (shade) {
      const g1 = document.createElementNS(NS, 'g');
      g1.setAttribute('opacity', '0.32'); g1.setAttribute('filter', 'url(#rs-dark)'); g1.setAttribute('style', 'mix-blend-mode:multiply');
      g1.innerHTML = shade.innerHTML; res.appendChild(g1);
    }
    out.push(new XMLSerializer().serializeToString(res));
  }
  const pre = document.createElement('pre'); pre.id = 'result'; pre.textContent = JSON.stringify(out);
  document.body.innerHTML = ''; document.body.appendChild(pre);
})();
</script></body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'roughen-'));
try {
  const page = join(tmp, 'page.html');
  writeFileSync(page, html);
  const dom = execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--allow-file-access-from-files',
    '--virtual-time-budget=20000', '--dump-dom', `file://${page}`], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  const m = dom.match(/<pre id="result">([\s\S]*?)<\/pre>/);
  if (!m) throw new Error('svg2roughjs did not finish; no result in page');
  const txt = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const results = JSON.parse(txt);
  results.forEach((svg, i) => {
    const inp = inputs[i];
    const name = basename(inp, extname(inp)) + opt.suffix + '.svg';
    const dest = join(opt.outDir ? resolve(opt.outDir) : dirname(resolve(inp)), name);
    writeFileSync(dest, svg + '\n');
    console.log(`${inp} -> ${dest}`);
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
