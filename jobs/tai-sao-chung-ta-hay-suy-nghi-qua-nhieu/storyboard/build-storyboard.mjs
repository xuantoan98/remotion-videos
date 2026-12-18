#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept, a 0–2 s hook is added in front,
// layouts are re-laid for the vertical safe zone and boxes/stick figures become
// Open Peeps + roughened job SVGs. The on-screen brand is unified to HIỂU MÌNH MỖI NGÀY. Preserves audio for scenes whose narration is unchanged.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'tai-sao-chung-ta-hay-suy-nghi-qua-nhieu';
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

const BRAND = 'HIỂU MÌNH MỖI NGÀY';
const RUMINATION = ['nolen-hoeksema-2008-rethinking-rumination', 'watkins-2008-repetitive-thought'];

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'whiteboard-draw', durationSec: 2.5,
    narration: 'Sao một chuyện nhỏ cứ chạy mãi trong đầu?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-q', 'Chuyện nhỏ,\nsao nghĩ mãi?', 100, 290, 860, 240, 0, 1.3, 'handwritten'),
      I('hook-me', 'me-concerned.svg', 'người đang suy nghĩ', 290, 640, 500, 500, 0.2, 0.6),
      P('hook-loop', [[60, 200], [20, 110], [120, 30], [300, 10], [480, 40], [580, 130], [540, 210], [460, 180]], 240, 560, 600, 240, 0.8, 1.0, 'red', 9, { arrowHead: true }),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'character-action', durationSec: 5,
    narration: narr.SC01, sourceIds: [], chapter: 'ĐÊM KHÔNG NGỦ', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('night', 'Nằm xuống ngủ…', 0.1, 0.9, 'navy'),
      I('pillow', 'pillow-rough.svg', 'chiếc gối', 140, 820, 800, 360, 0.4, 0.5, 'slide-in', { entryFrom: 'bottom' }),
      I('me-awake', 'me-tired.svg', 'người nằm mãi không ngủ được', 300, 480, 480, 480, 0.8, 0.5),
      P('replay-1', [[40, 120], [10, 60], [80, 10], [220, 10], [290, 60], [260, 120]], 90, 400, 300, 140, 1.8, 0.6, 'blue', 8, { arrowHead: true }),
      P('replay-2', [[260, 120], [290, 60], [220, 10], [80, 10], [10, 60], [40, 120]], 690, 400, 300, 140, 2.4, 0.6, 'blue', 8, { arrowHead: true }),
      T('replay', '“câu nói lúc sáng…”', 100, 1210, 860, 110, 3.0, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action', durationSec: 5.5,
    narration: narr.SC02, sourceIds: [], chapter: 'TIN NHẮN', cameraPreset: 'static',
    layers: [
      I('phone', 'phone-blank-rough.svg', 'điện thoại', 420, 380, 420, 798, 0.2, 0.5),
      S('bubble', 'rectangle', 485, 540, 290, 140, 0.8, 0.5, 'navy', 7, { zIndex: 5 }),
      T('msg', 'Ừ, để mai nhé.', 495, 565, 270, 90, 1.2, 0.4, 'body', 'navy'),
      T('seen', 'Đã xem', 485, 710, 290, 50, 2.0, 0.3, 'label', 'secondary'),
      I('me-worry', 'me-concernedFear.svg', 'người lo lắng nhìn tin nhắn', 20, 860, 420, 420, 2.4, 0.5, 'slide-in', { entryFrom: 'left' }),
      T('wrong', 'Mình đã làm gì sai?', 100, 240, 860, 110, 3.6, 1.2, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC04', template: 'photo-callout', beat: 'story', visualRecipe: 'collage-build', durationSec: 5,
    narration: narr.SC03, sourceIds: [], chapter: 'GIẢ THUYẾT', cameraPreset: 'slow-pan-left',
    layers: [
      T('guess-a', 'Họ giận mình?', 100, 240, 860, 110, 0.2, 0.9, 'handwritten', 'red'),
      T('guess-b', 'Mình nói gì kỳ?', 100, 380, 860, 110, 1.3, 0.9, 'handwritten', 'navy'),
      I('me-spin', 'me-concerned.svg', 'người đầy giả thuyết', 290, 540, 500, 500, 0.6, 0.5),
      P('spin', [[80, 300], [20, 160], [140, 30], [400, 10], [600, 80], [640, 260], [520, 400], [300, 420]], 220, 520, 660, 440, 2.2, 1.0, 'red', 8, { arrowHead: true }),
      T('guess-c', 'Mọi người\nnghĩ xấu?', 100, 1070, 860, 220, 2.6, 1.0, 'handwritten'),
    ],
  },
  {
    id: 'SC05', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build', durationSec: 6,
    narration: narr.SC04, sourceIds: RUMINATION, chapter: 'VÒNG LẶP', cameraPreset: 'static',
    layers: [
      TITLE('loop', 'Vòng lặp suy nghĩ'),
      S('n1', 'ellipse', 350, 400, 380, 170, 0.8, 0.5, 'navy', 7),
      T('t1', 'Sự việc', 370, 445, 340, 80, 1.1, 0.4, 'subhead', 'navy'),
      P('a12', [[10, 10], [130, 190]], 700, 560, 160, 210, 1.6, 0.5, 'blue', 8, { arrowHead: true }),
      S('n2', 'ellipse', 620, 760, 380, 170, 2.0, 0.5, 'red', 7),
      T('t2', 'Suy đoán', 640, 805, 340, 80, 2.3, 0.4, 'subhead', 'red'),
      P('a23', [[150, 30], [10, 30]], 460, 815, 160, 60, 2.8, 0.4, 'blue', 8, { arrowHead: true }),
      S('n3', 'ellipse', 80, 760, 380, 170, 3.1, 0.5, 'navy', 7),
      T('t3', 'Nghĩ lại', 100, 805, 340, 80, 3.4, 0.4, 'subhead', 'navy'),
      P('a31', [[40, 200], [130, 10]], 230, 550, 160, 220, 3.9, 0.5, 'blue', 8, { arrowHead: true }),
      T('stuck', 'Lặp lại, nhưng\nkhông tiến thêm', 100, 1000, 860, 230, 4.4, 1.2, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC06', template: 'chapter', beat: 'explanation', visualRecipe: 'whiteboard-draw', durationSec: 5.5,
    narration: narr.SC05, sourceIds: ['nolen-hoeksema-2008-rethinking-rumination'], chapter: 'GỌI TÊN', cameraPreset: 'slow-zoom-in',
    layers: [
      T('term', 'Suy nghĩ\nnhai lại', 100, 240, 860, 230, 0.2, 1.3, 'handwritten', 'red'),
      I('me-loop', 'me-tired.svg', 'người mắc trong vòng nghĩ', 340, 560, 400, 400, 1.2, 0.5),
      P('cycle', [[300, 10], [520, 60], [590, 240], [500, 420], [300, 470], [100, 420], [10, 240], [80, 60], [300, 10]], 240, 520, 600, 480, 1.8, 1.4, 'blue', 9),
      T('desc', 'Một ý nghĩ khó chịu\nquay lại nhiều lần', 100, 1040, 860, 150, 3.2, 0.6, 'subhead', 'ink'),
      T('en', '(rumination)', 100, 1220, 860, 50, 4.2, 0.4, 'label', 'secondary'),
    ],
  },
  {
    id: 'SC07', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build', durationSec: 5.5,
    narration: narr.SC06, sourceIds: ['watkins-2008-repetitive-thought'], chapter: 'HỮU ÍCH HAY VÒNG LẶP', cameraPreset: 'static',
    layers: [
      T('useful', 'Suy nghĩ hữu ích', 100, 250, 860, 90, 0.2, 0.5, 'subhead', 'navy'),
      P('stairs', [[10, 200], [170, 200], [170, 140], [330, 140], [330, 80], [490, 80], [490, 20], [660, 20]], 200, 360, 680, 220, 0.8, 1.0, 'blue', 9, { arrowHead: true }),
      T('next', '→ thấy bước tiếp theo', 100, 600, 860, 70, 1.8, 0.4, 'body', 'ink'),
      P('divider', [[10, 20], [760, 20]], 160, 700, 780, 40, 2.4, 0.4, 'secondary', 5),
      T('loopy', 'Vòng lặp', 100, 760, 860, 90, 2.6, 0.5, 'subhead', 'red'),
      P('loop-r', [[160, 10], [300, 80], [260, 200], [100, 210], [20, 100], [90, 20], [160, 10]], 380, 870, 320, 220, 3.0, 1.0, 'red', 9),
      T('old', '→ tua lại câu hỏi cũ', 100, 1120, 860, 70, 4.0, 0.4, 'body', 'ink'),
    ],
  },
  {
    id: 'SC08', template: 'cause-effect', beat: 'takeaway', visualRecipe: 'comparison-build', durationSec: 6,
    narration: narr.SC07, sourceIds: [], chapter: 'TÁCH SỰ THẬT', cameraPreset: 'static',
    layers: [
      T('know', 'ĐIỀU MÌNH BIẾT', 100, 250, 860, 50, 0.2, 0.4, 'label', 'navy'),
      S('know-box', 'rectangle', 90, 320, 900, 220, 0.5, 0.5, 'navy', 8),
      T('fact', 'Họ chưa trả lời.', 120, 370, 840, 120, 1.0, 0.9, 'handwritten', 'ink'),
      T('guess', 'ĐIỀU MÌNH ĐOÁN', 100, 600, 860, 50, 1.9, 0.4, 'label', 'red'),
      S('guess-box', 'rectangle', 90, 670, 900, 220, 2.1, 0.5, 'red', 8),
      T('guess-t', 'Họ ghét mình rồi.', 120, 720, 840, 120, 2.6, 0.9, 'handwritten', 'red'),
      P('strike', [[10, 40], [300, 30], [620, 45], [760, 30]], 160, 760, 780, 70, 3.8, 0.5, 'ink', 10, { zIndex: 40 }),
      T('not-same', 'Chưa trả lời ≠ ghét bạn', 100, 960, 860, 150, 4.4, 0.6, 'subhead', 'ink'),
    ],
  },
  {
    id: 'SC09', template: 'recap', beat: 'takeaway', visualRecipe: 'process-build', durationSec: 6,
    narration: narr.SC08, sourceIds: [], chapter: 'MỘT BƯỚC NHỎ', cameraPreset: 'slow-pan-right',
    layers: [
      TITLE('small', 'Thử một bước nhỏ'),
      I('notebook', 'notebook-rough.svg', 'sổ và bút', 80, 380, 320, 349, 0.5, 0.5),
      T('write', '1. Viết ra', 430, 440, 540, 80, 0.9, 0.4, 'subhead', 'navy', 'slide-in', { align: 'left', entryFrom: 'right' }),
      T('pick', '2. Chọn một việc nhỏ', 430, 560, 540, 150, 1.8, 0.4, 'subhead', 'navy', 'slide-in', { align: 'left', entryFrom: 'right' }),
      P('or', [[10, 20], [860, 20]], 100, 790, 880, 40, 2.8, 0.4, 'secondary', 5),
      T('not-yet', 'Chưa giải được?', 100, 860, 580, 80, 3.0, 0.4, 'subhead', 'red', 'pop-in', { align: 'left' }),
      I('sneaker', 'sneaker-rough.svg', 'giày đi bộ', 680, 830, 300, 185, 3.8, 0.5, 'slide-in', { entryFrom: 'right' }),
      T('walk', 'Đổi việc,\nđi bộ vài phút', 100, 1040, 860, 230, 4.2, 1.0, 'handwritten', 'ink'),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'handwrite', durationSec: 5.5,
    narration: narr.SC09, sourceIds: [], chapter: 'KẾT', cameraPreset: 'slow-zoom-in',
    layers: [
      T('no-need', 'Không cần giải hết\nmọi khả năng ngay', 100, 240, 860, 230, 0.2, 1.6, 'handwritten'),
      P('underline', [[10, 35], [200, 22], [410, 40], [760, 28]], 150, 490, 780, 70, 1.9, 0.6, 'red', 9),
      I('me-end', 'me-smile.svg', 'người nhẹ nhõm', 290, 580, 480, 480, 2.3, 0.5),
      T('ask', 'Bạn hay kẹt ở\nsuy nghĩ nào?', 100, 1080, 860, 150, 3.2, 0.6, 'subhead', 'navy'),
      T('brand', BRAND, 100, 1260, 860, 50, 4.4, 0.5, 'label', 'ink'),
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
const project = { ...src.project, brandLabel: BRAND, targetDurationSec: Math.round(estimate), ...(previous.project?.music ? { music: previous.project.music } : {}) };
fs.writeFileSync(outFile, JSON.stringify({ project, scenes }, null, 2) + '\n');
console.log(`Wrote ${path.relative(process.cwd(), outFile)}: ${scenes.length} scenes, ~${estimate.toFixed(1)}s planned`);
