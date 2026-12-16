---
name: explainer-thumbnail
description: Create high-clarity, high-curiosity thumbnails for an existing explainer video. Uses the project's premium editorial cutout and hand-drawn identity.
argument-hint: "<job-slug> [youtube|shorts|social]"
---

# Explainer Thumbnail

Create thumbnail artwork for an existing video job. Keep the workflow short and finish in one run.

## Input

`$ARGUMENTS` = an existing job slug/path and optional platform.

Examples:
- `/explainer-thumbnail vi-sao-gia-vang-tang`
- `/explainer-thumbnail thue-my-anh-huong-viet-nam youtube`
- `/explainer-thumbnail vi-sao-gia-vang-tang shorts`

If no platform is provided, use `youtube` (long-form 16:9). Do not ask for details that can be read from the job.

## Read only what is needed

Read:
1. `CLAUDE.md`
2. `config/thumbnail-profile.json`
3. `docs/style-bible.md`
4. This skill's `references/thumbnail-research.md` and `references/thumbnail-design-rules.md`
5. The selected job's `01-brief.md`, final title if present, `script/voiceover.txt`, `storyboard/video.json`, and `research/source-ledger.csv` if present.

Do not read the entire project or regenerate the video.

## One-pass workflow

1. Resolve the job. If the slug is slightly different, find the closest matching job folder. If no completed/usable job exists, stop and state exactly which input is missing.
2. Identify the video's single strongest promise: surprising fact, conflict, consequence, scale, or unanswered question. Do not make a claim the video does not support.
3. Produce three genuinely different concepts, not minor colour variations:
   - **A — Subject / Stakes:** recognizable real subject or main object + consequence.
   - **B — Scale / Contrast:** one striking number, size difference, before/after or opposing forces.
   - **C — Map / Evidence / Metaphor:** map, object, visual metaphor or evidence that explains the issue at a glance.
4. For each concept define: one-sentence idea, hero subject, up to two supporting elements, 2–5 word overlay (or no text), palette, composition, factual source requirements and why it fits the video.
5. Select the strongest concept for the primary thumbnail. Keep the other two as alternates when an image provider is available.
6. Create the artwork. Prefer real, rights-cleared documentary images for actual people/events/places; use generated editorial illustration for abstract concepts; use original SVG/vector for maps, arrows and simple diagrams. Never fabricate documentary photography, logos, quotes, figures, flags or evidence.
7. Do not ask an image model to render important text. Generate/obtain the visual artwork first, then add typography as a separate editable layer using SVG/HTML or a graphics tool. Check Vietnamese diacritics manually.
8. Use the project's visual identity, but simplify it for thumbnail scale: one focal point, clear silhouette, strong value contrast, restrained hand-drawn marks and no slide/card layout.
9. Export the platform size from `config/thumbnail-profile.json`. Make a small-size preview and check legibility at mobile scale.
10. Save the files and a short review report. Do not claim that an image was generated if the image provider is unavailable. In that case, save the concept/asset brief and exact prompts, and clearly mark image rendering as blocked.

## Output

Save under `jobs/<slug>/thumbnail/`:
- `thumbnail-brief.md` — the promise and design constraints.
- `concepts.md` — concepts A/B/C and selected direction.
- `thumbnail-a.png`, `thumbnail-b.png`, `thumbnail-c.png` — when all variants can be rendered.
- `thumbnail-final.png` — selected master, when rendered.
- `thumbnail-final.jpg` — compressed upload copy, when rendered.
- `thumbnail-preview-small.jpg` — small-size readability preview.
- `thumbnail-review.md` — factual, composition and technical QA.
- `thumbnail-metadata.json` — platform, dimensions, text, source/provider and output paths.

If only one or two variants can be rendered, output only those real files and explain why. Never create empty or placeholder images and label them final.

## Hard rules

- Thumbnail and video title must complement each other; do not repeat the whole title.
- One main visual idea. Usually one hero subject and no more than two supporting elements.
- Overlay text target: 2–5 short words. No text is acceptable when the image communicates clearly.
- Do not use fake surprise/fear expressions, misleading before/after, fabricated numbers or out-of-context faces.
- Do not use tiny labels, paragraphs, multiple cards, dense charts or generic icon grids.
- Do not copy another creator's exact thumbnail. Learn the visual principle and create an original composition.
- Respect the project's documentary/illustration separation and record source/usage information.
- Report what was actually created. A concept document is not a rendered thumbnail.

## Final report

Keep the final response short: selected concept, available variants, actual file paths, platform dimensions, and any blocker. Do not claim performance or predict virality.
