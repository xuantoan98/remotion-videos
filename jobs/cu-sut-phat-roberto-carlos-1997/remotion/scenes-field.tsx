import React from 'react';
import { AbsoluteFill } from 'remotion';
import { AIM, P, SPIN, STRAIGHT, T_END, at, atY, simulate, type Sample, type V3 } from './model';
import { Sfx, useShot } from './timeline';
import { C, H, W, lerp, linear, prog } from './theme';
import { Arrow, Ball, BallAt, CAMS, Svg, T, Trail, aimLine, mixCam, type Cam, type View } from './field';
import { Card, CauseEffect, Field, Flash, Formula, GlowBox, Hud, Measure, Note, Plate, SIM, Tag, clamp, linearProg, popAt } from './ui';

const D = P.D;
export const spinTurn = (f: number) => (f / 30) * Math.PI * 2 * 1.3; // xoay chậm hơn thật để mắt thấy được chiều quay
const END: V3 = at(SPIN, T_END).p;
const STRAIGHT_END: V3 = at(STRAIGHT, 9).p;
const T_STRAIGHT = STRAIGHT[STRAIGHT.length - 1].t;
const HALF = simulate(AIM.az, AIM.el, P.S * 0.5);
const DEG1 = simulate(AIM.az + Math.PI / 180, AIM.el, P.S);
const endOf = (s: Sample[]) => s[s.length - 1];
const flat = (p: V3): V3 => [p[0], D, 0];
const ballR = 0.17;
const swish = (f: number, a: number) => (f < a ? 0 : Math.exp(-(f - a) / 16) * (0.75 + 0.25 * Math.cos((f - a) / 2.4)));
const netRest = (inNet: number): V3 => [lerp(END[0], 2.7, Math.min(1, inNet / 14)), lerp(D, D + 1.6, Math.min(1, inNet / 10)), Math.max(P.R, END[2] - (inNet / 14) ** 2 * 0.5)];
const Dash: React.FC<{ v: View; pts: V3[]; o?: number; color?: string; w?: number }> = ({ v, pts, o = 1, color = C.chalk, w = 6 }) => <path d={v.path(pts)} fill="none" stroke={color} strokeWidth={w} strokeDasharray="4 17" strokeLinecap="round" opacity={o} />;
const mid = (v: View, p: V3) => v.pt(p);

/* ---------- Mở đầu ---------- */
const KICK: Partial<{ kick: number; run: number; amp: number }> = { kick: 0.95 };
export const Hook: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const kick = 5, frz = cue(0) - 3;
  const t1 = 0.27 * T_END, t2 = 0.36 * T_END;
  const go = cue(4, 0.8), goal = cue(5, 0.5);
  const t = f < frz ? lerp(0, t1, linearProg(f, kick, frz)) : f < go ? lerp(t1, t2, linearProg(f, frz, go)) : lerp(t2, T_END, prog(f, go, goal, (n) => 0.35 * n + 0.65 * n * n));
  const base: Cam = { eye: [4.9, -22, 4.2], target: [3.6, 35, -1.0], fov: 14.4 };
  const tight: Cam = { eye: [4.9, -20, 4], target: [4, 35, -0.5], fov: 11.4 };
  let cam = mixCam(base, tight, linearProg(f, 0, cue(1, 1)));
  cam = mixCam(cam, { eye: [5.4, -10, 3], target: [7.2, 37, 1.1], fov: 5.6 }, prog(f, cue(2) - 6, cue(2) + 14));
  cam = mixCam(cam, { eye: [4.2, -10, 3], target: [0.4, 34.4, 1.1], fov: 5.2 }, prog(f, cue(3) - 6, cue(3) + 14));
  cam = mixCam(cam, { eye: [4.9, -20, 3.8], target: [4.1, 35, 0.1], fov: 10.6 }, prog(f, cue(4) - 4, cue(4) + 22));
  const aim = on(1, 0.62, 18) * (1 - prog(f, go, go + 16));
  const inNet = Math.max(0, f - goal);
  const p = f < goal ? at(SPIN, t).p : netRest(inNet);
  const frozen = f > frz && f < go;
  return (
    <>
      <Field cam={cam} boy={on(2, 0.45, 10)} shake={swish(f, goal + 5)} kicker={KICK} push={0.03} balls={[{ p, r: ballR }]} dim={frozen ? 0.8 : 1} hud={false}
        over={<>
          <Flash s={f - frz} />
          <Flash s={f - goal - 4} color={C.spin} k={0.4} />
          {frozen && <g opacity={0.85}><rect x={56} y={44} width={11} height={36} fill={C.chalk} /><rect x={76} y={44} width={11} height={36} fill={C.chalk} /><T x={104} y={75} size={32} weight={800} halo>DỪNG HÌNH</T></g>}
          <Note>{SIM}</Note>
        </>}>
        {(v) => {
          const line = aimLine(t, Math.max(0.01, on(1, 0.62, 18)));
          const tip = v.pt(line[line.length - 1]), b = v.pt(p), w = v.pt([1.7, P.wallY, 1.1]), boy = v.pt([8.2, 37.2, 1]), kp = v.pt([0.2, 34.4, 1.3]);
          const wide = f < cue(2) - 4 ? 1 : 0;
          return (
            <g>
              <Trail v={v} to={t} width={7} ground />
              {aim > 0 && <Dash v={v} pts={line} o={aim * (f < cue(2) || f > cue(4) ? 1 : 0.3)} />}
              <BallAt v={v} p={p} turn={spinTurn(frozen ? frz + (f - frz) * 0.15 : f)} boost={2} min={14} />
              <Tag x={w[0]} y={w[1]} dx={-120} dy={-30} s={since(1, 0.24)} text="Hàng rào: 4 người" color={C.air} out={wide} />
              <Tag x={tip[0]} y={tip[1]} dx={80} dy={130} s={since(1, 0.8)} text="Đang bay ra ngoài" color={C.force} out={wide} />
              <Tag x={boy[0]} y={boy[1]} dx={-150} dy={-190} s={since(2, 0.05)} text="Cậu bé nhặt bóng" sub="đã cúi đầu né" out={f < cue(3) - 5 ? 1 : 0} ring={90} />
              <Tag x={kp[0]} y={kp[1]} dx={220} dy={-170} s={since(3, 0.12)} text="Thủ môn Barthez" sub="đứng im" out={f < cue(4) - 3 ? 1 : 0} ring={110} />
              {f > goal && <Plate x={1520} y={830} s={f - goal - 12} text="VÀO!" size={110} />}
              <circle cx={b[0]} cy={b[1]} r={46} fill="none" stroke={C.chalk} strokeWidth={4} opacity={frozen && wide ? 0.8 : 0} strokeDasharray="36 24" transform={`rotate(${f * 2} ${b[0]} ${b[1]})`} />
            </g>
          );
        }}
      </Field>
      <Sfx at={kick - 2} name="kick" volume={0.8} />
      <Sfx at={frz} name="hit" volume={0.6} />
      <Sfx at={cue(1, 0.24)} name="tick" /><Sfx at={cue(1, 0.8)} name="tick" /><Sfx at={cue(2, 0.05)} name="tick" /><Sfx at={cue(3, 0.12)} name="tick" />
      <Sfx at={go - 45} name="riser" volume={0.55} />
      <Sfx at={goal - 1} name="post" volume={0.4} /><Sfx at={goal + 4} name="net" volume={0.5} /><Sfx at={goal + 6} name="roar" volume={0.6} />
    </>
  );
};

/** Trích lời và câu hỏi "ai biết?" */
export const Quote: React.FC = () => {
  const { f, dur, cue, on, since } = useShot();
  const cam = mixCam({ eye: [-14, 4, 7], target: [6, 40, 3], fov: 40 }, { eye: [-6, 2, 6], target: [8, 40, 4], fov: 38 }, linearProg(f, 0, dur));
  const quote = 1 - on(2, 0, 8), list = on(2, 0, 8) * (1 - on(3, -0.6, 8));
  const words = '“Đến hôm nay, tôi cũng không biết.”'.split(' ');
  const rows: [string, string, number][] = [['Người sút', 'không biết', 0.18], ['Thủ môn', 'không hiểu', 0.43], ['Vậy thì', 'ai biết?', 0.78]];
  return (
    <>
      <Field cam={cam} wall={false} boy={null} keeper={null} dim={0.6 * (1 - 0.75 * on(3, -0.6, 8))} hud={false}
        over={<>
          <g opacity={quote}>
            <T x={W / 2} y={330} size={52} weight={600} anchor="middle" color={C.chalkDim} opacity={on(0, 0.02)}>20 năm sau, người ta hỏi Roberto Carlos: ông làm thế nào vậy?</T>
            {(() => {
              const lines = [words.slice(0, 3), words.slice(3)];
              return lines.map((l, r) => (
                <text key={r} x={W / 2} y={530 + r * 150} textAnchor="middle" fontFamily="Noto Sans" fontWeight={900} fontSize={128} fill={r ? C.spin : C.chalk}>
                  {l.map((w, i) => <tspan key={i} opacity={on(1, 0.38 + (r * 3 + i) * 0.075, 6)}>{w}{' '}</tspan>)}
                </text>
              ));
            })()}
            <T x={W / 2} y={790} size={36} weight={600} anchor="middle" color={C.chalkDim} opacity={on(1, 0.85)}>Roberto Carlos, năm 2017</T>
          </g>
          <g opacity={list}>
            {rows.map(([a, b, k], i) => (
              <g key={a} opacity={on(2, k, 6)}>
                <T x={880} y={390 + i * 170} size={92} weight={800} anchor="end">{a}</T>
                <Plate x={960} y={360 + i * 170} s={since(2, k + 0.04)} text={b} size={76} anchor="start" color={i === 2 ? C.spin : C.force} />
              </g>
            ))}
          </g>
          {f > cue(3) - 2 && <T x={W / 2} y={600} size={lerp(230, 200, popAt(f - cue(3) + 2, 9))} weight={900} anchor="middle" color={C.spin}>Vật lý biết.</T>}
          <Flash s={f - cue(3) + 1} k={0.35} />
          {f < cue(2) && <Note side="right">Nguồn: ESPN, 2017 (lược dịch)</Note>}
        </>} />
      <Sfx at={cue(2, 0.18)} name="tick" /><Sfx at={cue(2, 0.43)} name="tick" /><Sfx at={cue(2, 0.78)} name="tick" />
      <Sfx at={cue(3) - 1} name="hit" volume={0.9} />
    </>
  );
};

/* ---------- Hiện trường ---------- */
export const Context: React.FC = () => {
  const { f, dur, on, cue, since } = useShot();
  const cam = mixCam({ eye: [46, 2, 24], target: [2, 24, 1], fov: 44 }, { eye: [11, -15, 5.2], target: [2.2, 20, 1.2], fov: 38 }, prog(f, 0, cue(1, 0.45)));
  const c2 = mixCam(cam, { eye: [5.4, -9, 2.2], target: [2.4, 30, 1.6], fov: 30 }, prog(f, cue(1, 0.5), dur));
  return (
    <>
      <Field cam={c2} wall={false} balls={[{ p: [P.ballX, 0, P.R], r: ballR }]}
        over={<>
          <Plate x={96} y={250} s={since(0, 0.18)} text="LYON, PHÁP" size={96} anchor="start" color={C.air} out={1 - on(1, 0.42, 8)} />
          <Plate x={96} y={450} s={since(0, 0.55)} text="03/06/1997" size={72} anchor="start" out={1 - on(1, 0.42, 8)} />
          <Plate x={W - 96} y={270} s={since(1, 0.02)} text="PHÚT 21" sub="Brazil hưởng đá phạt" size={96} anchor="end" out={1 - on(1, 0.62, 8)} />
          <Note side="right">Nguồn: Sky Sports, ESPN</Note>
        </>}>
        {(v) => {
          const b = v.pt([P.ballX, 0, P.R]), g = v.pt([0, D, 1.2]);
          return (
            <g>
              <Dash v={v} pts={[[P.ballX, 0, 0.05], [lerp(P.ballX, 0, on(1, 0.76, 24)), lerp(0, D, on(1, 0.76, 24)), 0.05]]} o={on(1, 0.76, 6)} color={C.force} w={8} />
              <BallAt v={v} p={[P.ballX, 0, P.R]} min={14} />
              <Tag x={b[0]} y={b[1]} dx={130} dy={-90} s={since(1, 0.3)} text="Điểm đá phạt" out={1 - on(1, 0.72, 8)} />
              <Tag x={g[0]} y={g[1]} dx={-190} dy={-190} s={since(1, 0.82)} text="Xa kinh khủng!" color={C.force} size={58} ring={96} />
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(0, 0.18)} name="stamp" /><Sfx at={cue(0, 0.55)} name="stamp" /><Sfx at={cue(1, 0.02)} name="stamp" /><Sfx at={cue(1, 0.82)} name="hit" volume={0.5} />
    </>
  );
};

const Bus: React.FC<{ v: View; y0: number; z: number; color: string; o: number }> = ({ v, y0, z, color, o }) => {
  const L = 11.4, x0 = P.ballX - 1.25, x1 = P.ballX + 1.25, hh = 3;
  const q = (x: number, y: number, h: number): V3 => [x, y0 + y, z + h];
  const face = (pts: V3[], fill: string) => <path d={v.area(pts)} fill={fill} stroke={C.night} strokeWidth={2} strokeLinejoin="round" />;
  return (
    <g opacity={o}>
      <path d={v.area([[x0 - 0.4, y0, 0], [x1 + 0.9, y0, 0], [x1 + 0.9, y0 + L, 0], [x0 - 0.4, y0 + L, 0]])} fill="#000" opacity={0.4 * Math.exp(-z / 6)} />
      {face([q(x0, 0, 0), q(x1, 0, 0), q(x1, 0, hh), q(x0, 0, hh)], '#A8842A')}
      {face([q(x1, 0, 0), q(x1, L, 0), q(x1, L, hh), q(x1, 0, hh)], color)}
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={v.area([q(x1, 0.7 + i * 1.75, 1.3), q(x1, 2.1 + i * 1.75, 1.3), q(x1, 2.1 + i * 1.75, 2.5), q(x1, 0.7 + i * 1.75, 2.5)])} fill="#16323E" />)}
      {[2, 9.2].map((w) => { const c = v.pt(q(x1 + 0.02, w, 0.45)); return <circle key={w} cx={c[0]} cy={c[1]} r={v.scale(q(x1, w, 0)) * 0.48} fill="#11181C" />; })}
      {face([q(x0, 0, hh), q(x1, 0, hh), q(x1, L, hh), q(x0, L, hh)], '#FFDB72')}
    </g>
  );
};
export const Distance: React.FC = () => {
  const { f, dur, cue, on, since } = useShot();
  const cam = mixCam({ eye: [27, 5, 19], target: [3, 17.5, 0], fov: 50 }, { eye: [25, 9, 17], target: [3, 17.5, 0], fov: 48 }, linearProg(f, 0, dur));
  const marks: [number, string, string, number, number][] = [[30, '30 m', 'Physics World, 1998', 0.6, -1.8], [36.6, '36,6 m (40 yard)', 'FourFourTwo', 0.84, 1.8], [35, 'khoảng 35 m', 'New Journal of Physics, 2010', 9, 0]];
  const pick = on(1, 0.1, 12), bus = on(2, 0, 8);
  return (
    <>
      <Field cam={cam} wall={false} balls={[{ p: [P.ballX, 0, P.R], r: ballR }]} over={<><Plate x={96} y={240} s={since(0, 0.02)} text="Xa bao nhiêu?" size={72} anchor="start" out={1 - on(0, 0.5, 8)} /><Note>Các nguồn ghi khác nhau; video dùng 35 m</Note><Note side="right">{bus ? 'Xe buýt dài khoảng 12 m' : ''}</Note></>}>
        {(v) => (
          <g>
            {marks.map(([d, label, src, k0, dx], i) => {
              const s = i === 2 ? since(1, 0.1) : since(0, k0), k = prog(s, 0, 16);
              if (k <= 0) return null;
              const x = P.ballX + dx, a: V3 = [x, D - d, 0.04], e: V3 = [x, lerp(D - d, D, k), 0.04], p = v.pt([x, D - d * (i === 2 ? 0.52 : i ? 0.24 : 0.8), 0.04]);
              const col = i === 2 ? C.spin : C.chalk;
              return <g key={d} opacity={i === 2 ? 1 - bus * 0.75 : 1 - 0.8 * pick}>
                <path d={v.path([a, e])} stroke={col} strokeWidth={i === 2 ? 22 : 13} opacity={0.2} strokeLinecap="round" /><path d={v.path([a, e])} stroke={col} strokeWidth={i === 2 ? 9 : 6} strokeLinecap="round" />
                <Tag x={p[0]} y={p[1]} dx={i === 0 ? -140 : i === 1 ? 170 : -160} dy={i === 0 ? -230 : i === 1 ? 120 : -210} s={s} text={label} sub={src} color={i === 2 ? C.spin : C.air} size={i === 2 ? 60 : 42} out={i === 2 ? 1 - bus : 1 - pick} ring={20} />
              </g>;
            })}
            {[2, 1, 0].map((i) => { const s = since(2, 0.42 + i * 0.16); return s > 0 ? <Bus key={i} v={v} y0={0.2 + i * 11.75} z={14 * (1 - prog(s, 0, 9, (n) => n * n))} color={['#F2B51F', '#F6C545', '#F2B51F'][i]} o={prog(s, 0, 4)} /> : null; })}
            {since(2, 0.9) > 0 && (() => { const p = v.pt([P.ballX, 17.5, 3.2]); return <Tag x={p[0]} y={p[1]} dx={-170} dy={-230} s={since(2, 0.9)} text="≈ 3 xe buýt" size={64} />; })()}
            {!bus && <BallAt v={v} p={[P.ballX, 0, P.R]} min={13} />}
          </g>
        )}
      </Field>
      <Sfx at={cue(0, 0.6)} name="tick" /><Sfx at={cue(0, 0.84)} name="tick" /><Sfx at={cue(1, 0.1)} name="stamp" />
      {[0, 1, 2].map((i) => <Sfx key={i} at={cue(2, 0.42 + i * 0.16) + 8} name="stamp" volume={0.7} />)}
    </>
  );
};

export const Setup: React.FC = () => {
  const { f, dur, cue, on, since } = useShot();
  const back: V3 = [1.4, -13.2, 0], start: V3 = [P.ballX + 0.42, -0.35, 0];
  const out = prog(f, cue(1, 0.05), cue(1, 0.92), linear);
  const hit = cue(3, 0.92), run = prog(f, cue(3, 0.02), hit, (n) => 0.35 * n + 0.65 * n * n);
  const pos = run > 0 ? run : 1 - out;
  const px = lerp(back[0], start[0], pos), py = lerp(back[1], start[1], pos);
  let cam = mixCam({ eye: [9.5, -8, 3.6], target: [2.6, 9, 1.2], fov: 40 }, { eye: [9, -8.6, 3.8], target: [2.6, 9, 1.2], fov: 38 }, linearProg(f, 0, cue(1)));
  cam = mixCam(cam, { eye: [13, -31, 9], target: [2.2, 0, 0.5], fov: 34 }, prog(f, cue(1) - 4, cue(1, 0.35)));
  cam = mixCam(cam, { eye: [back[0] - 2.2, -18.6, 1.7], target: [3.4, 8, 1.2], fov: 38 }, prog(f, cue(2) - 6, cue(2) + 26));
  cam = mixCam(cam, { eye: [px + 1.7, py - 4.6, 1.5], target: [P.ballX - 0.3, 7, 0.9], fov: 44 }, prog(f, cue(3) - 8, cue(3) + 14));
  const n = Math.min(18, Math.round(out * 18));
  const kicking = f >= hit - 5;
  const flyT = prog(f, hit, hit + 24, linear) * T_END * 0.8;
  return (
    <>
      <Field cam={cam} push={0.02} balls={[{ p: at(SPIN, flyT).p, r: ballR }]}
        kicker={{ x: px, y: py, dir: Math.atan2(P.ballX - px, -py + 0.5) * 0.7, ...(kicking ? { kick: lerp(-0.7, 1.05, prog(f, hit - 5, hit + 5, linear)) } : out > 0 && out < 1 ? { run: f * 0.33, amp: 0.45 } : run > 0 ? { run: f * 0.62, amp: 1.1 } : {}) }}
        over={<>
          {out > 0 && f < cue(2) + 60 && (() => { const s = since(1, 0.05); return <g opacity={1 - on(2, 0.45, 10)}><GlowBox x={96} y={150} w={400} h={250} s={s} /><T x={296} y={300} size={150} weight={900} anchor="middle" color={C.spin}>{n}</T><T x={296} y={368} size={46} weight={800} anchor="middle">bước lùi</T></g>; })()}
          <Flash s={f - hit} k={0.8} />
          <Note>Vị trí ngang là giả định minh họa</Note><Note side="right" opacity={on(1, 0)}>Nguồn: Sky Sports</Note>
        </>}>
        {(v) => {
          const b = v.pt([P.ballX, 0, P.R]), w = v.pt([2.65, P.wallY, 1.4]), z = v.pt([1.75, P.wallY, 1.6]), c = v.pt([back[0], back[1], 0]);
          const o1 = 1 - on(1, 0.02, 8);
          return (
            <g>
              {Array.from({ length: 19 }, (_, i) => { const k = i / 18, q = v.pt([lerp(start[0], back[0], k), lerp(start[1], back[1], k), 0.02]); const r = v.scale([lerp(start[0], back[0], k), lerp(start[1], back[1], k), 0]) * 0.11; return f > cue(1) && out >= k - 0.02 && f < cue(2) + 6 ? <g key={i} opacity={1 - prog(f, cue(2) - 8, cue(2) + 4)}><circle cx={q[0]} cy={q[1]} r={r * 2.2} fill={C.spin} opacity={0.18} /><circle cx={q[0]} cy={q[1]} r={r} fill={C.spin} opacity={0.95} /></g> : null; })}
              {flyT > 0 && <Trail v={v} to={flyT} width={9} />}
              <BallAt v={v} p={at(SPIN, flyT).p} min={12} boost={1.3} turn={spinTurn(f) * (flyT > 0 ? 1 : 0)} />
              <Tag x={b[0]} y={b[1]} dx={120} dy={-120} s={since(0, 0.08)} text="Hơi chếch phải" out={o1} />
              <Tag x={w[0]} y={w[1]} dx={-260} dy={-250} s={since(0, 0.5)} text="Hàng rào Pháp" sub="4 người" color={C.air} out={o1} ring={150} />
              <Tag x={z[0]} y={z[1]} dx={330} dy={-330} s={since(0, 0.88)} text="Có cả Zidane" color={C.air} out={0} />
              <Tag x={c[0]} y={c[1]} dx={150} dy={110} s={since(1, 0.88)} text="Vòng tròn giữa sân" out={1 - on(2, 0, 8)} ring={46} />
              {since(0, 0.86) > 0 && <Plate x={W - 300} y={250} s={since(0, 0.86)} text="Có cả Zidane" color={C.air} out={o1} />}
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(0, 0.08)} name="tick" /><Sfx at={cue(0, 0.5)} name="tick" /><Sfx at={cue(0, 0.86)} name="tick" /><Sfx at={cue(1, 0.88)} name="stamp" />
      <Sfx at={cue(2, 0.7)} name="riser" volume={0.7} /><Sfx at={hit} name="kick" volume={1} /><Sfx at={hit} name="hit" volume={0.5} />
      {dur > 0 && null}
    </>
  );
};

export const Gap: React.FC = () => {
  const { f, cue, since } = useShot();
  const cam = mixCam({ ...CAMS.top, fov: 38 }, CAMS.topGoal, prog(f, cue(0, 0.7), cue(1, 0.7)));
  const tS = prog(f, cue(0, 0.12), cue(0, 0.6), linear) * T_STRAIGHT;
  const tC = prog(f, cue(1, 0), cue(1, 1) + 8, linear) * T_END;
  return (
    <>
      <Field cam={cam} boy={null} balls={[{ p: at(SPIN, tC).p, r: ballR }]} over={<><Note>{SIM}</Note><Flash s={f - cue(1, 1) - 6} color={C.spin} k={0.3} /></>}>
        {(v) => {
          const a = v.pt(STRAIGHT_END), b = v.pt(END);
          return (
            <g>
              <Trail v={v} path={STRAIGHT} to={Math.max(0.001, tS)} color={C.chalk} dash="4 17" width={7} />
              <Trail v={v} to={tC} width={9} />
              <BallAt v={v} p={at(STRAIGHT, tS).p} min={14} color="#C9D2D2" opacity={tC > 0 ? 0.6 : 1} />
              {tC > 0 && <BallAt v={v} p={at(SPIN, tC).p} turn={spinTurn(f)} min={15} />}
              <Tag x={a[0]} y={a[1]} dx={90} dy={-110} s={since(0, 0.62)} text="Đáng lẽ tới đây" sub="ra ngoài, cách cột gần 3 m" color={C.chalk} />
              <Tag x={b[0]} y={b[1]} dx={-150} dy={170} s={since(1, 0.9)} text="Thực tế: vào lưới" />
              <Measure v={v} a={flat(END)} b={flat(STRAIGHT_END)} label="≈ 3,1 m" s={since(2, 0.02)} drop={64} size={66} />
              <Plate x={W / 2 + 480} y={860} s={since(2, 0.68)} text="Cái gì đã kéo nó?" color={C.force} size={62} />
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(0, 0.62)} name="tick" /><Sfx at={cue(1, 0.9)} name="stamp" /><Sfx at={cue(2, 0.02)} name="tick" /><Sfx at={cue(2, 0.68)} name="hit" volume={0.6} />
    </>
  );
};

/* ---------- Bằng chứng 2: vặn từng con số ---------- */
export const FormulaScene: React.FC = () => {
  const { f, dur, cue, on, since } = useShot();
  const cam: Cam = { eye: [3.2, 18.5, 47], target: [3.2, 29, 0], fov: lerp(40, 38.5, f / dur) };
  const runs: [Sample[], number, string, string, string][] = [[STRAIGHT, 2, C.chalk, 'Xoáy 0', 'Ra ngoài'], [HALF, 3, C.air, 'Xoáy một nửa', 'Vẫn ra ngoài'], [SPIN, 4, C.spin, 'Đủ xoáy', 'BÀN THẮNG']];
  const dial = f < cue(2) ? 1 : f < cue(3) ? 1 - prog(f, cue(2), cue(2) + 14) : f < cue(4) ? 0.5 * prog(f, cue(3), cue(3) + 14) : 0.5 + 0.5 * prog(f, cue(4) - 4, cue(4) + 9);
  const goal = cue(4, 0.72);
  return (
    <>
      <Field n={2} cam={cam} wall={false} boy={null} dim={lerp(0.45, 0.95, on(2, -0.1, 14))} shake={swish(f, goal + 4)} push={0}
        over={<>
          <Formula y={lerp(500, 178, on(2, -0.1, 16))} size={lerp(64, 46, on(2, -0.1, 16))} terms={[
            { t: 'LỰC ĐẨY NGANG', s: since(0, 0.36), color: C.force, hot: 0 },
            { t: 'TỐC ĐỘ XOAY', s: since(0, 0.68), color: C.spin, op: '~', hot: f > cue(2) ? 1 : 0, sub: f > cue(2) ? `${Math.round(dial * 100)}%` : undefined },
            { t: 'TỐC ĐỘ BAY', s: since(0, 0.86), color: C.chalk, op: '×' },
          ]} />
          <T x={W / 2} y={690} size={50} weight={600} anchor="middle" color={C.chalkDim} opacity={on(1, 0.1) * (1 - on(2, -0.1, 8))}>Đổi một nguyên nhân, kết quả đổi theo</T>
          <g opacity={on(2, 0)}>
            <T x={96} y={400} size={40} weight={800} color={C.spin}>ĐỘ XOÁY</T>
            <rect x={96} y={440} width={390} height={26} rx={13} fill="#fff" opacity={0.18} /><rect x={96} y={440} width={390 * dial} height={26} rx={13} fill={C.spin} />
            <circle cx={96 + 390 * dial} cy={453} r={30} fill={C.chalk} stroke={C.spin} strokeWidth={8} />
            <Ball x={290} y={800} r={104} turn={(f / 30) * 6 * dial} />
          </g>
          <Flash s={f - goal} color={C.spin} k={0.45} />
          <Note>{SIM}</Note><Note side="right">Phương trình: Dupeux và cộng sự, 2010</Note>
        </>}>
        {(v) => (
          <g>
            {runs.map(([path, i, col, , res]) => {
              const a = cue(i, i === 4 ? 0.1 : 0.3), b = i === 4 ? goal : cue(i, 0.86);
              if (f < a) return null;
              const t = linearProg(f, a, b) * endOf(path).t, e = v.pt(endOf(path).p);
              const past = i < 4 && f > cue(i + 1) ? 0.5 : 1;
              return (
                <g key={i}>
                  <g opacity={past}><Trail v={v} path={path} to={t} color={col} width={i === 4 ? 10 : 7} dash={i === 2 ? '4 17' : undefined} /></g>
                  <BallAt v={v} p={at(path, t).p} min={14} turn={spinTurn(f) * (i - 2) * 0.5} opacity={past} />
                  <Tag x={e[0]} y={e[1]} dx={i === 4 ? -100 : 70} dy={[-70, 70, 260][i - 2]} s={f - b} text={res} color={i === 4 ? C.spin : C.force} size={i === 4 ? 62 : 42} ring={24} />
                </g>
              );
            })}
          </g>
        )}
      </Field>
      <Sfx at={cue(0, 0.36)} name="stamp" /><Sfx at={cue(0, 0.68)} name="stamp" /><Sfx at={cue(0, 0.86)} name="stamp" />
      <Sfx at={cue(2, 0.86)} name="tick" /><Sfx at={cue(3, 0.86)} name="tick" /><Sfx at={goal} name="net" volume={0.6} /><Sfx at={goal} name="roar" volume={0.45} />
    </>
  );
};

/* ---------- Bằng chứng 3: hai đồng hồ, 20 m và 35 m ---------- */
const Gauge: React.FC<{ y: number; label: string; value: number; color: string; s: number }> = ({ y, label, value, color, s }) => {
  if (s <= 0) return null;
  const cx = 270, r = 140, a = (k: number) => Math.PI * (1 + k);
  const pt = (k: number, q: number): [number, number] => [cx + q * Math.cos(a(k)), y + q * Math.sin(a(k))];
  const p0 = pt(0, r).join(' '), p1 = pt(1, r).join(' '), pv = pt(clamp(value, 0.001, 0.999), r).join(' '), nd = pt(value, r - 30);
  return (
    <g opacity={prog(s, 0, 8)}>
      <GlowBox x={70} y={y - 190} w={740} h={250} s={s} color={color} />
      <path d={`M${p0}A${r} ${r} 0 0 1 ${p1}`} fill="none" stroke="#fff" strokeOpacity={0.13} strokeWidth={30} strokeLinecap="round" />
      <path d={`M${p0}A${r} ${r} 0 0 1 ${pv}`} fill="none" stroke={color} strokeWidth={30} strokeLinecap="round" />
      <line x1={cx} y1={y} x2={nd[0]} y2={nd[1]} stroke={C.chalk} strokeWidth={10} strokeLinecap="round" /><circle cx={cx} cy={y} r={15} fill={C.chalk} />
      <T x={470} y={y - 90} size={44} weight={700}>{label}</T><T x={470} y={y + 4} size={92} weight={900} color={color}>{Math.round(value * 100)}%</T>
    </g>
  );
};
export const Clocks: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const table = on(2, -0.05, 10) * (1 - on(3, -0.05, 10)), form = on(3, -0.05, 10) * (1 - on(5, -0.03, 10));
  const keeper = on(6, -0.02, 2);
  const a = cue(1, 0), b = cue(1, 0.95);
  const t = f < cue(2) ? linearProg(f, a, b) * T_END * 0.62 : (0.0 + linearProg(f, cue(5), cue(5, 0.72))) * T_END;
  const s = at(SPIN, t), ratio = Math.hypot(...s.v) / P.U0;
  const kt = lerp(0.3, 1, prog(f, cue(6, 0.1), cue(6, 1) + 6, linear)) * T_END, kp = at(SPIN, kt).p;
  if (keeper) {
    // Nhìn từ sau lưới, qua vai thủ môn.
    return (
      <>
        <Field n={3} cam={{ eye: [-1.5, 36.8, 2.05], target: [2.5, 22, 1.75], fov: 54 }} push={0.02} balls={[{ p: kp, r: ballR }]}
          over={<><CauseEffect cause="Bóng bay chậm lại" effect="Khúc cua gắt lên" /></>}>
          {(v) => { const q = v.pt(kp); return <g><Trail v={v} to={kt} width={10} /><Dash v={v} pts={aimLine(0.5 * T_END, 1)} o={0.8} /><BallAt v={v} p={kp} turn={spinTurn(f)} min={16} boost={1.4} /><Tag x={q[0]} y={q[1]} dx={-190} dy={-190} s={since(6, 0.62)} text="Cua gắt nhất ở đây" color={C.force} out={1 - prog(f, cue(6, 1), cue(6, 1) + 6)} /></g>; }}
        </Field>
        <Sfx at={cue(6, 0.62)} name="hit" volume={0.6} />
      </>
    );
  }
  return (
    <>
      <Field n={3} cam={{ eye: [-6, 7, 55], target: [-6, 17.6, 0], fov: 41 }} wall={false} boy={null} dim={1 - 0.72 * Math.max(table, form)} balls={[{ p: s.p, r: ballR }]}
        over={<>
          <g opacity={1 - Math.max(table, form)}>
            <Gauge y={420} label="Tốc độ bay" value={ratio} color={C.chalk} s={since(0, 0.4)} />
            <Gauge y={740} label="Tốc độ xoay" value={1} color={C.spin} s={since(0, 0.65)} />
            <T x={440} y={860} size={28} weight={600} color={C.chalkDim} anchor="middle" opacity={on(1, 0.75)}>xem như không đổi trong lúc bay</T>
            {f > cue(5) && <Plate x={1640} y={330} s={since(5, 0.78)} text="Gắt ≈ 1,9 lần" color={C.force} size={62} />}
          </g>
          {table > 0 && (() => {
            const k1 = prog(f, cue(2, 0.4), cue(2, 0.62), linear), k2 = prog(f, cue(2, 0.68), cue(2, 1), linear);
            const curve = (bend: number, k: number, y0: number): [number, number][] => Array.from({ length: 31 }, (_, i) => { const u = (i / 30) * k; return [430 + u * 1060, y0 + bend * u * u]; });
            const L = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join('');
            const A = curve(45, k1, 380), B = curve(360, k2, 420);
            return <g opacity={table}>
              <path d="M300 300H1620L1740 880H180Z" fill="#7A5230" stroke="#A97A4C" strokeWidth={12} strokeLinejoin="round" /><path d="M300 300H1620L1635 372H285Z" fill="#8F6540" opacity={0.7} />
              {[0, 1, 2, 3].map((i) => <Arrow key={i} x1={560 + i * 280} y1={700} x2={560 + i * 280 - 6} y2={790} k={on(2, 0.12, 10)} width={10} color="#E9C79A" opacity={0.7} />)}
              <T x={960} y={846} size={34} weight={700} anchor="middle" color="#F3DDBB" opacity={on(2, 0.12)}>mặt bàn nghiêng về phía này</T>
              {k1 > 0 && <><path d={L(A)} fill="none" stroke={C.chalk} strokeWidth={8} strokeLinecap="round" /><circle cx={A[30][0]} cy={A[30][1]} r={26} fill={C.chalk} /><Tag x={A[30][0]} y={A[30][1]} dx={60} dy={-110} s={f - cue(2, 0.6)} text="Nhanh: gần như thẳng" color={C.chalk} size={38} /></>}
              {k2 > 0 && <><path d={L(B)} fill="none" stroke={C.spin} strokeWidth={10} strokeLinecap="round" /><circle cx={B[30][0]} cy={B[30][1]} r={26} fill={C.spin} /><Tag x={B[30][0]} y={B[30][1]} dx={60} dy={60} s={f - cue(2, 0.88)} text="Chậm: cong vòng" size={38} /></>}
            </g>;
          })()}
          {form > 0 && (() => {
            const down = on(4, 0.42, 16), up = on(4, 0.72, 16);
            const s0 = since(3, 0.22), s1 = since(3, 0.56), s2 = since(3, 0.82);
            return <g opacity={form}>
              {s0 > 0 && <Plate x={520} y={520} s={s0} text="ĐỘ GẮT KHÚC CUA" color={C.force} size={62 + 16 * up} sub={up > 0 ? 'tăng gần gấp đôi ↑' : undefined} />}
              <T x={1010} y={552} size={110} weight={800} anchor="middle" opacity={prog(s1, 0, 8)}>=</T>
              <Plate x={1410} y={390} s={s1} text="TỐC ĐỘ XOAY" size={62} sub={f > cue(4) ? 'giữ nguyên' : undefined} />
              <rect x={1410 - 330 * prog(s2, 0, 10)} y={518} width={660 * prog(s2, 0, 10)} height={10} rx={5} fill={C.chalk} />
              <Plate x={1410} y={660} s={s2} text="TỐC ĐỘ BAY" color={C.chalk} size={62 - 12 * down} sub={down > 0 ? 'tụt còn hơn một nửa ↓' : undefined} />
            </g>;
          })()}
          <Note>{SIM}</Note><Note side="right">Phương trình: Dupeux và cộng sự, 2010</Note>
        </>}>
        {(v) => {
          const bars = f > cue(5) ? on(5, 0.1, 10) : 0;
          return (
            <g opacity={1 - Math.max(table, form)}>
              {bars > 0 && Array.from({ length: 27 }, (_, i) => (i / 26) * T_END).filter((u) => u <= t).map((u) => {
                const q = at(SPIN, u), sp = Math.hypot(...q.v), [x, y] = v.pt(q.p), h = Math.hypot(q.v[0], q.v[1]), len = 95 * (P.U0 / sp) ** 1;
                return <line key={u} x1={x} y1={y} x2={x - (q.v[1] / h) * len} y2={y - (q.v[0] / h) * len} stroke={C.force} strokeWidth={7} strokeLinecap="round" opacity={0.95} />;
              })}
              <Trail v={v} to={t} width={9} /><BallAt v={v} p={s.p} turn={spinTurn(f)} min={16} />
              {bars > 0 && (() => { const q = v.pt(at(SPIN, Math.min(t, 0.42 * T_END)).p); return <Tag x={q[0]} y={q[1]} dx={130} dy={40} s={since(5, 0.3)} text="Vạch càng dài, cua càng gắt" color={C.force} size={36} ring={14} />; })()}
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(0, 0.4)} name="tick" /><Sfx at={cue(0, 0.65)} name="tick" />
      <Sfx at={cue(3, 0.22)} name="stamp" /><Sfx at={cue(3, 0.56)} name="stamp" /><Sfx at={cue(3, 0.82)} name="stamp" /><Sfx at={cue(5, 0.78)} name="stamp" />
    </>
  );
};

const at20 = { a: atY(SPIN, 20), b: atY(simulate(AIM.az, AIM.el, 0, 20.05), 20) };
export const Twenty: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const cam = mixCam({ eye: [-4.5, 6, 62], target: [-4.5, 17.6, 0], fov: 37 }, { eye: [-3, 14, 50], target: [-3, 23, 0], fov: 35 }, prog(f, cue(2, 0), cue(2, 0.5)));
  const t = linearProg(f, cue(1, 0.25), cue(1, 0.7)) * at20.a.t + linearProg(f, cue(2, 0), cue(2, 0.24)) * (T_END - at20.a.t);
  const loop = f > cue(3, 0.3), t2 = loop ? linearProg(f, cue(3, 0.3), cue(3, 0.95)) * T_END : t;
  const bar = (y: number, s: number, dev: number, a: string, b: string, col: string) => s <= 0 ? null : (
    <g><T x={90} y={y - 50} size={40} weight={700} color={C.chalkDim} opacity={prog(s, 0, 8)}>{a}</T><GlowBox x={90} y={y - 28} w={dev * 178 * prog(s, 0, 18)} h={74} s={s} color={col} fill={col} /><T x={90 + dev * 178 + 34} y={y + 32} size={72} weight={900} color={col} opacity={prog(s, 10, 18)}>{b}</T></g>
  );
  return (
    <>
      <Field cam={cam} hud={false} wall={false} boy={null} balls={[{ p: at(SPIN, t2).p, r: ballR }]}
        over={<>
          <rect width={840} height={H} fill="url(#lg)" /><defs><linearGradient id="lg"><stop offset="0" stopColor={C.night} stopOpacity="0.95" /><stop offset="0.75" stopColor={C.night} stopOpacity="0.75" /><stop offset="1" stopColor={C.night} stopOpacity="0" /></linearGradient></defs>
          <T x={90} y={230} size={60} weight={900} opacity={on(0, 0.4)}>Cùng một cú xoáy</T>
          {bar(400, since(1, 0.7), 0.92, 'Bay 20 m thì lệch', '0,9 m', C.air)}
          {bar(590, since(2, 0.24), 3.13, 'Bay 35 m thì lệch', '3,1 m', C.spin)}
          <Plate x={90} y={760} s={since(2, 0.62)} text="Xa hơn 1,75 lần → lệch hơn 3 lần" size={40} anchor="start" color={C.force} out={1 - prog(f, cue(3, 0.9), cue(3, 1))} />
          <Note>{SIM}</Note><CauseEffect cause="Khung thành ở xa" effect="Cú cua phình to" /><Hud n={3} />
        </>}>
        {(v) => {
          const l = [v.pt([-1, 20, 0]), v.pt([12, 20, 0])], g = [v.pt([-1, D, 0]), v.pt([12, D, 0])];
          return (
            <g>
              <line x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke={C.air} strokeWidth={6} strokeDasharray="18 14" opacity={on(1, 0.15)} />
              <T x={l[1][0] + 18} y={l[1][1] + 16} size={48} weight={800} color={C.air} opacity={on(1, 0.15)} halo>20 m</T><T x={g[1][0] + 18} y={g[1][1] + 56} size={48} weight={800} color={C.spin} opacity={on(2, 0)} halo>35 m</T>
              {loop && <><Trail v={v} path={STRAIGHT} to={T_STRAIGHT} color={C.chalk} dash="4 17" opacity={0.35} /><Trail v={v} to={T_END} opacity={0.3} /></>}
              <Trail v={v} path={STRAIGHT} to={t2} color={C.chalk} dash="4 17" width={7} /><Trail v={v} to={t2} width={9} />
              <BallAt v={v} p={at(STRAIGHT, t2).p} min={13} color="#C9D2D2" /><BallAt v={v} p={at(SPIN, t2).p} turn={spinTurn(f)} min={15} />
              {since(2, 0.24) > 0 && <path d={v.area([...Array.from({ length: 30 }, (_, i) => at(SPIN, (t2 * i) / 29).p), ...Array.from({ length: 30 }, (_, i) => at(STRAIGHT, (t2 * (29 - i)) / 29).p)])} fill={C.force} opacity={0.24} />}
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(1, 0.7)} name="tick" /><Sfx at={cue(2, 0.24)} name="hit" volume={0.6} /><Sfx at={cue(2, 0.62)} name="stamp" />
    </>
  );
};

/* ---------- Bằng chứng 4 ---------- */
export const BallBoy: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const half = atY(SPIN, D / 2).t;
  const line = aimLine(half, Math.max(0.01, on(1, 0.28, 24))), miss = aimLine(half, 1)[40];
  const pov = on(2, -0.02, 2) * (1 - on(3, -0.06, 2)), late = on(3, -0.06, 2);
  if (pov) {
    const cam = mixCam({ eye: [9.7, 41.6, 3.3], target: [1.6, 14, 0.4], fov: 55 }, { eye: [9.4, 41.4, 3.1], target: [1.6, 14, 0.4], fov: 52 }, linearProg(f, cue(2), cue(2, 1)));
    const p = at(SPIN, half * 1.04).p;
    return (
      <>
        <Field n={4} cam={cam} boy={0.75} balls={[{ p, r: ballR }]} over={<Note>{SIM}</Note>}>
          {(v) => { const q = v.pt(aimLine(half, 1)[40]), b = v.pt([8.2, 37.2, 1.1]), k = v.pt([0.2, 34.4, 1.6]); return <g>
            <Trail v={v} to={half * 1.04} width={9} /><Dash v={v} pts={aimLine(half, on(2, 0.05, 20))} color={C.force} w={9} /><BallAt v={v} p={p} turn={spinTurn(f)} min={17} boost={1.5} />
            <Tag x={q[0]} y={q[1]} dx={-110} dy={-60} s={since(2, 0.14)} text="Não đoán: đường thẳng" color={C.force} />
            <Tag x={b[0]} y={b[1]} dx={130} dy={90} s={since(2, 0.34)} text="Cậu bé đoán thế" color={C.chalk} ring={80} />
            <Tag x={k[0]} y={k[1]} dx={-110} dy={-210} s={since(2, 0.5)} text="Barthez cũng thế" color={C.chalk} ring={80} />
            <Plate x={W / 2} y={200} s={since(2, 0.76)} text="Tôi với bạn chắc cũng vậy" size={58} />
          </g>; }}
        </Field>
        {[0.14, 0.34, 0.5].map((k) => <Sfx key={k} at={cue(2, k)} name="tick" />)}<Sfx at={cue(2, 0.76)} name="stamp" />
      </>
    );
  }
  if (late) {
    const a = cue(3, 0.35), b = cue(4, 0.42), t = lerp(half, T_END, linearProg(f, a, b)), left = (T_END - t), inNet = Math.max(0, f - b);
    const p = f < b ? at(SPIN, t).p : netRest(inNet);
    return (
      <>
        <Field n={4} cam={mixCam({ eye: [5.2, 8, 2.4], target: [3.2, 35, 1.2], fov: 26 }, { eye: [4.6, 15, 2], target: [3, 35, 1.2], fov: 26 }, linearProg(f, cue(3), b))} boy={0.9} shake={swish(f, b + 4)} balls={[{ p, r: ballR }]} wall={false}
          over={<>
            <g transform="translate(-630 20)"><GlowBox x={W / 2 - 230} y={130} w={460} h={190} s={since(3, 0.1)} color={left < 0.3 ? C.force : C.spin} /><T x={W / 2} y={262} size={130} weight={900} anchor="middle" color={left < 0.3 ? C.force : C.spin}>{left.toFixed(2).replace('.', ',')}</T><T x={W / 2} y={304} size={28} weight={700} anchor="middle">giây còn lại (mô hình)</T></g>
            <Flash s={f - b} color={C.force} k={0.45} /><CauseEffect cause="Mắt đoán đường thẳng" effect="Không ai kịp trở tay" />
          </>}>
          {(v) => <g><Trail v={v} from={Math.max(half, t - 0.3 * T_END)} to={Math.min(t, T_END)} width={9} /><BallAt v={v} p={p} turn={spinTurn(f)} min={16} boost={1.5} /></g>}
        </Field>
        <Sfx at={a - 20} name="riser" volume={0.5} /><Sfx at={b} name="post" volume={0.4} /><Sfx at={b + 4} name="net" volume={0.5} />
      </>
    );
  }
  const close: Cam = { eye: [6, 25, 2], target: [7.9, 37, 1], fov: 25 };
  const cam = mixCam(close, { eye: [5.4, 17.8, 40.5], target: [5.4, 27.3, 0], fov: 34 }, prog(f, cue(0, 0.98), cue(1, 0.25)));
  return (
    <>
      <Field n={4} cam={cam} boy={on(0, 0.12, 10)} balls={f > cue(1) ? [{ p: at(SPIN, half).p, r: ballR }] : []} over={<><Note opacity={on(1, 0)}>{SIM}</Note></>}>
        {(v) => {
          const b = v.pt([8.2, 37.2, 0.9]), h = v.pt(at(SPIN, half).p), up = f > cue(1) ? 1 : 0;
          return (
            <g>
              <Tag x={b[0]} y={b[1]} dx={-200} dy={-210} s={since(0, 0.4)} text="Nhát quá chăng?" size={56} ring={130} out={1 - on(0, 0.68, 5)} />
              <Tag x={b[0]} y={b[1]} dx={-200} dy={-210} s={since(0, 0.7)} text="Oan cho cậu ấy!" size={56} ring={130} color={C.force} out={1 - on(0, 0.96, 8)} />
              {up > 0 && <><Trail v={v} to={linearProg(f, cue(1), cue(1, 0.25)) * half} width={9} /><Dash v={v} pts={line} o={on(1, 0.28)} color={C.force} w={8} /><BallAt v={v} p={at(SPIN, linearProg(f, cue(1), cue(1, 0.25)) * half).p} turn={spinTurn(f)} min={16} />
                <Tag x={h[0]} y={h[1]} dx={130} dy={50} s={since(1, 0.25)} text="Nửa đường bay" />
                <Measure v={v} a={[P.goalHalf, D, 0]} b={flat(miss)} label="≈ 80 cm ngoài cột" s={since(1, 0.72)} drop={48} size={50} /></>}
            </g>
          );
        }}
      </Field>
      <Card n={4} q="Vì sao ai cũng tưởng bóng ra ngoài?" />
      <Sfx at={cue(0, 0.4)} name="tick" /><Sfx at={cue(0, 0.7)} name="stamp" /><Sfx at={cue(1, 0.25)} name="tick" /><Sfx at={cue(1, 0.72)} name="stamp" />
    </>
  );
};

/** Cảnh then chốt: cùng một đường bay, máy quay hạ từ trên xuống sau lưng. */
export const CameraMove: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const k = prog(f, cue(2, 0.05), cue(3) - 6);
  const el = lerp(Math.PI / 2 - 0.19, 0.0954, k), dist = lerp(61, 57.3, k);
  const target: V3 = [lerp(2, 3.7, k), lerp(17.6, 35, k), lerp(0, -1.0, k)];
  const cam: Cam = { eye: [target[0] + 1.2 * k, target[1] - Math.cos(el) * dist, target[2] + Math.sin(el) * dist], target, fov: lerp(37, 13.4, k) };
  const t = f < cue(3) ? linearProg(f, cue(0, 0.2), cue(1, 0.12)) * T_END : linearProg(f, cue(3, 0.25), cue(3, 0.95)) * T_END;
  const tt = f < cue(3) || f > cue(4) ? Math.max(t, f > cue(4) ? T_END : 0) : t;
  const ang = on(1, 0.42, 12) * (1 - on(1, 0.68, 8)), clock = on(1, 0.7, 10) * (1 - on(2, 0, 8));
  return (
    <>
      <Field n={4} cam={cam} push={0.015} balls={[{ p: at(SPIN, tt).p, r: ballR }]}
        over={<>
          {clock > 0 && (() => { const cx = 1510, cy = 520, r = 230, m = lerp(0, 12, on(1, 0.8, 24)); return <g opacity={clock}>
            <GlowBox x={cx - 300} y={cy - 290} w={600} h={680} s={since(1, 0.7)} /><circle cx={cx} cy={cy} r={r} fill="#0E2A35" stroke={C.chalk} strokeWidth={12} />
            {Array.from({ length: 60 }, (_, i) => { const a = (i * Math.PI) / 30; const q = i % 5 ? 14 : 30; return <line key={i} x1={cx + Math.sin(a) * (r - 14)} y1={cy - Math.cos(a) * (r - 14)} x2={cx + Math.sin(a) * (r - 14 - q)} y2={cy - Math.cos(a) * (r - 14 - q)} stroke={C.chalk} strokeWidth={i % 5 ? 3 : 7} />; })}
            <path d={`M${cx} ${cy}L${cx} ${cy - r + 50}A${r - 50} ${r - 50} 0 0 1 ${cx + Math.sin((m * Math.PI) / 180) * (r - 50)} ${cy - Math.cos((m * Math.PI) / 180) * (r - 50)}Z`} fill={C.spin} opacity={0.5} />
            <line x1={cx} y1={cy} x2={cx + Math.sin((m * Math.PI) / 180) * (r - 45)} y2={cy - Math.cos((m * Math.PI) / 180) * (r - 45)} stroke={C.spin} strokeWidth={14} strokeLinecap="round" /><circle cx={cx} cy={cy} r={18} fill={C.spin} />
            <T x={cx} y={cy + 330} size={46} weight={800} anchor="middle">Chưa bằng 2 phút!</T></g>; })()}
          <Plate x={96} y={250} s={since(1, 0.02)} text="Nhìn từ trên: hiền khô" size={56} anchor="start" color={C.air} out={1 - on(2, 0.2, 8)} />
          <Plate x={96} y={250} s={since(2, 0.3)} text="Vẫn đường bay đó" size={56} anchor="start" out={1 - on(3, 0, 6)} />
          <Plate x={96} y={176} s={since(3, 0.62)} text="Nhìn từ sau lưng: CÚ NGOẶT" size={56} anchor="start" color={C.force} out={1 - on(4, 0, 6)} />
          <Note>{SIM}</Note><CauseEffect cause="Chiều sâu bị ép lại" effect="Cong êm hóa cú ngoặt" />
        </>}>
        {(v) => {
          const a0 = v.pt([P.ballX, 0, 0]), h0 = SPIN[0].v, h1 = at(SPIN, T_END).v, m0 = h0[0] / h0[1], m1 = h1[0] / h1[1];
          const y = (END[0] - m1 * END[1] - P.ballX) / (m0 - m1), apex = v.pt([P.ballX + m0 * y, y, 0]), up = v.pt([P.ballX + m0 * D, D, 0]), e = v.pt([END[0], D, 0]);
          return (
            <g>
              <Trail v={v} to={tt} width={9} /><BallAt v={v} p={at(SPIN, tt).p} turn={spinTurn(f)} min={14} boost={2} />
              {ang > 0 && <g opacity={ang}><line x1={a0[0]} y1={a0[1]} x2={up[0]} y2={up[1]} stroke={C.chalk} strokeWidth={5} strokeDasharray="12 12" /><line x1={apex[0]} y1={apex[1]} x2={e[0]} y2={e[1]} stroke={C.force} strokeWidth={7} /><Tag x={(up[0] + e[0]) / 2} y={(up[1] + apex[1]) / 2 - 30} dx={150} dy={60} s={since(1, 0.42)} text="Chỉ đổi hướng ≈ 11°" color={C.force} size={54} /></g>}
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(1, 0.02)} name="tick" /><Sfx at={cue(1, 0.42)} name="stamp" /><Sfx at={cue(1, 0.7)} name="tick" /><Sfx at={cue(2, 0.1)} name="riser" volume={0.6} /><Sfx at={cue(3, 0.02)} name="hit" volume={0.6} /><Sfx at={cue(3, 0.25)} name="kick" volume={0.5} /><Sfx at={cue(3, 0.95)} name="net" volume={0.45} />
    </>
  );
};

/* ---------- Bằng chứng 5 ---------- */
export const Wind: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const cam = mixCam({ eye: [9, -20, 14], target: [3.2, 16, 0], fov: 36 }, { eye: [6, -20, 15], target: [3.2, 16, 0], fov: 34 }, linearProg(f, 0, cue(3, 1)));
  const offK = on(3, 0.22, 8), wind = on(1, 0.2, 20) * (1 - offK);
  const a = cue(3, 0.3), b = cue(3, 0.52);
  const t = f < a ? linearProg(f, cue(1, 0.45), cue(1, 1)) * T_END : linearProg(f, a, b) * T_END;
  return (
    <>
      <Field n={5} cam={cam} shake={swish(f, b)} balls={[{ p: at(SPIN, t).p, r: ballR }]}
        over={<>
          <Plate x={W / 2} y={210} s={since(0, 0.42)} text="Lời kể của Roberto Carlos" sub="với L’Équipe, ESPN dẫn lại năm 2017" size={56} out={1 - on(2, 0.1, 8)} />
          <Plate x={W / 2} y={210} s={since(2, 0.32)} text="Số đo gió: không tìm thấy" size={60} color={C.force} out={1 - on(3, 0, 8)} />
          {f > cue(3) && <g opacity={1 - on(3, 0.62, 8)}><GlowBox x={96} y={150} w={430} h={200} s={since(3, 0)} color={C.air} /><T x={140} y={230} size={48} weight={800}>GIÓ</T><T x={140} y={306} size={48} weight={900} color={offK > 0.5 ? C.force : C.air}>{offK > 0.5 ? 'TẮT' : 'BẬT'}</T><rect x={300} y={206} width={180} height={88} rx={44} fill={offK > 0.5 ? '#39474D' : C.air} /><circle cx={lerp(436, 344, offK)} cy={250} r={34} fill={C.chalk} /></g>}
          {since(3, 0.74) > 0 && <g transform={`rotate(-7 ${W / 2} 470) translate(${W / 2} 470) scale(${lerp(2.2, 1, prog(since(3, 0.74), 0, 6))}) translate(${-W / 2} -470)`} opacity={prog(since(3, 0.74), 0, 4)}><rect x={W / 2 - 480} y={340} width={960} height={250} rx={18} fill="rgba(5,17,23,0.82)" stroke={C.air} strokeWidth={16} /><T x={W / 2} y={462} size={118} weight={900} anchor="middle" color={C.air}>TẠM THA</T><T x={W / 2} y={544} size={50} weight={800} anchor="middle">vì thiếu bằng chứng</T></g>}
          <Note>{SIM}</Note></>}>
        {(v) => (
          <g>
            {Array.from({ length: 18 }, (_, i) => { const y = 2 + ((i * 13.7) % 32), x = 24 - ((f * (0.2 + (i % 4) * 0.03) + i * 5.3) % 24); return <path key={i} d={v.path(Array.from({ length: 19 }, (_, j) => [x + j * 0.32, y, 1.4 + 0.22 * Math.sin(j * 0.75 + i)] as V3))} fill="none" stroke={C.air} strokeWidth={8} strokeLinecap="round" opacity={wind * 0.8 * Math.min(1, Math.max(0, x / 4), Math.max(0, (24 - x) / 3))} />; })}
            <Dash v={v} pts={STRAIGHT.filter((_, i) => i % 40 === 0).map((s) => s.p)} o={0.6 * on(1, 0.4)} />
            <Trail v={v} to={t} width={9} /><BallAt v={v} p={at(SPIN, t).p} turn={spinTurn(f)} min={14} />
            {(() => { const q = v.pt([12, 16, 1.4]), e = v.pt(END); return <><Tag x={q[0]} y={q[1]} dx={90} dy={-120} s={since(1, 0.3)} text="Gió từ bên phải" color={C.air} out={1 - on(2, 0.3, 8)} /><Tag x={e[0]} y={e[1]} dx={150} dy={-150} s={f - b} text="Không gió, vẫn vào" out={1 - on(3, 0.7, 6)} /></>; })()}
          </g>
        )}
      </Field>
      <Card n={5} q="Chính người sút kể gì về cú sút này?" />
      <Sfx at={cue(0, 0.42)} name="tick" /><Sfx at={cue(1, 0.2)} name="whoosh" volume={0.6} /><Sfx at={cue(1, 0.3)} name="tick" /><Sfx at={cue(2, 0.32)} name="tick" /><Sfx at={cue(3, 0.22)} name="stamp" /><Sfx at={b} name="net" volume={0.4} /><Sfx at={cue(3, 0.74) + 4} name="hit" volume={0.8} />
    </>
  );
};

const BOARD = { x: 11.2, y: D + 7.45, z: 0.53 };
export const Aim: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const go = cue(2, 0), hit = cue(2, 0.75), t = linearProg(f, go, hit) * T_END;
  let cam: Cam = mixCam({ eye: [4, -16, 3.4], target: [5, 36, 0.8], fov: 24 }, { eye: [5, -10, 3], target: [6.5, 36, 0.9], fov: 22 }, linearProg(f, 0, cue(1)));
  cam = mixCam(cam, { eye: [7, 4, 2.3], target: [BOARD.x - 0.3, BOARD.y, 0.9], fov: 12 }, prog(f, cue(1, 0.12), cue(1, 0.52)));
  cam = mixCam(cam, { eye: [5.4, -14, 3.6], target: [6.4, 36, 1.0], fov: 17 }, prog(f, cue(1, 0.92), go + 8));
  const think = on(3, 0.02, 10);
  const hot = on(1, 0.4, 10);
  return (
    <>
      <Field n={5} cam={cam} boy={null} shake={swish(f, hit + 4)} push={0.02} kicker={f < go ? {} : { kick: 1 }} dim={1 - 0.8 * think} balls={[{ p: at(SPIN, t).p, r: ballR }]}
        over={<>
          <Plate x={W / 2} y={220} s={since(0, 0.45)} text="Một chi tiết khác…" size={64} color={C.force} out={1 - on(1, 0, 8)} />
          <Plate x={W / 2} y={190} s={since(1, 0.3)} text="“Tôi nhắm vào chữ A trong La Poste”" size={56} out={1 - on(2, 0, 8)} />
          <g opacity={think * (1 - on(4, 0.02, 8))}>
            <T x={W / 2} y={420} size={76} weight={800} anchor="middle" opacity={on(3, 0.22)}>Bàn thắng được nhắc mãi gần 30 năm</T>
            <T x={W / 2} y={530} size={64} weight={600} anchor="middle" color={C.chalkDim} opacity={on(3, 0.55)}>theo lời ông, lại là cú sút</T>
            <Plate x={W / 2} y={680} s={since(3, 0.74)} text="KHÔNG TRÚNG CHỖ MÌNH NHẮM" size={84} color={C.force} />
          </g>
          <Plate x={W / 2} y={500} s={since(4, 0.12)} text="Có phỏng vấn ông kể khác" sub="nên đây là lời kể, chưa phải bằng chứng chắc chắn" size={64} color={C.air} out={1 - on(4, 0.72, 8)} />
          <Plate x={W / 2} y={500} s={since(4, 0.76)} text="Nhưng có một điều tính được" size={76} />
          <Note>Vị trí tấm biển là minh họa</Note><Note side="right">Nguồn: FourFourTwo (phỏng vấn, đăng 2015)</Note>
        </>}>
        {(v) => {
          const s = v.scale([BOARD.x, BOARD.y, BOARD.z]), c = v.pt([BOARD.x, BOARD.y, BOARD.z]), sz = s * 0.78;
          const l = v.pt([BOARD.x - 2.6, BOARD.y, 1.05]), r = v.pt([BOARD.x + 2.6, BOARD.y, 0]);
          const ax = c[0] - s * 1.13, b = v.pt(f < hit ? at(SPIN, t).p : netRest(f - hit));
          return (
            <g>
              <g opacity={1 - 0.85 * think}>
                <rect x={l[0]} y={l[1]} width={r[0] - l[0]} height={r[1] - l[1]} fill="#F4C81E" /><text x={c[0]} y={c[1] + sz * 0.36} textAnchor="middle" fontFamily="Noto Sans" fontWeight={900} fontSize={sz} fill="#123C8C" textLength={s * 4.1}>LA POSTE</text>
                {hot > 0 && f < cue(3) && <><circle cx={ax} cy={c[1]} r={s * 0.5 + 3 * Math.sin(f / 5)} fill="none" stroke={C.force} strokeWidth={9} opacity={hot} /><path d={`M${ax - s * 0.75} ${c[1]}H${ax - s * 0.35}M${ax + s * 0.35} ${c[1]}H${ax + s * 0.75}M${ax} ${c[1] - s * 0.75}V${c[1] - s * 0.35}M${ax} ${c[1] + s * 0.35}V${c[1] + s * 0.75}`} stroke={C.force} strokeWidth={9} opacity={hot} /></>}
                <Tag x={ax} y={c[1]} dx={-220} dy={-190} s={since(1, 0.42)} text="Mục tiêu: chữ A" color={C.force} out={f < cue(2, 0.7) ? 1 : 0} ring={Math.min(100, s * 0.55)} />
              </g>
              {t > 0 && f < cue(3) + 20 && <><Trail v={v} to={t} width={8} /><BallAt v={v} p={f < hit ? at(SPIN, t).p : netRest(f - hit)} turn={spinTurn(f)} min={14} boost={2} /></>}
              {f > hit && f < cue(3) + 6 && <><line x1={b[0]} y1={b[1] - 70} x2={lerp(b[0], ax, prog(f, hit, hit + 14))} y2={b[1] - 70} stroke={C.force} strokeWidth={9} strokeLinecap="round" /><Plate x={(b[0] + ax) / 2} y={b[1] - 160} s={f - hit - 8} text="Lệch rất xa" color={C.force} size={56} /></>}
            </g>
          );
        }}
      </Field>
      <Sfx at={cue(0, 0.45)} name="tick" /><Sfx at={cue(1, 0.42)} name="stamp" /><Sfx at={go} name="kick" volume={0.7} /><Sfx at={hit} name="net" volume={0.5} /><Sfx at={cue(3, 0.74)} name="hit" volume={0.95} /><Sfx at={cue(4, 0.12)} name="tick" /><Sfx at={cue(4, 0.76)} name="stamp" />
    </>
  );
};

export const Degree: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const cam = mixCam({ eye: [3.8, -1, 17], target: [3.9, 5, 0], fov: 42 }, { eye: [4.2, 24, 27], target: [4.2, 31.5, 0], fov: 33 }, prog(f, cue(0, 0.6), cue(1, 0.35)));
  const t = lerp(0.1, 1, linearProg(f, cue(0, 0.55), cue(1, 0.6))) * T_END * (f > cue(0, 0.1) ? 1 : 0);
  const tt = Math.max(t, linearProg(f, 0, cue(0, 0.5)) * 0.2 * T_END);
  const q = on(2, -0.02, 10);
  const wedge = 1;
  return (
    <>
      <Field n={5} cam={cam} wall={false} boy={null} kicker={{ kick: 0.95 }} dim={1 - 0.85 * q} balls={[{ p: at(SPIN, tt).p, r: ballR }]}
        over={<>
          <g opacity={1 - q}><Plate x={1560} y={300} s={since(0, 0.5)} text="+1°" size={150} color={C.force} /><T x={1560} y={470} size={42} weight={700} anchor="middle" opacity={on(0, 0.55)} halo>lúc rời chân</T></g>
          <g opacity={q}>
            <T x={W / 2} y={400} size={66} weight={700} anchor="middle" opacity={on(2, 0.08)}>Ông tập những cú như vậy rất nhiều</T>
            <T x={W / 2} y={560} size={96} weight={900} anchor="middle" color={C.spin} opacity={on(2, 0.45)}>“Tôi không bao giờ thử lại</T><T x={W / 2} y={680} size={96} weight={900} anchor="middle" color={C.spin} opacity={on(2, 0.62)}>cú sút kiểu ấy nữa.”</T>
            <Note side="right">Nguồn: ESPN, 2017 (lược dịch); FourFourTwo. Năm 2019 ông có diễn lại cú sút tại nhà (ESPN)</Note>
          </g>
          <Note opacity={1 - q}>{SIM}</Note>{f < cue(2) - 8 && <CauseEffect cause="Lệch thêm 1 độ" effect="Không còn bàn thắng" s={since(1, 0.45)} />}
        </>}>
        {(v) => { const e = v.pt(endOf(DEG1).p), e0 = v.pt(END); return (
          <g opacity={1 - q}>
            <Trail v={v} path={DEG1} to={tt * wedge} color={C.force} width={8} /><Trail v={v} to={tt} width={8} />
            <BallAt v={v} p={at(DEG1, tt).p} turn={spinTurn(f)} min={14} color="#FFD2C6" /><BallAt v={v} p={at(SPIN, tt).p} turn={spinTurn(f)} min={14} />
            <Tag x={e[0]} y={e[1]} dx={90} dy={-90} s={since(1, 0.62)} text="Ra ngoài" color={C.force} /><Tag x={e0[0]} y={e0[1]} dx={-140} dy={-120} s={since(1, 0.62)} text="Bàn thắng" />
          </g>); }}
      </Field>
      <Sfx at={cue(0, 0.5)} name="stamp" /><Sfx at={cue(1, 0.62)} name="hit" volume={0.7} /><Sfx at={cue(2, 0.45)} name="tick" />
    </>
  );
};

/* ---------- Xem lại và kết ---------- */
export const Replay: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const a = cue(0, 1) + 14, b = cue(1) - 34;
  const t = linearProg(f, a, b) * T_END, inNet = Math.max(0, f - b);
  const cam = mixCam({ eye: [4.9, -21, 4.3], target: [3.9, 35, -1.3], fov: 13.6 }, { eye: [5, -20, 4.6], target: [4, 35, -1.4], fov: 12.2 }, linearProg(f, 0, cue(1, 1)));
  const s = at(SPIN, t), p = f < b ? s.p : netRest(inNet);
  const late = on(1, 0.1, 10);
  return (
    <>
      <Field cam={cam} shake={swish(f, b + 5)} push={0} kicker={f > a - 6 ? { kick: lerp(-0.6, 1, linearProg(f, a - 6, a + 5)) } : {}} boy={prog(f, a + (b - a) * 0.6, a + (b - a) * 0.7)} balls={[{ p, r: ballR }]}
        over={<><Flash s={f - a} k={0.4} /><Flash s={f - b - 3} color={C.spin} k={0.35} />
          <Plate x={1430} y={880} s={since(0, 0.62)} text="Nhìn quả bóng, từ mét đầu tiên" size={50} out={1 - prog(f, a - 8, a)} />
          <Plate x={W / 2} y={880} s={since(1, 0.35)} text="Nó chưa bao giờ đổi ý" size={72} out={1 - on(2, 0, 8)} /><Plate x={W / 2} y={880} s={since(2, 0.02)} text="Nó đã rẽ, ngay từ lúc rời chân" size={72} color={C.force} />
          <Note>{SIM}</Note></>}>
        {(v) => { const q = v.pt(s.p), live = f > a && f < b ? 1 : 0, w = v.pt(at(SPIN, 0.12 * T_END).p); return (
          <g>
            <Dash v={v} pts={aimLine(0, 1)} o={0.85 * prog(f, a, a + 20)} />
            <Trail v={v} to={t} width={9} ground />
            <Arrow x1={q[0] - 26} y1={q[1]} x2={q[0] - 170} y2={q[1]} opacity={live * prog(f, a + 6, a + 16)} width={15} />
            <BallAt v={v} p={p} turn={spinTurn(f)} boost={2} min={15} />
            {live > 0 && <T x={q[0] - 190} y={q[1] + 14} size={36} weight={800} color={C.force} anchor="end" opacity={prog(f, a + 14, a + 26)} halo>Lực đẩy</T>}
            {late > 0 && <Tag x={w[0]} y={w[1]} dx={150} dy={60} s={since(2, 0.12)} text="Rẽ từ đây" color={C.force} />}
          </g>); }}
      </Field>
      <Sfx at={a - 40} name="riser" volume={0.5} /><Sfx at={a} name="kick" volume={1} /><Sfx at={b - 1} name="post" volume={0.4} /><Sfx at={b + 4} name="net" volume={0.55} /><Sfx at={b + 5} name="roar" volume={0.8} />
    </>
  );
};

export const Outro: React.FC = () => {
  const { f, dur, cue, on, since } = useShot();
  const cam = mixCam({ eye: [14, -22, 9], target: [0, 20, 1], fov: 40 }, { eye: [30, -36, 24], target: [0, 20, 1], fov: 40 }, linearProg(f, 0, dur));
  return (
    <AbsoluteFill>
      <Field cam={cam} dim={0.72} over={<>
        <g opacity={1 - on(1, 0.05, 10)}><Plate x={560} y={430} s={since(0, 0.22)} text="Thiên tài?" size={104} /><Plate x={1240} y={650} s={since(0, 0.52)} text="Cú sút trượt đẹp nhất?" size={84} color={C.force} /></g>
        <Plate x={W / 2} y={420} s={since(1, 0.08)} text="Bạn chọn phe nào?" sub="Viết ở phần bình luận" size={92} />
        <Plate x={W / 2} y={690} s={since(1, 0.55)} text="Theo dõi kênh để lật hồ sơ tiếp theo" size={52} color={C.air} />
        <rect width={W} height={H} fill="#000" opacity={prog(f, dur - 26, dur - 2)} />
      </>}>
        {(v) => <g><Trail v={v} to={((f / 80) % 1.35 > 1 ? 1 : (f / 80) % 1.35) * T_END} width={10} ground /><BallAt v={v} p={at(SPIN, Math.min(1, (f / 80) % 1.35) * T_END).p} min={11} turn={spinTurn(f)} /></g>}
      </Field>
      <Sfx at={cue(0, 0.22)} name="stamp" /><Sfx at={cue(0, 0.52)} name="stamp" /><Sfx at={cue(1, 0.08)} name="stamp" /><Sfx at={cue(1, 0.55)} name="tick" />
    </AbsoluteFill>
  );
};
export { mid, Svg };
