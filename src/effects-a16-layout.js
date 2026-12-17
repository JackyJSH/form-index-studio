/* Layout generators that use the current source or editable text. */
{
  const fx=a10Effect, color=a10Color, text=a10Text, select=a10Select;
  const r=(k,lb,d,min,max,st)=>({k,lb,d,min,max,st,t:'range'});
  const ink=color('ink','主色','#244853'), accent=color('accent','强调色','#c55541');
  const paper=color('paper','底色','#eee8da');
  const tiles='<path d="M3 5h21v17H3zm27 5h19v23H30zM9 26h15v7H9z" fill="#244853"/>';
  const type='<path d="M7 9h39M7 15h29M7 24h21M7 31h34" stroke="#244853" stroke-width="3"/>';

  fx('orbitcuts','layout','环绕切片','ORBIT CUTS','floating-spatial-layers','以圆心排列源图碎片，可改变旋向与缩放',[
    r('count','数量',8,3,18,1),r('radius','排布半径',.26,.05,.42,.005),
    r('size','碎片大小',.19,.07,.34,.005),r('turn','转角',0,-180,180,1),
    color('edge','切片边缘','#e4d8ba')
  ],(ctx,w,h,p)=>{
    const src=a10Copy(ctx,w,h),s=Math.min(w,h),tile=s*p.size;
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<p.count;i++){
      const a=i*Math.PI*2/p.count+(p.turn-90)*Math.PI/180;
      const x=w/2+s*p.radius*Math.cos(a),y=h/2+s*p.radius*Math.sin(a);
      const sample=tile*(1.1+i/p.count*.64),cx=w*.5+w*.26*Math.cos(a),cy=h*.5+h*.25*Math.sin(a);
      ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);
      ctx.drawImage(src,clamp(cx-sample/2,0,w-sample),clamp(cy-sample/2,0,h-sample),sample,sample,-tile/2,-tile/2,tile,tile);
      ctx.lineWidth=Math.max(.6,s*.0017);ctx.strokeStyle=p.edge;ctx.strokeRect(-tile/2,-tile/2,tile,tile);
      ctx.restore();
    }
  },tiles,{layerOnly:true});

  fx('framefragments','layout','错位分框','OFFSET FRAMES','split-frame-narrative','将一张图拆成横向或纵向分框并交替错位',[
    select('axis','切分','v',[['v','纵切'],['h','横切']]),r('count','分框数',4,2,10,1),
    r('gap','框间留白',.02,0,.08,.002),r('offset','交替错位',.065,0,.24,.002)
  ],(ctx,w,h,p)=>{
    const src=a10Copy(ctx,w,h),vertical=p.axis==='v', length=vertical?w:h,cross=vertical?h:w;
    const step=length/p.count,gap=Math.min(step*.75,Math.min(w,h)*p.gap);
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<p.count;i++){
      const pos=step*i+gap*.5,shift=(i%2?1:-1)*cross*p.offset;
      if(vertical)ctx.drawImage(src,pos,0,step-gap,cross,pos,shift,step-gap,cross);
      else ctx.drawImage(src,0,pos,cross,step-gap,shift,pos,cross,step-gap);
    }
  },tiles,{layerOnly:true});

  fx('geopanel','layout','几何撞色分面','GEOMETRIC PANELS','clashing-geometric-panels',
    '用斜切和偏心圆叠出边缘对撞的双色平面',[
    r('split','交界位置',.54,.13,.87,.005),r('slope','斜切量',.32,-.8,.8,.005),
    r('size','圆面半径',.24,.07,.45,.005),ink,accent
  ],(ctx,w,h,p)=>{
    ctx.fillStyle=p.ink;
    a10Path(ctx,[[0,0],[w*(p.split+p.slope/2),0],[w*(p.split-p.slope/2),h],[0,h]],true);
    ctx.fill();
    ctx.fillStyle=p.accent;ctx.beginPath();
    ctx.arc(w*p.split,h*.47,Math.min(w,h)*p.size,0,Math.PI*2);ctx.fill();
  },tiles,{noSrc:true});

  fx('typefield','typefx','非对称文字场','ASYMMETRIC TYPE FIELD','asymmetric-type-field',
    '将标题、侧栏和角落编号按不同尺度对齐',[
    text('title','标题','FIELD NOTES'),text('sub','副行','OPTICAL STUDIES'),
    r('split','侧栏界线',.73,.45,.87,.005),r('size','标题字号',.20,.07,.34,.005),ink,accent
  ],(ctx,w,h,p)=>{
    const x=w*.085,z=w*p.split,s=Math.min(w,h);
    ctx.textBaseline='middle';ctx.fillStyle=p.ink;
    ctx.font='800 '+s*p.size+'px Arial,sans-serif';
    ctx.fillText(String(p.title).slice(0,120),x,h*.45,z-x-s*.035);
    ctx.font='400 '+s*.033+'px monospace';ctx.fillText(String(p.sub).slice(0,120),x,h*.62,z-x-s*.035);
    ctx.fillStyle=p.accent;ctx.fillRect(z,h*.20,Math.max(1,s*.0035),h*.60);
    ctx.save();ctx.translate(z+s*.06,h*.73);ctx.rotate(-Math.PI/2);
    ctx.fillText('FIG. 01 / INDEX',0,0,h*.51);ctx.restore();
  },type,{noSrc:true});

  fx('valueplanes','color','明度分层','VALUE PLANES','value-layered-stage','将影、中间调、高光分别染色，可单独留下其中一层',[
    select('keep','输出色层','all',[['all','三层'],['dark','阴影'],['mid','中间调'],['light','高光']]),
    r('lo','暗界线',.33,0,1,.01),r('hi','亮界线',.70,0,1,.01),ink,accent,paper
  ],(ctx,w,h,p)=>{
    const data=ctx.getImageData(0,0,w,h),d=data.data;
    const cuts=[Math.min(p.lo,p.hi),Math.max(p.lo,p.hi)], colors=[p.ink,p.accent,p.paper].map(hex2rgb);
    const selected=['dark','mid','light'].indexOf(p.keep);
    for(let i=0;i<d.length;i+=4){
      const l=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722)/255, band=l<cuts[0]?0:l<cuts[1]?1:2;
      if(selected>=0&&selected!==band){d[i+3]=0;continue;}
      const c=colors[band], bias=(l-.5)*44;
      d[i]=c[0]+bias;d[i+1]=c[1]+bias;d[i+2]=c[2]+bias;
    }
    ctx.putImageData(data,0,0);
  },tiles,{layerOnly:true});

  fx('labelkeys','layout','按键图例','KEY LEGENDS','key-legends','将短标签排成一列键帽和对应说明',[
    text('items','标签（用 | 分隔）','A: ARM | B: BYPASS | C: CHARGE | R: RESET'),
    r('size','大小',.068,.02,.19,.002),r('gap','行距',1.5,1,2.2,.02),ink,accent,paper
  ],(ctx,w,h,p)=>{
    const list=String(p.items).slice(0,200).split('|').filter(Boolean).slice(0,8);
    const s=Math.min(Math.min(w,h)*p.size,h*.8/(Math.max(1,list.length)*p.gap)),x=w*.14;
    ctx.textBaseline='middle';ctx.font='600 '+s*.42+'px monospace';
    for(let i=0;i<list.length;i++){
      const [key,...rest]=list[i].split(':'), y=h*.15+i*s*p.gap;
      ctx.fillStyle=i%2?p.ink:p.accent;ctx.fillRect(x,y,s*1.3,s);
      ctx.fillStyle=p.paper;ctx.fillText(key.trim(),x+s*.22,y+s*.51,s*.86);
      ctx.fillStyle=p.ink;ctx.fillText(rest.join(':').trim(),x+s*1.70,y+s*.51,Math.max(1,w*.66-s*1.7));
    }
  },type,{noSrc:true});
}
