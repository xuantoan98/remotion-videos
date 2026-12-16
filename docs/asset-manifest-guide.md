# Asset Manifest — Simple Rules

`assets/asset-manifest.csv` is a tracking record, not a form that must be completed before preview rendering.

Fill in known fields: asset ID, filename, public path, scene/layer IDs, source type, provider/source URL and rights note. Do not guess rights, dimensions, attribution or quality scores. Pending/blank review fields are acceptable for a local preview.

## What blocks preview rendering

- Unsafe or remote image path.
- Image path outside the current job asset folder.
- Referenced asset file missing or empty.
- Asset explicitly marked rejected or prohibited.

## What only warns

- Manifest row missing.
- Source/provider or rights detail incomplete.
- Attribution, dimensions, alpha, quality score or review status not recorded.

## Strict audit

Use `node scripts/validate-assets.mjs <slug> --strict` when preparing a publishable production delivery. Strict mode requires approved statuses, score 90–100 and complete source/rights metadata.
