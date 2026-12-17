// Task routing for LLM content generation (config/llm-routing.json).
//
// 'claude' means the Claude Code agent does the task itself — there is no Claude API adapter,
// because Claude is already the orchestrator. Fallback to Claude therefore means: return
// { provider: 'claude' } and let the agent continue the existing workflow.
import fs from 'node:fs';
import path from 'node:path';
import { createVaiProvider } from './vai-provider.mjs';

export const KNOWN_TASKS = ['contentAnalysis', 'scriptWriting', 'storyboard', 'visualBrief', 'codeAndRender', 'qualityReview'];

export function loadRouting(root = process.cwd(), file = 'config/llm-routing.json') {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8'));
  } catch {
    return { enabled: false, tasks: {}, providers: {} };
  }
}

/** Load .env into process.env once, without overriding variables already set. */
export function loadDotEnv(root = process.cwd()) {
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

/** Which provider a task is configured for, before any health check. */
export function configuredProvider(routing, task) {
  if (!KNOWN_TASKS.includes(task)) throw new Error(`Unknown task '${task}' (known: ${KNOWN_TASKS.join(', ')})`);
  if ((routing.claudeOnly || []).includes(task)) return 'claude';
  if (!routing.enabled) return 'claude';
  return routing.tasks?.[task] === 'vai' ? 'vai' : 'claude';
}

/**
 * Resolve the provider for a task, health-checking VAI when it is selected.
 * @returns {Promise<{ provider: 'vai'|'claude', reason: string, client?: object, health?: object }>}
 */
export async function resolveTask(task, { routing = loadRouting(), env = process.env, logFile, fetchImpl, backoffMs } = {}) {
  const want = configuredProvider(routing, task);
  if (want === 'claude') {
    const reason = (routing.claudeOnly || []).includes(task) ? 'task is Claude-only'
      : !routing.enabled ? 'llm-routing disabled'
      : 'task routed to claude';
    return { provider: 'claude', reason };
  }
  const client = createVaiProvider({ config: routing.providers?.vai || {}, env, logFile, fetchImpl, backoffMs });
  const health = await client.healthCheck();
  if (!health.ok) return { provider: 'claude', reason: `fallback: VAI unavailable (${health.code}: ${health.reason})`, health };
  return { provider: 'vai', reason: 'routed to vai, health ok', client, health };
}
