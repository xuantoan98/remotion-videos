import React from 'react';
import { Composition, type CalculateMetadataFunction } from 'remotion';
import { ExplainerVideo } from './ExplainerVideo';
import type { ExplainerVideoProps } from './types';
import { getSceneSequenceDurationFrames } from './timing';

const defaultProps: ExplainerVideoProps = {
  project: { title: 'Whiteboard explainer demo', language: 'vi-VN', width: 1920, height: 1080, fps: 30, brandLabel: 'GIẢI THÍCH' },
  scenes: [{
    id: 'SC01', template: 'hook', visualRecipe: 'whiteboard-draw', durationSec: 8,
    narration: 'Đây là cảnh demo cho hệ thống whiteboard animation.', sourceIds: [], cameraPreset: 'slow-zoom-in',
    layers: [
      { id: 'demo-title', kind: 'text', x: 150, y: 175, width: 1150, height: 180, startSec: 0.2, durationSec: 2, zIndex: 2, text: 'Một câu chuyện\nđược vẽ ra', styleToken: 'handwritten', textColor: 'ink', action: 'handwrite' },
      { id: 'demo-arrow', kind: 'path', x: 180, y: 510, width: 700, height: 150, startSec: 2.4, durationSec: 2, zIndex: 3, points: [{ x: 20, y: 110 }, { x: 180, y: 30 }, { x: 360, y: 100 }, { x: 660, y: 35 }], strokeColor: 'red', strokeWidth: 12, arrowHead: true, action: 'draw-on' },
      { id: 'demo-label', kind: 'text', x: 970, y: 520, width: 620, height: 110, startSec: 4.8, durationSec: 1.4, zIndex: 4, text: 'Từng lớp xuất hiện', styleToken: 'handwritten', textColor: 'blue', action: 'handwrite' }
    ]
  }]
};

const calculateMetadata: CalculateMetadataFunction<ExplainerVideoProps> = ({ props }) => {
  const totalFrames = Math.max(1, props.scenes.reduce((sum, scene, index) => sum + getSceneSequenceDurationFrames(scene, props.project.fps, index, props.scenes.length), 0));
  return { durationInFrames: totalFrames, fps: props.project.fps, width: props.project.width, height: props.project.height };
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="ExplainerVideo"
      component={ExplainerVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={240}
      defaultProps={defaultProps}
      calculateMetadata={calculateMetadata}
    />
  </>
);
