const test=require('node:test');const assert=require('node:assert/strict');
require('../interface/real-camera.js');const C=globalThis.OSPRealCamera;
test('real references retain the supplied Google view including orientation',()=>{
 const url='https://www.google.com/maps/@25.84,-80.26,3a,75y,270h,90t/data=!3m1!1e3';
 assert.equal(C.safeUrl(url),url);
 assert.equal(C.safeUrl('https://maps.app.goo.gl/abc123'),'https://maps.app.goo.gl/abc123');
 const r=C.normalize({id:'r1',url,title:'Poste',observation:'Visible cable',dataUrl:'data:image/png;base64,x',sourceKind:'training-recreation'});
 assert.equal(r.url,url);assert.equal(r.sourceKind,'google-street-view-reference');assert.equal(r.dataUrl,undefined);
});
test('reference URLs reject script schemes, lookalike hosts and non-map links',()=>{
 for(const u of ['javascript:alert(1)','data:text/html,test','https://www.google.com.evil.test/maps/','https://evil.test/','https://www.google.com/search?q=maps','http://maps.google.com/','https://user@www.google.com/maps/','https://www.google.com:444/maps/',''])assert.equal(C.safeUrl(u),null,u);
 assert.equal(C.normalize(null),null);assert.equal(C.normalize({url:'javascript:alert(1)'}),null);
});
test('normalization bounds reference metadata and preserves its creation date',()=>{
 const r=C.normalize({url:'https://maps.google.com/',id:'x'.repeat(200),title:'y'.repeat(200),observation:'z'.repeat(2000),createdAt:'2026-12-07T12:00:00Z'});
 assert.equal(r.id.length,80);assert.equal(r.title.length,100);assert.equal(r.observation.length,1200);assert.equal(r.createdAt,'2026-12-07T12:00:00Z');
});
require('../interface/real-stops.js');
test('five configured reference stops match the five existing route positions',()=>{
 const vm=require('node:vm'),fs=require('node:fs');const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../simulator/route-data.js'),'utf8'),ctx);
 const stops=globalThis.OSP_REAL_STOPS,route=ctx.window.OSP_ILLUSTRATED_ROUTE;
 assert.equal(stops.length,5);assert.equal(new Set(stops.map(s=>s.embedUrl.match(/!1m7!1s([^!]+)/)[1])).size,5);
 stops.forEach((s,i)=>{assert.equal(s.sourcePoint,route[i].sourceReferencePoint);s.coordinates.forEach((n,j)=>assert.ok(Math.abs(n-route[i].locationReference[j])<1e-10));const u=new URL(s.embedUrl);assert.equal(u.origin,'https://www.google.com');assert.equal(u.pathname,'/maps/embed');});
});
test('simulated records use the selected configured stop, never supplied image data or poses',()=>{
 const raw={id:'a1',stopId:'C',asset:'pole',title:'OH-01',observation:'Wood pole visible beside the sidewalk.',createdAt:'2026-12-07T12:00:00Z',embedUrl:'https://evil.test',coordinates:[0,0],heading:99,dataUrl:'data:image/png;base64,test',passed:true};
 const r=C.normalizeRecord(raw);assert.equal(r.stopId,'C');assert.deepEqual(r.coordinates,globalThis.OSP_REAL_STOPS[2].coordinates);assert.equal(r.embedUrl,globalThis.OSP_REAL_STOPS[2].embedUrl);assert.equal(r.captureType,'simulated');assert.equal(r.dataUrl,undefined);assert.equal(r.heading,undefined);assert.equal(r.passed,undefined);
 for(const extra of [{stopId:'Z'},{asset:'invented'},{asset:'__proto__'},{observation:' '},{title:' '},{id:''}])assert.equal(C.normalizeRecord({...raw,...extra}),null);
 const other=C.normalizeRecord({...raw,id:'b1',stopId:'A'});assert.deepEqual(C.recordsFor([r,other],'C'),[r]);
});

test('unlocated findings do not inherit the last visited stop or invented coordinates',()=>{
 const r=C.normalizeRecord({id:'free',stopId:'general',asset:'pole',title:'OH-99',observation:'Poste visible frente a la vivienda.',createdAt:'2026-12-07',coordinates:[1,2],locationDescription:'  Acera norte  '});
 assert.equal(r.coordinates,null);assert.equal(r.sourceKind,'unlocated-street-view-record');assert.equal(r.locationDescription,'Acera norte');assert.equal(r.stopId,'general');assert.equal(r.embedUrl,globalThis.OSP_REAL_STOPS[0].embedUrl);
});
