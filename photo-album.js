(function(root){
'use strict';
root.createOSPPhotoAlbum=function({tracker,site,route,questions}){
 const A=root.OSPAssessment,e=A.escape, t=tracker.snapshot();
 const owner=t.learner.id?`lms:${t.learner.id}`:'practice';
 const key=`fielding-v1:${owner}`;
 let photos=[],visited=[],db=null,storageError='',loaded=false,busy=false,disposeDetail=null;
 const dialog=document.createElement('dialog');dialog.className='pa-dialog';dialog.setAttribute('aria-label','Fielding Photo Album');document.body.append(dialog);
 const locked=()=>{const s=tracker.snapshot();return s.blocked||s.readonly||s.finished||!!s.assessment?.passed;};
 const ready=new Promise(resolve=>{
   if(!root.indexedDB){storageError='Browser storage is unavailable. Keep this page open and export the album before leaving.';loaded=true;resolve();return;}
   const request=indexedDB.open('fiberlog-fielding-albums',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('albums');
   request.onerror=()=>{storageError='Photos could not be restored. Keep this page open and export the album before leaving.';loaded=true;resolve();};
   request.onsuccess=()=>{db=request.result;const read=db.transaction('albums').objectStore('albums').get(key);
     read.onsuccess=()=>{const data=read.result;if(data?.version===1&&data.owner===owner){photos=data.photos||[];visited=data.visited||[];}loaded=true;resolve();};
     read.onerror=()=>{storageError='Saved album could not be read.';loaded=true;resolve();};};
 });
 async function persist(){
   if(!db){storageError='Photos remain in this session only. Export the album before leaving.';return false;}
   return new Promise(resolve=>{const tx=db.transaction('albums','readwrite');tx.objectStore('albums').put({version:1,owner,photos,visited},key);tx.oncomplete=()=>{storageError='';resolve(true);};tx.onabort=tx.onerror=()=>{storageError='Album storage failed or is full. Export the album now; changes remain in this session only.';resolve(false);};});
 }
 function result(){const s=tracker.snapshot();return A.evaluate(photos,visited,questions.map((q,i)=>({correct:s.rows[i].n>0&&s.rows[i].last===q.correct})));}
 function show(html){disposeDetail?.();disposeDetail=null;dialog.innerHTML=`<div class="pa-top"><h2>Fielding Photo Album</h2><button type="button" data-close aria-label="Close album">Close</button></div>${html}<p class="pa-error" role="status" data-status></p>`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 function note(){return `<p class="pa-note">Training recreation near ${site.selectedLatitude}, ${site.selectedLongitude}. Images are simulated evidence, not photographs or verified coordinates of real assets. Photos stay in this browser; export your album for documentation.</p>${storageError?`<p class="pa-warning">${e(storageError)}</p>`:''}`;}
 function status(message){dialog.querySelector('[data-status]').textContent=message;}
 function checklist(r){return `<div class="pa-checklist">${r.slots.map(s=>`<span class="${s.passed?'pa-ok':'pa-fail'}">${s.passed?'✓':'○'} ${e(s.label)}</span>`).join('')}</div>`;}
 async function open(){await ready;const r=result(),s=tracker.snapshot();
  show(`${note()}<p><strong>Required:</strong> context and detail photographs for AE Fiber Splice Closure, UG Access Cover and Storm Drain Inlet. Visit all three viewpoints and answer all four inspection questions correctly.</p>
   <p>Accepted photo requirements: <strong>${r.acceptedPhotos}/6</strong> · Route: <strong>${visited.length}/3</strong> viewpoints · Questions: <strong>${questions.filter((q,i)=>s.rows[i].last===q.correct).length}/4</strong></p>${checklist(r)}
   <p class="pa-note">Checks use camera geometry, native detail resolution, category selection and completed documentation. Free-text accuracy and real-world photographic competence are not interpreted by AI.</p>
   <div class="pa-actions"><button data-export-album ${photos.length?'':'disabled'}>Export Album</button><button data-submit-assessment class="pa-primary" ${locked()?'disabled':''}>Evaluate Final Submission</button></div>
   ${s.pending||s.error?`<p class="pa-error">${e(s.error)}</p><button data-save-result>Retry Saving Result</button>`:""}
   ${s.assessment?`<p class="${s.assessment.passed?'pa-ok':'pa-fail'}"><strong>${s.assessment.passed?(s.mode==='lms'&&!s.saved?'PASS PENDING SAVE':'PASSED'):'NOT YET PASSED'}</strong> · ${s.assessment.score}% · ${e(s.assessment.timestamp)}${s.mode==='practice'?' · Practice result; no certificate issued.':''}</p>`:''}
   <div class="pa-cards">${photos.map(p=>{const a=A.assessPhoto(p);return `<article class="pa-card"><img src="${p.dataUrl}" alt="${e(p.assetId+' '+p.kind)}"><strong>${e(p.assetId)} · ${e(A.targets[p.asset]?.title)}</strong><p>${e(p.kind)} · ${e(p.viewpointName)}</p><p class="${a.passed?'pa-ok':'pa-fail'}">${a.passed?'Capture requirements met':'Needs revision'}</p><p>${e(p.observation)}</p><div class="pa-actions"><button data-edit-photo="${e(p.id)}">Review</button><button data-delete-photo="${e(p.id)}" ${locked()?'disabled':''}>Remove</button></div></article>`;}).join('')}</div>${photos.length?'':'<p>No photos yet. Close this album, frame an asset and select Take Photo.</p>'}`);
 }
 function form(p){
  show(`<form class="pa-form"><div class="pa-grid"><div><img class="pa-preview" src="${p.dataUrl}" alt="Your simulated camera capture"><p class="pa-note">${e(p.kind)} · ${e(p.viewpointName)} · ${e(p.capturedAt)}</p><div data-checks></div></div><div>
   <label>Asset<select name="asset">${Object.entries(A.targets).map(([id,a])=>`<option value="${id}" ${p.asset===id?'selected':''}>${e(a.title)}</option>`).join('')}</select></label>
   <label>Utility category<select name="category"><option value="">Select category</option>${['Water','Power','Telco','Stormwater','Sewer','Unverified'].map(v=>`<option ${p.category===v?'selected':''}>${v}</option>`).join('')}</select></label>
   <label>Installation<select name="setting"><option value="">Select installation</option>${['AE','UG'].map(v=>`<option ${p.setting===v?'selected':''}>${v}</option>`).join('')}</select></label>
   <label>Photo / asset ID<input name="assetId" maxlength="60" required minlength="3" value="${e(p.assetId||'')}"></label>
   <label>Visible observation<textarea name="observation" maxlength="600" required minlength="20" placeholder="Describe what is actually visible.">${e(p.observation||'')}</textarea></label>
   <label>Information to verify<textarea name="verification" maxlength="600" required minlength="20" placeholder="State what the image cannot establish and the verification needed.">${e(p.verification||'')}</textarea></label>
   <div class="pa-actions"><button type="submit" class="pa-primary" ${locked()?'disabled':''}>Save Photo</button><button type="button" data-back-album>Back to Album</button></div></div></div></form>`);
  const f=dialog.querySelector('form');
  function read(){const values=Object.fromEntries(new FormData(f));return {...p,...values,framing:p.kind==='context'?p.framings?.[values.asset]:values.asset===p.detailAsset?p.framing:{visible:false}};}
  function checks(){const a=A.assessPhoto(read());dialog.querySelector('[data-checks]').innerHTML=`<ul>${a.checks.map(c=>`<li class="${c.ok?'pa-ok':'pa-fail'}">${c.ok?'✓':'○'} ${e(c.name)}</li>`).join('')}</ul>`;}
  f.addEventListener('input',checks);checks();
  f.addEventListener('submit',async ev=>{ev.preventDefault();if(locked()||busy)return;busy=true;const item=read();item.id=p.id||crypto.randomUUID();const i=photos.findIndex(x=>x.id===item.id);if(i<0){if(photos.length>=24){status('Maximum 24 photos. Remove an unused photo before adding another.');busy=false;return;}photos.push(item);}else photos[i]=item;await persist();busy=false;await open();});
 }
 async function capture(viewer){await ready;if(locked())return open();try{const p=viewer.capture();form({...p,kind:'context',asset:'splice',width:p.width,height:p.height});}catch(err){show(`<p>${e(err.message)}</p>`);}}
 async function detail(asset,viewpoint){
  await ready;if(locked())return open();const spec=A.targets[asset];if(!spec)return;
  show(`<h3>${e(spec.title)} · Detail camera</h3><p>Drag to frame the asset. Use the wheel or zoom controls. Include the whole asset and surrounding reference.</p><canvas class="pa-detail" tabindex="0" aria-label="Detail camera. Drag to frame; use arrow keys to pan."></canvas><div class="pa-actions"><button data-detail-zoom="-1">Zoom Out</button><button data-detail-reset>Reset</button><button data-detail-zoom="1">Zoom In</button><button data-detail-shutter class="pa-primary" disabled>Take Detail Photo</button></div><p class="pa-note">Native detail image. Zoom stops at its available resolution.</p>`);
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
  img.onerror=()=>status('Detail image unavailable. Close and try again.');img.src=`./photos/hialeah/${spec.photo}.webp`;
  const controller=new AbortController(),o={signal:controller.signal};
  c.addEventListener('pointerdown',ev=>{drag={x:ev.clientX,y:ev.clientY};c.setPointerCapture(ev.pointerId);},o);
  c.addEventListener('pointermove',ev=>{if(!drag)return;const rect=c.getBoundingClientRect();cx-=(ev.clientX-drag.x)*c.width/rect.width/(img.width*scale);cy-=(ev.clientY-drag.y)*c.height/rect.height/(img.height*scale);drag={x:ev.clientX,y:ev.clientY};draw();},o);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,()=>drag=null,o);
  c.addEventListener('wheel',ev=>{ev.preventDefault();zoom(ev.deltaY>0?-.05:.05);},{...o,passive:false});
  c.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();cx+=ev.key==='ArrowLeft'?-.02:ev.key==='ArrowRight'?.02:0;cy+=ev.key==='ArrowUp'?-.02:ev.key==='ArrowDown'?.02:0;draw();}},o);
  dialog.querySelectorAll('[data-detail-zoom]').forEach(b=>b.addEventListener('click',()=>zoom(Number(b.dataset.detailZoom)*.08),o));
  dialog.querySelector('[data-detail-reset]').addEventListener('click',()=>{scale=1280/img.width;cx=cy=.5;draw();},o);
  dialog.querySelector('[data-detail-shutter]').addEventListener('click',()=>{draw();const p={dataUrl:c.toDataURL('image/jpeg',.94),width:c.width,height:c.height,kind:'detail',asset,detailAsset:asset,nativeScale:scale,framing:metrics,source:img.getAttribute('src'),sourceKind:'training-recreation',capturedAt:new Date().toISOString(),viewpoint:viewpoint+1,viewpointName:route[viewpoint].name,locationReference:[site.selectedLatitude,site.selectedLongitude]};form(p);},o);
  disposeDetail=()=>{active=false;controller.abort();img.onload=img.onerror=null;};
 }
 function report(){const s=tracker.snapshot(),r=result();return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>Fiberlog Fielding Photo Album</title><style>body{font:16px/1.5 Arial;color:#0b2545;max-width:1000px;margin:30px auto;padding:20px}img{max-width:100%;max-height:430px}article{break-inside:avoid;border-top:1px solid #ccc;padding:20px 0}dl{display:grid;grid-template-columns:180px 1fr;gap:8px}dd{margin:0;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px}@media print{body{margin:0}}</style><h1>Fiberlog · Fielding Photo Album</h1><p>${e(s.learner.name||'Anonymous practice')} · ${e(s.learner.id||'Practice')}</p><p>E 21st Street · Hialeah · Location reference: ${site.selectedLatitude}, ${site.selectedLongitude}</p><p>Training recreation. These are simulated captures, not real field photographs. Exported ${e(new Date().toISOString())}.</p><p>Assessment: ${s.assessment?e(s.assessment.passed?'PASSED':'NOT YET PASSED'):'Not submitted'} · Camera requirements met: ${r.acceptedPhotos}/6 · Questions latest score: ${s.latest}%</p><p>Automatic checks: target framing, native detail sampling, category and documentation completeness. Text accuracy, real-world fieldwork and physical measurements are not independently verified. Certificate issuance is controlled by TalentLMS.</p><h2>Question results</h2><table><tr><th>Question</th><th>Attempts</th><th>Correct</th><th>Incorrect</th></tr>${questions.map((q,i)=>`<tr><td>${e(q.id+' '+q.title)}</td><td>${s.rows[i].n}</td><td>${s.rows[i].c}</td><td>${s.rows[i].w}</td></tr>`).join('')}</table>${photos.map((p,i)=>`<article><h2>Photo ${i+1} · ${e(p.assetId)}</h2><img src="${p.dataUrl}" alt="${e(p.assetId)}"><dl><dt>Asset</dt><dd>${e(A.targets[p.asset]?.title)}</dd><dt>Classification</dt><dd>${e(p.category)} · ${e(p.setting)}</dd><dt>View</dt><dd>${e(p.viewpointName)} · ${e(p.kind)}</dd><dt>Captured UTC</dt><dd>${e(p.capturedAt)}</dd><dt>Observation</dt><dd>${e(p.observation)}</dd><dt>Requires verification</dt><dd>${e(p.verification)}</dd><dt>Camera checks</dt><dd>${A.assessPhoto(p).passed?'Met':'Needs revision'}</dd></dl></article>`).join('')}<p>Open this file in a browser and use Print → Save as PDF for a PDF copy.</p></html>`;}
 dialog.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))dialog.close();
  if(b.hasAttribute('data-back-album'))open();
  if(b.hasAttribute('data-save-result')){tracker.save();open();}
  if(b.dataset.editPhoto)form(photos.find(p=>p.id===b.dataset.editPhoto));
  if(b.dataset.deletePhoto&&!locked()){const p=photos.find(p=>p.id===b.dataset.deletePhoto);show(`<p>Remove ${e(p.assetId)} from this album?</p><div class="pa-actions"><button data-confirm-delete="${e(p.id)}">Remove Photo</button><button data-back-album>Keep Photo</button></div>`);}
  if(b.dataset.confirmDelete&&!locked()){photos=photos.filter(p=>p.id!==b.dataset.confirmDelete);await persist();open();}
  if(b.hasAttribute('data-export-album')){const files=[{name:'Album.html',data:report()},{name:'Question_Results.csv',data:tracker.csv()},{name:'Photo_Metadata.json',data:JSON.stringify(photos.map(({dataUrl,...metadata})=>metadata),null,2)},...photos.map((p,i)=>({name:`Photos/Photo_${String(i+1).padStart(2,'0')}.jpg`,data:Uint8Array.from(atob(p.dataUrl.split(',')[1]),c=>c.charCodeAt(0))}))];const blob=root.OSPAlbumZip(files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Fiberlog_Fielding_Photo_Album.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Album ZIP exported. Open Album.html inside it and print to PDF if needed. Photos are not automatically uploaded to TalentLMS.');}
  if(b.hasAttribute('data-submit-assessment')&&!locked()&&!busy){busy=true;const r=result();tracker.submitAssessment({score:r.score,passed:r.passed,acceptedPhotos:r.acceptedPhotos,routeComplete:r.routeComplete});busy=false;await open();const s=tracker.snapshot();if(s.error)status(s.error);else if(!r.passed)status('Not yet passed. Complete the missing photo requirements, visit all viewpoints and correct the inspection answers.');else status(s.mode==='lms'?'Passed result sent to TalentLMS. Export your album for documentation.':'Practice passed. No certificate is issued outside the course.');}
 });
 dialog.addEventListener('close',()=>{disposeDetail?.();disposeDetail=null;});
 return {capture,open,detail,visit:async index=>{await ready;if(!visited.includes(index)&&!locked()){visited.push(index);visited.sort();await persist();}},ready};
};
})(window);
