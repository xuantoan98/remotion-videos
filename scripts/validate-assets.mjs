#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith('--'));
const sync = args.includes('--sync');
const strict = args.includes('--strict');
if (!slug || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) {
  console.error('Usage: node scripts/validate-assets.mjs <job-slug> [--sync] [--strict]');
  process.exit(1);
}

const root = process.cwd();
const jobRoot = path.resolve(root, 'jobs', slug);
const storyboardPath = path.join(jobRoot, 'storyboard', 'video.json');
const manifestPath = path.join(jobRoot, 'assets', 'asset-manifest.csv');
const assetsRoot = path.resolve(jobRoot, 'assets');
const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

function parseCsv(input) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field.replace(/\r$/, '')); if (row.some((v) => v.trim())) rows.push(row); row = []; field = ''; }
    else field += ch;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (field.length || row.length) { row.push(field.replace(/\r$/, '')); if (row.some((v) => v.trim())) rows.push(row); }
  if (!rows.length) return { headers: [], records: [] };
  const headers = rows[0].map((v) => v.trim());
  const records = rows.slice(1).map((values, index) => {
    const item = {};
    headers.forEach((header, i) => { item[header] = (values[i] ?? '').trim(); });
    item.__row = index + 2;
    return item;
  });
  return { headers, records };
}

const normalize = (value) => String(value || '').replace(/\\/g, '/').replace(/^\.\//, '').trim();
const splitIds = (value) => new Set(String(value || '').split(/[;,|]/).map((x) => x.trim()).filter(Boolean));
const referenced = new Map();
if (!fs.existsSync(jobRoot)) fail(`Job folder not found: jobs/${slug}`);
if (!fs.existsSync(storyboardPath)) fail(`Storyboard not found: jobs/${slug}/storyboard/video.json`);

let storyboard;
if (fs.existsSync(storyboardPath)) {
  try {
    storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf8'));
    for (const scene of storyboard.scenes || []) {
      for (const layer of scene.layers || []) {
        if (layer.kind !== 'image') continue;
        const src = normalize(layer.src);
        if (!src) { fail(`${scene.id}/${layer.id}: image layer has no src.`); continue; }
        if (/^(https?:)?\/\//i.test(src) || path.posix.isAbsolute(src) || src.split('/').includes('..')) {
          fail(`${scene.id}/${layer.id}: unsafe image path: ${src}`); continue;
        }
        const prefix = `jobs/${slug}/assets/`;
        if (!src.startsWith(prefix)) { fail(`${scene.id}/${layer.id}: image path must start with ${prefix}`); continue; }
        if (!referenced.has(src)) referenced.set(src, []);
        referenced.get(src).push({ sceneId: scene.id, layerId: layer.id });
      }
    }
  } catch (error) { fail(`Cannot read storyboard JSON: ${error.message}`); }
}

let records = [];
let manifestHeaders = [];
if (fs.existsSync(manifestPath)) {
  try {
    const parsed = parseCsv(fs.readFileSync(manifestPath, 'utf8'));
    manifestHeaders = parsed.headers;
    records = parsed.records;
  } catch (error) { fail(`Cannot read asset manifest: ${error.message}`); }
} else if (referenced.size) {
  warn('Asset manifest is missing. Preview can continue, but add source details before publishing.');
}

const byPath = new Map();
for (const row of records) {
  const p = normalize(row.public_path);
  if (!p) continue;
  if (byPath.has(p)) fail(`Duplicate manifest public_path: ${p}`);
  else byPath.set(p, row);
}
const syncItems = [];
const blockedTerms = /(prohibited|forbidden|not allowed|rights denied|copyright violation|rejected)/i;
const pendingTerms = /(pending|unknown|unclear|unverified|not checked)/i;

for (const [publicPath, uses] of referenced.entries()) {
  const row = byPath.get(publicPath);
  const useLabel = uses.map((x) => `${x.sceneId}/${x.layerId}`).join(', ');
  if (!row) {
    warn(`${useLabel}: no manifest row for ${publicPath}; file existence will still be checked.`);
    if (strict) fail(`${useLabel}: strict mode requires a matching manifest row.`);
  }
  else {
    const rowLabel = `manifest row ${row.__row} (${row.asset_id || publicPath})`;
    const rights = row.license_or_usage_status || '';
    if (blockedTerms.test(rights) || /^(rejected)$/i.test(row.status || '') || /^(rejected)$/i.test(row.review_status || '')) {
      fail(`${rowLabel}: asset is explicitly rejected or has prohibited usage rights.`);
    }
    if (row.status && !['approved', 'pending', 'draft', 'review', ''].includes(row.status.toLowerCase())) {
      warn(`${rowLabel}: unfamiliar status "${row.status}".`);
    }
    if (row.review_status && !['approved', 'pending', 'draft', 'review', ''].includes(row.review_status.toLowerCase())) {
      warn(`${rowLabel}: unfamiliar review_status "${row.review_status}".`);
    }
    if (!row.source_type || !row.creator_or_provider) warn(`${rowLabel}: source/provider metadata is incomplete.`);
    if (/(documentary|photo|stock|web-source)/i.test(row.source_type || '') && !row.source_url) warn(`${rowLabel}: documentary/photo asset has no source URL.`);
    if (pendingTerms.test(rights) || !rights) warn(`${rowLabel}: usage rights are not fully recorded; preview only, verify before publishing.`);
    if (!row.attribution_required) warn(`${rowLabel}: attribution requirement is not recorded.`);
    const score = Number(row.quality_score);
    if (row.quality_score && (!Number.isFinite(score) || score < 0 || score > 100)) warn(`${rowLabel}: quality_score is not a valid 0–100 value.`);
    if (strict) {
      if (row.status?.toLowerCase() !== 'approved') fail(`${rowLabel}: strict mode requires status=approved.`);
      if (row.review_status?.toLowerCase() !== 'approved') fail(`${rowLabel}: strict mode requires review_status=approved.`);
      if (!Number.isFinite(score) || score < 90 || score > 100) fail(`${rowLabel}: strict mode requires quality_score 90–100.`);
      if (!row.source_type || !row.creator_or_provider || !rights || pendingTerms.test(rights)) fail(`${rowLabel}: strict mode requires complete source and rights details.`);
      if (!['true', 'false', 'yes', 'no'].includes((row.attribution_required || '').toLowerCase())) fail(`${rowLabel}: strict mode requires attribution_required true/false.`);
    }
  }

  const rel = publicPath.slice(`jobs/${slug}/assets/`.length);
  const sourcePath = path.resolve(assetsRoot, rel);
  if (!sourcePath.startsWith(`${assetsRoot}${path.sep}`)) { fail(`${useLabel}: asset resolves outside job assets.`); continue; }
  if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) { fail(`${useLabel}: asset file is missing: ${path.relative(root, sourcePath)}`); continue; }
  if (fs.statSync(sourcePath).size === 0) { fail(`${useLabel}: asset file is empty: ${path.relative(root, sourcePath)}`); continue; }
  if (row?.filename && path.posix.basename(publicPath) !== normalize(row.filename)) warn(`Manifest filename does not match public_path for ${publicPath}.`);
  const sceneIds = splitIds(row?.scene_ids);
  const layerIds = splitIds(row?.layer_ids);
  for (const use of uses) {
    if (sceneIds.size && !sceneIds.has(use.sceneId)) warn(`Manifest row for ${publicPath} does not list scene ${use.sceneId}.`);
    if (layerIds.size && !layerIds.has(use.layerId)) warn(`Manifest row for ${publicPath} does not list layer ${use.layerId}.`);
  }
  syncItems.push({ publicPath, sourcePath });
}

if (strict && !fs.existsSync(manifestPath) && referenced.size) fail('Strict mode requires assets/asset-manifest.csv.');
if (warnings.length) for (const message of warnings) console.warn(`WARN: ${message}`);
if (errors.length) {
  for (const message of errors) console.error(`ERROR: ${message}`);
  console.error(`Asset check failed: ${errors.length} blocking error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}

console.log(`Asset check passed: ${referenced.size} referenced image(s) exist. ${warnings.length} warning(s).${strict ? ' Strict mode enabled.' : ' Preview mode.'}`);
if (sync) {
  const publicRoot = path.resolve(root, 'public');
  const publicJobRoot = path.resolve(publicRoot, 'jobs', slug);
  const publicAssetsRoot = path.resolve(publicJobRoot, 'assets');
  if (!publicAssetsRoot.startsWith(`${path.resolve(publicRoot, 'jobs')}${path.sep}`)) {
    console.error('ERROR: resolved public asset directory is unsafe.'); process.exit(1);
  }
  fs.rmSync(publicAssetsRoot, { recursive: true, force: true });
  for (const item of syncItems) {
    const destination = path.resolve(publicRoot, item.publicPath);
    if (!destination.startsWith(`${publicAssetsRoot}${path.sep}`)) { console.error(`ERROR: unsafe public destination: ${item.publicPath}`); process.exit(1); }
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(item.sourcePath, destination);
  }
  console.log(`Synced ${syncItems.length} image file(s) to public/jobs/${slug}/assets/.`);
}
