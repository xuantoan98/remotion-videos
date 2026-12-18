#!/usr/bin/env node
// Attaches a registered background-music track to a job's storyboard (project.music).
// Usage: node scripts/set-music.mjs <slug> [trackId] [--volume 0.18] [--duck 0.06] [--remove]
// Without trackId, uses config/channel-profile.json → music.default_track_by_format[<format>].
// Run after the storyboard is final (re-running a job's build-storyboard.mjs rewrites video.json).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const positional = args.filter((a, i) => !a.startsWith('--') && !['--volume', '--duck'].includes(args[i - 1]));
const [slug, trackArg] = positional;
if (!slug) { console.error('Usage: node scripts/set-music.mjs <slug> [trackId] [--volume 0.18] [--duck 0.06] [--remove]'); process.exit(1); }

const storyboardPath = path.join(root, 'jobs', slug, 'storyboard', 'video.json');
if (!fs.existsSync(storyboardPath)) { console.error(`Storyboard not found: ${path.relative(root, storyboardPath)}`); process.exit(1); }
const storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf8'));

if (args.includes('--remove')) {
  delete storyboard.project.music;
  fs.writeFileSync(storyboardPath, JSON.stringify(storyboard, null, 2) + '\n');
  console.log(`Removed background music from ${slug}.`);
  process.exit(0);
}

const profile = JSON.parse(fs.readFileSync(path.join(root, 'config/channel-profile.json'), 'utf8'));
const library = JSON.parse(fs.readFileSync(path.join(root, 'public/music/library.json'), 'utf8'));
const format = storyboard.project.format || 'youtube-long';
const trackId = trackArg || profile.music?.default_track_by_format?.[format];
if (!trackId) {
  console.error(`No track given and no default for format '${format}' in config/channel-profile.json → music.default_track_by_format.`);
  console.error(`Registered tracks: ${(library.tracks || []).map((t) => t.id).join(', ') || '(none)'}`);
  process.exit(1);
}
const track = (library.tracks || []).find((t) => t.id === trackId);
if (!track) { console.error(`Track '${trackId}' is not in public/music/library.json.`); process.exit(1); }
if (!(library.allowed_licenses || []).includes(track.license)) { console.error(`Track '${trackId}' licence '${track.license}' is not allowed.`); process.exit(1); }
if (!fs.existsSync(path.join(root, 'public/music', track.file))) { console.error(`Missing file public/music/${track.file}.`); process.exit(1); }

const num = (v, d) => (v === undefined ? d : Number(v));
storyboard.project.music = {
  src: `music/${track.file}`,
  trackId: track.id,
  volume: num(flag('--volume'), track.volume ?? profile.music?.volume ?? 0.18),
  duckVolume: num(flag('--duck'), track.duck_volume ?? profile.music?.duck_volume ?? 0.06),
  fadeInSec: profile.music?.fade_in_sec ?? 1,
  fadeOutSec: profile.music?.fade_out_sec ?? 1.5,
  ...(track.start_offset_sec ? { startOffsetSec: track.start_offset_sec } : {}),
};
fs.writeFileSync(storyboardPath, JSON.stringify(storyboard, null, 2) + '\n');
console.log(`Background music for ${slug}: ${track.title} — ${track.artist} (${track.license})`);
