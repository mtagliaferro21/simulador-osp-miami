/* Separate pilot: no SCORM calls and no shared course storage. */
'use strict';
(async()=>{
 const $=id=>document.getElementById(id),canvas=$('panorama'),photos=[];
 let x=0,y=0,zoom=1,viewer,selected=null,drag=null,ready=false,timer;
 const notify=text=>{$('notice').textContent=text;$('notice').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('show'),2800);};
 const update=()=>{y=Math.max(-210,Math.min(210,y));zoom=Math.max(1,Math.min(1.65,zoom));viewer?.update(x,y,zoom);$('zoom').value=Math.round(zoom*100)+'%';$('minus').disabled=zoom<=1;$('plus').disabled=zoom>=1.65;};
 try{
  const response=await fetch('assets.json');if(!response.ok)throw Error('assets');const assets=await response.json();
  function focus(asset){selected=asset;x=-(asset.x/100-.5)*Math.PI*2/.005;y=(.5-asset.y/100)*Math.PI/.005;update();const info=$('asset-info');info.hidden=false;info.replaceChildren();const title=document.createElement('strong');title.textContent=asset.id+' · '+asset.name;info.append(title,document.createElement('br'),document.createTextNode('Categoría del ejercicio: '+asset.category+'. Activo ficticio para práctica visual.'));}
  const pins=assets.map((asset,i)=>{const p=document.createElement('button');p.className='pin';p.textContent=i+1;p.title=asset.name;p.setAttribute('aria-label',asset.name);p.dataset.photoX=asset.x;p.dataset.photoY=asset.y;p.addEventListener('click',()=>focus(asset));$('pins').append(p);const b=document.createElement('button');b.textContent=(i+1)+'. '+asset.name;const s=document.createElement('small');s.textContent=asset.category;b.append(s);b.addEventListener('click',()=>focus(asset));$('assets').append(b);return p;});
  viewer=window.createStreetPanorama(canvas,pins,'panorama.jpg',ok=>{ready=ok;$('loading').hidden=ok;$('capture').disabled=!ok;if(!ok)$('loading').textContent='No se pudo cargar el panorama. Actualiza la página.';},[],{horizontalFov:72});
  if(!viewer)throw Error('renderer');update();new ResizeObserver(update).observe(canvas);
 }catch(error){$('loading').textContent='No se pudo iniciar el piloto. Actualiza la página.';return;}
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;selected=null;$('asset-info').hidden=true;x+=(e.clientX-drag.x)*.75/zoom;y+=(e.clientY-drag.y)*.75/zoom;drag={x:e.clientX,y:e.clientY};update();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom*=Math.exp(-e.deltaY*.001);update();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')x+=15;if(e.key==='ArrowRight')x-=15;if(e.key==='ArrowUp')y+=12;if(e.key==='ArrowDown')y-=12;if(e.key==='+'||e.key==='=')zoom+=.1;if(e.key==='-')zoom-=.1;update();});
 $('minus').onclick=()=>{zoom-=.1;update();};$('plus').onclick=()=>{zoom+=.1;update();};$('reset').onclick=()=>{x=0;y=0;zoom=1;selected=null;$('asset-info').hidden=true;update();};
 $('markers').onchange=()=>{$('pins').classList.toggle('off',!$('markers').checked);};
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.scene').requestFullscreen();}catch(_){notify('Usa el modo de pantalla completa de tu navegador.');}};
 function renderAlbum(){const container=$('photos');container.replaceChildren();$('count').textContent='('+photos.length+')';if(!photos.length){container.textContent='Todavía no hay fotografías. Cierra el álbum, encuadra un activo y pulsa Tomar foto.';return;}photos.forEach(photo=>{const article=document.createElement('article'),img=document.createElement('img'),p=document.createElement('p'),a=document.createElement('a'),remove=document.createElement('button');img.src=photo.image;img.alt='Captura del piloto '+photo.id;p.textContent=photo.id+' · '+photo.label+' · '+photo.time;a.href=photo.image;a.download=photo.id+'.jpg';a.textContent='Descargar JPG';remove.textContent='Eliminar';remove.onclick=()=>{photos.splice(photos.indexOf(photo),1);renderAlbum();};article.append(img,p,a,remove);container.append(article);});}
 $('capture').onclick=()=>{if(!ready)return;if(photos.length>=12){notify('El piloto permite 12 fotos. Elimina una para continuar.');return;}const data=viewer.capture();if(!data){notify('Espera a que termine de cargar el panorama.');return;}photos.push({id:'PILOT-'+String(Date.now()),image:data,label:selected?.name||'Vista general',time:new Date().toLocaleString('es')});renderAlbum();notify('Foto guardada en el álbum del piloto.');};
 $('album').onclick=()=>{renderAlbum();$('gallery').showModal();};$('close').onclick=()=>$('gallery').close();
})();
