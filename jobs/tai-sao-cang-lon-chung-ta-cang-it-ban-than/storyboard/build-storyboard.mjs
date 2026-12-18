#!/usr/bin/env node
// Builds video.json (1080x1920 facebook-reels) from the user's source storyboard
// (source-storyboard.json): narration is kept, the opening is split into a 0–2 s hook,
// layouts are re-laid for the vertical safe zone and stick figures become Open Peeps.
// Preserves audioPath/audioDurationSec for scenes whose id + narration are unchanged.
import fs from 'node:fs';
import path from 'node:path';

const slug = 'tai-sao-cang-lon-chung-ta-cang-it-ban-than';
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

const scenes = [
  {
    id: 'SC01', template: 'hook', beat: 'hook', visualRecipe: 'whiteboard-draw', durationSec: 2.5,
    narration: 'Càng lớn, sao mình càng ít bạn thân?', sourceIds: [], chapter: 'MỞ ĐẦU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('hook-q', 'Càng lớn,\ncàng ít bạn thân?', 100, 290, 860, 240, 0, 1.3, 'handwritten'),
      I('hook-face', 'ban-concerned.svg', 'người trẻ bối rối', 290, 640, 500, 500, 0.2, 0.6),
      P('hook-underline', [[10, 40], [200, 26], [420, 44], [590, 30]], 240, 545, 600, 70, 1.2, 0.7),
    ],
  },
  {
    id: 'SC02', template: 'chapter', beat: 'story', visualRecipe: 'collage-build', durationSec: 5.5,
    narration: narr.SC01, sourceIds: [], chapter: 'DANH BẠ', cameraPreset: 'static',
    layers: [
      T('coffee-q', 'Muốn rủ ai đi cà phê…', 100, 240, 860, 120, 0.2, 1.2, 'handwritten', 'red'),
      I('phone', 'phone-blank-rough.svg', 'điện thoại', 380, 420, 380, 722, 0.4, 0.6),
      T('contacts-title', 'DANH BẠ', 430, 530, 280, 50, 1.0, 0.4, 'label', 'navy'),
      T('contacts', 'An\nMinh\nHà\nTuấn\nLinh\n…', 450, 600, 240, 400, 1.4, 0.8, 'body', 'ink', 'slide-in', { entryFrom: 'bottom', align: 'left' }),
      I('scroller', 'ban-concerned.svg', 'người đang lướt danh bạ', 30, 880, 400, 400, 2.2, 0.6, 'slide-in', { entryFrom: 'left' }),
      T('unsure', '???', 780, 620, 240, 130, 3.6, 0.8, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC03', template: 'chapter', beat: 'story', visualRecipe: 'character-action', durationSec: 5,
    narration: narr.SC02, sourceIds: [], chapter: 'NGÀY TRƯỚC', cameraPreset: 'slow-pan-right',
    layers: [
      T('before', 'Ngày trước', 100, 240, 860, 110, 0.1, 0.8, 'handwritten'),
      I('friend-a', 'friend-a-smile.svg', 'bạn A', 40, 440, 340, 340, 0.6, 0.5),
      I('me-happy', 'ban-smileBig.svg', 'nhân vật chính vui vẻ', 370, 400, 340, 340, 1.0, 0.5),
      I('friend-c', 'friend-c-smile.svg', 'bạn C', 700, 440, 340, 340, 1.4, 0.5),
      T('routine', 'Tan học → đi ăn → đi chơi', 100, 840, 860, 150, 2.4, 0.6, 'subhead', 'navy', 'slide-in', { entryFrom: 'left' }),
      T('no-plan', 'Chẳng cần hẹn trước', 100, 1060, 860, 120, 3.4, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC04', template: 'comparison', beat: 'story', visualRecipe: 'comparison-build', durationSec: 5.5,
    narration: narr.SC03, sourceIds: [], chapter: 'BÂY GIỜ', cameraPreset: 'static',
    layers: [
      T('now', 'Bây giờ', 100, 240, 860, 110, 0.1, 0.7, 'handwritten'),
      I('busy', 'ban-tired.svg', 'người bận công việc', 60, 380, 260, 260, 0.6, 0.5, 'slide-in', { entryFrom: 'left' }),
      T('busy-label', 'Bận công việc', 360, 460, 600, 100, 0.9, 0.5, 'subhead', 'ink', 'pop-in', { align: 'left' }),
      I('family', 'friend-a-calm.svg', 'người có gia đình', 60, 650, 260, 260, 1.7, 0.5, 'slide-in', { entryFrom: 'left' }),
      T('family-label', 'Có gia đình', 360, 730, 600, 100, 2.0, 0.5, 'subhead', 'ink', 'pop-in', { align: 'left' }),
      I('moved', 'friend-c-smile.svg', 'người chuyển đi nơi khác', 60, 920, 260, 260, 2.7, 0.5, 'slide-in', { entryFrom: 'left' }),
      T('moved-label', 'Chuyển đi nơi khác', 360, 1000, 600, 100, 3.0, 0.5, 'subhead', 'ink', 'pop-in', { align: 'left' }),
      T('hard', 'Hẹn nhau cũng khó', 100, 1200, 860, 120, 4.0, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC05', template: 'timeline', beat: 'story', visualRecipe: 'handwrite', durationSec: 5.5,
    narration: narr.SC04, sourceIds: [], chapter: 'HÔM NÀO GẶP NHÉ', cameraPreset: 'slow-zoom-in',
    layers: [
      T('chat-still', 'Tin nhắn vẫn còn đó…', 100, 240, 860, 110, 0.1, 0.9, 'handwritten'),
      S('bubble-1', 'rectangle', 90, 400, 760, 150, 0.6, 0.6, 'navy'),
      T('chat-1', '“Hôm nào gặp nhé!”', 130, 430, 680, 90, 1.1, 0.4, 'subhead', 'navy'),
      S('bubble-2', 'rectangle', 230, 600, 760, 150, 1.8, 0.6, 'secondary'),
      T('chat-2', '“Tuần này mình bận mất rồi.”', 260, 640, 700, 70, 2.2, 0.4, 'body'),
      P('later-line', [[10, 40], [300, 40], [600, 40], [860, 40]], 100, 840, 880, 80, 3.0, 0.8, 'red', 8, { arrowHead: true }),
      T('later', 'tuần sau… tháng sau…', 100, 940, 860, 60, 3.4, 0.5, 'label', 'secondary'),
      T('fewer', 'Gặp nhau thưa dần', 100, 1090, 860, 120, 4.2, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC06', template: 'cause-effect', beat: 'explanation', visualRecipe: 'process-build', durationSec: 5.5,
    narration: narr.SC05, sourceIds: ['wrzus-2013-meta-analysis', 'huxhold-fiori-windsor-2022'], chapter: 'VÌ SAO?', cameraPreset: 'slow-zoom-in',
    layers: [
      T('not-love', 'Không hẳn là\nhết quý nhau', 100, 240, 860, 220, 0.1, 1.0, 'handwritten'),
      I('me-calm', 'ban-calm.svg', 'người trưởng thành giữa nhiều vai trò', 340, 560, 400, 400, 0.8, 0.5),
      T('role-work', 'CÔNG VIỆC', 50, 560, 280, 50, 2.0, 0.4, 'label', 'navy'),
      P('link-work', [[10, 10], [90, 60], [170, 110]], 190, 615, 180, 120, 2.2, 0.4, 'navy', 7),
      T('role-family', 'GIA ĐÌNH', 680, 560, 280, 50, 2.6, 0.4, 'label', 'red'),
      P('link-family', [[150, 10], [80, 60], [10, 110]], 700, 615, 160, 120, 2.8, 0.4, 'red', 7),
      T('role-health', 'SỨC KHỎE', 50, 950, 280, 50, 3.2, 0.4, 'label', 'blue'),
      P('link-health', [[10, 100], [90, 60], [170, 10]], 190, 860, 180, 110, 3.4, 0.4, 'blue', 7),
      I('time', 'hourglass-rough.svg', 'đồng hồ cát', 790, 860, 200, 260, 3.6, 0.5),
      T('limited', 'Thời gian, năng lượng\ncó hạn', 100, 1130, 860, 210, 4.2, 1.0, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC07', template: 'stat', beat: 'explanation', visualRecipe: 'whiteboard-draw', durationSec: 10,
    narration: narr.SC06, sourceIds: ['wrzus-2013-meta-analysis', 'huxhold-fiori-windsor-2022'], chapter: 'NGHIÊN CỨU', cameraPreset: 'slow-zoom-in',
    layers: [
      T('research', 'Nghiên cứu ghi nhận', 100, 240, 860, 110, 0.1, 0.9, 'handwritten'),
      // Wide network (left): many loose ties.
      P('wide-links', [[20, 60], [150, 170], [40, 290], [150, 170], [280, 60], [150, 170], [290, 300]], 90, 420, 320, 340, 0.8, 1.2, 'secondary', 5),
      ...[[90, 450], [360, 450], [90, 680], [370, 690], [220, 560]].map(([x, y], i) => S(`wide-${i}`, 'ellipse', x, y, 70, 70, 1.2 + i * 0.25, 0.4, i === 4 ? 'ink' : 'secondary', 6)),
      T('young', 'tuổi trẻ', 90, 780, 340, 50, 2.6, 0.4, 'label', 'secondary'),
      P('shrink', [[10, 30], [150, 30], [200, 30]], 450, 560, 220, 60, 3.2, 0.6, 'ink', 8, { arrowHead: true }),
      // Small close network (right): few strong ties.
      P('close-links', [[30, 170], [120, 30], [210, 170], [30, 170]], 720, 450, 250, 230, 3.8, 0.8, 'red', 10),
      ...[[720, 590], [810, 450], [900, 590]].map(([x, y], i) => S(`close-${i}`, 'ellipse', x, y, 80, 80, 4.2 + i * 0.25, 0.4, 'red', 9)),
      T('adult', 'trưởng thành', 620, 780, 340, 50, 5.0, 0.4, 'label', 'red'),
      T('finding', 'Mạng lưới bạn bè thu hẹp', 100, 860, 860, 150, 5.4, 0.6, 'subhead', 'navy'),
      T('cite', 'Wrzus 2013 · Huxhold 2022', 100, 1020, 860, 50, 5.8, 0.4, 'label', 'secondary', 'fade-in'),
      T('needs', 'Cần thời gian\n& sự quan tâm', 100, 1090, 860, 230, 7.2, 1.6, 'handwritten', 'red'),
    ],
  },
  {
    id: 'SC08', template: 'comparison', beat: 'takeaway', visualRecipe: 'collage-build', durationSec: 6.5,
    narration: narr.SC07, sourceIds: [], chapter: 'ĐỔI GÓC NHÌN', cameraPreset: 'slow-pan-left',
    layers: [
      T('choice', 'Thứ thay đổi là\ncách bạn chọn', 100, 240, 860, 220, 0.2, 1.5, 'handwritten'),
      I('me-smile', 'ban-smile.svg', 'nhân vật chính mỉm cười', 340, 560, 400, 400, 1.6, 0.5),
      I('close-a', 'friend-a-smile.svg', 'bạn thân A', 40, 620, 280, 280, 3.0, 0.5, 'slide-in', { entryFrom: 'left' }),
      I('close-b', 'friend-b-smile.svg', 'bạn thân B', 760, 620, 280, 280, 3.4, 0.5, 'slide-in', { entryFrom: 'right' }),
      P('bond', [[10, 110], [170, 20], [340, 0], [510, 20], [670, 110]], 200, 500, 680, 120, 4.0, 0.8, 'red', 9),
      T('who', 'Dành thời gian cho người quan trọng', 100, 1020, 860, 150, 4.8, 0.6, 'subhead', 'navy'),
    ],
  },
  {
    id: 'SC09', template: 'recap', beat: 'takeaway', visualRecipe: 'character-action', durationSec: 7,
    narration: narr.SC08, sourceIds: [], chapter: 'MỘT HÀNH ĐỘNG NHỎ', cameraPreset: 'slow-zoom-in',
    layers: [
      T('not-someday', 'Đừng chỉ nói\n“hôm nào”', 100, 240, 860, 210, 0.1, 1.0, 'handwritten'),
      I('phone-msg', 'phone-blank-rough.svg', 'điện thoại', 314, 470, 452, 860, 1.0, 0.6),
      S('msg-bubble', 'rectangle', 380, 640, 320, 160, 2.2, 0.5, 'navy', 7, { zIndex: 5 }),
      T('msg', 'Cuối tuần\ncà phê nhé?', 390, 650, 300, 140, 2.7, 0.4, 'body', 'navy'),
      S('reply-bubble', 'rectangle', 430, 860, 270, 100, 4.0, 0.5, 'red', 7, { zIndex: 5 }),
      T('reply', 'Được chứ!', 440, 875, 250, 70, 4.5, 0.4, 'body', 'red'),
      I('cup-left', 'coffee-cup-rough.svg', 'tách cà phê', 40, 1020, 230, 230, 5.2, 0.5),
      I('cup-right', 'coffee-cup-rough.svg', 'tách cà phê', 810, 1020, 230, 230, 5.6, 0.5),
    ],
  },
  {
    id: 'SC10', template: 'outro', beat: 'takeaway', visualRecipe: 'character-action', durationSec: 5,
    narration: narr.SC09, sourceIds: [], chapter: 'KẾT THÚC', cameraPreset: 'static',
    layers: [
      T('ask', 'Bạn còn giữ liên lạc\nvới người bạn cũ nào?', 100, 240, 860, 220, 0.1, 1.5, 'handwritten'),
      I('old-friend', 'friend-a-smile.svg', 'người bạn cũ', 130, 560, 380, 380, 1.0, 0.5, 'slide-in', { entryFrom: 'left' }),
      I('me-end', 'ban-smileBig.svg', 'nhân vật chính', 570, 560, 380, 380, 1.3, 0.5, 'slide-in', { entryFrom: 'right' }),
      I('cup-end', 'coffee-cup-rough.svg', 'tách cà phê', 415, 880, 250, 250, 2.2, 0.5),
      T('comment', 'Kể ở phần bình luận nhé', 100, 1150, 860, 90, 3.0, 0.5, 'subhead', 'navy'),
      T('brand', src.project.brandLabel || 'HIỂU MÌNH MỖI NGÀY', 100, 1260, 860, 50, 3.8, 0.5, 'label', 'ink'),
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
