// Nhạc nền tự sáng tác và tự tổng hợp, khớp theo mốc thời gian của video (không dùng mẫu của bên thứ ba).
// Chạy sau prepare-audio.mjs: node jobs/<slug>/remotion/make-music.mjs
import fs from 'node:fs';
const SLUG = 'cu-sut-phat-roberto-carlos-1997', RATE = 32000, FPS = 30, TAU = Math.PI * 2;
const board = JSON.parse(fs.readFileSync(`jobs/${SLUG}/storyboard/video.json`, 'utf8'));
const voice = JSON.parse(fs.readFileSync(`jobs/${SLUG}/remotion/voice-timing.json`, 'utf8'));

// Cùng cách tính với timeline.tsx.
const shots = {};
const lines = [];
let cursor = 0;
for (const s of board.shots) {
  let f = Math.round(s.leadSec * FPS);
  const cues = board.scenes.filter((x) => x.shot === s.id).map((g) => {
    const len = Math.ceil(voice[g.id] * FPS), a = (cursor + f) / FPS;
    f += len + Math.round(g.gapSec * FPS);
    lines.push([a, a + voice[g.id]]);
    return [a, a + voice[g.id]];
  });
  shots[s.id] = { a: cursor / FPS, b: (cursor + f) / FPS, cues };
  cursor += f;
}
const total = cursor / FPS, N = Math.ceil(total * RATE);
const cue = (id, i, k = 0) => shots[id].cues[i][0] + (shots[id].cues[i][1] - shots[id].cues[i][0]) * k;

// Độ căng 0..1 của từng cảnh: điều khiển số lớp nhạc.
const LEVEL = { hook: 0.95, quote: 0.35, promise: 0.6, context: 0.4, distance: 0.5, setup: 0.75, gap: 0.6, contact: 0.5, airflow: 0.45, formula: 0.7, real: 0.65, force: 0.4, slingshot: 0.55, clocks: 0.55, twenty: 0.65, ballboy: 0.6, camera: 0.7, wind: 0.45, aim: 0.5, degree: 0.6, chain: 0.85, replay: 0.95, outro: 0.6 };
// Khoảng lặng trước câu chốt.
const HUSH = [[cue('quote', 3) - 0.75, cue('quote', 3, 1) + 0.2], [cue('aim', 3, 0.45), cue('aim', 3, 1) + 0.4], [cue('chain', 6, 0.08), cue('chain', 6, 0.75)], [cue('hook', 1) - 0.25, cue('hook', 1) + 0.15]];

const step = (t, a, len) => Math.min(1, Math.max(0, (t - a) / len));
const CTRL = 100; // số điểm điều khiển mỗi giây
const M = Math.ceil(total * CTRL) + 2;
const lev = new Float32Array(M), duck = new Float32Array(M), hush = new Float32Array(M);
const list = Object.entries(shots);
for (let i = 0, k = 0, l = 0, d = 1, h = 1, v = 0.5; i < M; i++) {
  const t = i / CTRL;
  while (k < list.length - 1 && t >= list[k][1].b) k++;
  while (l < lines.length - 1 && t > lines[l][1] + 0.12) l++;
  const talking = t > lines[l][0] - 0.12 && t < lines[l][1] + 0.12;
  const quiet = HUSH.some(([a, b]) => t > a && t < b);
  v += (LEVEL[list[k][0]] - v) * 0.012;
  d += ((talking ? 0.42 : 1) - d) * (talking ? 0.12 : 0.025);
  h += ((quiet ? 0.03 : 1) - h) * (quiet ? 0.16 : 0.05);
  lev[i] = v; duck[i] = d; hush[i] = h;
}

const BPM = 92, BEAT = 60 / BPM, BAR = BEAT * 4, mtof = (m) => 440 * 2 ** ((m - 69) / 12);
// Rê thứ: Dm, Bb, Gm, A; đoạn cao trào đổi màu bằng F và C.
const CHORDS = [[38, [62, 65, 69]], [34, [62, 65, 70]], [31, [62, 67, 70]], [33, [61, 64, 69]], [38, [62, 65, 69]], [41, [60, 65, 69]], [36, [60, 64, 67]], [33, [61, 64, 69]]];
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 11;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const add = (t0, len, pan, fn) => {
  const a = Math.max(0, Math.round(t0 * RATE)), b = Math.min(N, Math.round((t0 + len) * RATE)), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = a; i < b; i++) { const x = fn((i - a) / RATE); L[i] += x * gl; R[i] += x * gr; }
};
const levelAt = (t) => lev[Math.min(M - 1, Math.max(0, Math.round(t * CTRL)))];
const MOTIF = [0, 2, 1, 2, 0, 2, 1, 2];
for (let bar = 0; bar * BAR < total; bar++) {
  const t0 = bar * BAR, [root, tri] = CHORDS[(bar >> 1) % CHORDS.length], q = levelAt(t0 + BAR / 2);
  // Lớp nền: ba nốt, hai dao động lệch nhau nhẹ.
  if (bar % 2 === 0) for (const [j, m] of [root + 12, ...tri].entries()) {
    const hz = mtof(m), w1 = TAU * hz * 0.9985, w2 = TAU * hz * 1.0018, len = BAR * 2 + 0.9, g = j ? 0.03 : 0.05;
    add(t0, len, (j - 1.5) * 0.4, (t) => g * Math.min(1, t / 0.9) * Math.min(1, (len - t) / 0.9) * (Math.sin(w1 * t) + Math.sin(w2 * t) + 0.35 * Math.sin(2 * w1 * t) + 0.16 * Math.sin(3 * w2 * t)));
  }
  // Trầm đập nốt móc đơn.
  if (q > 0.42) for (let e = 0; e < 8; e++) {
    const w = TAU * mtof(root + (e === 6 && q > 0.6 ? 12 : 0)), g = (e % 4 === 0 ? 0.17 : 0.1) * step(q, 0.4, 0.25);
    add(t0 + e * BEAT / 2, 0.3, 0, (t) => g * Math.min(1, t * 120) * Math.exp(-t * 9) * (Math.sin(w * t) + 0.5 * Math.sin(2 * w * t) + 0.22 * Math.sin(3 * w * t)));
  }
  // Tiếng gảy lặp: tạo cảm giác điều tra.
  if (q > 0.3) for (let e = 0; e < 8; e++) {
    if (q < 0.5 && e % 2) continue;
    const w = TAU * mtof(tri[MOTIF[(e + bar) % 8]] + (e % 4 === 3 && q > 0.55 ? 12 : 0)), g = 0.05 + 0.03 * q, p = e % 2 ? 0.45 : -0.45;
    for (const [dt, dg] of [[0, 1], [BEAT * 0.75, 0.35], [BEAT * 1.5, 0.14]]) add(t0 + e * BEAT / 2 + dt, 0.8, dt ? -p : p, (t) => g * dg * Math.min(1, t * 300) * Math.exp(-t * 6.5) * (Math.sin(w * t) + 0.4 * Math.sin(2 * w * t) * Math.exp(-t * 8) + 0.2 * Math.sin(4 * w * t) * Math.exp(-t * 16)));
  }
  // Trống khi căng.
  if (q > 0.57) for (let b = 0; b < 4; b++) {
    const g = 0.26 * step(q, 0.55, 0.3);
    if (b % 2 === 0 || q > 0.8) add(t0 + b * BEAT, 0.35, 0, (t) => g * Math.sin(TAU * (46 * t + 2.6 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 11));
    let y = 0;
    for (const e of [0.5, ...(q > 0.7 ? [0.25, 0.75] : [])]) add(t0 + (b + e) * BEAT, 0.07, e === 0.5 ? 0.25 : -0.25, (t) => { const x = noise(), z = x - y; y = x; return 0.03 * g * 4 * z * Math.exp(-t * 70); });
  }
}
// Hợp âm mở sáng khi bóng vào lưới và ở cuối.
for (const [t0, g] of [[cue('hook', 5, 0.5), 0.07], [cue('replay', 1) - 1.1, 0.08], [shots.outro.cues.at(-1)[1] - 0.2, 0.05]]) for (const [j, m] of [38, 50, 57, 62, 66, 69, 74].entries()) {
  const w = TAU * mtof(m);
  add(t0, 5, (j - 3) * 0.2, (t) => g * Math.min(1, t * 25) * Math.exp(-t * 0.85) * (Math.sin(w * t) + Math.sin(w * 1.003 * t) + 0.3 * Math.sin(2 * w * t)));
}
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
const GAIN = 0.95;
for (let i = 0; i < N; i++) {
  const t = i / RATE, u = t * CTRL, j = Math.floor(u), k = u - j;
  const at = (x) => x[j] + (x[j + 1] - x[j]) * k;
  const g = GAIN * at(duck) * at(hush) * Math.min(1, t / 0.4) * Math.min(1, (total - t) / 2.5) * (0.75 + 0.35 * at(lev));
  buf.writeInt16LE(Math.round(Math.tanh(L[i] * g) * 32000), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[i] * g) * 32000), 46 + i * 4);
}
const out = `public/jobs/${SLUG}/audio/music.wav`;
fs.writeFileSync(out, buf);
console.log(`Nhạc nền ${total.toFixed(1)} giây (${cursor} khung hình)`);
