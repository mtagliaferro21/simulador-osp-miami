(function(root){
'use strict';
root.createOSPPhotoAlbum=function({tracker,site,route,questions,onRealStop}){
 const A=root.OSPAssessment,D=root.OSPInspectionDetails,e=A.escape, t=tracker.snapshot();
 const kindLabel=kind=>kind==='context'?'Contexto':'Detalle';
 const pointLabel=name=>({'Approach':'Inicio del tramo','Utility Access':'Accesos a servicios','Along the Block':'Final del tramo'}[name]||name);
 const owner=t.learner.id?`lms:${t.learner.id}`:'practice';
 const key=`fielding-v1:${owner}`;
 let recordPage=0;const pageSize=12;
 let disposeRealRecord=null;
 function closeRealRecord(){const dispose=disposeRealRecord;disposeRealRecord=null;dispose?.();}
 let fieldRecords=[],references=[],photos=[],visited=[],db=null,storageError='',loaded=false,busy=false,disposeDetail=null;
 const dialog=document.createElement('dialog');dialog.className='pa-dialog';dialog.setAttribute('aria-label','Álbum de fotografías de Fielding');document.body.append(dialog);
 const locked=()=>{const s=tracker.snapshot();return s.blocked||s.readonly||s.finished||!!s.assessment?.passed;};
 const ready=new Promise(resolve=>{
   if(!root.indexedDB){storageError='El almacenamiento del navegador no está disponible. Mantén esta página abierta y exporta el álbum antes de salir.';loaded=true;resolve();return;}
   const request=indexedDB.open('fiberlog-fielding-albums',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('albums');
   request.onerror=()=>{storageError='No se pudieron restaurar las fotos. Mantén esta página abierta y exporta el álbum antes de salir.';loaded=true;resolve();};
   request.onsuccess=()=>{db=request.result;const read=db.transaction('albums').objectStore('albums').get(key);
     read.onsuccess=()=>{const data=read.result;if(data?.version===1&&data.owner===owner){photos=(data.photos||[]).map(A.normalizePhoto);fieldRecords=(Array.isArray(data.fieldRecords)?data.fieldRecords:[]).map(root.OSPRealCamera.normalizeRecord).filter(Boolean);references=(Array.isArray(data.references)?data.references:[]).map(root.OSPRealCamera.normalize).filter(Boolean);visited=root.OSPRestoreRouteVisits(data);}loaded=true;resolve();};
     read.onerror=()=>{storageError='No se pudo leer el álbum guardado.';loaded=true;resolve();};};
 });
 async function persist(){
   if(!db){storageError='Las fotos solo permanecen en esta sesión. Exporta el álbum antes de salir.';return false;}
   return new Promise(resolve=>{const tx=db.transaction('albums','readwrite');tx.objectStore('albums').put({version:1,routeVersion:2,owner,photos,visited,references,fieldRecords},key);tx.oncomplete=()=>{storageError='';resolve(true);};tx.onabort=tx.onerror=()=>{storageError='El almacenamiento falló o está lleno. Exporta el álbum ahora; los cambios solo permanecen en esta sesión.';resolve(false);};});
 }
 function result(){const s=tracker.snapshot();return A.evaluate(photos,visited,questions.map((q,i)=>({correct:s.rows[i].n>0&&s.rows[i].last===q.correct})),route.length);}
 function show(html){closeRealRecord();dialog.classList.remove('pa-visual-album');disposeDetail?.();disposeDetail=null;dialog.innerHTML=`<div class="pa-top"><h2>Álbum de fotografías de Fielding</h2><button type="button" data-close aria-label="Cerrar álbum">Cerrar</button></div>${html}<p class="pa-error" role="status" data-status></p>`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}

 function note(){return `<p class="pa-note">Recreación didáctica cerca de ${site.selectedLatitude}, ${site.selectedLongitude}. Las imágenes son evidencia simulada, no fotografías ni coordenadas verificadas de activos reales. Las fotos permanecen en este navegador; exporta el álbum para documentar tu trabajo.</p>${storageError?`<p class="pa-warning">${e(storageError)}</p>`:''}`;}
 function status(message){dialog.querySelector('[data-status]').textContent=message;}
 function checklist(r){return `<div class="pa-checklist">${r.slots.map(s=>`<span class="${s.passed?'pa-ok':'pa-fail'}">${s.passed?'✓':'○'} ${e(s.label)}</span>`).join('')}</div>`;}
 async function open(){await ready;const r=result(),s=tracker.snapshot();
  show(`<div class="pa-actions"><button data-open-references>Álbum de hallazgos (${fieldRecords.length})</button></div>${note()}<p><strong>Requisitos:</strong> fotografías de contexto y detalle del mismo activo y punto para OH Fiber Splice Closure, UG Access Cover y Storm Drain Inlet. Conserva el mismo ID en ambas fotos. Recorre los ${route.length} puntos y responde correctamente las cuatro preguntas.</p>
   <p>Requisitos fotográficos aceptados: <strong>${r.acceptedPhotos}/6</strong> · Recorrido: <strong>${visited.length}/${route.length}</strong> puntos · Preguntas: <strong>${questions.filter((q,i)=>s.rows[i].last===q.correct).length}/4</strong></p>${checklist(r)}
   <p class="pa-note">La validación utiliza el encuadre, la resolución nativa del detalle, la clasificación y la documentación completada. No evalúa mediante IA la exactitud del texto libre ni la competencia fotográfica en campo real.</p>
   <div class="pa-actions"><button data-export-album ${photos.length?'':'disabled'}>Exportar álbum</button><button data-submit-assessment class="pa-primary" ${locked()?'disabled':''}>Evaluar entrega final</button></div>
   ${s.pending||s.error?`<p class="pa-error">${e(s.error)}</p><button data-save-result>Reintentar guardado</button>`:""}
   ${s.assessment?`<p class="${s.assessment.passed?'pa-ok':'pa-fail'}"><strong>${s.assessment.passed?(s.mode==='lms'&&!s.saved?'APROBACIÓN PENDIENTE DE GUARDADO':'APROBADO'):'AÚN NO APROBADO'}</strong> · ${s.assessment.score}% · ${e(s.assessment.timestamp)}${s.mode==='practice'?' · Resultado de práctica; no se emite certificado.':''}</p>`:''}
   <div class="pa-cards">${photos.map(p=>{const a=A.assessPhoto(p);return `<article class="pa-card"><img loading="lazy" src="${p.dataUrl}" alt="${e(p.assetId+' '+kindLabel(p.kind))}"><strong>${e(p.assetId)} · ${e(A.targets[p.asset]?.title)}</strong><p>${e(kindLabel(p.kind))} · ${e(pointLabel(p.viewpointName))}</p><p class="${a.passed?'pa-ok':'pa-fail'}">${a.passed?'Requisitos de captura cumplidos':'Requiere revisión'}</p><p>${e(p.observation)}</p><div class="pa-actions"><button data-edit-photo="${e(p.id)}">Revisar</button><button data-delete-photo="${e(p.id)}" ${locked()?'disabled':''}>Eliminar</button></div></article>`;}).join('')}</div>${photos.length?'':'<p>Todavía no hay fotos. Cierra el álbum, encuadra un activo y selecciona Tomar foto.</p>'}`);
 }
 function referencesHtml(){return references.map(p=>`<article class="pa-card"><strong>${e(p.title)}</strong><p>${e(p.createdAt)}</p><p class="pa-reference-observation">${e(p.observation)}</p><a href="${e(p.url)}" target="_blank" rel="noopener noreferrer">Abrir vista en Google Maps</a><div class="pa-actions"><button data-edit-reference="${e(p.id)}" ${locked()?'disabled':''}>Editar</button><button data-delete-reference="${e(p.id)}" ${locked()?'disabled':''}>Eliminar</button></div></article>`).join('');}

 function recordHtml(p,controls=true){return `<section class="pa-stop-record"><strong>${e(p.title)}</strong><p>${e(root.OSP_REAL_ASSETS[p.asset])}</p><p class="pa-note">${e(p.createdAt)}</p><p class="pa-reference-observation">${e(p.observation)}</p>${p.verification?`<p><b>Por verificar:</b> ${e(p.verification)}</p>`:''}${controls?`<div class="pa-actions"><button data-edit-record="${e(p.id)}" ${locked()?'disabled':''}>Editar</button><button data-delete-record="${e(p.id)}" ${locked()?'disabled':''}>Eliminar</button></div>`:''}</section>`;}
 function cardsHtml(controls=true){const entries=controls?fieldRecords.slice(recordPage*pageSize,(recordPage+1)*pageSize):fieldRecords;return entries.map(p=>{const stop=root.OSP_REAL_STOPS.find(s=>s.id===p.stopId);return `<article class="pa-stop-card"><div class="pa-record-placeholder"><span aria-hidden="true">▧</span><strong>Sin fotografía guardada</strong><small>${e(root.OSP_REAL_ASSETS[p.asset])}</small></div><div class="pa-stop-body"><h4>${e(p.title)}</h4><p>E 21st Street · Hialeah</p><p class="pa-reference-observation">${e(p.locationDescription||'Ubicación del hallazgo por documentar')}</p>${recordHtml(p,controls)}${stop?`<details><summary>Referencia anterior · Parada ${e(stop.id)}</summary><p class="pa-note">Referencia de ubicación; no es una fotografía del hallazgo.</p>${controls?`<button data-visit-real-stop="${e(stop.id)}">Abrir referencia de ubicación</button>`:''}</details>`:''}</div></article>`;}).join('');}
 async function openReferences(){await ready;const rows=tracker.snapshot().rows,pages=Math.max(1,Math.ceil(fieldRecords.length/pageSize));recordPage=Math.max(0,Math.min(recordPage,pages-1));
  show(`<h3>Tu registro de campo</h3><div class="pa-field-stats"><span><b>${fieldRecords.length}</b> registros simulados</span><span><b>${questions.filter((q,i)=>rows[i].n>0&&rows[i].last===q.correct).length} / ${questions.length}</b> preguntas correctas</span></div><div class="pa-stop-grid">${cardsHtml()}</div>${fieldRecords.length?'':'<p>Todavía no hay hallazgos. Cierra el álbum y selecciona Registrar hallazgo para documentar lo que observas.</p>'}${pages>1?`<nav class="pa-actions" aria-label="Páginas del álbum"><button data-record-page="${recordPage-1}" ${recordPage===0?'disabled':''}>Página anterior</button><span role="status">Página ${recordPage+1} de ${pages} · ${fieldRecords.length} registros</span><button data-record-page="${recordPage+1}" ${recordPage===pages-1?'disabled':''}>Página siguiente</button></nav>`:''}<p class="pa-note">Sin límite programado de registros. Estas tarjetas conservan tus observaciones; no contienen fotografías de Google. El giro, zoom y ubicación actual del visor no se guardan automáticamente. Estos registros no sustituyen las fotos de la evaluación de Fielding. Exporta tu trabajo antes de borrar los datos del navegador.</p><div class="pa-actions"><button data-back-album>Fotografías de Fielding</button><button data-export-field-log ${fieldRecords.length?'':'disabled'}>Exportar registro</button></div>${storageError?`<p class="pa-warning">${e(storageError)}</p>`:''}${references.length?`<details><summary>Referencias guardadas anteriormente (${references.length})</summary><div class="pa-cards">${referencesHtml()}</div><button data-export-references>Exportar referencias anteriores</button></details>`:''}`);dialog.classList.add('pa-visual-album');
 }
 async function recordReal(stopId='general',p,{container=null,controls=null}={}){
  await ready;closeRealRecord();if(locked())return openReferences();const stop=root.OSP_REAL_STOPS.find(s=>s.id===stopId);if(!stop&&stopId!=='general')return;
  const current=p||{title:'',asset:'',observation:'',verification:'',createdAt:new Date().toISOString()};
  const markup=`<h3>${p?'Editar registro':'Nuevo hallazgo'}${stop?` · Parada ${e(stop.id)}`:''}</h3><p class="pa-note">${container?'Puedes seguir mirando la calle mientras registras lo observado. No se guarda una fotografía de Google.':'Este registro contiene observaciones, no una fotografía del encuadre.'}</p><form class="pa-form"><p>Registra únicamente lo que observaste. La presencia y clasificación del activo requieren tu revisión.</p><label>Activo observado<select name="asset" required><option value="">Selecciona el activo</option>${Object.entries(root.OSP_REAL_ASSETS).map(([id,title])=>`<option value="${e(id)}" ${current.asset===id?'selected':''}>${e(title)}</option>`).join('')}</select></label><label>Ubicación del hallazgo (opcional)<input name="locationDescription" maxlength="300" value="${e(current.locationDescription||'')}" placeholder="Ej.: acera norte, frente al número…"></label><label>ID o nombre del registro<input name="title" required maxlength="100" value="${e(current.title)}" placeholder="Ej.: WATER-01 · Fire Hydrant"></label><label>Observaciones<textarea name="observation" required minlength="10" maxlength="1200" placeholder="Describe el hallazgo que observaste.">${e(current.observation)}</textarea></label><label>Información por verificar<textarea name="verification" maxlength="1200" placeholder="Anota lo que la imagen no permite confirmar.">${e(current.verification||'')}</textarea></label><div class="pa-actions"><button type="submit" class="pa-primary">Guardar registro</button><button type="button" data-open-references>Volver al álbum</button></div></form>`;
  if(container){
   if(dialog.open)dialog.close();
   container.innerHTML=`<div class="pa-top"><h2>Registrar hallazgo</h2><button type="button" data-close-record aria-label="Cerrar registro">Cerrar</button></div>${markup}<p class="pa-error" role="status" data-status></p>`;
   container.hidden=false;if(controls)controls.hidden=true;
   disposeRealRecord=()=>{container.hidden=true;container.replaceChildren();if(controls)controls.hidden=false;};
   container.querySelector('[data-close-record]').addEventListener('click',closeRealRecord);
   container.querySelector('[data-open-references]').addEventListener('click',openReferences);
   container.closest('.field-sidebar')?.scrollTo(0,0);
   container.querySelector('[name="asset"]')?.focus({preventScroll:true});
  }else show(markup);
  const target=container||dialog;
  const recordStatus=message=>{target.querySelector('[data-status]').textContent=message;};

  const f=target.querySelector('form');
  f.addEventListener('submit',async ev=>{ev.preventDefault();if(locked()||busy)return;
   const item=root.OSPRealCamera.normalizeRecord({...Object.fromEntries(new FormData(f)),id:current.id||crypto.randomUUID(),stopId,createdAt:current.createdAt});
   if(!item){recordStatus('Selecciona el activo y completa el nombre y al menos 10 caracteres de observación.');return;}
   busy=true;f.querySelector('[type="submit"]').disabled=true;const i=fieldRecords.findIndex(r=>r.id===item.id);if(i<0)fieldRecords.push(item);else fieldRecords[i]=item;
   await persist();busy=false;recordPage=Math.floor(Math.max(0,fieldRecords.length-1)/pageSize);await openReferences();
  });
 }
 function fieldLogReport(){return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src https://www.google.com; style-src 'unsafe-inline'"><title>Fiberlog · Registro de hallazgos</title><style>body{font:16px/1.5 Arial;color:#0b2545;background:#f4f8fb;max-width:1250px;margin:auto;padding:20px}.pa-stop-grid{display:flex;flex-wrap:wrap;gap:14px}.pa-stop-card{flex:1 1 220px;background:white;border:1px solid #d5e0e9;border-radius:12px;overflow:hidden}.pa-stop-card iframe{width:100%;height:220px;border:0}.pa-stop-body{padding:14px}.pa-stop-record{border-top:1px solid #ddd;margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.pa-record-placeholder{display:grid;place-content:center;gap:8px;min-height:180px;text-align:center;padding:16px;background:#e8eff4;color:#37536c}.pa-record-placeholder span{font-size:32px}h4{margin:0}.pa-note{font-size:14px}.pa-reference-observation{white-space:pre-wrap}</style><h1>Fiberlog · Registro de hallazgos</h1><p>${e(tracker.snapshot().learner.name||'Práctica anónima')} · E 21st Street, Hialeah</p><p>Observaciones del alumno sin fotografías guardadas. No se exportan imágenes de Google ni el encuadre del momento del clic. Las declaraciones no son un inventario verificado.</p><div class="pa-stop-grid">${cardsHtml(false)}</div></html>`;}
 async function reference(p){
  await ready;if(locked())return openReferences();
  const current=p||{title:'',url:'',observation:'',createdAt:new Date().toISOString()};
  show(`<h3>Registrar vista real</h3><p>Guarda el enlace y tus observaciones de la vista que elegiste. No se ha guardado una imagen.</p><p class="pa-note">Copia el enlace desde la opción Compartir de Google Maps / Street View y pégalo aquí. Revisa que abra el punto y la orientación que deseas documentar; el visor integrado no comunica su posición a este formulario.</p><form class="pa-form pa-reference-form"><label>Nombre de la vista o activo<input name="title" required maxlength="100" value="${e(current.title)}" placeholder="Ej.: Poste OH frente a la vivienda"></label><label>Enlace compartido de la vista<input name="url" type="url" required maxlength="4000" value="${e(current.url)}" placeholder="https://www.google.com/maps/…" aria-describedby="pa-reference-url-help"></label><p id="pa-reference-url-help" class="pa-note">Usa un enlace HTTPS de Google Maps. Se conserva el enlace que pegues, sin sustituirlo por el punto inicial.</p><label>Observaciones<textarea name="observation" required minlength="10" maxlength="1200" placeholder="Describe lo visible y la información pendiente de verificar.">${e(current.observation)}</textarea></label><div class="pa-actions"><button type="submit" class="pa-primary">Guardar referencia</button><button type="button" data-open-references>Volver al álbum</button></div></form>`);
  const f=dialog.querySelector('form');
  f.addEventListener('input',()=>f.elements.url.setCustomValidity(''));
  f.addEventListener('submit',async ev=>{ev.preventDefault();if(locked()||busy)return;
   const values=Object.fromEntries(new FormData(f)),url=root.OSPRealCamera.safeUrl(values.url);
   if(!url){f.elements.url.setCustomValidity('Pega un enlace HTTPS válido de Google Maps o Street View.');f.elements.url.reportValidity();return;}
   if(!values.title.trim()||values.observation.trim().length<10){status('Completa el nombre y una observación de al menos 10 caracteres.');return;}
   busy=true;const item=root.OSPRealCamera.normalize({...values,url,id:current.id||crypto.randomUUID(),createdAt:current.createdAt});
   const i=references.findIndex(r=>r.id===item.id);if(i<0)references.push(item);else references[i]=item;
   await persist();busy=false;await openReferences();
  });
 }
 function form(p){
  show(`<form class="pa-form"><div class="pa-grid"><div><img class="pa-preview" src="${p.dataUrl}" alt="Tu captura con la cámara simulada"><p class="pa-note">${e(kindLabel(p.kind))} · ${e(pointLabel(p.viewpointName))} · ${e(p.capturedAt)}</p><div data-checks></div></div><div>
   <label>Activo<select name="asset">${Object.entries(A.targets).map(([id,a])=>`<option value="${id}" ${p.asset===id?'selected':''}>${e(a.title)}</option>`).join('')}</select></label>
   <label>Categoría del servicio<select name="category"><option value="">Selecciona una categoría</option>${['Water','Power','Telco','Stormwater','Sewer','Unverified'].map(v=>`<option value="${v}" ${p.category===v?'selected':''}>${v==='Unverified'?'Por verificar':v}</option>`).join('')}</select></label>
   <label>Instalación<select name="setting"><option value="">Selecciona una instalación</option>${['OH','UG'].map(v=>`<option ${p.setting===v?'selected':''}>${v}</option>`).join('')}</select></label>
   ${p.assetKey?`<p class="pa-note">Referencia del ejercicio: <strong>${e(p.assetKey)}</strong> · Punto ${p.viewpoint}</p>`:''}<label>ID de fotografía / activo<input name="assetId" maxlength="60" required minlength="3" value="${e(p.assetId||'')}"></label>
   <label>Observación visible<textarea name="observation" maxlength="600" required minlength="20" placeholder="Describe lo que realmente se observa.">${e(p.observation||'')}</textarea></label>
   <label>Información por verificar<textarea name="verification" maxlength="600" required minlength="20" placeholder="Indica qué no puede confirmarse con la imagen y qué verificación se necesita.">${e(p.verification||'')}</textarea></label>
   <div class="pa-actions"><button type="submit" class="pa-primary" ${locked()?'disabled':''}>Guardar foto</button><button type="button" data-back-album>Volver al álbum</button></div></div></div></form>`);
  const f=dialog.querySelector('form');
  function read(){const values=Object.fromEntries(new FormData(f)),ref=D.get(values.asset,p.viewpoint-1);return {...p,...values,...(p.captureVersion===2?{assetKey:ref?.assetKey||null}:{}),framing:p.kind==='context'?p.framings?.[values.asset]:values.asset===p.detailAsset?p.framing:{visible:false}};}
  if(p.captureVersion===2){
   const assetSelect=f.elements.asset;
   if(p.kind==='detail')for(const option of assetSelect.options)option.disabled=option.value!==p.detailAsset;
   assetSelect.addEventListener('change',()=>{f.elements.assetId.value=D.get(assetSelect.value,p.viewpoint-1)?.assetKey||'';});
  }
  function checks(){const a=A.assessPhoto(read());dialog.querySelector('[data-checks]').innerHTML=`<ul>${a.checks.map(c=>`<li class="${c.ok?'pa-ok':'pa-fail'}">${c.ok?'✓':'○'} ${e(c.name)}</li>`).join('')}</ul>`;}
  f.addEventListener('input',checks);checks();
  f.addEventListener('submit',async ev=>{ev.preventDefault();if(locked()||busy)return;busy=true;const item=read();item.id=p.id||crypto.randomUUID();const i=photos.findIndex(x=>x.id===item.id);if(i<0){photos.push(item);}else photos[i]=item;await persist();busy=false;await open();});
 }
 async function capture(viewer,selectedAsset){
  await ready;if(locked())return open();
  try{
   const p=await viewer.capture();
   const available=Object.keys(A.targets).filter(id=>p.framings?.[id]?.visible&&D.get(id,p.viewpoint-1));
   const asset=available.includes(selectedAsset)?selectedAsset:available.sort((a,b)=>Number(!!p.framings[b].centered)-Number(!!p.framings[a].centered))[0]||Object.keys(A.targets)[0];
   const ref=D.get(asset,p.viewpoint-1);
   form({...p,kind:'context',asset,assetId:ref?.assetKey||'',assetKey:ref?.assetKey||null,captureVersion:2});
  }catch(err){show(`<p>${e(err.message)}</p>`);}
 }
 async function detail(asset,viewpoint){
  await ready;if(locked())return open();const spec=A.targets[asset],view=D.get(asset,viewpoint);
  if(!spec||!view){show('<p>Este activo no tiene una vista de detalle en el punto actual. Regresa al recorrido y selecciona su marcador.</p>');return;}
  show(`<h3>${e(spec.title)} · Inspeccionar detalle</h3><p class="pa-note">Punto ${viewpoint+1} · ${e(route[viewpoint].name)} · <strong>${e(view.assetKey)}</strong></p><p>Arrastra para encuadrar. Usa la rueda o + / − para acercar. Conserva el activo completo dentro de la foto.</p><canvas class="pa-detail" tabindex="0" aria-label="Cámara de detalle. Arrastra para encuadrar; usa las flechas para desplazar."></canvas><div class="pa-actions"><button data-detail-zoom="-1" aria-label="Alejar detalle" disabled>−</button><output data-detail-scale role="status">Cargando imagen…</output><button data-detail-zoom="1" aria-label="Acercar detalle" disabled>+</button><button data-detail-reset disabled>Restablecer</button><button data-detail-shutter class="pa-primary" disabled>Tomar foto de detalle</button><button data-return-route>Volver al recorrido</button></div><p class="pa-note">Detalle recreado para este activo. Zoom limitado a los píxeles originales; no permite medir ni confirmar información oculta.</p>`);
  const c=dialog.querySelector('canvas'),ctx=c.getContext('2d'),img=new Image();let scale=1,cx=.5,cy=.5,drag=null,valid=false,active=true;
  let metrics;
  const controls=dialog.querySelectorAll('[data-detail-zoom], [data-detail-reset]');
  function draw(){
   if(!valid||!active)return;
   const w=Math.min(1280,img.naturalWidth),h=Math.min(img.naturalHeight,Math.round(w*img.naturalHeight/img.naturalWidth));
   c.width=w;c.height=h;c.style.maxWidth=w+'px';c.style.aspectRatio=`${w} / ${h}`;
   const m=D.frame(img.naturalWidth,img.naturalHeight,w,h,scale,cx,cy,view.box);
   scale=m.scale;cx=m.cx;cy=m.cy;metrics=m.framing;
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(img,m.x,m.y,img.naturalWidth*scale,img.naturalHeight*scale);
   dialog.querySelector('[data-detail-scale]').textContent=Math.round(scale/m.fit*100)+'%'+(scale>=.999?' · Límite de detalle':'');
   dialog.querySelector('[data-detail-zoom="-1"]').disabled=scale<=m.fit+.0001;
   dialog.querySelector('[data-detail-zoom="1"]').disabled=scale>=.999;
  }
  function zoom(d){if(valid){scale*=1+d;draw();}}
  img.onload=()=>{if(!active)return;valid=true;scale=Math.min(1280,img.naturalWidth)/img.naturalWidth;controls.forEach(b=>b.disabled=false);draw();dialog.querySelector('[data-detail-shutter]').disabled=false;};
  img.onerror=()=>{if(active){dialog.querySelector('[data-detail-scale]').textContent='Imagen no disponible';status('No se pudo cargar el detalle. Vuelve al recorrido e intenta nuevamente.');}};img.src=view.src;
  const controller=new AbortController(),o={signal:controller.signal};
  c.addEventListener('pointerdown',ev=>{if(!valid||ev.button!==0)return;drag={x:ev.clientX,y:ev.clientY};c.setPointerCapture(ev.pointerId);c.focus();},o);
  c.addEventListener('pointermove',ev=>{if(!drag)return;const rect=c.getBoundingClientRect();cx-=(ev.clientX-drag.x)*c.width/rect.width/(img.naturalWidth*scale);cy-=(ev.clientY-drag.y)*c.height/rect.height/(img.naturalHeight*scale);drag={x:ev.clientX,y:ev.clientY};draw();},o);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,()=>drag=null,o);
  c.addEventListener('wheel',ev=>{if(ev.ctrlKey)return;ev.preventDefault();if(ev.deltaY)zoom(ev.deltaY>0?-.05:.05);},{...o,passive:false});
  c.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();cx+=ev.key==='ArrowLeft'?-.02:ev.key==='ArrowRight'?.02:0;cy+=ev.key==='ArrowUp'?-.02:ev.key==='ArrowDown'?.02:0;draw();}else if(['+','=','-'].includes(ev.key)){ev.preventDefault();zoom(ev.key==='-'?-.08:.08);}},o);
  dialog.querySelectorAll('[data-detail-zoom]').forEach(b=>b.addEventListener('click',()=>zoom(Number(b.dataset.detailZoom)*.08),o));
  dialog.querySelector('[data-detail-reset]').addEventListener('click',()=>{scale=Math.min(1280,img.naturalWidth)/img.naturalWidth;cx=cy=.5;draw();},o);
  dialog.querySelector('[data-return-route]').addEventListener('click',()=>dialog.close(),o);
  dialog.querySelector('[data-detail-shutter]').addEventListener('click',()=>{
   if(!valid||!active)return;draw();
   form({dataUrl:c.toDataURL('image/jpeg',.98),width:c.width,height:c.height,kind:'detail',asset,detailAsset:asset,
    assetId:view.assetKey,assetKey:view.assetKey,captureVersion:2,nativeScale:scale,framing:metrics,
    source:view.src,sourceKind:'training-recreation',sourceWidth:img.naturalWidth,sourceHeight:img.naturalHeight,
    capturedAt:new Date().toISOString(),viewpoint:viewpoint+1,viewpointName:route[viewpoint].name,
    locationReference:route[viewpoint].locationReference,referenceType:route[viewpoint].referenceType});
  },o);
  disposeDetail=()=>{active=false;controller.abort();img.onload=img.onerror=null;};
 }
 function report(){const s=tracker.snapshot(),r=result();return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>Fiberlog Álbum de fotografías de Fielding</title><style>body{font:16px/1.5 Arial;color:#0b2545;max-width:1000px;margin:30px auto;padding:20px}img{max-width:100%;max-height:430px}article{break-inside:avoid;border-top:1px solid #ccc;padding:20px 0}dl{display:grid;grid-template-columns:180px 1fr;gap:8px}dd{margin:0;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px}@media print{body{margin:0}}</style><h1>Fiberlog · Álbum de fotografías de Fielding</h1><p>${e(s.learner.name||'Práctica anónima')} · ${e(s.learner.id||'Práctica')}</p><p>E 21st Street · Hialeah · Referencia de ubicación: ${site.selectedLatitude}, ${site.selectedLongitude}</p><p>Recreación didáctica. Estas capturas son simuladas, no fotografías reales de campo. Exportado ${e(new Date().toISOString())}.</p><p>Evaluación: ${s.assessment?e(s.assessment.passed?'APROBADO':'AÚN NO APROBADO'):'No entregado'} · Requisitos fotográficos cumplidos: ${r.acceptedPhotos}/6 · Resultado de últimas respuestas: ${s.latest}%</p><p>Comprobaciones automáticas: encuadre, resolución nativa del detalle, clasificación y documentación completada. No se verifican de forma independiente la exactitud del texto, el trabajo de campo real ni las medidas físicas. TalentLMS controla la emisión del certificado.</p><h2>Resultados por pregunta</h2><table><tr><th>Pregunta</th><th>Intentos</th><th>Correctas</th><th>Incorrectas</th></tr>${questions.map((q,i)=>`<tr><td>${e(q.id+' '+q.title)}</td><td>${s.rows[i].n}</td><td>${s.rows[i].c}</td><td>${s.rows[i].w}</td></tr>`).join('')}</table>${photos.map((p,i)=>`<article><h2>Foto ${i+1} · ${e(p.assetId)}</h2><img loading="lazy" src="${p.dataUrl}" alt="${e(p.assetId)}"><dl><dt>Activo</dt><dd>${e(A.targets[p.asset]?.title)}</dd><dt>Clasificación</dt><dd>${e(p.category)} · ${e(p.setting)}</dd><dt>Vista</dt><dd>${e(pointLabel(p.viewpointName))} · ${e(kindLabel(p.kind))}</dd><dt>Capturada UTC</dt><dd>${e(p.capturedAt)}</dd><dt>Observación</dt><dd>${e(p.observation)}</dd><dt>Requiere verificación</dt><dd>${e(p.verification)}</dd><dt>Comprobaciones de cámara</dt><dd>${A.assessPhoto(p).passed?'Cumplidas':'Requiere revisión'}</dd></dl></article>`).join('')}<p>Abre este archivo en un navegador y utiliza Imprimir → Guardar como PDF para crear una copia PDF.</p></html>`;}
 dialog.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))dialog.close();
  if(b.hasAttribute('data-open-references'))openReferences();
  if(b.dataset.recordPage!==undefined){const page=Number(b.dataset.recordPage);if(Number.isInteger(page)&&page>=0&&page<Math.ceil(fieldRecords.length/pageSize)){recordPage=page;await openReferences();}}
  if(b.dataset.visitRealStop){dialog.close();onRealStop?.(b.dataset.visitRealStop);}
  if(b.dataset.editRecord){const item=fieldRecords.find(p=>p.id===b.dataset.editRecord);if(item)recordReal(item.stopId,item);}
  if(b.dataset.deleteRecord&&!locked()){const item=fieldRecords.find(p=>p.id===b.dataset.deleteRecord);if(item)show(`<p>¿Eliminar el registro ${e(item.title)}?</p><div class="pa-actions"><button data-confirm-delete-record="${e(item.id)}">Eliminar registro</button><button data-open-references>Conservar registro</button></div>`);}
  if(b.dataset.confirmDeleteRecord&&!locked()){fieldRecords=fieldRecords.filter(p=>p.id!==b.dataset.confirmDeleteRecord);await persist();openReferences();}
  if(b.hasAttribute('data-export-field-log')){const files=[{name:'Registro_de_campo.html',data:fieldLogReport()},{name:'Registros.json',data:JSON.stringify({version:1,type:'simulated-stop-records',records:fieldRecords},null,2)}],url=URL.createObjectURL(root.OSPAlbumZip(files)),a=document.createElement('a');a.href=url;a.download='Fiberlog_Registro_de_Hallazgos.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Registro exportado con tus observaciones. No contiene fotografías de Google.');}
  if(b.dataset.editReference){const item=references.find(p=>p.id===b.dataset.editReference);if(item)reference(item);}
  if(b.dataset.deleteReference&&!locked()){const item=references.find(p=>p.id===b.dataset.deleteReference);if(item)show(`<p>¿Eliminar la referencia ${e(item.title)}?</p><div class="pa-actions"><button data-confirm-delete-reference="${e(item.id)}">Eliminar referencia</button><button data-open-references>Conservar referencia</button></div>`);}
  if(b.dataset.confirmDeleteReference&&!locked()){references=references.filter(p=>p.id!==b.dataset.confirmDeleteReference);await persist();openReferences();}
  if(b.hasAttribute('data-export-references')){const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,type:'street-view-references',references},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Fiberlog_Referencias_Street_View.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Referencias exportadas con sus enlaces y observaciones.');}
  if(b.hasAttribute('data-back-album'))open();
  if(b.hasAttribute('data-save-result')){tracker.save();open();}
  if(b.dataset.editPhoto)form(photos.find(p=>p.id===b.dataset.editPhoto));
  if(b.dataset.deletePhoto&&!locked()){const p=photos.find(p=>p.id===b.dataset.deletePhoto);show(`<p>¿Eliminar ${e(p.assetId)} de este álbum?</p><div class="pa-actions"><button data-confirm-delete="${e(p.id)}">Eliminar foto</button><button data-back-album>Conservar foto</button></div>`);}
  if(b.dataset.confirmDelete&&!locked()){photos=photos.filter(p=>p.id!==b.dataset.confirmDelete);await persist();open();}
  if(b.hasAttribute('data-export-album')){const files=[{name:'Registro_de_campo.html',data:fieldLogReport()},{name:'Registros.json',data:JSON.stringify(fieldRecords,null,2)},{name:'Album.html',data:report()},{name:'Question_Results.csv',data:tracker.csv()},{name:'Street_View_References.json',data:JSON.stringify(references,null,2)},{name:'Photo_Metadata.json',data:JSON.stringify(photos.map(({dataUrl,...metadata})=>metadata),null,2)},...photos.map((p,i)=>({name:`Photos/Photo_${String(i+1).padStart(2,'0')}.jpg`,data:Uint8Array.from(atob(p.dataUrl.split(',')[1]),c=>c.charCodeAt(0))}))];const blob=root.OSPAlbumZip(files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Fiberlog_Fielding_Photo_Album.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Álbum ZIP exportado. Abre Album.html y utiliza Imprimir para guardarlo como PDF si lo necesitas. Las fotos no se cargan automáticamente en TalentLMS.');}
  if(b.hasAttribute('data-submit-assessment')&&!locked()&&!busy){busy=true;const r=result();tracker.submitAssessment({score:r.score,passed:r.passed,acceptedPhotos:r.acceptedPhotos,routeComplete:r.routeComplete});busy=false;await open();const s=tracker.snapshot();if(s.error)status(s.error);else if(!r.passed)status('Aún no aprobado. Completa los requisitos fotográficos pendientes, visita los cinco puntos y corrige las respuestas de inspección.');else status(s.mode==='lms'?'Resultado aprobado enviado a TalentLMS. Exporta el álbum para documentar tu trabajo.':'Práctica aprobada. No se emite certificado fuera del curso.');}
 });
 dialog.addEventListener('close',()=>{disposeDetail?.();disposeDetail=null;});
 return {capture,open,detail,reference,recordReal,openReferences,closeRealRecord,visit:async index=>{await ready;if(!visited.includes(index)&&!locked()){visited.push(index);visited.sort();await persist();}},ready};
};
})(window);
