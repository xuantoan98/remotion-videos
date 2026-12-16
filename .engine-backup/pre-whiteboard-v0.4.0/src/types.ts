export type MotionPreset = 'subtle' | 'emphasis' | 'reveal';

export type HookContent = { eyebrow?: string; headline: string; subhead?: string; heroImage?: string; heroLabel?: string };
export type ChapterContent = { chapterNumber: string; title: string; subtitle?: string; accentWord?: string };
export type PhotoCalloutContent = { title: string; image: string; caption?: string; imageCredit?: string; callouts: string[] };
export type TimelineContent = { title: string; caption?: string; events: { date: string; label: string; detail?: string }[] };
export type StatContent = { value: string; label: string; context: string; period?: string; sourceNote?: string };
export type ComparisonSide = { title: string; points: string[] };
export type ComparisonContent = { title: string; left: ComparisonSide; right: ComparisonSide; takeaway?: string };
export type CauseEffectContent = { title: string; steps: string[]; takeaway?: string };
export type QuoteContent = { quote: string; attribution: string; date?: string; context?: string };
export type RecapContent = { title: string; points: string[]; closingLine?: string };
export type OutroContent = { headline: string; subhead?: string; cta?: string };

export type SceneContent = HookContent | ChapterContent | PhotoCalloutContent | TimelineContent | StatContent | ComparisonContent | CauseEffectContent | QuoteContent | RecapContent | OutroContent;
export type TemplateId = 'hook' | 'chapter' | 'photo-callout' | 'timeline' | 'stat' | 'comparison' | 'cause-effect' | 'quote' | 'recap' | 'outro';
export type VideoScene = {
  id: string;
  template: TemplateId;
  durationSec: number;
  narration: string;
  sourceIds: string[];
  chapter?: string;
  motionPreset?: MotionPreset;
  content: SceneContent;
};
export type VideoProject = {
  title: string;
  language: 'vi-VN';
  width: 1920;
  height: 1080;
  fps: 30;
  voiceoverPath?: string;
  brandLabel?: string;
  targetDurationSec?: number;
};
export type ExplainerVideoProps = { project: VideoProject; scenes: VideoScene[] };
