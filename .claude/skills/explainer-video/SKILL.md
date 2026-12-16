---
name: explainer-video
description: Create and render a Vietnamese explainer video from one topic and an optional visual style. Run the full workflow in one pass.
argument-hint: "<topic> [style]"
---

# Explainer Video — One-Pass Mode

Input: `$ARGUMENTS` (topic plus optional style). If no style is supplied, use `premium-editorial-cutout-handdrawn`.

## Your job

Turn the topic into a rendered MP4. Do not stop after the brief, storyboard or visual plan. Do not ask the user to run plan/produce/review separately. Those are internal stages that you execute in this same task.

## Read only what is needed

Read `CLAUDE.md`, `config/channel-profile.json`, `config/template-registry.json`, `docs/style-bible.md`, `assets/reference-board/README.md`, `assets/reference-board/reference-manifest.json` and `.claude/skills/explainer-visual-art/SKILL.md`. Read other documents only when a specific issue requires them. Do not dump the whole project documentation into context.

## Workflow

1. Parse topic and optional style. Use channel defaults for language, audience, aspect ratio and duration.
2. Create a job using `node scripts/create-job.mjs "<topic>" --style "<style>"`. Use the slug printed by the command.
3. Research only the claims needed for the story. Prefer primary/authoritative sources. Save important sources in `research/source-ledger.csv`; do not write a research essay.
4. Write a clear voiceover in natural Vietnamese. Use a strong hook, 3–5 main beats and a concise conclusion.
5. Create the storyboard JSON using existing templates, visual recipes and actions. Keep scenes visually active, but avoid excessive layers.
6. Execute `.claude/skills/explainer-visual-art/SKILL.md` internally in one continuous pass: plan assets briefly, create/source the actual files, check them visually, and update the manifest. Do not pause for approval unless a paid action, missing provider or genuinely ambiguous factual image would require user input.
7. **Never put an image path in the storyboard until the corresponding local file exists.** If generation/source fails, use an appropriate registered SVG/path/shape or omit the image layer and redesign that scene.
8. Run `node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json` and `node scripts/validate-assets.mjs <slug>`. Fix errors. Warnings can be reported but should not block a preview.
9. For a silent preview, render with `node scripts/render-video.mjs <slug>`. For a voice-synced final, only when the user explicitly asks for voiceover and the VieNeu service is already running, execute `node scripts/generate-voiceover.mjs <slug>` first. This creates one audio segment per scene; then render. Never synthesize one full-length track for a new synchronized job.
10. Verify that the MP4 exists. Report its path, duration if available, and whether it uses per-scene synchronized audio or a legacy full-length track.

## Visual direction

Default: Premium Editorial Cutout + Hand-drawn. Use real documentary cutouts for factual people/places/events, 2D editorial illustration for concepts, and SVG for diagram/annotation. Use the Reference Board for style guidance only. Keep the hero visual dominant, with a small number of supporting elements. Avoid generic icons, decorative asset overload, card grids and static slides.

## Speed and simplicity rules

- Do not create separate lengthy plans unless the user asks.
- Do not create an asset brief for every tiny decoration.
- Reuse approved assets when relevant.
- Do not call the Visual Art skill as three separate user-facing turns.
- Do not request a 90/100 self-score before preview rendering.
- Prefer completing a usable first render over producing extensive planning documents.
- Keep each scene narration as one short semantic beat (normally one or two sentences, roughly 5–15 seconds). `scene.narration` is the exact text that will be synthesized for that scene. Do not let the full voiceover drift away from the narration stored in the scenes.
- Only stop for a real blocker: missing project dependency, unavailable required tool, missing physical asset file that cannot be replaced, or invalid storyboard.

## Optional thumbnail

After a successful video render, tell the user they can create a publishing thumbnail with `/explainer-thumbnail <job-slug> [youtube|shorts]`. Do not run it automatically unless requested.
