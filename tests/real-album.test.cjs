const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function harness(initial,locked=false){
 let saved=structuredClone(initial),lastForm,lastDialog,selectedStop,sequence=0,exports;
 const makeForm=()=>({values:{},handlers:{},submit:{disabled:false},addEventListener(n,f){this.handlers[n]=f},querySelector(){return this.submit}});
 const document={body:{append(){}},createElement(tag){if(tag==='a')return {click(){}};assert.equal(tag,'dialog');const d={innerHTML:'',open:false,handlers:{},classList:{values:new Set(),add(...names){names.forEach(n=>this.values.add(n))},remove(...names){names.forEach(n=>this.values.delete(n))},contains(n){return this.values.has(n)}},setAttribute(){},addEventListener(n,f){this.handlers[n]=f},querySelector(s){if(s==='form')return lastForm=makeForm();return {textContent:''}},showModal(){this.open=true},close(){this.open=false}};lastDialog=d;return d;}};
 const db={transaction(){const tx={objectStore(){return {get(){const req={};queueMicrotask(()=>{req.result=saved;req.onsuccess()});return req},put(data){saved=structuredClone(data);queueMicrotask(()=>tx.oncomplete())}}}};return tx;}};
 class TestURL extends URL{static createObjectURL(){return 'blob:test'}static revokeObjectURL(){}}
 const ctx={document,URL:TestURL,crypto:{randomUUID:()=> `record-test-${++sequence}`},setTimeout,FormData:class{constructor(f){return new Map(Object.entries(f.values))}},indexedDB:{open(){const req={};queueMicrotask(()=>{req.result=db;req.onsuccess()});return req}}};ctx.window=ctx;vm.createContext(ctx);
 for(const name of ['interface/real-stops.js','interface/real-camera.js','assessment.js','photo-album.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),ctx);
 ctx.OSPRestoreRouteVisits=data=>data.visited||[];ctx.OSPAlbumZip=files=>{exports=files;return {}};
 const tracker={snapshot:()=>({learner:{id:'qa',name:'QA'},rows:[{n:0,last:null}],readonly:locked})};
 const album=ctx.createOSPPhotoAlbum({tracker,site:{selectedLatitude:25.84,selectedLongitude:-80.26},route:Array(5).fill({}),questions:[{correct:1}],onRealStop:id=>selectedStop=id});
 const host=()=>{const nodes={};return {innerHTML:'',hidden:true,replaceChildren(){this.innerHTML=''},closest(){return {scrollTo(){}}},querySelector(selector){if(selector==='form')return lastForm=makeForm();return nodes[selector]||(nodes[selector]={textContent:'',handlers:{},addEventListener(n,f){this.handlers[n]=f},focus(){}})}}};
 return {album,host,form:()=>lastForm,dialog:()=>lastDialog,data:()=>saved,selected:()=>selectedStop,exports:()=>exports};
}
test('visual records persist under the selected stop without changing photos, visits, or legacy references',async()=>{
 const legacy={id:'legacy',url:'https://www.google.com/maps/',title:'Prior reference',observation:'Prior note',createdAt:'2026-12-07'};
 const initial={version:1,owner:'lms:qa',photos:[],visited:[0,1],references:[legacy]};
 const h=harness(initial);await h.album.ready;await h.album.recordReal('B');
 assert.ok(!h.dialog().innerHTML.includes('name="url"'));assert.ok(h.dialog().innerHTML.includes('Parada B'));
 h.form().values={asset:'pole',title:'OH-02',observation:'Poste de madera junto a la acera.',verification:'Owner por verificar.'};
 await h.form().handlers.submit({preventDefault(){}});
 const data=h.data();assert.equal(data.fieldRecords.length,1);assert.equal(data.fieldRecords[0].stopId,'B');assert.equal(data.photos.length,0);assert.deepEqual(data.visited,[0,1]);assert.equal(data.references[0].id,'legacy');
 assert.equal((h.dialog().innerHTML.match(/<iframe /g)||[]).length,0);assert.ok(h.dialog().innerHTML.includes('OH-02'));assert.ok(!h.dialog().innerHTML.includes('1 / 5'));
 const restored=harness(data);await restored.album.ready;await restored.album.openReferences();assert.ok(restored.dialog().innerHTML.includes('OH-02'));
 await restored.dialog().handlers.click({target:{closest:()=>({dataset:{visitRealStop:'B'},hasAttribute:()=>false})}});assert.equal(restored.selected(),'B');assert.equal(restored.dialog().open,false);
});
test('read-only review opens cards without permitting a new record form',async()=>{
 const h=harness({version:1,owner:'lms:qa',photos:[],visited:[],references:[]},true);await h.album.ready;await h.album.recordReal('A');assert.equal(h.form(),undefined);assert.equal((h.dialog().innerHTML.match(/<iframe /g)||[]).length,0);
});

test('more than fifty independent findings persist with bounded visible pages and no false location',async()=>{
 const h=harness({version:1,owner:'lms:qa',photos:[],visited:[0],references:[]});await h.album.ready;
 for(let i=0;i<55;i++){
  await h.album.recordReal();assert.ok(h.dialog().innerHTML.includes('name="locationDescription"'));
  h.form().values={asset:'pole',title:`OH-${i}`,locationDescription:'Acera norte',observation:'Poste visible al lado de la acera.',verification:''};
  await h.form().handlers.submit({preventDefault(){}});
 }
 assert.equal(h.data().fieldRecords.length,55);assert.equal(new Set(h.data().fieldRecords.map(r=>r.id)).size,55);
 for(const r of h.data().fieldRecords){assert.equal(r.stopId,'general');assert.equal(r.coordinates,null);assert.equal(r.locationDescription,'Acera norte');}
 assert.equal((h.dialog().innerHTML.match(/<article /g)||[]).length,7);assert.ok(h.dialog().innerHTML.includes('Página 5 de 5'));
 await h.dialog().handlers.click({target:{closest:()=>({dataset:{recordPage:'0'},hasAttribute:()=>false})}});
 assert.equal((h.dialog().innerHTML.match(/<article /g)||[]).length,12);assert.ok(h.dialog().innerHTML.includes('OH-0'));assert.ok(!h.dialog().innerHTML.includes('OH-54'));
 await h.dialog().handlers.click({target:{closest:()=>({dataset:{},hasAttribute:n=>n==='data-export-field-log'})}});
 assert.equal(JSON.parse(h.exports().find(f=>f.name==='Registros.json').data).records.length,55);assert.equal((h.exports()[0].data.match(/<article /g)||[]).length,55);assert.ok(h.exports()[0].data.includes('OH-54'));
 const restored=harness(h.data());await restored.album.ready;await restored.album.openReferences();assert.ok(restored.dialog().innerHTML.includes('55</b> registros'));assert.equal((restored.dialog().innerHTML.match(/<article /g)||[]).length,12);
});

test('hydrant recording never inserts or exports an unrelated Street View image',async()=>{
 const h=harness({version:1,owner:'lms:qa',photos:[],visited:[],references:[]});await h.album.ready;
 const container=h.host(),controls={hidden:false};
 await h.album.recordReal('general',undefined,{container,controls});
 assert.equal(h.dialog().open,false);assert.equal(container.hidden,false);assert.equal(controls.hidden,true);
 assert.ok(container.innerHTML.includes('Puedes seguir mirando la calle'));
 assert.ok(!/<iframe|<img|maps\/embed/.test(container.innerHTML));
 h.form().values={asset:'hydrant',title:'WATER-01',locationDescription:'Acera frente a 859',observation:'Hidrante rojo con tapa plateada junto al curb.',verification:'Owner por verificar.'};
 await h.form().handlers.submit({preventDefault(){}});
 assert.equal(h.data().fieldRecords[0].asset,'hydrant');assert.equal(h.data().fieldRecords[0].embedUrl,null);
 assert.equal(container.hidden,true);assert.equal(container.innerHTML,'');assert.equal(controls.hidden,false);
 assert.ok(h.dialog().innerHTML.includes('Fire Hydrant'));assert.ok(h.dialog().innerHTML.includes('Sin fotografía guardada'));
 assert.ok(!/<iframe|<img|maps\/embed/.test(h.dialog().innerHTML));
 await h.dialog().handlers.click({target:{closest:()=>({dataset:{},hasAttribute:n=>n==='data-export-field-log'})}});
 const html=h.exports().find(f=>f.name==='Registro_de_campo.html').data;
 assert.ok(html.includes('WATER-01'));assert.ok(html.includes('Sin fotografía guardada'));assert.ok(!/<iframe|<img|maps\/embed/.test(html));
 const restored=harness(h.data());await restored.album.ready;await restored.album.openReferences();assert.ok(restored.dialog().innerHTML.includes('Fire Hydrant'));assert.ok(!/<iframe|<img|maps\/embed/.test(restored.dialog().innerHTML));
});

test('inline close and validation leave the street interactive and restore sidebar controls',async()=>{
 const h=harness({version:1,owner:'lms:qa',photos:[],visited:[],references:[]});await h.album.ready;
 const container=h.host(),controls={hidden:false};
 await h.album.recordReal('general',undefined,{container,controls});
 h.form().values={asset:'hydrant',title:'',observation:''};await h.form().handlers.submit({preventDefault(){}});
 assert.equal(h.dialog().open,false);assert.equal(container.hidden,false);assert.ok(container.querySelector('[data-status]').textContent.includes('Selecciona el activo'));
 container.querySelector('[data-close-record]').handlers.click();assert.equal(container.hidden,true);assert.equal(controls.hidden,false);assert.equal(h.dialog().open,false);
 await h.album.recordReal('general',undefined,{container,controls});assert.equal(controls.hidden,true);
 h.album.closeRealRecord();assert.equal(controls.hidden,false);assert.equal(container.innerHTML,'');
});
