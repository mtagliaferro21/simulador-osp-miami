# Fiberlog · Interactive Fielding Assessment

Three-viewpoint interactive 360° training recreation inspired by E 21st Street,
Hialeah, near **25.8415426, -80.2650244**. The user accepted recreated imagery.
The illustrations are not a survey or a verified inventory of the real street.
The separate Real Location Reference preserves the official Google embed.

## Student experience

- Drag to rotate; click route arrows or Previous / Next to travel between three viewpoints.
- Mouse wheel and +/- control zoom; Expand Viewer increases working space.
- Select a utility to inspect its card. The AE fiber closure, access cover and
  storm inlet cards include Open Detail Camera.
- Take Photo saves exactly the rendered panorama orientation, without markers.
- Detail Camera uses the original rectilinear images and caps zoom at 1:1 source
  sampling. Drag or use arrow keys to frame, then Take Detail Photo.
- Identify the utility, installation and photo/asset ID; record observations and
  information requiring verification. Review/delete draft photos in Photo Album.
- Export Album downloads a ZIP with standalone Album.html, JPEGs, metadata and
  question response CSV. Album.html prints to PDF without external dependencies.

## Automatic assessment

Six accepted photos: context + detail of each of the three target utilities.
All three viewpoints must have loaded and all four latest question answers must
be correct. The initial mastery threshold is 100% of these mandatory items.
Checks: known target framing and margins, detail subject size, native sampling,
correct category/installation, and minimum completed documentation fields.
The checks do not semantically interpret free text, perform AI photographic
quality analysis or certify real-world practical competence.

SCORM reports incomplete until submission, failed for an incomplete rubric,
and passed only when all requirements pass. Attempts and first/latest question
results remain available. A successful pass locks further edits. Read-only LMS
launches cannot create photos or results. Browser-only practice issues no certificate.
See SCORM_GUIDE.md for TalentLMS certificate and album-delivery configuration.

## Data and image limits

Album images are in IndexedDB scoped by LMS learner ID or anonymous practice.
They do not sync across devices and are not uploaded to GitHub or stored as
SCORM suspend_data. Export before clearing browser data. The compact assessment
and question history are stored through SCORM; a separate TalentLMS file
assignment is needed for instructor access to the actual album ZIP.

Existing panoramas are 1774×887; source detail images are 1672×941. This update
adds a native-resolution detail camera, not new source photography or invented
high-resolution pixels. Spherical image geometry can vary between recreated
viewpoints. Navigation is intentionally limited to three illustrative viewpoints.

## Development

Buildless HTML/JS. `node --test tests/*.test.cjs` runs tracking, assessment,
projection and ZIP tests. Build a SCORM package with:
`python scripts/build-scorm.py /absolute/path/Fiberlog_OSP_SCORM12.zip`.
