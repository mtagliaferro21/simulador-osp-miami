const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const sandbox = {window:{}, document:{createElement(){
  let image;
  return {getContext(){return {
    drawImage(value){image=value;},
    getImageData(){return {data:image.data};}
  };}};
}}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'simulator/panorama.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'photo-details.js'),'utf8'),sandbox);
let output;
const context = {
  createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)};},
  putImageData(frame){output=frame.data;}
};
const image=(pixels)=>({naturalWidth:2,naturalHeight:2,data:new Uint8ClampedArray(pixels.flat())});
const gray=image(Array(4).fill([128,128,128,255]));
const red=image(Array(4).fill([255,0,0,255]));
for(const [yaw,pitch] of [[0,0],[90,0],[180,0],[-85,-24],[40,55]]){
  const renderer=sandbox.createPanoramaSoftware(context);
  renderer.load(gray);
  renderer.loadDetail(red,{yaw,pitch,angle:40},0);
  renderer.draw(1,1,.2,.2,yaw*Math.PI/180,pitch*Math.PI/180);
  assert.deepEqual(Array.from(output),[255,0,0,255],'detail centered at its camera pose');
  renderer.draw(1,1,.2,.2,(yaw+180)*Math.PI/180,-pitch*Math.PI/180);
  assert.deepEqual(Array.from(output),[128,128,128,255],'opposite hemisphere retains base');
  renderer.dispose();
}
const renderer=sandbox.createPanoramaSoftware(context);
renderer.load(gray);
renderer.loadDetail(image([[255,0,0,255],[0,255,0,255],[0,0,255,255],[255,255,255,255]]),{yaw:0,pitch:0,angle:45},3);
renderer.draw(3,3,.75,.75,0,0);
assert.ok(output[0]>output[2],'top of detail is not vertically inverted');
assert.ok(output[24+2]>output[24],'bottom retains blue quadrant');
renderer.dispose();
let count=0;
for(const scene of sandbox.window.streetPhotoDetails) for(const detail of scene){
  assert.ok(fs.existsSync(path.join(root,detail.src)),detail.src);
  assert.ok(detail.angle>0 && detail.angle<90);
  count++;
}
assert.equal(count,21);
console.log('Passed: detail orientation, opposite hemisphere, vertical orientation, sparse loads and 21 assets.');

// A non-periodic source must not produce a hard color jump at the wrap.
const seamPixels=new Uint8ClampedArray(1000*2*4);
for(let y=0;y<2;y++)for(let x=0;x<1000;x++){
 const offset=(y*1000+x)*4;
 seamPixels.fill(x<500?0:255,offset,offset+3);seamPixels[offset+3]=255;
}
const seamSource={naturalWidth:1000,naturalHeight:2,data:seamPixels};
function wrapSamples(blend){
 const r=sandbox.createPanoramaSoftware(context,{seamBlend:blend});r.load(seamSource);
 const samples=[];
 for(const angle of [Math.PI-.01,Math.PI+.01,Math.PI/2]){
  r.draw(1,1,.2,.2,angle,0);samples.push(output[0]);
 }
 r.dispose();return samples;
}
const raw=wrapSamples(0),smooth=wrapSamples(.008);
assert.equal(Math.abs(raw[0]-raw[1]),255);
assert.ok(Math.abs(smooth[0]-smooth[1])<30,'wrap transition stays continuous');
assert.equal(smooth[2],raw[2],'pixels outside the seam retain source values');
console.log('Passed: optional seam feather, untouched asset hemisphere.');

// A calibrated longitude interval must sample the same source feature as an
// uncalibrated camera, including on either side of the rear wrap.
const gradient=new Uint8ClampedArray(1000*2*4);
for(let y=0;y<2;y++)for(let x=0;x<1000;x++){
 const at=(y*1000+x)*4;gradient[at]=x/999*255;gradient[at+3]=255;
}
const crop=sandbox.createPanoramaSoftware(context);
crop.load({naturalWidth:1000,naturalHeight:2,data:gradient});
for(const longitude of [.001,.25,.5,.75,.999]){
 const range=[.026,.982],source=range[0]+longitude*(range[1]-range[0]);
 crop.setLongitudeRange(range);
 crop.draw(1,1,.2,.2,(longitude-.5)*2*Math.PI,0);const calibrated=output[0];
 crop.setLongitudeRange();
 crop.draw(1,1,.2,.2,(source-.5)*2*Math.PI,0);
 assert.ok(Math.abs(calibrated-output[0])<=1,'calibrated view retains source feature longitude within one 8-bit rounding level');
}
crop.dispose();
console.log('Passed: longitude calibration and default-range reset.');
