# Prompt Playbook — Premium Editorial Cutout + Hand-drawn

## Purpose

Use this playbook to brief image-generation tools. It is not tied to one provider. First check which image-generation/editing tools are actually available. Do not claim provider-specific controls unless the selected tool supports them.

## Prompt order

Write prompts in this order:

1. **Asset role:** what the asset must explain in the scene.
2. **Subject:** exact object/person type and only essential details.
3. **Action/pose:** what the subject is doing; orientation and expression.
4. **View:** camera angle, perspective and crop.
5. **Visual family:** documentary photo or 2D editorial illustration; never mix the two descriptions.
6. **Art direction:** premium, restrained, hand-drawn editorial treatment where relevant; consistent with the channel Reference Board.
7. **Composition:** silhouette, focal point, negative space and where the asset may be placed.
8. **Palette:** channel palette or neutral photographic color treatment.
9. **Background/output:** transparent or plain background, isolated subject, intended aspect/crop.
10. **Exclusions:** text, labels, logos, extra objects, unwanted styles and common defects.

## Documentary photo prompt rules

Do not use image generation to depict a real person, actual event or location as if it were an authentic photograph. Search for documentary imagery with traceable source and rights. Use image editing only for permitted technical work such as cropping or background removal, without changing factual identity or event context.

## Editorial illustration prompt pattern

```text
Create one isolated asset for a premium editorial explainer video.

Asset role: [what concept this asset explains].
Subject: [one exact subject and essential features].
Action/pose: [clear action, pose and orientation].
View: [front / three-quarter / side; camera height].
Visual style: premium 2D editorial illustration, organic controlled hand-drawn linework, clear silhouette, considered proportions, subtle textured shading, restrained detail, polished art-directed finish.
Composition: single focal subject, balanced silhouette, readable at 1080p, enough negative space around the subject.
Palette: use the project's restrained ink, red, navy, yellow and blue palette; avoid adding unrelated accent colors.
Background: transparent if supported; otherwise plain clean white with no scene environment.
Output: one independent asset, suitable for compositing and motion.
Exclude: words, letters, numbers, captions, logos, watermarks, UI, decorative frames, unrelated props, glossy 3D, anime, chibi, childish clip-art and distorted anatomy.
```

## Hand-drawn/vector prompt rules

Prefer original SVG paths for anything that must be animated with draw-on. Brief the path as a clear, purposeful mark: its start/end point, direction, visual meaning, stroke family, cap/join style and relation to other layers. Do not use a rasterized doodle when the engine needs an editable path.

## Reference use

When supported by the provider, use approved project references only as style guidance. Describe the traits to retain (line character, palette restraint, collage hierarchy, shading) and the traits to avoid. Do not ask for an exact copy, a near-duplicate composition or a recognizable proprietary character.

## Variant discipline

- Start with one candidate per brief.
- Review it against the brief and Reference Board before creating another.
- Change one meaningful variable per iteration (pose, silhouette, crop, shading, palette or background).
- Record the selected version and rejected reason.
- Do not run batches of speculative generations or paid calls without approval.

## Required prompt handoff

Store the final prompt or a concise prompt reference in `brief_id_or_prompt_ref` in the asset manifest. Keep provider job IDs or generation metadata when available and appropriate.
