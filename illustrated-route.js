"use strict";
// Native 1774 × 887 spherical images; no upscaling or synthetic detail overlays.
window.OSP_ILLUSTRATED_ROUTE = [
  {name:"Approach",src:"./photos/hialeah/route-1.webp",forward:[45.4,60],back:[99.5,60],
    assets:[["drain",26,77],["cover",78.5,69],["hydrant",30,63],["meter",26,69],["sewer",39,78],["light",36,43],["distribution",74,20],["fiber",64,40],["splice",78.3,34.5],["slack",83.5,37],["riser",74.7,60],["tree",24,40]]},
  {name:"Utility Access",src:"./photos/hialeah/route-2.webp",forward:[45.4,60],back:[99.5,60],
    assets:[["drain",15,85],["cover",86.8,76.5],["hydrant",21,67],["meter",15,75.5],["light",31.4,47],["distribution",79.5,9],["fiber",65,32],["splice",85.5,25.4],["slack",91,28],["riser",81.6,63],["tree",16,42]]},
  {name:"Along the Block",src:"./photos/hialeah/route-3.webp",forward:[45.4,60],back:[99.5,60],
    assets:[["cover",94.5,64],["hydrant",5.2,57],["light",10.7,46],["distribution",93,25],["fiber",62,33],["splice",95.2,35.7],["slack",97,39],["riser",93.5,57],["tree",6,43]]}
];

window.mountIllustratedRoute = function(host, utilities, escapeHtml, saved, onVisit=()=>{}) {
  const nodes = window.OSP_ILLUSTRATED_ROUTE;
  const numbers = Object.fromEntries(nodes[0].assets.map(([id],i)=>[id,i+1]));
  const pose = saved || {index:0,x:58,y:-12,zoom:1};
  pose.index = Math.max(0,Math.min(nodes.length-1,pose.index));
  let renderer, resize, drag, disposed=false, imageReady=false;
  const abort = new AbortController();
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const options = {signal:abort.signal};
  function update() {
    renderer?.update(pose.x,pose.y,pose.zoom);
    host.querySelector('[data-route-zoom-label]').textContent=Math.round(pose.zoom*100)+'%';
    host.querySelector('[data-route-zoom="-1"]').disabled=pose.zoom<=.9;
    host.querySelector('[data-route-zoom="1"]').disabled=pose.zoom>=1.2;
  }
  function zoom(delta) {pose.zoom=clamp(Math.round((pose.zoom+delta)*100)/100,.9,1.2);update();}
  function mount(focus) {
    renderer?.dispose(); renderer=null; resize?.disconnect(); drag=null;
    const node=nodes[pose.index];imageReady=false;
    const pins=node.assets.map(([id,x,y])=>`<button type="button" hidden class="md-utility-pin" data-utility="${id}" data-photo-x="${x}" data-photo-y="${y}" style="--utility-color:${utilities[id].color}" aria-label="${escapeHtml(utilities[id].title)}">${numbers[id]}</button>`).join('');
    function arrow(step,coords) {
      if(pose.index+step<0 || pose.index+step>=nodes.length)return '';
      return `<button type="button" hidden class="ir-road-arrow" data-route-step="${step}" data-photo-x="${coords[0]}" data-photo-y="${coords[1]}" aria-label="${step>0?'Move forward':'Move backward'}">${step>0?'↑':'↓'}</button>`;
    }
    host.innerHTML=`<div class="ir-camera" tabindex="0" role="region" aria-label="Illustrated 360 degree street panorama" aria-describedby="ir-help" aria-busy="true">
      <canvas aria-label="Spherical street illustration. Drag to look around."></canvas>
      <div class="ir-anchors">${pins}${arrow(1,node.forward)}${arrow(-1,node.back)}</div>
      <div class="ir-zoom" aria-label="Zoom controls"><button type="button" data-route-zoom="-1" aria-label="Zoom out">−</button><output data-route-zoom-label>100%</output><button type="button" data-route-zoom="1" aria-label="Zoom in">+</button></div>
      <div class="ir-loading" role="status">Loading panorama…</div>
      <span class="ir-caption">360° illustration · Training recreation</span>
      </div>
      <div class="md-street-bar ir-navigation"><button type="button" class="md-secondary" data-route-step="-1" ${pose.index===0?'disabled':''}>Previous</button>
      <span class="md-street-index" role="status">Viewpoint ${pose.index+1} of ${nodes.length} · ${node.name}</span>
      <button type="button" class="md-secondary" data-route-step="1" ${pose.index===nodes.length-1?'disabled':''}>Next</button>
      <button type="button" class="md-secondary" data-route-reset>Reset View</button></div>
      <div class="md-street-bar ir-focus"><button type="button" class="md-secondary" data-route-focus="splice">Look at AE Fiber</button><button type="button" class="md-secondary" data-route-focus="cover">Look at UG Access</button></div>`;
    const camera=host.querySelector('.ir-camera');
    function ready(ok) {
      if(disposed || !camera.isConnected)return;
      camera.setAttribute('aria-busy','false');imageReady=ok;if(ok)onVisit(pose.index);
      const loading=camera.querySelector('.ir-loading');
      loading.hidden=ok;
      if(!ok)loading.innerHTML='Panorama unavailable. <button type="button" data-route-retry>Retry</button>';
    }
    try {renderer=window.createStreetPanorama(camera.querySelector('canvas'),[...camera.querySelectorAll('[data-photo-x]')],node.src,ready,[],{horizontalFov:96});}
    catch(error){console.warn('Panorama unavailable',error);ready(false);}
    if(!renderer)ready(false);
    update();
    resize=new ResizeObserver(update);resize.observe(camera);
    if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  function move(step) {
    const next=clamp(pose.index+step,0,nodes.length-1);
    if(next===pose.index)return;
    pose.index=next;mount('.ir-camera');
  }
  host.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b || b.disabled)return;
    if(b.hasAttribute('data-route-step'))move(Number(b.dataset.routeStep));
    else if(b.hasAttribute('data-route-zoom'))zoom(Number(b.dataset.routeZoom)*.05);
    else if(b.hasAttribute('data-route-reset')){pose.x=58;pose.y=-12;pose.zoom=1;update();}
    else if(b.hasAttribute('data-route-retry'))mount('.ir-camera');
    else if(b.hasAttribute('data-route-focus')){
      const anchor=nodes[pose.index].assets.find(a=>a[0]===b.dataset.routeFocus);
      if(anchor){pose.x=-(anchor[1]/100-.5)*Math.PI*2/.005;pose.y=(.5-anchor[2]/100)*Math.PI/.005;update();}
    }
  },options);
  host.addEventListener('wheel',event=>{
    if(!event.target.closest('.ir-camera') || event.ctrlKey)return;
    event.preventDefault();
    if(event.deltaY)zoom(event.deltaY>0?-.025:.025);
  },{...options,passive:false});
  host.addEventListener('pointerdown',event=>{
    const camera=event.target.closest('.ir-camera');
    if(!camera || event.target.closest('button') || event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    camera.setPointerCapture(event.pointerId);camera.focus({preventScroll:true});
  },options);
  host.addEventListener('pointermove',event=>{
    if(!drag || drag.id!==event.pointerId)return;
    pose.x+=(event.clientX-drag.x)*.8;pose.y=clamp(pose.y+(event.clientY-drag.y)*.8,-175,175);
    drag.x=event.clientX;drag.y=event.clientY;update();
  },options);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,()=>{drag=null;},options);
  host.addEventListener('keydown',event=>{
    if(!event.target.matches('.ir-camera'))return;
    const key=event.key.toLowerCase();
    if(!['arrowleft','arrowright','arrowup','arrowdown','w','s','+','=','-','home'].includes(key))return;
    event.preventDefault();
    if(key==='w')move(1);else if(key==='s')move(-1);
    else if(key==='+' || key==='=')zoom(.05);else if(key==='-')zoom(-.05);
    else if(key==='home'){pose.x=58;pose.y=-12;pose.zoom=1;}
    else {pose.x+=key==='arrowleft'?30:key==='arrowright'?-30:0;pose.y=clamp(pose.y+(key==='arrowup'?25:key==='arrowdown'?-25:0),-175,175);}
    update();
  },options);
  mount();
  return {pose,capture(){
    const dataUrl=imageReady?renderer?.capture():null;
    if(!dataUrl)throw new Error('Wait for the panorama to finish loading.');
    const node=nodes[pose.index];
    const c=host.querySelector('canvas'),framings={};
    host.querySelectorAll('[data-utility]').forEach(pin=>{
      const x=parseFloat(pin.style.left)/100,y=parseFloat(pin.style.top)/100;
      framings[pin.dataset.utility]={visible:!pin.hidden,centered:!pin.hidden&&x>.15&&x<.85&&y>.15&&y<.85,margin:Math.min(x,y,1-x,1-y)};
    });
    return {dataUrl,width:c.width,height:c.height,framings,viewpoint:pose.index+1,viewpointName:node.name,source:node.src,
      sourceKind:'training-recreation',locationReference:[25.8415426,-80.2650244],
      pose:{...pose},capturedAt:new Date().toISOString()};
  },dispose(){disposed=true;abort.abort();resize?.disconnect();renderer?.dispose();}};
};
