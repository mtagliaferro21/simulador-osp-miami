const {test}=require('node:test');const assert=require('node:assert/strict');
const A=require('../assessment.js');
function photo(asset,kind){const t=A.targets[asset];return {asset,kind,category:t.category,setting:t.setting,sourceKind:'training-recreation',capturedAt:new Date().toISOString(),dataUrl:'data:image/jpeg;base64,abc',framing:{visible:true,centered:true,margin:.1,occupancy:.3},nativeScale:1,width:1280,height:720,assetId:'ID-01',observation:'Closed access structure beside the pole.',verification:'Owner and underground connections require records.'};}
test('six different required views, visited route and correct questions are necessary',()=>{
 const ps=A.required.map(r=>photo(r.id,r.kind)),qs=[1,2,3,4].map(()=>({correct:true}));
 assert.equal(A.evaluate(ps,[0,1,2,3,4],qs).passed,true);
 assert.equal(A.evaluate(ps,[0,1,2],qs).passed,false);
 assert.equal(A.evaluate(ps,[0,2,4],qs).passed,false);
 assert.equal(A.evaluate(ps,[0,1,2,3],qs).passed,false);
 assert.equal(A.evaluate(ps.slice(1),[0,1,2,3,4],qs).passed,false);
 assert.equal(A.evaluate([ps[0],ps[0],ps[0],ps[0],ps[0],ps[0]],[0,1,2,3,4],qs).passed,false);
 assert.equal(A.evaluate(ps,[0,1,2,3,4],[{correct:false}]).passed,false);
});
test('off-frame, enlarged, undocumented and misclassified captures cannot pass',()=>{
 const p=photo('cover','detail');assert.equal(A.assessPhoto(p).passed,true);
 for(const mod of [{nativeScale:1.2},{category:'Telco'},{observation:'ok'},{framing:{visible:false}},{dataUrl:'javascript:alert(1)'},{width:200},{sourceKind:'real-field-photo'}])assert.equal(A.assessPhoto({...p,...mod}).passed,false);
});
test('album text is escaped',()=>assert.equal(A.escape('<script>"&'), '&lt;script&gt;&quot;&amp;'));
test('legacy overhead photos retain their grade and export with current terminology',()=>{
 const old={...photo('splice','detail'),setting:'AE',viewpointName:'Final · Alumbrado y fibra AE',observation:'Original student observation mentions AE equipment.'};
 const updated=A.normalizePhoto(old);
 assert.equal(updated.setting,'OH');
 assert.equal(updated.viewpointName,'Final · Alumbrado y fibra OH');
 assert.equal(updated.observation,old.observation);
 assert.equal(updated.dataUrl,old.dataUrl);
 assert.equal(old.setting,'AE');
 assert.equal(A.assessPhoto(old).passed,true);
 assert.equal(A.assessPhoto(updated).passed,true);
 assert.equal(A.assessPhoto({...updated,setting:'UG'}).passed,false);
 assert.deepEqual(A.normalizePhoto(updated),updated);
 assert.equal(A.targets.splice.title,'OH Fiber Splice Closure');
});
