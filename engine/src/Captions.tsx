import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PRIMARY_FONT_STACK } from './fonts';

/**
 * Max words shown at once (up to two balanced lines). Longer phrases are split into equal
 * pieces; splitting shorter phrases would cut Vietnamese compound words apart.
 */
const MAX_WORDS_PER_CHUNK = 8;

type Chunk = { text: string; weight: number };

/** Split narration into readable subtitle chunks at punctuation, then by length. */
export function splitNarrationIntoChunks(narration: string): Chunk[] {
  const phrases = narration
    .replace(/\s+/g, ' ')
    .split(/(?<=[,.!?;:…])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  for (const phrase of phrases) {
    const words = phrase.split(' ');
    const pieces = Math.ceil(words.length / MAX_WORDS_PER_CHUNK);
    const size = Math.ceil(words.length / pieces);
    for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(' '));
  }
  // Vietnamese is monosyllabic: word count ≈ syllable count ≈ speaking time. Punctuation adds a pause.
  return chunks.map((text) => ({ text, weight: text.split(' ').length + (/[,.!?;:…]$/.test(text) ? 0.6 : 0) }));
}

/**
 * Subtitles for one scene, timed proportionally across the scene's spoken duration.
 * Timing is an estimate from word counts (TTS gives no word timestamps).
 */
export const SceneCaptions: React.FC<{ narration: string; durationSec: number }> = ({ narration, durationSec }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const chunks = splitNarrationIntoChunks(narration);
  if (!chunks.length) return null;
  const total = chunks.reduce((sum, c) => sum + c.weight, 0);
  const t = frame / fps;
  let start = 0;
  let index = chunks.length - 1;
  let chunkStart = 0;
  for (let i = 0; i < chunks.length; i++) {
    const end = start + (chunks[i].weight / total) * durationSec;
    if (t < end) { index = i; chunkStart = start; break; }
    start = end;
    chunkStart = start;
  }
  const isVertical = height > width;
  const pop = spring({ frame: frame - Math.round(chunkStart * fps), fps, config: { damping: 18, stiffness: 220, mass: 0.6 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        // Vertical: above the Reels UI band at the bottom; horizontal: lower third.
        top: isVertical ? Math.round(height * 0.715) : undefined,
        bottom: isVertical ? undefined : 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          maxWidth: isVertical ? width - 140 : width * 0.7,
          padding: isVertical ? '14px 30px 18px' : '10px 26px 14px',
          background: '#FFFFFF',
          border: '4px solid #171717',
          borderRadius: 22,
          boxShadow: '7px 8px 0 #F4C542',
          fontFamily: PRIMARY_FONT_STACK,
          fontWeight: 800,
          fontSize: isVertical ? 52 : 40,
          lineHeight: 1.22,
          color: '#171717',
          textAlign: 'center',
          textWrap: 'balance',
          transform: `scale(${0.92 + pop * 0.08})`,
        }}
      >
        {chunks[index].text}
      </div>
    </div>
  );
};
