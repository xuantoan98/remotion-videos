#!/usr/bin/env node
// Generates a hand-drawn generic character (head + shoulders) from the Open Peeps
// library by Pablo Stanley (artwork CC0 1.0) via @dicebear/open-peeps (MIT).
// Use for anonymous/representative people (a manager, a worker, a viewer) — never to
// depict a specific real person. Output is a transparent standalone SVG. Deterministic.
//
// Usage:
//   node scripts/make-peep.mjs <out.svg> [--face concernedFear] [--head short2]
//        [--clothing navy|secondary|red|blue|yellow|ink] [--skin light|medium|tan|dark]
//        [--hair black|brown|auburn|blonde|gray] [--seed text] [--facial-hair] [--glasses] [--list]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(resolve(root, 'package.json'));
const { createAvatar } = require('@dicebear/core');
const openPeeps = require('@dicebear/open-peeps');

// Clothing colours come only from config/channel-profile.json palette tokens.
const palette = require(resolve(root, 'config/channel-profile.json')).visual_style.palette;
const SKIN = { light: 'ffdbb4', medium: 'edb98a', tan: 'd08b5b', dark: 'ae5d29', deep: '694d3d' };
// Hair/headwear colours: natural tones only (Open Peeps defaults), default black-brown.
const HAIR = { black: '2c1b18', brown: '4a312c', auburn: '724133', blonde: 'd6b370', gray: 'e8e1e1' };
const props = openPeeps.schema.properties;

const args = process.argv.slice(2);
if (args.includes('--list')) {
  console.log('faces:', props.face.items.enum.join(' '));
  console.log('heads:', props.head.items.enum.join(' '));
  console.log('clothing tokens:', Object.keys(palette).filter((k) => !['white', 'paper'].includes(k)).join(' '));
  console.log('skin:', Object.keys(SKIN).join(' '));
  console.log('hair:', Object.keys(HAIR).join(' '));
  process.exit(0);
}
const out = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(face|head|clothing|skin|hair|seed)$/));
if (!out) {
  console.error('Usage: node scripts/make-peep.mjs <out.svg> [--face ..] [--head ..] [--clothing token] [--skin ..] [--seed ..] [--facial-hair] [--glasses] | --list');
  process.exit(1);
}
const val = (flag, def) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : def; };
const face = val('--face', 'calm');
const head = val('--head', 'short2');
const clothing = val('--clothing', 'navy');
const skin = val('--skin', 'medium');
const hair = val('--hair', head.startsWith('gray') ? 'gray' : 'black');
if (!props.face.items.enum.includes(face)) throw new Error(`Unknown face "${face}". Run with --list.`);
if (!props.head.items.enum.includes(head)) throw new Error(`Unknown head "${head}". Run with --list.`);
if (!palette[clothing]) throw new Error(`Clothing must be a palette token from channel-profile.json, got "${clothing}".`);
if (!HAIR[hair]) throw new Error(`Unknown hair "${hair}". Use ${Object.keys(HAIR).join('|')}.`);
if (!SKIN[skin]) throw new Error(`Unknown skin "${skin}". Use ${Object.keys(SKIN).join('|')}.`);

const svg = createAvatar(openPeeps, {
  seed: val('--seed', `${face}-${head}-${clothing}`),
  face: [face], head: [head],
  clothingColor: [palette[clothing].replace('#', '')],
  skinColor: [SKIN[skin]],
  headContrastColor: [HAIR[hair]],
  facialHairProbability: args.includes('--facial-hair') ? 100 : 0,
  accessories: ['glasses'], accessoriesProbability: args.includes('--glasses') ? 100 : 0,
  maskProbability: 0,
}).toString();

mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, svg + '\n');
console.log(`${out}  (Open Peeps by Pablo Stanley, CC0 1.0; face=${face} head=${head} clothing=${clothing} skin=${skin} hair=${hair})`);
