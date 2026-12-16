# Changelog

## v0.5.1 — Simplified One-Pass Production

- Reduced the user input to topic + optional visual style.
- Changed `explainer-video` to run research, script, visual assets, validation and render in one pass.
- Removed the requirement for separate user prompts for Visual Art plan/produce/review.
- Changed the default asset gate: missing/unsafe files and explicitly prohibited assets block; incomplete metadata and pending review are warnings for preview.
- Added optional strict asset audit (`validate-assets --strict` / `render-video --strict-assets`).
- Made silent visual rendering the default when no voiceover file is present; TTS is unchanged.
- Enforced: never add an image path to the storyboard before the actual file exists.
- Reduced pilot instructions to three scenes and three commands.

## v0.5.0

- Added Visual Art production skill, prompt playbook, asset manifest gate and visual pilot test.
- Integrated visual planning, production and review with the video skill.


## v0.5.2 — Explainer Thumbnail Skill

- Added the optional `explainer-thumbnail` skill for video publishing artwork.
- Added research benchmarks from economics, geopolitics and documentary explainer channels.
- Added three concept routes, thumbnail design rules, brief/review templates and platform export profile.
- Added optional project instructions; normal video rendering does not auto-create thumbnails.
- TTS and Remotion Core Engine remain unchanged.

## 0.5.3 — Scene-synced narration

- Changed VieNeu orchestration from one full-length voiceover request to one WAV segment per storyboard scene.
- Store measured `audioDurationSec` and `audioPath` on each scene.
- Remotion derives scene duration from the measured audio segment, inserts a short 0.1-second inter-scene pause, and scales layer timing to the actual segment duration.
- Added resumable generation using narration/config hashes and a scene-audio manifest.
- Kept legacy single-track voiceover support with an explicit drift warning.
- Kept the VieNeu Python source and thumbnail skill unchanged.
