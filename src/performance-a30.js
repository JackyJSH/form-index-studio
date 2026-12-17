/* Pointwise kernels can use an integer-aligned crop without changing their output. */
const a30Pointwise=new Set(['duotone','threshold','reversedout','solarization','silhouette','gradmap','prussian']);
const a30FilterRates=new Map();
const a30DraftBudget=48;
const a30MinDraftEdge=384;
let a30DragPreview=null;

function a30FilterRegion(layer,W,H){
  const range=a26Active(layer),transform=layer.effectTransform;
  if(!a30Pointwise.has(layer.key)||!range||range.inverted||range.feather||layer.mask||
     layer.fxRotation||a27HasMirror(transform)||transform?.feather||
     layer.blend&&layer.blend!=='source-over')return null;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const part of a26Parts(range)){
    if(!a26HasShape(part))continue;
    const radius=part.tool==='brush'?(part.brush||.04)*Math.min(W,H)/2:0;
    for(const n of part.nodes){
      // A symmetric Bézier curve stays in the convex hull of its anchors and handles.
      const x=n.x*W,y=n.y*H,dx=Math.abs(n.hx||0)*W+radius,dy=Math.abs(n.hy||0)*H+radius;
      left=Math.min(left,x-dx);right=Math.max(right,x+dx);
      top=Math.min(top,y-dy);bottom=Math.max(bottom,y+dy);
    }
  }
  if(left===Infinity)return {x:0,y:0,w:0,h:0};
  if(![left,top,right,bottom].every(Number.isFinite))return null;
  // Leave two pixels for path antialiasing, including open brush caps.
  const x=clamp(Math.floor(left)-2,0,W),y=clamp(Math.floor(top)-2,0,H);
  const w=clamp(Math.ceil(right)+2,0,W)-x,h=clamp(Math.ceil(bottom)+2,0,H)-y;
  return w*h<W*H*.7?{x,y,w,h}:null;
}

function a30ObserveFilter(layer,count,ms){
  if(count<150000)return;
  const rate=ms*1e6/count;
  const old=a30FilterRates.get(layer.key);
  a30FilterRates.set(layer.key,old==null?rate:old*.75+rate*.25);
}

function a30PreviewCost(W,H){
  const solo=layers.findIndex(layer=>layer.id===soloId);
  const visible=solo<0?layers.filter(layer=>layer.on)
    :layers[solo].mode==='filter'?layers.slice(0,solo+1).filter(layer=>layer.on)
    :[{...layers[solo],on:true}];
  const plan=a28Plan(visible,W,H,'p');
  const start=plan?.start?.count||0;
  if(plan?.start&&start===visible.length)return 0;
  let ms=0,adjustments=0;
  for(const layer of visible.slice(start)){
    if(layer.opacity<=0&&layer.mode==='filter')continue;
    if(layer.mode==='filter'&&defaultLayerMode(layer.key)==='filter'){
      const bounds=a30FilterRegion(layer,W,H);
      const count=bounds?bounds.w*bounds.h:W*H;
      const rate=a30FilterRates.get(layer.key)??30;
      ms+=count*(rate+2)/1e6;adjustments++;
    }else{
      const px=W*H*Math.min(1,layer.w*layer.h);
      const isEdited=layer.id===selId;
      const cached=!isEdited&&!EFFECTS[layer.key].usesBelow&&layerCache.has(layer.id+'p');
      if(cached){
        const matteCost=a26Active(layer)?.feather?4:.45;
        ms+=px*matteCost/1e6;
      }else{
        const observed=typeof a33LayerRates!=='undefined'?a33LayerRates.get(layer.id):undefined;
        const expensive=EFFECTS[layer.key].usesBelow||!!a26Active(layer)?.feather;
        ms+=observed!=null?observed:px*(expensive?12:3)/1e6;
      }
    }
  }
  // A non-cached independent effect at the root can be more expensive than its geometry suggests.
  return adjustments?ms:(start>0?ms:Math.max(ms,lastFullMs));
}

function a30PreviewSize(){
  const full=previewSize();
  if(!fastMode){
    a30DragPreview=null;
    return {...full,draft:false};
  }
  const sizeKey=full.W+'×'+full.H+'/'+previewQuality;
  if(a30DragPreview?.sizeKey===sizeKey)return a30DragPreview;
  const longest=Math.max(full.W,full.H),cost=a30PreviewCost(full.W,full.H);
  if(cost<=a30DraftBudget||longest<=a30MinDraftEdge)return {...full,draft:false};
  const activeCount=layers.filter(l=>l.on).length;
  const maxRatio=activeCount>=20?.5:.85;
  const ratio=Math.max(a30MinDraftEdge/longest,Math.min(maxRatio,Math.sqrt(a30DraftBudget/cost)));
  a30DragPreview={W:Math.max(1,Math.round(full.W*ratio)),H:Math.max(1,Math.round(full.H*ratio)),draft:true,sizeKey};
  return a30DragPreview;
}