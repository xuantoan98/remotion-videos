# Migration — v0.3.0 to v0.4.0

This is a visual-engine and storyboard-format upgrade. It is not a TTS upgrade.

## What changes

- Old scene data used `motionPreset` + `content` and rendered fixed slide-like components.
- New scene data uses `visualRecipe` + `layers` with independent positions, timing and approved actions.
- The same `ExplainerVideo` composition ID and one-file voiceover workflow remain.

The old storyboard cannot be safely converted by renaming fields. The old `content` objects need to be re-authored as timed layers so that each idea is represented by cutouts, paths, shapes and short text.

## Upgrade steps

1. Back up the current project and all `jobs/<slug>/` folders.
2. Copy the v0.4.0 kit files into the project root. Do not overwrite unrelated project files blindly.
3. Preview runtime engine changes:

   ```bash
   node scripts/sync-engine.mjs
   ```

4. Apply the engine update after reviewing the file list:

   ```bash
   node scripts/sync-engine.mjs --apply
   ```

   Changed files from `src/` are backed up under `.engine-backup/pre-whiteboard-v0.4.0/src/`.

5. Create a new test job using the new structure:

   ```bash
   node scripts/create-job.mjs "Whiteboard motion test"
   ```

6. Ask Claude to author a short layered storyboard and at least one cutout asset. Validate it:

   ```bash
   node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
   ```

7. Render a silent motion preview first:

   ```bash
   node scripts/render-video.mjs <slug> --allow-silent
   ```

8. Review draw-on paths, moving hand cursor, handwriting reveal, independent cutout entrances and pacing. Only then generate/use voiceover and render the final video.

## TTS boundary

Keep `config/tts.json`, `providers/vieneu/`, `providers/tts/` and the existing TTS scripts unchanged. The v0.4.0 package does not alter the TTS source, adapter or one-file-per-video audio behavior.

## Font note

The renderer references a handwritten font stack (`Kalam`, then local fallbacks), but this package does not bundle font files. For consistent rendering across machines, add one properly licensed handwritten font to the Remotion project and register it locally. Do not rely on a font that happens to be installed only on one machine.
