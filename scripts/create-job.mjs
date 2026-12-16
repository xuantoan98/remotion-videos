#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const styleIndex = rawArgs.indexOf('--style');
const style = styleIndex >= 0 ? (rawArgs[styleIndex + 1] || 'premium-editorial-cutout-handdrawn') : 'premium-editorial-cutout-handdrawn';
const topicParts = rawArgs.filter((arg, index) => arg !== '--style' && (styleIndex < 0 || index !== styleIndex + 1) && !arg.startsWith('--'));
const topic = topicParts.join(' ').trim();
if (!topic) {
  console.error('Usage: node scripts/create-job.mjs "Topic name" [--style "style-name"]');
  process.exit(1);
}
const slug = topic.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `video-${Date.now()}`;
const root = process.cwd();
const template = path.join(root, 'jobs', '_template');
let destination = path.join(root, 'jobs', slug);
let suffix = 2;
while (fs.existsSync(destination)) destination = path.join(root, 'jobs', `${slug}-${suffix++}`);
fs.cpSync(template, destination, { recursive: true });

const jobSlug = path.basename(destination);
const brief = `# Video Brief\n\n- **Job slug:** ${jobSlug}\n- **Topic:** ${topic}\n- **Central question:** [Claude: define]\n- **Audience:** Người Việt phổ thông\n- **Desired takeaway:** [Claude: define]\n- **Narrative angle:** [Claude: define]\n- **Target duration:** Theo config/channel-profile.json\n- **Research as-of date:** ${new Date().toISOString().slice(0, 10)}\n- **Visual style:** ${style}\n- **Assumptions:** Tiếng Việt, 16:9, fixed Core Engine; không tạo layout/animation riêng.\n`;
fs.writeFileSync(path.join(destination, '01-brief.md'), brief, 'utf8');

const storyboard = {
  project: { title: topic, language: 'vi-VN', width: 1920, height: 1080, fps: 30, brandLabel: 'GIẢI THÍCH' },
  scenes: [{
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
console.log('Next: invoke /explainer-video with the topic and style.');
