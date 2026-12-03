const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
function route(){const context={window:{}};vm.createContext(context);for(const file of ['route-data.js','protocol.js'])vm.runInContext(fs.readFileSync(path.join(root,'simulator',file),'utf8'),context);return context.window;}
test('five distinct scenes retain original endpoints and add visible UG assets',()=>{
 const w=route(),nodes=w.OSP_ILLUSTRATED_ROUTE;
 assert.equal(nodes.length,5);assert.equal(new Set(nodes.map(n=>n.src)).size,5);
 assert.match(nodes[0].src,/route-1/);assert.match(nodes[2].src,/route-2/);assert.match(nodes[4].src,/route-3/);
 for(const n of nodes){assert.ok(fs.existsSync(path.join(root,n.src.split('?')[0])));assert.equal(n.referenceType,'illustrative-route-position');for(const [id,x,y] of n.assets){assert.ok(w.OSP_ROUTE_ASSET_IDS.includes(id));assert.ok(x>=0&&x<=100&&y>=0&&y<=100);}}
 for(const id of ['transformer','telecom','telcoCover'])assert.ok(nodes[1].assets.some(a=>a[0]===id));
 assert.equal(w.OSP_ROUTE_ASSET_IDS.length,15);
});
test('three-point saved visits migrate without credit for new scenes',()=>{
 const w=route(),plain=v=>JSON.parse(JSON.stringify(v));
 assert.deepEqual(plain(w.OSPRestoreRouteVisits({visited:[0,1,2]})),[0,2,4]);
 assert.deepEqual(plain(w.OSPRestoreRouteVisits({routeVersion:2,visited:[4,0,1,1,99,-1,'2']})),[0,1,4]);
 assert.deepEqual(plain(w.OSPRestoreRouteVisits({visited:null})),[]);
});
test('last two viewpoint poses are accepted and a sixth is rejected',()=>{
 const p=route().OSPRouteProtocol;
 for(const index of [3,4])assert.equal(p.pose({index,x:0,y:0,zoom:.8},5),true);
 assert.equal(p.pose({index:5,x:0,y:0,zoom:.8},5),false);
});
test('each rear seam has a native detail image and calibrated anchors stay within the scene',()=>{
 const nodes=route().OSP_ILLUSTRATED_ROUTE;
 for(const node of nodes){
  assert.ok(node.longitudeRange[0]>=0 && node.longitudeRange[1]<=1);
  assert.ok(node.longitudeRange[1]>node.longitudeRange[0]);
  assert.equal(node.details.length,1);
  const detail=node.details[0];assert.equal(detail.yaw,180);assert.equal(detail.pitch,0);
  assert.ok(fs.statSync(path.join(root,detail.src.split('?')[0])).size>10000);
  assert.equal(node.back[0],0);
 }
});
