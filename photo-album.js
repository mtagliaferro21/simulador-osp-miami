(function(root){
'use strict';
root.createOSPPhotoAlbum=function({tracker,site,route,questions}){
 const A=root.OSPAssessment,e=A.escape, t=tracker.snapshot();
 const kindLabel=kind=>kind==='context'?'Contexto':'Detalle';
 const pointLabel=name=>({'Approach':'Inicio del tramo','Utility Access':'Accesos a servicios','Along the Block':'Final del tramo'}[name]||name);
 const owner=t.learner.id?`lms:${t.learner.id}`:'practice';
 const key=`fielding-v1:${owner}`;
 let photos=[],visited=[],db=null,storageError='',loaded=false,busy=false,disposeDetail=null;
 const dialog=document.createElement('dialog');dialog.className='pa-dialog';dialog.setAttribute('aria-label','Álbum de fotografías de Fielding');document.body.append(dialog);
 const locked=()=>{const s=tracker.snapshot();return s.blocked||s.readonly||s.finished||!!s.assessment?.passed;};
 const ready=new Promise(resolve=>{
   if(!root.indexedDB){storageError='El almacenamiento del navegador no está disponible. Mantén esta página abierta y exporta el álbum antes de salir.';loaded=true;resolve();return;}
   const request=indexedDB.open('fiberlog-fielding-albums',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('albums');
   request.onerror=()=>{storageError='No se pudieron restaurar las fotos. Mantén esta página abierta y exporta el álbum antes de salir.';loaded=true;resolve();};
   request.onsuccess=()=>{db=request.result;const read=db.transaction('albums').objectStore('albums').get(key);
     read.onsuccess=()=>{const data=read.result;if(data?.version===1&&data.owner===owner){photos=(data.photos||[]).map(A.normalizePhoto);visited=root.OSPRestoreRouteVisits(data);}loaded=true;resolve();};
     read.onerror=()=>{storageError='No se pudo leer el álbum guardado.';loaded=true;resolve();};};
 });
 async function persist(){
   if(!db){storageError='Las fotos solo permanecen en esta sesión. Exporta el álbum antes de salir.';return false;}
   return new Promise(resolve=>{const tx=db.transaction('albums','readwrite');tx.objectStore('albums').put({version:1,routeVersion:2,owner,photos,visited},key);tx.oncomplete=()=>{storageError='';resolve(true);};tx.onabort=tx.onerror=()=>{storageError='El almacenamiento falló o está lleno. Exporta el álbum ahora; los cambios solo permanecen en esta sesión.';resolve(false);};});
 }
 function result(){const s=tracker.snapshot();return A.evaluate(photos,visited,questions.map((q,i)=>({correct:s.rows[i].n>0&&s.rows[i].last===q.correct})),route.length);}
 function show(html){disposeDetail?.();disposeDetail=null;dialog.innerHTML=`<div class="pa-top"><h2>Álbum de fotografías de Fielding</h2><button type="button" data-close aria-label="Cerrar álbum">Cerrar</button></div>${html}<p class="pa-error" role="status" data-status></p>`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 function note(){return `<p class="pa-note">Recreación didáctica cerca de ${site.selectedLatitude}, ${site.selectedLongitude}. Las imágenes son evidencia simulada, no fotografías ni coordenadas verificadas de activos reales. Las fotos permanecen en este navegador; exporta el álbum para documentar tu trabajo.</p>${storageError?`<p class="pa-warning">${e(storageError)}</p>`:''}`;}
 function status(message){dialog.querySelector('[data-status]').textContent=message;}
 function checklist(r){return `<div class="pa-checklist">${r.slots.map(s=>`<span class="${s.passed?'pa-ok':'pa-fail'}">${s.passed?'✓':'○'} ${e(s.label)}</span>`).join('')}</div>`;}
 async function open(){await ready;const r=result(),s=tracker.snapshot();
  show(`${note()}<p><strong>Requisitos:</strong> fotografías de contexto y detalle de OH Fiber Splice Closure, UG Access Cover y Storm Drain Inlet. Recorre los ${route.length} puntos y responde correctamente las cuatro preguntas.</p>
   <p>Requisitos fotográficos aceptados: <strong>${r.acceptedPhotos}/6</strong> · Recorrido: <strong>${visited.length}/${route.length}</strong> puntos · Preguntas: <strong>${questions.filter((q,i)=>s.rows[i].last===q.correct).length}/4</strong></p>${checklist(r)}
   <p class="pa-note">La validación utiliza el encuadre, la resolución nativa del detalle, la clasificación y la documentación completada. No evalúa mediante IA la exactitud del texto libre ni la competencia fotográfica en campo real.</p>
   <div class="pa-actions"><button data-export-album ${photos.length?'':'disabled'}>Exportar álbum</button><button data-submit-assessment class="pa-primary" ${locked()?'disabled':''}>Evaluar entrega final</button></div>
   ${s.pending||s.error?`<p class="pa-error">${e(s.error)}</p><button data-save-result>Reintentar guardado</button>`:""}
   ${s.assessment?`<p class="${s.assessment.passed?'pa-ok':'pa-fail'}"><strong>${s.assessment.passed?(s.mode==='lms'&&!s.saved?'APROBACIÓN PENDIENTE DE GUARDADO':'APROBADO'):'AÚN NO APROBADO'}</strong> · ${s.assessment.score}% · ${e(s.assessment.timestamp)}${s.mode==='practice'?' · Resultado de práctica; no se emite certificado.':''}</p>`:''}
   <div class="pa-cards">${photos.map(p=>{const a=A.assessPhoto(p);return `<article class="pa-card"><img src="${p.dataUrl}" alt="${e(p.assetId+' '+kindLabel(p.kind))}"><strong>${e(p.assetId)} · ${e(A.targets[p.asset]?.title)}</strong><p>${e(kindLabel(p.kind))} · ${e(pointLabel(p.viewpointName))}</p><p class="${a.passed?'pa-ok':'pa-fail'}">${a.passed?'Requisitos de captura cumplidos':'Requiere revisión'}</p><p>${e(p.observation)}</p><div class="pa-actions"><button data-edit-photo="${e(p.id)}">Revisar</button><button data-delete-photo="${e(p.id)}" ${locked()?'disabled':''}>Eliminar</button></div></article>`;}).join('')}</div>${photos.length?'':'<p>Todavía no hay fotos. Cierra el álbum, encuadra un activo y selecciona Tomar foto.</p>'}`);
 }
 function form(p){
  show(`<form class="pa-form"><div class="pa-grid"><div><img class="pa-preview" src="${p.dataUrl}" alt="Tu captura con la cámara simulada"><p class="pa-note">${e(kindLabel(p.kind))} · ${e(pointLabel(p.viewpointName))} · ${e(p.capturedAt)}</p><div data-checks></div></div><div>
   <label>Activo<select name="asset">${Object.entries(A.targets).map(([id,a])=>`<option value="${id}" ${p.asset===id?'selected':''}>${e(a.title)}</option>`).join('')}</select></label>
   <label>Categoría del servicio<select name="category"><option value="">Selecciona una categoría</option>${['Water','Power','Telco','Stormwater','Sewer','Unverified'].map(v=>`<option value="${v}" ${p.category===v?'selected':''}>${v==='Unverified'?'Por verificar':v}</option>`).join('')}</select></label>
   <label>Instalación<select name="setting"><option value="">Selecciona una instalación</option>${['OH','UG'].map(v=>`<option ${p.setting===v?'selected':''}>${v}</option>`).join('')}</select></label>
   <label>ID de fotografía / activo<input name="assetId" maxlength="60" required minlength="3" value="${e(p.assetId||'')}"></label>
   <label>Observación visible<textarea name="observation" maxlength="600" required minlength="20" placeholder="Describe lo que realmente se observa.">${e(p.observation||'')}</textarea></label>
   <label>Información por verificar<textarea name="verification" maxlength="600" required minlength="20" placeholder="Indica qué no puede confirmarse con la imagen y qué verificación se necesita.">${e(p.verification||'')}</textarea></label>
   <div class="pa-actions"><button type="submit" class="pa-primary" ${locked()?'disabled':''}>Guardar foto</button><button type="button" data-back-album>Volver al álbum</button></div></div></div></form>`);
  const f=dialog.querySelector('form');
  function read(){const values=Object.fromEntries(new FormData(f));return {...p,...values,framing:p.kind==='context'?p.framings?.[values.asset]:values.asset===p.detailAsset?p.framing:{visible:false}};}
  function checks(){const a=A.assessPhoto(read());dialog.querySelector('[data-checks]').innerHTML=`<ul>${a.checks.map(c=>`<li class="${c.ok?'pa-ok':'pa-fail'}">${c.ok?'✓':'○'} ${e(c.name)}</li>`).join('')}</ul>`;}
  f.addEventListener('input',checks);checks();
  f.addEventListener('submit',async ev=>{ev.preventDefault();if(locked()||busy)return;busy=true;const item=read();item.id=p.id||crypto.randomUUID();const i=photos.findIndex(x=>x.id===item.id);if(i<0){if(photos.length>=24){status('Máximo 24 fotos. Elimina una foto que no necesites antes de agregar otra.');busy=false;return;}photos.push(item);}else photos[i]=item;await persist();busy=false;await open();});
 }
 async function capture(viewer){await ready;if(locked())return open();try{const p=await viewer.capture();form({...p,kind:'context',asset:'splice',width:p.width,height:p.height});}catch(err){show(`<p>${e(err.message)}</p>`);}}
 async function detail(asset,viewpoint){
  await ready;if(locked())return open();const spec=A.targets[asset];if(!spec)return;
  show(`<h3>${e(spec.title)} · Cámara de detalle</h3><p>Arrastra para encuadrar el activo. Usa la rueda o los controles de zoom. Incluye el activo completo y una referencia de su entorno.</p><canvas class="pa-detail" tabindex="0" aria-label="Cámara de detalle. Arrastra para encuadrar; usa las flechas para desplazar."></canvas><div class="pa-actions"><button data-detail-zoom="-1">Alejar</button><button data-detail-reset>Restablecer</button><button data-detail-zoom="1">Acercar</button><button data-detail-shutter class="pa-primary" disabled>Tomar foto de detalle</button></div><p class="pa-note">Imagen de detalle en resolución nativa. El zoom se detiene en el límite de detalle disponible.</p>`);
  const c=dialog.querySelector('canvas'),ctx=c.getContext('2d'),img=new Image();let scale=1,cx=.5,cy=.5,drag=null,valid=false,active=true;
  let metrics;
  function draw(){if(!valid||!active)return;const w=Math.min(1280,img.width),h=Math.round(w*9/16);c.width=w;c.height=h;
   const min=Math.max(w/img.width,h/img.height);scale=Math.max(min,Math.min(1,scale));cx=Math.max(w/2/scale/img.width,Math.min(1-w/2/scale/img.width,cx));cy=Math.max(h/2/scale/img.height,Math.min(1-h/2/scale/img.height,cy));
   const x=w/2-cx*img.width*scale,y=h/2-cy*img.height*scale;ctx.drawImage(img,x,y,img.width*scale,img.height*scale);
   const [l,t,r,b]=spec.box;const box=[(x+l*img.width*scale)/w,(y+t*img.height*scale)/h,(x+r*img.width*scale)/w,(y+b*img.height*scale)/h];
   metrics={visible:box[0]>=0&&box[1]>=0&&box[2]<=1&&box[3]<=1,margin:Math.min(box[0],box[1],1-box[2],1-box[3]),occupancy:(box[2]-box[0])*(box[3]-box[1]),centered:true};
  }
  function zoom(d){scale*=1+d;draw();}
  img.onload=()=>{if(!active)return;valid=true;scale=1280/img.width;draw();dialog.querySelector('[data-detail-shutter]').disabled=false;};
  img.onerror=()=>status('Imagen de detalle no disponible. Cierra e intenta nuevamente.');img.src=`./photos/hialeah/${spec.photo}.webp`;
  const controller=new AbortController(),o={signal:controller.signal};
  c.addEventListener('pointerdown',ev=>{drag={x:ev.clientX,y:ev.clientY};c.setPointerCapture(ev.pointerId);},o);
  c.addEventListener('pointermove',ev=>{if(!drag)return;const rect=c.getBoundingClientRect();cx-=(ev.clientX-drag.x)*c.width/rect.width/(img.width*scale);cy-=(ev.clientY-drag.y)*c.height/rect.height/(img.height*scale);drag={x:ev.clientX,y:ev.clientY};draw();},o);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,()=>drag=null,o);
  c.addEventListener('wheel',ev=>{ev.preventDefault();zoom(ev.deltaY>0?-.05:.05);},{...o,passive:false});
  c.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();cx+=ev.key==='ArrowLeft'?-.02:ev.key==='ArrowRight'?.02:0;cy+=ev.key==='ArrowUp'?-.02:ev.key==='ArrowDown'?.02:0;draw();}},o);
  dialog.querySelectorAll('[data-detail-zoom]').forEach(b=>b.addEventListener('click',()=>zoom(Number(b.dataset.detailZoom)*.08),o));
  dialog.querySelector('[data-detail-reset]').addEventListener('click',()=>{scale=1280/img.width;cx=cy=.5;draw();},o);
  dialog.querySelector('[data-detail-shutter]').addEventListener('click',()=>{draw();const p={dataUrl:c.toDataURL('image/jpeg',.94),width:c.width,height:c.height,kind:'detail',asset,detailAsset:asset,nativeScale:scale,framing:metrics,source:img.getAttribute('src'),sourceKind:'training-recreation',capturedAt:new Date().toISOString(),viewpoint:viewpoint+1,viewpointName:route[viewpoint].name,locationReference:route[viewpoint].locationReference||[site.selectedLatitude,site.selectedLongitude]};form(p);},o);
  disposeDetail=()=>{active=false;controller.abort();img.onload=img.onerror=null;};
 }
 function report(){const s=tracker.snapshot(),r=result();return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>Fiberlog Álbum de fotografías de Fielding</title><style>body{font:16px/1.5 Arial;color:#0b2545;max-width:1000px;margin:30px auto;padding:20px}img{max-width:100%;max-height:430px}article{break-inside:avoid;border-top:1px solid #ccc;padding:20px 0}dl{display:grid;grid-template-columns:180px 1fr;gap:8px}dd{margin:0;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px}@media print{body{margin:0}}</style><h1>Fiberlog · Álbum de fotografías de Fielding</h1><p>${e(s.learner.name||'Práctica anónima')} · ${e(s.learner.id||'Práctica')}</p><p>E 21st Street · Hialeah · Referencia de ubicación: ${site.selectedLatitude}, ${site.selectedLongitude}</p><p>Recreación didáctica. Estas capturas son simuladas, no fotografías reales de campo. Exportado ${e(new Date().toISOString())}.</p><p>Evaluación: ${s.assessment?e(s.assessment.passed?'APROBADO':'AÚN NO APROBADO'):'No entregado'} · Requisitos fotográficos cumplidos: ${r.acceptedPhotos}/6 · Resultado de últimas respuestas: ${s.latest}%</p><p>Comprobaciones automáticas: encuadre, resolución nativa del detalle, clasificación y documentación completada. No se verifican de forma independiente la exactitud del texto, el trabajo de campo real ni las medidas físicas. TalentLMS controla la emisión del certificado.</p><h2>Resultados por pregunta</h2><table><tr><th>Pregunta</th><th>Intentos</th><th>Correctas</th><th>Incorrectas</th></tr>${questions.map((q,i)=>`<tr><td>${e(q.id+' '+q.title)}</td><td>${s.rows[i].n}</td><td>${s.rows[i].c}</td><td>${s.rows[i].w}</td></tr>`).join('')}</table>${photos.map((p,i)=>`<article><h2>Foto ${i+1} · ${e(p.assetId)}</h2><img src="${p.dataUrl}" alt="${e(p.assetId)}"><dl><dt>Activo</dt><dd>${e(A.targets[p.asset]?.title)}</dd><dt>Clasificación</dt><dd>${e(p.category)} · ${e(p.setting)}</dd><dt>Vista</dt><dd>${e(pointLabel(p.viewpointName))} · ${e(kindLabel(p.kind))}</dd><dt>Capturada UTC</dt><dd>${e(p.capturedAt)}</dd><dt>Observación</dt><dd>${e(p.observation)}</dd><dt>Requiere verificación</dt><dd>${e(p.verification)}</dd><dt>Comprobaciones de cámara</dt><dd>${A.assessPhoto(p).passed?'Cumplidas':'Requiere revisión'}</dd></dl></article>`).join('')}<p>Abre este archivo en un navegador y utiliza Imprimir → Guardar como PDF para crear una copia PDF.</p></html>`;}
 dialog.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))dialog.close();
  if(b.hasAttribute('data-back-album'))open();
  if(b.hasAttribute('data-save-result')){tracker.save();open();}
  if(b.dataset.editPhoto)form(photos.find(p=>p.id===b.dataset.editPhoto));
  if(b.dataset.deletePhoto&&!locked()){const p=photos.find(p=>p.id===b.dataset.deletePhoto);show(`<p>¿Eliminar ${e(p.assetId)} de este álbum?</p><div class="pa-actions"><button data-confirm-delete="${e(p.id)}">Eliminar foto</button><button data-back-album>Conservar foto</button></div>`);}
  if(b.dataset.confirmDelete&&!locked()){photos=photos.filter(p=>p.id!==b.dataset.confirmDelete);await persist();open();}
  if(b.hasAttribute('data-export-album')){const files=[{name:'Album.html',data:report()},{name:'Question_Results.csv',data:tracker.csv()},{name:'Photo_Metadata.json',data:JSON.stringify(photos.map(({dataUrl,...metadata})=>metadata),null,2)},...photos.map((p,i)=>({name:`Photos/Photo_${String(i+1).padStart(2,'0')}.jpg`,data:Uint8Array.from(atob(p.dataUrl.split(',')[1]),c=>c.charCodeAt(0))}))];const blob=root.OSPAlbumZip(files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Fiberlog_Fielding_Photo_Album.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Álbum ZIP exportado. Abre Album.html y utiliza Imprimir para guardarlo como PDF si lo necesitas. Las fotos no se cargan automáticamente en TalentLMS.');}
  if(b.hasAttribute('data-submit-assessment')&&!locked()&&!busy){busy=true;const r=result();tracker.submitAssessment({score:r.score,passed:r.passed,acceptedPhotos:r.acceptedPhotos,routeComplete:r.routeComplete});busy=false;await open();const s=tracker.snapshot();if(s.error)status(s.error);else if(!r.passed)status('Aún no aprobado. Completa los requisitos fotográficos pendientes, visita los cinco puntos y corrige las respuestas de inspección.');else status(s.mode==='lms'?'Resultado aprobado enviado a TalentLMS. Exporta el álbum para documentar tu trabajo.':'Práctica aprobada. No se emite certificado fuera del curso.');}
 });
 dialog.addEventListener('close',()=>{disposeDetail?.();disposeDetail=null;});
 return {capture,open,detail,visit:async index=>{await ready;if(!visited.includes(index)&&!locked()){visited.push(index);visited.sort();await persist();}},ready};
};
})(window);
