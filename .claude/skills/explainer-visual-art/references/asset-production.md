# Asset Production — Short Workflow

Run this internally as part of `explainer-video`. Do not ask the user for separate plan/produce/review prompts.

## For each scene

1. Identify the hero visual and at most 0–2 supporting elements.
2. Choose the medium:
   - Real person/place/event/product: authentic documentary photo with traceable source.
   - Abstract concept or metaphor: premium 2D editorial illustration.
   - Map, route, arrow, process or annotation: SVG/vector.
3. Reuse an existing approved asset when it fits.
4. Create/download the actual file using an available tool/provider.
5. Verify the file exists and can be opened. Only then add its path to the storyboard and manifest.
6. Record source/provider and rights information when known. Never invent these details.
7. Inspect the actual image at intended size and fix obvious artifacts. Pending human review is acceptable for a local preview.

## If no image-generation provider is available

Do not stop after writing prompts. Use a suitable registered SVG/path/shape for a simple concept. For documentary subjects, use a source image only when its origin and usage context are reasonably clear. If a required image cannot be obtained, redesign that visual beat without a broken image path and report the limitation.

## Rules

- Never create a complete scene image with baked-in text.
- Never present AI-generated images as documentary photos.
- Never use Reference Board images as production assets.
- Do not create decorative assets that do not help explain the narration.
- Keep asset production proportional: one hero visual plus 0–2 supports per scene by default.

## Manifest

Record the fields that are known in `assets/asset-manifest.csv`: ID, filename, public path, scene/layer, asset family, source type, source URL/provider and rights note. Leave unknown facts blank or pending; do not fabricate license terms, attribution, dimensions or scores.

## Preview validation

The normal validator blocks only unsafe paths, missing/empty files and explicit rejected/prohibited assets. Missing manifest details are warnings. Use `node scripts/validate-assets.mjs <slug> --strict` only for an optional publication audit.
