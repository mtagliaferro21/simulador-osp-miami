const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../simulator/panorama.js'),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 const pending=[],loads=[],ready=[],ranges=[];let disposed=0,instances=0;
 class MockImage{set src(value){this.url=value;pending.push(this);}decode(){return Promise.resolve();}}
 const w={};const scope={window:w,Image:MockImage,console,Map,Promise,setTimeout,clearTimeout,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}};
 vm.createContext(scope);vm.runInContext(source,scope);
 scope.createPanoramaGraphics=()=>{instances++;return {density:()=>1,setLongitudeRange(range){ranges.push(Array.from(range));},clearDetails(){},load(img){loads.push(img.url);},draw(){},dispose(){disposed++;}};};
 const canvas={clientWidth:100,clientHeight:100,width:100,height:100,getContext:()=>({}),addEventListener(){},toDataURL:()=> 'data:image/jpeg;base64,photo'};
 const viewer=w.createStreetPanorama(canvas,[],'one',ok=>ready.push(['one',ok]));
 const complete=url=>{const img=pending.find(x=>x.url===url);assert.ok(img);img.onload();};
 return {w,viewer,pending,loads,ready,ranges,complete,instances:()=>instances,disposed:()=>disposed};
}
test('route steps reuse decoded images and one graphics context',async()=>{
 const f=fixture();f.complete('one');await tick();
 const p=f.w.preloadStreetPanorama('two');f.complete('two');await p;
 f.viewer.setScene('two',[],ok=>f.ready.push(['two',ok]));await tick();
 f.viewer.setScene('one',[],ok=>f.ready.push(['one-again',ok]));await tick();
 assert.equal(f.pending.length,2);assert.equal(f.instances(),1);assert.equal(f.disposed(),0);
 assert.deepEqual(f.loads,['one','two','one']);assert.equal(f.viewer.capture(),'data:image/jpeg;base64,photo');
 f.viewer.dispose();assert.equal(f.disposed(),1);
});
test('late loads cannot replace the selected scene or allow stale photographs',async()=>{
 const f=fixture();f.viewer.setScene('two',[],ok=>f.ready.push(['two',ok]));
 assert.equal(f.viewer.capture(),null);f.complete('two');await tick();f.complete('one');await tick();
 assert.deepEqual(f.loads,['two']);assert.deepEqual(f.ready,[['two',true]]);
 f.viewer.setScene('three',[],ok=>f.ready.push(['three',ok]));f.viewer.dispose();f.complete('three');await tick();
 assert.deepEqual(f.loads,['two']);assert.equal(f.viewer.capture(),null);
});
test('failed image requests can be retried',async()=>{
 const f=fixture();f.pending[0].onerror();await tick();assert.deepEqual(f.ready,[['one',false]]);
 f.viewer.setScene('one',[],ok=>f.ready.push(['retry',ok]));assert.equal(f.pending.length,2);
 f.pending[1].onload();await tick();assert.deepEqual(f.ready,[['one',false],['retry',true]]);
});
test('scene calibration changes with the image and resets for uncalibrated sources',async()=>{
 const f=fixture();f.complete('one');await tick();
 f.viewer.setScene('two',[],()=>{},[],{longitudeRange:[.026,.982]});
 f.complete('two');await tick();
 f.viewer.setScene('one',[]);await tick();
 assert.deepEqual(f.ranges,[[0,1],[.026,.982],[0,1]]);
 f.viewer.dispose();
});
