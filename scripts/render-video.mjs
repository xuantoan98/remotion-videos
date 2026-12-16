#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getWavDurationSeconds } from './lib/wav-duration.mjs';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith('--'));
const prepareOnly = args.includes('--prepare-only');
const strictAssets = args.includes('--strict-assets');
const requireAudio = args.includes('--require-audio');
if (!slug || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) {
  console.error('Usage: node scripts/render-video.mjs <job-slug> [--prepare-only] [--strict-assets] [--require-audio]');
  process.exit(1);
}

const root = process.cwd();
const jobRoot = path.join(root, 'jobs', slug);
const storyboardPath = path.join(jobRoot, 'storyboard', 'video.json');
if (!fs.existsSync(storyboardPath)) {
  console.error(`Storyboard not found: jobs/${slug}/storyboard/video.json`);
  process.exit(1);
}

const assetArgs = ['scripts/validate-assets.mjs', slug, '--sync'];
if (strictAssets) assetArgs.push('--strict');
const assetCheck = spawnSync(process.execPath, assetArgs, { cwd: root, stdio: 'inherit' });
if (assetCheck.error) { console.error(`Could not start asset check: ${assetCheck.error.message}`); process.exit(1); }
if (assetCheck.status !== 0) process.exit(assetCheck.status ?? 1);

let storyboard;
try { storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf8')); }
catch (error) { console.error(`Invalid storyboard JSON: ${error.message}`); process.exit(1); }
if (!storyboard.project || !Array.isArray(storyboard.scenes) || storyboard.scenes.length === 0) {
  console.error('Storyboard must contain a project and at least one scene.');
  process.exit(1);
}

const publicRoot = path.join(root, 'public');
const hasAnySceneAudio = storyboard.scenes.some((scene) => Boolean(scene.audioPath || scene.audioDurationSec));
const hasAllSceneAudio = storyboard.scenes.every((scene) => Boolean(scene.audioPath && Number.isFinite(scene.audioDurationSec) && scene.audioDurationSec > 0));
let audioMode = 'silent';

if (hasAnySceneAudio && !hasAllSceneAudio) {
  console.error('Scene audio is incomplete. Run `node scripts/generate-voiceover.mjs ' + slug + '` to generate or resume every scene segment.');
  process.exit(1);
}

if (hasAllSceneAudio) {
  audioMode = 'scene-synced';
  const audioManifestPath = path.join(jobRoot, 'audio', 'scene-audio-manifest.json');
  if (!fs.existsSync(audioManifestPath)) {
    console.error(`Scene audio manifest is missing: ${path.relative(root, audioManifestPath)}. Run node scripts/generate-voiceover.mjs ${slug}.`);
    process.exit(1);
  }
  let audioManifest;
  try { audioManifest = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8')); }
  catch (error) { console.error(`Invalid scene audio manifest: ${error.message}`); process.exit(1); }
  if (!Array.isArray(audioManifest.segments)) {
    console.error('Scene audio manifest has no valid segments array. Regenerate voiceover.');
    process.exit(1);
  }
  const manifestEntries = new Map(audioManifest.segments.filter((entry) => entry && typeof entry.sceneId === 'string').map((entry) => [entry.sceneId, entry]));
  const fps = storyboard.project.fps || 30;
  let cursorFrames = 0;
  const gapFrames = Math.round(0.1 * fps);
  console.log('\nScene-synced audio timeline:');
  for (let index = 0; index < storyboard.scenes.length; index++) {
    const scene = storyboard.scenes[index];
    const relativePath = String(scene.audioPath).replace(/\\/g, '/');
    const expectedPath = `jobs/${slug}/audio/scenes/${scene.id}.wav`;
    const expectedPrefix = `jobs/${slug}/audio/scenes/`;
    if (relativePath !== expectedPath || !relativePath.startsWith(expectedPrefix) || relativePath.split('/').includes('..') || path.isAbsolute(relativePath)) {
      console.error(`${scene.id}: unsafe or unexpected audioPath: ${scene.audioPath}`);
      process.exit(1);
    }
    const sourcePath = path.resolve(root, relativePath);
    const jobRootResolved = path.resolve(jobRoot) + path.sep;
    if (!sourcePath.startsWith(jobRootResolved) || !fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
      console.error(`${scene.id}: audio file is missing: ${relativePath}`);
      process.exit(1);
    }
    if (fs.statSync(sourcePath).size < 44) {
      console.error(`${scene.id}: audio file is empty or too small: ${relativePath}`);
      process.exit(1);
    }
    const audioBytes = fs.readFileSync(sourcePath);
    if (audioBytes.toString('ascii', 0, 4) !== 'RIFF' || audioBytes.toString('ascii', 8, 12) !== 'WAVE') {
      console.error(`${scene.id}: audio segment is not a valid WAV file: ${relativePath}`);
      process.exit(1);
    }
    const measuredDuration = getWavDurationSeconds(audioBytes);
    if (!measuredDuration || Math.abs(measuredDuration - Number(scene.audioDurationSec)) > 0.03) {
      console.error(`${scene.id}: WAV duration does not match the storyboard timing. Regenerate the scene voiceover.`);
      process.exit(1);
    }
    const manifestEntry = manifestEntries.get(scene.id);
    const currentNarrationHash = crypto.createHash('sha256').update(String(scene.narration || '').trim(), 'utf8').digest('hex');
    if (!manifestEntry || manifestEntry.scriptSha256 !== currentNarrationHash) {
      console.error(`${scene.id}: narration has changed since TTS generation. Run node scripts/generate-voiceover.mjs ${slug} again.`);
      process.exit(1);
    }
    if (manifestEntry.outputFile !== `audio/scenes/${scene.id}.wav` || Math.abs(Number(manifestEntry.durationSeconds) - Number(scene.audioDurationSec)) > 0.02) {
      console.error(`${scene.id}: storyboard audio metadata does not match the scene audio manifest. Regenerate scene voiceover.`);
      process.exit(1);
    }
    const destinationPath = path.resolve(publicRoot, relativePath);
    const publicResolved = path.resolve(publicRoot) + path.sep;
    if (!destinationPath.startsWith(publicResolved)) {
      console.error(`${scene.id}: audio destination resolves outside public/.`);
      process.exit(1);
    }
    fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
    fs.copyFileSync(sourcePath, destinationPath);

    const contentFrames = Math.max(1, Math.ceil(scene.audioDurationSec * fps));
    const start = cursorFrames / fps;
    const end = (cursorFrames + contentFrames) / fps;
    console.log(`  ${scene.id}: ${start.toFixed(2)}s – ${end.toFixed(2)}s (WAV ${scene.audioDurationSec.toFixed(2)}s)`);
    cursorFrames += contentFrames + (index < storyboard.scenes.length - 1 ? gapFrames : 0);
  }
  delete storyboard.project.voiceoverPath;
  console.log(`  Total synced timeline: ${(cursorFrames / fps).toFixed(2)}s`);
} else {
  // Backward compatibility for jobs that still have one full-length voiceover file.
  const audioRoot = path.join(jobRoot, 'audio');
  let legacyAudioPath = null;
  for (const name of ['voiceover.wav', 'voiceover.mp3']) {
    const candidate = path.join(audioRoot, name);
    if (fs.existsSync(candidate)) { legacyAudioPath = candidate; break; }
  }

  if (legacyAudioPath) {
    audioMode = 'legacy-full-track';
    const name = path.basename(legacyAudioPath);
    const publicAudioDir = path.join(root, 'public', 'jobs', slug, 'audio');
    fs.mkdirSync(publicAudioDir, { recursive: true });
    fs.copyFileSync(legacyAudioPath, path.join(publicAudioDir, name));
    storyboard.project.voiceoverPath = `jobs/${slug}/audio/${name}`;
    console.warn('\nWARNING: Using one legacy full-length voiceover. Scene boundaries are still estimated and may drift.');
    console.warn(`For accurate sync, run: node scripts/generate-voiceover.mjs ${slug}`);
  } else if (requireAudio) {
    console.error(`Voiceover required but no per-scene audio or legacy voiceover was found in jobs/${slug}/audio/.`);
    process.exit(1);
  } else {
    delete storyboard.project.voiceoverPath;
    console.warn('\nNo voiceover found. Rendering a silent visual preview.');
  }
}

fs.writeFileSync(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');
const storyboardCheck = spawnSync(process.execPath, ['scripts/validate-storyboard.mjs', `jobs/${slug}/storyboard/video.json`], { cwd: root, stdio: 'inherit' });
if (storyboardCheck.error) { console.error(`Could not start storyboard validation: ${storyboardCheck.error.message}`); process.exit(1); }
if (storyboardCheck.status !== 0) process.exit(storyboardCheck.status ?? 1);
if (prepareOnly) {
  console.log(`Assets synced and storyboard validated. Audio mode: ${audioMode}. Preview is ready to render.`);
  process.exit(0);
}

const delivery = path.join(jobRoot, 'delivery');
fs.mkdirSync(delivery, { recursive: true });
const output = `jobs/${slug}/delivery/final.mp4`;
const render = spawnSync('npx', ['remotion', 'render', 'src/index.ts', 'ExplainerVideo', output, `--props=jobs/${slug}/storyboard/video.json`], {
  cwd: root, stdio: 'inherit', shell: process.platform === 'win32'
});
if (render.error) { console.error(`Could not start Remotion: ${render.error.message}`); process.exit(1); }
if (render.status !== 0) process.exit(render.status ?? 1);
if (!fs.existsSync(path.join(root, output))) { console.error(`Render completed without output file: ${output}`); process.exit(1); }
console.log(`Video rendered: ${output} (audio mode: ${audioMode})`);
