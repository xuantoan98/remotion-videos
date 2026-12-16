# Whiteboard Remotion Engine

`engine/src/` is the canonical, reusable Remotion source. It renders a scene as independently timed visual layers rather than as a single slide-like content block.

## What it supports

- `image` layers for transparent cutouts and local SVG/PNG/WebP assets;
- `text` layers using fixed style/palette tokens;
- `path` layers with progressive SVG stroke reveal and a moving pencil-hand;
- `shape` layers for hand-drawn circles, ellipses, rectangles and lines;
- `handwrite`, `draw-on`, `pop-in`, `slide-in`, `scale-in`, `fade-in`, `wipe-reveal`, `float`, `pulse` and `counter` actions;
- subtle scene-level camera presets.

## Engine contract

- Composition ID: `ExplainerVideo`
- Job data: `jobs/<slug>/storyboard/video.json`
- Audio sync: one measured WAV segment per scene (`audioPath` + `audioDurationSec`); the legacy full-track path remains supported
- Assets: `public/jobs/<slug>/assets/...`
- Composition dimensions: 1920×1080, 30 fps
- Renderer components must not live in topic job folders.

## Runtime sync

`engine/src/` is the source of truth. After installing or updating the kit, run:

```bash
node scripts/sync-engine.mjs
node scripts/sync-engine.mjs --apply
```

The first command previews the files that will be copied. The second applies the sync into the Remotion project's `src/` directory and saves replaced files under `.engine-backup/` first.

This is a starter implementation. Confirm the installed Remotion version and render the sample storyboard before producing a full-length video.

## Audio timing

When a scene has `audioPath` and `audioDurationSec`, Remotion uses the measured WAV duration as the scene's timeline, inserts a short gap before the next scene, and scales that scene's layer timings proportionally from its planned `durationSec`. The same frame helper is used for composition metadata and rendering to avoid cumulative frame drift.
