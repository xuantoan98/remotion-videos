import type { VideoScene } from './types';

/** A short natural pause between independently synthesized narration segments. */
export const DEFAULT_SCENE_GAP_SEC = 0.1;

export function getEffectiveSceneDurationSec(scene: VideoScene): number {
  return Number.isFinite(scene.audioDurationSec) && Number(scene.audioDurationSec) > 0
    ? Number(scene.audioDurationSec)
    : scene.durationSec;
}

export function getSceneSequenceDurationFrames(
  scene: VideoScene,
  fps: number,
  index: number,
  sceneCount: number,
): number {
  const contentFrames = Math.max(1, Math.ceil(getEffectiveSceneDurationSec(scene) * fps));
  const gapFrames = index < sceneCount - 1 ? Math.max(0, Math.round(DEFAULT_SCENE_GAP_SEC * fps)) : 0;
  return contentFrames + gapFrames;
}

/** Scale authored visual cue times to the measured TTS duration for that scene. */
export function getSceneTimingScale(scene: VideoScene): number {
  if (!Number.isFinite(scene.audioDurationSec) || !scene.audioDurationSec || scene.durationSec <= 0) return 1;
  return scene.audioDurationSec / scene.durationSec;
}
