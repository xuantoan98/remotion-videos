import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import board from '../storyboard/video.json';
import timing from './voice-timing.json';
import { prog } from './theme';

export const FPS = 30;
type Seg = { id: string; shot: string; narration: string; gapSec: number };
const voice = timing as Record<string, number>;
const segs = board.scenes as Seg[];

export type Shot = { id: string; chapter: string; from: number; dur: number; cues: { from: number; to: number; seg: Seg }[] };

/** Thời lượng cảnh lấy từ WAV đo được, nên hình không thể trôi khỏi lời đọc. */
export const SHOTS: Shot[] = (() => {
  let cursor = 0;
  return board.shots.map((s) => {
    let f = Math.round(s.leadSec * FPS);
    const cues = segs.filter((x) => x.shot === s.id).map((seg) => {
      const len = Math.ceil((voice[seg.id] ?? seg.narration.split(/\s+/).length / 4.1) * FPS);
      const cue = { from: f, to: f + len, seg };
      f += len + Math.round(seg.gapSec * FPS);
      return cue;
    });
    const shot = { id: s.id, chapter: s.chapter, from: cursor, dur: f, cues };
    cursor += f;
    return shot;
  });
})();
export const TOTAL = SHOTS.reduce((a, s) => a + s.dur, 0);

const Ctx = createContext<Shot>(SHOTS[0]);
/** cue(i, k): khung hình (tính trong cảnh) tại phần k của câu thứ i. */
export const useShot = () => {
  const shot = useContext(Ctx);
  const f = useCurrentFrame();
  const cue = (i: number, k = 0) => shot.cues[i].from + (shot.cues[i].to - shot.cues[i].from) * k;
  return { f, dur: shot.dur, start: shot.from, cue, since: (i: number, k = 0) => f - cue(i, k), on: (i: number, k = 0, len = 14) => prog(f, cue(i, k), cue(i, k) + len) };
};

export const ShotSequence: React.FC<{ shot: Shot; children: React.ReactNode }> = ({ shot, children }) => (
  <Sequence from={shot.from} durationInFrames={shot.dur} name={shot.id}>
    <Ctx.Provider value={shot}>
      <AbsoluteFill>{children}</AbsoluteFill>
      {shot.cues.map((c) =>
        voice[c.seg.id] ? (
          <Sequence key={c.seg.id} from={c.from} name={c.seg.id}>
            <Audio src={staticFile(`jobs/cu-sut-phat-roberto-carlos-1997/audio/voice/${c.seg.id}.wav`)} />
          </Sequence>
        ) : null,
      )}
    </Ctx.Provider>
  </Sequence>
);

export const Sfx: React.FC<{ at: number; name: string; volume?: number }> = ({ at, name, volume = 0.5 }) => (
  <Sequence from={Math.round(at)} durationInFrames={120}>
    <Audio src={staticFile(`jobs/cu-sut-phat-roberto-carlos-1997/audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
