(function(root){
'use strict';
// A cross-origin Maps embed cannot expose its current position to this app.
// New findings default to an unlocated corridor reference; legacy stop references remain readable.
function safeUrl(value){
 try{const u=new URL(String(value).trim());
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const h=u.hostname;
  if((h==='www.google.com'||h==='google.com')&&/^\/maps(?:\/|$)/.test(u.pathname))return u.href;
  if(h==='maps.google.com')return u.href;
  if(h==='maps.app.goo.gl'&&u.pathname.length>1)return u.href;
  if(h==='goo.gl'&&u.pathname.startsWith('/maps/'))return u.href;
 }catch(_){}return null;
}
function normalize(value){
 if(!value||typeof value!=='object'||!safeUrl(value.url))return null;
 const str=(key,n)=>typeof value[key]==='string'?value[key].slice(0,n):'';
 return {id:str('id',80),url:safeUrl(value.url),title:str('title',100),observation:str('observation',1200),createdAt:str('createdAt',40),sourceKind:'google-street-view-reference'};
}
async function flash(viewer){
 const layer=viewer?.querySelector('.real-camera-flash');if(!layer)return;
 layer.classList.remove('is-active');void layer.offsetWidth;layer.classList.add('is-active');
 await new Promise(resolve=>setTimeout(resolve,400));layer.classList.remove('is-active');
}
function normalizeRecord(value){
 if(!value||typeof value!=='object')return null;
 const stop=(root.OSP_REAL_STOPS||[]).find(s=>s.id===value.stopId);
 if((!stop&&value.stopId!=='general')||!Object.hasOwn(root.OSP_REAL_ASSETS||{},value.asset))return null;
 const str=(key,n)=>typeof value[key]==='string'?value[key].trim().slice(0,n):'';
 const item={id:str('id',80),stopId:stop?.id||'general',locationDescription:str('locationDescription',300),asset:value.asset,title:str('title',100),observation:str('observation',1200),verification:str('verification',1200),createdAt:str('createdAt',40),sourceKind:stop?'configured-street-view-record':'unlocated-street-view-record',captureType:'simulated',coordinates:stop?[...stop.coordinates]:null,embedUrl:(stop||root.OSP_REAL_STOPS[0]).embedUrl};
 if(!item.id||!item.title||item.observation.length<10||!item.createdAt)return null;
 return item;
}
function recordsFor(records,stopId){return records.filter(r=>r.stopId===stopId);}
root.OSPRealCamera={safeUrl,normalize,normalizeRecord,recordsFor,flash};
})(typeof window==='undefined'?globalThis:window);
