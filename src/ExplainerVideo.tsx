import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import type { ExplainerVideoProps } from './types';
import { SceneRenderer } from './SceneRenderer';
import { getEffectiveSceneDurationSec, getSceneSequenceDurationFrames } from './timing';
import { SceneCaptions } from './Captions';
import { ensureChannelFonts, PRIMARY_FONT_STACK } from './fonts';
import { MusicBedTrack, type VoiceWindow } from './Music';

export const ExplainerVideo: React.FC<ExplainerVideoProps> = ({ project, scenes }) => {
  ensureChannelFonts();
  let cursor = 0;
  const hasSceneAudio = scenes.length > 0 && scenes.every((scene) => Boolean(scene.audioPath && scene.audioDurationSec));
  const voiceWindows: VoiceWindow[] = [];
  const sequences = scenes.map((scene, index) => {
    const from = cursor;
    const durationInFrames = getSceneSequenceDurationFrames(scene, project.fps, index, scenes.length);
    cursor += durationInFrames;
    if (hasSceneAudio && scene.audioDurationSec) voiceWindows.push({ from, to: from + Math.ceil(scene.audioDurationSec * project.fps) });
    return (
      <Sequence key={scene.id} from={from} durationInFrames={durationInFrames} name={`${scene.id} · ${scene.visualRecipe}`}>
        <SceneRenderer scene={scene} />
        {project.captions ? <SceneCaptions narration={scene.narration} durationSec={getEffectiveSceneDurationSec(scene)} /> : null}
        {hasSceneAudio && scene.audioPath ? <Audio src={staticFile(scene.audioPath)} /> : null}
      </Sequence>
    );
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFFFFF', fontFamily: PRIMARY_FONT_STACK }}>
      {sequences}
      {!hasSceneAudio && project.voiceoverPath ? <Audio src={staticFile(project.voiceoverPath)} /> : null}
      {project.music ? (
        <MusicBedTrack music={project.music} voice={hasSceneAudio ? voiceWindows : project.voiceoverPath ? 'all' : 'none'} />
      ) : null}
    </AbsoluteFill>
  );
};
