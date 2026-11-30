(function(){
  'use strict';
  const P=window.OSPRouteProtocol, origin=location.origin, host=document.getElementById('simulator');
  let channel=null, viewer=null, pendingPose=null, poseFrame=0;
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function send(type,payload={}){
    if(parent!==window)parent.postMessage({protocol:P.name,version:P.version,channel,type,...payload},origin);
  }
  function reportPose(value){
    pendingPose=value;
    if(!poseFrame)poseFrame=requestAnimationFrame(()=>{poseFrame=0;send('pose',{pose:pendingPose});});
  }
  function layout(data){
    if(!Number.isFinite(data.cameraHeight)||data.cameraHeight<200||data.cameraHeight>3000)return;
    document.documentElement.style.setProperty('--camera-height',data.cameraHeight+'px');
    document.body.classList.toggle('expanded',data.expanded===true);
    document.body.classList.toggle('external-controls',data.externalControls===true);
  }
  function init(data){
    if(channel||typeof data.channel!=='string'||data.channel.length<16||!P.pose(data.pose,window.OSP_ILLUSTRATED_ROUTE.length))return;
    const utilities={};
    for(const node of window.OSP_ILLUSTRATED_ROUTE)for(const [id] of node.assets){
      const a=data.utilities?.[id];
      if(!a||typeof a.title!=='string'||a.title.length>150||!/^#[0-9a-f]{6}$/i.test(a.color))return;
      utilities[id]={title:a.title,color:a.color};
    }
    channel=data.channel;layout(data);
    viewer=window.mountIllustratedRoute(host,utilities,escape,{...data.pose},
      index=>send('visited',{index,pose:viewer?{...viewer.pose}:data.pose}),reportPose);
    send('initialized');
    new ResizeObserver(()=>send('height',{height:Math.ceil(host.getBoundingClientRect().height)})).observe(host);
  }
  window.addEventListener('message',event=>{
    if(!P.accepts(event,{source:parent,origin,types:['init','layout','capture','command'],channel:channel||undefined}))return;
    const d=event.data;
    if(d.type==='init'){init(d);return;}
    if(!channel||!viewer)return;
    if(d.type==='layout')layout(d);
    if(d.type==='command'&&P.commands.includes(d.action))viewer.command(d.action);
    if(d.type==='capture'&&typeof d.requestId==='string'&&d.requestId.length<100){
      try{send('capture-result',{requestId:d.requestId,photo:viewer.capture()});}
      catch(error){send('capture-error',{requestId:d.requestId,message:error.message});}
    }
  });
  host.addEventListener('click',event=>{
    const button=event.target.closest('[data-utility]');
    if(button&&viewer)send('utility',{id:button.dataset.utility,pose:{...viewer.pose}});
  });
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(poseFrame);viewer?.dispose();});
  if(parent===window){host.innerHTML='<p>Abre el recorrido desde la interfaz del curso para utilizar la cámara y la evaluación.</p>';}
  else send('ready');
})();
