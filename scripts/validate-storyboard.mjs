#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json');
  process.exit(1);
}

const root = process.cwd();
const absolute = path.resolve(input);
const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const onlyKeys = (obj, allowed, label) => {
  if (!isObject(obj)) { fail(`${label} must be an object`); return; }
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) fail(`${label}.${key} is not allowed; the fixed whiteboard engine does not accept custom layout/style/code fields`);
  }
};
const safePublicFile = (value, label) => {
  if (!isText(value)) { fail(`${label} must be a non-empty relative path`); return; }
  if (/^https?:\/\//i.test(value) || value.startsWith('/') || value.split(/[\\/]/).includes('..')) {
    fail(`${label} must be a safe relative path inside public/: ${value}`);
    return;
  }
  const publicRoot = path.resolve(root, 'public') + path.sep;
  const file = path.resolve(root, 'public', value);
  if (!file.startsWith(publicRoot)) { fail(`${label} resolves outside public/: ${value}`); return; }
  if (!fs.existsSync(file)) fail(`${label} file does not exist under public/: ${value}`);
};
const palette = new Set(['ink', 'secondary', 'red', 'navy', 'yellow', 'blue', 'white', 'paper']);
const textStyles = new Set(['display', 'headline', 'subhead', 'body', 'label', 'handwritten', 'number']);
const cameraPresets = new Set(['static', 'slow-zoom-in', 'slow-pan-left', 'slow-pan-right']);
const entryDirections = new Set(['left', 'right', 'top', 'bottom']);
const commonLayerKeys = ['id', 'kind', 'x', 'y', 'width', 'height', 'startSec', 'durationSec', 'zIndex', 'rotation', 'opacity', 'entryFrom', 'action'];
const actionSets = {
  image: new Set(['hold', 'pop-in', 'slide-in', 'scale-in', 'fade-in', 'wipe-reveal', 'float', 'pulse']),
  text: new Set(['hold', 'handwrite', 'pop-in', 'slide-in', 'scale-in', 'fade-in', 'wipe-reveal', 'float', 'pulse', 'counter']),
  path: new Set(['hold', 'draw-on', 'fade-in']),
  shape: new Set(['hold', 'draw-on', 'pop-in', 'scale-in', 'fade-in', 'pulse']),
};

if (!fs.existsSync(absolute)) {
  console.error(`File not found: ${input}`);
  process.exit(1);
}

let data;
try { data = JSON.parse(fs.readFileSync(absolute, 'utf8')); }
catch (error) {
  console.error(`Invalid JSON: ${error.message}`);
  process.exit(1);
}

let registry;
try { registry = JSON.parse(fs.readFileSync(path.join(root, 'config/template-registry.json'), 'utf8')); }
catch (error) {
  console.error(`Cannot read config/template-registry.json: ${error.message}`);
  process.exit(1);
}
const contentTemplates = new Set((registry.contentTemplates || []).map((item) => item.id));
const visualRecipes = new Set((registry.visualRecipes || []).map((item) => item.id));
const limits = registry.globalLimits || {};
const maxOnScreenWords = limits.maxOnScreenWordsPerScene ?? 24;
const minAnimatedLayersForLongScene = limits.minAnimatedLayersForLongScene ?? 2;
const longSceneThresholdSeconds = limits.longSceneThresholdSeconds ?? 5;
const maxAnimationGapSeconds = limits.maxAnimationGapSeconds ?? 4;

let channelProfile = {};
try { channelProfile = JSON.parse(fs.readFileSync(path.join(root, 'config/channel-profile.json'), 'utf8')); } catch { /* format rules optional */ }
const formatId = isObject(data.project) && data.project.format ? data.project.format : 'youtube-long';
const formatSpec = channelProfile.formats?.[formatId];
const isReels = formatId === 'facebook-reels';
const canvasW = isObject(data.project) && Number.isFinite(data.project.width) ? data.project.width : 1920;
const canvasH = isObject(data.project) && Number.isFinite(data.project.height) ? data.project.height : 1080;
const beats = new Set(['hook', 'story', 'explanation', 'takeaway']);

onlyKeys(data, ['project', 'scenes'], 'root');
if (!isObject(data.project)) fail('project is required');
else {
  onlyKeys(data.project, ['title', 'language', 'width', 'height', 'fps', 'format', 'captions', 'music', 'voiceoverPath', 'brandLabel', 'targetDurationSec'], 'project');
  if (!isText(data.project.title)) fail('project.title must be a non-empty string');
  if (data.project.language !== 'vi-VN') fail('project.language must be vi-VN');
  if (channelProfile.formats && !formatSpec) fail(`project.format '${formatId}' is not registered in config/channel-profile.json`);
  const expectedW = formatSpec?.width ?? 1920;
  const expectedH = formatSpec?.height ?? 1080;
  if (data.project.width !== expectedW || data.project.height !== expectedH || data.project.fps !== 30) fail(`project output for ${formatId} must be ${expectedW}x${expectedH} at 30 fps`);
  if (data.project.captions !== undefined && typeof data.project.captions !== 'boolean') fail('project.captions must be boolean');
  if (data.project.music !== undefined) {
    const m = data.project.music;
    onlyKeys(m, ['src', 'trackId', 'volume', 'duckVolume', 'fadeInSec', 'fadeOutSec', 'startOffsetSec'], 'project.music');
    if (isObject(m)) {
      safePublicFile(m.src, 'project.music.src');
      const range = (key, max) => { if (m[key] !== undefined && (!Number.isFinite(m[key]) || m[key] < 0 || m[key] > max)) fail(`project.music.${key} must be between 0 and ${max}`); };
      range('volume', 0.4); range('duckVolume', 0.2); range('fadeInSec', 5); range('fadeOutSec', 8); range('startOffsetSec', 3600);
      if (Number.isFinite(m.volume) && Number.isFinite(m.duckVolume) && m.duckVolume > m.volume) warn('project.music.duckVolume is louder than volume; the bed should drop under the narration.');
      // Provenance: every bed must be a registered CC0/public-domain track (docs/music-library.md).
      let library = null;
      try { library = JSON.parse(fs.readFileSync(path.join(root, 'public/music/library.json'), 'utf8')); } catch { fail('public/music/library.json is missing or invalid; music needs a registered, licence-checked track'); }
      if (library) {
        const track = (library.tracks || []).find((t) => (m.trackId ? t.id === m.trackId : `music/${t.file}` === m.src));
        const allowed = new Set(library.allowed_licenses || []);
        if (!track) fail(`project.music.src '${m.src}' is not registered in public/music/library.json`);
        else {
          if (`music/${track.file}` !== m.src) fail(`project.music.src does not match the file of track '${track.id}'`);
          if (!allowed.has(track.license)) fail(`music track '${track.id}' has licence '${track.license}', which is not in allowed_licenses`);
          if (!track.source_url || !track.license_url || !track.checked_at) fail(`music track '${track.id}' must record source_url, license_url and checked_at`);
        }
      }
    }
  }
  if (formatSpec?.captions && data.project.captions !== true) fail(`${formatId} requires burned-in subtitles: set project.captions to true`);
  if (data.project.targetDurationSec !== undefined && (!Number.isFinite(data.project.targetDurationSec) || data.project.targetDurationSec <= 0)) fail('project.targetDurationSec must be a positive number');
  if (data.project.voiceoverPath !== undefined) safePublicFile(data.project.voiceoverPath, 'project.voiceoverPath');
  if (data.project.brandLabel !== undefined && typeof data.project.brandLabel !== 'string') fail('project.brandLabel must be a string');
}

if (!Array.isArray(data.scenes) || data.scenes.length === 0) fail('scenes must be a non-empty array');
const sceneKeys = ['id', 'template', 'beat', 'visualRecipe', 'durationSec', 'audioPath', 'audioDurationSec', 'narration', 'sourceIds', 'chapter', 'cameraPreset', 'layers'];
const seenSceneIds = new Set();
let totalSeconds = 0;
let fadeOnlyStreak = 0;
let maxFadeOnlyStreak = 0;

for (const [sceneIndex, scene] of (Array.isArray(data.scenes) ? data.scenes : []).entries()) {
  const label = `scenes[${sceneIndex}]`;
  if (!isObject(scene)) { fail(`${label} must be an object`); continue; }
  onlyKeys(scene, sceneKeys, label);
  if (!isText(scene.id)) fail(`${label}.id must be a non-empty string`);
  else {
    if (!/^SC\d{2,3}$/.test(scene.id)) fail(`${label}.id must use SC01, SC02 ... format`);
    if (seenSceneIds.has(scene.id)) fail(`${label}.id duplicates ${scene.id}`);
    seenSceneIds.add(scene.id);
  }
  if (!contentTemplates.has(scene.template)) fail(`${label}.template '${scene.template}' is not registered`);
  if (scene.beat !== undefined && !beats.has(scene.beat)) fail(`${label}.beat must be hook, story, explanation or takeaway`);
  if (isReels && scene.beat === undefined) fail(`${label}.beat is required for facebook-reels (hook → story → explanation → takeaway)`);
  if (!visualRecipes.has(scene.visualRecipe)) fail(`${label}.visualRecipe '${scene.visualRecipe}' is not registered`);
  if (!Number.isFinite(scene.durationSec) || scene.durationSec < 2 || scene.durationSec > 30) fail(`${label}.durationSec must be between 2 and 30 seconds`);
  else totalSeconds += Number.isFinite(scene.audioDurationSec) && scene.audioDurationSec > 0 ? scene.audioDurationSec : scene.durationSec;
  if (!isText(scene.narration)) fail(`${label}.narration must be non-empty spoken text`);
  if (scene.audioPath !== undefined && (!isText(scene.audioPath) || /^https?:\/\//i.test(scene.audioPath) || path.isAbsolute(scene.audioPath) || /^[a-zA-Z]:[\\/]/.test(scene.audioPath) || scene.audioPath.split(/[\\/]/).includes('..'))) {
    fail(`${label}.audioPath must be a safe relative path under public/`);
  }
  if (scene.audioDurationSec !== undefined && (!Number.isFinite(scene.audioDurationSec) || scene.audioDurationSec <= 0 || scene.audioDurationSec > 120)) {
    fail(`${label}.audioDurationSec must be greater than 0 and no more than 120 seconds`);
  }
  if ((scene.audioPath === undefined) !== (scene.audioDurationSec === undefined)) {
    fail(`${label}: audioPath and audioDurationSec must be provided together`);
  }
  if (!Array.isArray(scene.sourceIds) || scene.sourceIds.some((value) => typeof value !== 'string')) fail(`${label}.sourceIds must be an array of source ID strings`);
  if (scene.chapter !== undefined && !isText(scene.chapter)) fail(`${label}.chapter must be a non-empty string`);
  if (scene.cameraPreset !== undefined && !cameraPresets.has(scene.cameraPreset)) fail(`${label}.cameraPreset is not supported`);
  if (!Array.isArray(scene.layers) || scene.layers.length < 1 || scene.layers.length > 25) {
    fail(`${label}.layers must contain 1–25 visual layers`);
    continue;
  }

  const recipeSpec = (registry.visualRecipes || []).find((item) => item.id === scene.visualRecipe);
  const layerIds = new Set();
  const sceneKinds = new Set();
  const sceneActions = new Set();
  const animatedStarts = [];
  const textWords = [];
  let meaningfulMotionCount = 0;
  let lowMotionCount = 0;

  for (const [layerIndex, layer] of scene.layers.entries()) {
    const layerLabel = `${label}.layers[${layerIndex}]`;
    if (!isObject(layer)) { fail(`${layerLabel} must be an object`); continue; }
    const kind = layer.kind;
    if (typeof kind === 'string') sceneKinds.add(kind);
    if (typeof layer.action === 'string') sceneActions.add(layer.action);
    let allowedKeys = commonLayerKeys;
    if (kind === 'image') allowedKeys = [...commonLayerKeys, 'src', 'alt', 'fit'];
    else if (kind === 'text') allowedKeys = [...commonLayerKeys, 'text', 'styleToken', 'textColor', 'align'];
    else if (kind === 'path') allowedKeys = [...commonLayerKeys, 'points', 'strokeColor', 'strokeWidth', 'arrowHead', 'showHand'];
    else if (kind === 'shape') allowedKeys = [...commonLayerKeys, 'shape', 'fillColor', 'strokeColor', 'strokeWidth', 'showHand'];
    else fail(`${layerLabel}.kind must be image, text, path or shape`);
    onlyKeys(layer, allowedKeys, layerLabel);

    if (!isText(layer.id)) fail(`${layerLabel}.id must be a non-empty string`);
    else {
      if (!/^[a-zA-Z0-9_-]+$/.test(layer.id)) fail(`${layerLabel}.id may contain only letters, numbers, underscore and hyphen`);
      if (layerIds.has(layer.id)) fail(`${layerLabel}.id duplicates ${layer.id} in this scene`);
      layerIds.add(layer.id);
    }

    for (const key of ['x', 'y', 'width', 'height', 'startSec', 'durationSec']) {
      if (!Number.isFinite(layer[key])) fail(`${layerLabel}.${key} must be a number`);
    }
    if (Number.isFinite(layer.x) && (layer.x < 0 || layer.x > canvasW)) fail(`${layerLabel}.x must be between 0 and ${canvasW}`);
    if (Number.isFinite(layer.y) && (layer.y < 0 || layer.y > canvasH)) fail(`${layerLabel}.y must be between 0 and ${canvasH}`);
    if (Number.isFinite(layer.width) && (layer.width <= 0 || layer.width > canvasW || layer.x + layer.width > canvasW)) fail(`${layerLabel}.width must fit inside the ${canvasW}px canvas`);
    if (Number.isFinite(layer.height) && (layer.height <= 0 || layer.height > canvasH || layer.y + layer.height > canvasH)) fail(`${layerLabel}.height must fit inside the ${canvasH}px canvas`);
    const safe = formatSpec?.safe_zone;
    if (safe && kind === 'text' && [layer.x, layer.y, layer.width, layer.height].every(Number.isFinite)) {
      const bottom = layer.y + layer.height;
      if (layer.y < safe.top) warn(`${layerLabel} text starts at y=${layer.y}, inside the top UI zone (< ${safe.top}px).`);
      if (bottom > safe.caption_band[0]) warn(`${layerLabel} text reaches y=${bottom}, into the subtitle band / bottom UI (≥ ${safe.caption_band[0]}px); move key text higher.`);
      // Reels action buttons (like/comment/share) sit in the lower half of the right edge.
      if (bottom > canvasH * 0.55 && layer.x + layer.width > canvasW - safe.right_ui_margin) warn(`${layerLabel} text reaches the right-hand action buttons (> ${canvasW - safe.right_ui_margin}px in the lower half).`);
    }
    if (Number.isFinite(layer.startSec) && layer.startSec < 0) fail(`${layerLabel}.startSec cannot be negative`);
    if (Number.isFinite(layer.durationSec) && layer.durationSec <= 0) fail(`${layerLabel}.durationSec must be positive`);
    if (Number.isFinite(layer.startSec) && Number.isFinite(layer.durationSec) && Number.isFinite(scene.durationSec) && layer.startSec + layer.durationSec > scene.durationSec + 0.05) {
      fail(`${layerLabel} animation ends after its scene duration`);
    }
    if (layer.zIndex !== undefined && (!Number.isInteger(layer.zIndex) || layer.zIndex < 0 || layer.zIndex > 100)) fail(`${layerLabel}.zIndex must be an integer from 0 to 100`);
    if (layer.rotation !== undefined && (!Number.isFinite(layer.rotation) || Math.abs(layer.rotation) > 360)) fail(`${layerLabel}.rotation must be between -360 and 360`);
    if (layer.opacity !== undefined && (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1)) fail(`${layerLabel}.opacity must be between 0 and 1`);
    if (layer.entryFrom !== undefined && !entryDirections.has(layer.entryFrom)) fail(`${layerLabel}.entryFrom is not supported`);

    const actionSet = actionSets[kind];
    if (actionSet && !actionSet.has(layer.action)) fail(`${layerLabel}.action '${layer.action}' is not supported for ${kind}`);
    if (layer.action && layer.action !== 'hold') {
      lowMotionCount++;
      if (!['fade-in'].includes(layer.action)) {
        meaningfulMotionCount++;
        if (Number.isFinite(layer.startSec)) animatedStarts.push(layer.startSec);
      }
    }

    if (kind === 'image') {
      if (!isText(layer.src)) fail(`${layerLabel}.src is required`);
      else safePublicFile(layer.src, `${layerLabel}.src`);
      if (!isText(layer.alt)) fail(`${layerLabel}.alt is required`);
      if (layer.fit !== undefined && !['contain', 'cover'].includes(layer.fit)) fail(`${layerLabel}.fit must be contain or cover`);
    }

    if (kind === 'text') {
      if (!isText(layer.text)) fail(`${layerLabel}.text is required`);
      else {
        const words = layer.text.trim().split(/\s+/).filter(Boolean);
        textWords.push(...words);
        if (layer.text.length > 120) fail(`${layerLabel}.text exceeds 120 characters`);
      }
      if (!textStyles.has(layer.styleToken)) fail(`${layerLabel}.styleToken is not registered`);
      if (layer.textColor !== undefined && !palette.has(layer.textColor)) fail(`${layerLabel}.textColor must use an approved palette token`);
      if (layer.align !== undefined && !['left', 'center', 'right'].includes(layer.align)) fail(`${layerLabel}.align is not supported`);
      if (layer.action === 'handwrite' && layer.styleToken !== 'handwritten') fail(`${layerLabel}: handwrite action requires styleToken='handwritten'`);
    }

    if (kind === 'path') {
      if (!Array.isArray(layer.points) || layer.points.length < 2) fail(`${layerLabel}.points must contain at least two points`);
      else layer.points.forEach((point, pointIndex) => {
        if (!isObject(point) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) fail(`${layerLabel}.points[${pointIndex}] must contain numeric x and y`);
        else if (point.x < 0 || point.y < 0 || point.x > layer.width || point.y > layer.height) fail(`${layerLabel}.points[${pointIndex}] must stay within the layer's local bounds`);
      });
      if (layer.strokeColor !== undefined && !palette.has(layer.strokeColor)) fail(`${layerLabel}.strokeColor must use an approved palette token`);
      if (layer.strokeWidth !== undefined && (!Number.isFinite(layer.strokeWidth) || layer.strokeWidth < 1 || layer.strokeWidth > 32)) fail(`${layerLabel}.strokeWidth must be between 1 and 32`);
      if (layer.arrowHead !== undefined && typeof layer.arrowHead !== 'boolean') fail(`${layerLabel}.arrowHead must be boolean`);
      if (layer.showHand !== undefined && typeof layer.showHand !== 'boolean') fail(`${layerLabel}.showHand must be boolean`);
    }

    if (kind === 'shape') {
      if (!['circle', 'ellipse', 'rectangle', 'line'].includes(layer.shape)) fail(`${layerLabel}.shape is not supported`);
      if (layer.fillColor !== undefined && !palette.has(layer.fillColor)) fail(`${layerLabel}.fillColor must use an approved palette token`);
      if (layer.strokeColor !== undefined && !palette.has(layer.strokeColor)) fail(`${layerLabel}.strokeColor must use an approved palette token`);
      if (layer.strokeWidth !== undefined && (!Number.isFinite(layer.strokeWidth) || layer.strokeWidth < 1 || layer.strokeWidth > 32)) fail(`${layerLabel}.strokeWidth must be between 1 and 32`);
      if (layer.showHand !== undefined && typeof layer.showHand !== 'boolean') fail(`${layerLabel}.showHand must be boolean`);
    }
  }

  if (recipeSpec) {
    const preferredKinds = new Set(recipeSpec.preferredKinds || []);
    const preferredActions = new Set(recipeSpec.preferredActions || []);
    if (preferredKinds.size && ![...sceneKinds].some((kind) => preferredKinds.has(kind))) warn(`${label} uses visualRecipe '${scene.visualRecipe}' but none of its preferred layer kinds are present.`);
    if (preferredActions.size && ![...sceneActions].some((action) => preferredActions.has(action))) warn(`${label} uses visualRecipe '${scene.visualRecipe}' but none of its preferred actions are present.`);
  }
  if (meaningfulMotionCount === 0) fail(`${label} has no meaningful motion. Use draw-on, handwrite, pop-in, slide-in, scale-in, wipe-reveal, float, pulse or counter; do not render a static slide.`);
  if ((scene.audioDurationSec || scene.durationSec) > longSceneThresholdSeconds && meaningfulMotionCount < minAnimatedLayersForLongScene) warn(`${label} has only ${meaningfulMotionCount} meaningful animated layer(s); aim for at least ${minAnimatedLayersForLongScene} independently timed actions in a scene longer than ${longSceneThresholdSeconds} seconds.`);
  if (lowMotionCount > 0 && meaningfulMotionCount === 0) warn(`${label} relies on fade/hold only; this will read as a slide.`);
  if (textWords.length > maxOnScreenWords) warn(`${label} has ${textWords.length} on-screen words; reduce copy and let the narration carry detail (target <= ${maxOnScreenWords}).`);

  const effectiveSceneDurationSec = Number.isFinite(scene.audioDurationSec) && scene.audioDurationSec > 0 ? scene.audioDurationSec : scene.durationSec;
  const visualTimingScale = scene.audioDurationSec && scene.durationSec > 0 ? scene.audioDurationSec / scene.durationSec : 1;
  const effectiveAnimatedStarts = animatedStarts.map((value) => value * visualTimingScale).sort((a, b) => a - b);
  if (effectiveAnimatedStarts.length > 0) {
    if (effectiveAnimatedStarts[0] > maxAnimationGapSeconds) warn(`${label} waits ${effectiveAnimatedStarts[0].toFixed(1)}s before its first meaningful visual action; align the opening with narration.`);
    for (let i = 1; i < effectiveAnimatedStarts.length; i++) {
      const gap = effectiveAnimatedStarts[i] - effectiveAnimatedStarts[i - 1];
      if (gap > maxAnimationGapSeconds) warn(`${label} has a ${gap.toFixed(1)}s gap between visual actions; consider revealing another visual or moving an annotation to match the narration.`);
    }
    const endingGap = effectiveSceneDurationSec - effectiveAnimatedStarts[effectiveAnimatedStarts.length - 1];
    if (endingGap > maxAnimationGapSeconds) warn(`${label} has ${endingGap.toFixed(1)}s at the end with no new visual action; check whether the scene holds too long.`);
  }

  const isFadeOnly = scene.layers.every((layer) => layer.action === 'hold' || layer.action === 'fade-in');
  if (isFadeOnly) {
    fadeOnlyStreak++;
    maxFadeOnlyStreak = Math.max(maxFadeOnlyStreak, fadeOnlyStreak);
    fail(`${label} uses only hold/fade animation and will look like a slide. Add draw-on, handwrite, cutout movement or another meaningful action.`);
  } else {
    fadeOnlyStreak = 0;
  }
}

// ── Hook and ending structure (see .claude/skills/explainer-video/references/hook-and-ending.md) ──
// Structural rules apply to real videos (5+ scenes); the 1-scene job template is exempt.
if (!isReels && Array.isArray(data.scenes) && data.scenes.length >= 5 && data.scenes.every(isObject)) {
  const scenes = data.scenes;
  const sec = (scene) => (Number.isFinite(scene.audioDurationSec) && scene.audioDurationSec > 0 ? scene.audioDurationSec : scene.durationSec) || 0;
  const templateRange = (id) => (registry.contentTemplates || []).find((t) => t.id === id)?.recommendedSeconds || null;
  const maxHookBlockSec = 30;
  const minEndingSec = 15;

  if (scenes[0].template !== 'hook') fail(`scenes[0] must use template 'hook': open with the strongest verified contrast/consequence, not '${scenes[0].template}'.`);
  let hookEnd = 0;
  while (hookEnd < scenes.length && scenes[hookEnd].template === 'hook') hookEnd++;
  const hookSec = scenes.slice(0, hookEnd).reduce((a, s) => a + sec(s), 0);
  if (hookSec > maxHookBlockSec) warn(`Hook block (${hookEnd} scene(s)) lasts ${hookSec.toFixed(1)}s; keep it ≤ ${maxHookBlockSec}s and move background into chapter 1.`);
  if (hookEnd > 0 && /^\s*(năm|vào năm)\s+\d{3,4}\b/i.test(scenes[0].narration || '') && !/(nhưng|chỉ|mà|vậy mà|chưa bằng|sụp|mất|biến mất|\?)/i.test(scenes[0].narration || '')) {
    warn(`${scenes[0].id} opens with a date and no visible tension; the first 5 seconds should be a contrast, consequence or paradox.`);
  }

  const last = scenes[scenes.length - 1];
  if (last.template !== 'outro') fail(`The last scene (${last.id}) must use template 'outro' to answer the central question and close the video, not '${last.template}'.`);
  else {
    const range = templateRange('outro');
    if (range && sec(last) < range[0]) warn(`${last.id} (final outro) lasts ${sec(last).toFixed(1)}s; the closing scene should run ${range[0]}–${range[1]}s so the video does not end abruptly.`);
  }
  let endStart = scenes.length;
  while (endStart > 0 && scenes[endStart - 1].template === 'outro') endStart--;
  const ending = scenes.slice(endStart);
  const endingSec = ending.reduce((a, s) => a + sec(s), 0);
  if (ending.length && endingSec < minEndingSec) warn(`Ending (${ending.length} outro scene(s)) lasts ${endingSec.toFixed(1)}s; plan answer → final metaphor → viewer question → channel sign-off (≥ ${minEndingSec}s).`);
  const endingText = ending.map((s) => s.narration || '').join(' ');
  if (ending.length && !/\?/.test(endingText)) warn('Ending has no question for the viewer; ask one that applies the lesson to their own life or work.');
  if (ending.length && !/(theo dõi|đăng ký|hẹn gặp|cảm ơn bạn đã xem)/i.test(endingText)) warn('Ending has no channel sign-off (e.g. invite viewers to follow the channel).');
  if (ending.some((s) => Array.isArray(s.sourceIds) && s.sourceIds.length)) warn('Ending scenes cite sources; the ending should answer and conclude, not introduce new facts.');
}

// ── Facebook Reels structure (see .claude/skills/explainer-video/references/facebook-reels.md) ──
if (isReels && Array.isArray(data.scenes) && data.scenes.length >= 4 && data.scenes.every(isObject)) {
  const scenes = data.scenes;
  const sec = (scene) => (Number.isFinite(scene.audioDurationSec) && scene.audioDurationSec > 0 ? scene.audioDurationSec : scene.durationSec) || 0;
  const order = ['hook', 'story', 'explanation', 'takeaway'];
  const seq = scenes.map((s) => order.indexOf(s.beat));
  if (seq[0] !== 0) fail(`${scenes[0].id} must be the hook beat (question or curious situation in the first 2 seconds).`);
  if (seq[seq.length - 1] !== 3) fail(`The last scene (${scenes[scenes.length - 1].id}) must be the takeaway beat.`);
  for (let i = 1; i < seq.length; i++) if (seq[i] >= 0 && seq[i - 1] >= 0 && seq[i] < seq[i - 1]) fail(`${scenes[i].id}: beats must run hook → story → explanation → takeaway (found '${scenes[i].beat}' after '${scenes[i - 1].beat}').`);
  for (const beat of order) if (!scenes.some((s) => s.beat === beat)) fail(`Missing '${beat}' beat; every Reel needs hook → story → explanation → takeaway.`);
  if (scenes.filter((s) => s.beat === 'hook').length > 1) warn('More than one hook scene; the hook is a single 0–2 s question or situation.');
  const hookMax = formatSpec?.hook_max_seconds ?? 2.5;
  if (sec(scenes[0]) > hookMax + 0.5) warn(`${scenes[0].id} (hook) lasts ${sec(scenes[0]).toFixed(1)}s; the question/situation must land within ~2 s (≤ ${hookMax}s).`);
  const hookFirstVisual = Math.min(...(scenes[0].layers || []).filter((l) => l?.action && l.action !== 'hold').map((l) => l.startSec ?? 99));
  if (hookFirstVisual > 0.3) warn(`${scenes[0].id} shows its first visual at ${hookFirstVisual.toFixed(1)}s; start drawing at 0 s.`);
  const totalReel = scenes.reduce((a, s) => a + sec(s), 0);
  const range = formatSpec?.duration_seconds;
  if (range && (totalReel < range.min || totalReel > range.max)) warn(`Reel lasts ${totalReel.toFixed(1)}s; target ${range.min}–${range.max}s.`);
  const takeaway = scenes.filter((s) => s.beat === 'takeaway');
  if (takeaway.some((s) => Array.isArray(s.sourceIds) && s.sourceIds.length)) warn('Takeaway scenes cite sources; the takeaway should conclude, not add new facts.');
  if (!scenes.filter((s) => s.beat === 'explanation').some((s) => Array.isArray(s.sourceIds) && s.sourceIds.length)) warn('No explanation scene cites a source; psychology/science/finance claims must be verified (rule §5.3).');
}

const sceneAudioCount = Array.isArray(data.scenes) ?data.scenes.filter((scene) => Boolean(scene?.audioPath && scene?.audioDurationSec)).length : 0;
if (sceneAudioCount > 0 && sceneAudioCount !== data.scenes.length) {
  fail('Per-scene audio is partially configured. Every scene must have audioPath and audioDurationSec, or none may have them.');
}
if (Array.isArray(data.scenes) && sceneAudioCount === data.scenes.length && sceneAudioCount > 0) {
  console.log(`Audio sync: per-scene mode (${sceneAudioCount} measured narration segments).`);
}

if (maxFadeOnlyStreak > 1) warn(`There are ${maxFadeOnlyStreak} consecutive fade-only scenes; avoid slide-like pacing.`);
if (data.project?.targetDurationSec && totalSeconds > 0) {
  const delta = Math.abs(data.project.targetDurationSec - totalSeconds);
  if (delta > Math.max(5, data.project.targetDurationSec * 0.2)) warn(`Scene durations total ${Math.round(totalSeconds)}s vs target ${Math.round(data.project.targetDurationSec)}s.`);
}

if (warnings.length) {
  console.warn(`Storyboard warnings (${warnings.length}):`);
  for (const warning of warnings) console.warn(`- ${warning}`);
}
if (errors.length) {
  console.error(`Storyboard validation failed (${errors.length} issue(s)):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Storyboard valid: ${data.scenes.length} scenes, ${Math.round(totalSeconds)} seconds (${(totalSeconds / 60).toFixed(1)} minutes). Scene timing checks passed.`);
