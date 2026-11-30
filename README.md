# Fiberlog · Interactive Fielding Assessment

Three-viewpoint interactive 360° training recreation inspired by E 21st Street,
Hialeah, near **25.8415426, -80.2650244**. The user accepted recreated imagery.
The illustrations are not a survey or a verified inventory of the real street.
The separate Real Location Reference preserves the official Google embed.

## Student experience

- Drag to rotate; click route arrows or Previous / Next to travel between five viewpoints.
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
All five viewpoints must have loaded and all four latest question answers must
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
viewpoints. Navigation is intentionally limited to five illustrative viewpoints.

## Development

Buildless HTML/JS. `node --test tests/*.test.cjs` runs tracking, assessment,
projection and ZIP tests. Build a SCORM package with:
`python scripts/build-scorm.py /absolute/path/Fiberlog_OSP_SCORM12.zip`.

## Separación del visor y la interfaz

El recorrido 360° se carga en `simulator/index.html`, dentro de un iframe del
mismo paquete. Tiene su propio documento, motor y estilos. Los cambios de CSS
del visor no se propagan a la interfaz general.

| Área | Archivos |
| --- | --- |
| Pantallas, preguntas y presentación general | `interface/app.js`, `interface/styles.css` |
| Escenas y posiciones de los marcadores | `simulator/route-data.js` |
| Navegación, cámara y controles del recorrido | `simulator/route.js` |
| Proyección 360° | `simulator/panorama.js` |
| Apariencia del visor | `simulator/styles.css` |
| Comunicación entre interfaz y visor | `simulator/bridge.js`, `simulator/module.js`, `simulator/protocol.js` |
| Álbum, rúbrica y comunicación con el LMS | `photo-album.js`, `assessment.js`, `tracking.js` |

La interfaz conserva SCORM, los intentos, el álbum y la evaluación. El visor
comunica visitas, orientación, selección de activos y capturas mediante
`postMessage`, validando origen, ventana, canal y formato. No recibe identidad
del alumno ni respuestas correctas, ni publica notas. El iframe separa DOM y
CSS de código propio y confiable; no es una barrera contra código malicioso
del mismo origen.

Para probar, servir la raíz del proyecto mediante HTTP local (por ejemplo,
Live Server en VS Code). Abrir `index.html`; el módulo necesita esa interfaz.
Publicar juntas las carpetas `interface/` y `simulator/` y conservar sus rutas.
El constructor SCORM incluye ambas. Los IDs, la revisión de preguntas y las
claves de almacenamiento permanecen iguales. La integración se probó en el
navegador y con pruebas automatizadas; debe validarse también con un alumno
de prueba en el portal TalentLMS antes de sustituir una evaluación en uso.


## Revisión del documento de observaciones — 30 de noviembre de 2026

- Interfaz, preguntas, álbum y reportes en español, conservando terminología técnica inglesa. Los textos canónicos de seguimiento y sus índices de respuesta permanecen iguales; se conserva la revisión SCORM y el historial de intentos.
- Tramo de referencia: inicio `25.8415426, -80.2650244`; final `25.841381830009166, -80.26737670529684`. Los tres puntos son posiciones ilustrativas, no capturas georreferenciadas ni un levantamiento de los activos reales.
- Panoramas reemplazados, con ancho vial visual revisado y conjunto Telco inferior (cable, Splice Closure, Slack Storage y Riser) visible en los tres puntos. Marcador 8 recalibrado sobre el cable inferior.
- Imágenes de panorama conservadas a su resolución nativa real, **1774 × 887**, con WebP sin pérdida. No se presentan como 4K ni se amplían los archivos artificialmente. La resolución limita el detalle visible al acercar; las cámaras de detalle mantienen su límite de muestreo nativo.
- Se conservan las preguntas, los IDs, los criterios de aprobación, el álbum y la exportación. Las notas y fotografías ya guardadas por el alumno no se traducen ni modifican.


## Segundo documento de observaciones — navegación

La referencia vigente del tramo es inicio `25.841543, -80.265024` y final `25.841328, -80.267295`; sustituye los extremos anteriores. Se conserva el formato integrado con cámara, álbum, preguntas y evaluación.

El visor reutiliza un contexto gráfico y las imágenes decodificadas, precarga el siguiente punto y rechaza cargas tardías para no mostrar ni fotografiar el punto equivocado. El zoom inicial y al cambiar de punto es 80%, con límite superior de 105%.

**Corrección visual del recorrido interactivo (30-11-2026):** se reemplazaron los tres fondos ilustrados para que la vista posterior continúe por la calzada, eliminando el encuentro de cercas y aceras en V. Los marcadores se recalibraron sobre las nuevas imágenes. El visor suaviza únicamente una franja de 2,88° a cada lado del cierre del panorama para reducir diferencias residuales de color; no se modifica la resolución nativa ni se altera la evaluación, los resultados o el álbum.

**Límite del material:** estos fondos siguen siendo recreaciones generadas, no fotografías ni un levantamiento verificado del tramo real. La corrección del cierre no certifica continuidad geométrica métrica entre posiciones ni añade detalle óptico al zoom. La referencia de Google Street View permanece sin cambios.

## Panel derecho de controles

La interfaz de escritorio presenta el visor a la izquierda y el panel de controles
 a la derecha, tanto en Fielding como en la referencia real. Navegación, zoom,
cámara, álbum, activos, preguntas y resultados se agrupan en el panel. El panel completo puede
desplazarse sin mover el visor; sus secciones no se comprimen ni recortan los botones. En pantallas estrechas el
panel se coloca debajo para conservar controles legibles.

El visor aislado recibe únicamente comandos de navegación admitidos por
`simulator/protocol.js`; comunica su orientación para sincronizar botones y zoom.
Las flechas y marcadores espaciales permanecen sobre la escena. El iframe de
Google conserva sus controles nativos. No cambian imágenes, evaluación ni SCORM.

Five-point update: two new didactic panoramas add Pad-Mounted Transformer, Telco Pedestal and Telco Handhole. Original visits migrate from indices 0/1/2 to 0/2/4. The album and four existing questions remain available; new submissions require all five visits. Asset positions are illustrative, not verified utility locations.
