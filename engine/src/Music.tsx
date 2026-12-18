import React from 'react';
import { Audio, interpolate, staticFile, useVideoConfig } from 'remotion';
import type { MusicBed } from './types';

/** Defaults keep the bed well under the narration (roughly -15 dB / -24 dB). */
export const MUSIC_DEFAULTS = { volume: 0.18, duckVolume: 0.06, fadeInSec: 1, fadeOutSec: 1.5, duckRampSec: 0.25 };

export type VoiceWindow = { from: number; to: number };

/**
 * Background music bed for the whole video. It loops, fades in/out, and ducks under
 * the narration windows (known exactly from per-scene audio), rising in the gaps.
 */
export const MusicBedTrack: React.FC<{ music: MusicBed; voice: VoiceWindow[] | 'all' | 'none' }> = ({ music, voice }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const base = music.volume ?? MUSIC_DEFAULTS.volume;
  const duck = music.duckVolume ?? MUSIC_DEFAULTS.duckVolume;
  const fadeIn = Math.max(1, Math.round((music.fadeInSec ?? MUSIC_DEFAULTS.fadeInSec) * fps));
  const fadeOut = Math.max(1, Math.round((music.fadeOutSec ?? MUSIC_DEFAULTS.fadeOutSec) * fps));
  const ramp = Math.max(1, Math.round(MUSIC_DEFAULTS.duckRampSec * fps));

  const duckAmount = (frame: number): number => {
    if (voice === 'none') return 0;
    if (voice === 'all') return 1;
    let amount = 0;
    for (const w of voice) {
      if (frame < w.from - ramp || frame > w.to + ramp) continue;
      const a = frame < w.from ? (frame - (w.from - ramp)) / ramp : frame > w.to ? 1 - (frame - w.to) / ramp : 1;
      amount = Math.max(amount, Math.max(0, Math.min(1, a)));
    }
    return amount;
  };

  return (
    <Audio
      src={staticFile(music.src)}
      loop
      startFrom={Math.round((music.startOffsetSec ?? 0) * fps)}
      volume={(frame) => {
        const level = base + (duck - base) * duckAmount(frame);
        const fade = Math.min(
          interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        );
        return level * fade;
      }}
    />
  );
};
