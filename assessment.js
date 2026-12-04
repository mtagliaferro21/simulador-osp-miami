/* Explicit, deterministic rubric for the simulated camera, not AI image inspection. */
(function(root){
  'use strict';
  const targets={
    splice:{title:'OH Fiber Splice Closure',category:'Telco',setting:'OH',photo:'fiber',box:[.45,.42,.67,.62]},
    cover:{title:'UG Access Cover',category:'Unverified',setting:'UG',photo:'handhole',box:[.42,.59,.95,.94]},
    drain:{title:'Storm Drain Inlet',category:'Stormwater',setting:'UG',photo:'drain',box:[.16,.43,.83,.97]}
  };
  const required=Object.keys(targets).flatMap(id=>['context','detail'].map(kind=>({id,kind,label:targets[id].title+' · '+(kind==='context'?'Contexto':'Detalle')})));
  // Keep previously saved captures valid after the overhead terminology change.
  function normalizePhoto(p){
    return {...p,setting:p.setting==='AE'?'OH':p.setting,
      viewpointName:typeof p.viewpointName==='string'?p.viewpointName.replace(/\bAE\b/g,'OH'):p.viewpointName};
  }
  function assessPhoto(p){
    p=normalizePhoto(p);
    const t=targets[p.asset], checks=[];
    const add=(name,ok)=>checks.push({name,ok:!!ok});
    add('Captura válida del simulador',p.sourceKind==='training-recreation'&&!!p.capturedAt&&!!p.dataUrl?.startsWith('data:image/jpeg;base64,'));
    add('Activo correctamente identificado',!!t&&p.category===t.category&&p.setting===t.setting);
    add(p.kind==='context'?'Activo ubicado dentro del encuadre':'Activo completo dentro del encuadre',p.framing?.visible&&p.framing?.margin>=.025);
    add('Tamaño útil del activo',p.kind==='context'?p.framing?.centered:p.framing?.occupancy>=.06);
    add('Detalle en resolución nativa',p.kind==='context'||(p.nativeScale<=1.001&&p.width>=640&&p.height>=360));
    add('Documentación completada',(p.assetId||'').trim().length>=3&&(p.observation||'').trim().length>=20&&(p.verification||'').trim().length>=20);
    return {checks,passed:checks.every(c=>c.ok)};
  }
  function evaluate(photos,visited,questions,routeCount=5){
    const valid=photos.filter(p=>assessPhoto(p).passed);
    function paired(p){
      return valid.some(other=>other.asset===p.asset&&other.kind!==p.kind&&
        (p.captureVersion!==2&&other.captureVersion!==2 ||
          p.captureVersion===2&&other.captureVersion===2&&!!p.assetKey&&p.assetKey===other.assetKey&&
          p.viewpoint===other.viewpoint&&p.assetId.trim()===other.assetId.trim()));
    }
    const slots=required.map(r=>({...r,passed:valid.some(p=>p.asset===r.id&&p.kind===r.kind&&paired(p))}));
    const routeComplete=Number.isInteger(routeCount)&&routeCount>0&&Array.from({length:routeCount},(_,i)=>i).every(n=>visited.includes(n));
    const questionsComplete=questions.length>0&&questions.every(q=>q.correct);
    const score=Math.round(100*(slots.filter(s=>s.passed).length+questions.filter(q=>q.correct).length)/(slots.length+questions.length));
    return {passed:routeComplete&&questionsComplete&&slots.every(s=>s.passed),score,slots,routeComplete,questionsComplete,acceptedPhotos:slots.filter(s=>s.passed).length};
  }
  function escape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  root.OSPAssessment={targets,required,normalizePhoto,assessPhoto,evaluate,escape};
  if(typeof module!=='undefined')module.exports=root.OSPAssessment;
})(typeof window==='undefined'?globalThis:window);
