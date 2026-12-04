(function(root){
  'use strict';
  // Separate synthetic close-ups. Bounds describe the visible target, not a
  // measured field dimension. IDs distinguish different instances of a type.
  const views={
    '2:splice':{file:'p2-splice',box:[.215,.35,.80,.605]},
    '3:splice':{file:'p3-splice',box:[.205,.365,.81,.61]},
    '5:splice':{file:'p5-splice',box:[.195,.30,.83,.66]},
    '3:cover':{file:'p3-cover',box:[.235,.125,.77,.72]},
    '5:cover':{file:'p5-cover',box:[.185,.21,.845,.76]},
    '4:drain':{file:'p4-drain',box:[.085,.365,.915,.72]}
  };
  function get(asset,index){
    if(!Number.isInteger(index)||index<0||index>=5)return null;
    const view=views[`${index+1}:${asset}`];
    return view?{...view,src:`./photos/hialeah/inspection/${view.file}.webp`,
      asset,viewpoint:index+1,assetKey:`P${String(index+1).padStart(2,'0')}-${asset.toUpperCase()}`} : null;
  }
  function points(asset){return Object.keys(views).filter(k=>k.endsWith(':'+asset)).map(k=>Number(k.split(':')[0]));}
  // Fit -> 1:1 native pixels only; the display never enlarges a crop in CSS.
  function frame(iw,ih,width,height,scale,cx,cy,box){
    const fit=Math.max(width/iw,height/ih);
    scale=Math.max(fit,Math.min(1,scale));
    const halfX=width/(2*scale*iw),halfY=height/(2*scale*ih);
    cx=Math.max(halfX,Math.min(1-halfX,cx));cy=Math.max(halfY,Math.min(1-halfY,cy));
    const x=width/2-cx*iw*scale,y=height/2-cy*ih*scale;
    const b=[(x+box[0]*iw*scale)/width,(y+box[1]*ih*scale)/height,
      (x+box[2]*iw*scale)/width,(y+box[3]*ih*scale)/height];
    const midX=(b[0]+b[2])/2,midY=(b[1]+b[3])/2;
    return {scale,cx,cy,x,y,fit,framing:{visible:b[0]>=0&&b[1]>=0&&b[2]<=1&&b[3]<=1,
      margin:Math.min(b[0],b[1],1-b[2],1-b[3]),occupancy:(b[2]-b[0])*(b[3]-b[1]),
      centered:midX>.15&&midX<.85&&midY>.15&&midY<.85}};
  }
  root.OSPInspectionDetails=Object.freeze({get,points,frame});
  if(typeof module!=='undefined')module.exports=root.OSPInspectionDetails;
})(typeof window==='undefined'?globalThis:window);
