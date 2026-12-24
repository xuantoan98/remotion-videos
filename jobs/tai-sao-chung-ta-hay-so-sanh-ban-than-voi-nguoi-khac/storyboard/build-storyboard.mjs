#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept word for word (the closing scene adds a comment invitation), a 0–2 s
// hook is added in front, layouts are re-laid for the vertical safe zone and boxes/stick figures become
// Open Peeps + roughened job SVGs. Every layer starts on a narration phrase (cue).
// Run again after generate-voiceover: scene length then follows the measured audio.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'tai-sao-chung-ta-hay-so-sanh-ban-than-voi-nguoi-khac';
const dir = path.dirname(new URL(import.meta.url).pathname);
const src = JSON.parse(fs.readFileSync(path.join(dir, 'source-storyboard.json'), 'utf8'));
const outFile = path.join(dir, 'video.json');
const previous = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { scenes: [] };
const prevById = Object.fromEntries((previous.scenes || []).map((s) => [s.id, s]));
const narr = Object.fromEntries(src.scenes.map((s) => [s.id, s.narration]));
const a = (file) => `jobs/${slug}/assets/${file}`;
const SYL_PER_SEC = 4.4;

let z = 0;
const T = (id, text, x, y, width, height, at, durationSec, styleToken, textColor = 'ink', action, extra = {}) => ({
  id, kind: 'text', x, y, width, height, at, durationSec, zIndex: 10 + (z++ % 20), text, styleToken, textColor, align: 'center',
  action: action || (styleToken === 'handwritten' ? 'handwrite' : 'pop-in'), ...extra,
});
const I = (id, file, alt, x, y, width, height, at, durationSec = 0.45, action = 'pop-in', extra = {}) => ({
  id, kind: 'image', x, y, width, height, at, durationSec, zIndex: 3, src: a(file), alt, fit: 'contain', action, ...extra,
});
const P = (id, points, x, y, width, height, at, durationSec, strokeColor = 'red', strokeWidth = 9, extra = {}) => ({
  id, kind: 'path', x, y, width, height, at, durationSec, zIndex: 2, points: points.map(([px, py]) => ({ x: px, y: py })), strokeColor, strokeWidth, action: 'draw-on', ...extra,
});
const TITLE = (id, text, at = 0, durationSec = 0.8, color = 'ink', lines = 1) =>
  T(id, text, 100, 240, 860, lines === 1 ? 110 : 220, at, durationSec, 'handwritten', color);

const BRAND = 'HIỂU MÌNH MỖI NGÀY';
const wavy = [[10, 20], [150, 32], [300, 14], [450, 30], [600, 14], [750, 30], [870, 18]];

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'character-action',
    narration: 'Mọi người đang tiến lên, còn mình?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-q', 'Mọi người tiến lên,\ncòn mình?', 100, 270, 860, 240, 0, 1.2, 'handwritten'),
      P('hook-up', [[10, 420], [170, 330], [260, 200], [420, 20]], 470, 560, 440, 440, 0.3, 0.7, 'blue', 10, { arrowHead: true }),
      I('hook-peer', 'peer-a.svg', 'người khác đang tiến lên', 650, 640, 300, 300, 0.5, 0.4, 'slide-in', { entryFrom: 'bottom' }),
      I('hook-an', 'an-concerned.svg', 'An đứng nhìn theo', 110, 800, 480, 480, 0.1, 0.4),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'collage-build',
    narration: narr.SC01, sourceIds: [], chapter: 'MỞ MẠNG XÃ HỘI', cameraPreset: 'static',
    layers: [
      TITLE('scroll', 'Vừa mở mạng xã hội…', 0, 0.8, 'navy'),
      I('phone', 'phone-blank-rough.svg', 'điện thoại', 100, 380, 290, 551, 'mở mạng'),
      I('house', 'house-rough.svg', 'ngôi nhà mới', 430, 380, 260, 260, 'mua nhà'),
      I('medal', 'medal-rough.svg', 'huy hiệu thăng chức', 710, 380, 260, 260, 'thăng chức'),
      I('suitcase', 'suitcase-rough.svg', 'va li du lịch', 570, 660, 260, 260, 'đi du lịch'),
      T('and-me', 'Còn mình?', 100, 950, 860, 100, 'Còn mình', 0.5, 'handwritten', 'red'),
      I('an-tired', 'an-tired.svg', 'An mệt mỏi', 130, 1050, 290, 290, 'Vẫn đang', 0.4),
      I('desk', 'messy-desk-rough.svg', 'bàn làm việc bừa bộn', 490, 1065, 380, 275, 'những việc', 0.4, 'slide-in', { entryFrom: 'right' }),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action',
    narration: narr.SC02, sourceIds: [], chapter: 'CÂU CHUYỆN CỦA AN', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('an-name', 'Câu chuyện của An', 0, 0.8),
      I('an', 'an-concerned.svg', 'An', 290, 370, 480, 480, 0.2),
      T('envy', 'Ghen tị?', 330, 880, 400, 90, 'ghen tị', 0.4, 'subhead', 'secondary'),
      P('envy-strike', [[10, 35], [130, 25], [300, 38]], 375, 885, 310, 70, 'thành công', 0.4, 'red', 10, { zIndex: 40 }),
      T('where', 'Mình đang ở đâu?', 100, 1000, 860, 110, 'mình đang ở', 0.8, 'handwritten', 'red'),
      T('slower', 'Sao mình chậm hơn?', 100, 1140, 860, 110, 'vì sao', 0.9, 'handwritten', 'navy'),
    ],
  },
  {
    id: 'SC04', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build',
    narration: narr.SC03, sourceIds: ['apa-social-comparison-theory', 'festinger-1954-social-comparison'], chapter: 'SO SÁNH XÃ HỘI', cameraPreset: 'static',
    layers: [
      I('an-self', 'an-calm.svg', 'An — bản thân', 90, 400, 360, 360, 0.1),
      TITLE('term', 'So sánh xã hội', 'so sánh xã hội', 0.8, 'red'),
      I('other', 'peer-b.svg', 'người khác', 610, 400, 360, 360, 'nhìn vào'),
      P('look', [[10, 40], [70, 28], [150, 40]], 450, 520, 165, 80, 'người khác', 0.4, 'blue', 10, { arrowHead: true }),
      P('back', [[520, 10], [400, 80], [260, 100], [120, 80], [10, 15]], 270, 775, 530, 115, 'đánh giá', 0.6, 'red', 10, { arrowHead: true }),
      T('judge', 'Khả năng · Vị trí · Cuộc sống', 100, 910, 860, 70, 'khả năng', 0.5, 'body', 'navy'),
      I('ruler', 'ruler-rough.svg', 'cây thước đo', 210, 1030, 640, 140, 'nhất là khi', 0.45, 'slide-in', { entryFrom: 'left' }),
      T('no-ruler', 'Thiếu thước đo rõ ràng?', 100, 1200, 860, 90, 'thước đo', 0.4, 'subhead', 'ink'),
    ],
  },
  {
    id: 'SC05', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build',
    narration: narr.SC04, sourceIds: ['apa-social-comparison-theory', 'mccomb-2023-upward-meta', 'lockwood-kunda-1997'], chapter: 'SO SÁNH HƯỚNG LÊN', cameraPreset: 'static',
    layers: [
      P('stairs', [[10, 370], [300, 370], [300, 210], [580, 210], [580, 50], [870, 50]], 100, 640, 880, 380, 0, 0.7, 'ink', 10),
      I('an-low', 'an-calm.svg', 'An ở bậc thấp', 115, 725, 285, 285, 0.3),
      I('peer-high', 'peer-a.svg', 'người ở bậc cao hơn', 685, 405, 285, 285, 'giỏi hơn'),
      P('up', [[10, 270], [120, 170], [290, 20]], 380, 450, 310, 290, 'thành công hơn', 0.6, 'red', 10, { arrowHead: true }),
      TITLE('upward', 'So sánh hướng lên', 'so sánh hướng', 0.8, 'red'),
      T('inspire', 'Cảm hứng', 100, 1090, 400, 90, 'cảm hứng', 0.4, 'subhead', 'blue'),
      T('or', 'hoặc', 480, 1100, 120, 60, 'nhưng cũng', 0.3, 'body', 'secondary'),
      T('inferior', 'Tự ti', 580, 1090, 380, 90, 'mình kém', 0.4, 'subhead', 'red'),
    ],
  },
  {
    id: 'SC06', template: 'photo-callout', beat: 'explanation', visualRecipe: 'collage-build',
    narration: narr.SC05, sourceIds: ['vogel-2014-social-media', 'mccomb-2023-upward-meta'], chapter: 'PHẦN NHÌN THẤY', cameraPreset: 'static',
    layers: [
      I('phone-src', 'phone-blank-rough.svg', 'mạng xã hội', 110, 370, 160, 304, 0.1),
      TITLE('seen', 'Điều ta thấy', 'Ta thấy', 0.6, 'navy'),
      I('trip', 'suitcase-rough.svg', 'chuyến đi', 300, 400, 210, 210, 'chuyến đi'),
      I('win', 'medal-rough.svg', 'thành tựu', 530, 400, 210, 210, 'thành tựu'),
      I('moment', 'beach-photo-rough.svg', 'khoảnh khắc đẹp', 760, 400, 210, 210, 'khoảnh khắc'),
      P('waterline', wavy, 100, 700, 880, 45, 'họ chọn', 0.6, 'blue', 9),
      T('unseen', 'Điều ít khi thấy', 100, 770, 860, 110, 'hiếm khi', 0.7, 'handwritten', 'secondary'),
      I('ordinary', 'messy-desk-rough.svg', 'ngày bình thường', 100, 920, 420, 307, 'ngày bình', 0.4),
      I('hard', 'an-tired.svg', 'lúc khó khăn', 590, 895, 340, 340, 'khó khăn', 0.4),
    ],
  },
  {
    id: 'SC07', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build',
    narration: narr.SC06, sourceIds: ['vogel-2014-social-media'], chapter: 'PHÉP SO SÁNH LỆCH', cameraPreset: 'static',
    layers: [
      TITLE('unfair', 'Phép so sánh lệch', 0, 0.8, 'red'),
      I('mine', 'messy-desk-rough.svg', 'hậu trường của mình', 90, 390, 370, 270, 'hậu trường'),
      T('mine-label', 'Hậu trường\ncủa mình', 90, 680, 370, 120, 'của mình', 0.4, 'body', 'red'),
      T('neq', '≠', 470, 440, 140, 150, 'so với', 0.4, 'headline', 'ink'),
      I('theirs', 'beach-photo-rough.svg', 'khoảnh khắc nổi bật của người khác', 640, 380, 290, 290, 'khoảnh khắc'),
      T('theirs-label', 'Khoảnh khắc\ncủa họ', 600, 680, 360, 120, 'người khác', 0.4, 'body', 'navy'),
      I('run-an', 'an-calm.svg', 'An ở vạch xuất phát', 90, 850, 150, 150, 'mỗi người', 0.35),
      P('track-an', [[10, 30], [240, 22], [500, 34], [690, 26]], 250, 910, 710, 60, 'có xuất', 0.5, 'red', 10, { arrowHead: true }),
      I('run-peer', 'peer-b.svg', 'người khác xuất phát ở chỗ khác', 400, 1010, 150, 150, 'xuất phát', 0.35),
      P('track-peer', [[10, 30], [150, 22], [380, 30]], 560, 1070, 400, 60, 'phát điểm', 0.4, 'blue', 10, { arrowHead: true }),
      T('context', 'Xuất phát · Điều kiện · Nhịp sống', 100, 1200, 860, 70, 'điều kiện', 0.5, 'body', 'ink'),
    ],
  },
  {
    id: 'SC08', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build',
    narration: narr.SC07, sourceIds: ['lockwood-kunda-1997', 'apa-social-comparison-theory'], chapter: 'ĐỔI CÁCH NHÌN', cameraPreset: 'static',
    layers: [
      TITLE('not-bad', 'Không phải lúc nào\ncũng xấu', 0, 1.1, 'ink', 2),
      T('worse', 'Sao mình không bằng?', 100, 500, 860, 80, 'lúc nào', 0.4, 'subhead', 'secondary'),
      P('worse-strike', [[10, 35], [250, 24], [560, 38]], 250, 505, 570, 70, 'Nếu dùng', 0.4, 'red', 10, { zIndex: 40 }),
      I('admired', 'peer-a.svg', 'người mình ngưỡng mộ', 600, 720, 360, 360, 'nhận ra'),
      T('learn', 'Mình học được gì?', 100, 610, 860, 80, 'ngưỡng mộ', 0.4, 'subhead', 'navy'),
      P('lesson', [[150, 40], [80, 26], [10, 40]], 455, 850, 165, 80, 'học một', 0.45, 'blue', 10, { arrowHead: true }),
      I('an-learn', 'an-smile.svg', 'An học được một điều', 90, 720, 360, 360, 'điều cụ thể'),
      T('source', 'Nguồn cảm hứng', 100, 1130, 860, 110, 'người khác có', 0.8, 'handwritten', 'blue'),
      P('source-line', [[10, 35], [180, 22], [360, 38], [540, 26]], 260, 1250, 560, 60, 'cảm hứng', 0.4, 'yellow', 12),
    ],
  },
  {
    id: 'SC09', template: 'recap', beat: 'takeaway', visualRecipe: 'process-build',
    narration: narr.SC08, sourceIds: [], chapter: 'BA CÂU HỎI', cameraPreset: 'static',
    layers: [
      TITLE('three', 'Đổi 3 câu hỏi', 0, 0.7),
      I('notes', 'notebook-rough.svg', 'sổ ghi chú', 560, 960, 320, 349, 'ba câu', 0.45, 'slide-in', { entryFrom: 'bottom' }),
      I('an-ask', 'an-explaining.svg', 'An tự hỏi', 140, 960, 360, 360, 0.2),
      T('q1', '1. Mình ngưỡng mộ điều gì?', 100, 410, 860, 80, 'Mình đang', 0.45, 'subhead', 'blue', 'slide-in', { align: 'left', entryFrom: 'left' }),
      P('q1-line', wavy, 100, 500, 880, 45, 'ngưỡng mộ', 0.4, 'blue', 6),
      T('q2', '2. Có phải điều mình muốn?', 100, 590, 860, 80, 'Đó có', 0.45, 'subhead', 'navy', 'slide-in', { align: 'left', entryFrom: 'left' }),
      P('q2-line', wavy, 100, 680, 880, 45, 'mục tiêu', 0.4, 'navy', 6),
      T('q3', '3. Bước nhỏ nào hôm nay?', 100, 770, 860, 80, 'bước nhỏ', 0.45, 'subhead', 'red', 'slide-in', { align: 'left', entryFrom: 'left' }),
      P('q3-line', wavy, 100, 860, 880, 45, 'có thể', 0.4, 'red', 6),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'character-action',
    narration: `${narr.SC09} Hãy để lại bình luận phía dưới nhé!`, sourceIds: [], chapter: 'KẾT', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('own-pace', 'Không cần nhanh\nbằng người khác', 0, 1.3, 'ink', 2),
      I('past', 'an-tired.svg', 'An của vài tháng trước', 100, 640, 250, 250, 'nhìn lại', 0.4),
      T('past-label', 'Trước đây', 85, 900, 290, 60, 'vài tháng', 0.4, 'body', 'secondary'),
      P('growth', [[10, 260], [90, 210], [160, 215], [250, 90], [320, 30]], 340, 560, 330, 290, 'điều gì', 0.7, 'blue', 11, { arrowHead: true }),
      I('today', 'an-smile.svg', 'An hôm nay', 650, 460, 320, 320, 'tiến bộ', 0.4),
      T('today-label', 'Hôm nay', 670, 795, 280, 60, 'dù rất', 0.4, 'body', 'navy'),
      T('ask', 'Bạn hay so sánh\nmình với ai?', 100, 975, 860, 150, 'Bạn thường', 0.5, 'subhead', 'red'),
      I('bubble', 'comment-bubble-rough.svg', 'bong bóng bình luận', 75, 1130, 145, 126, 'với ai', 0.4),
      T('invite', 'Bình luận nhé!', 225, 1140, 640, 105, 'Hãy để', 0.6, 'handwritten', 'navy'),
      P('invite-down', [[45, 10], [38, 55], [45, 110]], 870, 1130, 90, 120, 'bình luận', 0.4, 'red', 7, { arrowHead: true }),
      T('brand', BRAND, 100, 1270, 860, 50, 'phía dưới', 0.4, 'label', 'ink'),
    ],
  },
];

// Same weighting as the engine's captions: one unit per word, 0.6 per pause.
const weigh = (text) => text.split(/\s+/).filter(Boolean).reduce((n, w) => n + 1 + (/[,.!?;:…]$/.test(w) ? 0.6 : 0), 0);
let searchFrom;
for (const scene of scenes) {
  const old = prevById[scene.id];
  if (old && old.narration === scene.narration && old.audioPath && old.audioDurationSec) {
    scene.audioPath = old.audioPath;
    scene.audioDurationSec = old.audioDurationSec;
  }
  const words = scene.narration.split(/\s+/).length;
  // Schema minimum is 2 s; the engine rescales cue times to the measured audio.
  scene.durationSec = Number(Math.max(2, scene.audioDurationSec || words / SYL_PER_SEC).toFixed(3));
  const total = weigh(scene.narration);
  searchFrom = 0;
  for (const layer of scene.layers) {
    let start = layer.at;
    if (typeof start === 'string') {
      // Numeric cues may sit before text cues; phrases are searched in reading order first.
      let index = scene.narration.indexOf(start, searchFrom);
      if (index < 0) index = scene.narration.indexOf(start);
      if (index < 0) throw new Error(`${scene.id}/${layer.id}: cue "${start}" is not in the narration`);
      searchFrom = index;
      start = (weigh(scene.narration.slice(0, index)) / total) * scene.durationSec - 0.1;
    }
    delete layer.at;
    layer.startSec = Number(Math.max(0, Math.min(start, scene.durationSec - layer.durationSec)).toFixed(2));
  }
}
const estimate = scenes.reduce((sum, s) => sum + s.durationSec, 0);
const project = { ...src.project, brandLabel: BRAND, targetDurationSec: Math.round(estimate) };
fs.writeFileSync(outFile, JSON.stringify({ project, scenes }, null, 2) + '\n');
console.log(`Wrote ${path.relative(process.cwd(), outFile)}: ${scenes.length} scenes, ~${estimate.toFixed(1)}s`);
