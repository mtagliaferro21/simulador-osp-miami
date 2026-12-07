(function(root){
'use strict';
// A cross-origin Maps embed cannot expose its current position to this app.
// Save the learner's shared URL, never a screenshot or the initial URL by default.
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
root.OSPRealCamera={safeUrl,normalize,flash};
})(typeof window==='undefined'?globalThis:window);
