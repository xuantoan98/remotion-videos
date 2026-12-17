// Validation core for jobs/<slug>/script/beat-sheet.json (see templates/beat-sheet.schema.json).
// Pure function: no file writes. Reused by scripts/validate-beat-sheet.mjs and the LLM provider
// correction loop, which sends `errors` back to the model.
import fs from 'node:fs';
import path from 'node:path';

// Measured from existing jobs' per-scene VieNeu audio (≈ 4.4 Vietnamese syllables per second).
export const WORDS_PER_SECOND = 4.4;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const words = (s) => (isText(s) ? s.trim().split(/\s+/).length : 0);
export const estimateSeconds = (narration) => words(narration) / WORDS_PER_SECOND;

/** Read a source-ledger.csv (RFC 4180 quoting) into Map<source_id, whole row text>. */
export function readLedgerRows(file) {
  if (!file || !fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift() || [];
  const col = header.findIndex((h) => h.trim() === 'source_id');
  if (col < 0) return null;
  const map = new Map();
  for (const r of rows) { const id = (r[col] || '').trim(); if (id) map.set(id, r.join(' | ')); }
  return map;
}

/** Read the source_id column of a source-ledger.csv. */
export function readLedgerIds(file) {
  const rows = readLedgerRows(file);
  return rows ? new Set(rows.keys()) : null;
}

/** Numbers (digits) spoken in narration, e.g. "25%", "1.000", "2000". */
const numbersIn = (text) => [...String(text).matchAll(/\d+(?:[.,]\d+)*/g)].map((m) => m[0]);
const normNum = (n) => n.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');

/**
 * @param {unknown} data parsed beat sheet
 * @param {{ registry?: object, channelProfile?: object, ledgerIds?: Set<string>|null, strict?: boolean }} ctx
 *   strict: for LLM-generated sheets. Narration length outside the format range and Reels story
 *   scenes that cite sources become errors (prefixed "[length]" / "[beat]") so the correction loop
 *   asks the model to fix them. Claude-written sheets use the default (warnings only).
 * @returns {{ errors: string[], warnings: string[], stats: object }}
 */
export function validateBeatSheet(data, ctx = {}) {
  const errors = [];
  const warnings = [];
  const fail = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const { registry = {}, channelProfile = {}, ledgerIds = null, ledgerRows = null, strict = false } = ctx;
  const soft = (m) => (strict ? fail(m) : warn(m));
  const templateIds = new Set((registry.contentTemplates || []).map((t) => t.id));
  const recipeIds = new Set((registry.visualRecipes || []).map((r) => r.id));
  const maxWords = registry.globalLimits?.maxOnScreenWordsPerScene ?? 24;
  const beats = ['hook', 'story', 'explanation', 'takeaway'];

  if (!isObject(data)) return { errors: ['beat sheet must be a JSON object'], warnings, stats: {} };
  for (const k of Object.keys(data)) if (!['topic', 'format', 'centralQuestion', 'provider', 'scenes'].includes(k)) fail(`${k} is not allowed at top level`);
  if (!isText(data.topic)) fail('topic must be a non-empty string');
  const format = data.format;
  if (!['youtube-long', 'facebook-reels'].includes(format)) fail(`format must be youtube-long or facebook-reels (got ${JSON.stringify(format)})`);
  if (data.provider !== undefined && !['vai', 'claude'].includes(data.provider)) fail('provider must be vai or claude');
  const isReels = format === 'facebook-reels';
  if (!Array.isArray(data.scenes) || data.scenes.length === 0) {
    fail('scenes must be a non-empty array');
    return { errors, warnings, stats: {} };
  }
  if (ledgerIds === null) warn('No research/source-ledger.csv found; sourceIds were not checked against sources.');

  const seen = new Set();
  const sceneKeys = ['sceneId', 'beat', 'suggestedTemplate', 'suggestedRecipe', 'narration', 'onScreenText', 'visualIntent', 'sourceIds'];
  let totalSec = 0;
  data.scenes.forEach((s, i) => {
    const label = `scenes[${i}]${isObject(s) && isText(s.sceneId) ? ` (${s.sceneId})` : ''}`;
    if (!isObject(s)) { fail(`${label} must be an object`); return; }
    for (const k of Object.keys(s)) if (!sceneKeys.includes(k)) fail(`${label}.${k} is not allowed; layout, timing and audio fields belong to the storyboard`);
    if (!isText(s.sceneId) || !/^SC\d{2,3}$/.test(s.sceneId)) fail(`${label}.sceneId must look like SC01`);
    else if (seen.has(s.sceneId)) fail(`${label}.sceneId duplicates ${s.sceneId}`);
    else seen.add(s.sceneId);
    if (s.beat !== undefined && !beats.includes(s.beat)) fail(`${label}.beat must be one of ${beats.join(', ')}`);
    if (isReels && s.beat === undefined) fail(`${label}.beat is required for facebook-reels`);
    if (s.suggestedTemplate !== undefined && !templateIds.has(s.suggestedTemplate)) fail(`${label}.suggestedTemplate '${s.suggestedTemplate}' is not a registered content template (${[...templateIds].join(', ')})`);
    if (s.suggestedRecipe !== undefined && !recipeIds.has(s.suggestedRecipe)) fail(`${label}.suggestedRecipe '${s.suggestedRecipe}' is not a registered visual recipe (${[...recipeIds].join(', ')})`);
    if (!isText(s.narration)) fail(`${label}.narration must be non-empty spoken Vietnamese text`);
    else {
      if (/[&@#*_~|]/.test(s.narration)) soft(`[tts] ${s.sceneId}: lời dẫn có ký hiệu ${[...new Set(s.narration.match(/[&@#*_~|]/g))].join(' ')}; TTS đọc nguyên văn, hãy viết bằng chữ (ví dụ "và").`);
      if (ledgerRows) {
        const cited = (Array.isArray(s.sourceIds) ? s.sourceIds : []).map((id) => ledgerRows.get(id) || '').join(' ');
        const citedNums = new Set(numbersIn(cited).map(normNum));
        const unsupported = numbersIn(s.narration).filter((n) => !citedNums.has(normNum(n)));
        if (unsupported.length) (strict ? fail : warn)(`[fact] ${s.sceneId}: con số ${[...new Set(unsupported)].join(', ')} không có trong các dòng nguồn đã trích (${(s.sourceIds || []).join(', ') || 'không có sourceIds'}). Chỉ dùng số liệu có trong bảng nguồn; nếu nguồn không nêu số, diễn đạt bằng lời ("ít hơn nhiều").`);
      }
      const sec = estimateSeconds(s.narration);
      totalSec += sec;
      if (/[<>{}\[\]]|https?:\/\//.test(s.narration)) fail(`${label}.narration contains markup, brackets or URLs; it is read aloud verbatim by TTS`);
      if (!isReels && (sec < 3 || sec > 18)) warn(`${label}.narration ≈ ${sec.toFixed(1)}s; keep one idea per scene (about 5–15 s).`);
    }
    if (s.onScreenText !== undefined && typeof s.onScreenText !== 'string') fail(`${label}.onScreenText must be a string`);
    else if (words(s.onScreenText) > maxWords) warn(`${label}.onScreenText has ${words(s.onScreenText)} words (target ≤ ${maxWords}).`);
    if (!isText(s.visualIntent)) fail(`${label}.visualIntent must describe what the scene shows`);
    if (!Array.isArray(s.sourceIds) || s.sourceIds.some((v) => typeof v !== 'string')) fail(`${label}.sourceIds must be an array of strings (use [] when the scene states no facts)`);
    else if (ledgerIds) for (const id of s.sourceIds) if (!ledgerIds.has(id)) fail(`${label}.sourceIds '${id}' is not in research/source-ledger.csv; never invent sources`);
  });

  const scenes = data.scenes.filter(isObject);
  const cites = (s) => Array.isArray(s.sourceIds) && s.sourceIds.length > 0;
  if (isReels && scenes.length >= 1) {
    const seq = scenes.map((s) => beats.indexOf(s.beat));
    if (seq[0] !== 0) fail(`${scenes[0].sceneId} must be the hook beat.`);
    if (seq[seq.length - 1] !== 3) fail(`The last scene (${scenes[scenes.length - 1].sceneId}) must be the takeaway beat.`);
    for (let i = 1; i < seq.length; i++) if (seq[i] >= 0 && seq[i - 1] >= 0 && seq[i] < seq[i - 1]) fail(`${scenes[i].sceneId}: beats must run hook → story → explanation → takeaway.`);
    for (const b of beats) if (!scenes.some((s) => s.beat === b)) fail(`Missing '${b}' beat.`);
    const hookMax = channelProfile.formats?.['facebook-reels']?.hook_max_seconds ?? 2.5;
    const hook = scenes.find((s) => s.beat === 'hook');
    if (hook && estimateSeconds(hook.narration) > hookMax + 1) warn(`Hook narration ≈ ${estimateSeconds(hook.narration).toFixed(1)}s; the hook should land in 0–${hookMax}s.`);
    if (!scenes.filter((s) => s.beat === 'explanation').some(cites)) warn('No explanation scene cites a source; claims must be backed by the ledger.');
    if (scenes.filter((s) => s.beat === 'takeaway').some(cites)) warn('Takeaway cites sources; it should conclude, not add facts.');
    for (const s of scenes.filter((x) => x.beat === 'story' && cites(x))) soft(`[beat] ${s.sceneId} là cảnh story nhưng có sourceIds. Story là tình huống đời thường, không nêu dữ kiện: chuyển định nghĩa/nghiên cứu sang cảnh explanation.`);
  }
  if (!isReels && scenes.length >= 5) {
    if (scenes[0].suggestedTemplate !== undefined && scenes[0].suggestedTemplate !== 'hook') fail(`${scenes[0].sceneId} must be the hook (suggestedTemplate 'hook').`);
    const last = scenes[scenes.length - 1];
    if (last.suggestedTemplate !== undefined && last.suggestedTemplate !== 'outro') fail(`${last.sceneId} must be the outro (suggestedTemplate 'outro').`);
    const endText = last.narration || '';
    if (!/\?/.test(endText)) warn('Last scene has no question for the viewer.');
    if (!/(theo dõi|đăng ký|hẹn gặp|cảm ơn bạn đã xem)/i.test(endText)) warn('Last scene has no channel sign-off.');
    if (cites(last)) warn('Last scene cites sources; the ending should conclude, not add facts.');
  }

  const range = channelProfile.formats?.[format]?.duration_seconds;
  if (range) {
    const syll = Math.round(totalSec * WORDS_PER_SECOND);
    const minS = Math.round(range.min * WORDS_PER_SECOND);
    const maxS = Math.round(range.max * WORDS_PER_SECOND);
    const msg = `[length] Tổng lời dẫn ≈ ${Math.round(totalSec)} giây (≈ ${syll} âm tiết); ${format} cần ${range.min}–${range.max} giây, tức ${minS}–${maxS} âm tiết.`;
    if (strict && (totalSec < range.min || totalSec > range.max)) fail(`${msg} ${totalSec < range.min ? `Viết thêm khoảng ${minS - syll + 40} âm tiết: thêm chi tiết cụ thể vào các cảnh story và explanation, hoặc thêm một cảnh explanation; giữ hook ngắn. Không thêm dữ kiện ngoài bảng nguồn.` : 'Rút ngắn lời dẫn.'}`);
    else if (totalSec < range.min * 0.85 || totalSec > range.max * 1.15) warn(msg);
  }
  return { errors, warnings, stats: { scenes: data.scenes.length, estimatedSec: Math.round(totalSec) } };
}

/**
 * Check that storyboard/video.json carries the beat sheet's semantic fields unchanged:
 * same scene IDs in the same order, narration identical after trim (the TTS text and the
 * key of the per-scene audio cache), beat and sourceIds identical.
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function compareWithStoryboard(sheet, storyboard) {
  const errors = [];
  const warnings = [];
  const a = Array.isArray(sheet?.scenes) ? sheet.scenes : [];
  const b = Array.isArray(storyboard?.scenes) ? storyboard.scenes : [];
  const ids = (list, key) => list.map((s) => s?.[key]).join(', ');
  if (ids(a, 'sceneId') !== ids(b, 'id')) {
    errors.push(`Scene IDs differ: beat sheet [${ids(a, 'sceneId')}] vs storyboard [${ids(b, 'id')}]`);
  }
  const byId = new Map(b.map((s) => [s?.id, s]));
  for (const s of a) {
    const t = byId.get(s?.sceneId);
    if (!t) continue;
    const sn = String(s.narration ?? '').trim();
    const tn = String(t.narration ?? '').trim();
    if (sn !== tn) {
      errors.push(sn.normalize('NFC') === tn.normalize('NFC')
        ? `${s.sceneId}: narration differs only in Unicode normalization; normalize both to NFC`
        : `${s.sceneId}: storyboard narration is not the beat sheet narration verbatim`);
    }
    if ((s.beat ?? null) !== (t.beat ?? null)) errors.push(`${s.sceneId}: beat '${s.beat}' vs storyboard '${t.beat}'`);
    if (JSON.stringify(s.sourceIds ?? []) !== JSON.stringify(t.sourceIds ?? [])) errors.push(`${s.sceneId}: sourceIds differ from the storyboard`);
    if (s.suggestedTemplate && t.template && s.suggestedTemplate !== t.template) warnings.push(`${s.sceneId}: template '${t.template}' replaces suggested '${s.suggestedTemplate}'`);
  }
  return { errors, warnings };
}

/** Load registry + channel profile + ledger for a beat sheet stored at jobs/<slug>/script/beat-sheet.json. */
export function loadContext(beatSheetPath, { root = process.cwd(), ledger } = {}) {
  const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return {}; } };
  const ledgerPath = ledger ?? path.resolve(path.dirname(beatSheetPath), '..', 'research', 'source-ledger.csv');
  return {
    registry: readJson(path.join(root, 'config/template-registry.json')),
    channelProfile: readJson(path.join(root, 'config/channel-profile.json')),
    ledgerIds: readLedgerIds(ledgerPath),
    ledgerRows: readLedgerRows(ledgerPath),
  };
}
