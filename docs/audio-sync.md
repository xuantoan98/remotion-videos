# Audio / visual synchronization

## Why this exists

A single full-length `voiceover.wav` starts at frame zero while every scene uses a duration estimated by Claude. If those estimates do not match the spoken time of each section, the difference accumulates and later scenes drift away from the narration.

## New default for voiced videos

After updating this kit, run `node scripts/sync-engine.mjs --apply` once so the Remotion project's `src/` receives the updated timing engine.

Use one narration segment per scene. `scenes[].narration` is the exact text sent to VieNeu for that scene.

```bash
# 1. Start the existing VieNeu local service yourself.
# 2. Generate / resume the per-scene voice segments:
node scripts/generate-voiceover.mjs <slug>

# 3. Check the timeline and render:
node scripts/render-video.mjs <slug> --prepare-only
node scripts/render-video.mjs <slug>
```

Output:

```text
jobs/<slug>/audio/
├── scenes/
│   ├── SC01.wav
│   ├── SC02.wav
│   └── ...
└── scene-audio-manifest.json
```

The generator measures the actual WAV duration and writes `audioPath` and `audioDurationSec` to each scene in `storyboard/video.json`. It exports the exact segmented narration to `script/voiceover-segmented.txt` and leaves the original `script/voiceover.txt` untouched.

## How Remotion stays in sync

- Each scene sequence uses its measured `audioDurationSec`, not the planned `durationSec`.
- The scene's audio segment starts at the beginning of that scene's sequence.
- The next scene begins only after that segment ends, plus a 0.1-second natural pause.
- Layer `startSec` and `durationSec` values are scaled by `audioDurationSec / durationSec`, preserving the planned order and relative pacing while matching the actual spoken length.
- Composition metadata uses the same frame calculation as the rendered sequences.

Keep each scene as one short semantic beat, preferably one or two sentences / about 5–15 seconds. If a scene contains several unrelated ideas, split it into multiple scenes so each visual beat has its own narration segment.

## Resuming and regenerating

The generator stores a text hash and TTS settings hash for every segment. Rerunning the command reuses valid segments and generates only missing or changed ones. Use `--force` to regenerate all segments.

If narration or TTS settings change, rerun the generator before rendering. The render script checks that the audio manifest matches the current narration and refuses to render stale segments.

## Legacy compatibility

A previous job with one `audio/voiceover.wav` or `.mp3` still renders. The renderer prints a warning because the full track does not contain reliable scene boundary timestamps. Regenerate it as per-scene audio for accurate synchronization.

## Scope

The Python VieNeu app, model, voice presets and local HTTP API are not modified. Only the Node.js orchestration and Remotion timeline are changed.
