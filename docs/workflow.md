# Simple Workflow — Topic + Style → MP4

The user gives one topic and an optional visual style. Claude completes the whole workflow in one run.

```text
TOPIC + STYLE
    ↓
CREATE JOB
    ↓
RESEARCH + VOICEOVER SCRIPT
    ↓
LAYERED STORYBOARD
    ↓
CREATE / SOURCE REAL ASSETS
    ↓
CHECK FILES + STORYBOARD
    ↓
RENDER MP4 (silent if no audio file)
```

## User input

Example in Claude Code:

```text
/explainer-video Thuế Mỹ ảnh hưởng đến Việt Nam như thế nào? | Premium Editorial Cutout + Hand-drawn
```

The style is optional. If omitted, use the channel default. The user should not have to send separate prompts for plan, produce, review, validate and render.

## Default production rules

- Use the default duration, language, frame size and audience in `config/channel-profile.json`.
- Keep a short research source ledger and narration script.
- Use one hero visual and 0–2 supporting visuals per scene unless more are genuinely needed.
- Create/save actual image files before referencing them in the storyboard.
- If no image-generation tool is available, use registered SVG/path/shape components where suitable; never create broken placeholder paths.
- The asset manifest records provenance. Pending metadata warns but does not block a preview. Missing files, unsafe paths and explicitly prohibited/rejected assets block rendering.
- TTS generation is explicit. For synchronized narration, start VieNeu and run `node scripts/generate-voiceover.mjs <slug>`; this creates a WAV per scene. Without per-scene audio, render a silent preview or use a legacy full track with a drift warning.

## Commands (normally Claude runs these)

```bash
node scripts/create-job.mjs "<topic>" --style "<style>"
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

Optional strict audit: `node scripts/validate-assets.mjs <slug> --strict`.
Optional audio requirement: `node scripts/render-video.mjs <slug> --require-audio`.


## Voice and visual synchronization

For a final video with voice, use the scene narration as the exact TTS input. Start the existing VieNeu local service, run `node scripts/generate-voiceover.mjs <slug>`, then run `node scripts/render-video.mjs <slug>`. The generator creates one WAV per scene and records measured durations. Remotion derives scene boundaries from those durations and scales each scene's visual cue timing to the measured duration. Do not generate one full-length WAV for new jobs; that legacy mode cannot know exact scene boundaries.
