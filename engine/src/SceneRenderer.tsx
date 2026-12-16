import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { VideoScene } from './types';
import { LayerRenderer } from './scenes';
import { getEffectiveSceneDurationSec, getSceneTimingScale } from './timing';

export const SceneRenderer: React.FC<{ scene: VideoScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const effectiveDurationSec = getEffectiveSceneDurationSec(scene);
  const durationFrames = Math.max(1, Math.ceil(effectiveDurationSec * fps));
  const progress = interpolate(frame, [0, durationFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  let cameraScale = 1;
  let cameraX = 0;
  if (scene.cameraPreset === 'slow-zoom-in') cameraScale = 1.015 + progress * 0.045;
  if (scene.cameraPreset === 'slow-pan-left') cameraX = 18 - progress * 36;
  if (scene.cameraPreset === 'slow-pan-right') cameraX = -18 + progress * 36;

  const timingScale = getSceneTimingScale(scene);
  const orderedLayers = scene.layers
    .map((layer) => ({ ...layer, startSec: layer.startSec * timingScale, durationSec: layer.durationSec * timingScale }))
    .sort((a, b) => (a.zIndex ?? 1) - (b.zIndex ?? 1));

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFFFFF', color: '#171717', overflow: 'hidden' }}>
      <div
        data-visual-recipe={scene.visualRecipe}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          transform: `translateX(${cameraX}px) scale(${cameraScale})`,
          transformOrigin: 'center center',
        }}
      >
        {orderedLayers.map((layer) => (
          <LayerRenderer key={layer.id} layer={layer} frame={frame} fps={fps} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
