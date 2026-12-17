#!/usr/bin/env node
// Run one content-generation task for a job through the provider set in config/llm-routing.json.
//
// Usage:
//   node scripts/llm-task.mjs <task> <slug> [--overwrite] [--routing <file>]
//   node scripts/llm-task.mjs <task> <slug> --dry-run            # write the prompt only, no API call
//   node scripts/llm-task.mjs <task> <slug> --from-file <path>   # import a reply pasted from the VAI web UI
//
// Tasks: contentAnalysis → research/vai-analysis.md
//        scriptWriting | storyboard → script/beat-sheet.json (validated, ≤ 2 correction rounds)
//        visualBrief → visual/vai-visual-intent.md (needs script/beat-sheet.json)
//
// Exit codes: 0 = output written (or prompt written with --dry-run)
//             2 = fallback: the task stays with Claude (routing disabled, Claude-only task,
//                 VAI unconfigured/unhealthy, or VAI failed) — the agent does the task itself
//             1 = usage error, missing input, or refusing to overwrite
// The last stdout line is always `LLM_TASK_RESULT {json}` for the orchestrator.
import fs from 'node:fs';
import path from 'node:path';
import { KNOWN_TASKS, loadRouting, loadDotEnv, resolveTask } from './lib/llm/router.mjs';
import { LlmError, extractJson } from './lib/llm/vai-provider.mjs';
import { validateBeatSheet, loadContext, readLedgerIds, WORDS_PER_SECOND } from './lib/beat-sheet.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const valueIdx = new Set(['--routing', '--from-file'].map((n) => args.indexOf(n)).filter((i) => i >= 0).map((i) => i + 1));
const [task, slug] = args.filter((a, i) => !a.startsWith('--') && !valueIdx.has(i));

function finish(code, result) {
  console.log(`LLM_TASK_RESULT ${JSON.stringify({ task, slug, ...result })}`);
  process.exit(code);
}
const usage = 'Usage: node scripts/llm-task.mjs <contentAnalysis|scriptWriting|storyboard|visualBrief> <slug> [--dry-run | --from-file <path>] [--overwrite] [--routing <file>]';
if (!task || !slug) { console.error(usage); finish(1, { status: 'error', reason: 'missing task or slug' }); }
if (!KNOWN_TASKS.includes(task)) { console.error(usage); finish(1, { status: 'error', reason: `unknown task '${task}'` }); }

const routing = loadRouting(root, option('--routing') || 'config/llm-routing.json');
if ((routing.claudeOnly || []).includes(task)) finish(2, { status: 'fallback', provider: 'claude', reason: 'task is Claude-only' });

const jobDir = path.join(root, 'jobs', slug);
if (!fs.existsSync(jobDir)) finish(1, { status: 'error', reason: `job not found: jobs/${slug}` });
const jobFile = (rel) => path.join(jobDir, rel);
const read = (rel, fallback = '') => (fs.existsSync(jobFile(rel)) ? fs.readFileSync(jobFile(rel), 'utf8').trim() : fallback);
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return {}; } };

// ── Job context ───────────────────────────────────────────────────────────────
const outputs = { contentAnalysis: 'research/vai-analysis.md', scriptWriting: 'script/beat-sheet.json', storyboard: 'script/beat-sheet.json', visualBrief: 'visual/vai-visual-intent.md', ...(routing.taskOutputs || {}) };
const outRel = outputs[task];
const storyboard = readJson(jobFile('storyboard/video.json'));
const profile = readJson(path.join(root, 'config/channel-profile.json'));
const registry = readJson(path.join(root, 'config/template-registry.json'));
const format = storyboard.project?.format || profile.default_format || 'youtube-long';
const formatSpec = profile.formats?.[format] || {};
const isReels = format === 'facebook-reels';
const topic = storyboard.project?.title || slug;
const ledger = read('research/source-ledger.csv');
const ledgerIds = readLedgerIds(jobFile('research/source-ledger.csv'));
const range = formatSpec.duration_seconds || { min: 480, max: 720 };
const targetSeconds = storyboard.project?.targetDurationSec || (isReels ? 60 : Math.round((range.min + range.max) / 2));

function section(md, headingStart) {
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith(headingStart));
  if (start < 0) return md;
  const level = headingStart.match(/^#+/)[0];
  const end = lines.findIndex((l, i) => i > start && new RegExp(`^${level} `).test(l));
  return lines.slice(start, end < 0 ? undefined : end).join('\n');
}
function formatRules() {
  const ref = (f) => { try { return fs.readFileSync(path.join(root, '.claude/skills/explainer-video/references', f), 'utf8'); } catch { return ''; } };
  return isReels ? section(ref('facebook-reels.md'), '## 2.') : ref('hook-and-ending.md');
}
const list = (items) => (items || []).map((t) => `- \`${t.id}\`: ${t.purpose}`).join('\n');

function fill(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] ?? `{{${k}}}`));
}
function loadPrompt(name) {
  return fs.readFileSync(path.join(root, 'prompts/vai', name), 'utf8');
}

if (!ledger && task !== 'visualBrief') finish(1, { status: 'error', reason: `jobs/${slug}/research/source-ledger.csv is missing or empty; research and sources come first (Claude)` });
const beatSheetText = read('script/beat-sheet.json');
if (task === 'visualBrief' && !beatSheetText) finish(1, { status: 'error', reason: `visualBrief needs jobs/${slug}/script/beat-sheet.json` });

const vars = {
  topic, format,
  frame: `${formatSpec.width || 1920}x${formatSpec.height || 1080}`,
  brief: read('01-brief.md', '(chưa có brief)'),
  researchNotes: read('research/research-notes.md', '(không có)'),
  ledger,
  analysis: read('research/vai-analysis.md', '(chưa có)'),
  formatRules: formatRules(),
  templates: list(registry.contentTemplates),
  recipes: list(registry.visualRecipes),
  targetSeconds: String(targetSeconds),
  targetSyllables: String(Math.round(targetSeconds * WORDS_PER_SECOND)),
  minSyllables: String(Math.round(range.min * WORDS_PER_SECOND) + 10),
  maxSyllables: String(Math.round(range.max * WORDS_PER_SECOND) - 10),
  lengthPlan: isReels
    ? '- Gợi ý phân bổ: hook ≤ 10 âm tiết; story 2–3 cảnh, tổng 60–100 âm tiết; explanation 3–4 cảnh, tổng 100–150 âm tiết; takeaway 1–2 cảnh, tổng 30–50 âm tiết.'
    : '- Gợi ý phân bổ: hook ≤ 30 giây; 3–5 chương, mỗi chương nhiều cảnh 5–15 giây; phần kết 20–40 giây.',
  storyRule: isReels
    ? 'Cảnh story là tình huống đời thường, KHÔNG nêu nguồn (sourceIds rỗng). Định nghĩa khái niệm, nghiên cứu, cơ chế đều thuộc explanation.'
    : 'Cảnh nào nêu dữ kiện thì phải có sourceIds.',
  beatRule: isReels
    ? 'Mọi cảnh có `beat`; thứ tự hook → story → explanation → takeaway; đúng 1 cảnh hook (≤ 10 âm tiết); cảnh cuối là takeaway.'
    : 'Cảnh đầu có suggestedTemplate "hook" (5 giây đầu là cú sốc từ dữ kiện mạnh nhất); cảnh cuối có suggestedTemplate "outro" (5–10 giây) gồm câu hỏi cho người xem và lời chào kết kênh; `beat` có thể bỏ trống.',
  beatSheet: beatSheetText,
};
const promptFile = { contentAnalysis: 'content-analysis.md', scriptWriting: 'beat-sheet.md', storyboard: 'beat-sheet.md', visualBrief: 'visual-brief.md' }[task];
const system = loadPrompt('system.md');
const prompt = fill(loadPrompt(promptFile), vars);
const isStructured = outRel.endsWith('.json');

// ── Dry run: write the prompt so it can be pasted into the VAI web UI ────────
if (flag('--dry-run')) {
  const rel = `logs/prompts/${task}.md`;
  fs.mkdirSync(path.dirname(jobFile(rel)), { recursive: true });
  fs.writeFileSync(jobFile(rel), `<!-- SYSTEM -->\n${system}\n\n<!-- USER -->\n${prompt}\n`, 'utf8');
  console.log(`Prompt written to jobs/${slug}/${rel} (${prompt.length + system.length} chars). No API call made.`);
  finish(0, { status: 'dry-run', output: `jobs/${slug}/${rel}` });
}

// ── Output handling ───────────────────────────────────────────────────────────
const outPath = jobFile(outRel);
if (fs.existsSync(outPath) && !flag('--overwrite')) finish(1, { status: 'error', reason: `jobs/${slug}/${outRel} already exists; pass --overwrite to replace it` });

// VAI output is checked in strict mode: length and story-citation issues trigger a correction round.
const validate = (data) => validateBeatSheet(data, loadContext(outPath));
const validateStrict = (data) => validateBeatSheet(data, { ...loadContext(outPath), strict: true });
const isSoft = (e) => /^\[(length|beat|tts)\]/.test(e); // [fact] (unsupported numbers) is never soft

function unknownSources(text) {
  if (!ledgerIds) return [];
  const cited = [...text.matchAll(/\[([A-Za-z0-9][\w.-]*)\]/g)].map((m) => m[1]);
  return [...new Set(cited.filter((id) => !ledgerIds.has(id)))];
}

function writeOutput({ text, data, model, origin, truncated = false }) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  if (isStructured) {
    // NFC so Vietnamese diacritics compare and hash the same as Claude-written narration.
    const nfc = (v) => (typeof v === 'string' ? v.normalize('NFC') : v);
    const sheet = {
      ...data,
      provider: 'vai',
      scenes: data.scenes.map((s) => ({ ...s, narration: nfc(s.narration), onScreenText: nfc(s.onScreenText), visualIntent: nfc(s.visualIntent) })),
    };
    for (const s of sheet.scenes) if (s.onScreenText === undefined) delete s.onScreenText;
    fs.writeFileSync(outPath, `${JSON.stringify(sheet, null, 2)}\n`, 'utf8');
    const check = validate(sheet);
    return { warnings: check.warnings, stats: check.stats };
  }
  const unknown = unknownSources(text);
  const header = [
    `<!-- Generated by VAI-1.3 (${model || 'unknown model'}, ${origin}) on ${new Date().toISOString()}.`,
    '     Claude must verify every claim against research/source-ledger.csv before using it.',
    unknown.length ? `     WARNING: cites source IDs not in the ledger: ${unknown.join(', ')}` : null,
    truncated ? '     WARNING: TRUNCATED — the reply hit the output token limit; the end is missing.' : null,
    '-->',
  ].filter(Boolean).join('\n');
  fs.writeFileSync(outPath, `${header}\n\n${text.trim()}\n`, 'utf8');
  return { unknownSourceIds: unknown, ...(truncated ? { truncated: true } : {}) };
}

// ── Manual import from the VAI web UI ─────────────────────────────────────────
const fromFile = option('--from-file');
if (fromFile) {
  const text = fs.readFileSync(path.resolve(fromFile), 'utf8');
  if (isStructured) {
    let data;
    try { data = extractJson(text); } catch (err) { finish(1, { status: 'invalid_output', reason: `reply is ${err.message}` }); }
    const check = validate(data);
    if (check.errors.length) {
      for (const e of check.errors) console.error(`✗ ${e}`);
      finish(1, { status: 'invalid_output', errors: check.errors });
    }
    const info = writeOutput({ data, origin: 'manual import' });
    finish(0, { status: 'ok', provider: 'vai', origin: 'manual import', output: `jobs/${slug}/${outRel}`, ...info });
  }
  const info = writeOutput({ text, origin: 'manual import' });
  finish(0, { status: 'ok', provider: 'vai', origin: 'manual import', output: `jobs/${slug}/${outRel}`, ...info });
}

// ── API path ──────────────────────────────────────────────────────────────────
loadDotEnv(root);
const logFile = jobFile('logs/llm-usage.jsonl');
const route = await resolveTask(task, { routing, logFile });
if (route.provider !== 'vai') finish(2, { status: 'fallback', provider: 'claude', reason: route.reason });

try {
  if (isStructured) {
    const r = await route.client.generateStructuredOutput({ task, system, prompt, validate: validateStrict });
    const info = writeOutput({ data: r.data, model: route.client.model, origin: 'api' });
    finish(0, { status: 'ok', provider: 'vai', model: route.client.model, output: `jobs/${slug}/${outRel}`, corrections: r.corrections, attempts: r.attempts, latencyMs: r.latencyMs, usage: r.usage, ...info });
  }
  const r = await route.client.generateText({ task, system, prompt });
  const info = writeOutput({ text: r.text, model: route.client.model, origin: 'api', truncated: r.truncated });
  finish(0, { status: 'ok', provider: 'vai', model: route.client.model, output: `jobs/${slug}/${outRel}`, attempts: r.attempts, latencyMs: r.latencyMs, usage: r.usage, ...info });
} catch (err) {
  // Corrections exhausted but only soft issues (length/beat) remain: keep the sheet, report them.
  const d = err instanceof LlmError && err.code === 'invalid_output' ? err.details : null;
  if (d?.lastData && d.problems.every(isSoft) && validate(d.lastData).errors.length === 0) {
    const info = writeOutput({ data: d.lastData, model: route.client.model, origin: 'api' });
    finish(0, { status: 'ok', provider: 'vai', model: route.client.model, output: `jobs/${slug}/${outRel}`, corrections: d.corrections, attempts: d.attempts, latencyMs: d.latencyMs, usage: d.usage, softIssues: d.problems, ...info });
  }
  if (err instanceof LlmError) finish(2, { status: 'fallback', provider: 'claude', reason: `VAI failed (${err.code}): ${err.message}`, details: d ? d.problems : undefined });
  throw err;
}
