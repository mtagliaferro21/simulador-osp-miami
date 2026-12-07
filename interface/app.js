"use strict";
window.addEventListener("DOMContentLoaded", startSimulator);

function startSimulator() {
// Edita las preguntas, opciones y explicaciones en este bloque.
const brand = "./datos/fiberlog.png";
const street = "./photos/hialeah/overview.webp";

const canonicalStops = [
  {
    id: "DR-01", title: "Storm Drain Inlet", photo: "./photos/hialeah/drain.webp",
    alt: "Storm drain grate flush with the gutter next to the curb.",
    observation: "The grate next to the curb identifies a visible stormwater inlet.",
    question: "What information is needed to assess an underground crossing near this inlet?",
    choices: ["The approximate location of the grate.", "The pipe alignment, dimensions, and invert elevations.", "The visible pavement width."],
    correct: 1, feedback: "Request the pipe alignment, dimensions, and invert elevations at the crossing. Use those records to evaluate utility clearance.",
    verification: "Pipe alignment, dimensions, invert elevations, and utility clearance at the crossing.",
    action: "Request stormwater drawings and verify the crossing.",
  },
  {
    id: "HH-01", title: "Potential Handhole", photo: "./photos/hialeah/handhole.webp",
    alt: "Closed rectangular access cover flush with the grass verge.",
    observation: "A rectangular access cover is visible, with no legible identification.",
    question: "How should this structure be recorded in the preliminary asset inventory?",
    choices: ["Telco handhole with available capacity.", "Authorized OSP connection point.", "Potential handhole. Verify the utility type, asset ID, and owner."],
    correct: 2, feedback: "Record it as a potential handhole. Confirm the asset ID, owner, utility type, and connections against the operator’s records.",
    verification: "Utility type, asset ID, owner, and connections.",
    action: "Review the operator’s asset inventory and drawings.",
  },
  {
    id: "TR-01", title: "Tree", photo: "./photos/hialeah/tree.webp",
    alt: "Tree with visible trunk and canopy in the verge between the sidewalk and roadway.",
    observation: "The tree trunk is in the grass verge next to the sidewalk.",
    question: "What should you verify before laying out an excavation next to the tree?",
    choices: ["The tree protection zone and applicable requirements.", "The visible trunk diameter alone.", "The distance to the edge of the canopy’s shadow."],
    correct: 0, feedback: "Verify the tree protection zone and applicable requirements before defining the excavation footprint.",
    verification: "Tree protection zone and applicable excavation requirements.",
    action: "Confirm the tree protection zone and review the work envelope.",
  },
  {
    id: "LT-01", title: "Streetlight Pole", photo: "./photos/hialeah/tree.webp",
    alt: "Streetlight pole with a visible base, curved mast arm, and luminaire.",
    observation: "The pole base, mast arm, and luminaire are visible.",
    question: "What evidence is needed before considering this pole for an OSP attachment?",
    choices: ["A photograph of the luminaire.", "The asset ID, owner, technical requirements, and attachment authorization.", "The pole’s proximity to the preliminary route."],
    correct: 1, feedback: "Identify the asset and confirm its owner. Request the technical requirements and authorization before considering it for an OSP attachment.",
    verification: "Asset ID, owner, technical requirements, and attachment authorization.",
    action: "Contact the owner and request the attachment requirements.",
  },
];
const stops = canonicalStops.map(q => Object.fromEntries(Object.entries(q).map(([key,value]) => [key, Array.isArray(value) ? value.map(window.OSPTranslate) : typeof value === "string" ? window.OSPTranslate(value) : value])));
  // Utility types and supporting evidence used in the training exercise.
  const utilities = {
    drain: {
      title: "Storm Drain Inlet", service: "Stormwater", mark: "STORM", color: "#315169", exercise: 0,
      visible: "Una rejilla junto al Curb recoge la escorrentía de la calzada.",
      evidence: "Consulta el inventario de Stormwater para confirmar la conexión, el alineamiento de tuberías y las elevaciones.",
    },
    cover: {
      title: "Access Cover", service: "Tipo de servicio por verificar", mark: "UNK", color: "#475569", exercise: 1,
      visible: "Tapa rectangular compatible con un Handhole. Su identificación no es legible.",
      evidence: "Contrasta la identificación de la estructura de acceso con los planos o inventario del operador.",
    },
    light: {
      title: "Streetlight Pole", service: "Power · Street Lighting", mark: "POWER", color: "#865200", exercise: 3,
      visible: "Poste con Mast Arm y luminaria para alumbrado vial.",
      evidence: "El ejercicio identifica este poste como alumbrado vial. Verifica el Asset Tag, propietario y autorización de Attachment antes de considerar su uso OSP.",
    },
    hydrant: {
      title: "Fire Hydrant", service: "Water · Potable Water", mark: "WATER", color: "#075985",
      visible: "Fire Hydrant sobre la franja de césped del lado izquierdo de la calle.",
      evidence: "El inventario del ejercicio vincula este Fire Hydrant al sistema Water. Para verificarlo en campo, solicita el Asset ID y los planos del sistema.",
    },
    sewer: {
      title: "Sanitary Sewer Manhole", service: "Sewer · Sanitary Sewer", mark: "SEWER", color: "#6b3b79",
      visible: "Tapa circular de Manhole al nivel de la calzada.",
      evidence: "El ejercicio lo identifica como Sanitary Sewer Manhole. En campo, verifica el Asset ID y la clasificación del sistema con los registros del operador.",
    },
    transformer: {
      title: "Pad-Mounted Transformer", service: "Power · Electric Distribution", mark: "POWER", color: "#865200",
      visible: "Un gabinete verde sobre una base de concreto representa un Pad-Mounted Transformer en esta recreación.",
      evidence: "Verifica Asset ID, propietario, requisitos de acceso y planos de Power; la imagen no confirma conexiones UG.",
    },
    telecom: {
      title: "Telco Pedestal", service: "Telco · Telecommunications", mark: "TELCO", color: "#146052",
      visible: "Un pedestal sobre el terreno representa un Telco Pedestal del ejercicio, próximo al Sidewalk.",
      evidence: "La categoría Telco pertenece al inventario didáctico. En campo, verifica la etiqueta del operador y los registros de conexiones y Duct Routes.",
    },
  };

  Object.assign(utilities, {
    grate: {
      title: "Curbside Storm Drain Grate", service: "Stormwater", mark: "STORM", color: "#315169",
      visible: "A rectangular grate is set into the gutter along the left curb.",
      evidence: "Check the drainage inventory for the inlet ID and connected pipe. Confirm invert elevations before assessing an underground crossing.",
    },
    roundCover: {
      title: "Water Access Cover", service: "Water · Asset Type Unverified", mark: "WATER", color: "#075985",
      visible: "A round cover in the roadway is marked WATER. The specific asset under the cover requires verification.",
      evidence: "Verify the asset ID, owner, and function in the water utility’s records.",
    },
    distribution: {
      title: "Overhead Distribution Pole", service: "Power · Electric Distribution", mark: "POWER", color: "#865200",
      visible: "Un poste de madera sostiene un Crossarm, aisladores y conductores Power aéreos.",
      evidence: "Verifica el Pole ID, propietario y Attachments documentados. Solicita al propietario los requisitos de Clearance y Attachment aplicables.",
    },
    telcoCover: {
      title: "Telco Handhole", service: "Telco · Telecommunications", mark: "TELCO", color: "#146052",
      visible: "Una tapa rectangular al nivel del césped representa un Telco Handhole del inventario didáctico.",
      evidence: "Verifica Asset ID y propietario; solicita registros de Ducts y conexiones antes de evaluar un OSP Tie-in. La proximidad al pedestal no demuestra conexión.",
    },
  });

  // All positions below belong to generated, site-inspired training images.
  Object.assign(utilities, {
    fiber: {title:"Lashed Fiber-Optic Cable",service:"Telco · OH",mark:"FIBER",color:"#146052",photo:"fiber",
      visible:"El cable inferior de comunicaciones se apoya en un Messenger Strand. En este ejercicio representa fibra OH; el Crossarm superior sostiene los conductores Power.",
      evidence:"La apariencia del cable no confirma que sea fibra ni su propietario. Verifica Cable Tags, registros del operador, Attachment Heights y requisitos de Clearance."},
    splice: {title:"Fiber Splice Closure",service:"Telco · OH",mark:"SPLICE",color:"#146052",photo:"fiber",
      visible:"Un Splice Closure negro y sellado se ubica junto al poste, en el espacio de comunicaciones. En este ejercicio aloja los empalmes de fibra.",
      evidence:"Verifica el Closure ID, operador, registros de empalme y ruta del cable. Un Closure visible no confirma capacidad disponible ni permiso de conexión."},
    slack: {title:"Fiber Slack Storage",service:"Telco · OH",mark:"SLACK",color:"#146052",photo:"fiber",
      visible:"Un lazo organizado de Slack Storage conserva longitud adicional de cable junto al Splice Closure.",
      evidence:"Verifica el hardware de Slack Storage, el radio mínimo de curvatura y los soportes requeridos por el operador. No estimes fibra disponible a partir de una fotografía."},
    riser: {title:"OH-to-UG Riser",service:"Telco · OH / UG",mark:"RISER",color:"#146052",photo:"handhole",
      visible:"Un Riser protector desciende por el poste y entra al terreno junto a una estructura de acceso cerrada. La ruta enterrada no es visible.",
      evidence:"Verifica la continuidad del cable, ruta del Conduit, conexión al Handhole y profundidad mediante registros o verificación de campo autorizada. La proximidad no demuestra conexión."},
    meter: {title:"Water Meter Box",service:"Water · UG Access",mark:"WATER",color:"#075985",
      visible:"Una caja rectangular pequeña en la franja izquierda representa el acceso al Water Meter del ejercicio.",
      evidence:"Verifica las marcas de la tapa, Asset ID y registros de Water. La ilustración no establece el alineamiento ni la profundidad del servicio enterrado."},
    tree: {title:"Tree",service:"Elemento del entorno · Vegetación",mark:"TREE",color:"#476b43",photo:"tree",exercise:2,
      visible:"Un árbol se encuentra junto al Sidewalk y la franja de césped.",
      evidence:"Verifica los requisitos de protección del árbol, el acceso y la Work Envelope de excavación antes de planificar obras UG."}
  });
  utilities.drain.photo="drain";
  utilities.cover.photo="handhole";
  utilities.light.photo="tree";
  utilities.distribution.photo="fiber";
  const viewpoints = [
    {photo:street,name:"E 21st Street · UG & OH Recreation",alt:"Site-inspired Hialeah street with surface utility access and overhead fiber components.",
      assets:[["drain",16,93],["cover",87,81],["hydrant",15,73],["meter",10,84],["sewer",36,91],["light",22,47],["distribution",77,12],["fiber",64,38],["splice",84,30],["slack",91,36],["riser",79,66],["tree",5,43]]},
    {photo:"./photos/hialeah/fiber.webp",name:"OH · Fiber Cable, Splice & Slack",alt:"Close-up of fiber cable, splice closure and slack below power conductors.",
      assets:[["fiber",24,61],["splice",57,55],["slack",81,69],["distribution",43,16],["riser",40,76]]},
    {photo:"./photos/hialeah/handhole.webp",name:"OH / UG · Riser & Access Structure",alt:"Pole riser enters the ground beside a closed rectangular access cover.",assets:[["riser",32,56],["cover",65,79]]},
    {photo:"./photos/hialeah/drain.webp",name:"UG · Stormwater Surface Access",alt:"Close-up of a storm inlet and water meter box.",assets:[["drain",47,74],["meter",71,20]]},
    {photo:"./photos/hialeah/tree.webp",name:"Site Features · Tree & Streetlight",alt:"Tree and streetlight beside the sidewalk in the recreated Hialeah streetscape.",assets:[["tree",44,65],["light",70,49]]}
  ];
  const tracker = window.createOSPTracking(canonicalStops, window.OSP_TRACKING_CONFIG || {});
  const site = window.OSP_SITE_LOCATION;
  const resumed = tracker.snapshot();
  const state = {
    view: new URLSearchParams(location.search).get("view") === "real" ? "realStreet" : "overview", active: 0, selected: null,
    answers: Object.fromEntries(stops.flatMap((stop, i) => resumed.rows[i].n ? [[stop.id, resumed.rows[i].last]] : [])),
    retrying: false, questionStarted: Date.now(),
    backTo: "overview",
  };
  const root = document.querySelector("#recorrido");
  let realStopIndex=0;
  const album = window.createOSPPhotoAlbum({tracker, site, route:window.OSP_ILLUSTRATED_ROUTE, questions:stops, onRealStop:id=>{navigate("realStreet");setRealStop(window.OSP_REAL_STOPS.findIndex(s=>s.id===id));}});
  const utilityDialog = root.querySelector(".md-utility-dialog");
  let transitionTimer;
  let illustratedRoute;
  const routePose = {index:0,x:-(window.OSP_ILLUSTRATED_ROUTE[0].forward[0]/100-.5)*Math.PI*2/.005,y:0,zoom:.8};

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }

  function image(src, alt, caption, extra = "") {
    return `<figure class="md-viewer"><img src="${src}" alt="${escapeHtml(alt)}">
      <figcaption>${escapeHtml(caption)}</figcaption>${extra}</figure>`;
  }

  function summaryButton() {
    return '<button type="button" class="md-secondary" data-view="summary">Ver resultados</button>';
  }

  function routeModes(active) {
    return `<nav class="md-route-modes" aria-label="Vista de inspección">
      <button class="md-secondary" type="button" data-view="realStreet" aria-pressed="${active === "realStreet"}">Referencia de ubicación real</button>
      <button class="md-secondary" type="button" data-view="overview" aria-pressed="${active === "overview"}">Recorrido interactivo de Fielding</button>
    </nav>`;
  }

  function taskButtons() {
    return stops.map((stop,i)=>`<button class="md-secondary" type="button" data-open="${i}">${escapeHtml(stop.title)}${stop.id in state.answers ? " ✓" : ""}</button>`).join("");
  }
  function routeTitle(real=false) {
    return `<header class="field-title"><h1 tabindex="-1">E 21st Street · Hialeah</h1>
      <p>${real?'Referencia de ubicación real':'Práctica UG & OH · Recreación didáctica'} · ${site.selectedLatitude}, ${site.selectedLongitude}</p></header>`;
  }
  function realStreetView() {
    return `${routeTitle(true)}<div class="field-workspace">
      <div class="field-stage"><div class="md-real-viewer"><iframe title="Street View real de E 21st Street, Hialeah" src="${escapeHtml(window.OSP_REAL_STOPS[realStopIndex].embedUrl)}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="real-camera-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="real-camera-flash" aria-hidden="true"></div></div>
      <p class="field-hint">Arrastra para mirar en 360° y usa + / − para zoom. Los registros pertenecen a la parada seleccionada en el panel derecho.</p></div>
      <aside class="field-sidebar" aria-label="Controles de la referencia real">
        <div class="field-sidebar-head"><h2>Referencia de ubicación real</h2><p data-real-stop-label role="status">Parada ${window.OSP_REAL_STOPS[realStopIndex].id} · ${realStopIndex+1} de 5</p>
          <label class="real-stop-select">Parada del registro<select data-real-stop-select aria-label="Parada del registro">${window.OSP_REAL_STOPS.map((s,i)=>`<option value="${i}" ${i===realStopIndex?'selected':''}>Parada ${s.id} · ${s.title}</option>`).join('')}</select></label>
          <div class="field-actions"><button class="md-secondary" data-real-step="-1" ${realStopIndex===0?'disabled':''}>Anterior</button><button class="md-secondary" data-real-step="1" ${realStopIndex===4?'disabled':''}>Siguiente</button></div></div>
        <div class="field-sidebar-body">
          <div class="field-actions field-camera-actions"><button type="button" class="md-primary" data-real-take-photo>Tomar foto</button><button type="button" class="md-secondary" data-open-real-album>Álbum de fotografías</button></div>
          ${routeModes("realStreet")}
          <div class="field-actions"><button class="md-secondary" type="button" data-site-start>Volver al inicio</button>
          <a class="md-secondary" data-real-map-link href="${escapeHtml(window.OSP_REAL_STOPS[realStopIndex].embedUrl)}" target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a></div>
          <h3>Preguntas de inspección</h3><div class="field-task-list">${taskButtons()}</div>
          <p class="field-note" data-real-date>Vista preconfigurada · ${escapeHtml(window.OSP_REAL_STOPS[realStopIndex].date)}.</p>
          <p class="field-note">Las imágenes de Google requieren internet; la nitidez depende de la captura, el zoom y la carga. Los controles propios de Google permanecen dentro de su visor.</p>
          <p class="field-note">El recorrido de Fielding utiliza una recreación didáctica. Sus activos no son un inventario verificado de esta calle.</p>
        </div><div class="field-sidebar-footer">${summaryButton()}</div>
      </aside></div>`;
  }
  function setRealStop(index){
    if(!Number.isInteger(index)||index<0||index>=window.OSP_REAL_STOPS.length)return;
    realStopIndex=index;const stop=window.OSP_REAL_STOPS[index],content=root.querySelector('#md-real-content');
    content.querySelector('.md-real-viewer iframe').src=stop.embedUrl;
    content.querySelector('[data-real-stop-label]').textContent=`Parada ${stop.id} · ${index+1} de 5`;
    content.querySelector('[data-real-stop-select]').value=String(index);
    content.querySelector('[data-real-step="-1"]').disabled=index===0;
    content.querySelector('[data-real-step="1"]').disabled=index===4;
    content.querySelector('[data-real-date]').textContent=`Vista preconfigurada · ${stop.date}.`;
    content.querySelector('[data-real-map-link]').href=stop.embedUrl;
  }
  root.addEventListener('change',ev=>{if(ev.target.matches('[data-real-stop-select]'))setRealStop(Number(ev.target.value));});
  function overview() {
    const links = window.OSP_ROUTE_ASSET_IDS.map((id,i)=>`<button class="md-utility-link" style="--utility-color:${utilities[id].color}" type="button" data-utility="${id}"><span class="field-asset-number">${i+1}</span>${escapeHtml(utilities[id].title)}</button>`).join("");
    return `${routeTitle()}<div class="field-workspace">
      <div class="field-stage"><div id="ir-route"></div><p id="ir-help" class="field-hint">Arrastra para mirar en 360° · Flechas de la calle para desplazarte · Rueda del mouse para zoom</p></div>
      <aside class="field-sidebar" aria-label="Controles del recorrido de Fielding">
        <div class="field-sidebar-head">
          <p class="field-eyebrow">RECORRIDO DE FIELDING</p>
          <h2 data-route-point role="status">Punto ${routePose.index+1} de ${window.OSP_ILLUSTRATED_ROUTE.length}</h2>
          <p data-route-name>${escapeHtml(window.OSP_ILLUSTRATED_ROUTE[routePose.index].name)}</p>
          <div class="field-actions"><button class="md-secondary" type="button" data-viewer-command="previous" disabled>Anterior</button><button class="md-secondary" type="button" data-viewer-command="next" disabled>Siguiente</button></div>
          <button class="field-reset" type="button" data-viewer-command="reset" disabled>Restablecer vista</button>
          <div class="field-zoom" aria-label="Controles de zoom"><span>Zoom</span><button type="button" data-viewer-command="zoom-out" aria-label="Alejar" disabled>−</button><output data-viewer-zoom>${Math.round(routePose.zoom*100)}%</output><button type="button" data-viewer-command="zoom-in" aria-label="Acercar" disabled>+</button></div>
        </div>
        <div class="field-sidebar-body">
          <div class="field-actions field-camera-actions"><button type="button" class="md-primary" data-take-photo>Tomar foto</button><button type="button" class="md-secondary" data-open-album>Álbum de fotografías</button></div>
          <button type="button" class="md-secondary field-wide" data-expand-route aria-pressed="${root.classList.contains('ir-expanded')}">${root.classList.contains('ir-expanded')?'Salir de vista ampliada':'Ampliar visor'}</button>
          <div class="field-actions field-focus"><button type="button" class="md-secondary" data-viewer-command="focus-splice" disabled>Observar fibra OH</button><button type="button" class="md-secondary" data-viewer-command="focus-cover" disabled>Observar acceso UG</button></div>
          <div class="field-tabs" aria-label="Contenido de inspección"><button type="button" data-inspection-tab="assets" aria-pressed="true">Activos</button><button type="button" data-inspection-tab="tasks" aria-pressed="false">Preguntas</button></div>
          <section data-inspection-panel="assets" aria-label="Directorio de activos"><div class="field-asset-list">${links}</div></section>
          <section data-inspection-panel="tasks" aria-label="Preguntas de inspección" hidden><div class="field-task-list">${taskButtons()}</div></section>
          <p class="field-note">OH = Overhead · UG = Underground. Activos ilustrativos; las conexiones enterradas requieren verificación.</p>
        </div>
        <div class="field-sidebar-footer">${routeModes("overview")}${summaryButton()}</div>
      </aside></div>`;
  }
  function syncRouteControls(pose,ready=true) {
    const content=root.querySelector('#md-practice-content');
    const point=content.querySelector('[data-route-point]');if(!point)return;
    point.textContent=`Punto ${pose.index+1} de ${window.OSP_ILLUSTRATED_ROUTE.length}`;
    content.querySelector('[data-route-name]').textContent=window.OSP_ILLUSTRATED_ROUTE[pose.index].name;
    content.querySelector('[data-viewer-zoom]').textContent=Math.round(pose.zoom*100)+'%';
    content.querySelectorAll('[data-viewer-command]').forEach(button=>{
      const command=button.dataset.viewerCommand;
      button.disabled=!ready||(command==='previous'&&pose.index===0)||(command==='next'&&pose.index===window.OSP_ILLUSTRATED_ROUTE.length-1)||(command==='zoom-out'&&pose.zoom<=.8)||(command==='zoom-in'&&pose.zoom>=1.05);
    });
  }

  let selectedPhotoAsset=null;
  function openUtility(id) {
    const asset = utilities[id];if(!asset)return;
    selectedPhotoAsset=id;
    const target=window.OSPAssessment.targets[id];
    const detail=window.OSPInspectionDetails.get(id,routePose.index);
    const atPoint=window.OSP_ILLUSTRATED_ROUTE[routePose.index].assets.some(a=>a[0]===id);
    utilityDialog.innerHTML = `<div class="md-utility-top">
      <span class="md-utility-badge" style="--utility-color:${asset.color}">${escapeHtml(asset.service)}</span>
      <button type="button" class="md-utility-close" data-close-utility aria-label="Cerrar ficha del activo" autofocus>×</button>
      </div><h2 id="md-utility-title">${escapeHtml(asset.title)}</h2>
      ${detail ? image(detail.src,asset.title+" · Punto "+detail.viewpoint,"Detalle recreado · "+detail.assetKey) : !target&&asset.photo ? image("./photos/hialeah/"+asset.photo+".webp",asset.title+" en la recreación didáctica","Ejemplo ilustrativo · Hialeah") : ""}
      <dl><dt>Observación visual</dt><dd>${escapeHtml(asset.visible)}</dd>
      <dt>Evidencia por verificar</dt><dd>${escapeHtml(asset.evidence)}</dd></dl>
      ${detail&&atPoint ? `<p class="field-note">Punto ${detail.viewpoint} · ${escapeHtml(detail.assetKey)}</p><button type="button" class="md-secondary" data-context-photo="${id}">Tomar foto de contexto</button><button type="button" class="md-primary" data-detail-photo="${id}">Inspeccionar detalle</button>` : target ? `<p>Vista de detalle disponible en los puntos ${window.OSPInspectionDetails.points(id).join(', ')}.</p><button type="button" class="md-primary" data-locate-asset="${id}">Localizar en el recorrido</button>` : ""}
      ${asset.exercise === undefined ? "" : `<button type="button" class="md-primary" data-open="${asset.exercise}">Ir a la pregunta</button>`}`;
    utilityDialog.showModal();
  }

  function stopView(stop) {
    const answer = state.answers[stop.id];
    const answered = answer !== undefined && !state.retrying;
    const tracking = tracker.snapshot();
    const locked = tracking.blocked || tracking.readonly || tracking.pending || !!tracking.error || tracking.finished || !!tracking.assessment?.passed;
    const row = tracking.rows[state.active];
    const choices = stop.choices.map((choice, index) => `
      <label class="md-choice">
        <input type="radio" name="answer" value="${index}" ${(answered ? answer : state.selected) === index ? "checked" : ""}>
        <span>${escapeHtml(choice)}</span>
      </label>`).join("");
    const feedback = answered ? `
      <div class="md-feedback" tabindex="-1">
        <strong>${answer === stop.correct ? "Respuesta correcta" : "Revisa la evidencia requerida"}</strong>
        <p>${escapeHtml(stop.feedback)}</p>
      </div>
      <div class="md-actions">
        <button type="button" class="md-secondary" data-try-again ${locked ? "disabled" : ""}>Intentar nuevamente</button>
        <button type="button" class="md-primary" data-next>${Object.keys(state.answers).length === stops.length ? "Ver resumen de inspección" : "Siguiente pregunta pendiente"}</button>
      </div>` : "";
    return `<button type="button" class="md-back" data-view="${state.backTo}">${state.backTo === "realStreet" ? "← Volver a Street View real" : "← Recorrido"}</button>
      <h1 tabindex="-1">${escapeHtml(stop.id + " · " + stop.title)}</h1>
      <p class="md-example-note">Ejercicio basado en Hialeah. Las ubicaciones y los propietarios de los activos son ilustrativos; no son registros de campo verificados.</p>
      <div class="md-grid">
        ${image(stop.photo, stop.alt, "Ejemplo ilustrado de capacitación")}
        <div class="md-panel">
          <p>${escapeHtml(stop.observation)}</p>
          <form>
            <fieldset ${answered || locked ? "disabled" : ""}>
              <legend>${escapeHtml(stop.question)}</legend>
              ${choices}
            </fieldset>
            ${answered ? "" : '<button type="submit" class="md-primary" disabled>Comprobar respuesta</button>'}
          </form>
          ${feedback}
          <p class="md-attempts">Intentos: <strong>${row.n}</strong> · Correctas: <strong>${row.c}</strong> · Incorrectas: <strong>${row.w}</strong></p>
          <p class="md-attempts">Intentos ilimitados. Cada respuesta enviada queda registrada; reintentar no elimina las anteriores.</p>
        </div>
      </div>`;
  }

  function summary() {
    const tracking = tracker.snapshot();
    const totals = tracking.rows.reduce((sum, r) => ({ n: sum.n + r.n, c: sum.c + r.c, w: sum.w + r.w }), { n: 0, c: 0, w: 0 });
    const result = (choice, correct) => choice === null ? "Sin responder" : choice === correct ? "Correcta" : "Incorrecta";
    const rows = stops.map((stop, i) => {
      const r = tracking.rows[i];
      return `<tr><th scope="row">${escapeHtml(stop.id + " · " + stop.title)}</th><td>${r.n}</td><td>${r.c}</td><td>${r.w}</td><td>${result(r.first, stop.correct)}</td><td>${result(r.last, stop.correct)}</td></tr>`;
    }).join("");
    const results = stops.map(stop => `<li><strong>${escapeHtml(stop.id + " · " + stop.title)}</strong>
      <dl><dt>Observado en el escenario didáctico</dt><dd>${escapeHtml(stop.observation)}</dd>
        <dt>Requiere verificación</dt><dd>${escapeHtml(stop.verification)}</dd>
        <dt>Siguiente acción</dt><dd>${escapeHtml(stop.action)}</dd></dl></li>`).join("");
    return `<h1 tabindex="-1">Resultados de inspección</h1>
      <p>${tracking.learner.name ? escapeHtml(tracking.learner.name) + " · " : ""}${tracking.answered } de ${stops.length} preguntas respondidas. ${tracking.answered === stops.length ? "Preguntas completadas. Completa el álbum para la evaluación final." : "Práctica en curso."}</p>
      <div class="md-metrics">
        <div class="md-metric"><strong>${tracking.first}%</strong><span>Resultado del primer intento</span></div>
        <div class="md-metric"><strong>${tracking.latest}%</strong><span>Resultado de la última respuesta</span></div>
        <div class="md-metric"><strong>${totals.c}</strong><span>Respuestas correctas</span></div>
        <div class="md-metric"><strong>${totals.w}</strong><span>Respuestas incorrectas</span></div>
      </div>
      <p>Las primeras y últimas respuestas se conservan en el historial. La evaluación final requiere las cuatro últimas respuestas correctas, seis fotografías aceptadas y los cinco puntos visitados. Aprobación final: 100%.</p>
      <div class="md-report-table"><table><caption>Totales de respuestas por punto de inspección</caption><thead><tr><th scope="col">Punto de inspección</th><th scope="col">Intentos</th><th scope="col">Correctas</th><th scope="col">Incorrectas</th><th scope="col">Primera respuesta</th><th scope="col">Última respuesta</th></tr></thead>
        <tbody>${rows}</tbody><tfoot><tr><th scope="row">Total de respuestas</th><td>${totals.n}</td><td>${totals.c}</td><td>${totals.w}</td><td colspan="2"></td></tr></tfoot></table></div>
      <div class="md-actions"><button type="button" class="md-secondary" data-open-album>Álbum de fotografías</button><button type="button" class="md-primary" data-export>Descargar resultados CSV</button></div>
      <h2>Hallazgos de inspección</h2>
      <ul class="md-results">${results}</ul>
      <div class="md-actions">
        <button type="button" class="md-primary" data-view="realStreet">Volver a Street View real</button>
        <button type="button" class="md-secondary" data-view="overview">Volver al recorrido</button>
        <button type="button" class="md-primary" data-restart>Revisar recorrido</button>
      </div>`;
  }

  function render(focusSelector) {
    const stop = stops[state.active];
    illustratedRoute?.dispose();
    illustratedRoute = null;
    const views = { overview, realStreet: realStreetView, stop: stopView, summary };
    const realContent = root.querySelector("#md-real-content");
    const practiceContent = root.querySelector("#md-practice-content");
    const isReal = state.view === "realStreet";
    realContent.hidden = !isReal;
    practiceContent.hidden = isReal;
    const content = isReal ? realContent : practiceContent;
    root.dataset.view = content.dataset.view = state.view;
    // Keep Google's iframe mounted: opening an exercise must not reset the route.
    if (!isReal || !content.firstElementChild) content.innerHTML = views[state.view](stop);
    if (isReal) content.querySelectorAll("[data-open]").forEach(button => {
      const task = stops[Number(button.dataset.open)];
      button.textContent = task.title + (task.id in state.answers ? " ✓" : "");
    });
    if (state.view === "overview") illustratedRoute = window.mountOSPRouteFrame(content.querySelector("#ir-route"), {utilities, pose:routePose, onVisit:index=>album.visit(index), onUtility:openUtility, onPose:syncRouteControls, externalControls:true, expanded:root.classList.contains("ir-expanded")});
    root.querySelector(".md-progress").textContent = `${Object.keys(state.answers).length } de ${stops.length} preguntas respondidas`;
    updateTrackingStatus();
    if (focusSelector) content.querySelector(focusSelector)?.focus();
  }

  function updateTrackingStatus() {
    const t = tracker.snapshot();
    const status = root.querySelector(".md-tracking");
    status.dataset.error = String(!!t.error);
    const message = t.error || (t.readonly ? "Modo de revisión · Resultados de solo lectura." : t.finished ? "Sesión de seguimiento cerrada. Abre nuevamente la actividad desde el curso para continuar." : t.mode === "lms" ?
      "Seguimiento de TalentLMS activo · " + (t.saved ? "Resultados guardados." : "Listo para registrar respuestas.") :
      "");
    status.hidden = !message;
    status.innerHTML = escapeHtml(message) + (t.error && !t.blocked ? '<button type="button" data-retry-save>Reintentar guardado</button>' : "");
  }

  function navigate(view) {
    clearTimeout(transitionTimer);
    state.view = view;
    if(view !== "overview")root.classList.remove("ir-expanded");
    render("h1");
    if (view === "realStreet" || view === "overview") window.scrollTo(0, 0);
  }

  function openStop(index) {
    if (["realStreet", "overview"].includes(state.view)) state.backTo = state.view;
    state.active = index;
    state.selected = null;
    state.retrying = false;
    state.questionStarted = Date.now();
    navigate("stop");
  }

  root.querySelector(".md-header img").src = brand;
  root.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if ("viewerCommand" in button.dataset) {
      illustratedRoute?.command(button.dataset.viewerCommand);
    } else if ("inspectionTab" in button.dataset) {
      const panel=button.dataset.inspectionTab;
      root.querySelectorAll('[data-inspection-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inspectionTab===panel)));
      root.querySelectorAll('[data-inspection-panel]').forEach(p=>p.hidden=p.dataset.inspectionPanel!==panel);
    } else if ("open" in button.dataset) {
      if (utilityDialog.open) utilityDialog.close();
      openStop(Number(button.dataset.open));
    } else if ("locateAsset" in button.dataset) {
      utilityDialog.close();illustratedRoute?.command('focus-'+button.dataset.locateAsset);
    } else if ("contextPhoto" in button.dataset) {
      utilityDialog.close();album.capture(illustratedRoute,button.dataset.contextPhoto);
    } else if ("detailPhoto" in button.dataset) {
      utilityDialog.close();album.detail(button.dataset.detailPhoto,routePose.index);
    } else if ("realTakePhoto" in button.dataset) {
      const stopId=window.OSP_REAL_STOPS[realStopIndex].id;
      button.disabled=true;
      window.OSPRealCamera.flash(root.querySelector('.md-real-viewer')).then(()=>{
        if(state.view==="realStreet")album.recordReal(stopId);
      }).finally(()=>button.disabled=false);
    } else if ("realStep" in button.dataset) {
      setRealStop(realStopIndex+Number(button.dataset.realStep));
    } else if ("openRealAlbum" in button.dataset) {
      album.openReferences();
    } else if ("takePhoto" in button.dataset) {
      album.capture(illustratedRoute,selectedPhotoAsset);
    } else if ("openAlbum" in button.dataset) {
      album.open();
    } else if ("expandRoute" in button.dataset) {
      root.classList.toggle("ir-expanded");
      illustratedRoute?.setExpanded(root.classList.contains("ir-expanded"));
      button.setAttribute("aria-pressed", String(root.classList.contains("ir-expanded")));
      button.textContent = root.classList.contains("ir-expanded") ? "Salir de vista ampliada" : "Ampliar visor";
    } else if ("utility" in button.dataset) {
      openUtility(button.dataset.utility);
    } else if ("closeUtility" in button.dataset) {
      utilityDialog.close();
    } else if ("view" in button.dataset) {
      navigate(button.dataset.view);
    } else if ("siteStart" in button.dataset) {
      setRealStop(0);
    } else if ("tryAgain" in button.dataset) {
      const t = tracker.snapshot();
      if (t.blocked || t.readonly || t.pending || t.error || t.finished || t.assessment?.passed) return;
      state.retrying = true;
      state.selected = null;
      state.questionStarted = Date.now();
      render("legend");
    } else if ("retrySave" in button.dataset) {
      tracker.save();
      render();
    } else if ("export" in button.dataset) {
      const url = URL.createObjectURL(new Blob([tracker.csv()], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url; link.download = "Fiberlog_OSP_Results.csv";
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if ("restart" in button.dataset) {
      state.retrying = false;
      state.selected = null;
      navigate("overview");
    } else if ("next" in button.dataset) {
      for (let offset = 1; offset <= stops.length; offset++) {
        const index = (state.active + offset) % stops.length;
        if (!(stops[index].id in state.answers)) {
          openStop(index);
          return;
        }
      }
      navigate("summary");
    }
  });

  for (const [eventType, active] of [["pointerover", true], ["pointerout", false], ["focusin", true], ["focusout", false]]) {
    root.addEventListener(eventType, event => {
      const row = event.target.closest(".md-stop-link");
      if (!row || row.contains(event.relatedTarget)) return;
      const highlighted = active || row.matches(":hover, :focus-visible");
      root.querySelector(`.md-pin[data-open="${row.dataset.open}"]`)?.classList.toggle("is-highlighted", highlighted);
    });
  }

  utilityDialog.addEventListener("click", event => {
    if (event.target !== utilityDialog) return;
    const bounds = utilityDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) utilityDialog.close();
  });

  root.addEventListener("change", event => {
    if (event.target.name !== "answer") return;
    const t = tracker.snapshot();
    if (t.blocked || t.readonly || t.pending || t.error || t.finished || t.assessment?.passed) return;
    state.selected = Number(event.target.value);
    root.querySelector('button[type="submit"]').disabled = false;
  });

  root.addEventListener("submit", event => {
    event.preventDefault();
    const stop = stops[state.active];
    if (state.selected === null || (stop.id in state.answers && !state.retrying)) return;
    if (tracker.record(state.active, state.selected, Date.now() - state.questionStarted)) {
      state.answers[stop.id] = state.selected;
      state.retrying = false;
      state.selected = null;
    }
    render(".md-feedback");
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") tracker.save();
    else updateTrackingStatus();
  });
  window.addEventListener("pagehide", event => {
    if (event.persisted) tracker.save();
    else tracker.finish();
  });
  window.addEventListener("beforeunload", event => {
    const t = tracker.snapshot();
    if (t.mode === "lms" && (t.pending || t.error) && !t.blocked) {
      event.preventDefault(); event.returnValue = "";
    }
  });

  render();
}
