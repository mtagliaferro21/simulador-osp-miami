# Independent 360° continuity pilot

One geometrically coherent, procedurally modelled street scene inspired by the training location in Hialeah (25.8415426, -80.2650244). This is **not photographic evidence or a surveyed inventory of E 21st Street**. Building positions and assets are fictional.

The pilot does not import assessment, SCORM, locale or photo-album modules, nor read/write course storage. Captures remain in memory until the tab closes; JPEG download is available. The existing five-point simulator is unchanged.

`source/scene.py` creates all geometry and exports panorama.jpg plus asset anchors from the same camera. Blender 4.3.2, Cycles. Generated asphalt texture is a material, not a Google image. Rebuild from repository root:

    blender -b --python pilot/source/scene.py -- 8192 64

The saved temporary .blend file can be rerendered without rebuilding geometry. Equirectangular projection is viewed through the existing panorama renderer with no supplemental image overlays or seam feathering. Controls use a restrained field of view and limited zoom; increasing image dimensions alone does not guarantee photographic realism.

This first point is for visual review before considering replacement of the published route. It has no grading or certificate workflow.

Visual limitation: this procedural pilot prioritizes continuous geometry. Architecture and vegetation remain simplified rendered models; it is not a photorealistic replacement for the current route. Acceptance of appearance is still pending.
