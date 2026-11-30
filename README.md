# Fiberlog OSP — real street inspection

Static training site on GitHub Pages with a SCORM 1.2 package for TalentLMS.

## Current experience

The main route uses only the original Google Street View embed for E 21st Street, Hialeah, near **25.8415426, -80.2650244**. `site-location.js` retains the inspected starting panorama, 859 E 21st St, December 2022, about 13 m from the selected point. Google serves the imagery, attribution, drag, street navigation and zoom. No imagery is downloaded or repackaged. Network access to Google is required; quality is limited by the capture and available resolution.

The viewer fills the available width and most of the viewport height. **Expand Viewer** hides the surrounding header to maximize the viewing area; **Exit Expanded View** restores it. The Google fullscreen control remains available. **Utilities & Questions** opens an optional evidence panel. Its state changes and opening a question do not recreate the iframe or reset the current route. Existing `?view=practice` links open this same real route.

## Observations, not an invented inventory

`site-observations.js` records a visual review near **833 E 21st St**, panorama `DTUFlRTiVORQ0FGZtSjORQ`, one westward Street View step from the start. The review identifies visible wooden poles, equipment consistent with a pole-mounted transformer, lower cables/inline hardware, streetlights and vegetation. The capture date at that reference point is unknown. Review date is not capture date or field verification.

Fiber versus copper/coax, ownership, capacity and buried networks are unconfirmed. Water, Sanitary Sewer, Stormwater, Gas and UG access structures are explicitly pending verification; this does not establish absence. Observations refer to a fixed reference view, not the current moving camera. This is not a complete/current asset survey. Field identification and utility records are required for that.

The generated 360 route and its placed utility markers have been removed from the active page. Legacy panorama scripts/images remain in Git history/the checkout but are neither loaded nor packaged. Three rectilinear images remain only in clearly labeled reference questions; they are not photographs of verified assets at this site.

## Tracking and packaging

Four question IDs, choice texts and answer keys are unchanged. `tracking.js` preserves correct/incorrect submissions, first/latest answers, completion and retry history. GitHub Pages runs anonymous tab-local practice, not centralized instructor reporting. The SCORM package requires an LMS API. See [SCORM_GUIDE.md](SCORM_GUIDE.md) for the target-portal acceptance check and reporting behavior.

```sh
node --test tests/*.test.cjs
node --check site-observations.js
python3 scripts/build-scorm.py ../deliverables/Fiberlog_OSP_SCORM12.zip
```

Browser QA: enlarged viewport, expansion/exit, native street navigation, evidence card, question access and return preserving the panorama. The build validates manifest references and ZIP integrity. GitHub updates do not replace an existing TalentLMS SCORM ZIP.
