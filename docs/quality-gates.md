# Quality Gates — Practical Preview First

These checks support a fast first render. Do not turn every quality note into a render blocker.

## A. Research and factuality
- [ ] Important factual claims are supported by a reliable source or labeled as analysis/forecast.
- [ ] Figures have units, period and context.
- [ ] Do not invent facts, quotations or citations.

## B. Script
- [ ] The opening gives viewers a clear reason to continue.
- [ ] Narration is natural Vietnamese and answers the central question.
- [ ] On-screen text is concise.

## C. Storyboard
- [ ] Content templates, visual recipes, layer kinds and actions exist in the registry.
- [ ] Layers have unique IDs, valid timings and canvas positions.
- [ ] Image paths are local and point to real files.
- [ ] Scenes use meaningful movement; avoid a sequence of static slides.

## D. Visual quality
- [ ] Follow the channel style and Reference Board.
- [ ] Use one hero visual and only useful supporting elements.
- [ ] Keep documentary photos factual and generated concepts labeled as illustrations.
- [ ] Avoid obvious image defects, broken cutouts, generic clip-art and slide/card grids.

## E. Asset validation — preview
- [ ] `node scripts/validate-assets.mjs <slug>` passes.
- [ ] Every referenced image file exists under `jobs/<slug>/assets/`.
- [ ] No unsafe path or explicitly prohibited/rejected asset is referenced.
- [ ] Missing source, rights or review metadata is reported as a warning, not a preview blocker.

Optional strict audit before publication:

```bash
node scripts/validate-assets.mjs <slug> --strict
```

Strict mode requires manifest rows, approved status, quality score 90–100 and complete source/rights metadata. Do not invent scores or license approvals to pass it.

## F. Render
- [ ] MP4 exists and plays.
- [ ] No missing images, blank frames or corrupted media.
- [ ] Visual movement follows narration and is not merely a fade-in for every scene.
- [ ] If no voiceover is present, mark the output as a silent preview.

Human visual review is recommended before publishing, but it should not prevent a local preview from being rendered.
