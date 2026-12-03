# Fielding route imagery

## 2026-12-03 second Word review — partial corrections

Source: `simulacion.docx`, 26 annotated screenshots. This revision changes six
image assets, not the approved UI, five-stop sequence, album, questions or scoring.

- Stops 1–3: removed the incorrect spans across/to metal streetlights and routed
  Power/Telco along the wooden utility pole line on the same sidewalk.
- Stop 2 rear view: corrected the wooden-pole connections and modestly widened
  the distant travel lanes.
- Stop 3 rear view: moved the wooden pole line from the right to the left sidewalk,
  as specifically marked in the Word.
- Stop 4 rear view: replaced malformed signal heads with three-lens heads showing
  one illuminated indication each.

**Still open:** global sharpness, straight/continuous curbs through every viewing
angle, rear-overlay boundaries, and the distorted spans at stops 4 and 5. Native
full-panorama dimensions are still 1774 × 887; rear views are 1536 × 1024. No
resolution increase or seam-free result is claimed. Two candidate regenerations
were rejected because they changed the intersection or worsened conductor
curvature after spherical projection. Those candidates are not deployed.

The new prompts were precise object edits: remove wires from streetlights and
connect same-side wooden poles; move the third rear-view pole line left; correct
fourth rear-view signal heads. Built-in image editing produced these six assets;
lossless WebP conversion preserves their native pixels. Perspective overlays
were not expanded because independent generated views introduce new mismatches.

This batch does not satisfy full photographic/geometry acceptance for the final
assessment. Closing the remaining items requires a coherent, higher-resolution
360 source (captured or rendered from one consistent scene), not further local
image sharpening or unregistered overlay images. Existing generated imagery must
remain identified as an educational recreation, not a verified field inventory.

## 2026-12-03 Word feedback revision

The five original scene compositions were revised to repair disconnected or
kinked overhead spans, clarify pole hardware and fiber attachments, connect the
third stop's down guy to its pole, continue the fourth stop's wires beyond the
palm, and reduce malformed road markings. The sidebar, five-stop sequence,
asset IDs, questions, album rubric and SCORM scoring are unchanged.

The source longitude interval is calibrated per stop, and hotspot coordinates
use the same transformation. A rectilinear rear-view correction covers the
original wrap seam in each scene. Those five views have 1536 × 1024 native
pixels and are encoded as lossless WebP. The full panorama sources remain
1774 × 887; they are not 4K/8K photographs. The initial horizontal field of view
is reduced from 90 to 80 degrees to limit peripheral stretching.

This is a partial visual improvement, not a geometrically verified street
reconstruction: softness remains outside the rear detail region, and small
transitions or perspective inconsistencies can remain where the corrected rear
view meets the generated panorama. Extreme zoom cannot recover missing source
detail. Do not describe these assets as current field evidence or claim that
every image defect has been eliminated.

Validation covers source-range sampling/reset, late scene loads, five-stop
forward/back navigation, capture into the album, existing grading/tracking and
SCORM inclusion of all five rear-view files. The student interface and stored
assessment identifiers are retained.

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
are explicitly retained. OH/UG focus can move to the nearest stop containing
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
distinct scenes, OH focus and capture into the existing album form. SCORM
packaging includes the same five revised assets.
