# Reference Board — Premium Editorial Cutout + Hand-drawn

The curated visual benchmark is stored in `assets/reference-board/`.

## Board status

- 16 external visual references curated: four per category.
- Three anchor frames extracted from the user-provided reference video.
- Owner approved the selected set for **style study only**.
- Third-party image licenses were not cleared; these are not production assets.

## Files

- `assets/reference-board/reference-board.html` — visual board with thumbnails, source links and curation notes. Open in a browser with an internet connection.
- `assets/reference-board/reference-manifest.json` — machine-readable reference catalog.
- `assets/reference-board/README.md` — Claude-readable summary and synthesis rules.
- `assets/reference-board/target-video-anchor/` — local frames from the reference video supplied by the project owner.

## How Claude must use the board

1. Read `README.md` and `reference-manifest.json` before planning assets.
2. Use the three local target-video anchors as the closest reference for the requested look.
3. Use external examples only to learn specific design attributes written in each entry's `learn` list.
4. Follow each entry's `avoid` list. Do not copy exact artwork, characters, compositions, logos or proprietary marks.
5. Treat all external examples as `style-reference-only`. Their presence in this board does not grant production or redistribution rights.
6. Every production asset still needs its own source/license, prompt/brief, provenance and visual QA status.

## Board categories

| Category | Count | Main design lesson |
|---|---:|---|
| Documentary cutout | 4 | Real photographic subjects, silhouettes, clean extraction and pose |
| Editorial illustration | 4 | Premium 2D storytelling, subject design, linework and metaphor |
| Hand-drawn annotation | 4 | Stroke consistency, path logic, route/map and drawing-hand relationship |
| Mixed-media collage | 4 | Layering, overlap, asymmetry, hierarchy and photographic/graphic balance |

## Approval boundary

The project owner approved the selected set for visual study. This is not approval to reproduce the third-party works or use them in a published video. Confirm license/permission before any production use.
