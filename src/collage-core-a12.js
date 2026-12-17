/* Source crops remain resolution-independent. The document history owns undo/redo. */
function a12LayoutState(){return JSON.stringify({DOC,BASE,layers,selId,includeBase,opTarget});}
function a12CommitPreset(label, action){
 if(!img)throw Error('请先上传图片');
 const before=a12LayoutState();
 const oldIds=new Set(layers.map(L=>L.id));
 try{action();const created=layers.filter(L=>!oldIds.has(L.id));if(created.length){selId=(created.find(L=>L.key==='image')||created.at(-1)).id;opTarget='layer';}}catch(error){
  const state=JSON.parse(before);DOC=state.DOC;BASE=state.BASE;layers=state.layers;selId=state.selId;includeBase=state.includeBase;opTarget=state.opTarget;
  throw error;
 }
 layerCache.clear();soloId=null;refreshAll();fitZoom();
 setHint(label+' · 所有新增图层都可单独调整');
}
function a12ResizeDocument(w,h,anchor='center'){
 const old=docSize();
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<old.w||h<old.h)throw Error('扩展尺寸必须是整数且不能小于当前画布');
 if(w>12000||h>12000||w*h>32e6)throw Error('画布上限：单边 12000 px、总计 3200 万像素');
 const {dx,dy}=a25CanvasOffset(w,h,anchor,old);
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||dx<0||dy<0||dx>w-old.w||dy>h-old.h)throw Error('扩展位移超出画布');
 for(const L of layers)if(L.mode==='filter'&&L.range)L.range=mapRange(L.range,{x:dx,y:dy,w:old.w,h:old.h},{x:0,y:0,w,h});
 for(const box of [BASE,...layers]){
  box.x=(box.x*old.w+dx)/w;box.y=(box.y*old.h+dy)/h;box.w*=old.w/w;box.h*=old.h/h;
 }
 const extensions=old.extensions?.map(ring=>({...ring,x:ring.x+dx,y:ring.y+dy}));
 DOC={...DOC,w,h,extensions};
}
function a12SourceRect(L,src){
 const crop=L.crop||{x:0,y:0,w:1,h:1};
 const zoom=L.srcZoom||1,sw=crop.w*src.naturalWidth/zoom,sh=crop.h*src.naturalHeight/zoom;
 return {x:crop.x*src.naturalWidth+clamp(crop.w*src.naturalWidth*L.srcX-sw/2,-sw*.5,crop.w*src.naturalWidth-sw*.5),
 y:crop.y*src.naturalHeight+clamp(crop.h*src.naturalHeight*L.srcY-sh/2,-sh*.5,crop.h*src.naturalHeight-sh*.5),w:sw,h:sh};
}
function a12Image(index,crop,box,label){
 const L=newLayer('image'),d=docSize();
 Object.assign(L,{srcIdx:index,crop:{...crop},opacity:1,rotation:0,x:box.x/d.w,y:box.y/d.h,w:box.w/d.w,h:box.h/d.h,label});
 return L;
}
function a12SourceOwner(which){
 if(which==='base')return BASE;
 const L=selLayer();
 if(!L||L.mode==='filter'||EFFECTS[L.key].noSrc)throw Error('请选择独立图片层，或将剪片来源切到原图');
 return L;
}
function a12Extract(owner,range){
 if(!range||range.inverted||!a26Parts(range).some(a26HasShape))throw Error('请绘制一个非反选的区域');
 const xs=[],ys=[],d=docSize(),frame=rangeFrame(owner,d.w,d.h);
 for(const part of a26Parts(range)){
  const radius=part.tool==='brush'?(part.brush||.04)*Math.min(frame.w,frame.h)/2:0;
  for(const n of part.nodes){
   const hx=Math.max(Math.abs(n.hx||0),radius/frame.w),hy=Math.max(Math.abs(n.hy||0),radius/frame.h);
   xs.push(n.x-hx,n.x+hx);ys.push(n.y-hy,n.y+hy);
  }
 }
 const left=Math.max(0,Math.min(...xs)),top=Math.max(0,Math.min(...ys));
 const right=Math.min(1,Math.max(...xs)),bottom=Math.min(1,Math.max(...ys));
 if(right-left<.002||bottom-top<.002)throw Error('剪取区域太小，或在源图片框外');
 const isBase=owner===BASE,index=isBase?0:owner.srcIdx,src=images[index]||img;
 const source=isBase?{x:0,y:0,w:src.naturalWidth,h:src.naturalHeight}:a12SourceRect(owner,src);
 const b={x:left,y:top,w:right-left,h:bottom-top};
 const crop={x:(source.x+left*source.w)/src.naturalWidth,y:(source.y+top*source.h)/src.naturalHeight,
  w:b.w*source.w/src.naturalWidth,h:b.h*source.h/src.naturalHeight};

 const w=b.w*frame.w,h=b.h*frame.h;
 const center=rotatePoint({x:frame.x+left*frame.w+w/2,y:frame.y+top*frame.h+h/2},frame,frame.angle);
 const L=a12Image(index,crop,{x:center.x-w/2,y:center.y-h/2,w,h},'局部剪片');
 if(frame.angle)L.rotation=frame.angle;
 L.range=mapRange(range,{x:0,y:0,w:1,h:1},b);
 a12CommitPreset('剪取局部',()=>{layers.push(L);selId=L.id;opTarget='layer';});
 return L;
}
function a12Arrange(count,axis,gap,scale){
 const source=selLayer();count=Number(count);gap=Number(gap);scale=Number(scale);
 if(!source||source.mode==='filter')throw Error('先选择可独立移动的剪片或图层');
 if(!Number.isInteger(count)||count<1||count>8||!Number.isFinite(gap)||gap<0||gap>2000||!Number.isFinite(scale)||scale<.1||scale>4)throw Error('副本 1–8，间距 0–2000 px，尺寸 10–400%');
 const d=docSize(),x=source.x*d.w,y=source.y*d.h,w=source.w*d.w*scale,h=source.h*d.h*scale;
 const cells=[];
 for(let i=1;i<=count;i++)cells.push({x:x+(axis==='row'?source.w*d.w+gap+(i-1)*(w+gap):0),y:y+(axis==='column'?source.h*d.h+gap+(i-1)*(h+gap):0),w,h});
 const W=Math.ceil(Math.max(d.w,...cells.map(b=>b.x+b.w+gap))),H=Math.ceil(Math.max(d.h,...cells.map(b=>b.y+b.h+gap)));
 a12CommitPreset('复制排列',()=>{
  a12ResizeDocument(W,H,'top-left');
  for(const b of cells){const L=JSON.parse(JSON.stringify(source));L.id=uid();L.on=true;delete L.groupId;delete L.groupName;L.label=(source.label||EFFECTS[source.key].name)+' · 副本';
   Object.assign(L,{x:b.x/W,y:b.y/H,w:b.w/W,h:b.h/H});layers.push(L);selId=L.id;}
  opTarget='layer';
 });
}
function a12Border(ctx,L,w,h,scale){
 if(!L.border?.width)return;
 ctx.save();ctx.strokeStyle=L.border.color||'#f4eee0';ctx.lineWidth=Math.min(w,h,L.border.width*scale);
 const t=ctx.lineWidth/2;ctx.strokeRect(t,t,Math.max(0,w-2*t),Math.max(0,h-2*t));ctx.restore();
}
