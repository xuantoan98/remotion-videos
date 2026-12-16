# TTS Provider Integration

This kit is wired to the supplied **VieNeu-TTS-v2 local web app** through its existing HTTP API. The original app source is stored in `providers/vieneu/app/` and is not modified by the video workflow.

## Why use the local HTTP API?

- The TTS implementation stays isolated from Remotion and Node.js.
- The existing VieNeu UI remains usable for manual testing.
- The app already exposes `GET /api/health`, `GET /api/voices` and `POST /api/synthesize`.
- The video kit only sends narration/configuration and downloads the resulting WAV file.
- Python SDK/model dependencies remain inside the TTS app's own `.venv`.

## First-time setup

From the project root:

```bash
bash scripts/install-vieneu-tts.sh
```

Start the local service in a separate terminal:

```bash
bash scripts/start-vieneu-tts.sh
```

The service binds to `127.0.0.1:8787` by default. Keep it local; do not expose this unauthenticated development server to the public internet.

## Configure

Edit `config/tts.json`:

- `mode`: `standard`, `turbo`, or `remote`.
- `emotion`: `natural` or `storytelling`.
- `voiceId`: leave empty for VieNeu's default voice, or set an ID returned by `node scripts/list-vieneu-voices.mjs`.
- `apiBase` and `modelName`: used only in `remote` mode.
- `clone.referenceAudio` and `clone.referenceText`: optional zero-shot voice cloning input. Set a project-relative or absolute audio file path and the matching transcript.
- `timeoutMs`: maximum wait for one synthesis request.

No API key is required by the supplied local app. Remote mode may require the separately hosted VieNeu server to be running.

## Generate synchronized audio for a video job

The storyboard is the source of truth. Each `scenes[].narration` must contain the exact spoken text for that scene. Keep each scene to one short semantic beat (normally one or two sentences, about 5–15 seconds).

With the local VieNeu service already running, execute:

```bash
node scripts/generate-voiceover.mjs <slug>
```

The script sends one synthesis request per scene and saves the WAV segments to `jobs/<slug>/audio/scenes/SC01.wav`, `SC02.wav`, and so on. It measures the actual duration of each WAV, stores `audioPath` and `audioDurationSec` on each storyboard scene, and writes `audio/scene-audio-manifest.json`. It also exports the exact synthesized text to `script/voiceover-segmented.txt` without overwriting the original script. Completed segments are reused on rerun when the narration and TTS settings have not changed. A failed run can therefore resume without regenerating completed scenes. Use `--force` to regenerate all segments.

Then render:

```bash
node scripts/render-video.mjs <slug>
```

Remotion uses each measured WAV duration as that scene's timeline. Visual layer start/duration values are proportionally scaled from the planned scene duration to the measured narration duration, preventing timing drift from accumulating across scenes. A short 0.1-second gap is inserted between segments.

Old `audio/voiceover.wav` or `.mp3` full-length tracks remain supported for backward compatibility, but scene boundaries are still estimated and can drift. Regenerate as per-scene segments for synchronized output.

## Voice presets

```bash
node scripts/list-vieneu-voices.mjs
```

The command queries the app's existing `/api/voices` endpoint. It does not invent or hardcode voice IDs.

## Integration boundary

The supplied VieNeu Python app and HTTP API remain unchanged. The Node.js adapter now sends one request per scene. The Remotion engine places each generated WAV inside its matching scene sequence.
