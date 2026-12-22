import React, { useId } from 'react';
import { P, SPIN, STRAIGHT, at, atY, type Sample, type V3 } from './model';
import { C, FONT, H, W, lerp } from './theme';

/* ---------- Máy quay phối cảnh ---------- */
export type Cam = { eye: V3; target: V3; fov: number };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };

export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)) as V3,
  target: a.target.map((v, i) => lerp(v, b.target[i], k)) as V3,
  fov: lerp(a.fov, b.fov, k),
});

const NEAR = 0.5;
export const makeView = (cam: Cam) => {
  const fwd = norm(sub(cam.target, cam.eye));
  const right = norm(cross(fwd, [0, 0, 1]));
  const up = cross(right, fwd);
  const foc = H / 2 / Math.tan((cam.fov * Math.PI) / 360);
  const depth = (p: V3) => dot(sub(p, cam.eye), fwd);
  const pt = (p: V3): [number, number] => {
    const d = sub(p, cam.eye);
    const z = Math.max(NEAR, dot(d, fwd));
    return [W / 2 + (dot(d, right) / z) * foc, H / 2 - (dot(d, up) / z) * foc];
  };
  /** px trên mỗi mét tại điểm p */
  const scale = (p: V3) => foc / Math.max(NEAR, depth(p));
  /** Đường gấp khúc, cắt ở mặt phẳng gần. */
  const path = (pts: V3[]) => {
    let d = '';
    let pen = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const da = depth(a);
      if (i > 0) {
        const b = pts[i - 1];
        const db = depth(b);
        if (da < NEAR !== db < NEAR) {
          const k = (NEAR - db) / (da - db);
          const m: V3 = [lerp(b[0], a[0], k), lerp(b[1], a[1], k), lerp(b[2], a[2], k)];
          const q = pt(m);
          d += `${pen ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
          pen = true;
        }
      }
      if (da >= NEAR) {
        const q = pt(a);
        d += `${pen ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
        pen = true;
      } else pen = false;
    }
    return d;
  };
  /** Đa giác kín; rỗng khi nằm hoàn toàn sau máy quay. */
  const area = (pts: V3[]) => { const d = path([...pts, pts[0]]); return d ? `${d}Z` : ''; };
  return { pt, scale, path, area, topness: -fwd[2] };
};
export type View = ReturnType<typeof makeView>;

export const CAMS = {
  /** Sau lưng người sút, tầm truyền hình. */
  behind: { eye: [4.9, -22, 4.2], target: [3.7, 35, -1.25], fov: 13.4 } as Cam,
  top: { eye: [2, 6, 62], target: [2, 17.6, 0], fov: 37 } as Cam,
  /** Nhìn từ trên, sát khung thành để đo khoảng cách ở vạch cầu môn. */
  topGoal: { eye: [4, 25, 26], target: [4, 32, 0], fov: 32 } as Cam,
  high: { eye: [16, -24, 17], target: [1, 16, 0], fov: 34 } as Cam,
};

export const WALL_X = [1.75, 2.35, 2.95, 3.55];

/* ---------- Quả bóng xoay ---------- */
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO: V3[] = ([[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI], [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]] as V3[]).map(norm);
/**
 * turn: góc quay (rad) quanh trục thẳng đứng, dương = ngược chiều kim đồng hồ nhìn từ trên.
 * tilt: 0 = nhìn ngang, PI/2 = nhìn từ trên xuống.
 */
export const Ball: React.FC<{ x: number; y: number; r: number; turn?: number; tilt?: number; color?: string; opacity?: number }> = ({ x, y, r, turn = 0, tilt = Math.PI / 2, color = '#FFFFFF', opacity = 1 }) => {
  const id = useId().replace(/:/g, '');
  const ct = Math.cos(turn), st = Math.sin(turn), ca = Math.cos(tilt), sa = Math.sin(tilt);
  // Trả về [phải, lên, về phía người xem]
  const rot = (p: V3): V3 => {
    const q0 = p[0] * 0.94 - p[2] * 0.34, q2 = p[0] * 0.34 + p[2] * 0.94; // nghiêng cố định cho hoa văn đỡ đối xứng
    const X = q0 * ct - p[1] * st, Y = q0 * st + p[1] * ct, Z = q2;
    return [X, Y * sa + Z * ca, Z * sa - Y * ca];
  };
  const patch = (c: V3) => {
    const u = norm(cross(c, Math.abs(c[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
    const w = cross(c, u);
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2;
      const s = Math.sin(0.37), k = Math.cos(0.37);
      return rot([0, 1, 2].map((j) => c[j] * k + (u[j] * Math.cos(a) + w[j] * Math.sin(a)) * s) as V3);
    });
    if (pts.every((q) => q[2] < 0)) return null;
    return pts.map((q) => {
      const l = Math.hypot(q[0], q[1]);
      const f = q[2] < 0 ? 1 / l : 1;
      return `${(x + q[0] * f * r).toFixed(1)},${(y - q[1] * f * r).toFixed(1)}`;
    }).join(' ');
  };
  return (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={r} fill={color} />
      {ICO.map((c, i) => { const p = patch(c); return p ? <polygon key={i} points={p} fill={C.ink} stroke={C.ink} strokeWidth={r * 0.05} strokeLinejoin="round" /> : null; })}
      <circle cx={x} cy={y} r={r * 0.985} fill="none" stroke={color} strokeWidth={Math.max(1, r * 0.03)} />
      <radialGradient id={id} cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="0.38" stopColor="#9fb7bd" stopOpacity="0.05" /><stop offset="0.72" stopColor="#0a2230" stopOpacity="0.42" /><stop offset="1" stopColor="#041018" stopOpacity="0.8" /></radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      {r > 40 && <ellipse cx={x - r * 0.36} cy={y - r * 0.46} rx={r * 0.2} ry={r * 0.11} fill="#fff" opacity={0.35} transform={`rotate(-38 ${x - r * 0.36} ${y - r * 0.46})`} />}
    </g>
  );
};

/** Bóng trên sân; phóng to hơn thật để dễ theo dõi. */
export const BallAt: React.FC<{ v: View; p: V3; turn?: number; boost?: number; min?: number; color?: string; opacity?: number }> = ({ v, p, turn = 0, boost = 1.8, min = 10, color, opacity }) => {
  const [x, y] = v.pt(p);
  const r = Math.max(min, v.scale(p) * P.R * boost);
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.9} fill="#fff" opacity={0.07} /><circle cx={x} cy={y} r={r * 1.4} fill="#fff" opacity={0.1} />
      <Ball x={x} y={y} r={r} turn={turn} tilt={Math.asin(Math.max(0, Math.min(1, v.topness)))} color={color} opacity={opacity} />
    </g>
  );
};

/* ---------- Đường bay ---------- */
const slice = (s: Sample[], t0: number, t1: number): V3[] => {
  const n = 70;
  return t1 <= t0 ? [] : Array.from({ length: n + 1 }, (_, i) => at(s, lerp(t0, t1, i / n)).p);
};
export const Trail: React.FC<{ v: View; path?: Sample[]; from?: number; to: number; color?: string; width?: number; dash?: string; opacity?: number; ground?: boolean }> = ({ v, path = SPIN, from = 0, to, color = C.spin, width = 7, dash, opacity = 1, ground }) => {
  const pts = slice(path, from, to);
  if (!pts.length) return null;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
      {ground && <path d={v.path(pts.map((p) => [p[0], p[1], 0] as V3))} stroke={C.night} strokeWidth={width * 0.8} opacity={0.6} />}
      {!dash && <><path d={v.path(pts)} stroke={color} strokeWidth={width * 4.6} opacity={0.1} /><path d={v.path(pts)} stroke={color} strokeWidth={width * 2.4} opacity={0.22} /></>}
      <path d={v.path(pts)} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      {!dash && <path d={v.path(pts)} stroke="#fff" strokeWidth={width * 0.32} opacity={0.75} />}
    </g>
  );
};
/** Kéo thẳng hướng bay ngang tại thời điểm t tới vạch cầu môn; độ cao lấy theo đường bay để cùng mặt phẳng nhìn. */
export const aimLine = (t: number, k = 1): V3[] => {
  const s = at(SPIN, t);
  const slope = s.v[0] / s.v[1];
  const n = 40;
  return Array.from({ length: n + 1 }, (_, i) => {
    const y = lerp(s.p[1], lerp(s.p[1], P.D, k), i / n);
    return [s.p[0] + slope * (y - s.p[1]), y, atY(SPIN, y).p[2]] as V3;
  });
};
export const straightAt = (t: number) => at(STRAIGHT, t);

/* ---------- Chữ và mũi tên ---------- */
export const T: React.FC<{ x: number; y: number; size?: number; weight?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 40, weight = 600, color = C.chalk, anchor = 'start', opacity = 1, halo, children }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={opacity} {...(halo ? { stroke: '#06151A', strokeWidth: 9, paintOrder: 'stroke', strokeLinejoin: 'round' as const } : {})}>{children}</text>
);
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k?: number; color?: string; width?: number; opacity?: number }> = ({ x1, y1, x2, y2, k = 1, color = C.force, width = 12, opacity = 1 }) => {
  if (k <= 0.02) return null;
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = Math.min(width * 2.6, Math.hypot(ex - x1, ey - y1));
  const bx = ex - Math.cos(a) * h * 0.85, by = ey - Math.sin(a) * h * 0.85;
  const s = h * 0.62;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${bx - Math.sin(a) * s},${by + Math.cos(a) * s} ${bx + Math.sin(a) * s},${by - Math.cos(a) * s}`} fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};
export const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = 'none' }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', inset: 0, background: bg }}>{children}</svg>
);
