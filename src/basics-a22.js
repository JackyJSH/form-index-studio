/* A22 basic elements share the original layer geometry and presets. */
function a22Preset(key,id,label,params){
  const effect=EFFECTS[key];
  effect.params.find(spec=>spec.k==='template').opts.push([id,label]);
  effect.presetVals[id]=params;
}

const a22PointPrior=EFFECTS.elpoint.apply;
EFFECTS.elpoint.desc='单点、均匀点阵、渐变波点或在画布手打双色波点';
EFFECTS.elpoint.params.find(spec=>spec.k==='mode').opts.push(['2','渐变点阵'],['3','手打波点']);
EFFECTS.elpoint.params.push(a10Color('endInk','渐变终色','#db7256'),
  a17Range('angle','渐变方向',20,-180,180),a17Range('wave','波纹起伏',.37,0,1,.01),
  a17Range('cycles','波纹数',3,1,12),a17Range('minDot','最小点径比',.2,.05,1,.01),
  a17Range('edgeAlpha','点缘不透明度',.76,0,1,.01),
  a17Range('step','手打间距',1.35,.55,4,.05),
  a10Select('stagger','排布','1',[['0','纵横对齐'],['1','隔行错位']]));
a22Preset('elpoint','wavegrad','渐变波点',{mode:'2',r:.035,gap:.092,wave:.42,cycles:3,shape:'circle',outline:'0',color:'#25495d',endInk:'#e47e60'});
a22Preset('elpoint','stampgrad','双色点笔',{mode:'3',r:.033,shape:'circle',outline:'0',edgeAlpha:.74,color:'#25495d',endInk:'#e47e60'});

function a22DotPath(ctx,x,y,radius,shape){
  ctx.beginPath();
  if(shape==='square')ctx.rect(x-radius,y-radius,2*radius,2*radius);
  else if(shape==='diamond')a10Path(ctx,[[x,y-radius],[x+radius,y],[x,y+radius],[x-radius,y]],true);
  else ctx.arc(x,y,radius,0,Math.PI*2);
}

EFFECTS.elpoint.apply=function(ctx,w,h,p,fx){
  if(p.mode!=='2'&&p.mode!=='3'){a22PointPrior(ctx,w,h,p);return;}
  const d=a10Short(w,h),r=d*p.r;
  ctx.save();
  const stamp=(x,y,radius,paint)=>{
    a22DotPath(ctx,x,y,radius,p.shape);
    if(p.outline==='1'){
      ctx.lineWidth=Math.max(.5,radius*.15);ctx.strokeStyle=paint;ctx.stroke();
    }else{ctx.fillStyle=paint;ctx.fill();}
  };
  if(p.mode==='3'){
    frameTransform(ctx,{x:0,y:0,w,h},fx.angle||0);
    const end=a10Rgba(p.endInk,p.edgeAlpha);
    for(const dot of p.stamps||[]){
      const x=dot.x*w,y=dot.y*h;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,p.color);g.addColorStop(1,end);
      stamp(x,y,r,g);
    }
  }else{
    const gap=Math.max(2,Math.max(w,h)/160,d*p.gap);
    const angle=a10Angle(p.angle),sin=Math.sin(angle),cos=Math.cos(angle);
    const axis=Math.abs(w*cos)+Math.abs(h*sin);
    const a=hex2rgb(p.color),b=hex2rgb(p.endInk);
    for(let row=0,y=gap/2;y<h;y+=gap,row++){
      const inset=p.stagger==='1'&&row%2===1?gap/2:0;
      for(let x=gap/2-inset;x<w;x+=gap){
        const u=((x-w/2)*cos+(y-h/2)*sin)/axis+.5;
        const v=(-(x-w/2)*sin+(y-h/2)*cos)/d;
        const tone=clamp(u+Math.sin(v*p.cycles*2*Math.PI)*p.wave*.32,0,1);
        const color='rgb('+a.map((c,k)=>Math.round(c+(b[k]-c)*tone)).join(',')+')';
        stamp(x,y,r*(p.minDot+(1-p.minDot)*tone),color);
      }
    }
  }
  ctx.restore();
};

const a22LinePrior=EFFECTS.elline.apply;
EFFECTS.elline.desc='单线、平行线、递进排线与交叉排线';
EFFECTS.elline.params.find(spec=>spec.k==='mode').opts.push(['2','排线'],['3','交叉排线']);
EFFECTS.elline.params.push(a17Range('gap','排线间距',.043,.005,.23,.001),
  a17Range('density','疏密渐变',.24,-.8,.8,.01),
  a17Range('taper','长度渐变',0,-.85,.85,.01),
  a17Range('cross','交叉角度',78,15,165,1),a10Color('crossInk','交叉线色','#a96952'));
a22Preset('elline','hatch','向一侧渐密',{mode:'2',count:15,ang:-27,len:.72,thick:.004,gap:.037,density:.6,taper:.24,dash:'solid',cap:'butt'});
a22Preset('elline','crosshatch','双色交叉排线',{mode:'3',count:13,ang:-30,len:.56,thick:.004,gap:.036,density:.15,taper:0,cross:74,dash:'solid',cap:'butt'});

EFFECTS.elline.apply=function(ctx,w,h,p){
  if(p.mode!=='2'&&p.mode!=='3'){a22LinePrior(ctx,w,h,p);return;}
  const d=a10Short(w,h),half=(p.count-1)/2,thick=d*p.thick,gap=d*p.gap;
  ctx.save();
  ctx.translate(w*p.x,h*p.y);ctx.rotate(a10Angle(p.ang));
  ctx.lineWidth=Math.max(.5,thick);
  ctx.lineCap=p.dash==='dot'?'round':p.cap;
  ctx.setLineDash(p.dash==='dash'?[thick*5,thick*3]:p.dash==='dot'?[.01,thick*2.8]:[]);
  function draw(color){
    ctx.beginPath();ctx.strokeStyle=color;
    for(let i=0;i<p.count;i++){
      const balance=(i-half)/Math.max(1,half);
      const y=gap*half*(balance+balance*balance*p.density*.49);
      const len=d*p.len*(1+balance*p.taper)/2;
      ctx.moveTo(-len,y);ctx.lineTo(len,y);
    }
    ctx.stroke();
  }
  draw(p.color);
  if(p.mode==='3'){ctx.rotate(a10Angle(p.cross));draw(p.crossInk);}
  ctx.restore();
};

const a22PlanePrior=EFFECTS.elrect.apply;
EFFECTS.elrect.desc='几何面可绘制、切除下方合成的内部，或只保留形状内的下方像素';
EFFECTS.elrect.params.unshift(a10Select('operation','作用','draw',[
  ['draw','绘制'],['cut','切除内部'],['keep','仅保留内部']
]));
EFFECTS.elrect.params.find(spec=>spec.k==='shape').opts.push(['hex','六边形']);
EFFECTS.elrect.params.push(a10Select('gradient','色面','solid',[['solid','纯色'],['linear','双色渐变']]),
  a10Color('endInk','渐变终色','#e8b386'),a17Range('gradientAngle','渐变方向',40,-180,180,1),
  a17Range('feather','遮罩羽化',0,0,.06,.001));
for(const options of Object.values(EFFECTS.elrect.presetVals)){options.operation='draw';options.gradient='solid';}
a22Preset('elrect','cutout','椭圆开孔',{operation:'cut',shape:'ellipse',x:.28,y:.3,w:.44,h:.4,fill:'1',rotation:0,feather:0});
a22Preset('elrect','spotlight','保留圆角内框',{operation:'keep',shape:'round',x:.12,y:.14,w:.76,h:.72,fill:'1',rotation:0,radius:.12,feather:.006});
a22Preset('elrect','gradpanel','双色色板',{operation:'draw',shape:'round',x:.14,y:.4,w:.72,h:.22,fill:'1',rotation:0,radius:.12,gradient:'linear',color:'#24435b',endInk:'#dc745c'});

function a22PlaneMask(layer){
  return layer.key==='elrect'&&(layer.p.operation==='cut'||layer.p.operation==='keep')?layer.p.operation:'';
}

function a22PlanePath(ctx,w,h,p){
  const W=w*p.w,H=h*p.h;
  ctx.translate(w*p.x+W/2,h*p.y+H/2);ctx.rotate(a10Angle(p.rotation||0));
  ctx.beginPath();
  if(p.shape==='ellipse')ctx.ellipse(0,0,W/2,H/2,0,0,Math.PI*2);
  else if(p.shape==='round')ctx.roundRect(-W/2,-H/2,W,H,Math.min(W,H)*p.radius);
  else if(p.shape==='triangle')a10Path(ctx,[[0,-H/2],[W/2,H/2],[-W/2,H/2]],true);
  else if(p.shape==='diamond')a10Path(ctx,[[0,-H/2],[W/2,0],[0,H/2],[-W/2,0]],true);
  else if(p.shape==='hex')a10Path(ctx,[[-W/2,0],[-W/4,-H/2],[W/4,-H/2],[W/2,0],[W/4,H/2],[-W/4,H/2]],true);
  else ctx.rect(-W/2,-H/2,W,H);
  return [W,H];
}

EFFECTS.elrect.apply=function(ctx,w,h,p){
  const mask=p.operation==='cut'||p.operation==='keep';
  if(!mask&&p.gradient!=='linear'&&p.shape!=='hex'){a22PlanePrior(ctx,w,h,p);return;}
  const feather=mask&&p.feather>0;
  const tmp=feather?makeSurface(w,h):null;
  const out=feather?tmp.getContext('2d'):ctx;
  out.save();
  const [W,H]=a22PlanePath(out,w,h,p);
  const angle=a10Angle(p.gradientAngle||0),dx=Math.cos(angle),dy=Math.sin(angle);
  const spread=(Math.abs(dx)*W+Math.abs(dy)*H)/2;
  let color=mask?'#fff':p.color;
  if(!mask&&p.gradient==='linear'){
    const g=out.createLinearGradient(-dx*spread,-dy*spread,dx*spread,dy*spread);
    g.addColorStop(0,p.color);g.addColorStop(1,p.endInk);
    color=g;
  }
  out.fillStyle=out.strokeStyle=color;
  if(mask||p.fill==='1')out.fill();
  if(!mask){out.lineWidth=Math.max(1,p.thick*a10Short(w,h));out.stroke();}
  out.restore();
  if(feather){
    ctx.save();ctx.filter='blur('+(a10Short(w,h)*p.feather)+'px)';
    ctx.drawImage(tmp,0,0);ctx.restore();
    tmp.width=tmp.height=0;
  }
};

EFFECTS.eltext.params.find(spec=>spec.k==='text').t='textarea';
EFFECTS.eltext.params.find(spec=>spec.k==='text').lb='文字内容';
EFFECTS.eltext.params.find(spec=>spec.k==='outline').opts.push(['2','填充＋描边']);
EFFECTS.eltext.params.push(a10Select('fit','超宽文字','none',[['none','原字号'],['shrink','缩到行宽']]),
  a17Range('width','行宽',.8,.1,1,.005),a17Range('strokeWidth','描边线宽',.025,.005,.13,.005),
  a10Color('strokeInk','描边色','#f1ece0'),a17Range('shadow','投影距离',0,0,.25,.005),a10Color('shadowInk','投影色','#342c44'));
a22Preset('eltext','sticker','描边标题',{text:'FORM INDEX',outline:'2',strokeWidth:.06,strokeInk:'#f1ece0',shadow:.1,shadowInk:'#342c44',fit:'shrink',width:.86,align:'1',x:.5,y:.5,size:.16,bold:'1',tracking:0,fontCustom:''});

EFFECTS.eltext.apply=function(ctx,w,h,p){
  const fonts={geo:'Georgia,serif',mono:'Consolas,monospace',hei:'"Microsoft YaHei",sans-serif',song:'SimSun,serif',kai:'KaiTi,serif',sans:'Arial,sans-serif'};
  const size=p.size*h, custom=String(p.fontCustom||'').replace(/["\\]/g,'');
  ctx.save();
  ctx.font=(p.italic==='1'?'italic ':'')+(p.bold==='1'?'700 ':'400 ')+size+'px '+(custom?'"'+custom+'",':'')+(fonts[p.face]||fonts.sans);
  ctx.translate(w*p.x,h*p.y);ctx.rotate(a10Angle(p.rotation||0));
  ctx.textBaseline='middle';
  const gap=(p.tracking||0)*size;
  const lines=String(p.text||'').split(/\\n|\r?\n/).map(text=>{
    const chars=gap?Array.from(text):[text],widths=chars.map(ch=>ctx.measureText(ch).width);
    return {chars,widths,width:widths.reduce((sum,n)=>sum+n,0)+Math.max(0,chars.length-1)*gap};
  });
  const longest=lines.reduce((width,line)=>Math.max(width,line.width),1);
  if(p.fit==='shrink'){
    const scale=Math.min(1,w*p.width/longest);
    ctx.scale(scale,scale);
  }
  ctx.lineWidth=Math.max(1,size*(p.strokeWidth??.025));
  ctx.lineJoin='round';
  for(let row=0;row<lines.length;row++){
    const line=lines[row],y=row*size*p.lh;
    let x=p.align==='1'?-line.width/2:p.align==='2'?-line.width:0;
    for(let i=0;i<line.chars.length;i++){
      const char=line.chars[i],offset=(p.shadow||0)*size;
      if(offset){
        ctx.fillStyle=p.shadowInk;
        if(p.outline==='1'){ctx.strokeStyle=p.shadowInk;ctx.strokeText(char,x+offset,y+offset);}
        else ctx.fillText(char,x+offset,y+offset);
      }
      if(p.outline==='2'){ctx.strokeStyle=p.strokeInk;ctx.strokeText(char,x,y);}
      else if(p.outline==='1'){ctx.strokeStyle=p.color;ctx.strokeText(char,x,y);}
      if(p.outline!=='1'){ctx.fillStyle=p.color;ctx.fillText(char,x,y);}
      x+=line.widths[i]+gap;
    }
  }
  ctx.restore();
};

function a22BasicPrimary(key,p){
  if(key==='elpoint'){
    if(p.mode==='2')return 'template mode shape r gap angle wave color endInk';
    if(p.mode==='3')return 'template mode shape r step color endInk edgeAlpha';
  }
  if(key==='elline'&&(p.mode==='2'||p.mode==='3'))return 'template mode ang count gap len thick color'+(p.mode==='3'?' cross crossInk':'');
  if(key==='elrect'){
    if(p.operation==='cut'||p.operation==='keep')return 'operation template shape x y w h feather';
    return 'operation template shape fill w h gradient color'+(p.gradient==='linear'?' endInk gradientAngle':'');
  }
  if(key==='eltext')return 'template text fontCustom face size fit'+(p.fit==='shrink'?' width':'')+
    ' outline color'+(p.outline==='2'?' strokeInk strokeWidth':'');
  return '';
}

