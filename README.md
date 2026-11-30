# Fiberlog OSP simulator

Static 360-degree teaching simulation with five viewpoints, interactive utility markers and inspection questions. Published through GitHub Pages.

## Real location — E 21st Street, Hialeah

The default entry is now the official Google Street View embed near the author-selected coordinates **25.8415426, -80.2650244**. The nearest inspected panorama is labeled **859 E 21st St, Hialeah**, captured **December 2022**, at 25.84149807558195, -80.26490696097365 (about 13 m away). The embed code was obtained from Maps' Share > Embed a map on 2026-11-30. See `site-location.js` for provenance and the exact viewer URL. Google serves the imagery with its controls and attribution; no Google imagery is downloaded into this repository or the SCORM ZIP.

Users can rotate, zoom and move with the embedded Street View controls. Return to Start restores the initial panorama. Internet and access to Google Maps are required; the external link is available if a course environment blocks embedded Maps. Navigation is Google's connected panorama network and is not restricted by this application to a single block. The chosen route instruction is to follow E 21st Street.

Existing generated scenes remain under **Illustrated Exercises**, clearly labeled. Their assets and the four practice questions are not a verified inventory of this real location. Custom hotspot placement inside Google's cross-origin embed is not supported; a Maps JavaScript API integration or licensed/local 360-degree imagery would be needed to implement verified custom on-panorama markers. The question identifiers and answer key remain unchanged, preserving the existing tracking revision.

## Image rendering

The complete panoramas remain available as the background. Twenty-one independently projected detail images improve the street, curbside assets and overhead pole views. They retain their native 1774 × 887 samples instead of being enlarged and resampled into a single panorama. `photo-details.js` records their original camera poses; both WebGL and the software fallback project them with bilinear sampling and feathered boundaries.

The overview also uses renewed imagery. These are generated educational recreations, not photographs of verified Miami-Dade assets. Peripheral areas retain the original imagery; strong zoom can still reveal limited source detail. Field photography would be required for a fully photographic, site-accurate survey.

GPU rendering supports device pixel ratio up to 2, a 3840-pixel width and a six-million-pixel frame budget. The software fallback reduces resolution while dragging and restores it when stationary.

## Validation

Run `node tests/panorama.test.cjs`. Preview `index.html` with a static web server. Changes to the published files retain the existing simulator URL.

## Learner response tracking

`tracking.js` records each Check Answer submission, preserves first and latest answers, counts correct/incorrect attempts, and supports Try Again without erasing history. View Results displays totals and exports a CSV. Public GitHub Pages runs anonymous tab-local practice; it does not report learner data to instructors.

Build the TalentLMS package with `python3 scripts/build-scorm.py ../deliverables/Fiberlog_OSP_SCORM12.zip`. Upload the ZIP as a SCORM 1.2 unit, not as a web link. See [SCORM_GUIDE.md](SCORM_GUIDE.md) for setup, reporting fields, question mapping, and the required portal acceptance check.

The single-SCO package requires an LMS API and obtains learner identity from it. It commits after each answer, stores compact cumulative state in suspend_data, and appends a unique choice interaction for every submission. Twelve zero-weight neutral numeric interactions provide per-question counters. First-answer score is reported as raw score; completion requires all four questions to be answered at least once. This is unlimited practice, with no pass/fail threshold. LMS review/browse is read-only. Pending save retries reuse existing interaction indices. No learner records or credentials are published in this repository.

Run `node --test tests/tracking.test.cjs tests/panorama.test.cjs`. Tracking tests cover retries, failed commits/partial writes, resume, review mode, scores, completion, concurrent-tab detection, CSV escaping, and the SCORM 1.2 suspend-data budget. The native TalentLMS report layout must still be tested in the target portal. SCORM ZIP updates require re-uploading the package; they do not inherit GitHub Pages deployments.

## Hialeah illustrated UG / AE exercise — 2026-11-30

The real E 21st Street panorama remains the entry point. Illustrated Exercises now uses a generated recreation inspired by the supplied Hialeah reference near 25.8415426, -80.2650244. It is not a surveyed asset inventory or a Google photograph. Added fiber hardware and utility classifications must not be interpreted as verified conditions at that coordinate.

Five losslessly encoded WebP images (1672 × 941, no upscaling) show the overall street, aerial fiber detail, pole riser/access structure, storm inlet and tree/streetlight. Interactive cards cover Water, Sanitary Sewer, Stormwater, Power, Telco, fiber splice closure, slack storage and AE-to-UG transition. Underground routes are not drawn as visible or confirmed. Image inspection uses a rectilinear pan/zoom viewer; genuine 360° navigation stays in the real Street View tab.

The four graded question IDs, answer choices and scoring remain unchanged. The new asset cards are explanatory, not additional graded questions. The SCORM builder includes only active assets, reducing download size; legacy panorama assets remain in the repository but are not used by the current exercise.

## Integrated 360° route and native-detail zoom — 2026-11-30

A shared mode bar connects the real 360° Street Route, Illustrated Exercises and UG / AE Close-ups. The Google iframe stays mounted while hidden so inspecting a question or illustration does not reset the learner's current street position or view. Only Return to Start deliberately reloads the starting panorama. Drag to rotate, click the native street arrows to move in either direction, and use the mouse wheel or native +/− controls to zoom.

Illustrated images remain flat inspection photographs. Their fitted size and zoom cap account for natural image width, displayed width and device-pixel ratio, preventing enlargement beyond available source pixels. The real Google viewer controls its own imagery resolution and loading; the application cannot guarantee sharpness at every zoom level or during tile downloads.


### Simplificación solicitada — 30-11-2026

Se eliminó la sección UG / AE Close-ups, incluido su visor, navegación Previous / Next y controles de zoom. Permanecen 360° Street Route e Illustrated Exercises, con sus fichas de utilidades, imágenes de detalle y las cuatro preguntas con registro de intentos. El movimiento y zoom del recorrido real siguen disponibles en Street View. Esta nota sustituye las instrucciones anteriores de acceso a UG / AE Close-ups.
