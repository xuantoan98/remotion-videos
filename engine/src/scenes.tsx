import React from 'react';
import { Img, interpolate, staticFile, spring, useVideoConfig } from 'remotion';
import type {
  ImageLayer,
  PaletteToken,
  PathLayer,
  Point,
  ShapeLayer,
  TextLayer,
  VisualLayer,
} from './types';
import { HANDWRITING_FONT_STACK } from './fonts';

const PALETTE: Record<PaletteToken, string> = {
  ink: '#171717',
  secondary: '#334155',
  red: '#D62828',
  navy: '#172554',
  yellow: '#F4C542',
  blue: '#2563EB',
  white: '#FFFFFF',
  paper: '#FFFFFF',
};

const TEXT_STYLES: Record<TextLayer['styleToken'], React.CSSProperties> = {
  display: { fontSize: 142, lineHeight: 0.98, fontWeight: 900, letterSpacing: -5 },
  headline: { fontSize: 70, lineHeight: 1.08, fontWeight: 850, letterSpacing: -2.2 },
  subhead: { fontSize: 46, lineHeight: 1.18, fontWeight: 700, letterSpacing: -0.8 },
  body: { fontSize: 32, lineHeight: 1.28, fontWeight: 500 },
  label: { fontSize: 24, lineHeight: 1.18, fontWeight: 800, letterSpacing: 0.4 },
  // Sriracha has a single weight; 400 avoids synthetic bold.
  handwritten: { fontSize: 55, lineHeight: 1.12, fontWeight: 400, fontFamily: HANDWRITING_FONT_STACK },
  number: { fontSize: 158, lineHeight: 0.95, fontWeight: 900, letterSpacing: -5 },
};

/**
 * Vertical (9:16) videos are watched full-screen on phones: small tokens are enlarged so
 * annotations stay readable. Display/number are already large relative to a 1080px width.
 */
const VERTICAL_TEXT_SCALE: Record<TextLayer['styleToken'], number> = {
  display: 1, number: 1, headline: 1.2, subhead: 1.3, body: 1.4, label: 1.4, handwritten: 1.6,
};

function getTextStyle(token: TextLayer['styleToken'], isVertical: boolean): React.CSSProperties {
  const base = TEXT_STYLES[token];
  if (!isVertical) return base;
  const k = VERTICAL_TEXT_SCALE[token];
  return {
    ...base,
    fontSize: Number(base.fontSize) * k,
    letterSpacing: base.letterSpacing !== undefined ? Number(base.letterSpacing) * k : undefined,
  };
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const assetSrc = (src: string) => staticFile(src.replace(/^\//, ''));

function getProgress(frame: number, fps: number, startSec: number, durationSec: number) {
  const startFrame = Math.round(startSec * fps);
  const durationFrames = Math.max(1, Math.round(durationSec * fps));
  if (frame < startFrame) return { visible: false, localFrame: frame - startFrame, durationFrames, progress: 0 };
  const localFrame = frame - startFrame;
  return {
    visible: true,
    localFrame,
    durationFrames,
    progress: clamp01(interpolate(localFrame, [0, durationFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })),
  };
}

function getEntryStyle(layer: VisualLayer, localFrame: number, durationFrames: number, fps: number): React.CSSProperties {
  const progress = clamp01(interpolate(localFrame, [0, durationFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const direction = layer.entryFrom || 'left';
  const offset = 76 * (1 - progress);
  let translateX = 0;
  let translateY = 0;
  let scale = 1;
  let opacity = layer.opacity ?? 1;
  let clipPath: string | undefined;

  switch (layer.action) {
    case 'fade-in':
      opacity *= progress;
      break;
    case 'slide-in':
      translateX = direction === 'left' ? -offset : direction === 'right' ? offset : 0;
      translateY = direction === 'top' ? -offset : direction === 'bottom' ? offset : 0;
      opacity *= Math.min(1, progress * 1.8);
      break;
    case 'pop-in': {
      const value = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 150, mass: 0.75 } });
      scale = 0.72 + value * 0.28;
      opacity *= Math.min(1, progress * 2.4);
      break;
    }
    case 'scale-in':
      scale = 0.78 + progress * 0.22;
      opacity *= Math.min(1, progress * 2);
      break;
    case 'wipe-reveal':
      clipPath = `inset(0 ${100 - progress * 100}% 0 0)`;
      break;
    case 'float': {
      const seconds = localFrame / fps;
      translateY = Math.sin(seconds * Math.PI * 0.8) * 9;
      break;
    }
    case 'pulse': {
      const seconds = localFrame / fps;
      scale = 1 + (Math.sin(seconds * Math.PI * 1.3) + 1) * 0.018;
      break;
    }
    default:
      break;
  }

  const rotation = layer.rotation ? ` rotate(${layer.rotation}deg)` : '';
  return {
    opacity,
    transform: `translate(${translateX}px, ${translateY}px) scale(${scale})${rotation}`,
    transformOrigin: 'center center',
    clipPath,
    willChange: 'transform, opacity, clip-path',
  };
}

function polylineLength(points: Point[]) {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    length += Math.sqrt(dx * dx + dy * dy);
  }
  return length;
}

function pointAlongPolyline(points: Point[], progress: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];
  const total = polylineLength(points);
  if (total <= 0) return points[0];
  let remaining = total * clamp01(progress);
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segment = Math.sqrt(dx * dx + dy * dy);
    if (remaining <= segment || i === points.length - 1) {
      const ratio = segment <= 0 ? 1 : remaining / segment;
      return { x: from.x + dx * ratio, y: from.y + dy * ratio };
    }
    remaining -= segment;
  }
  return points[points.length - 1];
}

const HandPencil: React.FC<{ left: number; top: number; size?: number }> = ({ left, top, size = 94 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{ position: 'absolute', left, top, overflow: 'visible', pointerEvents: 'none', zIndex: 20 }}
  >
    <g stroke="#292524" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 77 C13 67 16 55 24 48 L38 35 C43 30 51 31 55 36 C58 40 56 45 53 49 L43 60 C53 54 62 48 69 43 C75 39 81 43 80 49 C79 53 73 58 68 62 C77 58 83 63 79 69 C74 77 60 87 46 90 C34 93 23 88 18 77Z" fill="#F1C7A5" />
      <path d="M33 50 C39 55 44 59 49 64" fill="none" />
      <path d="M46 57 L77 17 L88 25 L57 65Z" fill="#F4C542" />
      <path d="M77 17 L83 9 L94 17 L88 25Z" fill="#D6D3D1" />
      <path d="M46 57 L57 65 L51 69Z" fill="#292524" />
    </g>
  </svg>
);

const LayerBox: React.FC<{
  layer: VisualLayer;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ layer, style, children }) => (
  <div
    style={{
      position: 'absolute',
      left: layer.x,
      top: layer.y,
      width: layer.width,
      height: layer.height,
      zIndex: layer.zIndex ?? 1,
      ...style,
    }}
  >
    {children}
  </div>
);

const ImageVisual: React.FC<{ layer: ImageLayer; frame: number; fps: number }> = ({ layer, frame, fps }) => {
  const timing = getProgress(frame, fps, layer.startSec, layer.durationSec);
  if (!timing.visible) return null;
  const motion = getEntryStyle(layer, timing.localFrame, timing.durationFrames, fps);
  return (
    <LayerBox layer={layer} style={motion}>
      <Img
        src={assetSrc(layer.src)}
        alt={layer.alt}
        style={{ width: '100%', height: '100%', objectFit: layer.fit || 'contain', overflow: 'visible' }}
      />
    </LayerBox>
  );
};

function formatCounterValue(value: string, progress: number) {
  const match = value.match(/^([^\d-]*)(-?\d[\d,.]*)(.*)$/);
  if (!match) return progress >= 1 ? value : '';
  const number = Number(match[2].replace(/,/g, ''));
  if (!Number.isFinite(number)) return value;
  const animated = number * progress;
  const decimals = (match[2].split('.')[1] || '').length;
  const displayed = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated).toLocaleString('en-US');
  return `${match[1]}${displayed}${match[3]}`;
}

const TextVisual: React.FC<{ layer: TextLayer; frame: number; fps: number }> = ({ layer, frame, fps }) => {
  const { width: canvasWidth, height: canvasHeight } = useVideoConfig();
  const timing = getProgress(frame, fps, layer.startSec, layer.durationSec);
  if (!timing.visible) return null;
  const motion = getEntryStyle(layer, timing.localFrame, timing.durationFrames, fps);
  const isHandwrite = layer.action === 'handwrite';
  const text = layer.action === 'counter' ? formatCounterValue(layer.text, timing.progress) : layer.text;
  const textStyle = getTextStyle(layer.styleToken, canvasHeight > canvasWidth);
  const handLeft = Math.max(-20, Math.min(layer.width - 22, timing.progress * layer.width - 12));

  return (
    <LayerBox
      layer={layer}
      style={{
        ...motion,
        display: 'flex',
        alignItems: 'center',
        justifyContent: layer.align === 'center' ? 'center' : layer.align === 'right' ? 'flex-end' : 'flex-start',
        textAlign: layer.align || 'left',
        color: PALETTE[layer.textColor || 'ink'],
        overflow: isHandwrite ? 'visible' : 'hidden',
      }}
    >
      <div
        style={{
          ...textStyle,
          width: '100%',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          textAlign: layer.align || 'left',
          color: 'inherit',
          clipPath: isHandwrite ? `inset(0 ${100 - timing.progress * 100}% 0 0)` : undefined,
        }}
      >
        {text}
      </div>
      {isHandwrite && timing.progress < 0.995 ? <HandPencil left={handLeft} top={Math.max(-28, layer.height * 0.48)} size={86} /> : null}
    </LayerBox>
  );
};

const PathVisual: React.FC<{ layer: PathLayer; frame: number; fps: number }> = ({ layer, frame, fps }) => {
  const timing = getProgress(frame, fps, layer.startSec, layer.durationSec);
  if (!timing.visible) return null;
  const totalLength = polylineLength(layer.points);
  const draw = layer.action === 'draw-on';
  const progress = draw ? timing.progress : 1;
  const point = pointAlongPolyline(layer.points, progress);
  const stroke = PALETTE[layer.strokeColor || 'ink'];
  const markerId = `arrow-${layer.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  const opacity = layer.action === 'fade-in' ? timing.progress : 1;

  return (
    <LayerBox layer={layer} style={{ opacity: (layer.opacity ?? 1) * opacity, transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined, overflow: 'visible' }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${layer.width} ${layer.height}`} style={{ overflow: 'visible' }}>
        <defs>
          {layer.arrowHead ? (
            <marker id={markerId} markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L10,5 L0,10" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          ) : null}
        </defs>
        <polyline
          points={layer.points.map((pointItem) => `${pointItem.x},${pointItem.y}`).join(' ')}
          fill="none"
          stroke={stroke}
          strokeWidth={layer.strokeWidth || 8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={draw ? totalLength : undefined}
          strokeDashoffset={draw ? totalLength * (1 - progress) : undefined}
          markerEnd={layer.arrowHead && (!draw || progress >= 0.99) ? `url(#${markerId})` : undefined}
        />
      </svg>
      {draw && layer.showHand !== false && timing.progress < 0.995 ? (
        <HandPencil left={point.x - 10} top={point.y - 76} size={88} />
      ) : null}
    </LayerBox>
  );
};

function shapePoints(layer: ShapeLayer): Point[] {
  const w = layer.width;
  const h = layer.height;
  if (layer.shape === 'line') return [{ x: 0, y: h / 2 }, { x: w, y: h / 2 }];
  if (layer.shape === 'rectangle') return [
    { x: 12, y: 12 }, { x: w - 12, y: 12 }, { x: w - 12, y: h - 12 }, { x: 12, y: h - 12 }, { x: 12, y: 12 },
  ];
  const points: Point[] = [];
  const rx = layer.shape === 'circle' ? Math.min(w, h) / 2 - 6 : w / 2 - 6;
  const ry = layer.shape === 'circle' ? Math.min(w, h) / 2 - 6 : h / 2 - 6;
  for (let i = 0; i <= 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    points.push({ x: w / 2 + Math.cos(angle) * rx, y: h / 2 + Math.sin(angle) * ry });
  }
  return points;
}

const ShapeVisual: React.FC<{ layer: ShapeLayer; frame: number; fps: number }> = ({ layer, frame, fps }) => {
  const timing = getProgress(frame, fps, layer.startSec, layer.durationSec);
  if (!timing.visible) return null;
  const points = shapePoints(layer);
  const length = polylineLength(points);
  const draw = layer.action === 'draw-on';
  const progress = draw ? timing.progress : 1;
  const stroke = PALETTE[layer.strokeColor || 'red'];
  const fill = layer.fillColor ? PALETTE[layer.fillColor] : 'none';
  const motion = getEntryStyle(layer, timing.localFrame, timing.durationFrames, fps);

  return (
    <LayerBox layer={layer} style={{ ...motion, overflow: 'visible' }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${layer.width} ${layer.height}`} style={{ overflow: 'visible' }}>
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(' ')}
          fill={fill}
          fillOpacity={draw ? timing.progress : 1}
          stroke={stroke}
          strokeWidth={layer.strokeWidth || 8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={draw ? length : undefined}
          strokeDashoffset={draw ? length * (1 - progress) : undefined}
        />
      </svg>
      {draw && layer.showHand !== false && timing.progress < 0.995 ? (() => {
        const point = pointAlongPolyline(points, progress);
        return <HandPencil left={point.x - 10} top={point.y - 76} size={88} />;
      })() : null}
    </LayerBox>
  );
};

export const LayerRenderer: React.FC<{ layer: VisualLayer; frame: number; fps: number }> = ({ layer, frame, fps }) => {
  switch (layer.kind) {
    case 'image': return <ImageVisual layer={layer} frame={frame} fps={fps} />;
    case 'text': return <TextVisual layer={layer} frame={frame} fps={fps} />;
    case 'path': return <PathVisual layer={layer} frame={frame} fps={fps} />;
    case 'shape': return <ShapeVisual layer={layer} frame={frame} fps={fps} />;
    default: return null;
  }
};
