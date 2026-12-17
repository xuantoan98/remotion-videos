// Viettel VAI-1.3 provider adapter.
//
// VERIFIED 2026-12-17: VAI-1.3 Model Hub is OpenAI-compatible (POST {base}/chat/completions, Bearer auth,
// model 'VAI-1.3'). The wire format stays isolated in REQUEST_FORMATS (providers.vai.requestFormat)
// so other formats can be added without touching retry, timeout, JSON or logging logic.
//
// Interface (shared by any future provider):
//   healthCheck()                                   -> { ok, reason?, latencyMs }
//   generateText({ task, system, prompt, ... })      -> { text, usage, latencyMs, attempts }
//   generateStructuredOutput({ ..., validate })      -> { data, text, usage, latencyMs, attempts, corrections }
import fs from 'node:fs';
import path from 'node:path';

export class LlmError extends Error {
  /**
   * @param {string} message
   * @param {{ code: string, status?: number, transient?: boolean, details?: unknown }} info
   * code: config | auth | permission | bad_request | timeout | rate_limit | server | network | invalid_response | invalid_output
   */
  constructor(message, { code, status, transient = false, details } = {}) {
    super(message);
    this.name = 'LlmError';
    this.code = code;
    this.status = status;
    this.transient = transient;
    this.details = details;
  }
}

// ── Wire formats ──────────────────────────────────────────────────────────────
export const REQUEST_FORMATS = {
  // OpenAI-style chat completions — verified against VAI Model Hub on 2026-12-17.
  'openai-chat': {
    buildRequest({ model, messages, temperature, maxOutputTokens, json }) {
      const body = { model, messages, temperature, max_tokens: maxOutputTokens };
      if (json) body.response_format = { type: 'json_object' };
      return body;
    },
    parseResponse(body) {
      const text = body?.choices?.[0]?.message?.content;
      if (typeof text !== 'string') throw new LlmError('Response has no choices[0].message.content', { code: 'invalid_response', details: body });
      const u = body.usage || {};
      return {
        text,
        // 'length' = the reply hit max_tokens and is cut off (VAI-1.3 spends output tokens on reasoning).
        truncated: body.choices[0].finish_reason === 'length',
        usage: {
          promptTokens: u.prompt_tokens ?? null,
          completionTokens: u.completion_tokens ?? null,
          totalTokens: u.total_tokens ?? null,
        },
      };
    },
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function classifyStatus(status) {
  if (status === 401) return { code: 'auth', transient: false };
  if (status === 403) return { code: 'permission', transient: false };
  if (status === 408) return { code: 'timeout', transient: true };
  if (status === 429) return { code: 'rate_limit', transient: true };
  if (status >= 500) return { code: 'server', transient: true };
  return { code: 'bad_request', transient: false };
}

/** Pull a JSON value out of model text: raw JSON, ```json fences, or the first {...} / [...] block. */
export function extractJson(text) {
  if (typeof text !== 'string') throw new Error('output is not text');
  const tries = [];
  const trimmed = text.trim();
  tries.push(trimmed);
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) tries.push(fence[1].trim());
  const start = trimmed.search(/[{[]/);
  const end = Math.max(trimmed.lastIndexOf('}'), trimmed.lastIndexOf(']'));
  if (start >= 0 && end > start) tries.push(trimmed.slice(start, end + 1));
  let lastErr;
  for (const t of tries) {
    try { return JSON.parse(t); } catch (err) { lastErr = err; }
  }
  throw new Error(`not valid JSON (${lastErr?.message ?? 'empty'})`);
}

function appendLog(logFile, entry) {
  if (!logFile) return;
  try {
    fs.mkdirSync(path.dirname(logFile), { recursive: true });
    fs.appendFileSync(logFile, `${JSON.stringify(entry)}\n`);
  } catch { /* logging must never break generation */ }
}

// ── Provider ──────────────────────────────────────────────────────────────────
/**
 * @param {object} opts
 * @param {object} opts.config     providers.vai from config/llm-routing.json
 * @param {object} [opts.env]      defaults to process.env
 * @param {string} [opts.logFile]  JSONL usage log, e.g. jobs/<slug>/logs/llm-usage.jsonl
 * @param {Function} [opts.fetchImpl]
 * @param {number} [opts.backoffMs] base retry delay (doubles each retry)
 */
export function createVaiProvider({ config = {}, env = process.env, logFile, fetchImpl = globalThis.fetch, backoffMs = 800 } = {}) {
  const baseUrl = (env[config.baseUrlEnv || 'VAI_BASE_URL'] || '').replace(/\/+$/, '');
  const apiKey = env[config.apiKeyEnv || 'VAI_API_KEY'] || '';
  const model = env[config.modelEnv || 'VAI_MODEL'] || '';
  const format = REQUEST_FORMATS[config.requestFormat || 'openai-chat'];
  const timeoutMs = config.timeoutMs ?? 60000;
  const maxRetries = Math.min(config.maxRetries ?? 2, 2);
  const maxJsonCorrections = Math.min(config.maxJsonCorrections ?? 2, 2);

  function configProblem() {
    if (!format) return `unknown requestFormat '${config.requestFormat}'`;
    const missing = [
      !baseUrl && (config.baseUrlEnv || 'VAI_BASE_URL'),
      !apiKey && (config.apiKeyEnv || 'VAI_API_KEY'),
      !model && (config.modelEnv || 'VAI_MODEL'),
    ].filter(Boolean);
    return missing.length ? `missing environment variable(s): ${missing.join(', ')}` : null;
  }

  function headers() {
    const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const header = config.authHeader || 'Authorization';
    h[header] = config.authScheme ? `${config.authScheme} ${apiKey}` : apiKey;
    return h;
  }

  /** One HTTP call with timeout; throws LlmError. */
  async function callOnce(method, urlPath, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetchImpl(`${baseUrl}${urlPath}`, {
        method,
        headers: headers(),
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') throw new LlmError(`Timed out after ${timeoutMs} ms`, { code: 'timeout', transient: true });
      throw new LlmError(`Network error: ${err?.message ?? err}`, { code: 'network', transient: true });
    } finally {
      clearTimeout(timer);
    }
    const raw = await res.text().catch(() => '');
    if (!res.ok) {
      const { code, transient } = classifyStatus(res.status);
      const retryAfter = Number(res.headers?.get?.('retry-after'));
      throw new LlmError(`HTTP ${res.status}: ${raw.slice(0, 300)}`, { code, status: res.status, transient, details: { retryAfterSec: Number.isFinite(retryAfter) ? retryAfter : undefined } });
    }
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      throw new LlmError('Response body is not JSON', { code: 'invalid_response', status: res.status, details: raw.slice(0, 300) });
    }
  }

  /** Retry transient failures up to maxRetries; never retry auth/permission/bad_request. */
  async function withRetry(fn) {
    let attempt = 0;
    for (;;) {
      attempt++;
      try {
        return { value: await fn(), attempts: attempt };
      } catch (err) {
        const e = err instanceof LlmError ? err : new LlmError(String(err?.message ?? err), { code: 'network', transient: true });
        e.attempts = attempt;
        if (!e.transient || attempt > maxRetries) throw e;
        const hinted = e.details?.retryAfterSec ? e.details.retryAfterSec * 1000 : 0;
        await sleep(Math.min(Math.max(hinted, backoffMs * 2 ** (attempt - 1)), 10000));
      }
    }
  }

  async function chat({ task = 'unspecified', messages, temperature, maxOutputTokens, json = false }) {
    const problem = configProblem();
    if (problem) throw new LlmError(`VAI not configured: ${problem}`, { code: 'config' });
    const started = Date.now();
    const body = format.buildRequest({
      model,
      messages,
      temperature: temperature ?? config.temperature ?? 0.6,
      maxOutputTokens: maxOutputTokens ?? config.maxOutputTokens ?? 4096,
      json,
    });
    const promptChars = messages.reduce((n, m) => n + String(m.content ?? '').length, 0);
    try {
      const { value, attempts } = await withRetry(async () => format.parseResponse(await callOnce('POST', config.chatPath || '/chat/completions', body)));
      const latencyMs = Date.now() - started;
      appendLog(logFile, { ts: new Date().toISOString(), provider: 'vai', model, task, status: value.truncated ? 'truncated' : 'ok', attempts, latencyMs, promptChars, ...value.usage });
      return { ...value, latencyMs, attempts };
    } catch (err) {
      appendLog(logFile, { ts: new Date().toISOString(), provider: 'vai', model, task, status: 'error', code: err.code, httpStatus: err.status, attempts: err.attempts ?? 1, latencyMs: Date.now() - started, promptChars });
      throw err;
    }
  }

  async function healthCheck() {
    const started = Date.now();
    const problem = configProblem();
    if (problem) return { ok: false, code: 'config', reason: problem, latencyMs: 0 };
    try {
      await callOnce('GET', config.healthPath || '/models');
      return { ok: true, latencyMs: Date.now() - started };
    } catch (err) {
      return { ok: false, code: err.code, reason: err.message, latencyMs: Date.now() - started };
    }
  }

  async function generateText({ task, system, prompt, temperature, maxOutputTokens }) {
    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content: prompt });
    return chat({ task, messages, temperature, maxOutputTokens });
  }

  /**
   * Ask for JSON, parse it, run `validate(data) -> { errors: string[] }`, and send the errors back
   * for at most maxJsonCorrections correction rounds.
   */
  async function generateStructuredOutput({ task, system, prompt, validate, temperature, maxOutputTokens }) {
    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content: prompt });
    let attempts = 0;
    let latencyMs = 0;
    const usage = { promptTokens: 0, completionTokens: 0 };
    let lastProblems = [];
    let lastData;
    let prevKey = null;
    for (let round = 0; round <= maxJsonCorrections; round++) {
      const res = await chat({ task, messages, temperature, maxOutputTokens, json: true });
      attempts += res.attempts;
      latencyMs += res.latencyMs;
      usage.promptTokens += res.usage.promptTokens ?? 0;
      usage.completionTokens += res.usage.completionTokens ?? 0;
      let data;
      try {
        data = extractJson(res.text);
        lastData = data;
        lastProblems = validate ? (validate(data)?.errors ?? []) : [];
        if (res.truncated) lastProblems.unshift('Output was cut off (max tokens). Return a shorter, complete JSON object.');
      } catch (err) {
        lastProblems = [`Output is ${err.message}. Return only one JSON object, no prose and no code fences.`];
      }
      if (lastProblems.length === 0) return { data, text: res.text, usage, latencyMs, attempts, corrections: round };
      // No progress: the model repeated the same problems, so another round would only spend tokens.
      const key = JSON.stringify(lastProblems);
      if (round > 0 && key === prevKey) {
        appendLog(logFile, { ts: new Date().toISOString(), provider: 'vai', model, task, status: 'invalid_output', round, problems: lastProblems.slice(0, 20), stopped: 'no progress' });
        throw new LlmError(`Structured output unchanged after correction round ${round}; stopped early`, { code: 'invalid_output', details: { problems: lastProblems, lastData, attempts, usage, latencyMs, corrections: round } });
      }
      prevKey = key;
      appendLog(logFile, { ts: new Date().toISOString(), provider: 'vai', model, task, status: 'invalid_output', round, problems: lastProblems.slice(0, 20) });
      messages.push({ role: 'assistant', content: res.text });
      messages.push({
        role: 'user',
        content: `Kết quả chưa hợp lệ. Sửa đúng các lỗi sau và trả lại TOÀN BỘ JSON (chỉ JSON):\n- ${lastProblems.slice(0, 20).join('\n- ')}`,
      });
    }
    // details.lastData: the last parseable reply, so callers can keep it when only soft issues remain.
    throw new LlmError(`Structured output still invalid after ${maxJsonCorrections} correction(s)`, { code: 'invalid_output', details: { problems: lastProblems, lastData, attempts, usage, latencyMs, corrections: maxJsonCorrections } });
  }

  return { name: 'vai', model, healthCheck, generateText, generateStructuredOutput };
}
