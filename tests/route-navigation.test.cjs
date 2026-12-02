const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function fixture(){
  const listeners={},loads=[],pending=[],visits=[],poses=[];
  let camera,canvas,html='';
  const label={},minus={},plus={};
  const host={
    set innerHTML(value){
      html=value;if(camera)camera.isConnected=false;
      const loading={hidden:false};
      const freshCanvas={replaceWith(old){canvas=old;}};canvas=freshCanvas;
      camera={isConnected:true,setAttribute(){},focus(){},querySelectorAll(){return [];},
        querySelector(selector){return selector==='canvas'?freshCanvas:loading;}};
    },
    get innerHTML(){return html;},
    querySelector(selector){
      if(selector==='.ir-camera>canvas')return canvas;
      if(selector==='.ir-camera')return camera;
      if(selector==='[data-route-zoom-label]')return label;
      if(selector==='[data-route-zoom="-1"]')return minus;
      if(selector==='[data-route-zoom="1"]')return plus;
      // Simulate projected arrows missing/off-screen. Sidebar navigation must
      // not rely on finding or clicking them.
      return null;
    },
    addEventListener(type,fn){listeners[type]=fn;}
  };
  const w={};
  const renderer={update(){},setScene(src,pins,ready){loads.push(src);pending.push(ready);},dispose(){}};
  w.createStreetPanorama=(canvas,pins,src,ready)=>{renderer.setScene(src,pins,ready);return renderer;};
  w.preloadStreetPanorama=()=>Promise.resolve();
  const scope={window:w,console,AbortController,ResizeObserver:class{observe(){}disconnect(){}}};
  vm.createContext(scope);
  for(const name of ['route-data.js','route.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../simulator',name),'utf8'),scope);
  const utilities=Object.fromEntries(w.OSP_ROUTE_ASSET_IDS.map(id=>[id,{title:id,color:'#123456'}]));
  const viewer=w.mountIllustratedRoute(host,utilities,String,null,n=>visits.push(n),p=>poses.push(p));
  const complete=()=>pending.shift()?.(true);
  return {w,viewer,host,listeners,loads,pending,visits,poses,complete,label};
}
test('sidebar advances through five distinct scenes and returns without projected arrows',()=>{
  const f=fixture();f.complete();
  for(let i=1;i<5;i++){
    f.viewer.command('next');f.complete();
    assert.equal(f.viewer.pose.index,i);assert.match(f.host.innerHTML,new RegExp(`Punto ${i+1} de 5`));
  }
  assert.equal(new Set(f.loads).size,5);assert.deepEqual(f.visits,[0,1,2,3,4]);
  const count=f.loads.length;f.viewer.command('next');assert.equal(f.loads.length,count);
  for(let i=3;i>=0;i--){f.viewer.command('previous');f.complete();assert.equal(f.viewer.pose.index,i);}
  f.viewer.command('previous');assert.equal(f.viewer.pose.index,0);
  assert.deepEqual(f.visits,[0,1,2,3,4,3,2,1,0]);
});
test('late scene readiness cannot credit a different viewpoint',()=>{
  const f=fixture();f.viewer.command('next');f.viewer.command('next');
  f.complete();f.complete();assert.deepEqual(f.visits,[]);
  f.complete();assert.deepEqual(f.visits,[2]);
});
test('focus moves to a stop containing the asset; zoom/reset and disposal remain functional',()=>{
  const f=fixture();f.complete();f.viewer.command('focus-splice');f.complete();
  const node=f.w.OSP_ILLUSTRATED_ROUTE[f.viewer.pose.index];
  assert.ok(node.assets.some(a=>a[0]==='splice'));
  f.viewer.command('zoom-in');assert.equal(f.viewer.pose.zoom,.85);
  f.viewer.command('reset');assert.equal(f.viewer.pose.zoom,.8);assert.equal(f.viewer.pose.y,0);
  const index=f.viewer.pose.index;f.viewer.command('arbitrary');assert.equal(f.viewer.pose.index,index);
  f.viewer.dispose();f.viewer.command('next');assert.equal(f.viewer.pose.index,index);
});
test('five source viewpoints and asset numbering remain stable across scene distribution',()=>{
  const f=fixture();
  assert.deepEqual(Array.from(f.w.OSP_ILLUSTRATED_ROUTE,n=>n.sourceReferencePoint),[1,2,3,6,7]);
  assert.deepEqual(Array.from(f.w.OSP_ROUTE_ASSET_IDS),['drain','cover','hydrant','meter','sewer','light','distribution','fiber','splice','slack','riser','tree','transformer','telecom','telcoCover']);
  for(const id of f.w.OSP_ROUTE_ASSET_IDS)assert.ok(f.w.OSP_ILLUSTRATED_ROUTE.some(n=>n.assets.some(a=>a[0]===id)));
});
