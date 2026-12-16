import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import type { VideoScene } from './types';

type Props = { scene: VideoScene; frame: number; C: Record<string, string> };
const base: React.CSSProperties = { position: 'absolute', left: 100, right: 100, top: 145, bottom: 105, display: 'flex', flexDirection: 'column', justifyContent: 'center' };
const title: React.CSSProperties = { fontSize: 58, lineHeight: 1.12, fontWeight: 800, letterSpacing: -1.4, margin: 0, maxWidth: 1450 };
const sub: React.CSSProperties = { fontSize: 29, lineHeight: 1.35, color: '#475569', marginTop: 22, maxWidth: 1120 };
const panel: React.CSSProperties = { background: '#F8FAFC', border: '2px solid #E2E8F0', borderRadius: 24, padding: 30 };
const Eyebrow: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = '#D62828' }) => <div style={{ fontSize: 22, fontWeight: 800, color, letterSpacing: 2, marginBottom: 20 }}>{children}</div>;
const Title: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = '#171717' }) => <h1 style={{ ...title, color }}>{children}</h1>;
const Sub: React.FC<{ children?: React.ReactNode }> = ({ children }) => children ? <div style={sub}>{children}</div> : null;
const BottomNote: React.FC<{ children?: React.ReactNode }> = ({ children }) => children ? <div style={{ marginTop: 26, fontSize: 19, color: '#64748B' }}>{children}</div> : null;
const Arrow: React.FC = () => <div style={{ fontSize: 42, fontWeight: 800, color: '#D62828', alignSelf: 'center' }}>→</div>;
const imageSrc = (path: string) => staticFile(path.replace(/^\//, ''));

export const HookScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base, flexDirection: 'row', alignItems: 'center', gap: 55 }}>
    <div style={{ flex: 1 }}><Eyebrow>{c.eyebrow || 'CÂU HỎI HÔM NAY'}</Eyebrow><Title>{c.headline}</Title><Sub>{c.subhead}</Sub></div>
    {c.heroImage ? <div style={{ width: 600, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Img src={imageSrc(c.heroImage)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /></div> : <div style={{ width: 360, height: 360, borderRadius: 180, background: '#FEF2F2', border: `18px solid ${C.yellow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.red, fontSize: 120, fontWeight: 900 }}>?</div>}
  </div>;
};

export const ChapterScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base, justifyContent: 'center' }}><Eyebrow>CHƯƠNG {c.chapterNumber}</Eyebrow><Title>{c.title}</Title><Sub>{c.subtitle}</Sub><div style={{ marginTop: 38, width: 150, height: 12, background: C.red, borderRadius: 12 }} /></div>;
};

export const PhotoCalloutScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base }}><Title>{c.title}</Title><div style={{ display: 'flex', gap: 52, alignItems: 'center', marginTop: 42, flex: 1, minHeight: 0 }}>
    <div style={{ width: '43%', height: '100%', maxHeight: 520, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', borderRadius: 24, overflow: 'hidden' }}><Img src={imageSrc(c.image)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>{(c.callouts || []).map((x: string, i: number) => <div key={i} style={{ display: 'flex', gap: 18, alignItems: 'center', ...panel, padding: 23 }}><div style={{ width: 48, height: 48, borderRadius: 24, background: i === 0 ? C.red : C.navy, color: '#fff', fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div><div style={{ fontSize: 28, lineHeight: 1.25, fontWeight: 700 }}>{x}</div></div>)}</div>
  </div><BottomNote>{c.caption}{c.imageCredit ? ` · Ảnh: ${c.imageCredit}` : ''}</BottomNote></div>;
};

export const TimelineScene: React.FC<Props> = ({ scene, C, frame }) => {
  const c = scene.content as any;
  const events = c.events || [];
  const progress = interpolate(frame, [0, 24], [0, 1], { extrapolateRight: 'clamp' });
  return <div style={{ ...base }}><Title>{c.title}</Title><div style={{ position: 'relative', marginTop: 115, display: 'flex', justifyContent: 'space-between', gap: 18 }}>
    <div style={{ position: 'absolute', left: 20, right: 20, top: 15, height: 8, background: '#E2E8F0', borderRadius: 8 }} /><div style={{ position: 'absolute', left: 20, top: 15, width: `${progress * 100}%`, maxWidth: 'calc(100% - 40px)', height: 8, background: C.red, borderRadius: 8 }} />
    {events.map((ev: any, i: number) => <div key={i} style={{ position: 'relative', flex: 1, paddingTop: 52 }}><div style={{ position: 'absolute', top: 0, left: 0, width: 38, height: 38, borderRadius: 19, background: i === 0 ? C.red : C.navy, border: '6px solid #fff', boxShadow: '0 0 0 3px #CBD5E1' }} /><div style={{ fontSize: 25, fontWeight: 800, color: C.red }}>{ev.date}</div><div style={{ fontSize: 26, fontWeight: 800, marginTop: 14, lineHeight: 1.2 }}>{ev.label}</div>{ev.detail ? <div style={{ fontSize: 20, color: '#64748B', marginTop: 12, lineHeight: 1.35 }}>{ev.detail}</div> : null}</div>)}
  </div><BottomNote>{c.caption}</BottomNote></div>;
};

export const StatScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base, alignItems: 'center', textAlign: 'center' }}><Eyebrow>CON SỐ ĐÁNG CHÚ Ý</Eyebrow><div style={{ fontSize: 140, lineHeight: 1, fontWeight: 900, letterSpacing: -4, color: C.red }}>{c.value}</div><Title>{c.label}</Title><Sub>{c.context}</Sub><BottomNote>{[c.period, c.sourceNote].filter(Boolean).join(' · ')}</BottomNote></div>;
};

export const ComparisonScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  const sides = [c.left, c.right];
  return <div style={{ ...base }}><Title>{c.title}</Title><div style={{ display: 'flex', gap: 28, marginTop: 42, flex: 1, maxHeight: 470 }}>
    {sides.map((side: any, index: number) => <div key={index} style={{ ...panel, flex: 1, borderTop: `12px solid ${index === 0 ? C.navy : C.red}`, display: 'flex', flexDirection: 'column' }}><div style={{ fontSize: 32, fontWeight: 800, marginBottom: 25 }}>{side.title}</div>{side.points.map((point: string, i: number) => <div key={i} style={{ fontSize: 26, lineHeight: 1.3, marginBottom: 18, display: 'flex', gap: 14 }}><span style={{ color: index === 0 ? C.navy : C.red, fontWeight: 900 }}>●</span><span>{point}</span></div>)}</div>)}
  </div><BottomNote>{c.takeaway}</BottomNote></div>;
};

export const CauseEffectScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  const steps = c.steps || [];
  return <div style={{ ...base }}><Title>{c.title}</Title><div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'center', gap: 15, marginTop: 85 }}>
    {steps.map((step: string, i: number) => <React.Fragment key={i}>{i > 0 ? <Arrow /> : null}<div style={{ ...panel, flex: 1, minHeight: 190, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderColor: i === steps.length - 1 ? C.red : '#E2E8F0' }}><div style={{ fontSize: 20, fontWeight: 800, color: C.red, marginBottom: 14 }}>0{i + 1}</div><div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 800, textAlign: 'center' }}>{step}</div></div></React.Fragment>)}
  </div><BottomNote>{c.takeaway}</BottomNote></div>;
};

export const QuoteScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base, alignItems: 'center' }}><div style={{ ...panel, maxWidth: 1320, padding: 62, borderLeft: `14px solid ${C.red}` }}><Eyebrow>TRÍCH DẪN</Eyebrow><div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>“{c.quote}”</div><div style={{ fontSize: 27, fontWeight: 800, marginTop: 34, color: C.navy }}>{c.attribution}</div><BottomNote>{[c.date, c.context].filter(Boolean).join(' · ')}</BottomNote></div></div>;
};

export const RecapScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base }}><Eyebrow>TÓM LẠI</Eyebrow><Title>{c.title}</Title><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 40 }}>{(c.points || []).map((point: string, i: number) => <div key={i} style={{ ...panel, display: 'flex', gap: 18, alignItems: 'center', padding: 24 }}><div style={{ fontSize: 36, fontWeight: 900, color: C.red }}>0{i + 1}</div><div style={{ fontSize: 26, fontWeight: 750, lineHeight: 1.25 }}>{point}</div></div>)}</div><BottomNote>{c.closingLine}</BottomNote></div>;
};

export const OutroScene: React.FC<Props> = ({ scene, C }) => {
  const c = scene.content as any;
  return <div style={{ ...base, alignItems: 'center', textAlign: 'center' }}><Eyebrow>KẾT LUẬN</Eyebrow><Title>{c.headline}</Title><Sub>{c.subhead}</Sub>{c.cta ? <div style={{ marginTop: 45, padding: '18px 32px', borderRadius: 999, background: C.navy, color: '#FFFFFF', fontSize: 22, fontWeight: 800 }}>{c.cta}</div> : null}</div>;
};
