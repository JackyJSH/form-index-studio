/* A21 effect controls and inspector ordering. */
const a21Primary = {
  elpoint:'template mode shape r color',elline:'template mode ang len thick dash color',
  elrect:'template shape fill w h color',eltext:'template text fontCustom face size color',
  lenticular:'axis stripe shift phase',contour:'thr radius bg ink paper',
  duotone:'dark light mix con',gradmap:'pre c1 c2 c3 c4 mix',
  colorsep:'sys view tint kAmt',inkproof:'view black limit paper',rgbplates:'view red green blue',
  moire:'period delta scale ink ink2',halftone:'cell amt ink paper',linegraph:'period lineW thr ink paper',
  isolines:'source levels major ink bg',slitscan:'axis sample band mix',
  depthheadline:'title size shape cx cy rx ry ink',
  pathwords:'title size curve follow ink',copyflow:'title axis size spacing ink paper',
  spreadnotes:'title notes side split paper',iconstats:'data unit cols shape accent ink',
  datapost:'a b names days ink mark',surfacecallout:'label cx cy reach angle ink back',
  cropsequence:'axis count travel zoom paper',weatherform:'wind speed temp cold warm',
  tonalmark:'title size lift',marklockup:'title mode size gap ink',
  softenedtitle:'title size blur shade ink shadeInk',phototypo:'title size bg paper',
  pixelsort:'dir key lo hi amt',selectivecolor:'mode thr soft mono tintc',
  diecut:'shape cut width height',frostpanel:'width height blur tint glass',
  windowplanes:'count angle spread paper edge',fontcollision:'words overlap slope ink accent',
  easeframes:'curve frames power ink accent',risostencil:'cell offset load a b paper',
  contactshade:'count distance ink paper',brushgraft:'count spread load a b',
  palettebar:'auto style axis showHex count size gap labelInk',
  papergrain:'preset amount scale fiber warmth',
  lensblur:'focus radius bokeh cx cy clearRadius falloff',
  meshgrad:'bg paper intensity radius c1 c2 c3 c4',
  lightbeam:'rays core wash guide angle spread sourceX sourceY coreColor tintColor',
  relight:'rimAmt aoAmt angle rimWidth aoWrap desat rimColor aoColor',
  printseal:'acutance radius grain inkFloor whiteClamp warmth',
  monohalftone:'cell ramp shape screenAngle gradAngle startLoad endLoad bg ink paper',
  knifetype:'text mode face fontCustom size splitPos splitAngle inkA inkB slabColor',
  archline:'detail threshold minFade breathRadius focusX focusY bg ticks ink paper',
  specimentag:'style axis code header meta w h paper ink accent',
  inkwear:'amount mode scale lumaHigh streak paperInk',
  acrylicframe:'shape wall refract gloss caustic w h glassColor',
  guidearrow:'style thick x1 y1 x2 y2 gapStart gapEnd label color accent'
};

const a21Details=new Set();
const a21Fine=new Set(['seed','phase','jitter','rough','grain','wear','fiber','chirp','fadeEdge','round','tracking']);
const a21Pairs=[['x','y'],['cx','cy'],['dx','dy'],['ox','oy'],['rx','ry'],['vx','vy'],['offsetX','offsetY'],['shadowX','shadowY'],['sourceX','sourceY'],['focusX','focusY'],['gapStart','gapEnd'],['x1','y1'],['x2','y2'],['x3','y3'],['x4','y4'],['w','h'],['width','height']];

function a21ControlPlan(key,list,params={}){
  const primaryKeys=(a22BasicPrimary(key,params)||a21Primary[key])?.split(' ');
  const primary=new Set(primaryKeys || []);
  if(!primaryKeys){
    for(const spec of list.filter(p=>p.t==='text'||p.t==='color'))primary.add(spec.k);
    if(list.length<=6)list.forEach(spec=>primary.add(spec.k));
    else list.filter(p=>p.t==='seg'||p.t==='range').filter(p=>!a21Fine.has(p.k)).slice(0,4).forEach(spec=>primary.add(spec.k));
  }
  for(const [x,y] of a21Pairs)if(primary.has(x)||primary.has(y)){primary.add(x);primary.add(y);}
  if(!list.some(spec=>primary.has(spec.k)))list.forEach(spec=>primary.add(spec.k));
  const first=list.filter(spec=>primary.has(spec.k));
  if(primaryKeys){
    first.sort((a,b)=>{
      const rank=spec=>primaryKeys.includes(spec.k)?primaryKeys.indexOf(spec.k):primaryKeys.length;
      return rank(a)-rank(b);
    });
  }else{
    const rank=spec=>spec.k==='template'?0:spec.t==='text'?1:spec.t==='seg'?2:spec.t==='range'?3:4;
    first.sort((a,b)=>rank(a)-rank(b));
  }
  return {first,extra:list.filter(spec=>!primary.has(spec.k))};
}

function a21ParamHtml(key,list,params){
  const {first,extra}=a21ControlPlan(key,list,params);
  const main=paramsHtml(first,params,'param');
  return extra.length ? main+'<details class="a21-extra" data-extra="'+key+'"'+(a21Details.has(key)?' open':'')+
    '><summary>进阶设置 <span>'+extra.length+'</span></summary>'+paramsHtml(extra,params,'param')+'</details>' : main;
}

const a21FullTransform=new Set(('halftone linegraph hazard pointlineplane moire pixel lenticular screenink dotregister photohex stencilrepeat petalrepeat '+
  'softenedtitle phototypo depthheadline emblemfield nestedglyph modularletters pathwords copyflow inkoverlap wiremark ratioseries fragmenttile iconstats stretchhead offgrid ruleset windowplanes '+
  'weatherform colorveil marklockup marksafe horizonstudy sanslevels silkfold formmorph hudreticle glyphgrid tonalmark brushgraft contactshade plantplates fontcollision datapost easeframes ambiguouscube reliefknob borderchain monohalftone specimentag guidearrow knifetype').split(' '));
const a21ScaleOnly=new Set('reliefplates creviceshade risostencil surfacecallout'.split(' '));
const a21PositionOnly=new Set('forecrop navquadrants foldstaples'.split(' '));
function a21TransformHtml(L){
  const full=a21FullTransform.has(L.key);
  const scale=full||a21ScaleOnly.has(L.key),position=full||a21PositionOnly.has(L.key);
  if(!scale&&!position)return '';
  let html=subHtml('FX','图案变换','fx');
  const minZoom=['halftone','linegraph','hazard','pointlineplane','moire','pixel'].includes(L.key)?.05:.1;
  if(scale)html+=ctlHtml(L,{k:'fxZoom',t:'range',d:1,min:minZoom,max:10,st:.01,lb:'图案缩放'},'layer');
  if(position){
    html+=ctlHtml(L,{k:'fxX',t:'range',d:0,min:-3,max:3,st:.005,lb:'图案偏移 X'},'layer')+
      ctlHtml(L,{k:'fxY',t:'range',d:0,min:-3,max:3,st:.005,lb:'图案偏移 Y'},'layer');
  }
  return html;
}

EFFECTS.lenticular.params.push(
  a17Range('phase','条带相位',0,-1,1,.01),
  a17Range('duty','第二视图占宽',.5,.1,.9,.01)
);

EFFECTS.contour.params.push(a17Range('radius','边缘取样尺度',1,1,8,.2),
  a10Select('bg','输出底色','paper',[['paper','纸色'],['clear','透明']]));

EFFECTS.contour.apply=function(ctx,w,h,p){
  const frame=ctx.getImageData(0,0,w,h),d=frame.data,luma=new Float32Array(w*h);
  const ink=hex2rgb(p.ink),paper=hex2rgb(p.paper);
  const alpha=p.bg==='clear'?0:255;
  const step=Math.max(1,Math.round(1+((p.radius||1)-1)*Math.max(w,h)/960));
  const threshold=p.thr*255;
  for(let i=0;i<luma.length;i++)luma[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const hasNeighbors=x>=step&&y>=step&&x<w-step&&y<h-step;
    const edge=hasNeighbors&&(Math.abs(luma[y*w+x+step]-luma[y*w+x-step])+
      Math.abs(luma[(y+step)*w+x]-luma[(y-step)*w+x]))>threshold;
    const rgb=edge?ink:paper;
    d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=edge?255:alpha;
  }
  ctx.putImageData(frame,0,0);
};

