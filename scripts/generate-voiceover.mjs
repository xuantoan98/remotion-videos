#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { getWavDurationSeconds } from './lib/wav-duration.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith('--'));
const force = args.includes('--force');

function fail(message) {
  console.error(`\nTTS error: ${message}`);
  process.exit(1);
}

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  fail('Usage: node scripts/generate-voiceover.mjs <job-slug> [--force]');
}

const jobRoot = path.join(root, 'jobs', slug);
const audioDir = path.join(jobRoot, 'audio');
const sceneAudioDir = path.join(audioDir, 'scenes');
const configPath = path.join(root, 'config', 'tts.json');
const storyboardPath = path.join(jobRoot, 'storyboard', 'video.json');

for (const [label, filePath] of [['job folder', jobRoot], ['storyboard', storyboardPath], ['TTS config', configPath]]) {
  if (!fs.existsSync(filePath)) fail(`Missing ${label}: ${path.relative(root, filePath)}`);
}

let storyboard;
let config;
try {
  storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf8'));
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
} catch (error) {
  fail(`Could not read JSON: ${error.message}`);
}

if (!storyboard.project || !Array.isArray(storyboard.scenes) || storyboard.scenes.length === 0) fail('Storyboard must contain a project and at least one scene.');
const seenSceneIds = new Set();
for (const scene of storyboard.scenes) {
  if (!/^SC\d{2,3}$/.test(String(scene?.id || ''))) fail(`Invalid scene ID: ${scene?.id || '(unknown)'}. Use SC01, SC02, etc.`);
  if (seenSceneIds.has(scene.id)) fail(`Duplicate scene ID: ${scene.id}`);
  seenSceneIds.add(scene.id);
  if (typeof scene?.narration !== 'string' || !scene.narration.trim()) fail(`Scene ${scene?.id || '(unknown)'} has no narration. Add narration to every scene before generating voiceover.`);
}

const baseUrl = String(config.baseUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
const mode = config.mode || 'standard';
const emotion = config.emotion || 'storytelling';
const allowedModes = new Set(['standard', 'turbo', 'remote']);
const allowedEmotions = new Set(['natural', 'storytelling']);
if (!allowedModes.has(mode)) fail(`Invalid config.mode: ${mode}`);
if (!allowedEmotions.has(emotion)) fail(`Invalid config.emotion: ${emotion}`);

const extension = String(config.outputExtension || '.wav').toLowerCase();
if (extension !== '.wav') fail('Scene-synced mode requires WAV output. Set config.outputExtension to .wav.');
const timeoutMs = Number(config.timeoutMs || 900000);
const manifestPath = path.join(audioDir, 'scene-audio-manifest.json');
fs.mkdirSync(sceneAudioDir, { recursive: true });

let oldManifest = { segments: [] };
if (fs.existsSync(manifestPath)) {
  try { oldManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { /* regenerate invalid manifest */ }
}
const oldEntries = new Map((Array.isArray(oldManifest.segments) ? oldManifest.segments : []).filter((entry) => entry && typeof entry.sceneId === 'string').map((entry) => [entry.sceneId, entry]));

const refAudioPath = config.clone?.referenceAudio
  ? (path.isAbsolute(config.clone.referenceAudio) ? config.clone.referenceAudio : path.resolve(root, config.clone.referenceAudio))
  : null;
let refBytes = null;
let refAudioHash = null;
if (refAudioPath) {
  if (!fs.existsSync(refAudioPath) || !fs.statSync(refAudioPath).isFile()) fail(`Clone reference audio does not exist: ${config.clone.referenceAudio}`);
  refBytes = fs.readFileSync(refAudioPath);
  refAudioHash = crypto.createHash('sha256').update(refBytes).digest('hex');
}

const settings = {
  mode,
  emotion,
  voiceId: config.voiceId || '',
  emotionTag: config.emotionTag || '',
  repetitionPenalty: config.repetitionPenalty ?? null,
  apiBase: config.apiBase || 'http://localhost:23333/v1',
  modelName: config.modelName || 'pnnbao-ump/VieNeu-TTS-v2',
  refText: config.clone?.referenceText || '',
  refAudioHash,
};
const settingsSha256 = crypto.createHash('sha256').update(JSON.stringify(settings)).digest('hex');

function isReusableSegment(scene, entry) {
  if (force || !entry || entry.scriptSha256 !== crypto.createHash('sha256').update(scene.narration.trim(), 'utf8').digest('hex')
    || entry.settingsSha256 !== settingsSha256 || !Number.isFinite(entry.durationSeconds) || entry.durationSeconds <= 0) return false;
  const existingPath = path.join(sceneAudioDir, `${scene.id}.wav`);
  if (!fs.existsSync(existingPath) || !fs.statSync(existingPath).isFile()) return false;
  const existingDuration = getWavDurationSeconds(fs.readFileSync(existingPath));
  return Boolean(existingDuration && Math.abs(existingDuration - entry.durationSeconds) <= 0.03);
}

function fetchTimed(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  timer.unref?.();
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

function durationWithFfprobe(filePath) {
  const probe = spawnSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    filePath,
  ], { encoding: 'utf8' });
  if (probe.status !== 0) return null;
  const value = Number.parseFloat(probe.stdout.trim());
  return Number.isFinite(value) && value > 0 ? Number(value.toFixed(3)) : null;
}

function writeManifest(segments, complete = false) {
  const manifest = {
    version: 1,
    provider: 'VieNeu-TTS-v2 local app',
    generatedAt: new Date().toISOString(),
    mode,
    emotion,
    voiceId: config.voiceId || null,
    syncMode: 'per-scene',
    complete,
    totalAudioSeconds: Number(segments.reduce((sum, item) => sum + (item.durationSeconds || 0), 0).toFixed(3)),
    segments,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

async function synthesizeScene(scene, index) {
  const narration = scene.narration.trim();
  const scriptSha256 = crypto.createHash('sha256').update(narration, 'utf8').digest('hex');
  const fileName = `${scene.id}.wav`;
  const outputPath = path.join(sceneAudioDir, fileName);
  const relativeAudioPath = `jobs/${slug}/audio/scenes/${fileName}`;
  const existing = oldEntries.get(scene.id);

  if (isReusableSegment(scene, existing)) {
    scene.audioPath = relativeAudioPath;
    scene.audioDurationSec = Number(existing.durationSeconds);
    console.log(`[${index + 1}/${storyboard.scenes.length}] ${scene.id}: reusing existing segment (${scene.audioDurationSec}s)`);
    return {
      sceneId: scene.id,
      outputFile: `audio/scenes/${fileName}`,
      durationSeconds: scene.audioDurationSec,
      scriptSha256,
      settingsSha256,
      reused: true,
    };
  }

  console.log(`[${index + 1}/${storyboard.scenes.length}] Synthesizing ${scene.id}...`);
  const form = new FormData();
  form.set('text', narration);
  form.set('mode', mode);
  form.set('emotion', emotion);
  form.set('api_base', settings.apiBase);
  form.set('model_name', settings.modelName);
  form.set('voice_id', settings.voiceId);
  form.set('ref_text', settings.refText);
  form.set('emotion_tag', settings.emotionTag);
  if (settings.repetitionPenalty !== null && settings.repetitionPenalty !== undefined && settings.repetitionPenalty !== '') {
    form.set('repetition_penalty', String(settings.repetitionPenalty));
  }
  if (refBytes) {
    const mime = ({ '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.flac': 'audio/flac', '.ogg': 'audio/ogg' })[path.extname(refAudioPath).toLowerCase()] || 'application/octet-stream';
    form.set('ref_audio', new Blob([refBytes], { type: mime }), path.basename(refAudioPath));
  }

  const response = await fetchTimed(`${baseUrl}/api/synthesize`, { method: 'POST', body: form });
  const responseBody = await response.json().catch(() => null);
  if (!response.ok || !responseBody?.ok || !responseBody?.result?.audio_url) {
    throw new Error(`${scene.id} synthesis failed: ${responseBody?.error || `HTTP ${response.status}`}`);
  }

  const audioUrl = new URL(responseBody.result.audio_url, `${baseUrl}/`);
  const audioResponse = await fetchTimed(audioUrl);
  if (!audioResponse.ok) throw new Error(`${scene.id}: could not download generated audio (HTTP ${audioResponse.status}).`);
  const audioBytes = Buffer.from(await audioResponse.arrayBuffer());
  if (audioBytes.length < 44 || audioBytes.toString('ascii', 0, 4) !== 'RIFF' || audioBytes.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`${scene.id}: VieNeu returned an empty or invalid WAV file.`);
  }

  const tempPath = `${outputPath}.tmp`;
  fs.writeFileSync(tempPath, audioBytes);
  fs.renameSync(tempPath, outputPath);
  const durationSeconds = getWavDurationSeconds(audioBytes) ?? durationWithFfprobe(outputPath);
  if (!durationSeconds || durationSeconds <= 0) throw new Error(`${scene.id}: could not determine WAV duration. Install ffprobe and retry.`);

  scene.audioPath = relativeAudioPath;
  scene.audioDurationSec = durationSeconds;
  console.log(`  ${scene.id}: ${durationSeconds}s`);

  return {
    sceneId: scene.id,
    outputFile: `audio/scenes/${fileName}`,
    durationSeconds,
    scriptSha256,
    settingsSha256,
    reused: false,
  };
}

async function main() {
  const health = await fetchTimed(`${baseUrl}/api/health`);
  if (!health.ok) fail(`VieNeu service is not reachable at ${baseUrl} (HTTP ${health.status}).`);

  // Clear stale/incompatible segment pointers only after the TTS service is reachable.
  // If generation is interrupted, render-video detects incomplete audio instead of using stale clips.
  for (const scene of storyboard.scenes) {
    const entry = oldEntries.get(scene.id);
    const reusable = isReusableSegment(scene, entry);
    if (reusable) {
      scene.audioPath = `jobs/${slug}/audio/scenes/${scene.id}.wav`;
      scene.audioDurationSec = Number(entry.durationSeconds);
    } else {
      delete scene.audioPath;
      delete scene.audioDurationSec;
    }
  }
  fs.writeFileSync(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');

  const segments = [];
  try {
    for (let i = 0; i < storyboard.scenes.length; i++) {
      const entry = await synthesizeScene(storyboard.scenes[i], i);
      segments.push(entry);
      // Save after every segment so interrupted jobs can resume without regenerating completed scenes.
      fs.writeFileSync(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');
      writeManifest(segments, false);
    }
  } catch (error) {
    writeManifest(segments, false);
    fail(error?.name === 'AbortError' ? `A scene request timed out after ${timeoutMs} ms. Completed segments are saved; rerun to resume.` : `${error.message}. Completed segments are saved; rerun to resume.`);
  }

  delete storyboard.project.voiceoverPath;
  fs.writeFileSync(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');
  writeManifest(segments, true);

  const fps = storyboard.project.fps || 30;
  const gapFrames = Math.round(0.1 * fps);
  const totalFrames = segments.reduce((sum, item) => sum + Math.ceil(item.durationSeconds * fps), 0) + Math.max(0, segments.length - 1) * gapFrames;
  const totalWithGaps = totalFrames / fps;
  const transcriptPath = path.join(jobRoot, 'script', 'voiceover-segmented.txt');
  fs.mkdirSync(path.dirname(transcriptPath), { recursive: true });
  fs.writeFileSync(transcriptPath, storyboard.scenes.map((scene) => scene.narration.trim()).join('\n\n') + '\n', 'utf8');
  console.log('\nScene-synced voiceover created.');
  console.log(`Segments: ${segments.length}`);
  console.log(`Speech duration: ${segments.reduce((sum, item) => sum + item.durationSeconds, 0).toFixed(2)}s`);
  console.log(`Timeline duration including scene gaps: ${totalWithGaps.toFixed(2)}s`);
  console.log(`Manifest: ${path.relative(root, manifestPath)}`);
  console.log(`Scene transcript updated: ${path.relative(root, transcriptPath)}`);
  console.log(`Next: node scripts/render-video.mjs ${slug}`);
}

main().catch((error) => fail(error?.message || String(error)));
