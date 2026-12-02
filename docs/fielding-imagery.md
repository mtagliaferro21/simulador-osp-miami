# Fielding route imagery

## 2026-12-02 visual revision

The five training panoramas now have distinct street scenes: a hydrant frontage,
a transformer pole, an intersection approach, a drain beyond the crossing, and
the final residential block. They use muted vegetation, weathered pavement and
modest homes inspired by the user's E 21st Street, Hialeah screenshots.
The supplied `PUNTOS(2).txt` embeds and `SIMULADOR.rar`
screenshots are visual references, not source panoramas stitched into the viewer.

The assets are generated educational recreations. They do not establish the
existence, ownership, precise location or underground connections of actual
utilities near 25.841543, -80.265024. The original interaction model, asset IDs,
assessment, saved progress, sidebar and photo album remain in place.

| Viewer stop | Asset | Neighborhood appearance reference |
| --- | --- | --- |
| 1 | route-1.webp | User point 1 |
| 2 | route-4.webp | User point 2 |
| 3 | route-2.webp | User point 3 |
| 4 | route-5.webp | User point 6 |
| 5 | route-3.webp | User point 7 |

These are appearance references, not surveyed one-to-one viewpoint mappings.
The five scenes are separate generated panoramas, not a photogrammetrically
continuous reconstruction. Objects are distributed between stops, with hotspots
and initial viewing directions aligned to each replacement. Stable asset IDs
are explicitly retained. AE/UG focus can move to the nearest stop containing
that instructional object. Captured photos retain their own pixels and source
version.

Native image dimensions are 1774 × 887. Lossless WebP encoding preserves those
pixels; no upscaling was used and no 4K or survey-accuracy claim is made. The
visual revision improves photographic appearance, not native spatial detail.
High zoom still reveals the source's resolution and generated geometry limits.

Sidebar commands now call navigation directly rather than simulating a click
on a projected in-scene arrow. The reported failure was not reproduced in the
published version during our browser check; this change removes that dependency.

Validation: 37 automated project checks passed, including five-stop forward/back
navigation without projected arrow elements, boundary clamping, rapid commands,
stale image completion, focus and disposal. Browser checks covered 1→5→1 with
distinct scenes, AE focus and capture into the existing album form. SCORM
packaging includes the same five revised assets.
