#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceRoot = path.join(root, 'engine', 'src');
const targetRoot = path.join(root, 'src');
const apply = process.argv.includes('--apply');
const backupRoot = path.join(root, '.engine-backup', 'pre-audio-sync-v0.5.3', 'src');

if (!fs.existsSync(sourceRoot)) {
  console.error('engine/src was not found. Run this from the project root containing the kit.');
  process.exit(1);
}

const files = fs.readdirSync(sourceRoot, { withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name)
  .filter((name) => /\.(tsx?|jsx?)$/.test(name));

if (!files.length) {
  console.error('No engine source files found.');
  process.exit(1);
}

if (!fs.existsSync(targetRoot)) {
  if (!apply) {
    console.log('Dry run: the following directory will be created: src/');
    for (const name of files) console.log(`  + src/${name}`);
    console.log('Run with --apply to copy the files.');
    process.exit(0);
  }
  fs.mkdirSync(targetRoot, { recursive: true });
}

let changed = 0;
for (const name of files) {
  const source = path.join(sourceRoot, name);
  const target = path.join(targetRoot, name);
  const sourceBytes = fs.readFileSync(source);
  const targetExists = fs.existsSync(target);
  const same = targetExists && fs.readFileSync(target).equals(sourceBytes);
  if (same) {
    console.log(`  = src/${name} (already in sync)`);
    continue;
  }
  changed++;
  console.log(`  ${targetExists ? '~' : '+'} src/${name}`);
  if (!apply) continue;
  if (targetExists) {
    const backup = path.join(backupRoot, name);
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    if (!fs.existsSync(backup)) fs.copyFileSync(target, backup);
  }
  fs.copyFileSync(source, target);
}

if (!apply) {
  console.log(`\nDry run complete: ${changed} file(s) would be copied.`);
  console.log('Review the list, then run: node scripts/sync-engine.mjs --apply');
} else {
  console.log(`\nEngine sync complete: ${changed} file(s) copied.`);
  if (changed > 0) console.log(`Previous versions were backed up under ${path.relative(root, backupRoot)}/`);
}
