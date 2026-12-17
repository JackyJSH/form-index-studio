/* Preview-only multi-checkpoint composites (group boundaries + post-filter + selected cut) with exact invalidation. */
const a28Previews=new Map();
function a28ReleasePreviewTag(tag){
  const old=a28Previews.get(tag);
  if(old?.checkpoints){
    for(const slot of old.checkpoints)if(slot?.canvas)slot.canvas.width=slot.canvas.height=0;
  }
  a28Previews.delete(tag);
}
function a28MilestoneIndices(active,cut){
  const marks=new Set();
  if(cut>0&&cut<active.length)marks.add(cut);
  for(let i=1;i<active.length;i++){
    const prev=active[i-1],cur=active[i];
    const curIsFilter=cur.mode==='filter'&&defaultLayerMode(cur.key)==='filter';
    if(curIsFilter)continue;
    const prevIsFilter=prev.mode==='filter'&&defaultLayerMode(prev.key)==='filter';
    const groupBoundary=(prev.groupId||'')!==(cur.groupId||'');
    if(prevIsFilter||groupBoundary)marks.add(i);
  }
  if(active.length>=12&&marks.size<3){
    for(let i=8;i<active.length;i+=8){
      const cur=active[i];
      if(!(cur.mode==='filter'&&defaultLayerMode(cur.key)==='filter'))marks.add(i);
    }
  }
  const sorted=[...marks].sort((a,b)=>a-b);
  if(sorted.length<=6)return new Set(sorted);
  const keep=new Set();
  if(cut>0&&cut<active.length)keep.add(cut);
  const step=Math.max(1,Math.floor(sorted.length/5));
  for(let k=0;k<sorted.length&&keep.size<6;k+=step)keep.add(sorted[k]);
  for(let k=sorted.length-1;k>=0&&keep.size<6;k--)keep.add(sorted[k]);
  return keep;
}
function a28Plan(active,W,H,tag){
  if(tag!=='p'&&tag!=='f')return null;
  if(W*H>16800000||active.length<2){
    a28ReleasePreviewTag(tag);return null;
  }
  const key=JSON.stringify([W,H,DOC,BASE,includeBase,images.map(image=>image.src)]);
  const signatures=active.map(({label,groupId,groupName,...layer})=>JSON.stringify(layer));
  const previous=a28Previews.get(tag);
  let common=0;
  if(key===previous?.key){
    while(common<signatures.length&&signatures[common]===previous.signatures[common])common++;
  }
  const slots=key===previous?.key?(previous.checkpoints||[]):[];
  const valid=slots.filter(slot=>slot&&slot.count<=common);
  const start=valid.at(-1);
  const selected=active.findIndex(layer=>layer.id===selId);
  const cut=selected>=0?selected:active.length-1;
  const targets=a28MilestoneIndices(active,cut);
  const captured=new Map(valid.map(slot=>[slot.count,slot]));
  return {key,signatures,tag,start,cut,targets,captured,prefix:captured.get(cut)||null};
}
function a28Capture(ctx,count,previous,signature){
  const canvas=makeSurface(ctx.canvas.width,ctx.canvas.height);
  // A separate surface keeps subsequent compositing from invalidating the checkpoint.
  canvas.getContext('2d').drawImage(ctx.canvas,0,0);
  return {canvas,count,previous,signature};
}
function a28Save(plan,ctx,count,previous,signature,healthy){
  if(!plan)return;
  if(!healthy){a28ReleasePreviewTag(plan.tag);return;}
  if(!plan.captured.has(count)){
    const full=plan.start?.count===count?plan.start:a28Capture(ctx,count,previous,signature);
    plan.captured.set(count,full);
  }
  const all=[...plan.captured.values()].sort((a,b)=>a.count-b.count);
  let kept=all;
  if(all.length>8){
    const must=new Set([plan.cut,count]);
    const others=all.filter(s=>!must.has(s.count));
    const pick=new Set(must);
    const stride=Math.max(1,Math.ceil(others.length/5));
    for(let i=0;i<others.length&&pick.size<8;i+=stride)pick.add(others[i].count);
    for(let i=others.length-1;i>=0&&pick.size<8;i--)pick.add(others[i].count);
    kept=all.filter(s=>pick.has(s.count));
  }
  const keptCanvases=new Set(kept.map(s=>s.canvas));
  const prior=a28Previews.get(plan.tag);
  if(prior?.checkpoints){
    for(const slot of prior.checkpoints){
      if(slot?.canvas&&!keptCanvases.has(slot.canvas))slot.canvas.width=slot.canvas.height=0;
    }
  }
  for(const slot of all){
    if(slot?.canvas&&!keptCanvases.has(slot.canvas))slot.canvas.width=slot.canvas.height=0;
  }
  a28Previews.set(plan.tag,{key:plan.key,signatures:plan.signatures,checkpoints:kept});
}
function a28ClearPreview(){for(const tag of [...a28Previews.keys()])a28ReleasePreviewTag(tag);}
document.fonts?.addEventListener('loadingdone',()=>{a28ClearPreview();layerCache.clear();requestRender();});
function a28ResetScratch(canvas,w=canvas.width,h=canvas.height){
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h;
  }else if(ctx.reset)ctx.reset();
  else canvas.width=w;
  return ctx;
}