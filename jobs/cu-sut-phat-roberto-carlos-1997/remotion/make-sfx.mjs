// Âm thanh hiệu ứng tự tổng hợp (không dùng mẫu của bên thứ ba). Chạy: node jobs/<slug>/remotion/make-sfx.mjs
import fs from 'node:fs';
const RATE = 48000, TAU = Math.PI * 2;
const out = 'public/jobs/cu-sut-phat-roberto-carlos-1997/audio/sfx';
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const lowpass = () => { let y = 0; return (x, hz) => (y += (1 - Math.exp((-TAU * hz) / RATE)) * (x - y)); };
const write = (name, sec, peak, fn) => {
  const n = Math.round(sec * RATE), x = new Float64Array(n);
  let top = 0;
  for (let i = 0; i < n; i++) { x[i] = fn(i / RATE) * Math.min(1, (sec - i / RATE) * 60); top = Math.max(top, Math.abs(x[i])); }
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round((x[i] / top) * peak * 32000), 44 + i * 2);
  fs.writeFileSync(`${out}/${name}.wav`, buf);
};
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const sin = (hz, t) => Math.sin(TAU * hz * t);
const l = Array.from({ length: 12 }, lowpass);
write('kick', 0.4, 0.8, (t) => Math.sin(TAU * (52 * t + 3.2 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 15) + 0.8 * l[0](noise(), 2600) * Math.exp(-t * 80));
write('post', 0.9, 0.5, (t) => [[410, 1], [1133, 0.5], [2190, 0.25]].reduce((a, [h, g]) => a + g * sin(h, t), 0) * Math.exp(-t * 9));
write('net', 0.6, 0.5, (t) => { const x = noise(); return (l[1](x, 5200) - l[2](x, 600)) * Math.min(1, t * 40) * Math.exp(-t * 8); });
write('tick', 0.22, 0.4, (t) => (sin(1760, t) + 0.5 * sin(2637, t)) * Math.exp(-t * 34) + 0.35 * noise() * Math.exp(-t * 400));
write('stamp', 0.45, 0.6, (t) => Math.sin(TAU * (62 * t + 2 * (1 - Math.exp(-t * 22)))) * Math.exp(-t * 13) + 0.9 * l[3](noise(), 1900) * Math.exp(-t * 42) + 0.12 * sin(880, t) * Math.exp(-t * 14));
write('hit', 1.8, 0.8, (t) => Math.sin(TAU * (38 * t + 2.4 * (1 - Math.exp(-t * 16)))) * Math.exp(-t * 2.8) + 0.7 * l[4](noise(), 900) * Math.exp(-t * 12) + 0.12 * (sin(73.4, t) + sin(110, t)) * Math.exp(-t * 2));
write('whoosh', 0.7, 0.45, (t) => { const k = Math.sin((Math.PI * t) / 0.7) ** 2, x = noise(), hz = 400 + 3800 * k; return (l[5](x, hz) - l[6](x, hz * 0.35)) * k; });
write('riser', 1.6, 0.5, (t) => { const k = (t / 1.6) ** 2, x = noise(); return ((l[7](x, 500 + 6500 * k) - l[8](x, 260 + 1500 * k)) * 1.4 + 0.3 * Math.sin(TAU * (90 * t + 95 * t * t))) * k; });
write('roar', 3.9, 0.6, (t) => { const x = noise(), env = Math.min(1, t * 5) * Math.exp(-Math.max(0, t - 0.8) * 0.95); return (l[9](x, 1500) - l[10](x, 260)) * env * (0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7.3)); });
console.log('Đã tạo hiệu ứng âm thanh');
