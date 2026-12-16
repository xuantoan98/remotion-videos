# Start Here

Open Claude Code in the project root and send one request:

```text
/explainer-video <CHỦ ĐỀ> | <PHONG CÁCH>
```

Example:

```text
/explainer-video Vì sao giá vàng tăng? | Premium Editorial Cutout + Hand-drawn
```

If style is omitted, Claude uses the channel default. Claude should create the job, research, write the narration, build the storyboard, create/source real assets, validate and render in one run. You should not need separate prompts for plan, produce, review or render.

TTS is not started automatically. For synchronized narration, start the VieNeu service and run `node scripts/generate-voiceover.mjs <slug>` after the storyboard is final; this creates one WAV per scene. Otherwise render a silent preview.


## Create a publishing thumbnail

After a video job is ready, run:

```text
/explainer-thumbnail <job-slug> youtube
```

Use `shorts` for a vertical 9:16 cover. The skill creates three distinct concepts and renders actual files only when an image provider is available.
