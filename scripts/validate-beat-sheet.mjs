#!/usr/bin/env node
// Validate jobs/<slug>/script/beat-sheet.json against templates/beat-sheet.schema.json rules,
// the template registry and the job's research/source-ledger.csv.
// Usage: node scripts/validate-beat-sheet.mjs <beat-sheet.json> [--ledger <csv>] [--against-storyboard [video.json]] [--json]
// --against-storyboard: also check that the storyboard (default ../storyboard/video.json) keeps
// scene IDs, narration (verbatim, the TTS/audio-cache key), beat and sourceIds from the beat sheet.
import fs from 'node:fs';
import path from 'node:path';
import { validateBeatSheet, loadContext, compareWithStoryboard } from './lib/beat-sheet.mjs';

const args = process.argv.slice(2);
const input = args.find((a, i) => !a.startsWith('--') && !['--ledger', '--against-storyboard'].includes(args[i - 1]));
const againstIdx = args.indexOf('--against-storyboard');
const ledgerIdx = args.indexOf('--ledger');
const asJson = args.includes('--json');
if (!input) {
  console.error('Usage: node scripts/validate-beat-sheet.mjs jobs/<slug>/script/beat-sheet.json [--ledger <csv>] [--against-storyboard [video.json]] [--json]');
  process.exit(1);
}

const file = path.resolve(input);
let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (err) {
  const result = { errors: [`Cannot read JSON: ${err.message}`], warnings: [], stats: {} };
  if (asJson) console.log(JSON.stringify(result, null, 2));
  else console.error(`✗ ${result.errors[0]}`);
  process.exit(1);
}

const ctx = loadContext(file, { ledger: ledgerIdx >= 0 ? path.resolve(args[ledgerIdx + 1]) : undefined });
const result = validateBeatSheet(data, ctx);
if (againstIdx >= 0) {
  const next = args[againstIdx + 1];
  const sbPath = next && !next.startsWith('--') ? path.resolve(next) : path.resolve(path.dirname(file), '..', 'storyboard', 'video.json');
  let storyboard = null;
  try { storyboard = JSON.parse(fs.readFileSync(sbPath, 'utf8')); } catch (err) { result.errors.push(`Cannot read storyboard ${sbPath}: ${err.message}`); }
  if (storyboard) {
    const cmp = compareWithStoryboard(data, storyboard);
    result.errors.push(...cmp.errors);
    result.warnings.push(...cmp.warnings);
  }
}

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const w of result.warnings) console.warn(`⚠ ${w}`);
  for (const e of result.errors) console.error(`✗ ${e}`);
  const { scenes = 0, estimatedSec = 0 } = result.stats;
  console.log(result.errors.length
    ? `Beat sheet invalid: ${result.errors.length} error(s), ${result.warnings.length} warning(s).`
    : `Beat sheet OK: ${scenes} scenes, ≈ ${estimatedSec}s narration, ${result.warnings.length} warning(s).`);
}
process.exit(result.errors.length ? 1 : 0);
