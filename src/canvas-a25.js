/* Keep the extension separate from the original and editable layers. */
function a25CanvasOffset(w,h,anchor,old){
  if(typeof anchor==='object')return anchor;
  return {
    dx:anchor.includes('left')?0:anchor.includes('right')?w-old.w:(w-old.w)/2,
    dy:anchor.includes('top')?0:anchor.includes('bottom')?h-old.h:(h-old.h)/2
  };
}

function a25Expand(w,h,anchor,mode,color){
  const old=docSize();
  if(w===old.w&&h===old.h&&mode!=='solid-full')return;
  const {dx,dy}=a25CanvasOffset(w,h,anchor,old);
  documentHistory.perform(()=>a12CommitPreset('扩展画布',()=>{
    if(w!==old.w||h!==old.h)a12ResizeDocument(w,h,anchor);
    if(mode==='transparent')return;
    const ring={x:0,y:0,w,h,dx,dy,innerW:old.w,innerH:old.h,mode,color};
    DOC.extensions=[...(DOC.extensions||[]),ring];
  }));
  setHint('画布已扩展至 '+w+'×'+h+' · 保持原图像素尺寸');
}

const a25SmearSource=new WeakMap();
function a25SoftSource(source){
  const cached=a25SmearSource.get(source);
  if(cached)return cached;
  const ratio=Math.min(1,480/Math.max(source.naturalWidth,source.naturalHeight));
  const w=Math.max(1,Math.round(source.naturalWidth*ratio)),h=Math.max(1,Math.round(source.naturalHeight*ratio));
  const pad=18,surface=makeSurface(w+pad*2,h+pad*2);
  const ctx=surface.getContext('2d');
  a25DrawEdgeTiles(ctx,source,{x:0,y:0,w:surface.width,h:surface.height,dx:pad,dy:pad,innerW:w,innerH:h},true);
  const blurred=makeSurface(w,h),out=blurred.getContext('2d');
  out.filter='blur(6px)';out.drawImage(surface,-pad,-pad);
  surface.width=surface.height=0;
  a25SmearSource.set(source,blurred);
  return blurred;
}

function a25DrawEdgeTiles(ctx,source,ring,center=false){
  const {x,y,w,h,dx,dy,innerW,innerH}=ring;
  const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
  const columns=[[x,dx,0,1],[x+dx,innerW,0,sw],[x+dx+innerW,w-dx-innerW,sw-1,1]];
  const rows=[[y,dy,0,1],[y+dy,innerH,0,sh],[y+dy+innerH,h-dy-innerH,sh-1,1]];
  for(const [j,[destY,dh,srcY,sy]] of rows.entries()){
    for(const [i,[destX,dw,srcX,sx]] of columns.entries()){
      if(dw>0&&dh>0&&(center||i!==1||j!==1))ctx.drawImage(source,srcX,srcY,sx,sy,destX,destY,dw,dh);
    }
  }
}

function a25DrawExtensions(ctx,W,H){
  if(!DOC.extensions?.length)return;
  ctx.save();ctx.scale(W/DOC.w,H/DOC.h);
  for(const ring of DOC.extensions){
    const {x,y,w,h,dx,dy,innerW,innerH,color,mode}=ring;
    if(mode==='solid-full'){
      ctx.fillStyle=color||'#e8dfd2';
      ctx.fillRect(x,y,w,h);
    }else if(mode!=='edge'){
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,dy);
      ctx.fillRect(x,y+dy+innerH,w,h-dy-innerH);
      ctx.fillRect(x,y+dy,dx,innerH);
      ctx.fillRect(x+dx+innerW,y+dy,w-dx-innerW,innerH);
    }
    if(mode==='edge'||mode==='smear'){
      ctx.globalAlpha=mode==='smear'?.76:1;
      a25DrawEdgeTiles(ctx,mode==='smear'?a25SoftSource(img):img,ring);
      ctx.globalAlpha=1;
    }
  }
  ctx.restore();
}