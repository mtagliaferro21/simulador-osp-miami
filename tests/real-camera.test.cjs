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
