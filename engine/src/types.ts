export type PaletteToken = 'ink' | 'secondary' | 'red' | 'navy' | 'yellow' | 'blue' | 'white' | 'paper';

/** Editorial intent: this does not impose a slide layout. */
export type TemplateId =
  | 'hook'
  | 'chapter'
  | 'photo-callout'
  | 'timeline'
  | 'stat'
  | 'comparison'
  | 'cause-effect'
  | 'quote'
  | 'recap'
  | 'outro';

/** Reusable whiteboard/cutout visual language. */
export type VisualRecipe =
  | 'whiteboard-draw'
  | 'handwrite'
  | 'cutout-reveal'
  | 'collage-build'
  | 'timeline-draw'
  | 'map-draw'
  | 'process-build'
  | 'comparison-build'
  | 'animated-stat'
  | 'character-action';

export type CameraPreset = 'static' | 'slow-zoom-in' | 'slow-pan-left' | 'slow-pan-right';
export type LayerAction =
  | 'hold'
  | 'draw-on'
  | 'handwrite'
  | 'pop-in'
  | 'slide-in'
  | 'scale-in'
  | 'fade-in'
  | 'wipe-reveal'
  | 'float'
  | 'pulse'
  | 'counter';
export type EntryDirection = 'left' | 'right' | 'top' | 'bottom';
export type TextStyleToken = 'display' | 'headline' | 'subhead' | 'body' | 'label' | 'handwritten' | 'number';

export type Point = { x: number; y: number };

export type VisualLayerBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  startSec: number;
  durationSec: number;
  zIndex?: number;
  rotation?: number;
  opacity?: number;
  entryFrom?: EntryDirection;
};

export type ImageLayer = VisualLayerBase & {
  kind: 'image';
  src: string;
  alt: string;
  fit?: 'contain' | 'cover';
  action: Extract<LayerAction, 'hold' | 'pop-in' | 'slide-in' | 'scale-in' | 'fade-in' | 'wipe-reveal' | 'float' | 'pulse'>;
};

export type TextLayer = VisualLayerBase & {
  kind: 'text';
  text: string;
  styleToken: TextStyleToken;
  textColor?: PaletteToken;
  align?: 'left' | 'center' | 'right';
  action: Extract<LayerAction, 'hold' | 'handwrite' | 'pop-in' | 'slide-in' | 'scale-in' | 'fade-in' | 'wipe-reveal' | 'float' | 'pulse' | 'counter'>;
};

export type PathLayer = VisualLayerBase & {
  kind: 'path';
  points: Point[];
  strokeColor?: PaletteToken;
  strokeWidth?: number;
  arrowHead?: boolean;
  showHand?: boolean;
  action: 'hold' | 'draw-on' | 'fade-in';
};

export type ShapeLayer = VisualLayerBase & {
  kind: 'shape';
  shape: 'circle' | 'ellipse' | 'rectangle' | 'line';
  fillColor?: PaletteToken;
  strokeColor?: PaletteToken;
  strokeWidth?: number;
  showHand?: boolean;
  action: 'hold' | 'draw-on' | 'pop-in' | 'scale-in' | 'fade-in' | 'pulse';
};

export type VisualLayer = ImageLayer | TextLayer | PathLayer | ShapeLayer;

export type VideoScene = {
  id: string;
  template: TemplateId;
  visualRecipe: VisualRecipe;
  /** Planned duration used before voiceover is generated. */
  durationSec: number;
  /** Audio segment generated from this scene's narration. Path is relative to public/. */
  audioPath?: string;
  /** Measured WAV duration; when present this drives the actual scene timeline. */
  audioDurationSec?: number;
  narration: string;
  sourceIds: string[];
  /** Story beat for short-form formats (facebook-reels): hook → story → explanation → takeaway. */
  beat?: StoryBeat;
  chapter?: string;
  cameraPreset?: CameraPreset;
  layers: VisualLayer[];
};

export type StoryBeat = 'hook' | 'story' | 'explanation' | 'takeaway';

/** Registered output formats; see config/channel-profile.json → formats. */
export type VideoFormat = 'youtube-long' | 'facebook-reels';

/** Background music bed (a registered CC0 track from public/music/library.json). */
export type MusicBed = {
  /** Path relative to public/, e.g. music/<file>.mp3 */
  src: string;
  /** Track id in public/music/library.json (provenance and licence). */
  trackId?: string;
  /** Level between narration (0–1). Default 0.18. */
  volume?: number;
  /** Level under narration (0–1). Default 0.06. */
  duckVolume?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  /** Skip into the track before it starts (e.g. a quiet intro). */
  startOffsetSec?: number;
};

export type VideoProject = {
  title: string;
  language: 'vi-VN';
  /** 1920x1080 for youtube-long, 1080x1920 for facebook-reels. */
  width: 1920 | 1080;
  height: 1080 | 1920;
  fps: 30;
  /** Defaults to youtube-long when omitted (older jobs). */
  format?: VideoFormat;
  /** Burn in subtitles generated from each scene's narration. */
  captions?: boolean;
  /** Optional background music bed, ducked under the narration. */
  music?: MusicBed;
  voiceoverPath?: string;
  brandLabel?: string;
  targetDurationSec?: number;
};

export type ExplainerVideoProps = { project: VideoProject; scenes: VideoScene[] };
