import React from 'react';
import { Composition, type CalculateMetadataFunction } from 'remotion';
import { ExplainerVideo } from './ExplainerVideo';
import type { ExplainerVideoProps } from './types';

const defaultProps: ExplainerVideoProps = {
  project: { title: 'Video giải thích mẫu', language: 'vi-VN', width: 1920, height: 1080, fps: 30, brandLabel: 'GIẢI THÍCH' },
  scenes: [{
    id: 'SC01', template: 'hook', durationSec: 6, narration: 'Đây là cảnh mẫu để xem bố cục của hệ thống.', sourceIds: [], motionPreset: 'emphasis',
    content: { eyebrow: 'CÂU HỎI HÔM NAY', headline: 'Một chủ đề. Một câu chuyện rõ ràng.', subhead: 'Mọi video dùng chung một hệ thống hình ảnh.' }
  }]
};

const calculateMetadata: CalculateMetadataFunction<ExplainerVideoProps> = ({ props }) => {
  const totalFrames = Math.max(1, props.scenes.reduce((sum, scene) => sum + Math.ceil(scene.durationSec * props.project.fps), 0));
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
      durationInFrames={180}
      defaultProps={defaultProps}
      calculateMetadata={calculateMetadata}
    />
  </>
);
