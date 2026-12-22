import { Easing, interpolate } from 'remotion';
import { PRIMARY_FONT_STACK } from '../../../src/fonts';

export const FONT = PRIMARY_FONT_STACK;
export const W = 1920;
export const H = 1080;
/** Mỗi màu có đúng một vai trò trong cả video. */
export const C = {
  pitch: '#14382F',
  pitchLight: '#1A443A',
  night: '#07131A',
  chalk: '#F3EFE2',
  chalkDim: '#A9BDBE',
  spin: '#FFC83D', // đường bay có xoáy, quả bóng thật
  force: '#FF6B4A', // lực
  air: '#7FD6FF', // không khí, gió
  france: '#5B82F0',
  ink: '#0B1A20',
};
const ease = Easing.bezier(0.45, 0, 0.2, 1);
/** Tiến độ 0..1 giữa hai khung hình. */
export const prog = (f: number, a: number, b: number, e: (n: number) => number = ease) =>
  interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
export const linear = (n: number) => n;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
