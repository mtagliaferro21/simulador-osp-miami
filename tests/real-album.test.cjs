const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function harness(initial,locked=false){
 let saved=structuredClone(initial),lastForm,lastDialog,selectedStop;
 const makeForm=()=>({values:{},handlers:{},submit:{disabled:false},addEventListener(n,f){this.handlers[n]=f},querySelector(){return this.submit}});
 const document={body:{append(){}},createElement(tag){assert.equal(tag,'dialog');const d={innerHTML:'',open:false,handlers:{},classList:{add(){},remove(){}},setAttribute(){},addEventListener(n,f){this.handlers[n]=f},querySelector(s){if(s==='form')return lastForm=makeForm();return {textContent:''}},showModal(){this.open=true},close(){this.open=false}};lastDialog=d;return d;}};
 const db={transaction(){const tx={objectStore(){return {get(){const req={};queueMicrotask(()=>{req.result=saved;req.onsuccess()});return req},put(data){saved=structuredClone(data);queueMicrotask(()=>tx.oncomplete())}}}};return tx;}};
 const ctx={document,URL,crypto:{randomUUID:()=> 'record-test-1'},setTimeout,FormData:class{constructor(f){return new Map(Object.entries(f.values))}},indexedDB:{open(){const req={};queueMicrotask(()=>{req.result=db;req.onsuccess()});return req}}};ctx.window=ctx;vm.createContext(ctx);
 for(const name of ['interface/real-stops.js','interface/real-camera.js','assessment.js','photo-album.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),ctx);
 ctx.OSPRestoreRouteVisits=data=>data.visited||[];
 const tracker={snapshot:()=>({learner:{id:'qa',name:'QA'},rows:[{n:0,last:null}],readonly:locked})};
 const album=ctx.createOSPPhotoAlbum({tracker,site:{selectedLatitude:25.84,selectedLongitude:-80.26},route:Array(5).fill({}),questions:[{correct:1}],onRealStop:id=>selectedStop=id});
 return {album,form:()=>lastForm,dialog:()=>lastDialog,data:()=>saved,selected:()=>selectedStop};
}
test('visual records persist under the selected stop without changing photos, visits, or legacy references',async()=>{
 const legacy={id:'legacy',url:'https://www.google.com/maps/',title:'Prior reference',observation:'Prior note',createdAt:'2026-12-07'};
 const initial={version:1,owner:'lms:qa',photos:[],visited:[0,1],references:[legacy]};
 const h=harness(initial);await h.album.ready;await h.album.recordReal('B');
 assert.ok(!h.dialog().innerHTML.includes('name="url"'));assert.ok(h.dialog().innerHTML.includes('Parada B'));
 h.form().values={asset:'pole',title:'OH-02',observation:'Poste de madera junto a la acera.',verification:'Owner por verificar.'};
 await h.form().handlers.submit({preventDefault(){}});
 const data=h.data();assert.equal(data.fieldRecords.length,1);assert.equal(data.fieldRecords[0].stopId,'B');assert.equal(data.photos.length,0);assert.deepEqual(data.visited,[0,1]);assert.equal(data.references[0].id,'legacy');
 assert.equal((h.dialog().innerHTML.match(/<iframe /g)||[]).length,5);assert.ok(h.dialog().innerHTML.includes('OH-02'));assert.ok(h.dialog().innerHTML.includes('1 / 5'));
 const restored=harness(data);await restored.album.ready;await restored.album.openReferences();assert.ok(restored.dialog().innerHTML.includes('OH-02'));
 await restored.dialog().handlers.click({target:{closest:()=>({dataset:{visitRealStop:'B'},hasAttribute:()=>false})}});assert.equal(restored.selected(),'B');assert.equal(restored.dialog().open,false);
});
test('read-only review opens cards without permitting a new record form',async()=>{
 const h=harness({version:1,owner:'lms:qa',photos:[],visited:[],references:[]},true);await h.album.ready;await h.album.recordReal('A');assert.equal(h.form(),undefined);assert.equal((h.dialog().innerHTML.match(/<iframe /g)||[]).length,5);
});
