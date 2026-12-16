import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import type { ExplainerVideoProps } from './types';
import { SceneRenderer } from './SceneRenderer';

export const ExplainerVideo: React.FC<ExplainerVideoProps> = ({ project, scenes }) => {
  let cursor = 0;
  const sequences = scenes.map((scene) => {
    const from = cursor;
    const durationInFrames = Math.max(1, Math.ceil(scene.durationSec * project.fps));
    cursor += durationInFrames;
    return (
      <Sequence key={scene.id} from={from} durationInFrames={durationInFrames} name={`${scene.id} · ${scene.template}`}>
        <SceneRenderer scene={scene} brandLabel={project.brandLabel || 'GIẢI THÍCH'} />
      </Sequence>
    );
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFFFFF' }}>
      {sequences}
      {project.voiceoverPath ? <Audio src={staticFile(project.voiceoverPath)} /> : null}
    </AbsoluteFill>
  );
};
