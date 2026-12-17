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

test('structured output: fails with invalid_output after 2 corrections (3 requests)', async () => {
  fresh();
  mock.enqueue({ content: 'xin lỗi' }, { content: '{"topic":1}' }, { content: '[]' }, { content: JSON.stringify(goodSheet) });
  await assert.rejects(
    vai().generateStructuredOutput({ task: 'storyboard', prompt: 'beat sheet', validate }),
    (e) => e.code === 'invalid_output' && Array.isArray(e.details),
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
