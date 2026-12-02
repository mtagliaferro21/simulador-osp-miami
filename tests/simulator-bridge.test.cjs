const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
function fixture(){
 const listeners={},sent=[],timers=new Map(),visits=[],opened=[];let clock=0;
 function element(tag){return {tag,style:{},contentWindow:{postMessage(message,origin){sent.push({message,origin});}},setAttribute(){},remove(){this.removed=true;},append(){}};}
 const host={replaceChildren(...nodes){this.children=nodes;}};
 const doc={baseURI:'https://example.test/course/index.html',createElement:element};
 const w={innerWidth:1280,innerHeight:900,addEventListener(type,fn){listeners[type]=fn;},removeEventListener(type,fn){if(listeners[type]===fn)delete listeners[type];}};
 const sandbox={window:w,document:doc,location:{origin:'https://example.test'},crypto:{randomUUID:()=> 'channel-1234567890'},URL,ResizeObserver:class{observe(){}disconnect(){}},setTimeout(fn){timers.set(++clock,fn);return clock;},clearTimeout(id){timers.delete(id);}};
 vm.createContext(sandbox);
 for(const name of ['route-data.js','protocol.js','bridge.js'])vm.runInContext(fs.readFileSync(path.join(root,'simulator',name),'utf8'),sandbox);
 const pose={index:0,x:41.5,y:0,zoom:.8};
 const viewer=w.mountOSPRouteFrame(host,{utilities:{splice:{title:'Fiber Splice Closure',color:'#146052'}},pose,onVisit:n=>visits.push(n),onUtility:id=>opened.push(id)});
 const frame=host.children[1],status=host.children[0];
 const emit=(type,payload={},override={})=>listeners.message?.({source:frame.contentWindow,origin:'https://example.test',data:{protocol:'fiberlog-fielding',version:1,channel:'channel-1234567890',type,...payload},...override});
 const init=()=>{emit('ready');emit('initialized');};
 const photo={dataUrl:'data:image/jpeg;base64,YQ==',width:1280,height:720,viewpoint:1,sourceKind:'training-recreation',capturedAt:'2026-11-30T12:00:00Z',pose:{...pose},framings:{splice:{visible:true,centered:true,margin:.1}}};
 return {viewer,pose,frame,status,emit,init,sent,visits,opened,timers,listeners,photo};
}
test('handshake exposes presentation data only and targets the package origin',()=>{
 const f=fixture();f.init();const init=f.sent.find(x=>x.message.type==='init');
 assert.equal(init.origin,'https://example.test');assert.equal(init.message.utilities.splice.title,'Fiber Splice Closure');
 assert.equal(init.message.questions,undefined);assert.equal(init.message.learner,undefined);assert.equal(f.status.hidden,true);
 assert.match(f.frame.src,/\/course\/simulator\/index.html/);f.viewer.dispose();
});
test('foreign origins, sources, channels and score messages cannot affect the parent',()=>{
 const f=fixture();f.init();const payload={index:1,pose:{...f.pose,index:1}};
 f.emit('visited',payload,{origin:'https://other.test'});f.emit('visited',payload,{source:{}});
 f.emit('visited',{...payload,channel:'old-channel'});f.emit('score',{passed:true,score:100});
 f.emit('visited',{index:999,pose:payload.pose});assert.deepEqual(f.visits,[]);assert.equal(f.pose.index,0);f.viewer.dispose();
});
test('valid visits and asset clicks preserve the pose for question and detail views',()=>{
 const f=fixture();f.init();const pose={index:2,x:120,y:25,zoom:1};
 f.emit('visited',{index:2,pose});f.emit('utility',{id:'splice',pose});f.emit('utility',{id:'unknown',pose});
 assert.deepEqual(f.visits,[2]);assert.deepEqual(f.opened,['splice']);assert.deepEqual(f.pose,pose);f.viewer.dispose();
});
test('photo responses correlate to requests and parent supplies canonical location metadata',async()=>{
 const f=fixture();f.init();const capture=f.viewer.capture();const request=f.sent.at(-1).message;
 f.emit('capture-result',{requestId:'unrelated',photo:f.photo});
 f.emit('capture-result',{requestId:request.requestId,photo:{...f.photo,viewpointName:'forged',source:'forged'}});
 const p=await capture;assert.equal(p.viewpointName,'Inicio · Hidrante');assert.match(p.source,/route-1.webp/);
 assert.equal(p.dataUrl,f.photo.dataUrl);assert.equal(f.timers.size,0);f.viewer.dispose();
});
test('malformed, timed-out and disposed captures reject instead of saving stale photos',async()=>{
 const f=fixture();await assert.rejects(f.viewer.capture(),/cargar/);f.init();
 let capture=f.viewer.capture();f.emit('capture-result',{requestId:f.sent.at(-1).message.requestId,photo:{...f.photo,dataUrl:'javascript:alert(1)'}});
 await assert.rejects(capture,/válida/);
 capture=f.viewer.capture();[...f.timers.values()].at(-1)();await assert.rejects(capture,/respondió/);
 capture=f.viewer.capture();f.viewer.dispose();await assert.rejects(capture,/cambió/);assert.equal(f.listeners.message,undefined);assert.equal(f.frame.removed,true);
});
test('expanded layout and reported heights do not permit unbounded frame resizing',()=>{
 const f=fixture();f.init();f.viewer.setExpanded(true);assert.equal(f.sent.at(-1).message.cameraHeight,770);
 f.emit('height',{height:820});assert.equal(f.frame.style.height,'820px');f.emit('height',{height:1e9});assert.equal(f.frame.style.height,'820px');f.viewer.dispose();
});
test('viewer scripts and CSS are loaded only in the child; SCORM stays in the shell',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),child=fs.readFileSync(path.join(root,'simulator/index.html'),'utf8');
 assert.ok(!html.includes('/panorama.js'));assert.ok(!html.includes('/route.js'));
 assert.ok(child.includes('/panorama.js'));assert.ok(child.includes('/route.js'));assert.ok(!child.includes('tracking.js'));
 assert.ok(!fs.readFileSync(path.join(root,'interface/styles.css'),'utf8').includes('.ir-camera{'));
 for(const folder of ['interface','simulator'])for(const file of fs.readdirSync(path.join(root,folder)))if(file.endsWith('.js'))new vm.Script(fs.readFileSync(path.join(root,folder,file),'utf8'));
});
test('sidebar commands require a ready viewer and cannot send arbitrary actions',()=>{
 const f=fixture();f.viewer.command('next');assert.equal(f.sent.length,0);
 f.init();const before=f.sent.length;
 f.viewer.command('set-score');f.viewer.command('javascript:alert(1)');assert.equal(f.sent.length,before);
 for(const action of ['previous','next','reset','zoom-in','zoom-out','focus-splice','focus-cover']){
   f.viewer.command(action);assert.equal(f.sent.at(-1).message.type,'command');
   assert.equal(f.sent.at(-1).message.action,action);assert.equal(f.sent.at(-1).origin,'https://example.test');
 }
 f.viewer.dispose();const after=f.sent.length;f.viewer.command('next');assert.equal(f.sent.length,after);
});
