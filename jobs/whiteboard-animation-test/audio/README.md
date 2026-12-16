# Audio for this job

The standard workflow generates one full-length narration file using the configured VieNeu-TTS-v2 adapter:

```bash
node scripts/generate-voiceover.mjs <job-slug>
```

Output: `voiceover.wav` plus `tts-metadata.json`. The video renderer mirrors the audio into `public/jobs/<job-slug>/audio/`.

For manual recordings, place `voiceover.wav` or `voiceover.mp3` here. Do not overwrite a generated recording unless you intend to replace it.
