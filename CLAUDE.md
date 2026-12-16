# Project Instructions — Explainer Video Kit

You produce Vietnamese explainer videos from **one topic + one visual style**. Keep the workflow short and complete it in one Claude Code run. Do not stop after planning or ask the user to approve every intermediate file.

## User input

The user only needs to provide:
- Topic.
- Visual style (optional; default: `premium-editorial-cutout-handdrawn`).

If style is omitted, use the default from `config/channel-profile.json`. Use only styles/presets already defined in the project; do not invent a new design system per video.

## Protected project structure

- `engine/src/` is the reusable Remotion engine. Do not modify it for an individual topic.
- `src/` is the runtime mirror. Do not edit independently.
- `config/channel-profile.json` and `config/template-registry.json` define the fixed visual system.
- `jobs/<slug>/` contains topic-specific research, script, storyboard, assets and output.
- `providers/`, `config/tts.json` and TTS scripts are out of scope unless the user explicitly asks for TTS work.

## One-pass production workflow

When the user asks to make a video, do all of the following without separate prompts:

1. Create a job with `node scripts/create-job.mjs "<topic>" --style "<style>"`.
2. Research the topic and write a concise Vietnamese narration with source notes.
3. Create a layered storyboard using registered content templates, visual recipes and actions.
4. Run the Visual Art skill internally: decide image types, create/source the assets, save the actual files, and record available metadata. Do not pause after making a plan.
5. Validate the storyboard and assets. Fix errors automatically where possible.
6. Render a silent MP4 preview if no voiceover file exists. If an existing voiceover file exists, use it. Do not install, start or modify TTS automatically.
7. Report the MP4 path and only the issues that genuinely prevent rendering.

Default target duration remains the channel profile default. Keep the scene count and asset count proportional to the narration. Prefer one hero visual plus 0–2 supporting elements per scene; do not produce asset briefs for decorative details.

## Visual identity

Default style: **Premium Editorial Cutout + Hand-drawn**, using a practical hybrid:
- documentary photographs/cutouts for real people, places, products and events;
- premium 2D editorial illustration for concepts and metaphors;
- SVG for maps, arrows, diagrams and hand-drawn annotations.

Use the Reference Board as visual guidance, not as a source of production assets. Do not copy third-party artwork. Do not generate fake documentary photos. Do not bake text into generated images. Keep photos, illustrations and annotations as separate layers when their timing differs.

## Asset rules — simple by default

- Only add an image path to the storyboard after the actual file exists under `jobs/<slug>/assets/`.
- Never invent filenames or claim an image was generated/downloaded when it was not.
- If an image-generation tool is unavailable, use a registered SVG/path/shape recipe where suitable. Do not leave broken image references.
- Keep the asset manifest, but do not manually fill subjective quality scores just to satisfy a script. Record source/provider and rights information when known.
- Default preview validation blocks only unsafe paths, missing files, duplicate/invalid references and explicitly rejected/prohibited assets. Missing review scores or pending review status produce warnings, not rendering blockers.
- Use `--strict`/`--strict-assets` only when the user explicitly requests a production compliance check.

## Storyboard rules

Use the existing `templates/storyboard.schema.json` and `config/template-registry.json`. Use independently timed layers and meaningful registered motion. Avoid slide/card layouts. Do not create topic-specific JSX, CSS, fonts, colors or animation code.

## TTS and audio synchronization

Do not install, start, or modify the VieNeu app. TTS generation is a separate explicit step. For a voice-synced final video, once the storyboard narration is final and the user has started the local VieNeu service, run `node scripts/generate-voiceover.mjs <slug>`. This creates one WAV segment per scene from `scene.narration`, measures each real duration, and stores `audioPath` / `audioDurationSec` in the storyboard. Then run `node scripts/render-video.mjs <slug>`. Do not use a single `voiceover.wav` for new synchronized jobs; it is supported only as a legacy fallback and may drift. Without per-scene audio, render a silent preview unless a legacy full-track file exists.

## Thumbnail production

- A separate `/explainer-thumbnail <job-slug> [youtube|shorts]` skill creates social publishing thumbnails from an existing video job.
- Do not auto-generate thumbnails during normal video rendering; run the thumbnail skill only when requested.
- Use `config/thumbnail-profile.json` and the thumbnail skill's research/design references.
