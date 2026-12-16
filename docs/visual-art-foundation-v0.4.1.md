# v0.4.1 Visual Art Foundation — Change Notes

## What changed

- New skill: `.claude/skills/explainer-visual-art/SKILL.md`.
- New references: asset production workflow and visual QA checklist.
- New templates: asset brief and visual review.
- New reference-board workspace under `assets/reference-board/`.
- Updated `docs/style-bible.md` to Premium Editorial Cutout + Hand-drawn.
- Updated `config/channel-profile.json` identity/asset metadata while preserving the current engine palette tokens.
- Updated `CLAUDE.md` and `explainer-video/SKILL.md` to delegate asset direction/production/QA.
- Updated workflow and quality gates.
- Updated job template with visual planning/brief/review documents.
- Expanded asset manifest metadata fields.

## What was deliberately not changed

- `engine/src/`, runtime `src/`, `scripts/`, `templates/storyboard.schema.json` and `config/template-registry.json` are unchanged.
- VieNeu source, TTS adapter, TTS config and TTS scripts are unchanged.
- No image provider/API has been wired in. The skill uses only providers/tools available in the execution environment and reports missing capability rather than pretending to create assets.
- The reference board is a scaffold; 12–20 reference images still need to be selected and approved by the project owner.

## How to use

1. Unzip this kit into the current project (backup first).
2. Open Claude Code at the project root.
3. Ask Claude to read `CLAUDE.md` and `.claude/skills/explainer-visual-art/SKILL.md`.
4. Curate and approve the Reference Board before treating it as the final visual benchmark.
5. Create a job; fill `visual/scene-visual-plan.md` and `visual/asset-briefs.md` before creating assets.
6. Review assets and mark approved in the manifest before rendering.

This is a documentation/skill/workflow update. It does not by itself improve existing artwork or change the rendered engine; it changes how Claude plans, creates and reviews assets.
