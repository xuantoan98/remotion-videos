#!/usr/bin/env node
// Mock-based tests for the VAI adapter, task router and beat-sheet correction loop.
// No real VAI request is made. Usage: node scripts/test-llm.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createVaiProvider, extractJson, LlmError } from './lib/llm/vai-provider.mjs';
import { resolveTask, configuredProvider, loadRouting } from './lib/llm/router.mjs';
import { startMockVai } from './lib/llm/mock-vai-server.mjs';
import { validateBeatSheet, loadContext } from './lib/beat-sheet.mjs';

const mock = await startMockVai();
after(() => mock.close());

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vai-test-'));
const logFile = path.join(tmp, 'llm-usage.jsonl');
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const env = { VAI_BASE_URL: mock.url, VAI_API_KEY: 'test-key', VAI_MODEL: 'vai-1.3-mock' };
const baseConfig = loadRouting().providers.vai;
const config = { ...baseConfig, timeoutMs: 300 };
const vai = (over = {}) => createVaiProvider({ config: { ...config, ...over }, env, logFile, backoffMs: 5 });
const fresh = () => { mock.reset(); fs.rmSync(logFile, { force: true }); };
const logLines = () => (fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').trim().split('\n').map(JSON.parse) : []);

// Small valid Reels beat sheet + context with a fake ledger.
const ctx = { ...loadContext('jobs/_none/script/beat-sheet.json'), ledgerIds: new Set(['SRC-A', 'SRC-B']) };
const validate = (data) => validateBeatSheet(data, ctx);
const goodSheet = {
  topic: 'Vì sao ta sợ bị đánh giá', format: 'facebook-reels', provider: 'vai',
  scenes: [
    { sceneId: 'SC01', beat: 'hook', narration: 'Bạn từng im lặng vì sợ bị đánh giá?', visualIntent: 'Một người ngập ngừng giữa cuộc họp', sourceIds: [] },
    { sceneId: 'SC02', beat: 'story', narration: 'Minh có ý tưởng hay nhưng không dám nói ra trong cuộc họp sáng thứ hai, vì sợ bị chê cười trước cả phòng.', visualIntent: 'Minh ngồi im, bong bóng ý tưởng bị gạch', sourceIds: [] },
    { sceneId: 'SC03', beat: 'explanation', narration: 'Các nhà tâm lý gọi đây là hiệu ứng ánh đèn sân khấu: ta nghĩ người khác chú ý tới mình nhiều hơn thực tế rất nhiều.', visualIntent: 'Đèn spotlight chiếu vào một người, đám đông nhìn đi chỗ khác', sourceIds: ['SRC-A'] },
    { sceneId: 'SC04', beat: 'explanation', narration: 'Và càng né tránh, nỗi sợ càng không bao giờ được kiểm chứng, nên nó cứ lớn dần lên theo thời gian trong đầu ta.', visualIntent: 'Vòng lặp né tránh vẽ tay', sourceIds: ['SRC-B'] },
    { sceneId: 'SC05', beat: 'takeaway', narration: 'Lần tới, hãy nói thử một câu. Mọi người bận nghĩ về chính họ nhiều hơn bạn tưởng đấy. Theo dõi kênh để hiểu mình hơn nhé.', visualIntent: 'Minh giơ tay phát biểu, mỉm cười', sourceIds: [] },
  ],
};

// Lengthen story/explanation so the fixture also passes strict mode (Reels 45–90 s ≈ 198–396 syllables).
const EXTRA = {
  SC02: ' Cả buổi họp, Minh chỉ gật đầu theo người khác. Đến lúc ra về, một đồng nghiệp nói đúng ý tưởng ấy và được sếp khen, còn Minh thì tiếc nuối mãi trên đường về nhà.',
  SC03: ' Khi mặc một chiếc áo gây ngượng, người ta đoán rằng một nửa căn phòng sẽ nhớ chiếc áo đó, nhưng thực tế số người để ý ít hơn rất nhiều so với điều họ tưởng tượng.',
  SC04: ' Mỗi lần im lặng, ta tự nhủ rằng mình vừa tránh được một tình huống xấu hổ. Nhưng chính vì không bao giờ thử, ta cũng không bao giờ biết rằng điều đáng sợ ấy thường không xảy ra.',
  SC05: ' Không cần một bài phát biểu hoàn hảo, chỉ cần một câu hỏi ngắn trong cuộc họp tới.',
};
for (const sc of goodSheet.scenes) if (EXTRA[sc.sceneId]) sc.narration += EXTRA[sc.sceneId];

// ── 1. Config & health ────────────────────────────────────────────────────────
test('health check reports missing env without any request', async () => {
  fresh();
  const p = createVaiProvider({ config, env: {}, logFile });
  const h = await p.healthCheck();
  assert.equal(h.ok, false);
  assert.equal(h.code, 'config');
  assert.match(h.reason, /VAI_BASE_URL.*VAI_API_KEY.*VAI_MODEL/);
  assert.equal(mock.requests.length, 0);
});

test('health check ok against mock; auth header sent, key never logged', async () => {
  fresh();
  mock.enqueue({ json: { data: [{ id: 'vai-1.3-mock' }] } });
  const h = await vai().healthCheck();
  assert.equal(h.ok, true);
  assert.equal(mock.requests[0].method, 'GET');
  assert.equal(mock.requests[0].url, '/models');
  assert.equal(mock.requests[0].headers.authorization, 'Bearer test-key');
});

// ── 2. Text generation ────────────────────────────────────────────────────────
test('generateText returns text, usage and writes a usage log line', async () => {
  fresh();
  mock.enqueue({ content: 'Xin chào, đây là lời dẫn tiếng Việt.' });
  const r = await vai().generateText({ task: 'scriptWriting', system: 'Bạn là biên kịch.', prompt: 'Viết một câu.' });
  assert.equal(r.text, 'Xin chào, đây là lời dẫn tiếng Việt.');
  assert.equal(r.usage.promptTokens, 100);
  assert.equal(r.attempts, 1);
  const body = mock.requests[0].body;
  assert.equal(body.model, 'vai-1.3-mock');
  assert.equal(body.messages[0].role, 'system');
  const [line] = logLines();
  assert.equal(line.status, 'ok');
  assert.equal(line.task, 'scriptWriting');
  assert.equal(line.completionTokens, 50);
  assert.ok(!fs.readFileSync(logFile, 'utf8').includes('test-key'), 'API key must not be logged');
});

// ── 3. Retry policy ───────────────────────────────────────────────────────────
test('transient 500/429 are retried, success on third attempt', async () => {
  fresh();
  mock.enqueue({ status: 500 }, { status: 429 }, { content: 'ok sau retry' });
  const r = await vai().generateText({ task: 'scriptWriting', prompt: 'x' });
  assert.equal(r.text, 'ok sau retry');
  assert.equal(r.attempts, 3);
  assert.equal(mock.requests.length, 3);
});

test('gives up after 2 retries (3 requests total)', async () => {
  fresh();
  mock.enqueue({ status: 503 }, { status: 503 }, { status: 503 }, { content: 'never reached' });
  await assert.rejects(vai().generateText({ prompt: 'x' }), (e) => e instanceof LlmError && e.code === 'server' && e.attempts === 3);
  assert.equal(mock.requests.length, 3);
});

test('maxRetries in config is capped at 2', async () => {
  fresh();
  mock.enqueue({ status: 500 }, { status: 500 }, { status: 500 }, { status: 500 }, { content: 'never' });
  await assert.rejects(vai({ maxRetries: 9 }).generateText({ prompt: 'x' }));
  assert.equal(mock.requests.length, 3);
});

for (const [status, code] of [[401, 'auth'], [403, 'permission'], [400, 'bad_request']]) {
  test(`HTTP ${status} is permanent: no retry`, async () => {
    fresh();
    mock.enqueue({ status }, { content: 'never' });
    await assert.rejects(vai().generateText({ prompt: 'x' }), (e) => e.code === code && e.transient === false);
    assert.equal(mock.requests.length, 1);
    assert.equal(logLines().at(-1).code, code);
  });
}

// ── 4. Timeout ────────────────────────────────────────────────────────────────
test('timeout is transient: retried, then fails with code timeout', async () => {
  fresh();
  mock.enqueue({ delayMs: 600, content: 'slow' }, { delayMs: 600, content: 'slow' }, { delayMs: 600, content: 'slow' });
  await assert.rejects(vai().generateText({ prompt: 'x' }), (e) => e.code === 'timeout' && e.attempts === 3);
});

test('timeout then success recovers', async () => {
  fresh();
  mock.enqueue({ delayMs: 600, content: 'slow' }, { content: 'nhanh' });
  const r = await vai().generateText({ prompt: 'x' });
  assert.equal(r.text, 'nhanh');
  assert.equal(r.attempts, 2);
});

test('non-JSON response body is reported as invalid_response (not retried)', async () => {
  fresh();
  mock.enqueue({ text: '<html>gateway</html>' });
  await assert.rejects(vai().generateText({ prompt: 'x' }), (e) => e.code === 'invalid_response');
  assert.equal(mock.requests.length, 1);
});

// ── 5. JSON extraction & structured output ────────────────────────────────────
test('extractJson handles raw, fenced and prose-wrapped JSON', () => {
  assert.deepEqual(extractJson('{"a":1}'), { a: 1 });
  assert.deepEqual(extractJson('```json\n{"a":2}\n```'), { a: 2 });
  assert.deepEqual(extractJson('Đây là kết quả:\n{"a":3}\nHết.'), { a: 3 });
  assert.throws(() => extractJson('không có json'));
});

test('structured output: valid beat sheet on first try', async () => {
  fresh();
  mock.enqueue({ content: JSON.stringify(goodSheet) });
  const r = await vai().generateStructuredOutput({ task: 'storyboard', prompt: 'beat sheet', validate });
  assert.equal(r.corrections, 0);
  assert.equal(r.data.scenes.length, 5);
  assert.deepEqual(mock.requests[0].body.response_format, { type: 'json_object' });
});

test('structured output: broken JSON, then corrected on round 1', async () => {
  fresh();
  mock.enqueue({ content: '{"topic": "thiếu ngoặc' }, { content: '```json\n' + JSON.stringify(goodSheet) + '\n```' });
  const r = await vai().generateStructuredOutput({ task: 'storyboard', prompt: 'beat sheet', validate });
  assert.equal(r.corrections, 1);
  const correction = mock.requests[1].body.messages.at(-1).content;
  assert.match(correction, /not valid JSON/);
});

test('structured output: invented source and bad recipe are sent back as validator errors', async () => {
  fresh();
  const bad = structuredClone(goodSheet);
  bad.scenes[2].sourceIds = ['BIA-DAT'];
  bad.scenes[0].suggestedRecipe = 'fancy-3d';
  mock.enqueue({ content: JSON.stringify(bad) }, { content: JSON.stringify(goodSheet) });
  const r = await vai().generateStructuredOutput({ task: 'storyboard', prompt: 'beat sheet', validate });
  assert.equal(r.corrections, 1);
  const correction = mock.requests[1].body.messages.at(-1).content;
  assert.match(correction, /BIA-DAT/);
  assert.match(correction, /fancy-3d/);
  assert.equal(logLines().filter((l) => l.status === 'invalid_output').length, 1);
});

test('structured output: stops early when the same problems repeat', async () => {
  fresh();
  mock.enqueue({ content: '{"topic":1}' }, { content: '{"topic":1}' }, { content: JSON.stringify(goodSheet) });
  await assert.rejects(vai().generateStructuredOutput({ task: 'storyboard', prompt: 'x', validate }), (e) => e.code === 'invalid_output' && e.details.corrections === 1);
  assert.equal(mock.requests.length, 2);
});

test('structured output: fails with invalid_output after 2 corrections (3 requests)', async () => {
  fresh();
  mock.enqueue({ content: 'xin lỗi' }, { content: '{"topic":1}' }, { content: '[]' }, { content: JSON.stringify(goodSheet) });
  await assert.rejects(
    vai().generateStructuredOutput({ task: 'storyboard', prompt: 'beat sheet', validate }),
    (e) => e.code === 'invalid_output' && Array.isArray(e.details.problems) && e.details.attempts === 3,
  );
  assert.equal(mock.requests.length, 3);
});

// ── 6. Routing, switching and fallback ────────────────────────────────────────
const routing = (over = {}) => ({ ...loadRouting(), ...over });

test('repo default: routing disabled → every task stays with Claude (workflow unchanged)', async () => {
  fresh();
  for (const task of ['contentAnalysis', 'scriptWriting', 'storyboard', 'visualBrief']) {
    const r = await resolveTask(task, { routing: loadRouting(), env });
    assert.equal(r.provider, 'claude');
    assert.equal(r.reason, 'llm-routing disabled');
  }
  assert.equal(mock.requests.length, 0, 'no VAI call when disabled');
});

test('enabled + healthy → content tasks go to VAI; code/render/review stay Claude', async () => {
  fresh();
  const rt = routing({ enabled: true, providers: { vai: config } });
  mock.enqueue({ json: { data: [] } });
  const r = await resolveTask('scriptWriting', { routing: rt, env, backoffMs: 5 });
  assert.equal(r.provider, 'vai');
  assert.ok(r.client);
  assert.equal(configuredProvider(rt, 'codeAndRender'), 'claude');
  assert.equal(configuredProvider(rt, 'qualityReview'), 'claude');
});

test('claudeOnly wins even if config routes it to vai', () => {
  const rt = routing({ enabled: true, tasks: { ...loadRouting().tasks, codeAndRender: 'vai' } });
  assert.equal(configuredProvider(rt, 'codeAndRender'), 'claude');
});

test('switching one task to claude in config needs no code change', async () => {
  fresh();
  const rt = routing({ enabled: true, tasks: { ...loadRouting().tasks, visualBrief: 'claude' }, providers: { vai: config } });
  const r = await resolveTask('visualBrief', { routing: rt, env });
  assert.equal(r.provider, 'claude');
  assert.equal(r.reason, 'task routed to claude');
  assert.equal(mock.requests.length, 0);
  assert.equal(configuredProvider(rt, 'storyboard'), 'vai');
});

test('fallback to Claude when VAI is down, unauthorised or unconfigured', async () => {
  const rt = routing({ enabled: true, providers: { vai: config } });
  fresh();
  mock.enqueue({ status: 503 });
  let r = await resolveTask('storyboard', { routing: rt, env });
  assert.equal(r.provider, 'claude');
  assert.match(r.reason, /fallback: VAI unavailable \(server/);
  fresh();
  mock.enqueue({ status: 401 });
  r = await resolveTask('storyboard', { routing: rt, env });
  assert.match(r.reason, /\(auth/);
  r = await resolveTask('storyboard', { routing: rt, env: {} });
  assert.match(r.reason, /\(config/);
  r = await resolveTask('storyboard', { routing: rt, env: { ...env, VAI_BASE_URL: 'http://127.0.0.1:1' } });
  assert.match(r.reason, /\(network/);
});

test('unknown task name is rejected', () => {
  assert.throws(() => configuredProvider(loadRouting(), 'renderMagic'), /Unknown task/);
});

// ── 7. llm-task CLI (temporary job, removed afterwards; existing jobs untouched) ──
import { execFile } from 'node:child_process';
const cliJob = `_vai-cli-test-${process.pid}`;
const cliDir = path.join('jobs', cliJob);
const cliRouting = path.join(tmp, 'routing.json');
function setupCliJob() {
  fs.rmSync(cliDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(cliDir, 'research'), { recursive: true });
  fs.mkdirSync(path.join(cliDir, 'storyboard'), { recursive: true });
  fs.writeFileSync(path.join(cliDir, '01-brief.md'), '# Video Brief\n- **Topic:** Vì sao ta sợ bị đánh giá\n');
  fs.writeFileSync(path.join(cliDir, 'research/source-ledger.csv'), 'source_id,claim_or_question\nSRC-A,"Hiệu ứng ánh đèn sân khấu"\nSRC-B,"Né tránh duy trì nỗi sợ"\n');
  fs.writeFileSync(path.join(cliDir, 'storyboard/video.json'), JSON.stringify({ project: { title: 'Vì sao ta sợ bị đánh giá', format: 'facebook-reels' }, scenes: [] }));
  fs.writeFileSync(cliRouting, JSON.stringify({ ...loadRouting(), enabled: true, providers: { vai: { ...config, timeoutMs: 300 } } }));
}
after(() => fs.rmSync(cliDir, { recursive: true, force: true }));
const cli = (argv, extraEnv = env) => new Promise((resolve) => {
  execFile(process.execPath, ['scripts/llm-task.mjs', ...argv], { env: { ...process.env, VAI_BASE_URL: '', VAI_API_KEY: '', VAI_MODEL: '', ...extraEnv } }, (err, stdout, stderr) => {
    const line = stdout.trim().split('\n').reverse().find((l) => l.startsWith('LLM_TASK_RESULT '));
    resolve({ code: err ? err.code : 0, result: line ? JSON.parse(line.slice(16)) : null, stdout, stderr });
  });
});

test('CLI: repo default routing (disabled) → exit 2 fallback, no request', async () => {
  fresh(); setupCliJob();
  const r = await cli(['scriptWriting', cliJob]);
  assert.equal(r.code, 2);
  assert.equal(r.result.status, 'fallback');
  assert.equal(r.result.reason, 'llm-routing disabled');
  assert.equal(mock.requests.length, 0);
});

test('CLI: Claude-only task → exit 2', async () => {
  setupCliJob();
  const r = await cli(['codeAndRender', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 2);
  assert.equal(r.result.reason, 'task is Claude-only');
});

test('CLI: --dry-run writes the full prompt, no request', async () => {
  fresh(); setupCliJob();
  const r = await cli(['scriptWriting', cliJob, '--dry-run']);
  assert.equal(r.code, 0);
  const p = fs.readFileSync(path.join(cliDir, 'logs/prompts/scriptWriting.md'), 'utf8');
  assert.match(p, /SRC-A/);
  assert.match(p, /character-action/);
  assert.match(p, /hook → story → explanation → takeaway/);
  assert.doesNotMatch(p, /\{\{\w+\}\}/, 'all placeholders filled');
  assert.equal(mock.requests.length, 0);
});

test('CLI: beat sheet via mock VAI with one correction round, then refuses overwrite', async () => {
  fresh(); setupCliJob();
  const bad = structuredClone(goodSheet); bad.scenes[2].sourceIds = ['BIA-DAT'];
  mock.enqueue({ json: { data: [] } }, { content: JSON.stringify(bad) }, { content: JSON.stringify(goodSheet) });
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.result.status, 'ok');
  assert.equal(r.result.corrections, 1);
  const sheet = JSON.parse(fs.readFileSync(path.join(cliDir, 'script/beat-sheet.json'), 'utf8'));
  assert.equal(sheet.provider, 'vai');
  assert.equal(sheet.scenes.length, 5);
  const usage = fs.readFileSync(path.join(cliDir, 'logs/llm-usage.jsonl'), 'utf8');
  assert.match(usage, /"task":"scriptWriting"/);
  const again = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(again.code, 1);
  assert.match(again.result.reason, /already exists/);
});

test('CLI: text task flags source IDs that are not in the ledger', async () => {
  fresh(); setupCliJob();
  mock.enqueue({ json: { data: [] } }, { content: '### 2. Dữ kiện\n- Ánh đèn sân khấu [SRC-A]\n- Con số bịa [FAKE-99]' });
  const r = await cli(['contentAnalysis', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(r.result.unknownSourceIds, ['FAKE-99']);
  assert.match(fs.readFileSync(path.join(cliDir, 'research/vai-analysis.md'), 'utf8'), /WARNING: cites source IDs not in the ledger: FAKE-99/);
});

test('CLI: VAI fails mid-task (401 after healthy) → exit 2 fallback, no output file', async () => {
  fresh(); setupCliJob();
  mock.enqueue({ json: { data: [] } }, { status: 401 });
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 2);
  assert.match(r.result.reason, /VAI failed \(auth\)/);
  assert.ok(!fs.existsSync(path.join(cliDir, 'script/beat-sheet.json')));
});

test('CLI: --from-file imports a reply pasted from the VAI web UI, validated', async () => {
  fresh(); setupCliJob();
  const reply = path.join(tmp, 'reply.txt');
  fs.writeFileSync(reply, 'Đây là beat sheet:\n```json\n' + JSON.stringify(goodSheet) + '\n```');
  const r = await cli(['storyboard', cliJob, '--from-file', reply]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.result.origin, 'manual import');
  const badReply = path.join(tmp, 'bad.txt');
  const bad = structuredClone(goodSheet); bad.scenes[0].x = 1;
  fs.writeFileSync(badReply, JSON.stringify(bad));
  const r2 = await cli(['storyboard', cliJob, '--from-file', badReply, '--overwrite']);
  assert.equal(r2.code, 1);
  assert.equal(r2.result.status, 'invalid_output');
  assert.equal(mock.requests.length, 0);
});

test('CLI: visualBrief needs a beat sheet; works once it exists', async () => {
  fresh(); setupCliJob();
  let r = await cli(['visualBrief', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 1);
  fs.mkdirSync(path.join(cliDir, 'script'), { recursive: true });
  fs.writeFileSync(path.join(cliDir, 'script/beat-sheet.json'), JSON.stringify(goodSheet));
  mock.enqueue({ json: { data: [] } }, { content: '### SC01 — Người ngập ngừng\n- **Hình chính:** nhân vật' });
  r = await cli(['visualBrief', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.match(mock.requests.at(-1).body.messages[1].content, /SC05/);
});

// ── 8. Audio-sync regression (read-only over real jobs) ───────────────────────
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { compareWithStoryboard } from './lib/beat-sheet.mjs';

const sha = (text) => crypto.createHash('sha256').update(text.trim(), 'utf8').digest('hex');
const realJobs = fs.readdirSync('jobs').filter((j) => !j.startsWith('_') && fs.existsSync(path.join('jobs', j, 'storyboard/video.json')));
const sheetFrom = (sb) => ({
  topic: sb.project?.title || 'x', format: sb.project?.format || 'youtube-long',
  scenes: sb.scenes.map((s) => ({ sceneId: s.id, ...(s.beat ? { beat: s.beat } : {}), narration: s.narration, visualIntent: 'x', sourceIds: s.sourceIds || [] })),
});

test('protected paths are identical to master (TTS, audio sync, engine, render, visual art, thumbnail, reference board)', (t) => {
  let out;
  try {
    out = execFileSync('git', ['diff', '--name-only', 'master', '--', 'engine', 'src', 'providers', 'config/tts.json', 'config/channel-profile.json', 'config/template-registry.json', 'templates/storyboard.schema.json',
      'scripts/generate-voiceover.mjs', 'scripts/render-video.mjs', 'scripts/sync-engine.mjs', 'scripts/validate-storyboard.mjs', 'scripts/validate-assets.mjs', 'scripts/lib/wav-duration.mjs',
      '.claude/skills/explainer-visual-art', '.claude/skills/explainer-thumbnail', 'assets/reference-board'], { encoding: 'utf8' });
  } catch { t.skip('git or master branch not available'); return; }
  assert.equal(out.trim(), '', `changed protected files:\n${out}`);
});

test(`beat sheet round-trip keeps every per-scene audio cache key (${realJobs.length} jobs)`, () => {
  let checkedSegments = 0;
  for (const job of realJobs) {
    const sb = JSON.parse(fs.readFileSync(path.join('jobs', job, 'storyboard/video.json'), 'utf8'));
    const sheet = sheetFrom(sb);
    assert.deepEqual(compareWithStoryboard(sheet, sb).errors, [], job);
    // Apply the beat sheet back onto a copy, as the orchestrator does, and compare TTS keys.
    const applied = structuredClone(sb);
    const byId = new Map(sheet.scenes.map((s) => [s.sceneId, s]));
    for (const s of applied.scenes) s.narration = byId.get(s.id).narration;
    const manifestPath = path.join('jobs', job, 'audio/scene-audio-manifest.json');
    if (!fs.existsSync(manifestPath)) continue;
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const keys = new Map((manifest.segments || []).map((seg) => [seg.sceneId, seg.scriptSha256]));
    for (const s of applied.scenes) {
      if (!keys.has(s.id)) continue;
      assert.equal(sha(s.narration), keys.get(s.id), `${job} ${s.id}: narration hash changed → TTS would regenerate / drift`);
      checkedSegments++;
    }
    // audioPath / audioDurationSec untouched by the semantic round-trip.
    assert.deepEqual(applied.scenes.map((s) => [s.audioPath, s.audioDurationSec]), sb.scenes.map((s) => [s.audioPath, s.audioDurationSec]));
  }
  assert.ok(checkedSegments > 0, 'at least one job with per-scene audio was checked');
});

test('compareWithStoryboard catches edited narration, NFC-only drift, reordered scenes and changed sources', () => {
  const sb = JSON.parse(fs.readFileSync(path.join('jobs', realJobs[0], 'storyboard/video.json'), 'utf8'));
  let sheet = sheetFrom(sb);
  sheet.scenes[0].narration += ' thêm chữ';
  assert.match(compareWithStoryboard(sheet, sb).errors.join('\n'), /not the beat sheet narration verbatim/);
  sheet = sheetFrom(sb);
  const nfd = structuredClone(sb); nfd.scenes[0].narration = nfd.scenes[0].narration.normalize('NFD');
  if (nfd.scenes[0].narration !== sb.scenes[0].narration) assert.match(compareWithStoryboard(sheet, nfd).errors.join('\n'), /Unicode normalization/);
  sheet = sheetFrom(sb); sheet.scenes.reverse();
  assert.match(compareWithStoryboard(sheet, sb).errors.join('\n'), /Scene IDs differ/);
  sheet = sheetFrom(sb); sheet.scenes[1].sourceIds = ['X'];
  assert.match(compareWithStoryboard(sheet, sb).errors.join('\n'), /sourceIds differ/);
});

test('validate-storyboard still passes on every real job (unchanged validator)', async () => {
  for (const job of realJobs) {
    const code = await new Promise((resolve) => execFile(process.execPath, ['scripts/validate-storyboard.mjs', path.join('jobs', job, 'storyboard/video.json')], (err) => resolve(err ? err.code : 0)));
    assert.equal(code, 0, `${job} storyboard no longer validates`);
  }
});

test('llm-task writes VAI narration in NFC', async () => {
  fresh(); setupCliJob();
  const sheet = structuredClone(goodSheet);
  sheet.scenes[0].narration = sheet.scenes[0].narration.normalize('NFD');
  mock.enqueue({ json: { data: [] } }, { content: JSON.stringify(sheet) });
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  const written = JSON.parse(fs.readFileSync(path.join(cliDir, 'script/beat-sheet.json'), 'utf8'));
  assert.equal(written.scenes[0].narration, goodSheet.scenes[0].narration.normalize('NFC'));
});

// ── 9. Strict length / beat checks for VAI output ─────────────────────────────
test('strict mode: short Reels narration and sourced story scene are errors; default mode only warns', () => {
  const short = structuredClone(goodSheet);
  for (const sc of short.scenes) sc.narration = sc.narration.split(/[.?]/)[0] + '.';
  short.scenes[1].sourceIds = ['SRC-A'];
  const lenient = validateBeatSheet(short, ctx);
  assert.deepEqual(lenient.errors, []);
  assert.ok(lenient.warnings.some((w) => w.startsWith('[length]')));
  assert.ok(lenient.warnings.some((w) => w.startsWith('[beat]')));
  const strict = validateBeatSheet(short, { ...ctx, strict: true });
  assert.ok(strict.errors.some((e) => /^\[length\].*Viết thêm khoảng \d+ âm tiết/.test(e)), strict.errors.join('\n'));
  assert.ok(strict.errors.some((e) => e.startsWith('[beat] SC02')));
  assert.deepEqual(validateBeatSheet(goodSheet, { ...ctx, strict: true }).errors, [], 'fixture passes strict mode');
});

test('CLI: too-short VAI narration triggers a correction round with the length error', async () => {
  fresh(); setupCliJob();
  const short = structuredClone(goodSheet);
  for (const sc of short.scenes) sc.narration = sc.narration.split(/[.?]/)[0] + '.';
  mock.enqueue({ json: { data: [] } }, { content: JSON.stringify(short) }, { content: JSON.stringify(goodSheet) });
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.result.corrections, 1);
  assert.match(mock.requests[2].body.messages.at(-1).content, /\[length\]/);
});

test('CLI: still short and unchanged → stop early, sheet kept with softIssues (exit 0), not thrown away', async () => {
  fresh(); setupCliJob();
  const short = structuredClone(goodSheet);
  for (const sc of short.scenes) sc.narration = sc.narration.split(/[.?]/)[0] + '.';
  mock.enqueue({ json: { data: [] } }, ...[1, 2, 3].map(() => ({ content: JSON.stringify(short) })));
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.result.corrections, 1, 'stops early when the reply does not change');
  assert.equal(mock.requests.length, 3, 'health + 2 generations, no third round');
  assert.ok(r.result.softIssues.every((e) => e.startsWith('[length]') || e.startsWith('[beat]')));
  assert.ok(fs.existsSync(path.join(cliDir, 'script/beat-sheet.json')));
});

test('CLI: hard errors after 2 corrections still fall back (exit 2)', async () => {
  fresh(); setupCliJob();
  const bad = structuredClone(goodSheet); bad.scenes[2].sourceIds = ['BIA-DAT'];
  mock.enqueue({ json: { data: [] } }, ...[1, 2, 3].map(() => ({ content: JSON.stringify(bad) })));
  const r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 2);
  assert.ok(!fs.existsSync(path.join(cliDir, 'script/beat-sheet.json')));
});

test('[fact]: numbers not in the cited ledger rows are errors for VAI, warnings otherwise; [tts] flags symbols', () => {
  const rows = new Map([['SRC-A', 'SRC-A | Người mặc áo đoán khoảng 50% người trong phòng nhớ | 2000'], ['SRC-B', 'SRC-B | Né tránh duy trì nỗi sợ']]);
  const c = { ...ctx, ledgerRows: rows };
  const sheet = structuredClone(goodSheet);
  sheet.scenes[2].narration += ' Họ đoán 50%, nhưng thực tế chỉ khoảng 25%, theo nghiên cứu năm 2000.';
  sheet.scenes[3].narration = sheet.scenes[3].narration.replace('Và', 'Watson & Friend nói rằng');
  const strict = validateBeatSheet(sheet, { ...c, strict: true });
  const fact = strict.errors.filter((e) => e.startsWith('[fact]'));
  assert.equal(fact.length, 1);
  assert.match(fact[0], /SC03: con số 25 không có/);
  assert.ok(strict.errors.some((e) => e.startsWith('[tts] SC04')));
  const lenient = validateBeatSheet(sheet, c);
  assert.ok(!lenient.errors.some((e) => /^\[(fact|tts)\]/.test(e)));
  assert.ok(lenient.warnings.some((w) => w.startsWith('[fact]')));
});

test('CLI: invented number is sent back; if VAI keeps it, the task falls back to Claude', async () => {
  fresh(); setupCliJob();
  fs.writeFileSync(path.join(cliDir, 'research/source-ledger.csv'), 'source_id,claim_or_question\nSRC-A,"Ánh đèn sân khấu: đoán 50%, thực tế ít hơn nhiều"\nSRC-B,"Né tránh duy trì nỗi sợ"\n');
  const bad = structuredClone(goodSheet);
  bad.scenes[2].narration += ' Thực tế chỉ khoảng 10%.';
  mock.enqueue({ json: { data: [] } }, { content: JSON.stringify(bad) }, { content: JSON.stringify(goodSheet) });
  let r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.match(mock.requests[2].body.messages.at(-1).content, /\[fact\] SC03: con số 10/);
  fresh(); fs.rmSync(path.join(cliDir, 'script'), { recursive: true, force: true });
  mock.enqueue({ json: { data: [] } }, { content: JSON.stringify(bad) }, { content: JSON.stringify(bad) });
  r = await cli(['scriptWriting', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 2, 'unsupported numbers are never kept');
});

test('truncated replies (finish_reason length) are flagged: text header warns, JSON gets a correction round', async () => {
  fresh(); setupCliJob();
  mock.enqueue({ json: { data: [] } }, { content: '### 2. Dữ kiện\n- Ánh đèn [SRC-A]\n- bị cắt giữa chừ', finishReason: 'length' });
  const r = await cli(['contentAnalysis', cliJob, '--routing', cliRouting]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.result.truncated, true);
  assert.match(fs.readFileSync(path.join(cliDir, 'research/vai-analysis.md'), 'utf8'), /TRUNCATED/);
  fresh();
  mock.enqueue({ content: JSON.stringify(goodSheet), finishReason: 'length' }, { content: JSON.stringify(goodSheet) });
  const s2 = await vai().generateStructuredOutput({ task: 'storyboard', prompt: 'x', validate });
  assert.equal(s2.corrections, 1);
  assert.match(mock.requests[1].body.messages.at(-1).content, /cut off/);
});
