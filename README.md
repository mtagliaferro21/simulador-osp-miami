# Fiberlog OSP simulator

Static OSP training simulator published with GitHub Pages. English technical UI and Fiberlog branding; SCORM 1.2 export for TalentLMS.

## Two views

- **360° Street Route**: the existing official Google Street View embed near 25.8415426, -80.2650244 on E 21st Street, Hialeah. See `site-location.js` for provenance. Google serves its imagery and attribution; it is not copied into the repository or ZIP. Internet access is required. The iframe remains mounted when exercises are opened.
- **Illustrated Exercises**: three newly generated full-spherical viewpoints of a straight Hialeah-inspired street. Drag to rotate; click road arrows or Previous / Next to change viewpoint; mouse wheel or +/− to zoom. Look at AE Fiber / UG Access points the camera at the relevant marker. Open directly with `?view=practice`.

Illustrated markers project with the camera and open the existing asset cards. Twelve categories include Stormwater, Water, Sanitary Sewer, Power, Telco fiber cable, splice closure, slack storage, riser and surface access. The expandable Asset Directory & Inspection Questions contains every asset and four graded questions. The removed UG / AE Close-ups tab stays removed; close-up images remain in cards and questions.

## Imagery and quality limits

`photos/hialeah/route-1.webp` through `route-3.webp` are native **1774 × 887** 2:1 generated spherical panoramas, encoded losslessly without resizing. These are not 4K photographs. They illustrate related positions, not a metrically consistent survey; generated geometry can vary. Added fiber and UG assets are not a verified inventory of the actual street. Underground alignments and connectivity require evidence.

`illustrated-route.js` defines calibrated angular anchors, controls and route lifecycle. `panorama.js` renders rectilinear views with WebGL, bilinear sampling and a CPU fallback. No mismatched detail overlays are applied to this route. Source colors are preserved. Zoom is bounded at 90–120%; no claim of unlimited lossless zoom. Detailed asset illustrations are preserved separately. The viewport is centered and capped at 960 CSS pixels to limit enlargement.

Older `panoramas/` and `photo-details.js` assets are retained in the repository for history but are not loaded by this version or included in its SCORM ZIP.

## Learner response tracking

`tracking.js` records each Check Answer submission, correct/incorrect attempt totals, first and latest answers, score and completion. Retries preserve history. Public GitHub Pages is anonymous practice stored in the same browser tab; it is not instructor reporting. The SCORM package requires the LMS API, records interactions and restores progress. No learner records are published in GitHub.

The four question IDs, choices and answer keys remain unchanged. See [SCORM_GUIDE.md](SCORM_GUIDE.md) for grading, instructor reporting and portal acceptance checks. Uploading new source to GitHub does not replace an existing TalentLMS ZIP.

## Validation and packaging

```sh
node --test tests/*.test.cjs
node --check illustrated-route.js
python3 scripts/build-scorm.py ../deliverables/Fiberlog_OSP_SCORM12.zip
```

Browser checks cover panorama loading, forward/back floor arrows, all three viewpoints, drag, wheel zoom, fiber card, question access and return. Existing tracking tests cover resume, retries, failed/partial commits, review mode, CSV and suspend-data limits. The native TalentLMS report layout still requires acceptance testing in the target portal.
