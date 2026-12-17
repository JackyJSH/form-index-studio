/* Material, effect coordinates and mask geometry have independent controls. */
function a27Mirror(ctx,w,h,transform){
  if(!transform)return;
  const {x,y}=transform;
  ctx.translate(x?w:0,y?h:0);ctx.scale(x?-1:1,y?-1:1);
}
function a27Bitmap(ctx,source,w,h,transform,crop,fit='stretch'){
  ctx.save();a27Mirror(ctx,w,h,transform);
  const sw=crop?crop.w:(source.naturalWidth||source.width);
  const sh=crop?crop.h:(source.naturalHeight||source.height);
  const sx=crop?crop.x:0,sy=crop?crop.y:0;
  if((fit==='cover'||fit==='contain')&&sw>0&&sh>0&&w>0&&h>0){
    const scale=fit==='cover'?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh);
    const dw=sw*scale,dh=sh*scale,dx=(w-dw)/2,dy=(h-dh)/2;
    if(fit==='cover'){ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();}
    ctx.drawImage(source,sx,sy,sw,sh,dx,dy,dw,dh);
  }else if(crop){
    ctx.drawImage(source,sx,sy,sw,sh,0,0,w,h);
  }else{
    ctx.drawImage(source,0,0,w,h);
  }
  ctx.restore();
}
function a27HasMirror(transform){return !!(transform?.x||transform?.y);}
function a27FrameFeather(ctx,w,h,amount,fill=false){
  if(!amount)return;
  ctx.save();
  ctx.globalCompositeOperation=fill?'source-over':'destination-in';
  for(const vertical of [false,true]){
    const length=vertical?h:w,t=Math.min(.5,amount/length);
    const gradient=ctx.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    gradient.addColorStop(0,'transparent');gradient.addColorStop(t,'#fff');
    gradient.addColorStop(1-t,'#fff');gradient.addColorStop(1,'transparent');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='destination-in';
  }
  ctx.restore();
}
function a27DrawBase(ctx,frame,W){
  const source=(typeof a35HasCutout==='function'&&a35HasCutout(BASE.cutout))?a35ResolveCutout(img,BASE.cutout):img;
  const transform=BASE.materialTransform;
  if(!a27HasMirror(transform)&&!transform?.feather){drawPlaced(ctx,{canvas:source,...frame});return;}
  const {w,h}=frame;
  if(!transform.feather){
    ctx.save();frameTransform(ctx,frame,frame.angle);ctx.translate(frame.x,frame.y);
    a27Bitmap(ctx,source,w,h,transform);
    ctx.restore();return;
  }
  const ratio=Math.min(1,12000/w,12000/h,Math.sqrt(32e6/(w*h)));
  const ww=Math.max(1,Math.round(w*ratio)),hh=Math.max(1,Math.round(h*ratio));
  const canvas=makeSurface(ww,hh),work=canvas.getContext('2d',{willReadFrequently:true});
  a27Bitmap(work,source,ww,hh,transform);
  a27FrameFeather(work,ww,hh,transform.feather*W/docSize().w*ratio);
  drawPlaced(ctx,{canvas,...frame});
  canvas.width=canvas.height=0;
}
function a27ApplyEffect(layer,ctx,w,h,scale,below){
  const flip=layer.effectTransform;
  if(!a27HasMirror(flip)){applyOrientedEffect(layer,ctx,w,h,scale,below);return;}
  const surface=makeSurface(w,h),work=surface.getContext('2d',{willReadFrequently:true});
  a27Bitmap(work,ctx.canvas,w,h,flip);
  let flippedBelow;
  if(below&&EFFECTS[layer.key].usesBelow){
    flippedBelow=makeSurface(below.width,below.height);
    a27Bitmap(flippedBelow.getContext('2d'),below,below.width,below.height,flip);
  }
  try{
    applyOrientedEffect(layer,work,w,h,scale,flippedBelow||below);
    ctx.clearRect(0,0,w,h);
    a27Bitmap(ctx,surface,w,h,flip);
  }finally{
    surface.width=surface.height=0;
    if(flippedBelow)flippedBelow.width=flippedBelow.height=0;
  }
}
function a27MirrorRange(range,axis){
  const handle='h'+axis;
  for(const part of a26Parts(range))for(const node of part.nodes){
    node[axis]=1-node[axis];node[handle]=-(node[handle]||0);
  }
}