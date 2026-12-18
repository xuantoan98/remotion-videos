#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept, a 0–2 s hook is added in front,
// layouts are re-laid for the vertical safe zone and boxes/stick figures become
// Open Peeps + roughened job SVGs. Preserves audio for scenes whose narration is unchanged.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'luong-tang-nhung-tai-khoan-van-khong-tang-tai-sao';
const dir = path.dirname(new URL(import.meta.url).pathname);
const src = JSON.parse(fs.readFileSync(path.join(dir, 'source-storyboard.json'), 'utf8'));
const outFile = path.join(dir, 'video.json');
const previous = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { scenes: [] };
const narr = Object.fromEntries(src.scenes.map((s) => [s.id, s.narration]));
const a = (file) => `jobs/${slug}/assets/${file}`;

let z = 0;
const T = (id, text, x, y, width, height, startSec, durationSec, styleToken, textColor = 'ink', action, extra = {}) => ({
  id, kind: 'text', x, y, width, height, startSec, durationSec, zIndex: 10 + (z++ % 20), text, styleToken, textColor, align: 'center',
  action: action || (styleToken === 'handwritten' ? 'handwrite' : 'pop-in'), ...extra,
});
const I = (id, file, alt, x, y, width, height, startSec, durationSec, action = 'pop-in', extra = {}) => ({
  id, kind: 'image', x, y, width, height, startSec, durationSec, zIndex: 3, src: a(file), alt, fit: 'contain', action, ...extra,
});
const P = (id, points, x, y, width, height, startSec, durationSec, strokeColor = 'red', strokeWidth = 9, extra = {}) => ({
  id, kind: 'path', x, y, width, height, startSec, durationSec, zIndex: 2, points: points.map(([px, py]) => ({ x: px, y: py })), strokeColor, strokeWidth, action: 'draw-on', ...extra,
});
const S = (id, shape, x, y, width, height, startSec, durationSec, strokeColor = 'ink', strokeWidth = 7, extra = {}) => ({
  id, kind: 'shape', shape, x, y, width, height, startSec, durationSec, zIndex: 2, strokeColor, strokeWidth, action: 'draw-on', ...extra,
});
const TITLE = (id, text, startSec = 0.1, durationSec = 0.9, color = 'ink', lines = 1) =>
  T(id, text, 100, 240, 860, lines === 1 ? 110 : 210, startSec, durationSec, 'handwritten', color);

const LIFESTYLE = ['fidelity-lifestyle-creep', 'npr-lifestyle-creep-2022'];

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'whiteboard-draw', durationSec: 2.5,
    narration: 'Lương tăng, sao tiền vẫn không dư?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-q', 'Lương tăng,\ntiền dư đâu?', 100, 290, 860, 240, 0, 1.3, 'handwritten'),
      I('hook-an', 'an-concerned.svg', 'An bối rối', 120, 640, 520, 520, 0.2, 0.6),
      I('hook-wallet', 'wallet-rough.svg', 'chiếc ví', 600, 830, 380, 274, 0.5, 0.6, 'slide-in', { entryFrom: 'right' }),
      P('hook-underline', [[10, 40], [200, 26], [420, 44], [590, 30]], 240, 545, 600, 70, 1.2, 0.7),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'collage-build', durationSec: 5.5,
    narration: narr.SC01, sourceIds: [], chapter: 'CUỐI THÁNG', cameraPreset: 'static',
    layers: [
      TITLE('raised', 'Lương vừa tăng', 0.1, 0.8, 'blue'),
      I('money', 'cash-stack-rough.svg', 'xấp tiền lương', 110, 420, 400, 292, 0.5, 0.5),
      P('money-up', [[10, 200], [80, 120], [150, 40], [190, 10]], 500, 420, 200, 220, 1.0, 0.5, 'blue', 10, { arrowHead: true }),
      T('month-end', 'Cuối tháng…', 100, 780, 860, 110, 2.0, 0.8, 'handwritten', 'secondary'),
      I('wallet', 'wallet-rough.svg', 'ví tiền', 560, 920, 400, 288, 2.6, 0.5, 'slide-in', { entryFrom: 'right' }),
      I('an-look', 'an-concerned.svg', 'An nhìn số dư', 90, 900, 400, 400, 3.0, 0.5),
      T('same', 'vẫn như cũ?', 560, 1230, 400, 80, 3.8, 0.6, 'subhead', 'red'),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action', durationSec: 7,
    narration: narr.SC02, sourceIds: [], chapter: 'CÂU CHUYỆN CỦA AN', cameraPreset: 'static',
    layers: [
      TITLE('story', 'Câu chuyện của An'),
      I('an-happy', 'an-smileBig.svg', 'An vui vì được tăng lương', 60, 380, 420, 420, 0.5, 0.5),
      T('plan', 'Định để dành phần chênh lệch', 500, 470, 460, 220, 1.3, 0.6, 'subhead', 'blue', 'pop-in', { align: 'left' }),
      P('but', [[20, 20], [360, 20]], 90, 840, 380, 40, 2.6, 0.4, 'red', 10, { arrowHead: true }),
      T('but-text', 'nhưng rồi…', 480, 810, 480, 100, 2.6, 0.6, 'handwritten', 'red'),
      I('new-phone', 'phone-blank-rough.svg', 'điện thoại mới', 110, 960, 170, 323, 3.6, 0.4, 'slide-in', { entryFrom: 'bottom' }),
      I('food', 'delivery-bag-rough.svg', 'túi giao đồ ăn', 410, 990, 260, 286, 4.4, 0.4, 'slide-in', { entryFrom: 'bottom' }),
      I('subs', 'calendar-rough.svg', 'gói dịch vụ hàng tháng', 750, 1000, 250, 262, 5.2, 0.4, 'slide-in', { entryFrom: 'bottom' }),
    ],
  },
  {
    id: 'SC04', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build', durationSec: 7,
    narration: narr.SC03, sourceIds: LIFESTYLE, chapter: 'LẠM PHÁT LỐI SỐNG', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('not-one-day', 'Không phải tiêu hoang', 0.1, 1.0),
      P('axis', [[10, 10], [10, 560], [800, 560]], 140, 420, 820, 580, 0.8, 0.6, 'ink', 6),
      S('inc-before', 'rectangle', 220, 740, 130, 240, 1.4, 0.5, 'blue', 8),
      S('spend-before', 'rectangle', 370, 780, 130, 200, 1.8, 0.5, 'red', 8),
      T('before', 'TRƯỚC', 200, 1000, 320, 50, 2.0, 0.3, 'label', 'secondary'),
      S('inc-after', 'rectangle', 620, 560, 130, 420, 2.6, 0.6, 'blue', 8),
      S('spend-after', 'rectangle', 770, 600, 130, 380, 3.2, 0.6, 'red', 8),
      T('after', 'SAU TĂNG LƯƠNG', 580, 1000, 360, 50, 3.4, 0.3, 'label', 'secondary'),
      T('legend', 'Thu nhập · Chi tiêu', 100, 1070, 860, 70, 3.8, 0.4, 'body', 'secondary'),
      T('term', 'Lạm phát lối sống', 100, 1170, 860, 120, 4.6, 1.2, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC05', template: 'chapter', beat: 'explanation', visualRecipe: 'collage-build', durationSec: 7,
    narration: narr.SC04, sourceIds: LIFESTYLE, chapter: 'KHOẢN CỐ ĐỊNH', cameraPreset: 'static',
    layers: [
      TITLE('fixed', 'Thành khoản cố định'),
      I('cal', 'calendar-rough.svg', 'lịch hàng tháng', 80, 420, 380, 398, 0.6, 0.5),
      T('rent', 'Chỗ ở đắt hơn', 500, 450, 480, 80, 1.6, 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'right' }),
      T('fees', 'Phí dịch vụ', 500, 580, 480, 80, 2.6, 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'right' }),
      T('install', 'Trả góp, đi lại', 500, 710, 460, 80, 3.6, 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'right' }),
      P('repeat', [[30, 120], [10, 60], [60, 10], [380, 10], [430, 60], [410, 120]], 300, 880, 460, 140, 4.4, 0.7, 'red', 9, { arrowHead: true }),
      T('every-month', 'Tháng nào cũng trả', 100, 1080, 860, 120, 5.2, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC06', template: 'photo-callout', beat: 'explanation', visualRecipe: 'collage-build', durationSec: 7,
    narration: narr.SC05, sourceIds: LIFESTYLE, chapter: 'KHOẢN NHỎ', cameraPreset: 'slow-pan-left',
    layers: [
      TITLE('small', 'Những khoản nhỏ'),
      I('coffee', 'coffee-cup-rough.svg', 'ly cà phê', 70, 430, 280, 280, 1.0, 0.4),
      I('bag', 'delivery-bag-rough.svg', 'giao hàng', 400, 420, 270, 297, 1.8, 0.4),
      I('impulse', 'jar-red-rough.svg', 'món đồ tiện tay', 730, 420, 250, 306, 2.6, 0.4),
      T('times', '× mỗi ngày × mỗi tuần', 100, 790, 860, 90, 3.6, 0.5, 'subhead', 'navy'),
      P('pile', [[10, 60], [120, 10], [230, 60], [340, 10], [450, 60], [560, 10], [670, 60]], 190, 930, 700, 80, 4.2, 0.8, 'red', 9),
      T('adds-up', 'Ít một lần,\nnhiều lần thành lớn', 100, 1060, 860, 230, 5.0, 1.4, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC07', template: 'photo-callout', beat: 'explanation', visualRecipe: 'character-action', durationSec: 7,
    narration: narr.SC06, sourceIds: ['kuhn-2011-postcode-lottery'], chapter: 'ÁP LỰC VÔ HÌNH', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('around', 'Nhìn quanh mình'),
      I('peer-a', 'peer-a.svg', 'bạn bè', 50, 380, 320, 320, 0.8, 0.4, 'slide-in', { entryFrom: 'left' }),
      I('peer-b', 'peer-b.svg', 'đồng nghiệp', 710, 380, 320, 320, 1.4, 0.4, 'slide-in', { entryFrom: 'right' }),
      I('feed', 'phone-blank-rough.svg', 'mạng xã hội', 450, 380, 180, 342, 2.0, 0.4),
      I('an-think', 'an-tired.svg', 'An so sánh', 60, 840, 440, 440, 2.8, 0.5),
      P('look-l', [[60, 10], [40, 120]], 160, 720, 120, 140, 3.4, 0.4, 'secondary', 6, { arrowHead: true }),
      P('look-r', [[300, 10], [10, 160]], 500, 720, 320, 180, 3.6, 0.4, 'secondary', 6, { arrowHead: true }),
      T('upgrade', 'Mình cũng\nphải nâng\ncấp chứ?', 520, 940, 440, 320, 4.4, 1.2, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC08', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build', durationSec: 7,
    narration: narr.SC07, sourceIds: LIFESTYLE, chapter: 'KẾT QUẢ', cameraPreset: 'static',
    layers: [
      TITLE('result', 'Kết quả là…'),
      S('inc-box', 'rectangle', 80, 420, 400, 170, 0.6, 0.5, 'blue', 8),
      T('inc', 'Thu nhập ↑', 100, 465, 360, 80, 1.0, 0.4, 'subhead', 'blue'),
      S('exp-box', 'rectangle', 600, 420, 400, 170, 1.6, 0.5, 'red', 8),
      T('exp', 'Chi tiêu ↑', 620, 465, 360, 80, 2.0, 0.4, 'subhead', 'red'),
      P('down-l', [[20, 10], [180, 190]], 260, 620, 200, 200, 3.0, 0.5, 'ink', 9, { arrowHead: true }),
      P('down-r', [[180, 10], [20, 190]], 620, 620, 200, 200, 3.3, 0.5, 'ink', 9, { arrowHead: true }),
      I('wallet-same', 'wallet-rough.svg', 'ví tiền', 330, 830, 420, 302, 3.8, 0.5),
      T('left', 'Tiền dư ≈ đứng yên', 100, 1170, 860, 120, 4.6, 1.2, 'handwritten', 'navy'),
    ],
  },
  {
    id: 'SC09', template: 'recap', beat: 'takeaway', visualRecipe: 'process-build', durationSec: 7,
    narration: narr.SC08, sourceIds: [], chapter: 'CHỦ ĐỘNG', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('first', 'Tách phần tăng thêm trước', 0.1, 1.2, 'ink', 2),
      I('raise', 'cash-stack-rough.svg', 'phần lương tăng thêm', 350, 480, 380, 277, 1.0, 0.5),
      P('split-l', [[180, 10], [90, 80], [10, 150]], 230, 780, 190, 160, 1.8, 0.4, 'navy', 8, { arrowHead: true }),
      P('split-m', [[20, 10], [20, 150]], 520, 780, 40, 160, 2.0, 0.4, 'navy', 8, { arrowHead: true }),
      P('split-r', [[10, 10], [90, 80], [180, 150]], 660, 780, 190, 160, 2.2, 0.4, 'navy', 8, { arrowHead: true }),
      I('jar-save', 'jar-blue-rough.svg', 'hũ tiết kiệm', 90, 950, 220, 269, 2.6, 0.4),
      I('jar-goal', 'jar-navy-rough.svg', 'hũ mục tiêu', 430, 950, 220, 269, 3.2, 0.4),
      I('jar-life', 'jar-red-rough.svg', 'hũ nâng cấp', 770, 950, 220, 269, 4.0, 0.4),
      T('l-save', 'TIẾT KIỆM', 60, 1230, 280, 50, 2.8, 0.3, 'label', 'blue'),
      T('l-goal', 'MỤC TIÊU', 400, 1230, 280, 50, 3.4, 0.3, 'label', 'navy'),
      T('l-life', 'NÂNG CẤP', 720, 1230, 240, 50, 4.2, 0.3, 'label', 'red'),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'handwrite', durationSec: 6.5,
    narration: narr.SC09, sourceIds: [], chapter: 'KẾT', cameraPreset: 'slow-zoom-in',
    layers: [
      T('not-auto', 'Tăng lương\n≠ tự động dư dả', 100, 240, 860, 230, 0.2, 1.6, 'handwritten', 'red'),
      P('underline', [[5, 35], [180, 18], [370, 40], [550, 20], [740, 30]], 160, 490, 760, 65, 1.9, 0.6, 'red', 9),
      I('an-end', 'an-explaining.svg', 'An hỏi người xem', 290, 580, 500, 500, 2.4, 0.5),
      T('ask', 'Khoản chi nào của bạn\nđã tăng lên?', 100, 1090, 860, 150, 3.4, 0.6, 'subhead', 'navy'),
      T('brand', src.project.brandLabel || 'HIỂU MÌNH MỖI NGÀY', 100, 1270, 860, 50, 5.0, 0.5, 'label', 'ink'),
    ],
  },
];

const prevById = Object.fromEntries((previous.scenes || []).map((s) => [s.id, s]));
for (const scene of scenes) {
  const old = prevById[scene.id];
  if (old && old.narration === scene.narration && old.audioPath && old.audioDurationSec) {
    scene.audioPath = old.audioPath;
    scene.audioDurationSec = old.audioDurationSec;
  }
}
const estimate = scenes.reduce((sum, s) => sum + s.durationSec, 0);
// Keep the background music set by scripts/set-music.mjs across rebuilds.
const project = { ...src.project, targetDurationSec: Math.round(estimate), ...(previous.project?.music ? { music: previous.project.music } : {}) };
fs.writeFileSync(outFile, JSON.stringify({ project, scenes }, null, 2) + '\n');
console.log(`Wrote ${path.relative(process.cwd(), outFile)}: ${scenes.length} scenes, ~${estimate.toFixed(1)}s planned`);
