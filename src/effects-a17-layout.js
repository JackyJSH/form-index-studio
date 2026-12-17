/* A17 text and image compositions. Text is entered locally in the inspector. */
function a17Font(ctx,text,size,width,family='sans-serif',weight=700) {
  ctx.font=weight+' '+size+'px '+family;
  const measured=ctx.measureText(text).width;
  if(measured>width) ctx.font=weight+' '+(size*width/measured)+'px '+family;
}

function a17Cover(ctx,image,x,y,w,h) {
  const scale=Math.max(w/image.width,h/image.height);
  const sw=w/scale,sh=h/scale;
  ctx.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,x,y,w,h);
}

function a17TextValue(text,limit=64) {
  return Array.from(text.trim()).slice(0,limit).join('');
}

a10Effect('softenedtitle','layout','柔焦硬边标题','Soft Photo, Sharp Type','soft-image-hard-type',
  '把图片低通柔化后再叠上清晰标题，字级、虚实和对比可分别调整。',
  [a17Range('blur','柔焦量',.6,0,1,.01),a17Range('shade','暗部覆色',.32,0,.8,.01),
   a17Range('size','标题字级',.23,.07,.5,.01),a10Text('title','标题','SOFT SIGNAL'),
   a10Color('ink','字色','#fff6dc'),a10Color('shadeInk','覆色','#121528')],
  (ctx,w,h,p,fx)=>{
    if(p.blur>0){
      const span=Math.round(420*Math.pow(.035,p.blur));
      const scale=Math.min(1,span/Math.max(w,h));
      const low=makeSurface(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
      const lc=low.getContext('2d');
      lc.imageSmoothingQuality='high';
      lc.drawImage(ctx.canvas,0,0,low.width,low.height);
      ctx.clearRect(0,0,w,h);
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(low,0,0,w,h);
    }
    ctx.fillStyle=a10Rgba(p.shadeInk,p.shade);
    ctx.fillRect(0,0,w,h);
    const title=a17TextValue(p.title);
    a17Font(ctx,title,a10Short(w,h)*p.size*a17Zoom(fx),w*.88);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=p.ink;
    ctx.fillText(title,w*(.5+fx.ox),h*(.5+fx.oy));
  },'<path fill="#7b909f" d="M0 0h52v38H0z"/><circle fill="#c18b77" cx="14" cy="17" r="13"/><text x="5" y="24" font-weight="bold" fill="#fff4e2" font-size="12">SOFT</text>',{layerOnly:true});

a10Effect('phototypo','typefx','照片穿字','Photo Through Type','typophoto-integration',
  '用标题字挖出底下的照片，可在实色底与透明字形之间切换。',
  [a17Range('size','标题字级',.46,.12,.9,.01),a10Text('title','标题','IMAGE'),
   a10Select('bg','字外','paper',[['paper','实色纸底'],['clear','透明']]),
   a10Color('paper','纸色','#efddba')],
  (ctx,w,h,p,fx)=>{
    const title=a17TextValue(p.title,24);
    const mask=makeSurface(w,h), m=mask.getContext('2d');
    a17Font(m,title,a10Short(w,h)*p.size*a17Zoom(fx),w*.92,'sans-serif',900);
    m.textAlign='center';m.textBaseline='middle';
    m.fillText(title,w*(.5+fx.ox),h*(.5+fx.oy));
    ctx.save();
    ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(mask,0,0);
    if(p.bg==='paper'){
      ctx.globalCompositeOperation='destination-over';
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
    mask.width=mask.height=0;
  },'<rect x="3" y="7" width="46" height="24" fill="#efddba"/><text x="8" y="26" font-weight="bold" fill="#385a70" font-size="21">IMG</text>',{layerOnly:true});

a10Effect('emblemfield','layout','留白徽记','Emblem and Negative Space','single-emblem-poster',
  '把可选简形和短字缩成一枚徽记，背景可为实底或留空，方便排大面积留白。',
  [a17Range('size','徽记大小',.21,.06,.6,.01),a17Range('weight','线粗',.065,.02,.2,.005),
   a10Select('shape','图形','rings',[['rings','内外环'],['diamond','菱形'],['cross','十字']]),
   a10Text('title','短字','FIG. 01'),a10Select('bg','背景','paper',[['paper','纸色'],['clear','透明']]),
   a10Color('ink','图文色','#26364a'),a10Color('paper','纸色','#f6eacc')],
  (ctx,w,h,p,fx)=>{
    if(p.bg==='paper'){ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);}
    const d=a10Short(w,h)*p.size*a17Zoom(fx);
    ctx.translate(w*(.5+fx.ox),h*(.44+fx.oy));
    ctx.strokeStyle=p.ink;
    ctx.lineWidth=d*p.weight;
    ctx.beginPath();
    if(p.shape==='diamond'){
      ctx.moveTo(0,-d/2);ctx.lineTo(d/2,0);ctx.lineTo(0,d/2);ctx.lineTo(-d/2,0);ctx.closePath();
    }else if(p.shape==='cross'){
      ctx.moveTo(-d/2,0);ctx.lineTo(d/2,0);ctx.moveTo(0,-d/2);ctx.lineTo(0,d/2);
    }else{
      ctx.arc(0,0,d*.48,0,Math.PI*2);ctx.moveTo(d*.19,0);ctx.arc(0,0,d*.19,0,Math.PI*2);
    }
    ctx.stroke();
    const title=a17TextValue(p.title,30);
    a17Font(ctx,title,d*.22,w*.82,'monospace',600);
    ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=p.ink;
    ctx.fillText(title,0,d*.79);
  },'<circle cx="26" cy="16" r="8" fill="none" stroke="#26364a"/><circle cx="26" cy="16" r="3" fill="none" stroke="#26364a"/><path stroke="#26364a" d="M21 29h10"/>',{noSrc:true});

a10Effect('nestedglyph','typefx','汉字嵌套框','Nested Character Frame','recursive-hanzi-frame',
  '把各层汉字放入逐级缩小的方框边肩，形成嵌套的文字构图。',
  [a17Range('depth','嵌套层数',4,2,8),a17Range('ratio','缩进比',.67,.48,.78,.01),
   a17Range('line','框线粗细',.013,.004,.042,.001),
   a10Text('title','逐层用字','图形文脉'),a10Color('ink','外层','#18394b'),a10Color('accent','内层','#b34438')],
  (ctx,w,h,p,fx)=>{
    const chars=Array.from(p.title.trim()).slice(0,8);
    let size=a10Short(w,h)*.83*a17Zoom(fx);
    ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(let i=0;i<p.depth;i++){
      ctx.strokeStyle=ctx.fillStyle=i%2?p.accent:p.ink;
      ctx.lineWidth=Math.max(.75,size*p.line);
      ctx.strokeRect(-size/2,-size/2,size,size);
      const ch=chars[i%chars.length];
      if(ch){
        ctx.font='700 '+size*(1-p.ratio)*.4+'px serif';
        ctx.fillText(ch,0,-size*(1+p.ratio)/4);
      }
      size*=p.ratio;
    }
  },'<g fill="none" stroke="#18394b"><rect x="11" y="4" width="30" height="30"/><rect x="15" y="8" width="22" height="22"/><rect x="20" y="13" width="12" height="12"/></g>',{noSrc:true});

const a17Segments=[
  [0,0,1,0],[0,0,0,1],[1,0,1,1],[0,1,.5,1],[.5,1,1,1],[0,1,0,2],[1,1,1,2],[0,2,1,2],
  [0,0,.5,1],[1,0,.5,1],[.5,1,0,2],[.5,1,1,2],[.5,0,.5,1],[.5,1,.5,2]
];
const a17Alphabet={
  A:[0,1,2,3,4,5,6],B:[0,1,2,3,4,5,6,7,12,13],C:[0,1,5,7],D:[0,1,2,5,6,7],
  E:[0,1,3,4,5,7],F:[0,1,3,4,5],G:[0,1,4,5,6,7],H:[1,2,3,4,5,6],
  I:[0,7,12,13],J:[2,5,6,7],K:[1,5,3,9,11],L:[1,5,7],M:[1,2,5,6,8,9],
  N:[1,2,5,6,8,11],O:[0,1,2,5,6,7],P:[0,1,2,3,4,5],Q:[0,1,2,5,6,7,11],
  R:[0,1,2,3,4,5,11],S:[0,1,3,4,6,7],T:[0,12,13],U:[1,2,5,6,7],
  V:[1,2,10,11],W:[1,2,5,6,10,11],X:[8,9,10,11],Y:[8,9,13],Z:[0,7,9,10]
};

a10Effect('modularletters','typefx','几何模块字母','Segment Lettering','modular-geometric-lettering',
  '用同一套直杆、斜杆拼拉丁大写字母，可调断口、字距与杆端。',
  [a17Range('weight','杆宽',.16,.055,.28,.005),a17Range('cut','断口',.09,0,.19,.005),
   a17Range('spacing','字距',.32,.14,.85,.01),a10Text('title','字母 A–Z','FORM INDEX'),
   a10Select('ends','杆端','butt',[['butt','平切'],['round','圆端']]),a10Color('ink','字色','#533b76')],
  (ctx,w,h,p,fx)=>{
    const text=p.title.toUpperCase().replace(/[^A-Z ]/g,'').trim().slice(0,26);
    const total=text.length*(1+p.spacing)-p.spacing;
    if(!text.length)return;
    const scale=Math.min(h*.33,w*.9/total)*a17Zoom(fx);
    ctx.translate(w*(.5+fx.ox)-total*scale/2,h*(.5+fx.oy)-scale);
    ctx.scale(scale,scale);
    ctx.lineWidth=p.weight;ctx.lineCap=p.ends;ctx.strokeStyle=p.ink;
    ctx.beginPath();
    Array.from(text).forEach((char,i)=>{
      const origin=i*(1+p.spacing);
      for(const n of a17Alphabet[char]||[]){
        const [x,y,u,v]=a17Segments[n], dx=u-x,dy=v-y;
        ctx.moveTo(origin+x+dx*p.cut,y+dy*p.cut);
        ctx.lineTo(origin+u-dx*p.cut,v-dy*p.cut);
      }
    });
    ctx.stroke();
  },'<path d="M8 29V9h10v20M8 20h10M26 29V9h17v11H26" fill="none" stroke="#533b76" stroke-width="3" stroke-linecap="square"/>',{noSrc:true});

a10Effect('pathwords','typefx','曲线编字','Words on a Curve','spatial-words',
  '把词组排在弧形基线上，可让词组随曲线切线旋转或始终保持水平。',
  [a17Range('curve','弯曲幅度',.28,-.5,.5,.01),a17Range('size','字号',.095,.035,.18,.005),
   a10Text('title','词组（用 | 分隔）','FIELD | LINE | FORM | SIGNAL'),
   a10Select('follow','方向','tangent',[['tangent','沿曲线'],['level','水平']]),a10Color('ink','字色','#9c4434')],
  (ctx,w,h,p,fx)=>{
    const items=p.title.split('|').map(t=>a17TextValue(t,32)).filter(Boolean).slice(0,10);
    const length=items.length;
    if(!length)return;
    const d=a10Short(w,h), z=a17Zoom(fx), sag=p.curve*d*z, span=w*.78*z;
    ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.ink;
    for(const [i,title] of items.entries()){
      const t=length===1?0:(i/(length-1)-.5)*2;
      ctx.save();
      ctx.translate(t*span/2,sag*(t*t-.5));
      if(p.follow==='tangent')ctx.rotate(Math.atan2(4*sag*t,span));
      a17Font(ctx,title,d*p.size*z,span/length*.95);
      ctx.fillText(title,0,0);
      ctx.restore();
    }
  },'<path fill="none" stroke="#9c4434" d="M5 27Q26 1 47 27"/><g fill="#9c4434" font-weight="bold" font-size="9"><text x="5" y="20">A</text><text x="22" y="13">B</text><text x="39" y="20">C</text></g>',{noSrc:true});

a10Effect('copyflow','layout','文案流程图','Copy Flowchart','flowchart-copywriting',
  '用输入的文案生成线性节点图，支持横排和竖排，配色及节点间距可调。',
  [a17Range('spacing','节点间距',.89,.45,.94,.01),a17Range('size','节点横向尺寸',.29,.14,.5,.01),
   a10Text('title','节点（用 | 分隔）','选片 | 调整 | 校样 | 输出'),
   a10Select('axis','流程','y',[['x','横排'],['y','竖排']]),
   a10Color('ink','边框与字','#21485c'),a10Color('paper','框内','#f3e5ba')],
  (ctx,w,h,p,fx)=>{
    const items=p.title.split('|').map(t=>a17TextValue(t,32)).filter(Boolean).slice(0,9);
    if(!items.length)return;
    const horizontal=p.axis==='x', along=horizontal?w:h, across=horizontal?h:w, z=a17Zoom(fx);
    const cell=along*p.spacing*z/items.length, wide=cell*.75, tall=across*p.size*z;
    const bw=horizontal?wide:tall, bh=horizontal?tall*.54:wide;
    ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
    ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,a10Short(w,h)*.004*z);
    ctx.textBaseline='middle';ctx.textAlign='center';
    for(const [i,label] of items.entries()){
      const offset=(i-(items.length-1)/2)*cell, x=horizontal?offset:0,y=horizontal?0:offset;
      if(i){
        const u=horizontal?1:0,v=1-u,d=(horizontal?bw:bh)/2;
        const ex=x-u*d,ey=y-v*d,length=Math.min(cell*.1,bw*.12,bh*.2);
        ctx.beginPath();
        ctx.moveTo(x-u*(cell-d),y-v*(cell-d));ctx.lineTo(ex,ey);
        ctx.moveTo(ex-u*length-v*length/2,ey-v*length-u*length/2);
        ctx.lineTo(ex,ey);ctx.lineTo(ex-u*length+v*length/2,ey-v*length+u*length/2);
        ctx.stroke();
      }
      ctx.fillStyle=p.paper;ctx.fillRect(x-bw/2,y-bh/2,bw,bh);
      ctx.strokeRect(x-bw/2,y-bh/2,bw,bh);
      ctx.fillStyle=p.ink;
      a17Font(ctx,label,Math.min(bh*.37,bw*.26),bw*.82);
      ctx.fillText(label,x,y);
    }
  },'<path stroke="#21485c" fill="#f3e5ba" d="M4 11h12v16H4zM20 11h12v16H20zM36 11h12v16H36zM16 19h4m12 0h4"/>',{noSrc:true});

a10Effect('spreadnotes','layout','图文题跋跨页','Image and Inscription Spread','calligraphy-image-dialogue',
  '一页放图片、一页放题跋，用跨页留白和短行安排阅读节奏。',
  [a17Range('split','图片页比重',.56,.32,.72,.01),a17Range('margin','纸边',.08,.025,.17,.005),
   a17Range('size','题跋字级',.065,.025,.14,.005),
   a10Text('title','题签','形 · 态'),a10Text('notes','题跋（用 | 分行）','图像在左 | 文字在右 | 留白亦是纸上的停顿'),
   a10Select('side','图片侧','left',[['left','左页'],['right','右页']]),
   a10Color('paper','纸色','#f0e4ca'),a10Color('ink','墨色','#253240'),a10Color('seal','印记','#a84736')],
  (ctx,w,h,p)=>{
    const original=a10Copy(ctx,w,h),d=a10Short(w,h),m=d*p.margin;
    const left=p.side==='left',iw=w*p.split,tw=w-iw,tx=left?iw:0,ix=left?0:tw;
    const seam=left?iw:tw;
    ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
    a17Cover(ctx,original,ix+m,m,Math.max(1,iw-2*m),Math.max(1,h-2*m));
    original.width=original.height=0;
    const shade=ctx.createLinearGradient(seam-m*.4,0,seam+m*.4,0);
    shade.addColorStop(0,'transparent');shade.addColorStop(.5,'#47342344');shade.addColorStop(1,'transparent');
    ctx.fillStyle=shade;ctx.fillRect(seam-m*.4,0,m*.8,h);
    ctx.fillStyle=p.ink;ctx.textBaseline='top';
    const title=a17TextValue(p.title), rows=p.notes.split('|').map(t=>a17TextValue(t)).filter(Boolean).slice(0,7);
    const size=d*p.size, textW=Math.max(1,tw-m*1.8), x=tx+m;
    a17Font(ctx,title,size*1.6,textW,'serif');
    ctx.fillText(title,x,h*.15);
    ctx.fillRect(x,h*.27,textW,Math.max(1,d*.003));
    const pitch=Math.min(size*1.7,h*.48/Math.max(1,rows.length));
    for(const [i,line] of rows.entries()){
      a17Font(ctx,line,Math.min(size,pitch*.88),textW,'serif',400);
      ctx.fillText(line,x,h*.33+i*pitch);
    }
    ctx.fillStyle=p.seal;ctx.fillRect(x,h*.84,size*.5,size*.5);
  },'<path fill="#f0e4ca" stroke="#72664f" d="M2 5h48v28H2z"/><path fill="#60748a" d="M5 8h19v22H5z"/><path stroke="#253240" d="M29 12h14m-14 6h17m-17 4h12"/><rect x="29" y="26" width="4" height="4" fill="#a84736"/>',{layerOnly:true});

