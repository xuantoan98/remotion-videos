#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const styleIndex = rawArgs.indexOf('--style');
const style = styleIndex >= 0 ? (rawArgs[styleIndex + 1] || 'premium-editorial-cutout-handdrawn') : 'premium-editorial-cutout-handdrawn';
const formatIndex = rawArgs.indexOf('--format');
const profile = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'config', 'channel-profile.json'), 'utf8'));
const format = formatIndex >= 0 ? rawArgs[formatIndex + 1] : (profile.default_format || 'youtube-long');
const formatSpec = profile.formats?.[format];
const valueIndexes = new Set([styleIndex, formatIndex].filter((i) => i >= 0).map((i) => i + 1));
const topicParts = rawArgs.filter((arg, index) => !valueIndexes.has(index) && !arg.startsWith('--'));
const topic = topicParts.join(' ').trim();
if (!topic || !formatSpec) {
  if (topic) console.error(`Unknown format '${format}'. Registered: ${Object.keys(profile.formats || {}).join(', ')}`);
  console.error('Usage: node scripts/create-job.mjs "Topic name" [--style "style-name"] [--format youtube-long|facebook-reels]');
  process.exit(1);
}
const isReels = format === 'facebook-reels';
const slug = topic.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `video-${Date.now()}`;
const root = process.cwd();
const template = path.join(root, 'jobs', '_template');
let destination = path.join(root, 'jobs', slug);
let suffix = 2;
while (fs.existsSync(destination)) destination = path.join(root, 'jobs', `${slug}-${suffix++}`);
fs.cpSync(template, destination, { recursive: true });

const jobSlug = path.basename(destination);
const reelsBriefSection = `\n## Facebook Reels (theo docs/facebook-reels-content-rule.md)\n\n- **Series / nhóm nội dung:** [tam-ly-hanh-vi | cong-viec-tien-bac-thoi-quen | hien-tuong-xa-hoi]\n- **Hook (0–2 giây):** [câu hỏi hoặc tình huống gây tò mò]\n- **Nội dung cốt lõi:** [Claude: define]\n- **Thông điệp (takeaway):** [Claude: define]\n- **Không trùng với:** [kết quả node scripts/list-topics.mjs --format facebook-reels]\n`;
const brief = `# Video Brief\n\n- **Job slug:** ${jobSlug}\n- **Topic:** ${topic}\n- **Central question:** [Claude: define]\n- **Audience:** Người Việt phổ thông\n- **Desired takeaway:** [Claude: define]\n- **Narrative angle:** [Claude: define]\n- **Target duration:** Theo config/channel-profile.json\n- **Research as-of date:** ${new Date().toISOString().slice(0, 10)}\n- **Visual style:** ${style}\n- **Format:** ${format} (${formatSpec.width}x${formatSpec.height}, ${formatSpec.aspect_ratio}, ${formatSpec.duration_seconds.min}–${formatSpec.duration_seconds.max} giây${formatSpec.captions ? ', có phụ đề' : ''})\n- **Assumptions:** Tiếng Việt, ${formatSpec.aspect_ratio}, fixed Core Engine; không tạo layout/animation riêng.\n${isReels ? reelsBriefSection : ''}`;
fs.writeFileSync(path.join(destination, '01-brief.md'), brief, 'utf8');

const reelsScene = {
  id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'whiteboard-draw', durationSec: 2.5,
  narration: '[câu hỏi hook, tối đa ~10 âm tiết]', sourceIds: [], cameraPreset: 'static',
  layers: [
    { id: 'hook-question', kind: 'text', x: 90, y: 420, width: 900, height: 300, startSec: 0, durationSec: 1.2, zIndex: 2, text: topic.slice(0, 120), styleToken: 'handwritten', textColor: 'ink', align: 'center', action: 'handwrite' },
    { id: 'hook-underline', kind: 'path', x: 190, y: 760, width: 700, height: 80, startSec: 1.2, durationSec: 0.8, zIndex: 3, points: [{ x: 8, y: 45 }, { x: 240, y: 30 }, { x: 470, y: 48 }, { x: 690, y: 34 }], strokeColor: 'red', strokeWidth: 10, action: 'draw-on' }
  ]
};
const storyboard = {
  project: {
    title: topic, language: 'vi-VN', width: formatSpec.width, height: formatSpec.height, fps: 30, brandLabel: 'GIẢI THÍCH',
    ...(format !== 'youtube-long' ? { format } : {}),
    ...(formatSpec.captions ? { captions: true } : {}),
  },
  scenes: isReels ? [reelsScene] : [{
    id: 'SC01',
    template: 'hook',
    visualRecipe: 'collage-build',
    durationSec: 8,
    narration: '[voiceover for this scene]',
    sourceIds: [],
    chapter: 'MỞ ĐẦU',
    cameraPreset: 'static',
    layers: [
      {
        id: 'opening-question', kind: 'text', x: 140, y: 180, width: 1250, height: 190,
        startSec: 0.2, durationSec: 1.8, zIndex: 2, text: topic,
        styleToken: 'handwritten', textColor: 'ink', action: 'handwrite'
      },
      {
        id: 'opening-underline', kind: 'path', x: 145, y: 405, width: 950, height: 90,
        startSec: 2.4, durationSec: 1, zIndex: 3,
        points: [{ x: 8, y: 45 }, { x: 250, y: 33 }, { x: 520, y: 50 }, { x: 920, y: 36 }],
        strokeColor: 'red', strokeWidth: 10, action: 'draw-on'
      },
      {
        id: 'opening-support-note', kind: 'text', x: 155, y: 620, width: 900, height: 90,
        startSec: 5.3, durationSec: 1.1, zIndex: 4, text: 'Một câu chuyện bằng hình ảnh',
        styleToken: 'handwritten', textColor: 'secondary', action: 'handwrite'
      }
    ]
  }]
};
fs.writeFileSync(path.join(destination, 'storyboard', 'video.json'), JSON.stringify(storyboard, null, 2) + '\n', 'utf8');
console.log(`Created job: ${path.relative(root, destination)}`);
console.log(`Style: ${style}`);
console.log(`Format: ${format} (${formatSpec.width}x${formatSpec.height})`);
console.log('Next: invoke /explainer-video with the topic and style.');
