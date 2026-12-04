(function(root){
  'use strict';
  const name='fiberlog-fielding', version=1;
  const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  function accepts(event,{source,origin,channel,types}){
    const data=event.data;
    return event.source===source&&event.origin===origin&&object(data)&&
      data.protocol===name&&data.version===version&&types.includes(data.type)&&
      (channel===undefined||data.channel===channel);
  }
  function pose(value,count=5){
    return object(value)&&Number.isInteger(value.index)&&value.index>=0&&value.index<count&&
      ['x','y','zoom'].every(key=>Number.isFinite(value[key]))&&
      Math.abs(value.x)<1e9&&Math.abs(value.y)<=175&&value.zoom>=.8&&value.zoom<=1.05;
  }
  function photo(value,count=5){
    return object(value)&&typeof value.dataUrl==='string'&&value.dataUrl.length<=12000000&&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value.dataUrl)&&
      Number.isInteger(value.width)&&value.width>0&&value.width<=4096&&
      Number.isInteger(value.height)&&value.height>0&&value.height<=8192&&
      Number.isInteger(value.viewpoint)&&value.viewpoint>=1&&value.viewpoint<=count&&
      value.sourceKind==='training-recreation'&&pose(value.pose,count)&&
      value.viewpoint===value.pose.index+1&&object(value.framings)&&
      typeof value.capturedAt==='string'&&Number.isFinite(Date.parse(value.capturedAt));
  }
  root.OSPRouteProtocol=Object.freeze({name,version,accepts,pose,photo,commands:Object.freeze(['previous','next','reset','zoom-in','zoom-out','focus-splice','focus-cover','focus-drain'])});
})(window);
