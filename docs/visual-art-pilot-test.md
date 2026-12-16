# Quick Visual Pilot — 3 Scenes

Use this only when testing a new visual style or asset provider. It is not required for every video.

Create three short scenes under one topic:
1. **Documentary Cutout:** one rights-traceable real photograph/cutout.
2. **Editorial Illustration:** one generated or designed 2D conceptual illustration.
3. **Mixed-media Collage:** one photo + one illustration + one SVG annotation.

Keep the pilot to about 45–60 seconds. Save actual asset files before adding them to storyboard `src` paths. Update the manifest with available source information.

Run only:

```bash
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

The normal asset check allows pending review metadata for a local preview. Missing image files, unsafe paths and explicitly rejected/prohibited assets remain blockers. A strict audit is optional and is not required for this pilot.
