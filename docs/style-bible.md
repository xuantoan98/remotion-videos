# Art Direction Bible — Premium Editorial Cutout + Hand-drawn

## 1. Channel identity

**Identity:** Premium Editorial Cutout + Hand-drawn Explainer.

The visual language combines three asset families:

1. **Documentary cutouts:** real, attributable photographs of people, places, products, buildings, machines and events.
2. **Editorial illustrations:** original 2D illustrations for abstract ideas, mechanisms, metaphors and non-documentary subjects.
3. **Hand-drawn annotations:** arrows, circles, routes, underlines, labels and diagrams that connect the visual story.

The white canvas is a stage, not a slide. Scenes should feel like an editorial collage being assembled in front of the viewer. The result must be visually rich but clear, restrained and factually honest.

## 2. Non-negotiable rules

- Do not create a complete slide, poster or infographic image for a scene.
- Build scenes from separate, reusable assets and independently timed layers.
- Use real photographs for real people, real events, locations and documentary evidence whenever suitable rights-cleared sources are available.
- Use AI illustration for conceptual objects, metaphors and scenes that do not claim to document a real event.
- Never present generated imagery as documentary photography.
- Use SVG for maps, arrows, paths, routes, circles, underlines and diagrams that need clean scaling or draw-on animation.
- Render all important text in Remotion; do not bake text, labels, dates or numbers into generated raster images.
- One scene should communicate one dominant visual idea. Supporting elements must clarify that idea, not decorate it.
- Maintain a consistent art direction across all scenes in one video and across the channel.

## 3. Asset families and when to use them

| Asset family | Use it for | Preferred source/output |
|---|---|---|
| Documentary photo/cutout | Real people, places, companies, products, events, industry and objects | Rights-cleared photograph; PNG/WebP with alpha when compositing |
| Editorial illustration | Abstract ideas, economic mechanisms, concepts, simplified objects, visual metaphors | AI-generated or manually authored 2D illustration; transparent PNG/WebP or SVG |
| Hand-drawn annotation | Relationships, emphasis, routes, sequence, cause/effect, highlights | Original SVG paths |
| Data/map graphic | Verified data, geography, trade routes, comparisons and processes | Source-backed data + editable SVG/vector layers |

Choose the most truthful medium for the subject. Do not use AI merely because an image is needed; first check whether a reusable approved asset or a suitable documentary source already exists.

## 4. Premium visual treatment

### Documentary cutouts
- Use a clear subject with a strong silhouette and enough resolution for 1080p composition.
- Prefer natural photographic lighting and realistic proportions.
- Remove the background cleanly; inspect hair, fingers, transparent edges, wheels, rigging and other fine details.
- Do not distort faces, uniforms, flags, products, logos or recognizable real-world details.
- Keep photographic subjects photographic. Do not mix a photoreal person with a toy-like 3D object unless the art direction explicitly calls for that contrast.
- Use subtle shadow/edge treatment at composition time where supported; do not bake heavy shadows into the source asset.

### Editorial illustrations
- Use premium 2D editorial illustration, not generic clip-art or basic icon packs.
- Use clear silhouettes, considered proportions, purposeful poses and a consistent perspective within a scene.
- Use restrained organic linework and subtle shading/texture. Avoid excessive gradients, glossy 3D, anime, chibi and childish cartoon styling.
- Keep illustration detail appropriate to its on-screen size. Tiny ornamental detail that disappears at 1080p should not be generated.
- Generate isolated subjects or small coherent groups on transparent/simple backgrounds whenever possible.

### Hand-drawn annotations
- Use one consistent family of stroke shapes, end caps, line weight and imperfect-but-controlled curves.
- Keep annotations purposeful: point, connect, circle, underline, reveal or explain.
- Prefer SVG paths so the Remotion engine can animate them.
- Avoid random doodles, decorative scribbles and inconsistent stock icon styles.

## 5. Composition and hierarchy

Use an editorial collage rather than a standard slide layout.

- **Hero visual:** one primary subject or visual metaphor that carries the scene's meaning.
- **Supporting visuals:** usually 1–4 elements such as a flag, object, map, product, label or secondary cutout.
- **Annotations:** only the marks needed to explain a relationship or direct attention.
- **Negative space:** leave breathing room around the hero and important text.
- **Layering:** use controlled overlap and depth; do not overlap important faces, labels or data.
- **Scale:** use meaningful size contrast to establish hierarchy, not arbitrary decoration.
- **Asymmetry:** prefer a balanced editorial composition over identical card columns or a rigid title/image split.
- **Reading order:** the viewer should understand what to look at first, second and third without searching.

Do not force every scene to contain all three asset families. A strong documentary scene may use one photo plus a drawn annotation; another scene may be mostly illustration; a data scene may be mostly SVG.

## 6. Channel tokens

The current engine exposes a fixed palette. Until an approved engine update changes those tokens, use only these values:

| Token | Current value | Intended role |
|---|---|---|
| `ink` | `#171717` | Main linework and primary text |
| `secondary` | `#334155` | Secondary text and supporting marks |
| `red` | `#D62828` | Main emphasis and warning |
| `navy` | `#172554` | Institutional/structural emphasis |
| `yellow` | `#F4C542` | Highlight and focal accent |
| `blue` | `#2563EB` | Secondary emphasis and links |
| `white` | `#FFFFFF` | Canvas and clean negative space |
| `paper` | `#FFFFFF` | Current paper/background token |

Do not introduce a per-video palette or write arbitrary hex colors into storyboard JSON. A warmer off-white canvas or revised palette is a future engine-level design decision, not a per-job workaround.

## 7. Typography

- Use the existing registered typography tokens only.
- Primary display/headline text must remain highly legible at 1080p.
- Handwritten text is for short annotations, not paragraphs.
- Do not ask image-generation tools to render important text. Add text as editable Remotion layers.
- Keep names, dates, numbers, currencies and units editable and fact-checked.

## 8. Image-generation rules

Before generating an image, write an asset brief. Prompts should specify:
- subject and action;
- camera/view angle and composition;
- visual family (documentary photo is not interchangeable with illustration);
- illustration treatment where applicable;
- desired crop, silhouette and negative space;
- background/alpha requirement;
- palette constraints;
- elements to exclude;
- intended on-screen role and approximate size.

Generate one subject/asset at a time unless the brief explicitly requires a coherent multi-object illustration. Do not generate a complete scene, collage, slide, poster, chart with labels or image containing important text.

Use a style reference only when it is approved for the project and the image provider supports it. Do not claim consistent character/style reproduction unless the output has been visually checked.

## 9. Reference use

`assets/reference-board/` contains the curated 16-reference board, machine-readable manifest and three frames from the user-provided target video. The target-video frames are the closest benchmark for the channel look; external examples are secondary references for specific attributes only.

The external references are approved for **style study only**. They are not production assets and their reuse rights are not cleared. Do not copy exact compositions, characters, logos or proprietary artwork. Production assets need their own source/license record and QA approval. Read `assets/reference-board/README.md` and `reference-manifest.json` before planning any new visual package.

## 10. Definition of done

A visual package is ready for Remotion only when:
- each required asset has a brief and a recorded source/method;
- documentary and generated assets are clearly distinguished;
- asset files pass technical and visual QA;
- scene-level composition is coherent and on-brand;
- approved assets are identifiable in the manifest;
- the asset handoff identifies which elements should be drawn, revealed, moved or held;
- no unapproved, rejected or rights-unclear asset is included in the render set.
