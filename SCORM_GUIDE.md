# Fiberlog · Evaluación final de Fielding

## Qué contiene

Recorrido ilustrativo 360° de cinco puntos inspirado en E 21st Street, Hialeah,
cerca de 25.8415426, -80.2650244. Incluye instalaciones OH y accesos superficiales
UG. Es una recreación didáctica aceptada, no un inventario real certificado.
Conserva las preguntas, los intentos correctos/incorrectos y añade un álbum.

## Actualización del visor independiente

El recorrido está aislado dentro de `simulator/`, con estilos y código propios.
La interfaz general está en `interface/`. El archivo de entrada sigue siendo
`index.html` y únicamente la interfaz principal comunica los resultados a SCORM.
El paquete ZIP incluye el visor: no se debe subir `simulator/index.html` como
una actividad aparte ni extraerlo del ZIP.

Esta reorganización conserva preguntas, reglas de aprobación, IDs y claves del
álbum. Una actualización de GitHub no cambia automáticamente el ZIP ya subido
a TalentLMS. Para actualizar una unidad existente, sustituir su paquete desde
la edición del curso y verificar el comportamiento con un alumno de prueba;
la conservación de progreso también depende de cómo el LMS gestione esa
sustitución. No se modifican desde este proyecto las reglas del certificado.

## Regla de aprobación automática

1. Visitar los cinco puntos del recorrido.
2. Guardar una toma de contexto y otra de detalle de cada objetivo:
   - OH Fiber Splice Closure: Telco / OH.
   - UG Access Cover: Unverified / UG; su apariencia no confirma el servicio.
   - Storm Drain Inlet: Stormwater / UG.
3. Cada fotografía debe cumplir encuadre, márgenes y tamaño del objetivo;
   el detalle usa resolución nativa sin ampliación artificial. Se exige
   identificación y campos de observación y verificación completos.
4. Responder correctamente las cuatro preguntas (última respuesta).
5. En Photo Album, pulsar Evaluate Final Submission.

La nota usa 6 requisitos fotográficos + 4 respuestas. Para aprobar se exige
100%, además del recorrido completo. Si falta un requisito, se permite corregir
la entrega. Los intentos anteriores se conservan. Tras aprobar se bloquean las
ediciones de esta sesión. El resultado pasa a TalentLMS cuando este confirma
LMSCommit; si hay error se ofrece Retry Saving Result.

Las reglas usan geometría del escenario y metadatos de captura. NO hacen análisis
semántico del texto, evaluación de enfoque por IA ni comprobación de competencia
en un levantamiento real. Las notas se comprueban por presencia/longitud; pueden
ser auditadas por el instructor en el álbum. No hay medición de profundidad UG,
clearance, diámetros ni identificación de propietarios a partir de las fotos.

## Instalar como evaluación final

1. En el curso correcto, añadir una unidad nueva SCORM / xAPI / cmi5 y subir
   Fiberlog_OSP_SCORM12.zip completo, sin descomprimirlo. Usar una unidad nueva
   evita heredar la finalización de la antigua práctica.
2. Colocar esa unidad al final del contenido didáctico.
3. Configurar la finalización del curso para exigir todas las unidades
   obligatorias, incluyendo esta evaluación. No usar una regla por porcentaje
   que permita omitirla.
4. En las opciones del curso, asignar la plantilla del certificado de Fielding.
5. Probar con un alumno de prueba: una entrega incompleta debe permanecer sin
   aprobar; al cumplir la rúbrica debe recibirse passed y score.raw=100.
6. Confirmar que el certificado se emite únicamente cuando se cumplen las
   condiciones del curso. Este archivo no cambia por sí solo las opciones del
   portal ni publica cursos. Estas opciones no han sido modificadas desde aquí.

El paquete funciona sin Internet en su recreación; la referencia Google requiere
conexión. Abrir la página de GitHub es práctica anónima, no registra resultados
oficiales ni genera certificados.

## Entrega del álbum al instructor

SCORM 1.2 conserva resultados, no archivos JPEG. El álbum permanece en el
navegador del alumno hasta que lo exporta; no se sube automáticamente al LMS.

- El alumno pulsa Export Album: obtiene un ZIP con Album.html, Photos/*.jpg,
  Photo_Metadata.json y Question_Results.csv.
- Puede abrir Album.html y usar Imprimir > Guardar como PDF.
- Añadir después una unidad Assignment para subir el ZIP o PDF. Si se desea
  conservar aprobación automática, elegir When uploading an answer, no la opción
  que exige calificación manual. Esta unidad archiva la evidencia; la evaluación
  técnica automática corresponde al SCORM anterior.
- Mantener ambas unidades obligatorias para que el certificado espere tanto el
  aprobado como la entrega documental. La carga de archivos no evalúa su contenido.
- Los instructores pueden consultar/descargar la entrega desde el curso o Grading
  Hub. No se debe pedir al alumno que suba el paquete SCORM: ese ZIP es del curso.

Las fotos no se sincronizan entre dispositivos. No borrar datos del navegador
antes de exportar. Si el almacenamiento falla, aparece un aviso; exportar en esa
sesión. Alumnos distintos usan claves de álbum diferentes en el mismo navegador.

## Informes

Las interacciones ID__ATTEMPTS, ID__CORRECT, ID__INCORRECT conservan contadores
por pregunta. Cada respuesta tiene una interacción TRY y tiempo. Las evaluaciones
finales tienen FIELDING_FINAL_TRY_N, resultado y nota. El último resumen se
conserva en suspend_data; las imágenes no ocupan su límite de 4096 caracteres.

## Documentación oficial consultada

- https://help.talentlms.com/hc/en-us/articles/9651377683100-How-to-set-completion-rules-for-courses-in-TalentLMS
- https://help.talentlms.com/hc/en-us/articles/28365179031580-SCORM-scoring-and-reporting-issues-and-how-to-resolve-them
- https://help.talentlms.com/hc/en-us/articles/9651387967004-How-to-work-with-assignments-in-TalentLMS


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

**Ampliación del recorrido (30-11-2026):** cinco puntos dentro del mismo tramo de referencia; se intercalan dos panoramas didácticos con Pad-Mounted Transformer, Telco Pedestal y Telco Handhole. Las coordenadas orientan el ejercicio y no certifican la ubicación real de esos activos. Se conservan las cuatro preguntas y seis fotografías requeridas; la aprobación requiere visitar los cinco puntos. Las visitas anteriores 1/2/3 se migran a 1/3/5 sin borrar fotografías ni resultados ya emitidos. La interfaz mantiene sus controles a la derecha.

## Álbum de hallazgos de Street View

La referencia real permite recorrer la calle sin un selector lateral de paradas. «Registrar hallazgo» abre un formulario dentro del panel derecho existente, sin ventana modal ni superposición sobre el visor. Se puede seguir navegando en Street View; no se crea otro iframe, se recarga la vista ni se cambia su orientación. Cerrar, abrir el álbum o cambiar de sección restaura los controles del panel. El control se llama así porque el embed de Google no entrega una fotografía del encuadre al simulador. Se conserva el destello como respuesta visual del botón.

Cada registro tiene una tarjeta con activo, ID, ubicación descrita por el alumno, observaciones y datos pendientes. La tarjeta indica «Sin fotografía guardada» en vez de mostrar una vista fija de otro activo. Los registros anteriores asociados a A–E conservan sus metadatos y un acceso explícito a su referencia anterior de ubicación; nunca se presenta esa referencia como fotografía del hallazgo.

No hay máximo programado de registros, referencias o fotografías; la capacidad física de IndexedDB depende del navegador. Se avisa si el almacenamiento falla y se puede exportar el trabajo de la sesión. El álbum muestra 12 tarjetas por página, sin limitar la cantidad guardada. La exportación incluye todos los registros, sin imágenes ficticias. Los nuevos registros usan coordenadas del hallazgo nulas porque el iframe no comunica su posición ni su encuadre actual.

Los registros de observaciones no cuentan como fotografías aprobadas ni modifican las reglas de evaluación. Las fotografías del recorrido didáctico, las preguntas y los resultados existentes mantienen su funcionamiento.
