/* Multi-part masks use a union. A brush stroke keeps its width in target coordinates. */
function a26Parts(range){return [range,...range.parts||[]];}
function a26PartCopy(part){return {...part,nodes:part.nodes.map(node=>({...node}))};}
function a26HasShape(part){return part.tool==='brush'?part.nodes.length>0:part.nodes.length>=3;}
function a26Active(owner){return owner.range?.enabled===false?null:owner.range;}
function a26Simple(range){return range.tool!=='brush'&&!range.parts?.length&&!range.feather;}
function a26Matte(range,frame,W,H,pixelScale=W/docSize().w){
  const blur=(range.feather||0)*pixelScale*.5;
  const pad=blur>.05?Math.ceil(blur*3):0;
  const matte=makeSurface(W+pad*2,H+pad*2),ctx=matte.getContext('2d');
  if(pad)frame={...frame,x:frame.x+pad,y:frame.y+pad};
  ctx.fillStyle=ctx.strokeStyle='#fff';
  if(range.inverted){ctx.fillRect(0,0,matte.width,matte.height);ctx.globalCompositeOperation='destination-out';}
  frameTransform(ctx,frame,frame.angle);
  for(const part of a26Parts(range)){
    if(!a26HasShape(part))continue;
    const path=new Path2D();
    traceRange(path,part.nodes,frame,part.tool!=='brush');
    if(part.tool!=='brush'){ctx.fill(path,'evenodd');continue;}
    const size=(part.brush||.04)*Math.min(frame.w,frame.h);
    if(part.nodes.length===1){
      const n=part.nodes[0];
      ctx.beginPath();ctx.arc(frame.x+n.x*frame.w,frame.y+n.y*frame.h,size/2,0,Math.PI*2);ctx.fill();
    }else{
      ctx.lineWidth=size;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(path);
    }
  }
  if(!pad)return matte;
  const softened=makeSurface(W,H),out=softened.getContext('2d');
  out.filter='blur('+blur+'px)';out.drawImage(matte,-pad,-pad);
  matte.width=matte.height=0;
  return softened;
}