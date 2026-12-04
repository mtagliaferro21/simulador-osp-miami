const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../simulator/inspection-details.js');
const A=require('../assessment.js');
const context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../simulator/route-data.js'),'utf8'),context);
test('each detailed view belongs to a present asset and has a unique point identity',()=>{
 const keys=new Set(),sources=new Set();
 for(const asset of ['splice','cover','drain'])for(const point of D.points(asset)){
  const view=D.get(asset,point-1);
  assert.ok(context.window.OSP_ILLUSTRATED_ROUTE[point-1].assets.some(a=>a[0]===asset));
  assert.ok(fs.statSync(path.join(__dirname,'..',view.src)).size>10000);
  assert.ok(view.box.every(v=>v>0&&v<1));
  keys.add(view.assetKey);sources.add(view.src);
 }
 assert.equal(keys.size,6);assert.equal(sources.size,6);
 for(const [asset,index] of [['splice',0],['drain',2],['cover',3],['cover',-1],['splice',5],['splice',NaN]])assert.equal(D.get(asset,index),null);
});
test('native camera fit includes whole assets and stops at original pixels',()=>{
 for(const asset of ['splice','cover','drain'])for(const point of D.points(asset)){
  const view=D.get(asset,point-1),data=fs.readFileSync(path.join(__dirname,'..',view.src));
  assert.equal(data.toString('ascii',12,16),'VP8L');
  const bits=data.readUInt32LE(21),w=(bits&16383)+1,h=((bits>>>14)&16383)+1,cw=Math.min(w,1280),ch=Math.round(cw*h/w);
  const fit=D.frame(w,h,cw,ch,0,.5,.5,view.box);
  assert.equal(fit.framing.visible,true);assert.ok(fit.framing.margin>=.025);assert.ok(fit.framing.occupancy>=.06);
  const zoom=D.frame(w,h,cw,ch,100,-99,99,view.box);
  assert.equal(zoom.scale,1);assert.ok(zoom.x<=0&&zoom.y<=0);
  assert.ok(zoom.x+w>=cw&&zoom.y+h>=ch);
 }
});
function photo(asset,kind,point=4){return {asset,kind,category:A.targets[asset].category,setting:A.targets[asset].setting,
 sourceKind:'training-recreation',capturedAt:'2026-12-04T00:00:00Z',dataUrl:'data:image/jpeg;base64,abc',
 framing:{visible:true,centered:true,margin:.1,occupancy:.3},nativeScale:1,width:1280,height:720,
 observation:'The complete asset and surroundings are visible.',verification:'Owner, connections and dimensions require verification.',
 captureVersion:2,viewpoint:point+1,assetKey:D.get(asset,point).assetKey,assetId:D.get(asset,point).assetKey};}
test('new album requires matching context/detail instance, viewpoint and documentation ID',()=>{
 const context=photo('splice','context'),detail=photo('splice','detail');
 const evaluate=ps=>A.evaluate(ps,[0,1,2,3,4],[{correct:true}]).slots.filter(s=>s.id==='splice');
 assert.ok(evaluate([context,detail]).every(s=>s.passed));
 for(const invalid of [photo('splice','detail',1),{...detail,assetId:'OTHER-ID'},{...detail,viewpoint:3},{...detail,assetKey:null},{...detail,captureVersion:1}]){
  assert.ok(evaluate([context,invalid]).every(s=>!s.passed));
 }
 assert.ok(evaluate([context,{...detail,assetId:' '+detail.assetId+' '}]).every(s=>s.passed));
});
