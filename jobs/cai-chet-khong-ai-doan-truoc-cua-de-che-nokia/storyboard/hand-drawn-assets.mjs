// Hand-drawn asset pass for this job (see .claude/skills/explainer-visual-art/references/hand-drawn-toolkit.md).
// • Illustrations → their *-rough.svg version (scripts/roughen-svg.mjs).
// • Anonymous people in the "culture of fear" chapter → Open Peeps characters (scripts/make-peep.mjs),
//   with expressions matched to each scene's narration.
// • SC34 names a real person (Stephen Elop): no character drawing; an empty CEO chair instead.
// Idempotent: safe to run on an already-converted storyboard.
//
// Usage (apply to the current video.json without rebuilding timings):
//   node jobs/cai-chet-khong-ai-doan-truoc-cua-de-che-nokia/storyboard/hand-drawn-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const slug = 'cai-chet-khong-ai-doan-truoc-cua-de-che-nokia';
const assetsDir = path.join(here, '..', 'assets');
const NO_ROUGH = new Set(['finland-flag.svg']); // flags stay exact

// Per-scene people replacements: { [sceneId]: { [originalFile]: [newFile, alt] } }
const PEOPLE = {
  SC28: { 'executive.svg': ['leader-calm.svg', 'lãnh đạo'], 'manager.svg': ['manager-calm.svg', 'quản lý'] },
  SC29: { 'executive.svg': ['leader-concerned.svg', 'lãnh đạo lo lắng'] },
  SC30: { 'manager.svg': ['manager-fear.svg', 'quản lý sợ hãi'] },
  SC31: { 'manager.svg': ['manager-fear.svg', 'quản lý sợ hãi'], 'executive.svg': ['leader-smile.svg', 'lãnh đạo lạc quan'] },
  SC33: { 'manager.svg': ['manager-fear.svg', 'quản lý sợ hãi'] },
  SC34: { 'executive.svg': ['ceo-chair-rough.svg', 'ghế CEO'] },
};
const isPeep = (f) => /^(leader|manager)-/.test(f);

export function applyHandDrawn(scenes) {
  for (const s of scenes) {
    for (const l of s.layers) {
      if (l.kind !== 'image') continue;
      const file = l.src.split('/').pop();
      const swap = PEOPLE[s.id]?.[file];
      if (swap) {
        const [next, alt] = swap;
        l.src = `jobs/${slug}/assets/${next}`;
        l.alt = alt;
        if (isPeep(next) && l.height > l.width) {
          // Peeps are square busts: keep the box bottom-aligned so shoulders stay where the figure stood.
          l.y += l.height - l.width;
          l.height = l.width;
        }
        continue;
      }
      if (file.endsWith('.svg') && !file.endsWith('-rough.svg') && !NO_ROUGH.has(file) && !isPeep(file)) {
        const rough = file.replace(/\.svg$/, '-rough.svg');
        if (fs.existsSync(path.join(assetsDir, rough))) l.src = l.src.replace(/[^/]+$/, rough);
      }
    }
  }
  return scenes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = path.join(here, 'video.json');
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  applyHandDrawn(data.scenes);
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
  const used = new Set(data.scenes.flatMap((s) => s.layers.filter((l) => l.kind === 'image').map((l) => l.src.split('/').pop())));
  console.log('image files now referenced:', [...used].sort().join(' '));
}
