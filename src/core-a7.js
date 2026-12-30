/* A7 + A32: independent document geometry, CPU-chained adjustment composite, and steppable render job. */
let DOC=null;
function docSize(){return DOC||{w:img.naturalWidth,h:img.naturalHeight};}
function makeSurface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}

const a33LayerRates=new Map();
function a33CacheBudget(){
 const mem=Number(typeof navigator!=='undefined'&&navigator.deviceMemory)||8;
 return mem>=8?128e6:mem>=4?96e6:64e6;
}
function a33DrawRangeBorder(ctx,L,range,W,H){
 const scale=W/docSize().w;
 const lw=Math.max(.5,L.border.width*scale);
 const rFrame=rangeFrame(L,W,H);
 ctx.save();
 ctx.globalAlpha=L.opacity;
 ctx.globalCompositeOperation=L.blend||'source-over';
 ctx.strokeStyle=L.border.color||'#f4eee0';
 for(const part of a26Parts(range)){
  if(part.tool==='brush'||!a26HasShape(part))continue;
  const path=new Path2D();
  traceRange(path,part.nodes,rFrame,part.closed!==false);
  ctx.save();
  if(part.closed!==false){
   ctx.clip(path,'evenodd');
   ctx.lineWidth=lw*2;
  }else{
   ctx.lineWidth=lw;
  }
  ctx.stroke(path);
  ctx.restore();
 }
 ctx.restore();
}

function a32IsOpaque(data){
 for(let i=3;i<data.length;i+=4)if(data[i]!==255)return false;
 return true;
}

function a32ActiveLayers(tag){
 const target=tag&&typeof soloId!=='undefined'&&soloId?layers.find(l=>l.id===soloId):null;
 if(!target)return layers.filter(l=>l.on);
 return target.mode==='filter'
  ?layers.slice(0,layers.indexOf(target)+1).filter(l=>l.on)
  :[{...target,on:true}];
}

function a32CreateRenderJob(ctx,W,H,tag,strict=false){
 ctx.clearRect(0,0,W,H);if(!img)return null;
 const s=W/sizeFor(EFFECT_REFERENCE_LONG).W,active=a32ActiveLayers(tag);
 const plan=a28Plan(active,W,H,tag),start=plan?.start;
 let previous=null,previousSig='',healthy=true,filterCanvas,blendCanvas;
 let pendingFrame=null,pendingOpaque=false,origBuffer=null;
 const flushPending=()=>{
  if(pendingFrame){ctx.putImageData(pendingFrame,0,0);pendingFrame=null;}
 };
 if(start){
  ctx.drawImage(start.canvas,0,0);previous=start.previous;previousSig=start.signature;
 }else{
  if(DOC?.background){ctx.save();ctx.fillStyle=DOC.background;ctx.fillRect(0,0,W,H);ctx.restore();}
  a25DrawExtensions(ctx,W,H);
  if(includeBase){
   const frame=rangeFrame(BASE,W,H),range=a26Active(BASE);
   ctx.save();
   if(range&&!a26Simple(range)){
    const canvas=makeSurface(W,H),work=canvas.getContext('2d'),matte=a26Matte(range,frame,W,H);
    a27DrawBase(work,frame,W);
    work.globalCompositeOperation='destination-in';work.drawImage(matte,0,0);
    ctx.drawImage(canvas,0,0);canvas.width=canvas.height=matte.width=matte.height=0;
   }else{
    if(range)ctx.clip(rangePath(range,frame,W,H),'evenodd');
    a27DrawBase(ctx,frame,W);
   }
   ctx.restore();
  }
 }
 let index=start?.count||0;
 const total=active.length;
 function cleanup(){
  pendingFrame=null;origBuffer=null;
  if(filterCanvas)filterCanvas.width=filterCanvas.height=0;
  if(blendCanvas)blendCanvas.width=blendCanvas.height=0;
 }
 function step(){
  if(index>=total)return false;
  if(plan&&plan.targets.has(index)&&!plan.captured.has(index)){
   flushPending();
   const snap=a28Capture(ctx,index,previous,previousSig);
   plan.captured.set(index,snap);
   if(index===plan.cut)plan.prefix=snap;
  }
  const L=active[index++];
  const E=EFFECTS[L.key],filter=L.mode==='filter'&&defaultLayerMode(L.key)==='filter';
  if(filter){
   if(L.opacity<=0)return index<total;
   const region=a30FilterRegion(L,W,H);
   const {x,y,w,h}=region||{x:0,y:0,w:W,h:H};
   if(!w||!h)return index<total;
   if(region)flushPending();
   const started=performance.now();
   const c=filterCanvas||=makeSurface(w,h),lc=a28ResetScratch(c,w,h);
   let originalData;
   if(!region&&pendingFrame){
    lc.putImageData(pendingFrame,0,0);
    if(pendingOpaque){
     if(!origBuffer||origBuffer.length!==pendingFrame.data.length)origBuffer=new Uint8ClampedArray(pendingFrame.data.length);
     origBuffer.set(pendingFrame.data);
     originalData=origBuffer;
    }else{
     originalData=lc.getImageData(0,0,W,H).data;
    }
   }else{
    if(region)lc.drawImage(ctx.canvas,x,y,w,h,0,0,w,h);
    else lc.drawImage(ctx.canvas,0,0);
    const original=lc.getImageData(0,0,w,h);
    originalData=original.data;
    if(!region)pendingOpaque=a32IsOpaque(originalData);
   }
   try{a27ApplyEffect(L,lc,w,h,s,previous?.canvas);}
   catch(e){
    const message='效果出错：'+E.name+' — '+e.message;
    if(strict)throw Error(message,{cause:e});
    healthy=false;setHint(message,true);
    return index<total;
   }
   let changed;
   const sourceOver=L.blend==='source-over',normal=!L.blend||sourceOver;
   if(normal){
    changed=lc.getImageData(0,0,w,h);
   }else{
    const result=blendCanvas||=makeSurface(w,h),rc=a28ResetScratch(result,w,h);
    rc.putImageData(new ImageData(new Uint8ClampedArray(originalData.buffer,originalData.byteOffset,originalData.byteLength),w,h),0,0);
    rc.globalCompositeOperation=L.blend;rc.drawImage(c,0,0);
    changed=rc.getImageData(0,0,w,h);
   }
   const d=changed.data,a=originalData,op=L.opacity;
   if(typeof a36HasBlendIf==='function'&&a36HasBlendIf(L.blendIf)){
    a36ApplyFilterBlendIf(d,a,L.blendIf);
   }
   const carveAlpha=!!(E.carvesAlpha&&L.p?.mode==='erode');
   const mask=adjustmentMask(L,previous,W,H,region);
   if(!mask&&!sourceOver){
    if(op<1){
     for(let i=0;i<d.length;i+=4){
      d[i]=a[i]+(d[i]-a[i])*op;
      d[i+1]=a[i+1]+(d[i+1]-a[i+1])*op;
      d[i+2]=a[i+2]+(d[i+2]-a[i+2])*op;
      d[i+3]=carveAlpha?Math.round(a[i+3]+(d[i+3]-a[i+3])*op):a[i+3];
     }
    }else if(!carveAlpha){
     for(let i=3;i<d.length;i+=4)d[i]=a[i];
    }
   }else if(!mask){
    for(let i=0;i<d.length;i+=4){
     const da=d[i+3],aa=a[i+3];
     const strength=aa>0&&da>=aa?op:op*Math.min(1,da/Math.max(1,aa));
     d[i]=a[i]+(d[i]-a[i])*strength;
     d[i+1]=a[i+1]+(d[i+1]-a[i+1])*strength;
     d[i+2]=a[i+2]+(d[i+2]-a[i+2])*strength;
     d[i+3]=carveAlpha?Math.round(aa+(da-aa)*op):aa;
    }
   }else{
    for(let i=0;i<d.length;i+=4){
     const mFrac=mask[i+3]/255;
     const coverage=sourceOver?Math.min(1,d[i+3]/Math.max(1,a[i+3])):1;
     const strength=op*coverage*mFrac;
     d[i]=a[i]+(d[i]-a[i])*strength;
     d[i+1]=a[i+1]+(d[i+1]-a[i+1])*strength;
     d[i+2]=a[i+2]+(d[i+2]-a[i+2])*strength;
     d[i+3]=carveAlpha?Math.round(a[i+3]+(d[i+3]-a[i+3])*op*mFrac):a[i+3];
    }
   }
   if(region)ctx.putImageData(changed,x,y);
   else pendingFrame=changed;
   const activeRange=a26Active(L);
   if(L.border?.width>0&&activeRange&&!activeRange.inverted){
    flushPending();
    a33DrawRangeBorder(ctx,L,activeRange,W,H);
   }
   if(tag==='p')a30ObserveFilter(L,w*h,performance.now()-started);
   return index<total;
  }
  flushPending();
  const src=images[L.srcIdx]||img;
  const x=W*L.x,y=H*L.y,w=Math.max(1,Math.round(W*L.w)),h=Math.max(1,Math.round(H*L.h));
  const angle=frameAngle(L), frame={x,y,w,h};
  const rs=Math.min(1,12000/w,12000/h,Math.sqrt(32e6/(w*h)));
  const cw=Math.max(1,Math.round(w*rs)),ch=Math.max(1,Math.round(h*rs));
  const normCutout=!E.noSrc&&typeof a35NormalizeCutout==='function'?a35NormalizeCutout(L.cutout):null;
  const usesLiveBelow=!!(E.usesComposite&&L.p?.mode==='luma');
  const signature=JSON.stringify([L.key,cw,ch,s*rs,src.src,L.srcZoom,L.srcX,L.srcY,L.fxZoom,L.fxX,L.fxY,L.fxRotation,L.p,L.crop,L.border,L.materialTransform,L.effectTransform,(E.usesBelow||usesLiveBelow)?previousSig:null,usesLiveBelow?[x,y,w,h,angle,includeBase,DOC?.background]:null,L.fit||'stretch',normCutout,typeof a36FontStore!=='undefined'&&L.p?.fontCustom?a36FontStore.has(L.p.fontCustom):false]);
  const ck=tag?L.id+tag:null,hit=ck&&layerCache.get(ck);let c=hit?.sig===signature?hit.canvas:null;
  const operation=a22PlaneMask(L);
  if(c&&ck){
   layerCache.delete(ck);layerCache.set(ck,hit);
  }else if(!c){
   const tL0=performance.now();
   c=makeSurface(cw,ch);const lc=c.getContext('2d',{willReadFrequently:true});
   if(!E.noSrc&&!E.skipBitmap){
    const renderSrc=normCutout?a35ResolveCutout(src,normCutout):src;
    const crop=a12SourceRect(L,renderSrc);
    a27Bitmap(lc,renderSrc,cw,ch,L.materialTransform,crop,L.fit);
    a27FrameFeather(lc,cw,ch,L.materialTransform?.feather*W/docSize().w*rs);
   }
   try{
    a35ActiveLayerRef=L;
    if(typeof a36BelowComposite!=='undefined'){
     a36BelowComposite=ctx.canvas;
     a36BelowDims={W,H,frame,angle};
    }
    a27ApplyEffect(L,lc,cw,ch,s*rs,previous?.canvas);
   }
   catch(e){const message='效果出错：'+E.name+' — '+e.message;if(strict)throw Error(message,{cause:e});healthy=false;setHint(message,true);return index<total;}
   finally{
    a35ActiveLayerRef=null;
    if(typeof a36BelowComposite!=='undefined'){a36BelowComposite=null;a36BelowDims=null;}
   }
   if(!operation)a12Border(lc,L,cw,ch,W/docSize().w*rs);
   a27FrameFeather(lc,cw,ch,L.effectTransform?.feather*W/docSize().w*rs);
   if(tag==='p')a33LayerRates.set(L.id,performance.now()-tL0);
   if(ck)cacheLayer(ck,signature,c);
  }
  let use=c;
  const range=a26Active(L);
  if(range||(L.mask&&previous)){
   use=makeSurface(cw,ch);const mx=use.getContext('2d');
   const local={x:0,y:0,w:cw,h:ch};
   mx.save();
   if(range&&a26Simple(range))mx.clip(rangePath(range,local,cw,ch),'evenodd');
   mx.drawImage(c,0,0);
   if(range&&!a26Simple(range)){
    const matte=a26Matte(range,local,cw,ch,W/docSize().w*rs);
    mx.globalCompositeOperation='destination-in';mx.drawImage(matte,0,0);
    matte.width=matte.height=0;
   }
   mx.restore();
   if(L.mask&&previous){
    mx.globalCompositeOperation='destination-in';
    if(!angle && !previous.angle){
     mx.drawImage(previous.canvas,(previous.x-x)*cw/w,(previous.y-y)*ch/h,previous.w*cw/w,previous.h*ch/h);
    }else{
     mx.scale(cw/w,ch/h);mx.translate(-x,-y);
     frameTransform(mx,frame,-angle);
     drawPlaced(mx,previous);
    }
   }
  }
  if(typeof a36HasBlendIf==='function'&&a36HasBlendIf(L.blendIf)){
   const blended=a36ApplyLayerBlendIf(use,ctx.canvas,frame,angle,W,H,L.blendIf);
   if(use!==c&&blended!==use)use.width=use.height=0;
   use=blended;
  }
  previous={canvas:use,...frame,angle};
  if(!operation&&typeof a36HasShadow==='function'&&a36HasShadow(L.shadow)){
   a36DrawDualShadow(ctx,previous,L.shadow,W/docSize().w,L.opacity);
  }
  ctx.save();
  ctx.globalAlpha=L.opacity;
  if(operation){
   ctx.globalCompositeOperation='destination-out';
   if(operation==='cut')drawPlaced(ctx,previous);
   else{
    const inverse=makeSurface(W,H),mx=inverse.getContext('2d');
    mx.fillRect(0,0,W,H);mx.globalCompositeOperation='destination-out';
    drawPlaced(mx,previous);
    ctx.drawImage(inverse,0,0);inverse.width=inverse.height=0;
   }
  }else{
   ctx.globalCompositeOperation=L.blend||'source-over';
   drawPlaced(ctx,previous);
  }
  ctx.restore();
  previousSig=signature+'@'+JSON.stringify([x,y,w,h,angle,L.mask,L.range,L.mask?previousSig:null,L.shadow||null,L.blendIf||null]);
  return index<total;
 }
 function finish(){
  flushPending();
  a28Save(plan,ctx,total,previous,previousSig,healthy);
  cleanup();
  return total;
 }
 return {step,finish,cleanup,get done(){return index;},total};
}

function renderTo(ctx,W,H,tag,strict=false){
 const job=a32CreateRenderJob(ctx,W,H,tag,strict);
 if(!job)return 0;
 try{
  while(job.step()){}
  return job.finish();
 }catch(e){
  job.cleanup();
  throw e;
 }
}

function expandCanvas(w,h,anchor='center'){
 if(!img)throw Error('请先载入图片');const old=docSize();
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<old.w||h<old.h)throw Error('扩展尺寸不能小于当前画布');
 if(w>12000||h>12000||w*h>32e6)throw Error('画布上限：单边 12000 px、总计 3200 万像素');
 a25Expand(w,h,anchor,'transparent');
}
function cacheLayer(key, signature, canvas) {
 layerCache.delete(key);
 const area=canvas.width*canvas.height, budget=a33CacheBudget();
 if(area>budget)return;
 let total=area;
 for(const entry of layerCache.values())total+=entry.canvas.width*entry.canvas.height;
 for(const [id,entry] of layerCache){
  if(total<=budget)break;
  total-=entry.canvas.width*entry.canvas.height;
  layerCache.delete(id);
 }
 layerCache.set(key,{sig:signature,canvas});
}
function syncDocumentImage() {
 $('#drop').style.display=img?'none':'';
 $('#cv').style.display=img?'block':'none';
 $('#dl').disabled=!img;
 if(!img)a28ClearPreview();
 $('#incBase').checked=includeBase;
 $('#baseWrap').classList.toggle('on',includeBase);
}
let importQueue=Promise.resolve();
function loadFile(filesIn){
 const files=Array.from(filesIn||[]).filter(f=>f&&(!f.type||/^image\/(jpeg|png|webp)$/.test(f.type)));
 importQueue=importQueue.then(async()=>{
  const decoded=[];
  let problem='';
  for(const f of files){
   if(decoded.length>=MAX_IMAGES){problem='最多保留 '+MAX_IMAGES+' 张图片';break;}
   const url=URL.createObjectURL(f),im=new Image();im.src=url;
   try{await im.decode();}catch(e){URL.revokeObjectURL(url);problem='无法读取 '+f.name;continue;}
   if(im.naturalWidth>12000||im.naturalHeight>12000||im.naturalWidth*im.naturalHeight>32e6){URL.revokeObjectURL(url);problem='图片超过 12000 px / 3200 万像素限制';continue;}
   decoded.push({f,im,url});
  }
  await documentHistory.afterPointer();
  const count=Math.min(decoded.length,MAX_IMAGES-images.length);
  for(const {url} of decoded.slice(count))URL.revokeObjectURL(url);
  if(count<decoded.length)problem='最多保留 '+MAX_IMAGES+' 张图片';
  if(!count){if(problem)setHint(problem,true);return;}
  documentHistory.perform(()=>{
   const first=!img;
   FI.closeRange?.();
   for(const {f,im,url} of decoded.slice(0,count)){
    const index=images.length;
    im.formIndexName=f.name;
    im.formIndexFile=f;
    images.push(im);
    imageUrls.push(url);
    if(!img){
     img=im;
     imgName=(f.name||'image').replace(/\.[^.]+$/,'');
     DOC={w:im.naturalWidth,h:im.naturalHeight};
     BASE={x:0,y:0,w:1,h:1};
     syncDocumentImage();
    }else{
     const L=newLayer('image'),d=docSize(),k=Math.min(1,d.w/im.naturalWidth,d.h/im.naturalHeight);
     L.srcIdx=index;L.opacity=1;L.rotation=0;L.w=im.naturalWidth*k/d.w;L.h=im.naturalHeight*k/d.h;
     L.x=(1-L.w)/2;L.y=(1-L.h)/2;L.label=f.name;
     layers.push(L);selId=L.id;opTarget='layer';
    }
   }
   layerCache.clear();refreshAll();if(first)fitZoom();
   setHint('已载入 '+count+' 张 · 共 '+images.length+' 张图片'+(problem?' · '+problem:''),!!problem);
  });
 }).catch(e=>setHint('载入失败：'+e.message,true));return importQueue;
}
