# Claude Explainer Video Kit v0.5.3

A simple, template-first system for creating Vietnamese explainer videos from **one topic + an optional visual style**. Default Art Direction: Premium Editorial Cutout + Hand-drawn, produced with a hybrid of documentary cutouts, 2D editorial illustration and SVG annotation.

## Use it

1. Open Claude Code in the project folder.
2. Send one request:

```text
/explainer-video Thuế Mỹ ảnh hưởng đến Việt Nam như thế nào? | Premium Editorial Cutout + Hand-drawn
```

3. Claude creates the job, researches, writes narration, creates the layered storyboard, produces available visual assets, validates and renders `jobs/<slug>/delivery/final.mp4`.

You do not need to run separate plan/produce/review prompts. Claude runs those stages internally.

## Simple commands

Claude normally runs these itself.

```bash
node scripts/create-job.mjs "<topic>" --style "<style>"
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

## Optional visual pilot

`docs/visual-art-pilot-test.md` is only for testing a new image style/provider. It is not required for every topic.

## Asset validation

The default preview gate checks only actual render blockers: safe local paths, referenced files exist and are non-empty, and assets are not explicitly rejected/prohibited. Incomplete manifest metadata or pending visual review is a warning, not a blocker. Use `--strict` only for a separate production audit.

```bash
node scripts/validate-assets.mjs <slug> --strict
```

## Upgrade the engine mirror

This version updates `engine/src/`. After merging the ZIP into your existing project, sync the canonical engine into the Remotion runtime once:

```bash
node scripts/sync-engine.mjs
node scripts/sync-engine.mjs --apply
```

The sync script backs up replaced `src/` files before copying.

## Voiceover and synchronization

The VieNeu Python app and model remain unchanged. For a final video with synchronized voiceover, start the existing local VieNeu service, then run:

```bash
node scripts/generate-voiceover.mjs <slug>
node scripts/render-video.mjs <slug> --prepare-only
node scripts/render-video.mjs <slug>
```

The generator creates one WAV per scene from `scenes[].narration`, measures each actual duration and records it in the storyboard. Remotion uses those measured durations for scene boundaries and scales the layer timing inside each scene. This prevents timing errors from accumulating toward the end of the video.

Keep each scene narration to one short semantic beat (preferably one or two sentences, about 5–15 seconds). The script can resume already-generated segments; use `--force` to regenerate all. Old single-track `voiceover.wav`/`.mp3` jobs remain supported with a warning, but may drift because scene boundaries are estimated. If no audio exists, render a silent preview.

## Fixed architecture

- `engine/src/`: protected reusable Remotion engine.
- `config/`: channel profile and registered templates/actions.
- `.claude/skills/explainer-video/`: one-pass production orchestrator.
- `.claude/skills/explainer-visual-art/`: internal image/asset workflow.
- `.claude/skills/explainer-thumbnail/`: optional thumbnail creation for publishing.
- `jobs/<slug>/`: content and actual media files for one video.
- `assets/reference-board/`: style references only; not production assets.

Do not modify the Core Engine for a topic-specific visual.

## Create a social publishing thumbnail

After a video job is complete, use:

```text
/explainer-thumbnail <job-slug> youtube
```

For a vertical Shorts cover, use `shorts`. The skill studies the finished job, produces three distinct thumbnail concepts and exports the available variants. Actual image files require an image-generation or design provider available to Claude Code; without one, the skill outputs the design briefs/prompts and reports the limitation honestly.

## Audio sync (v0.5.3)

Generate one WAV per scene with `node scripts/generate-voiceover.mjs <slug>`, then render with `node scripts/render-video.mjs <slug>`. The measured segment durations, not Claude's estimated scene durations, now determine the final timeline.
