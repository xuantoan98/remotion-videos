# Fixed Editorial Explainer System — Core Engine + Topic Jobs

## 1. Operating model

This is a reusable explainer-video production system, not a collection of one-off slide decks. Each subject supplies new facts, assets and timed visual layers; every video uses the same Premium Editorial Cutout + Hand-drawn art direction and renderer.

```text
ONE-TIME BUILD                          REPEAT FOR EVERY TOPIC
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ Editorial Explainer Engine   │        │ Topic                        │
│ - palette + type tokens      │        │   ↓                          │
│ - cutout/layer renderer      │        │ research + voiceover script  │
│ - draw-on + handwrite        │        │   ↓                          │
│ - hand/pencil animation      │        │ content template + recipe   │
│ - motion + camera presets    │        │   ↓                          │
│ - validation                │        │ timed layer storyboard       │
└──────────────┬───────────────┘        │   ↓                          │
               └──────────────────────►│ assets + audio                │
                                        │   ↓                          │
                                        │ same renderer → final MP4    │
                                        └──────────────────────────────┘
```

**Invariant:** new topics change story data, asset files, layer positions and timing. They do not change the channel's visual identity, component code, action implementation or composition ID.

## 2. Two layers of the storyboard

### Content template — what is being explained

The registry retains ten editorial intents: `hook`, `chapter`, `photo-callout`, `timeline`, `stat`, `comparison`, `cause-effect`, `quote`, `recap`, `outro`.

These IDs are metadata. They do not create static fixed slide layouts.

### Visual recipe — how the idea is shown

The registered recipes are `whiteboard-draw`, `handwrite`, `cutout-reveal`, `collage-build`, `timeline-draw`, `map-draw`, `process-build`, `comparison-build`, `animated-stat`, and `character-action`.

A recipe guides the use of approved layer kinds/actions. It does not allow custom JSX or styles.

## 3. Core Engine

`engine/src/` contains the canonical Remotion implementation. It includes the layer renderer, drawing hand, progressive SVG path drawing, progressive handwritten text reveal, cutout entrances, shape/text/image components and subtle camera presets.

`src/` in the Remotion project is the runtime mirror. Sync it from `engine/src/` only when applying an approved engine release. Do not edit the mirror independently.

## 4. Layer contract

A scene is a clean 1920×1080 editorial canvas and an ordered set of independent layers. Every layer has:

- identity and kind: `id`, `kind`;
- fixed-canvas geometry: `x`, `y`, `width`, `height`;
- relative timeline: `startSec`, `durationSec`;
- depth: optional `zIndex`;
- one action from the registry;
- kind-specific data such as image path, short text, vector points or shape type.

Allowed kinds: `image`, `text`, `path`, `shape`.

Allowed actions: `hold`, `draw-on`, `handwrite`, `pop-in`, `slide-in`, `scale-in`, `fade-in`, `wipe-reveal`, `float`, `pulse`, `counter` (restricted by layer kind).

The layer renderer controls easing, hand cursor, stroke reveal and font styles. Do not specify custom CSS or arbitrary colors in the storyboard.

## 5. What can vary per video

Allowed:
- title, spoken narration, short on-screen labels, verified numbers, dates and sources;
- registered content template and visual recipe;
- approved local images/illustrations and SVG path points;
- layer positions, sizes, stacking order and start/duration timing;
- an approved camera preset.

Not allowed:
- global background, channel palette, typography or fixed font tokens;
- custom scene JSX, CSS, fonts, raw hex colors or animation code;
- unregistered recipes/actions or topic-specific render components;
- remote URLs as render-time assets;
- static card grids as a replacement for visual storytelling.

## 6. Asset rules

- Use local assets only at render time.
- Store each job's source assets in `jobs/<slug>/assets/` and mirror approved render files to `public/jobs/<slug>/assets/`.
- Prefer clean transparent PNG/WebP cutouts for documentary subjects and approved editorial illustrations.
- Use consistent original SVG paths for diagrams, arrows, annotations and maps when practical.
- Record source URL, creator, license, attribution and usage status in the asset manifest.
- Label generated illustrations honestly; never fabricate documentary evidence.
- Do not bake important text, data labels or citations into generated raster images; render those as text layers.

## 7. Motion and pacing rules

- Each scene must have at least one meaningful motion action; hold/fade alone is rejected.
- For scenes longer than five seconds, aim for at least two independently timed animated layers.
- Introduce a meaningful visual action roughly every 2–4 seconds where narration allows.
- Use draw-on for vector paths and annotations; use handwrite for short handwritten labels.
- Use a cutout pop/slide to introduce a subject; avoid putting it inside a default card.
- Camera motion is subtle and never replaces object-level animation.

## 8. Engine-change governance

A change to `engine/` is a channel-level change. It must be reusable across multiple future topics, include a reason and a short motion preview, and be explicitly approved by the user. Claude must not implement engine changes during normal topic production.

## 9. TTS boundary

The existing VieNeu TTS adapter/source is outside the visual Core Engine. This visual-art update does not modify it. Audio synchronization now uses one measured WAV segment per scene; each scene's duration is driven by the actual segment duration.
