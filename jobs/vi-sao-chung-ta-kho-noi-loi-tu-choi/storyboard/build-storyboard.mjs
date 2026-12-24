#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept except for the marked swap() edits and the comment invitation, a 0–2 s
// hook is added in front, layouts are re-laid for the vertical safe zone and boxes/stick figures become
// Open Peeps + roughened job SVGs. Every layer starts on a narration phrase (cue).
// Run again after generate-voiceover: scene length then follows the measured audio.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'vi-sao-chung-ta-kho-noi-loi-tu-choi';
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

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'character-action',
    // The source hook's second sentence, shortened to fit 0–2 s.
    narration: 'Sao một tiếng “không” lại khó đến thế?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-q', 'Sao một tiếng “không”\nlại khó đến thế?', 90, 232, 900, 280, 0, 0.8, 'handwritten', 'ink', 'hold'),
      I('hook-an', 'an-tired.svg', 'An khó xử', 100, 800, 480, 480, 0, 0.35, 'float'),
      I('hook-bubble', 'bubble-say-rough.svg', 'bong bóng lời nói', 490, 540, 450, 338, 0.1, 0.35),
      T('hook-no', 'Không…', 510, 590, 410, 140, '“không”', 0.4, 'headline', 'red'),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'character-action',
    // First sentence of the source hook; its question moved to SC01.
    narration: swap(narr.SC01, ' Vì sao một tiếng “không” lại khó đến thế?', ''),
    sourceIds: [], chapter: 'MIỆNG NÓI, LÒNG NGHĨ', cameraPreset: 'static',
    layers: [
      TITLE('split', 'Miệng nói, lòng nghĩ', 0, 0.8, 'navy'),
      I('an-fake', 'an-smileBig.svg', 'An cười gượng', 320, 850, 440, 440, 0.2, 0.4),
      I('say', 'bubble-say-r-rough.svg', 'lời nói ra', 90, 420, 430, 323, 'miệng nói'),
      T('say-text', 'Được thôi!', 105, 465, 400, 130, '“được thôi”', 0.4, 'subhead', 'navy'),
      I('think', 'cloud-think-rough.svg', 'điều nghĩ trong đầu', 540, 420, 430, 332, 'trong khi'),
      T('think-text', 'Không\nmuốn!', 560, 445, 390, 190, 'trong đầu', 0.4, 'subhead', 'red'),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action',
    narration: narr.SC02, sourceIds: [], chapter: 'CÂU CHUYỆN CỦA AN', cameraPreset: 'static',
    layers: [
      TITLE('an-name', 'Đây là An', 0, 0.7),
      I('an', 'an-tired.svg', 'An sau một ngày làm việc dài', 90, 700, 370, 370, 0.2, 0.4),
      I('home', 'house-rough.svg', 'ngôi nhà An muốn về', 140, 400, 260, 260, 'về nhà'),
      I('colleague', 'peer-a.svg', 'đồng nghiệp', 590, 700, 370, 370, 'đồng nghiệp', 0.4),
      I('ask-bubble', 'bubble-say-r-rough.svg', 'lời nhờ vả', 530, 390, 420, 315, 'nhờ An'),
      T('ask-text', 'Giúp mình\nviệc này nhé?', 545, 420, 390, 170, 'nhận thêm', 0.4, 'body', 'ink'),
      I('work', 'paper-stack-rough.svg', 'chồng việc gấp', 440, 915, 185, 154, 'việc gấp', 0.4, 'slide-in', { entryFrom: 'right', zIndex: 5 }),
      T('yes', '“Được, để mình làm.”', 100, 1140, 860, 146, '“Được', 0.8, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC04', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build',
    narration: narr.SC03, sourceIds: ['givi-kirk-2023'], chapter: 'NỖI SỢ ĐẰNG SAU TIẾNG KHÔNG', cameraPreset: 'static',
    layers: [
      TITLE('fear', 'Ta sợ điều gì?', 0, 0.7),
      I('an-fear', 'an-concerned.svg', 'An lo lắng', 365, 870, 350, 350, 0.2, 0.4),
      I('c1', 'cloud-plain-rough.svg', 'nỗi lo thứ nhất', 80, 390, 440, 280, 'người kia'),
      T('c1-text', 'Thất vọng?', 110, 465, 380, 110, 'thất vọng', 0.4, 'subhead', 'navy'),
      I('c2', 'cloud-plain-rough.svg', 'nỗi lo thứ hai', 545, 390, 440, 280, 'khó chịu'),
      T('c2-text', 'Khó chịu?', 575, 465, 380, 110, 'khó chịu', 0.4, 'subhead', 'navy'),
      I('c3', 'cloud-think-rough.svg', 'nỗi lo thứ ba', 320, 610, 440, 340, 'hoặc nghĩ'),
      T('c3-text', 'Ích kỷ?', 350, 685, 380, 110, 'mình ích', 0.4, 'subhead', 'red'),
      T('only-guess', 'Mới chỉ là dự đoán', 100, 1205, 860, 146, 'trước cả', 0.8, 'handwritten', 'blue'),
    ],
  },
  {
    id: 'SC05', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build',
    narration: narr.SC04, sourceIds: ['flynn-lake-2008'], chapter: 'TRÁNH KHÓ XỬ TRƯỚC MẮT', cameraPreset: 'static',
    layers: [
      TITLE('avoid', 'Tránh khó xử', 'tránh một', 0.7),
      I('an-no', 'an-concerned.svg', 'An khi phải từ chối', 90, 810, 320, 320, 0.1, 0.4),
      I('an-yes', 'an-smile.svg', 'An khi đồng ý nhanh', 90, 420, 320, 320, 'Đồng ý', 0.4),
      T('yes-label', 'Đồng ý', 430, 460, 520, 120, 'Đồng ý', 0.4, 'headline', 'blue'),
      T('yes-sub', 'Êm ngay lúc đó', 430, 590, 520, 80, 'êm ái', 0.4, 'subhead', 'ink'),
      P('divider', [[10, 20], [210, 30], [430, 14], [640, 28], [850, 18]], 110, 755, 860, 45, 'còn lời', 0.5, 'navy', 7),
      T('no-label', 'Từ chối', 430, 850, 520, 120, 'từ chối', 0.4, 'headline', 'red'),
      T('no-sub', 'Ngượng lúc đầu', 430, 980, 520, 80, 'sự không', 0.4, 'subhead', 'ink'),
      T('short', 'Dễ chịu trước mắt', 100, 1175, 860, 146, 'ngay lúc', 0.6, 'handwritten', 'navy'),
    ],
  },
  {
    id: 'SC06', template: 'cause-effect', beat: 'explanation', visualRecipe: 'collage-build',
    narration: narr.SC05, sourceIds: [], chapter: 'CÁI GIÁ CỦA MỌI LỜI ĐỒNG Ý', cameraPreset: 'static',
    layers: [
      TITLE('cost', 'Cái giá của “được”', 0, 0.8),
      I('an-over', 'an-tired.svg', 'An quá tải', 340, 720, 400, 400, 0.2, 0.4),
      I('stack-1', 'paper-stack-rough.svg', 'việc nhận thêm', 80, 910, 250, 208, 'nhận thêm'),
      I('time', 'hourglass-rough.svg', 'thời gian cạn dần', 190, 400, 220, 270, 'thời gian'),
      I('energy', 'battery-low-rough.svg', 'năng lượng sắp cạn', 590, 470, 300, 158, 'năng lượng'),
      I('stack-2', 'paper-stack-rough.svg', 'thêm một chồng việc', 80, 725, 250, 208, 'Những lời', 0.45, 'pop-in', { zIndex: 4 }),
      I('stack-3', 'paper-stack-rough.svg', 'việc tiếp tục dồn lại', 730, 910, 240, 200, 'cộng dồn'),
      T('resent', 'Âm thầm khó chịu', 100, 1160, 860, 146, 'âm thầm', 0.8, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC07', template: 'comparison', beat: 'explanation', visualRecipe: 'comparison-build',
    // "Nói không không đồng nghĩa" stumbles when read aloud.
    narration: swap(narr.SC06, 'Nói không không đồng nghĩa', 'Từ chối không đồng nghĩa'),
    sourceIds: ['psychology-today-assertiveness'], chapter: 'TỪ CHỐI KHÔNG PHẢI VÔ TÂM', cameraPreset: 'static',
    layers: [
      TITLE('not-cold', 'Không phải vô tâm', 0, 0.8, 'red'),
      I('balance', 'balance-rough.svg', 'chiếc cân', 170, 420, 740, 507, 0.2, 0.4),
      I('heart-me', 'heart-blue-rough.svg', 'nhu cầu của mình', 237, 625, 140, 131, 'nhu cầu', 0.4, 'pop-in', { zIndex: 5 }),
      T('me-label', 'Nhu cầu\ncủa mình', 100, 850, 330, 140, 'rõ ràng', 0.4, 'body', 'blue'),
      I('heart-them', 'heart-red-rough.svg', 'tôn trọng người khác', 703, 625, 140, 131, 'tôn trọng', 0.4, 'pop-in', { zIndex: 5 }),
      T('them-label', 'Tôn trọng\nngười kia', 650, 850, 310, 140, 'người đối', 0.4, 'body', 'red'),
      I('an-choose', 'an-calm.svg', 'An lựa chọn', 425, 960, 230, 230, 'Điều cần', 0.4),
      T('aware', 'Lựa chọn có ý thức', 100, 1195, 860, 146, 'lựa chọn', 0.8, 'handwritten', 'navy'),
    ],
  },
  {
    id: 'SC08', template: 'quote', beat: 'explanation', visualRecipe: 'handwrite',
    // Full stops moved outside the quotes so captions break between the sample line and the next sentence.
    narration: swap(swap(narr.SC07, 'trả lời nhé.”', 'trả lời nhé”.'), 'lần này.”', 'lần này”.'),
    sourceIds: ['mayo-assertive'], chapter: 'CÓ THỂ NÓI THẾ NÀO?', cameraPreset: 'static',
    layers: [
      TITLE('try', 'Thử nói thế này', 0, 0.8),
      I('an-say-1', 'an-explaining.svg', 'An nói câu thứ nhất', 80, 450, 270, 270, 0.2, 0.4),
      I('b1', 'bubble-wide-l-rough.svg', 'câu trả lời thứ nhất', 360, 420, 610, 277, '“Để mình'),
      T('b1-text', 'Để mình xem\nlại lịch nhé', 425, 455, 520, 205, 'xem lại', 0.4, 'subhead', 'navy'),
      I('an-say-2', 'an-calm.svg', 'An nói câu thứ hai', 710, 830, 260, 260, 'Nếu không', 0.4),
      I('b2', 'bubble-wide-r-rough.svg', 'câu trả lời thứ hai', 90, 800, 610, 277, '“Mình không'),
      T('b2-text', 'Mình không thể\nnhận lần này', 115, 835, 520, 205, 'thể nhận việc', 0.4, 'subhead', 'red'),
      T('short', 'Ngắn gọn, rõ ràng', 100, 1165, 860, 146, 'Ngắn gọn', 0.8, 'handwritten', 'blue'),
    ],
  },
  {
    id: 'SC09', template: 'timeline', beat: 'explanation', visualRecipe: 'timeline-draw',
    narration: narr.SC08, sourceIds: ['mayo-assertive'], chapter: 'TẬP TỪ NHỮNG ĐIỀU NHỎ', cameraPreset: 'static',
    layers: [
      TITLE('small', 'Tập từ việc nhỏ', 0, 0.8),
      P('steps', [[30, 10], [40, 220], [30, 480]], 185, 440, 70, 500, 0.4, 1.2, 'navy', 9),
      I('s1', 'pause-rough.svg', 'dừng một nhịp', 120, 400, 200, 200, 'Dừng một'),
      T('s1-text', 'Dừng một nhịp', 350, 445, 610, 100, 'Dừng một', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      I('s2', 'calendar-rough.svg', 'kiểm tra lịch', 120, 650, 200, 200, 'kiểm tra'),
      T('s2-text', 'Kiểm tra thời gian', 350, 700, 610, 100, 'thời gian', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      I('s3', 'answer-clear-rough.svg', 'trả lời rõ ràng', 115, 905, 215, 190, 'trả lời'),
      T('s3-text', 'Trả lời thật rõ', 350, 945, 610, 100, 'thật rõ', 0.4, 'subhead', 'ink', 'slide-in', { align: 'left', entryFrom: 'left' }),
      T('not-all', 'Không cần từ chối\nmọi thứ', 330, 1110, 630, 200, 'không cần', 0.5, 'subhead', 'blue'),
      I('an-ok', 'an-smile.svg', 'An nhẹ nhõm', 105, 1105, 230, 230, 'Bạn không', 0.4),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'character-action',
    // "khó nói không nhất" is ambiguous when heard; the title's word is used instead.
    narration: `${swap(narr.SC09, 'khó nói không nhất', 'khó từ chối nhất')} Chia sẻ ở phần bình luận nhé!`,
    sourceIds: [], chapter: 'KẾT', cameraPreset: 'slow-zoom-in',
    layers: [
      TITLE('right-time', 'Từ chối đúng lúc', 0, 0.8),
      I('an-end', 'an-smile.svg', 'An mỉm cười', 370, 385, 330, 330, 0.1, 0.4),
      I('not-bad', 'heart-red-rough.svg', 'vẫn là người tử tế', 150, 748, 165, 155, 'người xấu', 0.4),
      I('promise', 'notebook-rough.svg', 'lời hứa với những việc làm được', 437, 725, 205, 201, 'giữ lời', 0.4),
      I('kept', 'day-done-rough.svg', 'việc thật sự làm được', 755, 740, 170, 170, 'thật sự', 0.4),
      T('ask', 'Điều gì khiến bạn\nkhó từ chối nhất?', 100, 955, 860, 150, 'điều gì', 0.5, 'subhead', 'red'),
      I('bubble', 'comment-bubble-rough.svg', 'bong bóng bình luận', 75, 1130, 145, 126, 'khó từ', 0.4),
      T('invite', 'Chia sẻ nhé!', 225, 1122, 640, 140, 'Chia sẻ', 0.6, 'handwritten', 'navy'),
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
