// Builds storyboard/video.json for this job from compact scene definitions.
// Usage: node jobs/cai-chet-khong-ai-doan-truoc-cua-de-che-nokia/storyboard/build-storyboard.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyHandDrawn } from './hand-drawn-assets.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const slug = 'cai-chet-khong-ai-doan-truoc-cua-de-che-nokia';
const A = (name) => `jobs/${slug}/assets/${name}`;
const r2 = (n) => Math.round(n * 100) / 100;

// Silent-preview estimate; real per-scene TTS durations replace this when generated.
const estimate = (text) => {
  const syllables = text.split(/\s+/).filter(Boolean).length;
  return r2(Math.max(5, Math.min(28, syllables / 3.6 + 0.9)));
};

let DUR = 8;
const at = (f, d) => {
  const s = r2(Math.min(f * DUR, DUR - d - 0.1));
  return { startSec: Math.max(0, s), durationSec: d };
};
const img = (id, a, x, y, w, h, f, action = 'pop-in', o = {}) => ({
  id, kind: 'image', src: A(a), alt: o.alt || a.replace('.svg', '').replace(/-/g, ' '), x, y, width: w, height: h,
  ...at(f, o.d ?? (action === 'slide-in' ? 0.6 : 0.5)), action, fit: 'contain',
  ...(o.from ? { entryFrom: o.from } : {}), ...(o.rot ? { rotation: o.rot } : {}), zIndex: o.z ?? 2,
});
const txt = (id, text, styleToken, textColor, x, y, w, h, f, action = 'handwrite', o = {}) => (action === 'handwrite' && styleToken !== 'handwritten' ? (action = 'wipe-reveal') : 0, {
  id, kind: 'text', text, styleToken, textColor, align: o.align || 'left', x, y, width: w, height: h,
  ...at(f, o.d ?? (action === 'handwrite' ? r2(Math.min(2.2, 0.5 + text.length * 0.045)) : action === 'counter' ? 1.2 : 0.5)), action,
  ...(o.from ? { entryFrom: o.from } : {}), zIndex: o.z ?? 5,
});
const pth = (id, pts, f, color = 'red', sw = 8, arrowHead = false, o = {}) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const pad = 30;
  const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad);
  const w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
  return {
    id, kind: 'path', x: x0, y: y0, width: w, height: h, ...at(f, o.d ?? 0.9),
    points: pts.map(([x, y]) => ({ x: r2(x - x0), y: r2(y - y0) })), strokeColor: color, strokeWidth: sw, arrowHead,
    action: 'draw-on', ...(o.hand === false ? { showHand: false } : {}), zIndex: o.z ?? 4,
  };
};
const arrow = (id, x1, y1, x2, y2, f, color = 'red', bend = 40, o = {}) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  return pth(id, [[x1, y1], [mx - (dy / len) * bend, my + (dx / len) * bend], [x2, y2]], f, color, o.sw ?? 8, true, o);
};
const under = (id, x, y, w, f, color = 'red', o = {}) =>
  pth(id, [[x, y], [x + w * 0.35, y - 8], [x + w * 0.7, y + 5], [x + w, y - 6]], f, color, o.sw ?? 9, false, { d: 0.7, ...o });
const shp = (id, shape, x, y, w, h, f, color = 'red', o = {}) => ({
  id, kind: 'shape', shape, x, y, width: w, height: h, ...at(f, o.d ?? 0.8), strokeColor: color, strokeWidth: o.sw ?? 8,
  ...(o.fill ? { fillColor: o.fill } : {}), ...(o.rot ? { rotation: o.rot } : {}), action: o.action || 'draw-on', ...(o.hand === false ? { showHand: false } : {}), zIndex: o.z ?? 3,
});

const S = [];
const scene = (template, visualRecipe, chapter, narration, sourceIds, layersFn, cameraPreset = 'static') => {
  DUR = estimate(narration);
  S.push({ template, visualRecipe, chapter, narration, sourceIds, durationSec: DUR, cameraPreset, layers: layersFn() });
};

// ───────────── MỞ ĐẦU ─────────────
// Hook (see .claude/skills/explainer-video/references/hook-and-ending.md):
// shock (strongest verified contrast) → popular belief → concrete clue → promise. ≤ 30 s.
let C = 'MỞ ĐẦU';
scene('hook', 'animated-stat', C,
  'Năm 2000, Nokia là công ty giá trị nhất châu Âu: hơn 300 tỉ euro. Mười ba năm sau, mảng điện thoại của họ bị bán với giá 5,44 tỉ, chưa bằng hai phần trăm.',
  ['N04', 'N14'], () => [
    img('money', 'money-stack.svg', 1200, 110, 520, 390, 0.0, 'pop-in'),
    txt('y1', 'Năm 2000', 'handwritten', 'secondary', 160, 150, 500, 80, 0.02),
    txt('n', '300', 'number', 'navy', 150, 240, 420, 190, 0.06, 'counter'),
    txt('u', 'tỉ €', 'headline', 'navy', 560, 330, 300, 90, 0.12, 'pop-in'),
    txt('l1', 'công ty giá trị nhất châu Âu', 'subhead', 'ink', 160, 450, 820, 70, 0.2, 'slide-in', { from: 'left' }),
    arrow('drop', 1460, 520, 1440, 640, 0.48, 'red', 20),
    img('tag', 'price-tag.svg', 1120, 560, 680, 510, 0.55, 'slide-in', { from: 'right' }),
    txt('price', '5,44 tỉ €', 'headline', 'navy', 1250, 776, 340, 90, 0.62, 'pop-in', { z: 6, align: 'center' }),
    txt('y2', '2013: chỉ mảng điện thoại', 'handwritten', 'secondary', 160, 640, 760, 80, 0.6),
    txt('pct', '< 2%', 'number', 'red', 150, 740, 520, 190, 0.85, 'pop-in'),
  ]);
scene('hook', 'whiteboard-draw', C,
  'Nhiều người nghĩ câu trả lời rất đơn giản: iPhone đã giết Nokia.',
  ['N08'], () => [
    img('nokia', 'candybar-phone.svg', 330, 200, 360, 650, 0.02, 'slide-in', { from: 'left' }),
    img('touch', 'touch-phone.svg', 1230, 200, 360, 650, 0.1, 'slide-in', { from: 'right' }),
    arrow('kill', 1180, 520, 760, 520, 0.3, 'red', 30),
    txt('q', '“iPhone giết Nokia?”', 'headline', 'ink', 560, 80, 820, 90, 0.45, 'handwrite', { align: 'center' }),
    shp('x', 'circle', 860, 180, 220, 220, 0.7, 'red', { sw: 10 }),
    txt('no', 'thật sao?', 'handwritten', 'red', 820, 400, 300, 80, 0.8, 'handwrite', { align: 'center' }),
  ]);
scene('hook', 'character-action', C,
  'Nhưng hai nhà nghiên cứu đã phỏng vấn 76 người trong cuộc, và tìm ra một thủ phạm khác: nỗi sợ khiến tin xấu không lên tới lãnh đạo.',
  ['N09'], () => [
    txt('n', '76', 'number', 'red', 150, 150, 320, 190, 0.02, 'counter'),
    txt('who', 'người trong cuộc', 'handwritten', 'secondary', 160, 350, 600, 80, 0.15),
    img('mgr', 'manager-fear.svg', 200, 600, 420, 420, 0.35, 'pop-in', { alt: 'quản lý sợ hãi' }),
    img('boss', 'leader-smile.svg', 1460, 110, 380, 380, 0.45, 'pop-in', { alt: 'lãnh đạo' }),
    arrow('up', 660, 800, 1430, 360, 0.55, 'navy', 40),
    txt('bad', 'tin xấu', 'handwritten', 'red', 760, 760, 300, 80, 0.6),
    shp('cut', 'line', 990, 520, 120, 120, 0.72, 'red', { sw: 12, hand: false, rot: 45 }),
    txt('k', 'thủ phạm: nỗi sợ', 'headline', 'red', 600, 140, 800, 90, 0.85, 'pop-in'),
  ]);
scene('hook', 'process-build', C,
  'Trong video này, bạn sẽ thấy Nokia đã thắng ra sao, iPhone đổi luật chơi thế nào, và căn bệnh nào khiến đế chế tự sụp đổ.',
  [], () => [
    txt('t', 'Bạn sẽ thấy…', 'handwritten', 'secondary', 160, 120, 700, 80, 0.02),
    img('crown', 'crown.svg', 170, 300, 440, 330, 0.12, 'pop-in'),
    txt('a', 'Nokia thắng ra sao', 'subhead', 'ink', 150, 700, 520, 70, 0.22, 'slide-in', { from: 'bottom' }),
    img('touch', 'touch-phone.svg', 860, 250, 230, 410, 0.38, 'pop-in'),
    txt('b', 'luật chơi mới', 'subhead', 'ink', 760, 700, 440, 70, 0.48, 'slide-in', { from: 'bottom' }),
    img('berg', 'iceberg.svg', 1320, 250, 480, 420, 0.62, 'pop-in'),
    txt('c', 'căn bệnh bên trong', 'subhead', 'red', 1320, 700, 520, 70, 0.74, 'slide-in', { from: 'bottom' }),
    under('u', 1320, 790, 480, 0.86),
  ]);

// ───────────── TỪ GIẤY ĐẾN ĐIỆN THOẠI ─────────────
C = 'TỪ GIẤY ĐẾN ĐIỆN THOẠI';
scene('chapter', 'handwrite', C,
  'Để hiểu cú sụp đổ, phải quay về điểm khởi đầu. Và khởi đầu của Nokia không hề liên quan đến điện thoại.',
  [], () => [
    txt('ch', 'Chương 1', 'label', 'red', 160, 300, 400, 40, 0.02, 'pop-in'),
    txt('t', 'Từ giấy đến điện thoại', 'display', 'ink', 150, 360, 1300, 300, 0.1),
    under('u', 160, 700, 900, 0.45),
    img('roll', 'paper-roll.svg', 1300, 560, 480, 360, 0.6, 'pop-in'),
  ]);
scene('photo-callout', 'cutout-reveal', C,
  'Năm 1865, kỹ sư Fredrik Idestam mở một xưởng bột giấy bên ghềnh nước gần thành phố Tampere, Phần Lan.',
  ['N01'], () => [
    img('mill', 'paper-mill.svg', 820, 160, 960, 720, 0.02, 'slide-in', { from: 'right', alt: 'Minh họa xưởng bột giấy thế kỷ 19' }),
    txt('y', '1865', 'number', 'navy', 140, 220, 520, 170, 0.15, 'pop-in'),
    txt('who', 'Fredrik Idestam', 'subhead', 'ink', 150, 430, 600, 60, 0.4, 'slide-in', { from: 'left' }),
    txt('what', 'xưởng bột giấy · Tampere', 'handwritten', 'secondary', 150, 510, 700, 80, 0.55),
    img('flag', 'finland-flag.svg', 160, 650, 300, 185, 0.75, 'pop-in', { alt: 'Cờ Phần Lan' }),
  ]);
scene('photo-callout', 'map-draw', C,
  'Ba năm sau, ông dựng xưởng thứ hai bên dòng sông Nokianvirta, nơi có sức nước mạnh hơn. Cái tên Nokia bắt nguồn từ đó.',
  ['N01'], () => [
    pth('river', [[80, 700], [400, 640], [720, 720], [1050, 650], [1400, 720], [1840, 660]], 0.02, 'blue', 18, false, { d: 1.4 }),
    img('mill', 'paper-mill.svg', 620, 250, 560, 420, 0.25, 'pop-in'),
    txt('river-name', 'sông Nokianvirta', 'handwritten', 'blue', 1250, 760, 560, 80, 0.4),
    arrow('a', 1100, 230, 900, 300, 0.6, 'red', 30),
    txt('name', 'NOKIA', 'display', 'red', 1150, 80, 620, 160, 0.7, 'pop-in'),
  ]);
scene('timeline', 'collage-build', C,
  'Năm 1967, Nokia sáp nhập với một công ty cao su và một công ty cáp. Tập đoàn mới làm đủ thứ: giấy, lốp xe, ủng cao su và dây cáp.',
  ['N02'], () => [
    txt('y', '1967', 'headline', 'navy', 150, 110, 400, 90, 0.02, 'pop-in'),
    txt('t', 'ba công ty thành một', 'handwritten', 'secondary', 150, 210, 700, 80, 0.1),
    img('roll', 'paper-roll.svg', 120, 420, 420, 315, 0.35, 'pop-in'),
    img('tire', 'tire.svg', 560, 400, 420, 315, 0.5, 'pop-in'),
    img('boot', 'rubber-boot.svg', 1000, 400, 420, 315, 0.62, 'pop-in'),
    img('cable', 'cable-reel.svg', 1440, 400, 420, 315, 0.74, 'pop-in'),
    under('u', 160, 800, 1600, 0.85, 'yellow', { sw: 12 }),
  ]);
scene('cause-effect', 'process-build', C,
  'Điều đáng nhớ nhất ở giai đoạn này không phải sản phẩm, mà là một thói quen: Nokia sẵn sàng bỏ ngành cũ để lao vào ngành mới.',
  ['N02'], () => [
    img('boot', 'rubber-boot.svg', 140, 330, 480, 360, 0.05, 'pop-in'),
    arrow('a', 660, 520, 1180, 520, 0.3, 'red', -50, { d: 1.1 }),
    img('tower', 'cell-tower.svg', 1240, 150, 520, 600, 0.45, 'slide-in', { from: 'right' }),
    txt('k', 'thói quen “lột xác”', 'headline', 'ink', 560, 760, 900, 90, 0.6, 'handwrite', { align: 'center' }),
  ]);
scene('cause-effect', 'process-build', C,
  'Đầu thập niên 1990, Nokia làm điều táo bạo nhất: bán dần các mảng truyền thống và dồn toàn lực vào viễn thông, đúng lúc mạng di động GSM bùng nổ.',
  ['N01'], () => [
    img('gears', 'factory-gears.svg', 120, 380, 520, 390, 0.03, 'pop-in'),
    shp('cross', 'line', 140, 560, 480, 40, 0.2, 'red', { sw: 12, hand: false, rot: 0 }),
    img('brick', 'brick-phone.svg', 860, 230, 330, 580, 0.35, 'slide-in', { from: 'bottom' }),
    img('tower', 'cell-tower.svg', 1300, 180, 520, 620, 0.5, 'pop-in'),
    txt('g', 'GSM', 'display', 'blue', 1330, 800, 500, 160, 0.68, 'pop-in'),
    txt('y', 'đầu thập niên 1990', 'handwritten', 'secondary', 140, 160, 700, 80, 0.12),
  ]);

// ───────────── ĐẾ CHẾ ĐỈNH CAO ─────────────
C = 'ĐẾ CHẾ ĐỈNH CAO';
scene('stat', 'animated-stat', C,
  'Năm 1998, Nokia vượt Motorola để trở thành hãng điện thoại lớn nhất thế giới, và giữ ngôi vị đó suốt mười bốn năm.',
  ['N03'], () => [
    img('crown', 'crown.svg', 1080, 160, 680, 510, 0.03, 'scale-in'),
    txt('y', '1998', 'headline', 'navy', 150, 160, 500, 90, 0.08, 'pop-in'),
    txt('t', 'số 1 thế giới', 'handwritten', 'ink', 150, 260, 700, 80, 0.2),
    txt('n', '14', 'number', 'red', 140, 420, 360, 190, 0.5, 'counter'),
    txt('nl', 'năm liên tiếp', 'subhead', 'ink', 460, 500, 520, 70, 0.62, 'slide-in', { from: 'left' }),
    under('u', 150, 640, 700, 0.8),
  ]);
scene('stat', 'animated-stat', C,
  'Những chiếc máy như Nokia 1100 bán ra khoảng 250 triệu chiếc, trở thành điện thoại bán chạy nhất mọi thời đại.',
  ['N05'], () => [
    img('phone', 'candybar-phone.svg', 260, 160, 420, 760, 0.02, 'slide-in', { from: 'bottom' }),
    txt('m', 'Nokia 1100', 'subhead', 'ink', 880, 200, 600, 60, 0.12, 'slide-in', { from: 'right' }),
    txt('n', '250', 'number', 'red', 870, 300, 460, 190, 0.3, 'counter'),
    txt('u2', 'triệu chiếc', 'headline', 'ink', 1300, 370, 520, 90, 0.48, 'pop-in'),
    txt('k', 'bán chạy nhất mọi thời đại', 'handwritten', 'navy', 880, 560, 900, 80, 0.65),
    under('u', 885, 660, 820, 0.85, 'yellow', { sw: 12 }),
  ]);
scene('photo-callout', 'character-action', C,
  'Ở Việt Nam, rất nhiều người có chiếc điện thoại đầu tiên là một chiếc Nokia: pin trâu, bền bỉ, rơi không vỡ, và trò chơi rắn săn mồi quen thuộc.',
  [], () => [
    img('phone', 'candybar-phone.svg', 760, 120, 440, 800, 0.02, 'pop-in', { d: 0.6 }),
    txt('a', 'pin trâu', 'handwritten', 'navy', 180, 230, 460, 80, 0.2),
    arrow('aa', 560, 280, 770, 360, 0.26, 'navy', 30, { d: 0.6 }),
    txt('c', 'rắn săn mồi', 'handwritten', 'ink', 1310, 180, 520, 80, 0.4),
    arrow('cc', 1310, 240, 1140, 320, 0.46, 'ink', -20, { d: 0.6 }),
    txt('b', 'rơi không vỡ', 'handwritten', 'red', 1310, 700, 520, 80, 0.62),
    arrow('bb', 1310, 740, 1180, 800, 0.68, 'red', 20, { d: 0.6 }),
  ]);
scene('stat', 'animated-stat', C,
  'Năm 2000, giá trị vốn hóa của Nokia có lúc vượt 300 tỉ euro, biến nó thành công ty giá trị nhất châu Âu.',
  ['N04'], () => [
    img('money', 'money-stack.svg', 1080, 240, 700, 525, 0.03, 'pop-in'),
    txt('y', 'Năm 2000', 'handwritten', 'secondary', 150, 190, 500, 80, 0.08),
    txt('n', '300', 'number', 'navy', 140, 300, 460, 190, 0.25, 'counter'),
    txt('u2', 'tỉ €', 'headline', 'navy', 560, 380, 300, 90, 0.4, 'pop-in'),
    txt('k', 'công ty giá trị nhất châu Âu', 'subhead', 'ink', 150, 540, 900, 70, 0.6, 'slide-in', { from: 'left' }),
    under('u', 155, 630, 780, 0.8),
  ]);
scene('stat', 'collage-build', C,
  'Với Phần Lan, Nokia gần như là một trụ cột kinh tế. Riêng năm 2000, công ty đóng góp khoảng 1,6 điểm phần trăm vào tăng trưởng GDP của cả nước.',
  ['N16'], () => [
    img('flag', 'finland-flag.svg', 140, 180, 620, 380, 0.02, 'slide-in', { from: 'left' }),
    txt('t', 'tăng trưởng GDP Phần Lan, 2000', 'handwritten', 'secondary', 920, 160, 900, 80, 0.15),
    shp('bar', 'rectangle', 960, 300, 820, 120, 0.3, 'ink', { sw: 6, d: 0.9 }),
    shp('nok', 'rectangle', 960, 300, 240, 120, 0.5, 'navy', { fill: 'blue', action: 'pop-in', d: 0.5 }),
    txt('n', '≈ 1,6 điểm %', 'headline', 'blue', 960, 450, 700, 90, 0.62, 'pop-in'),
    txt('k', 'đến từ riêng Nokia', 'subhead', 'ink', 960, 560, 700, 70, 0.75, 'slide-in', { from: 'right' }),
  ]);
scene('photo-callout', 'cutout-reveal', C,
  'Và Nokia không hề lạc hậu. Họ làm điện thoại thông minh từ rất sớm, với hệ điều hành Symbian chạy trên hàng chục triệu máy.',
  ['N07'], () => [
    img('sym', 'symbian-phone.svg', 1150, 130, 460, 800, 0.03, 'slide-in', { from: 'right' }),
    txt('t', 'Smartphone từ rất sớm', 'headline', 'ink', 150, 250, 900, 90, 0.15),
    txt('s', 'Symbian', 'display', 'blue', 140, 400, 800, 160, 0.4, 'pop-in'),
    under('u', 150, 590, 620, 0.6, 'blue'),
    arrow('a', 780, 480, 1130, 420, 0.75, 'red', -40),
  ]);
scene('stat', 'animated-stat', C,
  'Quý 3 năm 2007, gần một nửa số smartphone bán ra trên thế giới là của Nokia. Đó là đỉnh cao của đế chế.',
  ['N07'], () => [
    shp('pie', 'circle', 1100, 200, 560, 560, 0.03, 'ink', { sw: 8, d: 1 }),
    shp('half', 'circle', 1150, 250, 460, 460, 0.2, 'navy', { fill: 'navy', action: 'scale-in', d: 0.6 }),
    txt('y', 'Quý 3/2007 · smartphone', 'handwritten', 'secondary', 150, 220, 800, 80, 0.1),
    txt('n', '49%', 'number', 'navy', 140, 330, 600, 190, 0.35, 'counter'),
    txt('k', 'đỉnh cao của đế chế', 'subhead', 'red', 150, 560, 700, 70, 0.65, 'slide-in', { from: 'left' }),
    img('crown', 'crown.svg', 1250, 60, 260, 195, 0.8, 'pop-in'),
  ]);

// ───────────── CÚ ĐIỆN THOẠI NĂM 2007 ─────────────
C = 'CÚ SỐC NĂM 2007';
scene('photo-callout', 'cutout-reveal', C,
  'Ngày 9 tháng 1 năm 2007, Apple giới thiệu iPhone: gần như không có phím bấm, chỉ một màn hình cảm ứng lớn.',
  ['N08'], () => [
    img('touch', 'touch-phone.svg', 1360, 120, 460, 820, 0.03, 'slide-in', { from: 'bottom' }),
    txt('d', '9/1/2007', 'headline', 'red', 150, 220, 600, 90, 0.12, 'pop-in'),
    txt('t', 'iPhone ra mắt', 'display', 'ink', 140, 330, 1160, 160, 0.3, 'handwrite'),
    txt('k', 'màn hình cảm ứng thay cho bàn phím', 'handwritten', 'secondary', 150, 540, 900, 80, 0.6),
    arrow('a', 1160, 600, 1380, 520, 0.8, 'red', -30),
  ]);
scene('comparison', 'comparison-build', C,
  'Nhiều hãng điện thoại khi đó nhìn chiếc máy này với sự hoài nghi: đắt, pin yếu, chưa có 3G, gõ chữ khó.',
  ['N08'], () => [
    img('touch', 'touch-phone.svg', 160, 150, 420, 760, 0.02, 'pop-in'),
    txt('a', 'đắt', 'handwritten', 'red', 760, 200, 400, 80, 0.15, 'pop-in'),
    txt('b', 'pin yếu', 'handwritten', 'red', 1150, 300, 400, 80, 0.32, 'pop-in'),
    txt('c', 'chưa có 3G', 'handwritten', 'red', 780, 470, 500, 80, 0.5, 'pop-in'),
    txt('d', 'gõ chữ khó', 'handwritten', 'red', 1180, 620, 500, 80, 0.68, 'pop-in'),
    pth('q', [[700, 800], [1000, 770], [1300, 810], [1650, 780]], 0.8, 'secondary', 6),
  ]);
scene('stat', 'animated-stat', C,
  'Và về số liệu, họ không sai ngay lập tức. Trong quý cuối năm 2007, Nokia còn lần đầu vượt 40% thị phần điện thoại toàn cầu.',
  ['N06'], () => [
    img('crown', 'crown.svg', 1180, 120, 520, 390, 0.03, 'pop-in'),
    img('phone', 'candybar-phone.svg', 1310, 470, 260, 470, 0.15, 'slide-in', { from: 'bottom' }),
    txt('y', 'Quý 4/2007', 'handwritten', 'secondary', 150, 200, 600, 80, 0.2),
    txt('n', '40%', 'number', 'red', 140, 310, 600, 190, 0.4, 'counter'),
    txt('k', 'lần đầu vượt mốc này', 'subhead', 'ink', 150, 540, 800, 70, 0.68, 'slide-in', { from: 'left' }),
  ]);
scene('cause-effect', 'process-build', C,
  'Nhưng iPhone không chỉ là một chiếc điện thoại mới. Nó đổi luật chơi: giá trị không còn nằm ở phần cứng, mà ở phần mềm và kho ứng dụng.',
  ['N08'], () => [
    img('phone', 'candybar-phone.svg', 160, 230, 330, 600, 0.02, 'pop-in'),
    txt('hw', 'phần cứng', 'handwritten', 'secondary', 150, 850, 400, 80, 0.12),
    arrow('a', 560, 520, 1000, 520, 0.3, 'red', -50, { d: 1 }),
    img('touch', 'touch-phone.svg', 1060, 180, 380, 680, 0.45, 'pop-in'),
    txt('sw', 'phần mềm', 'subhead', 'blue', 1480, 300, 400, 70, 0.6, 'slide-in', { from: 'right' }),
    txt('app', 'kho ứng dụng', 'subhead', 'blue', 1480, 420, 400, 70, 0.72, 'slide-in', { from: 'right' }),
    under('u', 1480, 510, 380, 0.85, 'blue'),
  ]);
scene('comparison', 'comparison-build', C,
  'Một năm sau, Google tung ra Android và cho các hãng dùng miễn phí. Samsung, HTC và nhiều hãng khác lập tức có vũ khí mới.',
  ['N12'], () => [
    txt('t', 'Android · miễn phí', 'headline', 'navy', 150, 120, 900, 90, 0.03, 'handwrite'),
    img('p1', 'touch-phone.svg', 250, 330, 300, 540, 0.25, 'slide-in', { from: 'bottom' }),
    img('p2', 'touch-phone.svg', 650, 300, 300, 540, 0.38, 'slide-in', { from: 'bottom' }),
    img('p3', 'touch-phone.svg', 1050, 330, 300, 540, 0.5, 'slide-in', { from: 'bottom' }),
    txt('k', 'vũ khí mới cho mọi hãng', 'handwritten', 'red', 1240, 220, 620, 80, 0.7),
    under('u', 160, 230, 700, 0.15, 'navy'),
  ]);
scene('cause-effect', 'whiteboard-draw', C,
  'Cuộc đua chuyển từ ai làm điện thoại tốt nhất, sang ai xây được hệ sinh thái mạnh nhất. Và đó lại chính là điểm yếu của Nokia.',
  ['N07'], () => [
    txt('old', 'điện thoại tốt nhất', 'subhead', 'secondary', 150, 220, 700, 70, 0.03, 'pop-in'),
    pth('strike', [[140, 260], [820, 250]], 0.18, 'red', 8, false, { d: 0.5 }),
    arrow('a', 500, 330, 700, 520, 0.28, 'ink', -30),
    txt('new', 'hệ sinh thái mạnh nhất', 'headline', 'navy', 600, 540, 1100, 90, 0.38),
    img('touch', 'touch-phone.svg', 1450, 100, 260, 460, 0.5, 'pop-in'),
    shp('orbit', 'ellipse', 1340, 60, 480, 540, 0.62, 'blue', { sw: 6 }),
    txt('weak', 'điểm yếu của Nokia', 'handwritten', 'red', 620, 700, 700, 80, 0.8),
  ]);

// ───────────── CĂN BỆNH BÊN TRONG ─────────────
C = 'CĂN BỆNH BÊN TRONG';
scene('chapter', 'handwrite', C,
  'Nếu chỉ vì iPhone, Nokia vẫn còn nhiều năm để phản công. Vấn đề là căn bệnh đã nằm sẵn bên trong.',
  [], () => [
    txt('ch', 'Chương 4', 'label', 'red', 160, 300, 400, 40, 0.02, 'pop-in'),
    txt('t', 'Căn bệnh bên trong', 'display', 'ink', 150, 360, 1300, 300, 0.1),
    under('u', 160, 700, 900, 0.45),
    img('berg', 'iceberg.svg', 1380, 520, 420, 370, 0.6, 'pop-in'),
  ]);
scene('cause-effect', 'process-build', C,
  'Symbian được thiết kế cho thời của bàn phím và màn hình nhỏ. Để theo kịp màn hình cảm ứng, nó phải được vá đi vá lại.',
  ['N07'], () => [
    img('sym', 'symbian-phone.svg', 200, 140, 440, 780, 0.02, 'pop-in'),
    txt('t', 'thiết kế cho bàn phím', 'handwritten', 'secondary', 760, 200, 800, 80, 0.15),
    shp('p1', 'rectangle', 820, 360, 200, 110, 0.35, 'yellow', { sw: 10, rot: -8 }),
    shp('p2', 'rectangle', 1080, 420, 200, 110, 0.48, 'yellow', { sw: 10, rot: 10 }),
    shp('p3', 'rectangle', 900, 540, 200, 110, 0.6, 'yellow', { sw: 10, rot: 4 }),
    txt('k', 'vá đi vá lại', 'headline', 'red', 780, 720, 800, 90, 0.72),
  ]);
scene('comparison', 'comparison-build', C,
  'Lập trình viên than phiền rằng viết ứng dụng cho Symbian vừa chậm vừa rắc rối. Trong khi đó, iOS và Android ngày càng hút họ về phía mình.',
  ['N07'], () => [
    img('sym', 'symbian-phone.svg', 200, 200, 340, 600, 0.02, 'pop-in'),
    txt('s', 'chậm · rắc rối', 'handwritten', 'red', 140, 830, 600, 80, 0.15),
    img('t1', 'touch-phone.svg', 1250, 180, 330, 600, 0.35, 'slide-in', { from: 'right' }),
    txt('ios', 'iOS · Android', 'subhead', 'blue', 1200, 820, 600, 70, 0.48, 'pop-in'),
    arrow('a1', 600, 380, 1180, 360, 0.6, 'blue', -60, { d: 1 }),
    arrow('a2', 600, 560, 1180, 560, 0.75, 'blue', 50, { d: 0.9 }),
    txt('dev', 'lập trình viên', 'handwritten', 'ink', 720, 220, 500, 80, 0.6),
  ]);
scene('cause-effect', 'process-build', C,
  'Nokia cũng có những dự án khác như MeeGo, nhưng các nhóm nội bộ tranh giành nguồn lực, và sản phẩm liên tục bị chậm.',
  ['N09'], () => [
    img('g', 'factory-gears.svg', 650, 220, 620, 465, 0.02, 'pop-in'),
    txt('m', 'MeeGo', 'headline', 'blue', 150, 180, 500, 90, 0.15, 'pop-in'),
    txt('s', 'Symbian', 'headline', 'navy', 1420, 180, 450, 90, 0.25, 'pop-in'),
    arrow('a1', 380, 300, 720, 420, 0.4, 'red', 30),
    arrow('a2', 1600, 300, 1220, 420, 0.5, 'red', -30),
    txt('k', 'tranh giành nguồn lực · trễ hẹn', 'handwritten', 'red', 460, 760, 1000, 80, 0.7, 'handwrite', { align: 'center' }),
  ]);
scene('photo-callout', 'collage-build', C,
  'Nhưng nguyên nhân sâu xa nằm ở con người. Hai nhà nghiên cứu Timo Vuori và Quy Huy đã phỏng vấn 76 lãnh đạo, quản lý và kỹ sư của Nokia.',
  ['N09'], () => [
    img('e', 'executive.svg', 1000, 200, 380, 580, 0.05, 'slide-in', { from: 'bottom' }),
    img('m', 'manager.svg', 1380, 230, 380, 580, 0.15, 'slide-in', { from: 'bottom' }),
    txt('who', 'Timo Vuori · Quy Huy', 'subhead', 'ink', 150, 200, 800, 70, 0.3, 'slide-in', { from: 'left' }),
    txt('n', '76', 'number', 'red', 140, 320, 360, 190, 0.5, 'counter'),
    txt('k', 'cuộc phỏng vấn trong nội bộ Nokia', 'handwritten', 'secondary', 150, 540, 820, 80, 0.7),
  ]);
scene('photo-callout', 'character-action', C,
  'Họ phát hiện một văn hóa sợ hãi. Lãnh đạo cấp cao sợ đối thủ bên ngoài, và sợ áp lực từ cổ đông.',
  ['N09'], () => [
    img('e', 'executive.svg', 220, 180, 460, 700, 0.03, 'pop-in'),
    txt('t', 'Lãnh đạo cấp cao sợ…', 'headline', 'navy', 820, 160, 1000, 90, 0.15),
    txt('a', 'đối thủ bên ngoài', 'handwritten', 'red', 900, 360, 700, 80, 0.4),
    txt('b', 'cổ đông', 'handwritten', 'red', 900, 500, 700, 80, 0.6),
    arrow('aa', 880, 400, 640, 360, 0.48, 'red', 30, { d: 0.6 }),
    arrow('bb', 880, 540, 640, 480, 0.7, 'red', -30, { d: 0.6 }),
  ]);
scene('photo-callout', 'character-action', C,
  'Còn quản lý cấp trung lại sợ chính cấp trên và đồng nghiệp. Họ ngại mang tin xấu lên trên.',
  ['N09'], () => [
    img('m', 'manager.svg', 1240, 180, 460, 700, 0.03, 'pop-in'),
    txt('t', 'Quản lý cấp trung sợ…', 'headline', 'secondary', 150, 160, 1000, 90, 0.15),
    txt('a', 'cấp trên', 'handwritten', 'red', 200, 360, 500, 80, 0.35),
    txt('b', 'đồng nghiệp', 'handwritten', 'red', 200, 480, 500, 80, 0.5),
    shp('c', 'ellipse', 150, 620, 800, 140, 0.68, 'red', { sw: 7 }),
    txt('k', 'ngại báo tin xấu', 'subhead', 'ink', 230, 655, 660, 70, 0.72, 'pop-in'),
  ]);
scene('cause-effect', 'process-build', C,
  'Kết quả là tin xấu bị lọc dần trên đường đi lên. Lãnh đạo nhận được một bức tranh lạc quan hơn nhiều so với thực tế.',
  ['N09'], () => [
    img('m', 'manager.svg', 160, 470, 300, 460, 0.02, 'pop-in'),
    img('e', 'executive.svg', 1440, 80, 300, 460, 0.1, 'pop-in'),
    pth('up', [[480, 700], [800, 620], [1100, 420], [1420, 300]], 0.25, 'secondary', 10, true, { d: 1.2 }),
    txt('bad', 'tin xấu', 'handwritten', 'red', 520, 560, 300, 80, 0.3, 'pop-in'),
    shp('f1', 'line', 860, 520, 120, 40, 0.48, 'red', { sw: 10, hand: false, rot: 45 }),
    txt('good', '“mọi thứ ổn”', 'handwritten', 'blue', 1060, 180, 420, 80, 0.62, 'pop-in'),
    txt('k', 'bị lọc trên đường đi lên', 'subhead', 'ink', 600, 860, 800, 70, 0.78, 'slide-in', { from: 'bottom' }),
  ]);
scene('quote', 'handwrite', C,
  'Các nhà nghiên cứu gọi đó là cận thị thời gian: công ty dồn sức cho những sản phẩm ra mắt ngay, thay vì cho nền tảng của tương lai.',
  ['N09'], () => [
    img('g', 'glasses.svg', 1060, 200, 720, 360, 0.03, 'pop-in'),
    txt('q', '“Cận thị thời gian”', 'display', 'navy', 140, 180, 1000, 300, 0.15),
    txt('a', 'ra mắt ngay', 'subhead', 'red', 160, 600, 500, 70, 0.5, 'pop-in'),
    txt('b', 'nền tảng tương lai', 'subhead', 'secondary', 1020, 650, 700, 70, 0.62, 'pop-in'),
    img('h', 'hourglass.svg', 700, 560, 260, 340, 0.72, 'pop-in'),
  ]);
scene('quote', 'whiteboard-draw', C,
  'Nói cách khác, Nokia không chết vì không nhìn thấy iPhone. Họ gục ngã vì những người nhìn thấy rõ nhất lại không dám nói đủ to.',
  ['N09'], () => [
    img('m', 'manager.svg', 1260, 200, 440, 680, 0.03, 'pop-in'),
    txt('a', 'Không phải vì không nhìn thấy…', 'headline', 'secondary', 140, 200, 1100, 180, 0.12),
    txt('b', '…mà vì không dám nói', 'display', 'red', 140, 470, 1100, 300, 0.48),
    under('u', 150, 800, 900, 0.8),
  ], 'slow-zoom-in');

// ───────────── NỀN TẢNG ĐANG CHÁY ─────────────
C = 'NỀN TẢNG ĐANG CHÁY';
scene('photo-callout', 'cutout-reveal', C,
  'Tháng 9 năm 2010, Nokia bổ nhiệm CEO người nước ngoài đầu tiên: Stephen Elop, một cựu lãnh đạo của Microsoft.',
  ['N10'], () => [
    img('e', 'executive.svg', 1180, 170, 480, 740, 0.03, 'slide-in', { from: 'right', alt: 'Minh họa một lãnh đạo, không phải chân dung thật' }),
    txt('d', '9/2010', 'headline', 'red', 150, 200, 500, 90, 0.15, 'pop-in'),
    txt('n', 'Stephen Elop', 'display', 'ink', 140, 320, 1000, 160, 0.3),
    txt('k', 'CEO · từng là lãnh đạo Microsoft', 'handwritten', 'secondary', 150, 530, 900, 80, 0.6),
    under('u', 155, 630, 760, 0.82),
  ]);
scene('quote', 'cutout-reveal', C,
  'Tháng 2 năm 2011, ông gửi toàn công ty một bản ghi nhớ nổi tiếng, ví Nokia như một người đứng trên giàn khoan dầu đang bốc cháy.',
  ['N10'], () => [
    img('rig', 'oil-platform.svg', 900, 120, 900, 790, 0.03, 'pop-in', { d: 0.7 }),
    txt('d', '2/2011', 'headline', 'red', 150, 180, 400, 90, 0.12, 'pop-in'),
    txt('q', '“Nền tảng đang cháy”', 'display', 'ink', 140, 300, 820, 300, 0.3),
    txt('k', 'bản ghi nhớ gửi toàn công ty', 'handwritten', 'secondary', 150, 650, 800, 80, 0.68),
  ], 'slow-zoom-in');
scene('cause-effect', 'character-action', C,
  'Thông điệp rất rõ: đứng yên là chết. Nokia phải nhảy xuống làn nước lạnh để tìm lối thoát.',
  ['N10'], () => [
    img('rig', 'oil-platform.svg', 960, 140, 860, 750, 0.02, 'float'),
    txt('a', 'đứng yên = chết', 'headline', 'red', 150, 220, 800, 90, 0.15),
    arrow('jump', 1100, 300, 980, 900, 0.45, 'blue', 120, { d: 1 }),
    txt('b', 'nhảy xuống nước lạnh', 'handwritten', 'blue', 150, 600, 760, 80, 0.65),
  ]);
scene('photo-callout', 'collage-build', C,
  'Ngày 11 tháng 2 năm 2011, Nokia công bố chọn Windows Phone của Microsoft làm nền tảng smartphone chính.',
  ['N11'], () => [
    img('hs', 'handshake.svg', 520, 300, 880, 565, 0.03, 'scale-in'),
    txt('d', '11/2/2011', 'headline', 'red', 150, 120, 600, 90, 0.15, 'pop-in'),
    txt('a', 'Nokia', 'subhead', 'navy', 300, 820, 400, 70, 0.35, 'slide-in', { from: 'left' }),
    txt('b', 'Microsoft', 'subhead', 'secondary', 1300, 820, 400, 70, 0.45, 'slide-in', { from: 'right' }),
    txt('k', 'Windows Phone', 'display', 'blue', 560, 100, 1300, 160, 0.62, 'pop-in'),
  ]);
scene('cause-effect', 'process-build', C,
  'Quyết định này gây tranh cãi lớn. Symbian bị coi là quá khứ trước khi có sản phẩm thay thế, khiến doanh số rơi nhanh hơn.',
  ['N07', 'N11'], () => [
    img('sym', 'symbian-phone.svg', 200, 180, 400, 700, 0.02, 'pop-in'),
    shp('x1', 'line', 160, 520, 480, 40, 0.18, 'red', { sw: 14, hand: false, rot: 40 }),
    shp('x2', 'line', 160, 520, 480, 40, 0.24, 'red', { sw: 14, hand: false, rot: -40 }),
    txt('t', 'bị khai tử quá sớm', 'headline', 'ink', 760, 200, 1000, 90, 0.35),
    pth('drop', [[800, 420], [1050, 460], [1250, 600], [1400, 820]], 0.55, 'red', 10, true, { d: 1 }),
    txt('k', 'doanh số rơi nhanh hơn', 'handwritten', 'red', 1080, 860, 760, 80, 0.78),
  ]);
scene('comparison', 'comparison-build', C,
  'Còn Windows Phone đến muộn, ít ứng dụng, và không đủ sức chen vào giữa iOS và Android.',
  ['N11'], () => [
    img('t1', 'touch-phone.svg', 160, 260, 320, 580, 0.02, 'pop-in'),
    img('t2', 'touch-phone.svg', 1440, 260, 320, 580, 0.1, 'pop-in'),
    txt('l', 'iOS', 'subhead', 'ink', 240, 860, 200, 70, 0.15, 'pop-in'),
    txt('r', 'Android', 'subhead', 'ink', 1480, 860, 300, 70, 0.2, 'pop-in'),
    img('wp', 'touch-phone.svg', 830, 400, 260, 470, 0.35, 'slide-in', { from: 'top' }),
    txt('k', 'đến muộn · ít ứng dụng', 'headline', 'red', 520, 160, 900, 90, 0.6, 'handwrite', { align: 'center' }),
  ]);
scene('timeline', 'timeline-draw', C,
  'Quý đầu năm 2012, Samsung vượt Nokia trở thành hãng điện thoại lớn nhất thế giới. Mười bốn năm ngôi vương khép lại.',
  ['N12'], () => [
    pth('line', [[140, 560], [700, 550], [1250, 565], [1780, 555]], 0.02, 'ink', 8, true, { d: 1.2 }),
    txt('a', '1998', 'headline', 'navy', 150, 420, 300, 90, 0.18, 'pop-in'),
    img('crown', 'crown.svg', 170, 230, 240, 180, 0.25, 'pop-in'),
    txt('b', 'Q1/2012', 'headline', 'red', 1380, 420, 400, 90, 0.45, 'pop-in'),
    txt('c', 'Samsung vượt lên', 'handwritten', 'red', 1240, 620, 620, 80, 0.6),
    txt('n', '14 năm', 'subhead', 'secondary', 720, 600, 400, 70, 0.75, 'pop-in'),
  ]);
scene('stat', 'animated-stat', C,
  'Thị phần smartphone của Nokia từ gần 49% năm 2007 rơi xuống chỉ còn khoảng 3,5% vào quý 3 năm 2012.',
  ['N07'], () => [
    txt('a', '49%', 'number', 'navy', 140, 180, 600, 190, 0.03, 'pop-in'),
    txt('ay', 'Q3/2007', 'handwritten', 'secondary', 160, 390, 400, 80, 0.12),
    pth('drop', [[700, 260], [950, 330], [1150, 560], [1300, 700]], 0.3, 'red', 12, true, { d: 1.1 }),
    txt('b', '3,5%', 'number', 'red', 1260, 700, 620, 190, 0.55, 'pop-in'),
    txt('by', 'Q3/2012', 'handwritten', 'secondary', 1300, 900, 400, 80, 0.68),
    txt('k', 'thị phần smartphone', 'subhead', 'ink', 160, 560, 700, 70, 0.8, 'slide-in', { from: 'left' }),
  ]);
scene('stat', 'animated-stat', C,
  'Giá cổ phiếu Nokia lao dốc khoảng 94% so với đỉnh năm 2000. Vốn hóa có lúc chỉ còn khoảng 5,7 tỉ euro.',
  ['N13'], () => [
    pth('chart', [[140, 300], [380, 220], [560, 420], [760, 360], [980, 620], [1180, 560], [1420, 860]], 0.02, 'red', 10, true, { d: 1.4 }),
    txt('n', '-94%', 'number', 'red', 1100, 140, 700, 190, 0.3, 'pop-in'),
    txt('k', 'so với đỉnh năm 2000', 'handwritten', 'secondary', 1120, 350, 700, 80, 0.48),
    txt('v', 'còn ≈ 5,7 tỉ €', 'headline', 'navy', 1120, 480, 700, 90, 0.66, 'pop-in'),
    img('broken', 'broken-phone.svg', 1600, 620, 220, 380, 0.8, 'pop-in'),
  ]);

// ───────────── CÁI KẾT VÀ SỰ TÁI SINH ─────────────
C = 'CÁI KẾT VÀ SỰ TÁI SINH';
scene('photo-callout', 'collage-build', C,
  'Ngày 3 tháng 9 năm 2013, Microsoft công bố mua mảng điện thoại của Nokia với tổng giá 5,44 tỉ euro, bao gồm cả bản quyền sáng chế.',
  ['N14'], () => [
    img('tag', 'price-tag.svg', 1000, 200, 760, 570, 0.03, 'slide-in', { from: 'right' }),
    txt('p', '5,44 tỉ €', 'headline', 'navy', 1120, 440, 420, 90, 0.2, 'pop-in', { z: 6, align: 'center' }),
    txt('d', '3/9/2013', 'headline', 'red', 150, 200, 500, 90, 0.3, 'pop-in'),
    txt('a', '3,79 tỉ: mảng thiết bị', 'subhead', 'ink', 150, 360, 800, 70, 0.5, 'slide-in', { from: 'left' }),
    txt('b', '1,65 tỉ: bản quyền sáng chế', 'subhead', 'ink', 150, 460, 820, 70, 0.65, 'slide-in', { from: 'left' }),
    under('u', 155, 560, 760, 0.82),
  ]);
scene('comparison', 'comparison-build', C,
  'Mảng kinh doanh từng làm nên tên tuổi Nokia, khi ấy vẫn mang về gần một nửa doanh thu, được bán với giá chưa bằng hai phần trăm giá trị vốn hóa đỉnh cao năm 2000.',
  ['N04', 'N14'], () => [
    shp('big', 'circle', 140, 160, 700, 700, 0.03, 'navy', { sw: 8, d: 1 }),
    txt('bt', '> 300 tỉ €', 'headline', 'navy', 250, 450, 480, 90, 0.2, 'pop-in'),
    txt('by', 'đỉnh 2000', 'handwritten', 'secondary', 330, 560, 340, 80, 0.3),
    shp('small', 'circle', 1180, 470, 60, 60, 0.5, 'red', { fill: 'red', action: 'pop-in', d: 0.4 }),
    txt('st', '5,44 tỉ €', 'headline', 'red', 1280, 450, 500, 90, 0.58, 'pop-in'),
    txt('k', '< 2%', 'number', 'red', 1180, 600, 600, 190, 0.75, 'pop-in'),
  ]);
scene('chapter', 'handwrite', C,
  'Nhưng Nokia không biến mất. Công ty quay về làm thứ họ vẫn giỏi từ trước khi có điện thoại thông minh: hạ tầng mạng viễn thông.',
  ['N15'], () => [
    img('tower', 'cell-tower.svg', 1240, 120, 600, 800, 0.03, 'slide-in', { from: 'bottom' }),
    txt('t', 'Nokia không biến mất', 'display', 'ink', 140, 200, 1050, 300, 0.15),
    txt('k', 'hạ tầng mạng viễn thông', 'headline', 'blue', 150, 600, 1000, 90, 0.5),
    under('u', 155, 710, 900, 0.75, 'blue'),
  ]);
scene('timeline', 'timeline-draw', C,
  'Năm 2016, Nokia hoàn tất thương vụ mua Alcatel-Lucent, đồng thời cấp phép thương hiệu điện thoại Nokia cho HMD Global.',
  ['N15'], () => [
    pth('line', [[140, 540], [960, 530], [1780, 545]], 0.02, 'ink', 8, true, { d: 1 }),
    txt('y', '2016', 'headline', 'red', 820, 400, 300, 90, 0.15, 'pop-in'),
    img('tower', 'cell-tower.svg', 230, 600, 300, 400, 0.3, 'pop-in'),
    txt('a', 'mua Alcatel-Lucent', 'subhead', 'navy', 150, 270, 700, 70, 0.38, 'slide-in', { from: 'left' }),
    img('phone', 'candybar-phone.svg', 1450, 600, 220, 400, 0.6, 'pop-in'),
    txt('b', 'thương hiệu điện thoại → HMD', 'subhead', 'secondary', 1060, 270, 800, 70, 0.68, 'slide-in', { from: 'right' }),
  ]);
scene('photo-callout', 'cutout-reveal', C,
  'Ngày nay, thiết bị mạng của Nokia vẫn âm thầm truyền dữ liệu cho rất nhiều người. Chỉ là chúng ta không còn cầm logo ấy trên tay mỗi ngày.',
  ['N15'], () => [
    img('tower', 'cell-tower.svg', 700, 100, 520, 700, 0.03, 'pop-in'),
    shp('w1', 'circle', 810, 40, 300, 300, 0.25, 'blue', { sw: 6 }),
    shp('w2', 'circle', 760, 0, 400, 400, 0.4, 'blue', { sw: 5 }),
    txt('a', 'vẫn đang chạy phía sau', 'handwritten', 'blue', 150, 300, 600, 140, 0.5),
    txt('b', 'không còn trên tay', 'handwritten', 'secondary', 1300, 620, 560, 80, 0.72),
    img('phone', 'candybar-phone.svg', 1420, 220, 220, 400, 0.65, 'fade-in', { d: 0.8 }),
  ]);

// ───────────── BÀI HỌC ─────────────
C = 'BÀI HỌC';
scene('chapter', 'handwrite', C,
  'Vậy cái chết của Nokia dạy chúng ta điều gì?',
  [], () => [
    txt('t', 'Nokia dạy chúng ta điều gì?', 'display', 'ink', 140, 300, 1500, 300, 0.05),
    under('u', 150, 650, 1100, 0.5),
    img('berg', 'iceberg.svg', 1440, 640, 380, 330, 0.6, 'pop-in'),
  ]);
scene('recap', 'process-build', C,
  'Thứ nhất: dẫn đầu thị trường hôm nay không bảo đảm điều gì cho ngày mai, một khi luật chơi đã thay đổi.',
  ['N06', 'N12'], () => [
    txt('n', '1', 'number', 'red', 140, 200, 200, 190, 0.02, 'pop-in'),
    txt('t', 'Dẫn đầu hôm nay', 'headline', 'ink', 360, 230, 900, 90, 0.12),
    txt('t2', '≠ an toàn ngày mai', 'headline', 'red', 360, 340, 900, 90, 0.35),
    img('crown', 'crown.svg', 1240, 300, 560, 420, 0.55, 'pop-in', { rot: -12 }),
    arrow('fall', 1500, 740, 1460, 960, 0.75, 'red', 30),
  ]);
scene('recap', 'process-build', C,
  'Thứ hai: một sản phẩm tốt là chưa đủ. Thắng hay thua nằm ở cả hệ sinh thái xung quanh nó.',
  ['N07'], () => [
    txt('n', '2', 'number', 'red', 140, 200, 200, 190, 0.02, 'pop-in'),
    txt('t', 'Sản phẩm tốt chưa đủ', 'headline', 'ink', 360, 230, 900, 90, 0.12),
    txt('t2', 'hệ sinh thái quyết định', 'handwritten', 'blue', 360, 350, 900, 80, 0.35),
    img('touch', 'touch-phone.svg', 1370, 260, 300, 540, 0.5, 'pop-in'),
    shp('o', 'ellipse', 1240, 200, 560, 660, 0.68, 'blue', { sw: 6 }),
  ]);
scene('recap', 'process-build', C,
  'Thứ ba, và có lẽ quan trọng nhất: một tổ chức mà tin xấu không đến được tai lãnh đạo thì đang mù dần mà không biết.',
  ['N09'], () => [
    txt('n', '3', 'number', 'red', 140, 200, 200, 190, 0.02, 'pop-in'),
    txt('t', 'Tin xấu phải lên được cấp trên', 'headline', 'ink', 360, 230, 1000, 180, 0.12),
    img('g', 'glasses.svg', 1150, 560, 620, 310, 0.45, 'pop-in'),
    shp('x', 'line', 1180, 700, 560, 40, 0.65, 'red', { sw: 12, hand: false, rot: -20 }),
    txt('k', 'nếu không, tổ chức sẽ mù dần', 'handwritten', 'red', 360, 520, 760, 140, 0.7),
  ]);
// Ending: answer the hook's question (reuse its layout) → final metaphor → viewer question → channel sign-off.
scene('outro', 'whiteboard-draw', C,
  'Vậy iPhone có giết Nokia không? iPhone chỉ là mồi lửa. Thứ khiến Nokia gục ngã là sự im lặng bên trong.',
  [], () => [
    img('nokia', 'candybar-phone.svg', 330, 200, 360, 650, 0.0, 'pop-in'),
    img('touch', 'touch-phone.svg', 1230, 200, 360, 650, 0.0, 'pop-in'),
    txt('q', '“iPhone giết Nokia?”', 'headline', 'ink', 560, 80, 820, 90, 0.04, 'handwrite', { align: 'center', d: 0.8 }),
    shp('strike', 'line', 600, 120, 740, 12, 0.3, 'red', { sw: 10, hand: false }),
    txt('spark', 'chỉ là mồi lửa', 'handwritten', 'blue', 1230, 870, 520, 80, 0.38),
    shp('o', 'ellipse', 270, 150, 480, 750, 0.62, 'red', { sw: 8 }),
    txt('a', 'sự im lặng bên trong', 'headline', 'red', 240, 940, 900, 90, 0.72, 'pop-in'),
  ]);
scene('outro', 'process-build', C,
  'Nokia từng lột xác từ giấy sang cao su, từ cao su sang điện thoại. Lần này, họ chỉ chậm vài năm. Và trong công nghệ, vài năm là đủ để một đế chế sụp đổ.',
  [], () => [
    img('roll', 'paper-roll.svg', 120, 260, 400, 300, 0.02, 'pop-in'),
    arrow('a1', 540, 410, 700, 410, 0.1, 'ink', -20, { d: 0.5 }),
    img('boot', 'rubber-boot.svg', 720, 260, 400, 300, 0.14, 'pop-in'),
    arrow('a2', 1140, 410, 1300, 410, 0.24, 'ink', -20, { d: 0.5 }),
    img('phone', 'candybar-phone.svg', 1380, 140, 300, 540, 0.3, 'pop-in'),
    txt('k', 'lần này: chậm vài năm', 'handwritten', 'secondary', 420, 700, 1100, 80, 0.45, 'handwrite', { align: 'center' }),
    txt('t', 'Vài năm là đủ để sụp đổ', 'headline', 'red', 360, 830, 1200, 90, 0.75, 'pop-in', { align: 'center' }),
    under('u', 600, 940, 720, 0.85),
  ], 'slow-zoom-in');
scene('outro', 'character-action', C,
  'Còn ở nơi bạn làm việc, tin xấu có được nói ra không? Hãy chia sẻ ở phần bình luận, và theo dõi kênh để xem thêm những câu chuyện được kể bằng hình vẽ.',
  [], () => [
    img('mgr', 'manager-calm.svg', 1320, 330, 480, 480, 0.02, 'pop-in', { alt: 'người xem' }),
    shp('bubble', 'ellipse', 220, 120, 1000, 380, 0.06, 'blue', { sw: 7 }),
    txt('q', 'Ở nơi bạn làm việc, tin xấu có được nói ra?', 'handwritten', 'ink', 320, 210, 820, 200, 0.12, 'handwrite', { align: 'center' }),
    txt('c', 'Chia sẻ ở phần bình luận', 'subhead', 'red', 300, 600, 900, 70, 0.4, 'slide-in', { from: 'left' }),
    txt('f', 'Theo dõi kênh', 'headline', 'navy', 300, 720, 900, 90, 0.64, 'pop-in'),
    under('u', 305, 830, 520, 0.76, 'navy'),
  ]);

// ───────────── output ─────────────
S.forEach((s, i) => { s.id = `SC${String(i + 1).padStart(2, '0')}`; });
const scenes = S.map(({ id, template, visualRecipe, durationSec, narration, sourceIds, chapter, cameraPreset, layers }) =>
  ({ id, template, visualRecipe, durationSec, narration, sourceIds, chapter, cameraPreset, layers }));
applyHandDrawn(scenes); // hand-drawn assets + Open Peeps (see hand-drawn-assets.mjs)

const storyboardPath = path.join(here, 'video.json');
// Keep measured audio fields if a previous voiceover run recorded them for unchanged narration.
let previous = {};
try {
  for (const s of JSON.parse(fs.readFileSync(storyboardPath, 'utf8')).scenes || []) previous[s.id] = s;
} catch {}
for (const s of scenes) {
  const p = previous[s.id];
  if (p && p.narration === s.narration && p.audioPath && p.audioDurationSec) {
    s.audioPath = p.audioPath;
    s.audioDurationSec = p.audioDurationSec;
  }
}
const total = r2(scenes.reduce((a, s) => a + (s.audioDurationSec || s.durationSec), 0));
const data = {
  project: { title: 'Cái chết không ai đoán trước của Đế chế Nokia', language: 'vi-VN', width: 1920, height: 1080, fps: 30, brandLabel: 'GIẢI THÍCH', targetDurationSec: total },
  scenes,
};
fs.writeFileSync(storyboardPath, JSON.stringify(data, null, 2) + '\n');

// Voiceover script mirrors scene narration exactly.
const scriptDir = path.join(here, '..', 'script');
let md = '# Voiceover — Cái chết không ai đoán trước của Đế chế Nokia\n\n';
let chap = '';
for (const s of scenes) {
  if (s.chapter !== chap) { chap = s.chapter; md += `\n## ${chap}\n\n`; }
  md += `**${s.id}** ${s.narration}${s.sourceIds.length ? ` _[${s.sourceIds.join(', ')}]_` : ''}\n\n`;
}
fs.writeFileSync(path.join(scriptDir, 'voiceover.md'), md);
fs.writeFileSync(path.join(scriptDir, 'voiceover.txt'), scenes.map((s) => s.narration).join('\n\n') + '\n');
console.log(`${scenes.length} scenes, ~${Math.round(total)}s (${(total / 60).toFixed(1)} min)`);
