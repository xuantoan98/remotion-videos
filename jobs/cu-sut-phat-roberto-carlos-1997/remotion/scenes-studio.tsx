import React from 'react';
import { AbsoluteFill } from 'remotion';
import { P, SPIN, T_END, at, type V3 } from './model';
import { Sfx, useShot } from './timeline';
import { C, H, W, lerp, linear, prog } from './theme';
import { Arrow, Ball, Svg, T, mixCam } from './field';
import { Card, CauseEffect, Field, Flash, GlowBox, Hud, Icon, KIT, NAMES, Note, Plate, SpinArc, Studio, Tag, linearProg, popAt } from './ui';

/* ---------- Lời hứa: năm bằng chứng ---------- */
export const Promise5: React.FC = () => {
  const { f, on, since, cue } = useShot();
  const deck = on(2, 0.05, 10);
  const at0 = [0.56, 0.67, 0.78, 0.9];
  const last = on(3, 0.02, 12);
  return (
    <>
      <Studio cx={0.5}>
        <g opacity={1 - deck}>
          <Ball x={W / 2} y={620} r={210} turn={f / 8} /><SpinArc x={W / 2} y={620} r={290} f={f} />
          <Plate x={W / 2} y={210} s={since(0, 0.42)} text="“Trời ơi, sút xoáy ghê thật!”" size={72} color={C.air} out={1 - on(1, 0, 6)} />
          <Plate x={W / 2} y={210} s={since(1, 0.3)} text="Xoáy mới chỉ là lớp vỏ" size={84} color={C.force} />
        </g>
        <g opacity={deck}>
          <T x={W / 2} y={200} size={72} weight={900} anchor="middle">Năm bằng chứng</T>
          {NAMES.map((n, i) => {
            const x = 268 + i * 346, open = i < 4 ? since(2, at0[i]) : 0, sel = i === 4 ? last : 0;
            const y = 540, dimmed = i < 4 ? last * 0.55 : 0, sc = 1 + 0.12 * sel + (i === 4 ? 0.02 * Math.sin(f / 5) * last : 0);
            return (
              <g key={n} transform={`translate(${x} ${y}) scale(${sc})`} opacity={(1 - dimmed) * prog(since(2, 0.05 + i * 0.05), 0, 8)}>
                {open > 0 || i === 4 ? <GlowBox x={-155} y={-230} w={310} h={460} s={i === 4 ? since(3, 0.02) + 1 : open} color={i === 4 ? C.force : C.spin} /> : <rect x={-155} y={-230} width={310} height={460} rx={10} fill="rgba(5,17,23,0.7)" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />}
                <T x={-125} y={-165} size={54} weight={900} color={i === 4 ? C.force : C.spin} opacity={open > 0 || sel ? 1 : 0.3}>{i + 1}</T>
                {i < 4 ? (open > 0 ? <g transform={`scale(${popAt(open)})`}><Icon n={i + 1} x={0} y={-20} f={f} /><T x={0} y={170} size={42} weight={800} anchor="middle">{n}</T></g> : <T x={0} y={50} size={150} weight={900} anchor="middle" opacity={0.18}>?</T>)
                  : <><T x={0} y={40} size={170} weight={900} anchor="middle" color={C.force} opacity={0.35 + 0.65 * sel}>?</T>{sel > 0 && <g transform={`rotate(-12) scale(${lerp(2, 1, prog(since(3, 0.3), 0, 6))})`} opacity={prog(since(3, 0.3), 0, 4)}><rect x={-178} y={92} width={356} height={82} rx={8} fill={C.night} stroke={C.force} strokeWidth={8} /><T x={0} y={151} size={44} weight={900} anchor="middle" color={C.force}>NIÊM PHONG</T></g>}</>}
              </g>
            );
          })}
          <T x={W / 2} y={930} size={50} weight={700} anchor="middle" color={C.chalkDim} opacity={on(3, 0.15)}>Bằng chứng thứ năm nằm trong lời kể của chính người sút</T>
        </g>
      </Studio>
      <Sfx at={cue(0, 0.42)} name="tick" /><Sfx at={cue(1, 0.3)} name="hit" volume={0.5} />{at0.map((k) => <Sfx key={k} at={cue(2, k)} name="stamp" />)}<Sfx at={cue(3, 0.3) + 4} name="hit" volume={0.7} />
    </>
  );
};

/* ---------- Bằng chứng 1: cú chạm ---------- */
const Shoe: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.5)`}>
    <ellipse cx={14} cy={16} rx={84} ry={176} fill="#000" opacity={0.35} />
    <defs><linearGradient id="sho" x1="0" x2="1"><stop offset="0" stopColor="#F6F2E6" /><stop offset="0.6" stopColor="#D9D2BE" /><stop offset="1" stopColor="#9C9581" /></linearGradient></defs>
    <path d="M-60 40C-78 -40 -66 -150 -8 -164C52 -170 78 -90 70 -20C66 30 58 60 58 110C56 160 -40 166 -50 116C-54 90 -56 66 -60 40Z" fill="url(#sho)" stroke="#5E5949" strokeWidth={4} />
    <path d="M66 -60C76 -20 62 30 60 80" fill="none" stroke={C.force} strokeWidth={12} strokeLinecap="round" />
    <path d="M-34 -60H40M-36 -28H42M-34 4H40M-32 36H38" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={4} cy={104} rx={36} ry={42} fill={C.ink} />
  </g>
);
const Door: React.FC<{ x: number; ang: number; push: number; k: number; label: string; color: string; s: number }> = ({ x, ang, push, k, label, color, s }) => {
  if (s <= 0) return null;
  const w = 330, h = 560, y0 = 250, c = Math.cos(ang), d = Math.sin(ang) * 0.28;
  const px = (u: number) => x + w * u * c, py = (u: number, v: number) => y0 + h * v + (0.5 - v) * h * d * u * 1.1;
  const q = (u: number, v: number) => `${px(u)},${py(u, v)}`;
  const hx = px(push), hy = py(push, 0.52);
  return (
    <g opacity={prog(s, 0, 8)}>
      <rect x={x - 12} y={y0 - 18} width={w + 24} height={h + 22} fill="#071015" stroke="#6B4B30" strokeWidth={18} />
      <polygon points={`${q(0, 0)} ${q(1, 0)} ${q(1, 1)} ${q(0, 1)}`} fill="#A8743F" stroke="#5F3F22" strokeWidth={5} />
      <polygon points={`${q(0.14, 0.08)} ${q(0.86, 0.08)} ${q(0.86, 0.45)} ${q(0.14, 0.45)}`} fill="#8D5E31" /><polygon points={`${q(0.14, 0.55)} ${q(0.86, 0.55)} ${q(0.86, 0.92)} ${q(0.14, 0.92)}`} fill="#8D5E31" />
      {[0.14, 0.86].map((v) => <rect key={v} x={x - 8} y={y0 + h * v - 22} width={22} height={44} rx={5} fill="#D8C79A" />)}
      <circle cx={px(0.93)} cy={py(0.93, 0.5)} r={13} fill="#EBD58F" />
      <Arrow x1={hx + 130} y1={hy + 210} x2={hx + 10} y2={hy + 14} k={k} color={color} width={22} />
      <Plate x={x + w / 2} y={y0 + h + 84} s={s - 6} text={label} size={46} color={color} />
    </g>
  );
};
export const Contact: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const cx = 720, R = 185, second = f >= cue(2) - 6, door = on(3, 0.2, 8) * (1 - on(4, -0.05, 8));
  const hit1 = cue(1, 0.28), hit2 = cue(2, 0.72);
  const push1 = prog(f, hit1, hit1 + 54), y1 = 540 - 190 * push1;
  const sp = Math.max(0, f - hit2), turn = sp < 1 ? 0 : (Math.min(sp, 40) ** 2 / 80 + Math.max(0, sp - 40)) * 0.16;
  const y2 = 540 - 70 * prog(f, hit2, hit2 + 50), shoe2 = prog(f, cue(2, 0.25), hit2), away = prog(f, hit2 + 5, hit2 + 32);
  const flight = f > cue(6) - 3;
  const ck = linearProg(f, cue(6, 0.05), cue(6, 0.62));
  return (
    <>
      <Studio n={1} cx={0.38}>
        {!flight && door < 1 && <g opacity={1 - door}>
          <line x1={cx} x2={cx} y1={90} y2={H - 60} stroke={C.chalk} strokeOpacity={0.3} strokeWidth={3} strokeDasharray="10 14" />
          <T x={cx} y={128} size={28} weight={700} color={C.chalkDim} anchor="middle">Hướng khung thành ↑</T>
          {!second ? (
            <g>
              <circle cx={cx} cy={y1} r={R * 1.25} fill="#000" opacity={0.18} />
              <Ball x={cx} y={y1} r={R} />
              <Shoe x={cx} y={lerp(1290, 1130, linearProg(f, 0, cue(1))) - 180 * prog(f, cue(1), hit1) + 90 * push1} rot={0} />
              <Arrow x1={cx} y1={y1 + R - 10} x2={cx} y2={y1 - 60} k={on(1, 0.32, 10)} width={24} />
              <Tag x={cx} y={y1 + R} dx={330} dy={-130} s={since(1, 0.1)} text="Trúng chính giữa" size={56} color={C.air} />
              <Plate x={1330} y={640} s={since(1, 0.66)} text="Bay thẳng, gần như không xoay" size={46} color={C.air} />
            </g>
          ) : (
            <g>
              <circle cx={cx} cy={y2} r={R * 1.25} fill="#000" opacity={0.18} />
              <Ball x={cx} y={y2} r={R} turn={turn} />
              {sp > 0 && <SpinArc x={cx} y={y2} r={R * 1.42} f={turn * 18} k={prog(f, hit2, hit2 + 14)} />}
              {f < cue(4) && <g opacity={1 - away}><Shoe x={cx + lerp(420, 268, shoe2) + 120 * away} y={lerp(1130, 740, shoe2) - 240 * away} rot={24} /></g>}
              <Arrow x1={cx + 122} y1={y2 + 170} x2={cx + 122} y2={y2 - 110} k={prog(f, hit2, hit2 + 9)} width={24} opacity={1 - on(3, 0.05)} />
              <Flash s={f - hit2} k={0.4} />
              <Tag x={cx + 122} y={y2 + 70} dx={330} dy={-230} s={since(2, 0.24)} text="Má ngoài chân trái" size={56} out={1 - on(3, 0, 6)} />
              <Tag x={cx + 122} y={y2 + 70} dx={330} dy={0} s={since(2, 0.72)} text="Lệch sang nửa phải" size={56} color={C.force} out={1 - on(3, 0, 6)} />
              <g opacity={on(4, 0) * (1 - on(5, 0, 6))}>
                <Plate x={1440} y={360} s={since(4, 0.3)} text="Lực đặt lệch tâm" color={C.force} size={62} />
                <Arrow x1={1440} y1={440} x2={1440} y2={560} k={on(4, 0.45, 10)} color={C.chalk} width={16} />
                <Plate x={1440} y={650} s={since(4, 0.62)} text="Vừa lao đi, vừa quay tít" size={54} />
              </g>
              {f > cue(5) && <><T x={1450} y={400} size={56} weight={700} anchor="middle" opacity={on(5, 0.05)}>Nhanh cỡ nào?</T><Plate x={1450} y={560} s={since(5, 0.5)} text="> 10 vòng/giây" sub="ước tính của nhóm Asai, 1998" size={82} /></>}
            </g>
          )}
        </g>}
        {door > 0 && <g opacity={door}>
          <Door x={390} ang={0.1 * on(3, 0.55, 30)} push={0.13} k={on(3, 0.45, 12)} label="Sát bản lề: ì ra" color={C.air} s={since(3, 0.2)} />
          <Door x={1180} ang={1.15 * on(3, 0.86, 22)} push={0.9} k={on(3, 0.76, 10)} label="Mép ngoài: quay vèo" color={C.spin} s={since(3, 0.3)} />
        </g>}
        {flight && (() => {
          const x = (k: number) => 200 + 1500 * k, y = (k: number) => 560 - 90 * Math.sin(k * Math.PI);
          const n = Math.floor(ck * 16.4);
          return <g>
            <path d={Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 40)} ${y(i / 40)}`).join('')} fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={5} strokeDasharray="6 14" />
            {Array.from({ length: 16 }, (_, i) => { const k = (i + 1) / 16.4; return ck >= k ? <g key={i}><circle cx={x(k)} cy={y(k)} r={26} fill="none" stroke={C.spin} strokeWidth={6} /><T x={x(k)} y={y(k) + 90} size={32} weight={800} color={C.spin} anchor="middle">{i + 1}</T></g> : null; })}
            <T x={200} y={720} size={36} weight={700} color={C.chalkDim} anchor="middle">Chân</T><T x={1700} y={720} size={36} weight={700} color={C.chalkDim} anchor="middle">Lưới</T>
            <Ball x={x(ck)} y={y(ck)} r={80} turn={ck * 16.4 * Math.PI * 2} />
            <Plate x={W / 2} y={280} s={since(6, 0.3)} text={`≈ ${Math.min(16, n)} vòng`} sub="trên đường bay (tính từ mô hình)" size={104} />
          </g>;
        })()}
        {!flight && f < cue(3) && <Note>Nhìn từ trên xuống, sơ đồ minh họa</Note>}<Note side="right" opacity={f > cue(5) ? 1 : 0}>Nguồn: Asai, Akatsuka, Haake, Physics World 1998</Note>
        <CauseEffect cause="Quẹt lệch tâm" effect="Bóng quay tít" />
      </Studio>
      <Card n={1} q="Bàn chân đã làm gì với quả bóng?" />
      <Sfx at={hit1} name="kick" volume={0.7} /><Sfx at={cue(1, 0.1)} name="tick" /><Sfx at={cue(2, 0.24)} name="tick" /><Sfx at={hit2} name="kick" volume={0.95} /><Sfx at={cue(3, 0.55)} name="tick" /><Sfx at={cue(3, 0.86)} name="whoosh" volume={0.7} /><Sfx at={cue(4, 0.3)} name="tick" /><Sfx at={cue(4, 0.62)} name="stamp" /><Sfx at={cue(5, 0.5)} name="hit" volume={0.6} />
    </>
  );
};

/* ---------- Bằng chứng 2: dòng khí quanh bóng xoay (định tính) ---------- */
const RB = 165;
const flow = (x: number, y: number, g: number): [number, number] => {
  const r2 = Math.max(x * x + y * y, RB * RB * 0.98), k = (RB * RB) / r2;
  return [(-2 * k * x * y) / r2 + (g * RB * y) / r2, 1 + k - (2 * k * y * y) / r2 - (g * RB * x) / r2];
};
const streams = Array.from({ length: 27 }, (_, i) => {
  let x = -880 + i * 68 + 20, y = -640, c = 0;
  const pts: [number, number][] = [[x, y]];
  while (y < 640 && c < 900) { const [u, w] = flow(x, y, 0.62), [u2, w2] = flow(x + u * 2, y + w * 2, 0.62); x += u2 * 4; y += w2 * 4; c++; if (c % 3 === 0) pts.push([x, y]); }
  const near = pts.reduce((m, p) => (Math.hypot(...p) < Math.hypot(...m) ? p : m));
  return { pts, side: Math.abs(near[0]) < 330 ? Math.sign(near[0]) : 0 };
});
export const Airflow: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const boat = on(6, -0.03, 10) * (1 - on(7, -0.03, 10));
  const cx = 960, cy = 520, vac = on(1, 0, 10) * (1 - on(2, 0.1, 12)), show = on(2, 0.55, 26), left = on(4, 0.05, 14), right = on(4, 0.52, 14), wake = on(5, 0.35, 20), push = on(7, 0.42, 14);
  return (
    <>
      <Studio n={2} tint="#14506A">
        <g opacity={1 - boat}>
          <g transform={`translate(${cx} ${cy})`} opacity={show}>
            {streams.map((l, i) => {
              const hi = l.side < 0 ? left : l.side > 0 ? right : 0, col = l.side < 0 && left ? '#B8F0FF' : l.side > 0 && right ? '#5BA3C9' : C.air, n = l.pts.length;
              const d = (a: number, b: number) => l.pts.slice(Math.max(0, Math.floor(a)), Math.min(n, Math.ceil(b))).map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
              return <g key={i} fill="none" stroke={col} strokeLinecap="round"><path d={d(0, n)} strokeWidth={2.5} opacity={0.17} />
                {Array.from({ length: 6 }, (_, j) => { const a = (f * 0.45 + (j * n) / 6 + i * 5.1) % n, q = d(a, a + 9); return <g key={j}><path d={q} strokeWidth={17} opacity={0.12 + 0.12 * hi} /><path d={q} strokeWidth={6 + 3 * hi} opacity={0.6 + 0.4 * hi} /></g>; })}</g>;
            })}
          </g>
          <g opacity={wake}>
            <path d={`M${cx - 96} ${cy + 150}Q${cx - 20} ${cy + 330} ${cx + 110} ${cy + 580}L${cx + 400} ${cy + 580}Q${cx + 230} ${cy + 300} ${cx + 128} ${cy + 118}Z`} fill={C.air} opacity={0.28} />
            <Arrow x1={cx + 60} y1={cy + 220} x2={cx + 190} y2={cy + 440} k={wake} color={C.air} width={24} />
          </g>
          {vac > 0 && <circle cx={cx} cy={cy} r={330} fill="#02070A" opacity={0.8 * vac} stroke="#fff" strokeOpacity={0.3} strokeWidth={4} strokeDasharray="14 16" />}
          <circle cx={cx} cy={cy} r={RB * 1.7} fill="none" stroke={C.force} strokeWidth={8} opacity={on(2, 0.62, 10) * (1 - on(3, 0, 10)) * (0.6 + 0.4 * Math.sin(f / 4))} />
          <Ball x={cx} y={cy} r={RB} turn={f * 0.13} /><SpinArc x={cx} y={cy} r={RB * 1.28} f={f} />
          {vac > 0 && <g opacity={vac}><Arrow x1={cx} y1={cy - RB - 60} x2={cx} y2={cy - RB - 270} color={C.chalk} width={20} /></g>}
          <Plate x={W / 2} y={880} s={since(0, 0.4)} text="Xoay thì liên quan gì tới rẽ?" size={68} out={1 - on(1, 0, 6)} />
          <Tag x={cx} y={cy - RB - 220} dx={220} dy={60} s={since(1, 0.35)} text="Không có không khí" sub="quay tít cỡ nào cũng không rẽ" color={C.chalk} size={52} out={1 - on(2, 0, 6)} />
          <Plate x={W / 2} y={900} s={since(2, 0.62)} text="Thủ phạm: lớp không khí xung quanh" size={64} color={C.force} out={1 - on(3, 0, 6)} />
          <Tag x={cx - RB - 30} y={cy} dx={-190} dy={-120} s={since(4, 0.12)} text="Nhanh hơn" sub="xuôi theo dòng khí" color="#B8F0FF" size={60} />
          <Tag x={cx + RB + 30} y={cy} dx={190} dy={-120} s={since(4, 0.6)} text="Bị ghì lại" sub="ngược dòng khí" color="#5BA3C9" size={60} />
          <Tag x={cx + 170} y={cy + 400} dx={210} dy={-60} s={since(5, 0.52)} text="Khí hất sang phải" color={C.air} size={52} />
          <Arrow x1={cx - RB - 20} y1={cy + 150} x2={cx - RB - 420} y2={cy + 150} k={push} width={40} />
          <Plate x={cx - 560} y={cy + 290} s={since(7, 0.46)} text="Bóng bị đẩy sang trái" size={52} color={C.force} />
          <Plate x={W / 2} y={170} s={since(7, 0.74)} text="HIỆU ỨNG MAGNUS" size={92} />
          <Note opacity={show}>Nhìn từ trên xuống, sơ đồ định tính</Note>
        </g>
        {boat > 0 && (() => {
          const st = on(6, 0.32, 18), go = on(6, 0.6, 40), bx = 960 - 260 * go, a = Math.sin(st * Math.PI) * 0.9;
          return <g opacity={boat}>
            <rect y={90} width={W} height={H - 90} fill="#0C4256" />
            {Array.from({ length: 26 }, (_, i) => { const y = 130 + i * 37, x = ((i * 377 + f * 1.2) % 2100) - 100; return <path key={i} d={`M${x} ${y}q40 -12 80 0t80 0`} fill="none" stroke="#7FD6FF" strokeOpacity={0.22} strokeWidth={5} strokeLinecap="round" />; })}
            {[0, 1, 2].map((i) => <circle key={i} cx={bx + 330} cy={560} r={(60 + i * 60) * st + 40 * go} fill="none" stroke="#CFF3FF" strokeWidth={7} opacity={0.5 * st * (1 - 0.6 * go)} />)}
            <path d={`M${bx - 95} 560Q${bx - 100} 330 ${bx} 230Q${bx + 100} 330 ${bx + 95} 560Q${bx + 90} 790 ${bx} 850Q${bx - 90} 790 ${bx - 95} 560Z`} fill="#B07A45" stroke="#5F3F22" strokeWidth={12} /><path d={`M${bx - 62} 560Q${bx - 66} 380 ${bx} 300Q${bx + 66} 380 ${bx + 62} 560Q${bx + 60} 740 ${bx} 790Q${bx - 60} 740 ${bx - 62} 560Z`} fill="#7F5430" />
            <circle cx={bx} cy={570} r={42} fill="#D9C6AE" /><g transform={`rotate(${lerp(-30, 38, st)} ${bx + 40} 560)`}><line x1={bx + 20} y1={560} x2={bx + 300} y2={560} stroke="#E2C390" strokeWidth={14} strokeLinecap="round" /><rect x={bx + 260} y={528} width={110} height={64} rx={20} fill="#E2C390" /></g>
            <Arrow x1={bx + 400} y1={560} x2={bx + 640} y2={560} k={st} color={C.air} width={30} /><Arrow x1={bx - 130} y1={560} x2={bx - 420} y2={560} k={go} width={38} />
            <Plate x={1480} y={800} s={since(6, 0.34)} text="Quạt nước sang phải" color={C.air} size={54} /><Plate x={400} y={940} s={since(6, 0.8)} text="Thuyền dạt sang trái" color={C.force} size={54} />
            {a > 2 && null}<Hud n={2} />
          </g>;
        })()}
      </Studio>
      <Card n={2} q="Thứ gì bẻ lái một quả bóng đang bay?" />
      <Sfx at={cue(0, 0.4)} name="tick" /><Sfx at={cue(1, 0.35)} name="tick" /><Sfx at={cue(2, 0.62)} name="hit" volume={0.6} /><Sfx at={cue(3)} name="whoosh" volume={0.5} /><Sfx at={cue(4, 0.12)} name="tick" /><Sfx at={cue(4, 0.6)} name="tick" /><Sfx at={cue(5, 0.52)} name="tick" /><Sfx at={cue(6, 0.34)} name="net" volume={0.4} /><Sfx at={cue(6, 0.8)} name="stamp" /><Sfx at={cue(7, 0.46)} name="stamp" /><Sfx at={cue(7, 0.74)} name="hit" volume={0.8} />
    </>
  );
};

/* ---------- Dẫn chứng ngoài đời ---------- */
const Dam: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const drop = cue(1, 0.62), turnT = cue(2, 0.08), k = linearProg(f, drop, turnT + 44);
  const path = (u: number): [number, number] => { const y = 250 + 640 * Math.min(1, u * 1.02) ** 1.25, w = Math.max(0, u - 0.28); return [690 + 1180 * w ** 1.6, y - 260 * w * w]; };
  const [bx, by] = k > 0 ? path(k) : [690, 226];
  const pts = (n: number) => Array.from({ length: 50 }, (_, i) => path((i / 49) * n)).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const z = lerp(1, 1.05, linearProg(f, 0, cue(3)));
  return (
    <g transform="translate(0 74)">
      <defs><linearGradient id="dsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0B2B3F" /><stop offset="1" stopColor="#3E8AA0" /></linearGradient><linearGradient id="dwall" x1="0" x2="1"><stop offset="0" stopColor="#8D989A" /><stop offset="0.75" stopColor="#C7CFCC" /><stop offset="1" stopColor="#7C8788" /></linearGradient></defs>
      <g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-W / 2} ${-H / 2})`}>
        <rect y={-120} width={W} height={H + 120} fill="url(#dsky)" />
        <path d="M900 1080L1100 420L1280 300L1460 380L1640 210L1960 330V1080Z" fill="#1B4A52" /><path d="M1050 1080L1300 620L1480 540L1700 640L1960 480V1080Z" fill="#12363C" />
        <path d="M-20 200H640Q650 560 760 1080H-20Z" fill="url(#dwall)" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-20 ${300 + i * 90}H${650 + i * i * 1.35 + i * 2}`} stroke="#6F7A7B" strokeWidth={3} opacity={0.6} />)}
        <path d="M-20 176H664V214H-20Z" fill="#E1E6E2" /><path d="M-20 120H664M20 120V176M150 120V176M280 120V176M410 120V176M540 120V176M660 120V176" stroke="#E1E6E2" strokeWidth={7} fill="none" />
        <rect y={930} width={W} height={150} fill="#0E3A47" /><path d={`M0 930${Array.from({ length: 33 }, (_, i) => `L${i * 60} ${930 + 5 * Math.sin(i + f / 8)}`).join('')}V950H0Z`} fill="#7FD6FF" opacity={0.4} />
        <g transform="translate(610 176)" fill="#132128"><circle cx={0} cy={-122} r={19} /><path d="M-22 -100H22L26 -44H-26Z" /><path d="M-18 -46H-3V0H-18ZM3 -46H18V0H3Z" /><path d="M16 -92L74 -62" stroke="#132128" strokeWidth={13} strokeLinecap="round" /></g>
        <path d="M690 250V920" stroke={C.chalk} strokeWidth={6} strokeDasharray="4 17" strokeLinecap="round" opacity={on(1, 0.66)} />
        {k > 0 && <><path d={pts(k)} fill="none" stroke={C.spin} strokeWidth={34} opacity={0.14} strokeLinecap="round" /><path d={pts(k)} fill="none" stroke={C.spin} strokeWidth={10} strokeLinecap="round" /></>}
        <g transform={`translate(${bx} ${by}) rotate(${f > cue(1, 0.5) ? -f * 11 : 0})`}><circle r={27} fill="#E57F32" stroke="#6E3412" strokeWidth={4} /><path d="M-27 0H27M0 -27V27M-19 -19Q0 0 -19 19M19 -19Q0 0 19 19" stroke="#6E3412" strokeWidth={3.5} fill="none" /></g>
      </g>
      <Plate x={W - 96} y={220} s={since(1, 0.03)} text="ÚC, NĂM 2015" size={64} anchor="end" color={C.air} />
      <Tag x={664} y={560} dx={-120} dy={0} s={since(1, 0.3)} text="Cao hơn 120 m" sub="đập Gordon, Úc" color={C.air} size={54} ring={20} />
      <Tag x={690} y={760} dx={-110} dy={90} s={since(2, 0.14)} text="Không xoáy" sub="gần như rơi thẳng" color={C.chalk} size={42} ring={20} out={1} />
      <Tag x={path(0.86)[0]} y={path(0.86)[1]} dx={70} dy={-230} s={since(2, 0.55)} text="Có xoáy: lao vút ra xa!" size={60} />
    </g>
  );
};
const Ship: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const mv = -120 + 200 * linearProg(f, cue(3), cue(4));
  const bob = 5 * Math.sin(f / 18);
  return (
    <g>
      <defs><linearGradient id="ssky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#102A44" /><stop offset="0.75" stopColor="#D98A54" /><stop offset="1" stopColor="#F2C27A" /></linearGradient><linearGradient id="rot" x1="0" x2="1"><stop offset="0" stopColor="#8E9AA0" /><stop offset="0.35" stopColor="#FFFFFF" /><stop offset="1" stopColor="#6F7B82" /></linearGradient></defs>
      <rect width={W} height={760} fill="url(#ssky)" /><circle cx={1500} cy={640} r={90} fill="#FFE3A8" opacity={0.85} />
      {Array.from({ length: 12 }, (_, i) => { const x = ((i * 311 + f * 15) % 2400) - 300, y = 170 + ((i * 97) % 400); return <path key={i} d={`M${x} ${y}h${150 + (i % 3) * 60}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.35 * on(3, 0.55)} />; })}
      <g transform={`translate(${mv} ${bob})`}>
        {[0, 1, 2, 3].map((i) => { const x = [470, 640, 1130, 1300][i]; return <g key={i}><rect x={x} y={250} width={78} height={400} rx={14} fill="url(#rot)" /><rect x={x - 10} y={238} width={98} height={22} rx={8} fill="#55626A" />{[0, 1, 2, 3, 4].map((j) => { const p = ((f * 0.045 + j / 5) % 1), q = x + 39 + 39 * Math.cos(p * Math.PI); return <path key={j} d={`M${q} 262V648`} stroke={C.force} strokeWidth={7 * Math.sin(p * Math.PI)} opacity={0.75} />; })}</g>; })}
        <rect x={260} y={430} width={170} height={210} fill="#E8ECEA" /><path d="M276 462H414M276 502H414M276 542H414" stroke="#2A5870" strokeWidth={16} /><rect x={800} y={560} width={280} height={80} fill="#C65B3A" /><rect x={860} y={500} width={160} height={60} fill="#3F7C93" />
        <path d="M190 640H1610L1520 800H290Q220 780 190 640Z" fill="#1D3F57" /><path d="M214 700H1578L1560 732H226Z" fill="#C8423A" />
      </g>
      <rect y={760} width={W} height={320} fill="#0E3446" />{Array.from({ length: 5 }, (_, r) => <path key={r} d={`M0 ${772 + r * 62}${Array.from({ length: 49 }, (_, i) => `L${i * 40} ${772 + r * 62 + (6 + r * 3) * Math.sin(i * 0.7 - f / 12 + r)}`).join('')}V1080H0Z`} fill={['#174B60', '#143F53', '#103547', '#0D2B3A', '#0A2230'][r]} />)}
      <Arrow x1={760 + mv} y1={846} x2={1290 + mv} y2={846} k={on(3, 0.76, 18)} width={40} />
      <Tag x={680 + mv} y={330} dx={210} dy={-130} s={since(3, 0.22)} text="4 trụ quay khổng lồ" sub="tàu chở hàng E-Ship 1" size={56} ring={60} />
      <Plate x={1060} y={955} s={since(3, 0.8)} text="Góp sức đẩy cả con tàu" color={C.force} size={54} />
    </g>
  );
};
const Snow: React.FC = () => {
  const { f, cue, since, start } = useShot();
  const a = cue(4, 0.93), b = cue(5, 0.42);
  const k = linearProg(f, a, b), B0: V3 = [-3.5, 13.5, 0.11];
  const bz = (u: number): V3 => { const p1: V3 = [-6.6, 22, 4.6], p2: V3 = [3.4, 31, 4.1], e: V3 = [3.1, P.D + 0.4, 2.05]; const m = 1 - u; return [0, 1, 2].map((i) => m ** 3 * B0[i] + 3 * m * m * u * p1[i] + 3 * m * u * u * p2[i] + u ** 3 * e[i]) as V3; };
  const p = bz(k);
  const cam = mixCam({ eye: [-7.4, 2, 3.2], target: [-0.4, 35, 1.9], fov: 30 }, { eye: [-6.2, 4.5, 2.8], target: [0.4, 35, 1.9], fov: 28 }, linearProg(f, cue(4), cue(5, 1)));
  return (
    <Field n={2} cam={cam} snow={1} wall={false} keeper={-0.4 + 1.2 * prog(f, a + 12, b)} boy={null} crowd={0.8} balls={[{ p, r: 0.17 }]}
      extra={[{ x: B0[0] - 0.4 + 0.75, y: B0[1] - lerp(3.4, 0.35, linearProg(f, cue(4, 0.55), a)), h: 1.68, color: '#D8262C', shorts: '#D8262C', ...(f < a - 4 ? (f > cue(4, 0.55) ? { run: f * 0.5, amp: 1 } : {}) : { kick: lerp(-0.6, 1, linearProg(f, a - 4, a + 5)) }) }, ...[-2.9, -2.3, -1.7, -1.1].map((x) => ({ x, y: B0[1] + 9.15, color: '#C9D3DE', shorts: '#C9D3DE', dir: Math.PI, arms: 'cover' as const }))]}
      over={<>
        {Array.from({ length: 150 }, (_, i) => { const sp = 2.4 + (i % 7) * 0.9, x = ((i * 193.7 + (start + f) * (1.1 + (i % 3))) % 2000) - 40, y = ((i * 77.3 + (start + f) * sp * 1.6) % 1140) - 30; return <circle key={i} cx={x} cy={y} r={2 + (i % 7) * 0.95} fill="#fff" opacity={0.75 - (i % 4) * 0.12} />; })}
        <Plate x={96} y={220} s={since(4, 0.28)} text="THƯỜNG CHÂU, 27/01/2018" size={56} anchor="start" color={C.air} />
        <Plate x={W / 2} y={880} s={since(5, 0.06)} text="CẦU VỒNG TRONG TUYẾT" size={88} />
        <Flash s={f - b} color={C.spin} k={0.35} />
        <Note>Đường bay vẽ minh họa</Note><Note side="right">Nguồn: Tuổi Trẻ, AFC</Note>
      </>}>
      {(v) => { const d = v.path(Array.from({ length: 50 }, (_, i) => bz((i / 49) * k))), q = v.pt(p); return <g fill="none" strokeLinecap="round">{k > 0 && [['#FF5A4F', -14], ['#FFC83D', 0], ['#3FC9A0', 14], ['#4FA3FF', 28]].map(([c, o]) => <path key={c} d={d} transform={`translate(0 ${o})`} stroke={c as string} strokeWidth={13} opacity={0.88} />)}<Ball x={q[0]} y={q[1]} r={Math.max(13, v.scale(p) * 0.19)} turn={f / 4} />
        {f < a && (() => { const w = v.pt([B0[0] + 0.3, B0[1] - 1.4, 1.2]); return <Tag x={w[0]} y={w[1]} dx={110} dy={-235} s={since(4, 0.72)} text="Quang Hải, chân trái" size={50} ring={70} />; })()}</g>; }}
    </Field>
  );
};
export const Real: React.FC = () => {
  const { f, cue, on } = useShot();
  const part = f < cue(1) - 5 ? 0 : f < cue(3) - 5 ? 1 : f < cue(4) - 5 ? 2 : 3;
  return (
    <AbsoluteFill>
      {part === 0 && <Studio n={2}><T x={W / 2} y={500} size={96} weight={900} anchor="middle" opacity={on(0, 0.02)}>Chuyện trên giấy?</T><Plate x={W / 2} y={690} s={f - cue(0, 0.5)} text="Ra ngoài đời mà xem" size={84} /></Studio>}
      {(part === 1 || part === 2) && <Svg bg={C.night}>{part === 1 ? <Dam /> : <Ship />}<Hud n={2} /><Note side="right">{part === 1 ? 'Nguồn: Veritasium, ScienceAlert, 2015. Hình vẽ minh họa' : 'Nguồn: Wikipedia, IMO GreenVoyage2050. Hình vẽ minh họa'}</Note></Svg>}
      {part === 3 && <Snow />}
      <Sfx at={cue(0, 0.5)} name="stamp" /><Sfx at={cue(1) - 8} name="whoosh" volume={0.6} /><Sfx at={cue(1, 0.3)} name="tick" /><Sfx at={cue(2, 0.1)} name="whoosh" volume={0.8} /><Sfx at={cue(2, 0.55)} name="stamp" /><Sfx at={cue(3) - 8} name="whoosh" volume={0.6} /><Sfx at={cue(3, 0.22)} name="tick" /><Sfx at={cue(3, 0.8)} name="stamp" /><Sfx at={cue(4) - 8} name="whoosh" volume={0.6} /><Sfx at={cue(4, 0.28)} name="stamp" /><Sfx at={cue(4, 0.72)} name="tick" /><Sfx at={cue(4, 0.93)} name="kick" volume={0.9} /><Sfx at={cue(5, 0.42)} name="net" volume={0.6} /><Sfx at={cue(5, 0.44)} name="roar" volume={0.7} />
    </AbsoluteFill>
  );
};

/* ---------- Mạnh cỡ nào: cân đĩa, rồi người chạy bị đẩy ngang ---------- */
const Can: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><defs><linearGradient id="can" x1="0" x2="1"><stop offset="0" stopColor="#B73A22" /><stop offset="0.3" stopColor="#FF8E6E" /><stop offset="1" stopColor="#8C2614" /></linearGradient><linearGradient id="can2" x1="0" x2="1"><stop offset="0" stopColor="#8E9AA0" /><stop offset="0.3" stopColor="#fff" /><stop offset="1" stopColor="#6F7B82" /></linearGradient></defs>
    <path d="M-60 -122H60L74 -96V96L60 122H-60L-74 96V-96Z" fill="url(#can)" /><path d="M-60 -122H60L74 -96H-74ZM-74 96H74L60 122H-60Z" fill="url(#can2)" /><path d="M-74 -30Q0 10 74 -40V20Q0 70 -74 30Z" fill="#fff" opacity={0.85} /></g>
);
export const Force: React.FC = () => {
  const { f, cue, on, since } = useShot();
  if (f > cue(3) - 4) {
    const t = Math.max(0, f - cue(3)) / 30, y = -14 + t * 2.6, dev = 0.13 * Math.max(0, t - 1.6) ** 2, x = 1.5 - dev;
    const cam = { eye: [2.6, y - 6.4, 2.3] as V3, target: [1.3, y + 6, 1.1] as V3, fov: 42 };
    const pk = on(3, 0.3, 12);
    return (
      <>
        <Field n={2} cam={cam} wall={false} boy={null} keeper={null} extra={[{ x, y, h: 1.75, color: KIT.brazil, shorts: KIT.brazilShort, dir: -0.25 * pk, run: f * 0.36, amp: 0.95 }]} push={0}
          over={<><Plate x={W / 2} y={190} s={since(3, 0.44)} text="Đẩy ngang, bằng hơn 80% sức nặng của bạn" size={52} color={C.force} /><Plate x={W / 2} y={190 + 130} s={since(3, 0.78)} text="Chạy thẳng nổi không?" size={64} /><CauseEffect cause="Không khí đẩy ngang" effect="Bóng rẽ sang trái" /></>}>
          {(v) => { const q = v.pt([x + 0.35, y, 1.15]); return <g><path d={v.path([[1.5, y - 5, 0.02], [1.5, y + 22, 0.02]])} fill="none" stroke={C.chalk} strokeWidth={6} strokeDasharray="6 18" strokeLinecap="round" opacity={0.6} /><Arrow x1={q[0] + 430} y1={q[1]} x2={q[0] + 30 + 14 * Math.sin(f / 4)} y2={q[1]} k={pk} width={46} /></g>; }}
        </Field>
        <Sfx at={cue(3, 0.3)} name="whoosh" volume={0.7} /><Sfx at={cue(3, 0.44)} name="tick" /><Sfx at={cue(3, 0.78)} name="stamp" />
      </>
    );
  }
  const can = on(0, 0.86, 12), ball = on(2, 0.12, 12), tilt = lerp(0, 9, can) - 11.5 * ball + (ball || can ? 1.2 * Math.sin(f / 7) * Math.exp(-Math.max(0, f - (ball ? cue(2, 0.12) : cue(0, 0.86))) / 30) : 0);
  const cx = 960, cy = 330, L = 420, a = (tilt * Math.PI) / 180, l: [number, number] = [cx - L * Math.cos(a), cy + L * Math.sin(a)], r: [number, number] = [cx + L * Math.cos(a), cy - L * Math.sin(a)];
  const pan = (p: [number, number]) => <g><path d={`M${p[0]} ${p[1]}L${p[0] - 150} ${p[1] + 330}M${p[0]} ${p[1]}L${p[0] + 150} ${p[1] + 330}`} stroke="#C9B27A" strokeWidth={5} /><path d={`M${p[0] - 175} ${p[1] + 330}H${p[0] + 175}Q${p[0] + 130} ${p[1] + 388} ${p[0]} ${p[1] + 388}Q${p[0] - 130} ${p[1] + 388} ${p[0] - 175} ${p[1] + 330}Z`} fill="#D9BE78" stroke="#8D7436" strokeWidth={5} /></g>;
  return (
    <>
      <Studio n={2} tint="#4A3C1C">
        <path d={`M${cx - 26} 900L${cx - 12} 310H${cx + 12}L${cx + 26} 900Z`} fill="#D9BE78" /><path d={`M${cx - 190} 930Q${cx - 180} 890 ${cx} 890Q${cx + 180} 890 ${cx + 190} 930Z`} fill="#B99C55" />
        <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke="#E7CF8E" strokeWidth={20} strokeLinecap="round" /><circle cx={cx} cy={cy} r={28} fill="#F3E2AF" />
        {pan(l)}{pan(r)}
        {can > 0 && <Can x={l[0]} y={l[1] + 208 - 420 * (1 - can)} />}
        {ball > 0 && <Ball x={r[0]} y={r[1] + 214 - 420 * (1 - ball)} r={114} />}
        <Plate x={W / 2} y={170} s={since(0, 0.04)} text="Đẩy mạnh cỡ nào?" size={76} out={1 - on(0, 0.52, 8)} /><Plate x={W / 2} y={170} s={since(0, 0.6)} text="Lực Magnus ≈ 3,5 N" sub="ước tính cho cú đá phạt điển hình" size={62} color={C.force} />
        <Tag x={l[0] - 74} y={l[1] + 208} dx={-90} dy={-190} s={since(0, 0.92)} text="≈ 3,5 N" sub="1 lon nước 330 ml" size={50} ring={26} color={C.force} />
        <Tag x={r[0] + 114} y={r[1] + 214} dx={80} dy={-190} s={since(2, 0.35)} text="≈ 4,2 N" sub="1 quả bóng" size={50} ring={26} />
        {since(1, 0) > 0 && f < cue(2) - 2 && <g transform={`rotate(-5 1330 760)`}><Plate x={1330} y={760} s={since(1, 0)} text="Có thế thôi á?!" size={104} /></g>}
        <Note side="right">Nguồn: Physics World 1998; Luật bóng đá IFAB</Note>
      </Studio>
      <Sfx at={cue(0, 0.6)} name="stamp" /><Sfx at={cue(0, 0.9)} name="stamp" /><Sfx at={cue(1)} name="hit" volume={0.5} /><Sfx at={cue(2, 0.2)} name="stamp" /><Sfx at={cue(2, 0.35)} name="tick" />
    </>
  );
};

/* ---------- Bằng chứng 3: ná cao su và đường xoắn ốc ---------- */
// θ(s) = θ0 + S(e^{s/L} - 1), pt. (6) của Dupeux và cộng sự 2010; S lấy từ hình 7 của bài báo.
const spiral = (() => {
  const S0 = (0.0035 * 1200) / 31, th0 = 0.45, Lpx = 400, curved: [number, number][] = [[0, 0]], circle: [number, number][] = [[0, 0]];
  let a: [number, number] = [0, 0], b: [number, number] = [0, 0];
  for (let i = 1; i < 2000; i++) { const s = i * 0.002, th = th0 + S0 * (Math.exp(s) - 1); if (th > th0 + Math.PI * 2.1) break; a = [a[0] + Math.sin(th) * 0.002 * Lpx, a[1] + Math.cos(th) * 0.002 * Lpx]; const tc = th0 + S0 * s; b = [b[0] + Math.sin(tc) * 0.002 * Lpx, b[1] + Math.cos(tc) * 0.002 * Lpx]; curved.push(a); circle.push(b); }
  return { curved, circle };
})();
const poly = (p: [number, number][], n: number, ox: number, oy: number) => p.slice(0, Math.max(2, n)).filter((_, i, l) => i % 6 === 0 || i === l.length - 1).map((q, i) => `${i ? 'L' : 'M'}${(ox + q[0]).toFixed(1)} ${(oy + q[1]).toFixed(1)}`).join('');
export const Slingshot: React.FC = () => {
  const { f, cue, on, since } = useShot();
  if (f < cue(1) - 6) {
    const loop = (f % 70) / 70, cam = mixCam({ eye: [-9, 2, 3], target: [4, 34, 1.4], fov: 38 }, { eye: [-5, 4, 2.6], target: [4, 34, 1.4], fov: 34 }, linearProg(f, 0, cue(1)));
    return (
      <>
        <Field n={3} cam={cam} kicker={{}} over={<><Plate x={560} y={250} s={since(0, 0.26)} text="Cuối tuần nào chẳng có người sút xoáy" size={48} color={C.air} /><Plate x={W / 2} y={820} s={since(0, 0.76)} text="Sao gần 30 năm vẫn nhắc mãi cú này?" size={70} /></>}>
          {(v) => { const p = at(SPIN, Math.min(1, loop * 1.25) * T_END).p, q = v.pt(p); return <g><path d={v.path(Array.from({ length: 50 }, (_, i) => at(SPIN, (i / 49) * Math.min(1, loop * 1.25) * T_END).p))} fill="none" stroke={C.spin} strokeWidth={10} strokeLinecap="round" /><Ball x={q[0]} y={q[1]} r={15} turn={f / 3} /></g>; }}
        </Field>
        <Card n={3} q="Vì sao riêng cú này lại vô lý đến thế?" />
        <Sfx at={cue(0, 0.26)} name="tick" /><Sfx at={cue(0, 0.76)} name="stamp" />
      </>
    );
  }
  const surf = 420, ox = 951, oy = surf, shot = cue(2, 0.62);
  const pull = prog(f, cue(2, 0.35), shot - 4) * (1 - prog(f, shot - 4, shot, linear)), fly = linearProg(f, shot, shot + 8);
  const k = prog(f, shot + 8, cue(3, 0.78), (n) => 1 - (1 - n) ** 1.5), n = Math.round(k * (spiral.curved.length - 1)), p = spiral.curved[Math.min(n, spiral.curved.length - 1)];
  const dir = [Math.sin(0.45), Math.cos(0.45)], sx = 850, sy = 205, pouch = [sx - dir[0] * 130 * pull, sy - dir[1] * 130 * pull];
  const ball = f < shot ? pouch : fly < 1 ? [lerp(sx, ox, fly), lerp(sy, oy, fly)] : [ox + p[0], oy + p[1]];
  return (
    <>
      <Svg bg={C.night}>
        <defs><linearGradient id="wat" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2C93AE" /><stop offset="0.45" stopColor="#135064" /><stop offset="1" stopColor="#06212C" /></linearGradient><radialGradient id="lab" cx="0.5" cy="0" r="0.9"><stop offset="0" stopColor="#1E5361" /><stop offset="1" stopColor={C.night} /></radialGradient></defs>
        <rect width={W} height={surf} fill="url(#lab)" /><rect y={surf} width={W} height={H - surf} fill="url(#wat)" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${200 + i * 380 + 30 * Math.sin(f / 40 + i)} ${surf}l120 0l220 700h-330z`} fill="#BFF1FF" opacity={0.05} />)}
        <path d={`M0 ${surf}${Array.from({ length: 33 }, (_, i) => `L${i * 60} ${surf + (5 + 12 * Math.exp(-Math.abs(i * 60 - ox) / 160) * Math.exp(-Math.max(0, f - shot) / 40) * (f > shot ? 1 : 0)) * Math.sin(i * 1.1 + f / 5)}`).join('')}V${surf + 13}H0Z`} fill="#D8F7FF" opacity={0.85} />
        <Plate x={96} y={230} s={since(1, 0.04)} text="Manh mối bất ngờ" size={56} anchor="start" color={C.force} out={1 - on(2, 0, 6)} /><Plate x={56} y={220} s={since(2, 0.02)} text="NĂM 2010" sub="ESPCI và École Polytechnique, Pháp" size={58} anchor="start" />
        <g strokeLinecap="round" fill="none"><path d={`M${sx} ${sy + 200}V${sy + 104}M${sx - 74} ${sy - 6}Q${sx - 70} ${sy + 84} ${sx} ${sy + 104}Q${sx + 70} ${sy + 84} ${sx + 74} ${sy - 6}`} stroke="#5F3F22" strokeWidth={34} strokeLinejoin="round" /><path d={`M${sx} ${sy + 200}V${sy + 104}M${sx - 74} ${sy - 6}Q${sx - 70} ${sy + 84} ${sx} ${sy + 104}Q${sx + 70} ${sy + 84} ${sx + 74} ${sy - 6}`} stroke="#C99763" strokeWidth={22} strokeLinejoin="round" /><path d={`M${sx - 74} ${sy}L${pouch[0]} ${pouch[1]}L${sx + 74} ${sy}`} stroke={C.force} strokeWidth={11} strokeLinejoin="round" /></g>
        {k > 0 && <path d={poly(spiral.circle, Math.round(n * 0.98), ox, oy)} fill="none" stroke={C.chalk} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" opacity={0.8 * on(3, 0.05)} />}
        {k > 0 && [[38, 0.12], [20, 0.25], [10, 1]].map(([w, o]) => <path key={w} d={poly(spiral.curved, n + 1, ox, oy)} fill="none" stroke={C.spin} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round" />)}
        {k > 0 && Array.from({ length: 34 }, (_, i) => { const m = Math.round((i / 34) * n), q = spiral.curved[m], age = (n - m) / 260; return <circle key={i} cx={ox + q[0] + 12 * Math.sin(i * 3.1)} cy={oy + q[1] - 26 * age - ((i * 7) % 11)} r={3 + (i % 5) * 1.7} fill="none" stroke="#DDF8FF" strokeWidth={2.5} opacity={Math.max(0, 0.75 - age * 0.16)} />; })}
        <g transform={`translate(${ball[0]} ${ball[1]}) rotate(${-f * 17})`}><circle r={22} fill={C.chalk} /><path d="M-22 0A22 22 0 0 1 22 0Z" fill={C.force} /></g>
        <Tag x={sx} y={sy + 60} dx={190} dy={-20} s={since(1, 0.62)} text="Một cái ná cao su…" size={48} out={1 - on(2, 0, 8)} ring={90} /><Tag x={1300} y={620} dx={110} dy={70} s={since(1, 0.82)} text="…và một bể nước" size={48} color={C.air} out={1 - on(2, 0, 8)} />
        <Tag x={ox + spiral.circle[640][0]} y={oy + spiral.circle[640][1]} dx={-220} dy={40} s={since(3, 0.2)} text="Vòng cung đều" color={C.chalk} size={42} ring={20} />
        <Tag x={ox + p[0]} y={oy + p[1]} dx={200} dy={-130} s={since(3, 0.52)} text="Càng lúc càng gắt!" size={56} color={C.force} ring={40} />
        <Hud n={3} /><Note>Vẽ theo phương trình của bài báo, không theo tỉ lệ</Note><Note side="right">Nguồn: Dupeux, Le Goff, Quéré, Clanet, New J. Phys. 2010</Note>
      </Svg>
      <Sfx at={cue(1, 0.62)} name="tick" /><Sfx at={cue(1, 0.82)} name="tick" /><Sfx at={cue(2, 0.02)} name="stamp" /><Sfx at={shot} name="whoosh" volume={0.8} /><Sfx at={shot + 7} name="net" volume={0.6} /><Sfx at={cue(3, 0.52)} name="stamp" />
    </>
  );
};

/* ---------- Kết luận: chuỗi nhân quả ---------- */
export const Chain: React.FC = () => {
  const { f, cue, on, since } = useShot();
  const lines: [string, string][] = [['Quẹt lệch tâm', 'Bóng xoáy'], ['Bóng xoáy', 'Khí đẩy ngang'], ['Bóng chậm lại', 'Cua càng gắt'], ['Khung thành xa', 'Cú cua lớn lên'], ['Mắt đoán thẳng', 'Ai cũng bất ngờ']];
  const cut = on(6, 0.12, 6), cav = on(7, -0.02, 12);
  const cols: [string, string, string[], number][] = [['Có nguồn', C.chalk, ['Trận đấu, phút 21', 'Khoảng 35 m (có tranh cãi)', 'Phương trình đường bay', 'Hệ số chung cho bóng đá'], 0.04], ['Ước tính trong nguồn', C.air, ['Hơn 10 vòng/giây', 'Có lẽ trên 30 m/s', 'Lực khoảng 3,5 N'], 0.2], ['Giả định của chúng tôi', C.force, ['Tốc độ đầu 35 m/s', 'Vị trí ngang của bóng', 'Điểm bóng vào lưới', 'Trục xoay đứng, gió = 0'], 0.36]];
  const X = (i: number) => 210 + i * 375;
  return (
    <>
      <Studio>
        <g opacity={Math.max(0, 1 - 2 * cav)}>
          <T x={W / 2} y={210} size={84} weight={900} anchor="middle" opacity={on(0, 0.1)}>Chuỗi nhân quả</T>
          {lines.map(([a, b], i) => {
            const s = since(i + 1, 0), se = since(i + 1, 0.5), off = i === 1 ? cut : 0, dead = i > 1 ? cut : 0, y = 560 + 900 * off * off;
            if (s <= 0) return null;
            return (
              <g key={a} opacity={1 - 0.8 * dead} transform={`translate(${X(i)} ${y}) rotate(${off * 24}) scale(${popAt(s)})`}>
                {i > 0 && <g opacity={1 - off}><rect x={-228} y={-24} width={88} height={48} rx={24} fill="none" stroke={C.spin} strokeWidth={13} /></g>}
                <GlowBox x={-160} y={-250} w={320} h={500} s={s} color={dead > 0.5 ? '#56666B' : C.spin} />
                <T x={-132} y={-190} size={40} weight={900} color={C.spin}>{i + 1}</T><Icon n={i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 6 : i === 3 ? 3 : 4} x={0} y={-120} f={f} k={0.72} />
                <T x={0} y={26} size={33} weight={800} anchor="middle" color={C.force}>{a}</T><Arrow x1={0} y1={52} x2={0} y2={124} k={prog(se, 0, 8)} color={C.chalk} width={10} /><T x={0} y={186} size={34} weight={800} anchor="middle" color={C.spin} opacity={prog(se, 4, 12)}>{b}</T>
              </g>
            );
          })}
          <Flash s={since(6, 0.12)} color={C.force} k={0.4} />
          <Plate x={W / 2} y={940} s={since(6, 0.5)} text="Gỡ một mắt xích, không còn huyền thoại" size={60} color={C.force} />
        </g>
        <g opacity={Math.max(0, 2 * cav - 1)}>
          <T x={150} y={230} size={76} weight={900}>Mô hình này dựa trên gì?</T>
          {cols.map(([h, col, rows, k], i) => { const x = 130 + i * 575, s = since(7, k); return s > 0 ? <g key={h}><GlowBox x={x} y={300} w={530} h={430} s={s} color={col} /><T x={x + 34} y={370} size={42} weight={800} color={col}>{h}</T>{rows.map((r, j) => <T key={r} x={x + 34} y={452 + j * 68} size={35} weight={600}>{r}</T>)}</g> : null; })}
          <Plate x={W / 2} y={870} s={since(7, 0.66)} text="Hợp với vật lý, chứ không đo lại được cú sút" size={52} />
        </g>
      </Studio>
      {[1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={cue(i)} name="stamp" volume={0.8} />)}<Sfx at={cue(6, 0.12)} name="hit" volume={0.9} />
    </>
  );
};
