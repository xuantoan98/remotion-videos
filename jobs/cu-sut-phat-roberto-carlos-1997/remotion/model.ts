/**
 * Mô hình MINH HỌA đường bay quả bóng. KHÔNG phải bản tái dựng cú sút thật.
 *
 * Phương trình theo Dupeux, Le Goff, Quéré, Clanet, "The spinning ball spiral",
 * New J. Phys. 12 (2010) 093004:
 *   - lực cản  ~ U²  : dU/ds = -U / L            (pt. 2)
 *   - lực nâng ~ U·ω : dθ/ds = (S / L)·(U0 / U)  (pt. 6, 9; hệ số 4Cn/CD ≈ 1)
 *   - độ xoáy coi như không đổi trong lúc bay
 * Phần bổ sung của chúng ta: thêm trọng lực và trục xoay thẳng đứng để có đường bay 3D.
 *
 * Hệ trục (mét): x sang phải (nhìn từ người sút), y về phía khung thành, z lên trên.
 * Gốc x = giữa khung thành; y = 0 tại điểm đặt bóng.
 */
export type V3 = [number, number, number];

export const P = {
  L: 54, // m, chiều dài đặc trưng cho bóng đá - NJP 2010, bảng 1
  S: 0.21, // tham số xoáy cho bóng đá - NJP 2010, bảng 1
  R: 0.105, // m, bán kính - NJP 2010, bảng 1 (2R = 21 cm)
  D: 35, // m, khoảng cách "approximately 35 m" - NJP 2010, mục 4
  U0: 35, // m/s, GIẢ ĐỊNH: Physics World 1998 chỉ nói "có lẽ trên 30 m/s"
  g: 9.81,
  ballX: 4, // m, GIẢ ĐỊNH: nguồn chỉ nói "hơi chếch phải"
  endX: 3.5, // m, sát mép trong cột phải (cột ở 3,66 m)
  endZ: 0.9, // m, GIẢ ĐỊNH để minh họa
  goalHalf: 3.66,
  goalH: 2.44,
  wallY: 9.15,
};

export type Sample = { t: number; p: V3; v: V3 };
const DT = 0.002;

/** Tích phân đường bay tới khi bóng qua y = dist. */
export const simulate = (azimuth: number, elev: number, spin: number, dist = P.D): Sample[] => {
  const k = (spin * P.U0) / P.L;
  let p: V3 = [P.ballX, 0, P.R];
  let v: V3 = [P.U0 * Math.cos(elev) * Math.sin(azimuth), P.U0 * Math.cos(elev) * Math.cos(azimuth), P.U0 * Math.sin(elev)];
  const acc = (u: V3): V3 => {
    const sp = Math.hypot(u[0], u[1], u[2]);
    // ω hướng lên (ngược chiều kim đồng hồ nhìn từ trên): ω̂ × v = (-vy, vx, 0)
    return [(-sp * u[0]) / P.L - k * u[1], (-sp * u[1]) / P.L + k * u[0], (-sp * u[2]) / P.L - P.g];
  };
  const out: Sample[] = [{ t: 0, p, v }];
  for (let i = 1; i < 4000; i++) {
    const a = acc(v);
    const vm: V3 = [v[0] + (a[0] * DT) / 2, v[1] + (a[1] * DT) / 2, v[2] + (a[2] * DT) / 2];
    const am = acc(vm);
    p = [p[0] + vm[0] * DT, p[1] + vm[1] * DT, p[2] + vm[2] * DT];
    v = [v[0] + am[0] * DT, v[1] + am[1] * DT, v[2] + am[2] * DT];
    out.push({ t: i * DT, p, v });
    if (p[1] >= dist) break;
  }
  return out;
};

const last = (s: Sample[]) => s[s.length - 1];

const solve = () => {
  let az = 0.07;
  let el = 0.2;
  for (let i = 0; i < 40; i++) {
    const e = last(simulate(az, el, P.S));
    az += (P.endX - e.p[0]) / P.D;
    el += (P.endZ - e.p[2]) / P.D;
  }
  return { az, el };
};

export const AIM = solve();
export const SPIN = simulate(AIM.az, AIM.el, P.S);
/** Cùng tốc độ, cùng hướng, không xoáy. */
export const STRAIGHT = simulate(AIM.az, AIM.el, 0);
export const T_END = last(SPIN).t;

export const at = (path: Sample[], t: number): Sample => {
  const i = Math.max(0, Math.min(path.length - 1, t / DT));
  const a = path[Math.floor(i)];
  const b = path[Math.min(path.length - 1, Math.floor(i) + 1)];
  const f = i - Math.floor(i);
  const mix = (q: V3, r: V3): V3 => [q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f, q[2] + (r[2] - q[2]) * f];
  return { t, p: mix(a.p, b.p), v: mix(a.v, b.v) };
};

export const speed = (s: Sample) => Math.hypot(...s.v);
export const atY = (path: Sample[], y: number) => path.find((s) => s.p[1] >= y) ?? last(path);

/** Các con số được nhắc trong lời đọc. Kiểm tra bằng: node scripts (xem README của job). */
export const FACTS = (() => {
  const dev = (dist: number) => {
    const a = last(simulate(AIM.az, AIM.el, P.S, dist)).p[0];
    const b = last(simulate(AIM.az, AIM.el, 0, dist)).p[0];
    return b - a;
  };
  const h = atY(SPIN, P.D / 2);
  const extrap = h.p[0] + (h.v[0] / h.v[1]) * (P.D - h.p[1]);
  const end = last(SPIN);
  return {
    flightTime: T_END,
    spinRevPerSec: (P.S * P.U0) / P.R / (2 * Math.PI),
    dev35: dev(35),
    dev20: dev(20),
    speedRatio: speed(end) / P.U0,
    curvatureRatio: P.U0 / speed(end),
    straightMissesPostBy: last(STRAIGHT).p[0] - P.goalHalf,
    halfwayExtrapMissesPostBy: extrap - P.goalHalf,
    maxHeight: Math.max(...SPIN.map((s) => s.p[2])),
    maxX: Math.max(...SPIN.map((s) => s.p[0])),
    yAtMaxX: SPIN.reduce((m, s) => (s.p[0] > m.p[0] ? s : m)).p[1],
    xAtWall: atY(SPIN, P.wallY).p[0],
    zAtWall: atY(SPIN, P.wallY).p[2],
    aimDeg: (AIM.az * 180) / Math.PI,
    elevDeg: (AIM.el * 180) / Math.PI,
  };
})();
