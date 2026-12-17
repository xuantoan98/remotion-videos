# Audio folder

TTS is not started automatically. For a voice-synced final video, start the existing VieNeu local service and run `node scripts/generate-voiceover.mjs <slug>` from the project root. The script creates `audio/scenes/SC01.wav`, `SC02.wav`, etc., using each scene's exact `narration` text.

Older jobs may still contain one `voiceover.wav` or `voiceover.mp3`; those files remain supported as a legacy fallback but can drift against scene boundaries.
