# Fiberlog OSP — Registro de respuestas en TalentLMS

## Ubicación real incorporada — 30 de noviembre de 2026

La entrada abre Google Street View en E 21st Street, Hialeah, cerca del punto seleccionado **25.8415426, -80.2650244**. El panorama de inicio corresponde a la captura de diciembre de 2022 identificada por Google como 859 E 21st St, aproximadamente 13 m del punto. Se puede girar, ampliar y avanzar con los controles de Google. **Return to Start** vuelve al inicio.

Esta vista requiere internet y que el entorno permita insertar Google Maps. Si no carga, **Open in Google Maps** abre la misma ubicación en otra pestaña. El ZIP contiene las escenas ilustradas y preguntas; las imágenes reales de Google se cargan desde su visor oficial y no se distribuyen dentro del paquete.

Las cuatro preguntas conservan su contenido e identificadores. Se presentan explícitamente como ejemplos ilustrativos, sin atribuir sus utilidades a E 21st Street. Los botones de preguntas abren ejercicios separados; no son marcadores georreferenciados sobre las utilidades de Google. La navegación nativa puede salir de la cuadra si el participante sigue otros enlaces del panorama.

## Configuración de esta versión

- Cuatro preguntas de inspección; interfaz en inglés técnico.
- Práctica con reintentos ilimitados. No hay mínimo de aprobación ni límite de tiempo.
- Un intento se cuenta al pulsar **Check Answer**. Cambiar una opción o pulsar **Try Again** no cuenta.
- La nota enviada a TalentLMS es el porcentaje de aciertos en la PRIMERA respuesta de cada pregunta. Las preguntas sin contestar cuentan como cero.
- La nota de las respuestas más recientes se muestra por separado en **View Results** y en el CSV. No sustituye la nota inicial.
- La actividad pasa a **completed** cuando las cuatro preguntas tienen al menos una respuesta, aunque haya errores. Completado no significa aprobado.
- **Review Route** conserva los registros. Volver a entrar en la misma actividad reanuda el progreso si TalentLMS conserva sus datos SCORM.
- Cada error y acierto se conserva. Un reintento no sustituye la respuesta anterior en el historial de interacciones.

## Instalación

1. Entra en el curso de TalentLMS con permisos para editar contenido.
2. Añade una unidad SCORM y carga **Fiberlog_OSP_SCORM12.zip** completo, sin descomprimir. La ruta habitual es **Add > SCORM | xAPI | cmi5**; la etiqueta puede variar con la interfaz.
3. Lanza la unidad desde el curso con un participante de prueba. No uses un enlace a GitHub ni a Figma para esta prueba.
4. En DR-01, envía dos respuestas incorrectas y luego la correcta usando **Try Again**. Comprueba: Attempts 3, Correct 1, Incorrect 2. La nota inicial sigue siendo 0 % si las otras preguntas siguen sin responder.
5. Sal normalmente y vuelve a entrar. Los contadores deben mantenerse. Contesta las otras preguntas y comprueba la finalización.
6. Comprueba los resultados con una cuenta que tenga permiso de reportes: **Reports > Learning activities > [unidad SCORM] > Users > View attempt**. **Analysis** permite revisar las interacciones.
7. Confirma que el reporte muestra los envíos individuales y los contadores de abajo antes de asignar la unidad a participantes reales.

El paquete se ha probado con un adaptador SCORM de prueba. La visualización final de las interacciones y el comportamiento al relanzar una actividad completada deben verificarse en tu portal. El permiso de acceso a los reportes depende del rol configurado en TalentLMS.

## Qué recibe el instructor

Las primeras doce interacciones son contadores numéricos, con resultado **neutral** y peso cero. Se actualizan conservando su posición. TalentLMS puede mostrar números de pregunta en lugar de nuestros identificadores:

| Número de interacción en pantalla | Identificador | Contenido |
| --- | --- | --- |
| 1 | DR-01__ATTEMPTS | Total de envíos — Storm Drain Inlet |
| 2 | DR-01__CORRECT | Aciertos — Storm Drain Inlet |
| 3 | DR-01__INCORRECT | Errores — Storm Drain Inlet |
| 4 | HH-01__ATTEMPTS | Total de envíos — Potential Handhole |
| 5 | HH-01__CORRECT | Aciertos — Potential Handhole |
| 6 | HH-01__INCORRECT | Errores — Potential Handhole |
| 7 | TR-01__ATTEMPTS | Total de envíos — Tree |
| 8 | TR-01__CORRECT | Aciertos — Tree |
| 9 | TR-01__INCORRECT | Errores — Tree |
| 10 | LT-01__ATTEMPTS | Total de envíos — Streetlight Pole |
| 11 | LT-01__CORRECT | Aciertos — Streetlight Pole |
| 12 | LT-01__INCORRECT | Errores — Streetlight Pole |

A partir de la interacción 13, cada envío crea una fila nueva con Question ID, número de reintento y fecha UTC en su identificador. Incluye opción elegida A/B/C, respuesta correcta, resultado correct/wrong y tiempo desde que se abrió la pregunta o se pulsó Try Again. Ese tiempo incluye pausas con la página abierta y no mide atención. El LMS puede agrupar estos registros de forma diferente en su interfaz; no se promete una tabla personalizada nativa con idéntico diseño al simulador.

No confundir **intento de lanzamiento de la unidad** (terminología del LMS) con **envío de una respuesta**. Esta versión cuenta los envíos por pregunta dentro del progreso conservado de la unidad.

## Clave de preguntas

| ID | Pregunta | A | B | C | Correcta |
| --- | --- | --- | --- | --- | --- |
| DR-01 | What information is needed to assess an underground crossing near this inlet? | The approximate location of the grate. | The pipe alignment, dimensions, and invert elevations. | The visible pavement width. | B |
| HH-01 | How should this structure be recorded in the preliminary asset inventory? | Telco handhole with available capacity. | Authorized OSP connection point. | Potential handhole. Verify the utility type, asset ID, and owner. | C |
| TR-01 | What should you verify before laying out an excavation next to the tree? | The tree protection zone and applicable requirements. | The visible trunk diameter alone. | The distance to the edge of the canopy’s shadow. | A |
| LT-01 | What evidence is needed before considering this pole for an OSP attachment? | A photograph of the luminaire. | The asset ID, owner, technical requirements, and attachment authorization. | The pole’s proximity to the preliminary route. | B |

## CSV y conservación

**View Results > Download Results CSV** descarga los totales del participante por pregunta: nombre/ID recibidos del LMS, envíos, aciertos, errores, primera y última respuesta, fechas UTC y ambas notas. Es un resumen acumulado, no el historial completo de cada envío. El historial individual se registra en SCORM.

En GitHub Pages solo existe práctica anónima, conservada en sessionStorage cuando el navegador lo permite. No se crea un reporte central para instructores. No se envían nombres ni respuestas a GitHub. En el paquete SCORM, los datos se guardan mediante la API del LMS; si no está disponible, se bloquea el envío para evitar presentar resultados como registrados.

Un error al guardar muestra **Retry Saving**. Mantén la actividad abierta hasta obtener confirmación. Los reenvíos de guardado reutilizan las mismas filas y no suman otro intento. Un cierre forzado durante un fallo de comunicación puede perder cambios no confirmados. Evita abrir simultáneamente la misma unidad en varias pestañas.

El modo review/browse del LMS permite consultar resultados, pero no añadir respuestas. Si el LMS crea un nuevo intento o un administrador borra el progreso SCORM, empieza otro registro; no se agregan automáticamente intentos de lanzamiento independientes. Cambiar las preguntas requiere gestionar una nueva versión de la actividad, sin mezclar respuestas de versiones diferentes.

El ZIP contiene las imágenes y scripts. No necesita claves, bases de datos externas ni acceso a Figma. Los cambios publicados en GitHub no reemplazan automáticamente un ZIP ya cargado en TalentLMS: habrá que generar y subir la nueva versión. Prueba una copia de la unidad antes de reemplazar contenido con resultados existentes.

## Fuentes de referencia

- https://help.talentlms.com/hc/en-us/articles/9652241996188-How-to-get-reports-on-individual-questions-in-SCORM-1-2-activities-in-TalentLMS
- https://help.talentlms.com/hc/en-us/articles/9652244276892-How-to-generate-reports-on-your-SCORM-xAPI-and-cmi5-content

### Vista real ampliada y evidencia — 30-11-2026

La navegación principal utiliza exclusivamente el visor oficial de Google Street View de E 21st Street, cerca de 25.8415426, -80.2650244. Se retiraron del recorrido las tres panorámicas generadas, sus uniones y los marcadores que situaban utilidades inventadas sobre la calle. Los enlaces anteriores con `?view=practice` también abren la vista real.

El visor ocupa el ancho disponible y la mayor parte de la altura de la ventana. **Expand Viewer** oculta temporalmente la cabecera y maximiza el espacio del recorrido dentro de la ventana; **Exit Expanded View** lo revierte. Google conserva sus controles de pantalla completa, movimiento, giro y zoom. No se descargan ni redistribuyen sus imágenes y no se promete un zoom ilimitado sin pérdida de detalle.

**Utilities & Questions** abre un panel con observaciones visuales cerca de 833 E 21st St, un paso hacia el oeste desde el panorama inicial. Hay postes, un equipo con apariencia de transformador, cableado aéreo con herrajes, alumbrado y vegetación. La identificación de fibra, los propietarios, la capacidad y las redes UG no se deducen de la apariencia. Water, Sanitary Sewer, Stormwater, Gas y handholes/riser quedan como no confirmados en la revisión; esto no significa que estén ausentes. El panel no es un inventario completo ni se sincroniza con la posición actual del visor.

Las cuatro preguntas conservan IDs, opciones, respuestas y registro de intentos. Sus imágenes se mantienen como **ejemplos didácticos explícitamente separados de la calle real**. Al abrir una pregunta o el panel y regresar, se conserva la posición de Google durante la sesión. El ZIP contiene solo las tres imágenes de referencia que usan estas preguntas; las panorámicas generadas ya no se incluyen.

La captura inicial corresponde a 859 E 21st St, diciembre de 2022, aproximadamente 13 m del punto seleccionado. La fecha de la captura de referencia en 833 E 21st St no se verificó. La fecha de revisión visual no equivale a una visita de campo ni a la fecha de las imágenes. Para un inventario real completo y vigente se necesitan información de campo y registros de las utilidades.

Actualice el ZIP de la unidad TalentLMS para incorporar los cambios; publicar en GitHub no reemplaza un paquete ya cargado.
