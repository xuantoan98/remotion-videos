import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { VideoScene } from './types';
import {
  HookScene, ChapterScene, PhotoCalloutScene, TimelineScene, StatScene,
  ComparisonScene, CauseEffectScene, QuoteScene, RecapScene, OutroScene
} from './scenes';

const C = { ink: '#171717', secondary: '#334155', red: '#D62828', navy: '#172554', yellow: '#F4C542', blue: '#2563EB', muted: '#F3F4F6' };

export const SceneRenderer: React.FC<{ scene: VideoScene; brandLabel: string }> = ({ scene, brandLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = scene.motionPreset || 'subtle';
  const entranceFrames = Math.min(22, Math.max(8, Math.round(fps * (preset === 'emphasis' ? 0.55 : 0.4))));
  const opacity = interpolate(frame, [0, entranceFrames], [0, 1], { extrapolateRight: 'clamp' });
  const translateY = interpolate(frame, [0, entranceFrames], [preset === 'emphasis' ? 24 : 12, 0], { extrapolateRight: 'clamp' });
  const translateX = preset === 'reveal' ? interpolate(frame, [0, entranceFrames], [24, 0], { extrapolateRight: 'clamp' }) : 0;
  const scale = preset === 'emphasis' ? interpolate(frame, [0, entranceFrames], [0.97, 1], { extrapolateRight: 'clamp' }) : 1;
  const common = { scene, frame, C };
  let body: React.ReactNode;

  switch (scene.template) {
    case 'hook': body = <HookScene {...common} />; break;
    case 'chapter': body = <ChapterScene {...common} />; break;
    case 'photo-callout': body = <PhotoCalloutScene {...common} />; break;
    case 'timeline': body = <TimelineScene {...common} />; break;
    case 'stat': body = <StatScene {...common} />; break;
    case 'comparison': body = <ComparisonScene {...common} />; break;
    case 'cause-effect': body = <CauseEffectScene {...common} />; break;
    case 'quote': body = <QuoteScene {...common} />; break;
    case 'recap': body = <RecapScene {...common} />; break;
    case 'outro': body = <OutroScene {...common} />; break;
    default: body = <div>Unsupported scene template</div>;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFFFFF', color: C.ink, fontFamily: 'Arial, "Noto Sans", sans-serif', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 74, right: 74, top: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2, color: C.navy }}>{brandLabel}</div>
        <div style={{ width: 70, height: 8, borderRadius: 8, background: C.red }} />
      </div>
      <AbsoluteFill style={{ opacity, transform: `translate(${translateX}px, ${translateY}px) scale(${scale})` }}>{body}</AbsoluteFill>
      <div style={{ position: 'absolute', left: 74, right: 74, bottom: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
        <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 1.2, color: '#64748B' }}>{scene.chapter || 'GIẢI THÍCH'}</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#94A3B8' }}>{scene.id}</div>
      </div>
    </AbsoluteFill>
  );
};
