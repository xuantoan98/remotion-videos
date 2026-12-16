---
name: explainer-visual-art
description: Internal visual-production workflow for explainer-video. Create a small, coherent set of documentary cutouts, premium 2D illustrations and SVG annotations.
---

# Explainer Visual Art — Fast Production Mode

This skill is called by `explainer-video`. Run it as one internal workflow; do not ask the user to invoke separate plan, produce and review prompts.

## Goal

Create only the visuals needed to explain the narration. Keep the chosen Art Direction consistent: **Premium Editorial Cutout + Hand-drawn / Hybrid**.

## Minimal workflow

1. Read `docs/style-bible.md` and `assets/reference-board/README.md`. Inspect the board when available.
2. For each scene, choose the best medium: documentary photo/cutout for real subjects, 2D editorial illustration for abstract concepts, SVG for routes/arrows/maps/diagrams.
3. Keep one hero visual and no more than 0–2 supporting assets per scene unless the scene genuinely needs more.
4. Create/source the actual asset files. Use only tools/providers that are available. Never pretend an image exists.
5. Save each file under `jobs/<slug>/assets/`. Use clear lowercase filenames.
6. Only after the file exists, add its path to storyboard `src` and to `assets/asset-manifest.csv`.
7. Record what is known: asset ID, filename, public path, scene/layer, source type, source URL/provider and rights note. Do not invent license claims, dimensions or quality scores.
8. Review the image visually at the intended size. Fix obvious defects. Record `pending` if a human decision is still needed; a pending score does not block a local preview.
9. If an image provider is unavailable, use a registered SVG/path/shape if it can explain the concept. Otherwise remove the unavailable image layer and tell the video skill what could not be produced.

## Non-negotiable visual rules

- Do not generate a complete scene with baked-in text. Create separate assets/layers.
- Do not use AI-generated images as factual documentary photographs.
- Do not use external Reference Board images in the video. They are style references only.
- Avoid generic icon packs, childish clip-art, random 3D styles and card-based slides.
- Do not create assets just to fill space.
- Do not modify Remotion, storyboard schema or TTS.

## Manifest and validation

The asset manifest is a tracking record, not a manual approval form. Fill the fields you actually know. `status` and `review_status` may remain `pending` during preview. Quality score is optional until a human review is completed.

The normal preview validator checks that every storyboard image path is safe and its file exists. Missing optional metadata is a warning. Explicitly rejected/prohibited assets and missing files are blockers. Strict approval/score checking is reserved for an explicit production audit.

## Deliverables

Update `visual/scene-visual-plan.md` only as a short summary (not a long report), update `assets/asset-manifest.csv`, and ensure every storyboard image reference resolves to a real file. Then return control to `explainer-video` for rendering.
