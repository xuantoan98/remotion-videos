# Scene Library — Editorial Content Templates + Visual Recipes

`config/template-registry.json` is the source of truth. The system deliberately separates **what the scene explains** from **how the scene is visually composed and animated**.

## 1. Content templates

A content template labels the editorial purpose. It does not render a fixed slide layout.

| Template ID | Use it for | Typical visual treatment |
|---|---|---|
| `hook` | Central question, contradiction or consequence | A cutout subject, short handwritten question and a drawn emphasis mark |
| `chapter` | Introduce a new part of the story | A symbol/object is drawn or revealed; chapter label appears as a brief annotation |
| `photo-callout` | Explain a person, institution, object or event | Cutout photo plus hand-drawn circle, arrow and one or two notes |
| `timeline` | Chronology | A line is drawn; date and event layers appear in sequence |
| `stat` | One verified number | Count-up number, drawn underline/circle, then unit and source context |
| `comparison` | Two cases, periods or outcomes | Independent visual subjects enter one after another; a hand-drawn divider or marks connect them |
| `cause-effect` | A mechanism or causal chain | Objects and nodes are built in order and connected by drawn arrows |
| `quote` | A short sourced statement | Short handwritten phrase or progressive text reveal with a cutout portrait/document if useful |
| `recap` | Consolidate important ideas | Three or four visual symbols/objects are revealed sequentially, each with a short label |
| `outro` | Answer the central question and close | One final visual metaphor, takeaway phrase and restrained channel sign-off |

## 2. Visual recipes

A recipe guides layer selection and sequence. It is not a new JSX component and does not grant permission to invent a new style.

| Visual recipe | What the viewer sees | Core actions |
|---|---|---|
| `whiteboard-draw` | Diagram, symbol or concept drawn on the clean editorial canvas | `draw-on`, `handwrite`, `pop-in` |
| `handwrite` | Short annotation revealed as if written by hand | `handwrite`, `draw-on` |
| `cutout-reveal` | Transparent cutout photo/illustration enters without a card | `pop-in`, `slide-in`, `draw-on` |
| `collage-build` | Several independent assets build a visual collage | `pop-in`, `slide-in`, `draw-on`, `handwrite` |
| `timeline-draw` | Timeline path followed by date/event reveals | `draw-on`, `handwrite`, `pop-in` |
| `map-draw` | Map, route and highlighted region build progressively | `draw-on`, `wipe-reveal`, `pop-in` |
| `process-build` | A mechanism is assembled with objects, arrows and notes | `draw-on`, `pop-in`, `handwrite` |
| `comparison-build` | Two subjects enter and are contrasted through visual marks | `slide-in`, `draw-on`, `handwrite`, `pop-in` |
| `animated-stat` | A verified number counts up and receives drawn emphasis | `counter`, `draw-on`, `handwrite`, `pop-in` |
| `character-action` | A cutout character/object makes a simple expressive movement | `pop-in`, `float`, `pulse`, `slide-in` |

## 3. Layer kinds

- `image`: local transparent PNG/WebP or SVG cutout. Has its own timing, fit and entrance action.
- `text`: short copy using a registered `styleToken` and palette token. `handwrite` is reserved for the handwritten style token.
- `path`: SVG-like polyline described by local points. `draw-on` progressively reveals the stroke and moves the pencil-hand along it.
- `shape`: a reusable circle, ellipse, rectangle or line. Use `draw-on` for annotation marks, not for decorative boxes around all content.

Each layer declares `x`, `y`, `width`, `height`, `startSec`, `durationSec`, `zIndex` and an approved action. Coordinates use the fixed 1920×1080 canvas. Layer time is relative to the beginning of its scene.

## 4. Composition rules

1. Use approximately 3–8 purposeful layers for a typical scene; never exceed 25.
2. Stagger layers according to narration. Do not make every layer start at zero.
3. Prefer transparent cutouts without borders, cards or background panels.
4. Draw relationships with paths: arrows, routes, timelines, circles and underlines.
5. Keep on-screen copy short; the voiceover explains details.
6. For scenes longer than five seconds, aim for at least two independently timed moving layers.
7. A fade-in alone is not meaningful editorial motion. Every scene must contain at least one meaningful action such as draw-on, handwrite, pop-in, slide-in, scale-in, wipe-reveal, float, pulse or counter.
8. Keep the visual recipe consistent with the purpose, but vary the assets and spatial arrangement to tell the story. Do not recreate the same slide layout over and over.
