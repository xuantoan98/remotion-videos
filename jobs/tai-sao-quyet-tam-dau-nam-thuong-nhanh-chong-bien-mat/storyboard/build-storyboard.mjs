#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept except for the marked swap() edits and the comment invitation, a 0–2 s
// hook is added in front, layouts are re-laid for the vertical safe zone and boxes/stick figures become
// Open Peeps + roughened job SVGs. Every layer starts on a narration phrase (cue).
// Run again after generate-voiceover: scene length then follows the measured audio.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'tai-sao-quyet-tam-dau-nam-thuong-nhanh-chong-bien-mat';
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
  T(id, text, 100, 222, 860, lines === 1 ? 146 : 256, at, durationSec, 'handwritten', color);

const BRAND = 'HIỂU MÌNH MỖI NGÀY';
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`Source narration no longer contains "${from}"`);
  return text.replace(from, to);
};
const wavy = [[10, 20], [150, 32], [300, 14], [450, 30], [600, 14], [750, 30], [870, 18]];

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'character-action',
    narration: 'Năm nào cũng quyết tâm, sao nhanh bỏ cuộc?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-a', 'Năm nào cũng\nquyết tâm…', 100, 232, 860, 280, 0, 0.8, 'handwritten', 'ink', 'hold'),
      I('hook-minh', 'minh-tired.svg', 'Minh mệt mỏi', 90, 760, 500, 500, 0, 0.35, 'float'),
      I('hook-calendar', 'calendar-rough.svg', 'tờ lịch đầu năm', 600, 560, 350, 350, 0.2, 0.4),
      T('hook-b', 'sao\nnhanh\nbỏ cuộc?', 570, 930, 390, 340, 'sao nhanh', 0.6, 'headline', 'red'),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'collage-build',
    // The hook already asks the question, so the source's second sentence becomes a statement.
    narration: swap(narr.SC01, 'Nhưng vì sao chỉ một thời gian ngắn sau, mọi thứ lại đâu vào đấy?', 'Nhưng chỉ một thời gian ngắn sau, mọi thứ lại đâu vào đấy.'),
    sourceIds: [], chapter: 'LỜI HỨA ĐẦU NĂM', cameraPreset: 'static',
    layers: [
      TITLE('promise', 'Đầu năm, mình hứa…', 0, 0.8, 'navy'),
      I('gym', 'dumbbell-rough.svg', 'tập thể dục', 120, 390, 380, 270, 'tập thể'),
      I('read', 'open-book-rough.svg', 'đọc sách', 570, 390, 380, 270, 'đọc sách'),
      I('save', 'jar-blue-rough.svg', 'lọ tiết kiệm', 160, 690, 300, 300, 'tiết kiệm'),
      I('learn', 'grad-cap-rough.svg', 'học thêm kỹ năng', 570, 710, 380, 270, 'học thêm'),
      P('fade', [[10, 15], [180, 30], [360, 60], [560, 130], [840, 150]], 100, 1010, 860, 170, 'Nhưng chỉ', 0.8, 'red', 11, { arrowHead: true }),
      T('back', 'Rồi đâu lại vào đấy', 100, 1185, 860, 145, 'mọi thứ', 0.8, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action',
    narration: narr.SC02, sourceIds: [], chapter: 'CÂU CHUYỆN CỦA MINH', cameraPreset: 'static',
    layers: [
      TITLE('minh-name', 'Đây là Minh', 0, 0.7),
      I('minh', 'minh-smileBig.svg', 'Minh hào hứng', 110, 370, 390, 390, 0.2, 0.4),
      I('page', 'goal-page-rough.svg', 'trang mục tiêu', 100, 780, 860, 521, 'viết kín', 0.45, 'slide-in', { entryFrom: 'bottom', zIndex: 2 }),
      T('g1', 'Chạy bộ buổi sáng', 255, 832, 660, 80, 'chạy bộ', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      T('g2', 'Đọc sách buổi tối', 255, 939, 660, 80, 'đọc sách', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      T('g3', 'Học tiếng Anh', 255, 1047, 660, 80, 'học tiếng', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      T('g4', 'Tiết kiệm đều đặn', 255, 1154, 600, 80, 'tiết kiệm', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      T('excited', 'Hào hứng!', 520, 500, 440, 120, 'rất hào', 0.6, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC04', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build',
    narration: narr.SC03, sourceIds: ['gollwitzer-sheeran-2006'], chapter: 'MỤC TIÊU CHƯA PHẢI KẾ HOẠCH', cameraPreset: 'static',
    layers: [
      I('minh-start', 'minh-concerned.svg', 'Minh chưa biết bắt đầu từ đâu', 75, 950, 340, 340, 0.1, 0.4),
      I('list', 'notebook-rough.svg', 'danh sách mục tiêu', 100, 400, 280, 305, 'danh sách'),
      TITLE('not-plan', 'Chưa phải kế hoạch', 'chưa có kế', 0.8, 'red'),
      I('goal', 'flag-hill-rough.svg', 'đích đến', 590, 370, 350, 350, 'Mục tiêu cho'),
      T('where', 'Muốn đi đâu?', 540, 730, 420, 80, 'muốn đi', 0.4, 'subhead', 'navy'),
      I('schedule', 'calendar-rough.svg', 'lịch trình cụ thể', 600, 860, 310, 310, 'lịch trình'),
      P('begin', [[10, 90], [70, 40], [160, 30]], 420, 960, 170, 110, 'phải bắt', 0.4, 'blue', 10, { arrowHead: true }),
      T('how', 'Bắt đầu thế nào?', 405, 1190, 555, 90, 'bắt đầu', 0.4, 'subhead', 'blue'),
    ],
  },
  {
    id: 'SC05', template: 'cause-effect', beat: 'explanation', visualRecipe: 'collage-build',
    // "lịch sống" is not idiomatic Vietnamese.
    narration: swap(narr.SC04, 'Khi lịch sống đã bận', 'Khi cuộc sống đã bận'),
    sourceIds: ['dalton-spiller-2012'], chapter: 'ÔM QUÁ NHIỀU MỤC TIÊU', cameraPreset: 'static',
    layers: [
      TITLE('all-at-once', 'Đổi tất cả cùng lúc?', 0, 0.9),
      I('load-1', 'dumbbell-rough.svg', 'tập thể dục', 90, 420, 250, 180, 'chúng ta'),
      I('load-2', 'open-book-rough.svg', 'đọc sách', 300, 370, 250, 180, 'muốn thay'),
      I('load-3', 'grad-cap-rough.svg', 'học thêm', 520, 370, 250, 180, 'quá nhiều'),
      I('load-4', 'jar-blue-rough.svg', 'tiết kiệm', 745, 390, 210, 210, 'cùng lúc'),
      I('minh-load', 'minh-tired.svg', 'Minh quá tải', 350, 590, 380, 380, 'cuộc sống', 0.4),
      I('time', 'clock-730-rough.svg', 'thời gian', 100, 740, 220, 220, 'thời gian'),
      I('energy', 'battery-low-rough.svg', 'năng lượng sắp cạn', 720, 780, 250, 131, 'năng lượng'),
      T('limited', 'Năng lượng có hạn', 100, 1010, 860, 80, 'thói quen', 0.4, 'subhead', 'navy'),
      T('heavier', 'Càng nặng,\ncàng khó giữ', 100, 1100, 860, 250, 'Kế hoạch càng', 1.1, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC06', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build',
    narration: narr.SC05, sourceIds: ['lally-2010'], chapter: 'BẪY TẤT CẢ HOẶC KHÔNG GÌ', cameraPreset: 'static',
    layers: [
      TITLE('one-miss', 'Lỡ một ngày…', 0, 0.7),
      I('done', 'days-four-done-rough.svg', 'bốn ngày đã làm được', 90, 410, 690, 160, 0.2, 0.4),
      I('missed', 'day-missed-rough.svg', 'một ngày bỏ lỡ', 790, 410, 160, 160, 'bỏ lỡ'),
      I('minh-fail', 'minh-concerned.svg', 'Minh nghĩ mình thất bại', 100, 660, 390, 390, 'Minh nghĩ', 0.4),
      T('quit', 'Thôi,\nbỏ luôn!', 500, 760, 460, 200, 'bỏ luôn', 0.4, 'headline', 'red'),
      P('keep-line', [[10, 22], [170, 34], [350, 16], [520, 32], [670, 20]], 95, 585, 680, 50, 'không xóa', 0.6, 'yellow', 13),
      T('still', 'Những ngày cố gắng\nvẫn còn đó', 100, 1075, 860, 250, 'không xóa', 1.1, 'handwritten', 'navy'),
    ],
  },
  {
    id: 'SC07', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build',
    // Hyphen instead of a spaced dash (one caption word), without "kiểu" so the caption line breaks after the closing quote.
    narration: swap(narr.SC06, 'Kế hoạch kiểu “nếu – thì”', 'Kế hoạch “nếu-thì”'),
    sourceIds: ['gollwitzer-sheeran-2006'], chapter: 'BIẾN Ý ĐỊNH THÀNH HÀNH ĐỘNG', cameraPreset: 'static',
    layers: [
      I('minh-plan', 'minh-smile.svg', 'Minh lập kế hoạch', 85, 690, 240, 240, 0.1, 0.4),
      TITLE('clear', 'Rõ lúc nào, làm gì', 'rõ thời điểm', 0.8, 'navy'),
      I('breakfast', 'coffee-cup-rough.svg', 'bữa sáng', 330, 400, 270, 270, 'sau bữa'),
      I('at-730', 'clock-730-rough.svg', 'bảy giờ rưỡi', 660, 400, 270, 270, 'bảy giờ'),
      T('cue-label', 'Sau bữa sáng, 7:30', 310, 690, 650, 80, 'bảy giờ', 0.4, 'subhead', 'ink'),
      P('then', [[50, 8], [58, 60], [50, 122]], 590, 785, 100, 130, 'mình sẽ', 0.4, 'yellow', 8, { arrowHead: true }),
      I('walk', 'sneaker-rough.svg', 'đi bộ', 430, 930, 420, 230, 'đi bộ', 0.45, 'slide-in', { entryFrom: 'left' }),
      T('act-label', 'Đi bộ 10 phút', 310, 1180, 650, 80, 'mười phút', 0.4, 'subhead', 'ink'),
      T('if', 'NẾU', 90, 470, 220, 110, '“nếu-thì”', 0.35, 'headline', 'blue'),
      T('then-word', 'THÌ', 90, 1000, 220, 110, 'nối một', 0.35, 'headline', 'red'),
    ],
  },
  {
    id: 'SC08', template: 'photo-callout', beat: 'explanation', visualRecipe: 'collage-build',
    narration: narr.SC07, sourceIds: ['wood-neal-2007'], chapter: 'MÔI TRƯỜNG DỄ BẮT ĐẦU', cameraPreset: 'static',
    layers: [
      TITLE('easy', 'Làm cho dễ bắt đầu', 0, 0.8),
      I('door', 'door-rough.svg', 'cánh cửa', 110, 390, 260, 399, 'đặt giày'),
      I('shoes', 'sneaker-rough.svg', 'giày cạnh cửa', 330, 670, 230, 126, 'cạnh cửa'),
      I('desk', 'book-desk-rough.svg', 'sách trên bàn', 590, 470, 370, 273, 'để sách'),
      I('bag', 'backpack-rough.svg', 'đồ chuẩn bị sẵn', 130, 850, 270, 318, 'chuẩn bị'),
      I('minh-ready', 'minh-smile.svg', 'Minh sẵn sàng', 580, 830, 350, 350, 'Khi môi', 0.4),
      T('no-wait', 'Bớt chờ cảm hứng', 100, 1195, 860, 145, 'ta bớt', 0.8, 'handwritten', 'blue'),
    ],
  },
  {
    id: 'SC09', template: 'timeline', beat: 'explanation', visualRecipe: 'timeline-draw',
    narration: narr.SC08, sourceIds: ['lally-2010'], chapter: 'LỠ NHỊP THÌ BẮT ĐẦU LẠI', cameraPreset: 'static',
    layers: [
      TITLE('ok', 'Lỡ một hôm thì sao?', 0, 1),
      P('line', [[10, 25], [300, 32], [580, 20], [870, 28]], 100, 500, 880, 50, 0.1, 0.6, 'navy', 9),
      I('d1', 'day-done-rough.svg', 'ngày đã làm', 110, 440, 165, 165, 0.4, 0.35),
      I('d2', 'day-missed-rough.svg', 'ngày bỏ lỡ', 450, 440, 165, 165, 'bỏ lỡ', 0.35),
      T('monday', 'Chờ thứ Hai?', 100, 680, 860, 90, 'thứ Hai', 0.4, 'subhead', 'secondary'),
      P('monday-strike', [[10, 35], [180, 24], [400, 38]], 325, 690, 410, 70, 'làm lại', 0.4, 'red', 10, { zIndex: 40 }),
      I('d3', 'day-done-rough.svg', 'làm lại ngay', 790, 440, 165, 165, 'cơ hội', 0.35),
      T('soon', 'Quay lại sớm nhất có thể', 100, 800, 860, 90, 'gần nhất', 0.4, 'subhead', 'navy'),
      I('small', 'sneaker-rough.svg', 'phiên bản nhỏ nhất', 120, 960, 330, 181, 'phiên bản', 0.4, 'slide-in', { entryFrom: 'left' }),
      I('minh-back', 'minh-calm.svg', 'Minh bắt đầu lại', 590, 900, 300, 300, 'nhỏ nhất', 0.4),
      T('perfect', 'Không cần hoàn hảo', 100, 1198, 860, 145, 'không đòi', 0.9, 'handwritten', 'blue'),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'character-action',
    narration: `${narr.SC09} Kể mình nghe ở phần bình luận nhé!`, sourceIds: [], chapter: 'KẾT', cameraPreset: 'slow-zoom-in',
    layers: [
      I('minh-end', 'minh-smile.svg', 'Minh mỉm cười', 370, 380, 320, 320, 0, 0.4),
      TITLE('one-step', 'Chọn một bước nhỏ', 'Hãy chọn', 0.8),
      I('step-what', 'sneaker-rough.svg', 'một hành động nhỏ', 90, 750, 270, 148, 'hành động'),
      I('step-when', 'clock-730-rough.svg', 'khi nào sẽ làm', 435, 715, 195, 195, 'khi nào'),
      I('step-ready', 'backpack-rough.svg', 'chuẩn bị sẵn', 735, 700, 185, 218, 'chuẩn bị'),
      T('ask', 'Bạn muốn xây dựng\nthói quen nào?', 100, 955, 860, 150, 'bạn muốn', 0.5, 'subhead', 'red'),
      I('bubble', 'comment-bubble-rough.svg', 'bong bóng bình luận', 75, 1130, 145, 126, 'thói quen', 0.4),
      T('invite', 'Kể mình nghe!', 225, 1122, 640, 140, 'Kể mình', 0.6, 'handwritten', 'navy'),
      P('invite-down', [[45, 10], [38, 55], [45, 110]], 870, 1130, 90, 120, 'phần bình', 0.4, 'red', 7, { arrowHead: true }),
      T('brand', BRAND, 100, 1270, 860, 50, 'bình luận', 0.4, 'label', 'ink'),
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
const project = { ...src.project, brandLabel: BRAND, targetDurationSec: Math.round(estimate), ...(previous.project?.music ? { music: previous.project.music } : {}) };
fs.writeFileSync(outFile, JSON.stringify({ project, scenes }, null, 2) + '\n');
console.log(`Wrote ${path.relative(process.cwd(), outFile)}: ${scenes.length} scenes, ~${estimate.toFixed(1)}s`);
