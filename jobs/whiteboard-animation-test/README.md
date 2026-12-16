# Topic Job Template

This folder is copied for every new subject. It must contain content and production artifacts only. Never add React components, CSS, template renderers or one-off animation code here.

Required job layout:
- `01-brief.md`
- `research/source-ledger.csv`, `research/research-notes.md`
- `script/voiceover.md`, `script/voiceover.txt`
- `storyboard/video.json`, `storyboard/storyboard-review.md`
- `assets/asset-manifest.csv`, `assets/README.md`
- `audio/README.md` and generated/supplied voiceover file
- `render/preview.mp4`, `render/stills/`
- `delivery/final.mp4`, `delivery/quality-report.md`

Remotion runtime assets are mirrored to `public/jobs/<slug>/assets/` and referenced by relative path from `public/` in `storyboard/video.json`.
