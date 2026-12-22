// Chỉnh nhịp từng câu và cân âm lượng giọng đọc; WAV gốc trong audio/scenes giữ nguyên.
// Chạy sau audio/make-voice.py: node jobs/<slug>/remotion/prepare-audio.mjs
import fs from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const SLUG = 'cu-sut-phat-roberto-carlos-1997';
const TEMPO = 1.03; // nhịp chung; nhịp riêng từng câu nằm trong storyboard
const TARGET_LUFS = -15;
const src = `jobs/${SLUG}/audio/scenes`, dst = `public/jobs/${SLUG}/audio/voice`;
const { scenes } = JSON.parse(fs.readFileSync(`jobs/${SLUG}/storyboard/video.json`, 'utf8'));
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
const list = `${dst}/list.txt`;
fs.writeFileSync(list, scenes.map((s) => `file '${process.cwd().replaceAll('\\', '/')}/${src}/${s.id}.wav'`).join('\n'));
const probe = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-f', 'concat', '-safe', '0', '-i', list, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
const lufs = Number([...probe.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]);
fs.unlinkSync(list);
const gain = TARGET_LUFS - lufs, durations = {};
const queue = [...scenes];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s; (s = queue.shift()); ) {
    const out = `${dst}/${s.id}.wav`;
    await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', `${src}/${s.id}.wav`, '-af', `atempo=${(TEMPO * s.tempo).toFixed(3)},volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:level=false`, '-ar', '48000', out]);
    durations[s.id] = Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out])).stdout.trim());
  }
}));
fs.writeFileSync(`jobs/${SLUG}/remotion/voice-timing.json`, JSON.stringify(Object.fromEntries(scenes.map((s) => [s.id, durations[s.id]])), null, 1) + '\n');
await import('../storyboard/build-storyboard.mjs'); // cập nhật mốc thời gian trong shot list
console.log(`Giọng gốc ${lufs} LUFS, gain ${gain.toFixed(1)} dB, tổng ${Object.values(durations).reduce((a, b) => a + b, 0).toFixed(1)} giây`);
