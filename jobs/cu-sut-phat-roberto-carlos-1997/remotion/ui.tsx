import React from 'react';
import { AbsoluteFill } from 'remotion';
import { P } from './model';
import type { V3 } from './model';
import { Arrow, Ball, Svg, T, WALL_X, makeView, type Cam, type View } from './field';
import { Stage3D, type Fig, type SceneProps } from './stage3d';
import { Sfx, useShot } from './timeline';
import { C, FONT, H, W, lerp, linear, prog } from './theme';

export const SIM = 'Mô phỏng minh họa, không phải tái dựng chính xác';
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Nảy nhẹ qua đích rồi đứng lại. */
const pop = (n: number) => { const c = 1.9; return 1 + (c + 1) * (n - 1) ** 3 + c * (n - 1) ** 2; };
export const popAt = (s: number, len = 11) => (s <= 0 ? 0 : s >= len ? 1 : pop(s / len));

let ctx: CanvasRenderingContext2D | null = null;
export const textW = (t: string, size: number, weight = 800) => {
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  if (!ctx) return t.length * size * 0.56;
  ctx.font = `${weight} ${size}px ${FONT}`;
  return ctx.measureText(t).width;
};

/* ---------- Hộp viền sáng: nền của mọi chú thích ---------- */
export const GlowBox: React.FC<{ x: number; y: number; w: number; h: number; s: number; color?: string; fill?: string; r?: number }> = ({ x, y, w, h, s, color = C.spin, fill = 'rgba(5,17,23,0.88)', r = 10 }) => {
  const draw = prog(s, 0, 16);
  const flash = s < 0 ? 0 : Math.exp(-s / 9);
  const run = 1000 - ((s * 9) % 1000);
  const pulse = 0.5 + 0.5 * Math.sin(s / 9);
  const rect = { x, y, width: w, height: h, rx: r, pathLength: 1000 } as const;
  return (
    <g>
      <rect {...rect} fill="none" stroke={color} strokeWidth={26} opacity={0.08 + 0.05 * pulse + 0.25 * flash} />
      <rect {...rect} fill="none" stroke={color} strokeWidth={13} opacity={0.16 + 0.07 * pulse + 0.35 * flash} />
      <rect {...rect} fill={fill} />
      <rect {...rect} fill={color} opacity={0.75 * flash} />
      <rect {...rect} fill="none" stroke={color} strokeWidth={4.5} strokeDasharray={`${1000 * draw} 1000`} />
      {s > 16 && <rect {...rect} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeDasharray="70 930" strokeDashoffset={run} opacity={0.9} />}
    </g>
  );
};

/**
 * Chú thích bằng chứng: khoanh mục tiêu, kéo đường dẫn, bật hộp có viền sáng chạy quanh.
 * s = số khung hình kể từ lúc được nhắc tên. dx, dy: vị trí hộp so với mục tiêu.
 */
export const Tag: React.FC<{ x: number; y: number; dx: number; dy: number; s: number; text: string; sub?: string; color?: string; size?: number; out?: number; ring?: number }> = ({ x, y, dx, dy, s, text, sub, color = C.spin, size = 44, out = 1, ring = 34 }) => {
  if (s <= 0 || out <= 0) return null;
  const w = Math.max(textW(text, size), sub ? textW(sub, size * 0.6, 600) : 0) + size * 1.15;
  const h = size * (sub ? 2.5 : 1.72);
  const right = dx >= 0;
  const bx = clamp(right ? x + dx : x + dx - w, 40, W - 40 - w), by = clamp(y + dy - h / 2, 100, H - 90 - h);
  const ax = right ? bx : bx + w, ay = by + h / 2;
  const k = prog(s, 3, 11);
  const a = Math.atan2(ay - y, ax - x);
  const sx = x + Math.cos(a) * ring, sy = y + Math.sin(a) * ring;
  const b = popAt(s - 8);
  const cx = bx + w / 2, cy = by + h / 2;
  const boom = prog(s, 0, 22);
  return (
    <g opacity={out}>
      <circle cx={x} cy={y} r={lerp(ring * 3.4, ring, prog(s, 0, 9))} fill="none" stroke={color} strokeWidth={6} opacity={prog(s, 0, 4)} />
      <circle cx={x} cy={y} r={lerp(ring, ring * 2.6, boom)} fill="none" stroke={color} strokeWidth={8 * (1 - boom)} opacity={1 - boom} />
      {[0, 1, 2, 3].map((i) => { const t = (i * Math.PI) / 2 + s / 40; return <line key={i} x1={x + Math.cos(t) * (ring + 5)} y1={y + Math.sin(t) * (ring + 5)} x2={x + Math.cos(t) * (ring + 17)} y2={y + Math.sin(t) * (ring + 17)} stroke={color} strokeWidth={5} strokeLinecap="round" />; })}
      <line x1={sx} y1={sy} x2={lerp(sx, ax, k)} y2={lerp(sy, ay, k)} stroke={color} strokeWidth={4.5} strokeLinecap="round" />
      {s > 8 && (
        <g transform={`translate(${cx} ${cy}) scale(${b}) translate(${-cx} ${-cy})`}>
          <GlowBox x={bx} y={by} w={w} h={h} s={s - 9} color={color} />
          <T x={cx} y={by + size * (sub ? 1.08 : 1.2)} size={size} weight={800} anchor="middle">{text}</T>
          {sub && <T x={cx} y={by + size * 1.98} size={size * 0.6} weight={600} anchor="middle" color={color}>{sub}</T>}
        </g>
      )}
    </g>
  );
};

/** Hộp chữ đứng riêng, không có mục tiêu. */
export const Plate: React.FC<{ x: number; y: number; s: number; text: string; sub?: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; out?: number; textColor?: string }> = ({ x, y, s, text, sub, color = C.spin, size = 54, anchor = 'middle', out = 1, textColor = C.chalk }) => {
  if (s <= 0 || out <= 0) return null;
  const w = Math.max(textW(text, size), sub ? textW(sub, size * 0.55, 600) : 0) + size * 1.3, h = size * (sub ? 2.45 : 1.75);
  const bx = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x : x - w, by = y - h / 2;
  const cx = bx + w / 2;
  return (
    <g opacity={out} transform={`translate(${cx} ${y}) scale(${popAt(s)}) translate(${-cx} ${-y})`}>
      <GlowBox x={bx} y={by} w={w} h={h} s={s} color={color} />
      <T x={cx} y={by + size * (sub ? 1.1 : 1.22)} size={size} weight={800} anchor="middle" color={textColor}>{text}</T>
      {sub && <T x={cx} y={by + size * 1.98} size={size * 0.55} weight={600} anchor="middle" color={color}>{sub}</T>}
    </g>
  );
};

/* ---------- Công thức: mỗi đại lượng một ô, sáng lên khi được gọi ---------- */
export type Term = { t: string; s: number; color: string; op?: string; sub?: string; hot?: number };
export const Formula: React.FC<{ y: number; size?: number; terms: Term[]; out?: number }> = ({ y, size = 50, terms, out = 1 }) => {
  const gap = size * 1.5;
  const ws = terms.map((q) => Math.max(textW(q.t, size), q.sub ? textW(q.sub, size * 0.62) : 0) + size * 1.1);
  let x = (W - ws.reduce((a, b) => a + b, 0) - gap * (terms.length - 1)) / 2;
  return (
    <g opacity={out}>
      {terms.map((q, i) => {
        const bx = x; x += ws[i] + gap;
        if (q.s <= 0) return null;
        const h = size * (q.sub ? 2.5 : 1.85), cx = bx + ws[i] / 2, sc = popAt(q.s) * (1 + 0.07 * (q.hot ?? 0));
        return (
          <g key={i}>
            {q.op && <T x={bx - gap / 2} y={y + size * 0.42} size={size * 1.25} weight={800} anchor="middle" opacity={prog(q.s, 0, 8)} halo>{q.op}</T>}
            <g transform={`translate(${cx} ${y}) scale(${sc}) translate(${-cx} ${-y})`}>
              <GlowBox x={bx} y={y - h / 2} w={ws[i]} h={h} s={q.s} color={q.color} />
              <T x={cx} y={y + (q.sub ? -size * 0.12 : size * 0.36)} size={size} weight={800} anchor="middle">{q.t}</T>
              {q.sub && <T x={cx} y={y + size * 0.78} size={size * 0.62} weight={800} anchor="middle" color={q.color}>{q.sub}</T>}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Khung chốt mỗi bằng chứng: nguyên nhân dẫn tới kết quả. */
export const CauseEffect: React.FC<{ cause: string; effect: string; s?: number; y?: number }> = ({ cause, effect, s: from = 0, y = 905 }) => {
  const { f, dur } = useShot();
  const s = Math.max(from, f - dur + 78); // luôn đủ lâu để đọc, kể cả khi câu chốt ngắn
  if (s <= 0) return null;
  const size = 46, w1 = Math.max(textW(cause, size), 300) + 70, w2 = Math.max(textW(effect, size), 300) + 70, gap = 170, h = 128;
  const x1 = (W - w1 - w2 - gap) / 2, x2 = x1 + w1 + gap;
  const s2 = s - 20;
  return (
    <g>
      <rect x={0} y={y - 150} width={W} height={330} fill="url(#fadeUp)" opacity={prog(s, 0, 10)} />
      <defs><linearGradient id="fadeUp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.night} stopOpacity="0" /><stop offset="0.5" stopColor={C.night} stopOpacity="0.86" /><stop offset="1" stopColor={C.night} stopOpacity="0.95" /></linearGradient></defs>
      <g transform={`translate(${lerp(-90, 0, popAt(s))} 0)`} opacity={prog(s, 0, 7)}>
        <GlowBox x={x1} y={y - h / 2} w={w1} h={h} s={s} color={C.force} />
        <T x={x1 + w1 / 2} y={y - 22} size={25} weight={800} color={C.force} anchor="middle">NGUYÊN NHÂN</T>
        <T x={x1 + w1 / 2} y={y + 34} size={size} weight={800} anchor="middle">{cause}</T>
      </g>
      <Arrow x1={x1 + w1 + 26} y1={y} x2={x2 - 22} y2={y} k={prog(s, 12, 22)} color={C.chalk} width={13} />
      {s2 > 0 && (
        <g transform={`translate(${lerp(90, 0, popAt(s2))} 0)`} opacity={prog(s2, 0, 7)}>
          <GlowBox x={x2} y={y - h / 2} w={w2} h={h} s={s2} color={C.spin} />
          <T x={x2 + w2 / 2} y={y - 22} size={25} weight={800} color={C.spin} anchor="middle">KẾT QUẢ</T>
          <T x={x2 + w2 / 2} y={y + 34} size={size} weight={800} anchor="middle">{effect}</T>
        </g>
      )}
    </g>
  );
};

/* ---------- Khung hồ sơ ---------- */
export const NAMES = ['Cú chạm', 'Không khí', 'Khoảng cách', 'Đôi mắt', 'Lời khai'];
export const Hud: React.FC<{ n?: number }> = ({ n = 0 }) => (
  <g>
    <rect x={56} y={40} width={12} height={34} fill={C.spin} />
    <T x={84} y={67} size={28} weight={800} halo>HỒ SƠ 03/06/1997</T>
    {n > 0 && <T x={378} y={67} size={28} weight={600} color={C.chalkDim} halo>{`Bằng chứng ${n}: ${NAMES[n - 1]}`}</T>}
    {n > 0 && NAMES.map((_, i) => <rect key={i} x={W - 56 - (5 - i) * 58} y={48} width={46} height={12} rx={6} fill={i < n ? C.spin : '#fff'} opacity={i < n ? (i === n - 1 ? 1 : 0.6) : 0.18} />)}
  </g>
);
export const Note: React.FC<{ children: React.ReactNode; side?: 'left' | 'right'; opacity?: number }> = ({ children, side = 'left', opacity = 1 }) => (
  <T x={side === 'left' ? 56 : W - 56} y={H - 34} size={24} weight={500} color={C.chalkDim} anchor={side === 'left' ? 'start' : 'end'} opacity={opacity * 0.9} halo>{children}</T>
);

/** Thẻ mở bằng chứng, nằm trong khoảng đệm đầu cảnh. */
export const Card: React.FC<{ n: number; q: string }> = ({ n, q }) => {
  const { f, cue } = useShot();
  const end = cue(0) - 4;
  if (f > end) return null;
  const outK = prog(f, end - 11, end);
  return (
    <AbsoluteFill style={{ transform: `translateY(${-H * outK}px)` }}>
      <Svg bg={C.night}>
        <defs><radialGradient id="cg" cx="0.3" cy="0.5" r="0.75"><stop offset="0" stopColor="#123846" /><stop offset="1" stopColor={C.night} /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#cg)" />
        {Array.from({ length: 17 }, (_, i) => <line key={i} x1={i * 120} x2={i * 120} y1={0} y2={H} stroke="#fff" opacity={0.03} />)}
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1={0} x2={W} y1={i * 120} y2={i * 120} stroke="#fff" opacity={0.03} />)}
        <text x={lerp(120, 200, popAt(f, 9))} y={800} fontFamily={FONT} fontWeight={900} fontSize={760} fill={C.spin} opacity={prog(f, 0, 5)}>{n}</text>
        <rect x={810} y={352} width={760 * prog(f, 5, 20)} height={10} fill={C.spin} />
        <T x={810} y={318} size={46} weight={800} color={C.spin} opacity={prog(f, 3, 9)}>BẰNG CHỨNG SỐ {n}</T>
        <g transform={`translate(${lerp(120, 0, prog(f, 5, 15))} 0)`} opacity={prog(f, 5, 13)}><T x={804} y={510} size={138} weight={900}>{NAMES[n - 1]}</T></g>
        <T x={810} y={606} size={48} weight={500} color={C.chalkDim} opacity={prog(f, 13, 24)}>{q}</T>
        {NAMES.map((_, i) => <rect key={i} x={810 + i * 100} y={690} width={84} height={16} rx={8} fill={i < n ? C.spin : '#fff'} opacity={(i < n ? 1 : 0.16) * prog(f, 10 + i * 2, 16 + i * 2)} />)}
      </Svg>
      <Sfx at={0} name="hit" volume={0.75} />
      <Sfx at={Math.max(0, end - 14)} name="whoosh" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- Sân 3D + lớp chú thích dùng chung máy quay ---------- */
export const KIT = { france: '#2C56CF', brazil: '#FFC21F', brazilShort: '#2352B8', keeper: '#8E9BA8', boy: '#E6DFCB' };
type FieldProps = Omit<SceneProps, 'time' | 'figs'> & { wall?: boolean; keeper?: number | null; boy?: number | null; kicker?: Partial<Fig> | null; extra?: Fig[]; push?: number; children?: (v: View) => React.ReactNode; over?: React.ReactNode; n?: number; hud?: boolean };
export const Field: React.FC<FieldProps> = ({ cam, wall = true, keeper = 0, boy = 0, kicker = null, extra = [], push = 0.05, children, over, n, hud = true, ...rest }) => {
  const { f, dur, start } = useShot();
  const c: Cam = { ...cam, fov: cam.fov * (1 + push * 0.4 - push * (f / dur)) };
  const v = makeView(c);
  const br = 0.02 * Math.sin((start + f) / 13);
  const figs: Fig[] = [
    ...(wall ? WALL_X.map((x, i) => ({ x, y: P.wallY, h: 1.8 + [0.02, -0.03, 0.05, 0][i], color: KIT.france, shorts: '#EDF0F2', socks: '#C93A3E', dir: Math.PI, arms: 'cover' as const, crouch: 0.03 + br * (i % 2 ? 1 : -1) * 0.6 })) : []),
    ...(keeper !== null ? [{ x: 0.2 + keeper, y: 34.4, h: 1.86, color: KIT.keeper, shorts: '#20262B', hair: false, dir: Math.PI, arms: 'wide' as const, crouch: 0.22 + br }] : []),
    ...(boy !== null ? [{ x: 8.2, y: 37.2, h: 1.42, color: KIT.boy, shorts: '#35506B', socks: '#EDEBE2', dir: Math.PI, arms: 'head' as const, crouch: boy * 0.85 }] : []),
    ...(kicker ? [{ x: P.ballX + 0.42, y: -0.35, h: 1.68, color: KIT.brazil, shorts: KIT.brazilShort, socks: '#EDEBE2', hair: false, dir: 0, ...kicker }] : []),
    ...extra,
  ];
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Stage3D cam={c} time={(start + f) / 30} figs={figs} {...rest} />
      <Svg>
        {children?.(v)}
        {hud && <Hud n={n} />}
        {over}
      </Svg>
    </AbsoluteFill>
  );
};
/** Nền tối cho sơ đồ: ánh đèn studio và lưới mờ. */
export const Studio: React.FC<{ children: React.ReactNode; n?: number; tint?: string; cx?: number }> = ({ children, n, tint = '#164453', cx = 0.5 }) => {
  const { f, start } = useShot();
  const g = ((start + f) * 0.35) % 96;
  return (
    <Svg bg={C.night}>
      <defs><radialGradient id="st" cx={cx} cy="0.46" r="0.72"><stop offset="0" stopColor={tint} /><stop offset="0.55" stopColor="#0B2530" /><stop offset="1" stopColor={C.night} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#st)" />
      <g stroke="#fff" opacity={0.035} strokeWidth={2}>
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={i * 96 - g} x2={i * 96 - g} y1={0} y2={H} />)}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={W} y1={i * 96} y2={i * 96} />)}
      </g>
      {children}
      <Hud n={n} />
    </Svg>
  );
};
/** Thước đo có viền sáng giữa hai điểm trên sân. */
export const Measure: React.FC<{ v: View; a: V3; b: V3; label: string; s: number; drop?: number; size?: number; color?: string }> = ({ v, a, b, label, s, drop = 60, size = 60, color = C.force }) => {
  if (s <= 0) return null;
  const p = v.pt(a), q = v.pt(b), k = prog(s, 0, 12);
  const m = (p[0] + q[0]) / 2, y = Math.max(p[1], q[1]) + drop;
  const l = lerp(m, p[0], k), r = lerp(m, q[0], k);
  return (
    <g>
      <rect x={l} y={Math.min(p[1], q[1]) - 26} width={r - l} height={drop + 26} fill={color} opacity={0.16 + 0.1 * Math.sin(s / 6)} />
      <path d={`M${l} ${y - 22}V${y + 22}M${l} ${y}H${r}M${r} ${y - 22}V${y + 22}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
      <Plate x={m} y={y + size * 1.35} s={s - 8} text={label} size={size} color={color} />
    </g>
  );
};
export const Flash: React.FC<{ s: number; color?: string; k?: number }> = ({ s, color = '#fff', k = 0.55 }) => (s < 0 || s > 14 ? null : <rect width={W} height={H} fill={color} opacity={k * Math.exp(-s / 4)} />);
/** Vòng cung chỉ chiều xoay quanh quả bóng (ngược chiều kim đồng hồ). */
export const SpinArc: React.FC<{ x: number; y: number; r: number; k?: number; f: number }> = ({ x, y, r, k = 1, f }) => (
  <g opacity={k} transform={`rotate(${-f * 3.2} ${x} ${y})`}>
    {[0, 180].map((a) => (
      <g key={a} transform={`rotate(${a} ${x} ${y})`}>
        <path d={`M${x + r} ${y}A${r} ${r} 0 0 0 ${x - r * 0.34} ${y - r * 0.94}`} fill="none" stroke={C.spin} strokeWidth={r * 0.085} strokeLinecap="round" />
        <polygon points={`${x - r * 0.64},${y - r * 0.77} ${x - r * 0.42},${y - r * 1.08} ${x - r * 0.24},${y - r * 0.8}`} fill={C.spin} />
      </g>
    ))}
  </g>
);

/* ---------- Biểu tượng năm bằng chứng ---------- */
export const Icon: React.FC<{ n: number; x: number; y: number; f: number; k?: number }> = ({ n, x, y, f, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {n === 1 && <><Ball x={-24} y={-8} r={52} turn={f / 14} /><path d="M92 74L44 34Q30 22 40 8L52 -4Q62 -10 74 2L108 34Q118 46 108 60Z" fill={C.spin} stroke="none" /><path d="M54 24L70 8M68 38L84 22" stroke={C.ink} strokeWidth={7} /></>}
    {n === 2 && [-46, 0, 46].map((dy, i) => { const s = 9 * Math.sin(f / 12 + i); return <path key={dy} d={`M${88 + s} ${dy}H${-42 + i * 20 + s}q-40 0 -40 -28t31 -23`} stroke={C.air} strokeWidth={12} />; })}
    {n === 3 && <><path d="M-96 -34V34M96 -34V34M-96 0H96" stroke={C.chalk} strokeWidth={12} />{[-58, -20, 20, 58].map((d) => <path key={d} d={`M${d} -16V16`} stroke={C.spin} strokeWidth={8} />)}</>}
    {n === 6 && <><path d="M-84 40A84 84 0 0 1 84 40" stroke={C.chalk} strokeWidth={14} /><path d={`M0 40L${-58 + 10 * Math.sin(f / 9)} -4`} stroke={C.spin} strokeWidth={12} /><circle cx={0} cy={40} r={12} fill={C.spin} /></>}
    {n === 4 && <><path d="M-104 0Q0 -108 104 0Q0 108 -104 0Z" stroke={C.chalk} strokeWidth={12} /><circle cx={16 * Math.sin(f / 18)} cy={0} r={36} fill={C.spin} /><circle cx={16 * Math.sin(f / 18)} cy={0} r={15} fill={C.ink} /></>}
    {n === 5 && <><path d="M-84 -62H84Q98 -62 98 -48V28Q98 42 84 42H-8L-48 82V42H-84Q-98 42 -98 28V-48Q-98 -62 -84 -62Z" stroke={C.chalk} strokeWidth={12} /><path d="M-56 -26H56M-56 8H22" stroke={C.spin} strokeWidth={10} /></>}
  </g>
);
export const linearProg = (f: number, a: number, b: number) => prog(f, a, b, linear);
