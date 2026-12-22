import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile } from 'remotion';
import { ensureChannelFonts } from '../../../src/fonts';
import { C } from './theme';
import { FPS, SHOTS, ShotSequence, TOTAL } from './timeline';
import { Aim, BallBoy, CameraMove, Clocks, Context, Degree, Distance, FormulaScene, Gap, Hook, Outro, Quote, Replay, Setup, Twenty, Wind } from './scenes-field';
import { Airflow, Chain, Contact, Force, Promise5, Real, Slingshot } from './scenes-studio';

ensureChannelFonts();

const VIEWS: Record<string, React.FC> = {
  hook: Hook, quote: Quote, promise: Promise5, context: Context, distance: Distance, setup: Setup, gap: Gap,
  contact: Contact, airflow: Airflow, formula: FormulaScene, real: Real, force: Force,
  slingshot: Slingshot, clocks: Clocks, twenty: Twenty, ballboy: BallBoy, camera: CameraMove,
  wind: Wind, aim: Aim, degree: Degree, chain: Chain, replay: Replay, outro: Outro,
};

const Video: React.FC<{ silent?: boolean }> = ({ silent }) => (
  <AbsoluteFill style={{ background: C.night }}>
    {!silent && <Audio src={staticFile('jobs/cu-sut-phat-roberto-carlos-1997/audio/music.wav')} />}
    {SHOTS.map((shot) => {
      const View = VIEWS[shot.id];
      return <ShotSequence key={shot.id} shot={shot}><View /></ShotSequence>;
    })}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="CuSutPhat" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
);
