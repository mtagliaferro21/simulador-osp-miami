"use strict";
// Native 1774 × 887 spherical images; no upscaling or synthetic detail overlays.
window.OSP_ILLUSTRATED_ROUTE = [
  {
    "name": "Inicio del tramo",
    "src": "./photos/hialeah/route-1.webp?v=20261130-review",
    "forward": [
      46.7,
      62
    ],
    "back": [
      99.5,
      62
    ],
    "locationReference": [
      25.841543,
      -80.265024
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        24.6,
        76.8
      ],
      [
        "cover",
        79.8,
        70.1
      ],
      [
        "hydrant",
        29.8,
        63.4
      ],
      [
        "meter",
        25,
        69.3
      ],
      [
        "sewer",
        38,
        77
      ],
      [
        "light",
        35.5,
        47
      ],
      [
        "distribution",
        75,
        21
      ],
      [
        "fiber",
        70,
        37.7
      ],
      [
        "splice",
        79.2,
        34.2
      ],
      [
        "slack",
        84.3,
        36.8
      ],
      [
        "riser",
        76.1,
        58.8
      ],
      [
        "tree",
        21.5,
        41
      ]
    ]
  },
  {
    "name": "Accesos a servicios",
    "src": "./photos/hialeah/route-2.webp?v=20261130-review",
    "forward": [
      44.4,
      62
    ],
    "back": [
      99.5,
      62
    ],
    "locationReference": [
      25.8414355,
      -80.2661595
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        12.6,
        83.5
      ],
      [
        "cover",
        86.1,
        75.4
      ],
      [
        "hydrant",
        23.5,
        65.6
      ],
      [
        "meter",
        16.8,
        74.9
      ],
      [
        "sewer",
        32.4,
        81.7
      ],
      [
        "light",
        29.9,
        46
      ],
      [
        "distribution",
        78.9,
        18.3
      ],
      [
        "fiber",
        71,
        34.9
      ],
      [
        "splice",
        83.3,
        31.7
      ],
      [
        "slack",
        89.1,
        35.6
      ],
      [
        "riser",
        80,
        60
      ],
      [
        "tree",
        16.9,
        42
      ]
    ]
  },
  {
    "name": "Final del tramo",
    "src": "./photos/hialeah/route-3.webp?v=20261130-review",
    "forward": [
      42.9,
      62
    ],
    "back": [
      99.5,
      62
    ],
    "locationReference": [
      25.841328,
      -80.267295
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        12.2,
        80.8
      ],
      [
        "cover",
        85.6,
        75.3
      ],
      [
        "hydrant",
        22.5,
        64.7
      ],
      [
        "meter",
        15.8,
        73.8
      ],
      [
        "sewer",
        30.9,
        80.8
      ],
      [
        "light",
        29.2,
        45.9
      ],
      [
        "distribution",
        78.7,
        18.3
      ],
      [
        "fiber",
        71,
        36.4
      ],
      [
        "splice",
        83.1,
        34.3
      ],
      [
        "slack",
        89,
        38.2
      ],
      [
        "riser",
        79.8,
        59
      ],
      [
        "tree",
        16.2,
        41.9
      ]
    ]
  }
];

window.mountIllustratedRoute = function(host, utilities, escapeHtml, saved, onVisit=()=>{}) {
  const nodes = window.OSP_ILLUSTRATED_ROUTE;
  const numbers = Object.fromEntries(nodes[0].assets.map(([id],i)=>[id,i+1]));
  const pose = saved || {index:0,x:41.5,y:0,zoom:.8};
  pose.zoom = Math.max(.8,Math.min(1.05,pose.zoom));
  pose.index = Math.max(0,Math.min(nodes.length-1,pose.index));
  let renderer, resize, drag, disposed=false, imageReady=false;
  const abort = new AbortController();
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const options = {signal:abort.signal};
  function update() {
    renderer?.update(pose.x,pose.y,pose.zoom);
    host.querySelector('[data-route-zoom-label]').textContent=Math.round(pose.zoom*100)+'%';
    host.querySelector('[data-route-zoom="-1"]').disabled=pose.zoom<=.8;
    host.querySelector('[data-route-zoom="1"]').disabled=pose.zoom>=1.05;
  }
  function zoom(delta) {pose.zoom=clamp(Math.round((pose.zoom+delta)*100)/100,.8,1.05);update();}
  function mount(focus) {
    const previousCanvas=host.querySelector(".ir-camera>canvas");
    resize?.disconnect(); drag=null;
    const node=nodes[pose.index];imageReady=false;
    const pins=node.assets.map(([id,x,y])=>`<button type="button" hidden class="md-utility-pin" data-utility="${id}" data-photo-x="${x}" data-photo-y="${y}" style="--utility-color:${utilities[id].color}" aria-label="${escapeHtml(utilities[id].title)}">${numbers[id]}</button>`).join('');
    function arrow(step,coords) {
      if(pose.index+step<0 || pose.index+step>=nodes.length)return '';
      return `<button type="button" hidden class="ir-road-arrow" data-route-step="${step}" data-photo-x="${coords[0]}" data-photo-y="${coords[1]}" aria-label="${step>0?'Avanzar':'Retroceder'}">${step>0?'↑':'↓'}</button>`;
    }
    host.innerHTML=`<div class="ir-camera" tabindex="0" role="region" aria-label="Panorama ilustrado de calle en 360 grados" aria-describedby="ir-help" aria-busy="true">
      <canvas aria-label="Ilustración esférica de la calle. Arrastra para mirar alrededor."></canvas>
      <div class="ir-anchors">${pins}${arrow(1,node.forward)}${arrow(-1,node.back)}</div>
      <div class="ir-zoom" aria-label="Controles de zoom"><button type="button" data-route-zoom="-1" aria-label="Alejar">−</button><output data-route-zoom-label>100%</output><button type="button" data-route-zoom="1" aria-label="Acercar">+</button></div>
      <div class="ir-loading" role="status">Cargando panorama…</div>
      <span class="ir-caption">Ilustración 360° · Recreación didáctica</span>
      </div>
      <div class="md-street-bar ir-navigation"><button type="button" class="md-secondary" data-route-step="-1" ${pose.index===0?'disabled':''}>Anterior</button>
      <span class="md-street-index" role="status">Punto ${pose.index+1} de ${nodes.length} · ${node.name}</span>
      <button type="button" class="md-secondary" data-route-step="1" ${pose.index===nodes.length-1?'disabled':''}>Siguiente</button>
      <button type="button" class="md-secondary" data-route-reset>Restablecer vista</button></div>
      <div class="md-street-bar ir-focus"><button type="button" class="md-secondary" data-route-focus="splice">Observar fibra AE</button><button type="button" class="md-secondary" data-route-focus="cover">Observar acceso UG</button></div>`;
    const camera=host.querySelector('.ir-camera');
    if(previousCanvas)camera.querySelector("canvas").replaceWith(previousCanvas);
    function ready(ok) {
      if(disposed || !camera.isConnected)return;
      camera.setAttribute('aria-busy','false');imageReady=ok;
      if(ok){
        onVisit(pose.index);
        const next=nodes[pose.index+1];
        if(next)window.preloadStreetPanorama(next.src).catch(()=>{});
      }
      const loading=camera.querySelector('.ir-loading');
      loading.hidden=ok;
      if(!ok)loading.innerHTML='Panorama no disponible. <button type="button" data-route-retry>Reintentar</button>';
    }
    try {
      const pins=[...camera.querySelectorAll('[data-photo-x]')];
      if(renderer)renderer.setScene(node.src,pins,ready);
      else renderer=window.createStreetPanorama(camera.querySelector('canvas'),pins,node.src,ready,[],{horizontalFov:90});
    }
    catch(error){console.warn('Panorama unavailable',error);ready(false);}
    if(!renderer)ready(false);
    update();
    resize=new ResizeObserver(update);resize.observe(camera);
    if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  function move(step) {
    const next=clamp(pose.index+step,0,nodes.length-1);
    if(next===pose.index)return;
    pose.index=next;pose.x=-(nodes[next].forward[0]/100-.5)*Math.PI*2/.005;pose.y=0;pose.zoom=.8;mount('.ir-camera');
  }
  host.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b || b.disabled)return;
    if(b.hasAttribute('data-route-step'))move(Number(b.dataset.routeStep));
    else if(b.hasAttribute('data-route-zoom'))zoom(Number(b.dataset.routeZoom)*.05);
    else if(b.hasAttribute('data-route-reset')){pose.x=-(nodes[pose.index].forward[0]/100-.5)*Math.PI*2/.005;pose.y=0;pose.zoom=.8;update();}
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
    else if(key==='home'){pose.x=-(nodes[pose.index].forward[0]/100-.5)*Math.PI*2/.005;pose.y=0;pose.zoom=.8;}
    else {pose.x+=key==='arrowleft'?30:key==='arrowright'?-30:0;pose.y=clamp(pose.y+(key==='arrowup'?25:key==='arrowdown'?-25:0),-175,175);}
    update();
  },options);
  mount();
  return {pose,capture(){
    const dataUrl=imageReady?renderer?.capture():null;
    if(!dataUrl)throw new Error('Espera a que termine de cargar el panorama.');
    const node=nodes[pose.index];
    const c=host.querySelector('canvas'),framings={};
    host.querySelectorAll('[data-utility]').forEach(pin=>{
      const x=parseFloat(pin.style.left)/100,y=parseFloat(pin.style.top)/100;
      framings[pin.dataset.utility]={visible:!pin.hidden,centered:!pin.hidden&&x>.15&&x<.85&&y>.15&&y<.85,margin:Math.min(x,y,1-x,1-y)};
    });
    return {dataUrl,width:c.width,height:c.height,framings,viewpoint:pose.index+1,viewpointName:node.name,source:node.src,
      sourceKind:'training-recreation',locationReference:node.locationReference,referenceType:node.referenceType,
      pose:{...pose},capturedAt:new Date().toISOString()};
  },dispose(){disposed=true;abort.abort();resize?.disconnect();renderer?.dispose();}};
};
