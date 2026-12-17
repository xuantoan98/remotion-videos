// Local mock of an OpenAI-chat-style endpoint for testing the VAI adapter without the real API.
// Responses are served from a queue; each item: { status?, json?, text?, content?, delayMs?, headers? }.
//   content: shorthand for a 200 chat completion whose message content is this string.
//   delayMs: wait before answering (use > adapter timeout to simulate a timeout).
// When the queue is empty the server answers 200 with content "ok".
import http from 'node:http';

export async function startMockVai() {
  const queue = [];
  const requests = [];
  const sockets = new Set();
  const server = http.createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { body = raw; }
    requests.push({ method: req.method, url: req.url, headers: req.headers, body });

    const item = queue.shift() ?? { content: 'ok' };
    if (item.delayMs) await new Promise((r) => setTimeout(r, item.delayMs));
    if (res.destroyed) return;
    const status = item.status ?? 200;
    const headers = { 'Content-Type': 'application/json', ...(item.headers || {}) };
    let payload;
    if (item.text !== undefined) payload = item.text;
    else if (item.json !== undefined) payload = JSON.stringify(item.json);
    else if (item.content !== undefined) {
      payload = JSON.stringify({
        id: `mock-${requests.length}`,
        choices: [{ index: 0, message: { role: 'assistant', content: item.content }, finish_reason: item.finishReason ?? 'stop' }],
        usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
      });
    } else payload = JSON.stringify({ error: { message: `mock status ${status}` } });
    res.writeHead(status, headers);
    res.end(payload);
  });
  server.on('connection', (s) => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    requests,
    enqueue: (...items) => queue.push(...items),
    reset: () => { queue.length = 0; requests.length = 0; },
    close: () => new Promise((r) => { for (const s of sockets) s.destroy(); server.close(() => r()); }),
  };
}
