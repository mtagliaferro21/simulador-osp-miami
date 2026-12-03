(function(root){
  'use strict';
  root.mountOSPRouteFrame=function(host,{utilities,pose,onVisit=()=>{},onUtility=()=>{},onPose=()=>{},externalControls=false,expanded=false}){
    const P=root.OSPRouteProtocol, nodes=root.OSP_ILLUSTRATED_ROUTE;
    const origin=location.origin, channel=crypto.randomUUID();
    const frame=document.createElement('iframe'), status=document.createElement('div');
    frame.title='Recorrido interactivo de Fielding · visor 360°';frame.className='osp-route-frame';
    // Same-package trusted code. This isolates DOM/CSS, not hostile scripts.
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    status.className='osp-route-loading';status.setAttribute('role','status');status.textContent='Cargando recorrido…';
    let disposed=false,initialized=false,sequence=0,lastLayout='',readyTimer;
    const pending=new Map();
    const publicAssets=Object.fromEntries(Object.entries(utilities).map(([id,a])=>[id,{title:a.title,color:a.color}]));
    function send(type,payload={}){
      if(!disposed)frame.contentWindow?.postMessage({protocol:P.name,version:P.version,channel,type,...payload},origin);
    }
    function sizing(){
      const narrow=root.innerWidth<=600,h=root.innerHeight;
      const cameraHeight=externalControls?Math.max(260,Math.min(2500,host.clientHeight||h-240)):expanded?Math.max(260,h-(narrow?210:130)):
        narrow?Math.max(300,.52*h):Math.max(340,Math.min(1000,h-440));
      return {cameraHeight:Math.round(cameraHeight),expanded,externalControls};
    }
    function layout(){
      const data=sizing(),key=JSON.stringify(data);
      if(key===lastLayout)return;lastLayout=key;
      if(initialized)send('layout',data);
    }
    function rejectRequests(message){
      for(const request of pending.values()){clearTimeout(request.timer);request.reject(new Error(message));}
      pending.clear();
    }
    function receive(event){
      if(disposed||!P.accepts(event,{source:frame.contentWindow,origin,
        channel:event.data?.type==='ready'?undefined:channel,
        types:['ready','initialized','height','pose','visited','utility','capture-result','capture-error']}))return;
      const d=event.data;
      if(d.type==='ready'){
        initialized=false;onPose({...pose},false);rejectRequests('El visor se recargó. Vuelve a tomar la foto.');
        send('init',{pose:{...pose},utilities:publicAssets,...sizing()});return;
      }
      if(d.type==='initialized'){
        initialized=true;clearTimeout(readyTimer);status.hidden=true;lastLayout='';layout();onPose({...pose});return;
      }
      if(!initialized)return;
      if(d.type==='height'&&Number.isFinite(d.height)&&d.height>=200&&d.height<=4000)frame.style.height=Math.ceil(d.height)+'px';
      if(d.type==='pose'&&P.pose(d.pose,nodes.length)){Object.assign(pose,d.pose);onPose({...pose});}
      if(d.type==='visited'&&Number.isInteger(d.index)&&d.index>=0&&d.index<nodes.length&&P.pose(d.pose,nodes.length)&&d.pose.index===d.index){Object.assign(pose,d.pose);onVisit(d.index);}
      if(d.type==='utility'&&Object.hasOwn(utilities,d.id)&&P.pose(d.pose,nodes.length)){Object.assign(pose,d.pose);onUtility(d.id);}
      if(d.type==='capture-result'||d.type==='capture-error'){
        const request=pending.get(d.requestId);if(!request)return;
        clearTimeout(request.timer);pending.delete(d.requestId);
        if(d.type==='capture-error'){request.reject(new Error(typeof d.message==='string'?d.message.slice(0,200):'No se pudo tomar la foto.'));return;}
        if(!P.photo(d.photo,nodes.length)){request.reject(new Error('La captura recibida no es válida. Intenta nuevamente.'));return;}
        const n=nodes[d.photo.viewpoint-1];Object.assign(pose,d.photo.pose);
        request.resolve({...d.photo,viewpointName:n.name,locationReference:n.locationReference,referenceType:n.referenceType,source:n.src});
      }
    }
    root.addEventListener('message',receive);root.addEventListener('resize',layout);
    const resize=new ResizeObserver(layout);resize.observe(host);
    frame.src=new URL('./simulator/index.html?v=20261203-feedback',document.baseURI).href;
    host.replaceChildren(status,frame);
    readyTimer=setTimeout(()=>{if(!initialized&&!disposed){status.textContent='No se pudo cargar el recorrido. ';const retry=document.createElement('button');retry.type='button';retry.className='md-secondary';retry.textContent='Reintentar';retry.onclick=()=>{frame.src=frame.src;status.textContent='Cargando recorrido…';};status.append(retry);}},20000);
    return {
      pose,
      command(action){
        if(!disposed&&initialized&&P.commands.includes(action))send('command',{action});
      },
      setExpanded(value){expanded=!!value;layout();},
      capture(){
        if(disposed||!initialized)return Promise.reject(new Error('Espera a que termine de cargar el recorrido.'));
        const requestId=channel+':'+(++sequence);
        return new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>{pending.delete(requestId);reject(new Error('La cámara no respondió. Intenta nuevamente.'));},12000);
          pending.set(requestId,{resolve,reject,timer});send('capture',{requestId});
        });
      },
      dispose(){
        disposed=true;clearTimeout(readyTimer);resize.disconnect();
        root.removeEventListener('message',receive);root.removeEventListener('resize',layout);
        rejectRequests('El recorrido cambió antes de completar la captura.');frame.remove();status.remove();
      }
    };
  };
})(window);
