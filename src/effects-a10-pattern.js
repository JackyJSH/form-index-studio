/* A10 ornament: bounded procedural motifs on transparent layers. */
{
  const r=a9Range, color=a10Color, overlay={noSrc:true};
  const strokeThumb='<path d="M4 31Q8 6 24 7T45 19Q47 30 32 30" fill="none" stroke="#497972" stroke-width="2.6"/>';
  a10Effect('whiplash','ornament','鞭状曲线','WHIPLASH','whiplash-line','可调线宽的 S 形回旋线，支持旋转和镜像',[
    r('sweep','回旋幅度',.72,.15,1,.01),r('weight','线条宽度',.019,.004,.06,.001),r('angle','旋转',-16,-180,180,1),
    a10Select('mirror','构形','pair',[['one','单线'],['pair','镜像双线']]),color('ink','线色','#e6b56e')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h)*.38;
    ctx.save();ctx.translate(w/2,h/2);ctx.rotate(a10Angle(p.angle));
    ctx.strokeStyle=p.ink;ctx.lineCap='round';
    for(const side of p.mirror==='pair'?[-1,1]:[1]){
      ctx.save();ctx.scale(side,1);
      ctx.beginPath();ctx.moveTo(0,s);ctx.bezierCurveTo(-s*.33,s*.12,s*p.sweep*1.7,-s*.06,s*.63,-s*.77);
      ctx.bezierCurveTo(s*.40,-s*1.15,s*.06,-s*.62,s*.38,-s*.52);
      ctx.lineWidth=s*p.weight*3;ctx.stroke();ctx.restore();
    }
    ctx.restore();
  },strokeThumb,overlay);

  a10Effect('vine','ornament','交织卷草','BOTANICAL REPEAT','interlaced-botanical-repeat','交错连续枝蔓和成对叶片，可调单元密度与弧度',[
    r('repeat','短边枝数',5,2,16,1),r('curve','枝蔓起伏',.27,.05,.47,.01),r('leaf','叶片长度',.31,.08,.5,.01),
    color('stem','枝色','#4a715d'),color('leafInk','叶色','#b7c884')
  ],(ctx,w,h,p)=>{
    const cell=a10Cell(w,h,p.repeat),span=cell*p.curve;
    ctx.save();ctx.lineWidth=Math.max(.6,cell*.025);
    for(let y=cell*.5;y<h+cell;y+=cell){
      ctx.strokeStyle=p.stem;ctx.beginPath();ctx.moveTo(-cell,y);
      for(let x=-cell;x<w+cell;x+=cell){
        ctx.bezierCurveTo(x+cell*.25,y-span,x+cell*.25,y-span,x+cell*.5,y);
        ctx.bezierCurveTo(x+cell*.75,y+span,x+cell*.75,y+span,x+cell,y);
      }
      ctx.stroke();ctx.fillStyle=p.leafInk;
      for(let x=cell*.2;x<w+cell;x+=cell*.5){
        const row=Math.round((x-cell*.2)/(cell*.5));
        ctx.save();ctx.translate(x,y+(row%2?span*.75:-span*.75));ctx.rotate(row%2?.65:-.65);
        ctx.beginPath();ctx.moveTo(-cell*p.leaf/2,0);
        ctx.quadraticCurveTo(0,-cell*.13,cell*p.leaf/2,0);
        ctx.quadraticCurveTo(0,cell*.13,-cell*p.leaf/2,0);ctx.fill();ctx.restore();
      }
    }
    ctx.restore();
  },'<path d="M0 19Q10 2 26 19T52 19" fill="none" stroke="#497259" stroke-width="2"/><path d="M5 12q10-13 17 1-10 5-17-1m26 15q10-10 17 1-10 10-17-1" fill="#87a262"/>',overlay);

  a10Effect('fret','ornament','几何回折纹','GEOMETRIC FRET','geometric-fret','以方折回纹形成连续条带，可选上沿下沿或满铺',[
    r('repeat','短边单元数',8,3,26,1),r('weight','线宽',.1,.03,.2,.01),
    a10Select('layout','位置','edge',[['edge','上下沿'],['all','满铺']]),color('ink','纹色','#ad7d43')
  ],(ctx,w,h,p)=>{
    const cell=a10Cell(w,h,p.repeat);
    const rows=p.layout==='edge'?[cell*.18,h-cell*1.02]:Array.from({length:Math.ceil(h/cell)},(_,i)=>i*cell);
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.6,cell*p.weight);
    for(const y of rows){
      ctx.beginPath();
      for(let x=-cell*.15;x<w;x+=cell){
        ctx.moveTo(x,y+cell*.78);ctx.lineTo(x,y+cell*.12);ctx.lineTo(x+cell*.79,y+cell*.12);
        ctx.lineTo(x+cell*.79,y+cell*.62);ctx.lineTo(x+cell*.29,y+cell*.62);
        ctx.lineTo(x+cell*.29,y+cell*.35);ctx.lineTo(x+cell*.57,y+cell*.35);
        ctx.moveTo(x+cell*.79,y+cell*.62);ctx.lineTo(x+cell,y+cell*.78);
      }
      ctx.stroke();
    }
    ctx.restore();
  },'<path d="M0 28V9h23v17H8V15h8M23 26l4 2V9h23v17H35V15h8" fill="none" stroke="#ad7d43" stroke-width="2.5"/>',overlay);

  a10Effect('pageornament','ornament','卷饰书页框','PAGE ORNAMENT','ornamental-page-frame','双线边框配对称角花，中间留空给文字或照片',[
    r('margin','框边距',.055,.01,.2,.005),r('corner','角花大小',.20,.06,.42,.01),r('weight','线宽',.004,.001,.014,.001),color('ink','边框色','#caa36a')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),m=s*p.margin,c=s*p.corner,g=s*.018;
    ctx.save();ctx.strokeStyle=p.ink;ctx.fillStyle=p.ink;ctx.lineWidth=Math.max(.6,s*p.weight);
    ctx.strokeRect(m,m,w-2*m,h-2*m);ctx.strokeRect(m+g,m+g,w-2*(m+g),h-2*(m+g));
    for(const [x,y,sx,sy] of [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]){
      ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
      ctx.beginPath();ctx.moveTo(0,c);ctx.bezierCurveTo(0,c*.30,c*.78,c*.48,c*.45,c*.16);
      ctx.bezierCurveTo(c*.12,-c*.08,c*.03,c*.47,c*.31,c*.32);
      ctx.moveTo(c,0);ctx.bezierCurveTo(c*.30,0,c*.48,c*.78,c*.16,c*.45);ctx.stroke();
      for(const d of [.22,.43,.64]){ctx.beginPath();ctx.arc(c*d,c*d*.57,s*.006,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
    ctx.restore();
  },'<rect x="4" y="3" width="44" height="32" fill="none" stroke="#a27744" stroke-width="2"/><path d="M5 15q16-17 13-6M47 15Q31-2 34 9M5 23q16 17 13 6m29-6q-16 17-13 6" fill="none" stroke="#a27744" stroke-width="1.5"/>',overlay);

  a10Effect('tritile','ornament','相扣三角密铺','TRIANGLE TILING','interlocking-color-triangles','三色三角单元交替铺排，可调行错移与透明留缝',[
    r('repeat','短边单元数',7,2,28,1),r('offset','行错移',.5,0,1,.01),r('gap','留缝',.04,0,.2,.01),
    color('a','一号色','#d36547'),color('b','二号色','#edc96c'),color('c','三号色','#426e67')
  ],(ctx,w,h,p)=>{
    const side=a10Cell(w,h,p.repeat),height=side*Math.sqrt(3)/2,palette=[p.a,p.b,p.c];
    for(let j=0;j<Math.ceil(h/height);j++)for(let i=-2;i<Math.ceil(w/side)+1;i++){
      const x=(i+(j%2)*p.offset)*side,y=j*height;
      const triangles=[[[x,y],[x+side,y],[x+side/2,y+height]],[[x+side/2,y+height],[x+side,y],[x+side*1.5,y+height]]];
      for(let k=0;k<2;k++){
        const points=triangles[k],cx=points.reduce((sum,v)=>sum+v[0],0)/3,cy=points.reduce((sum,v)=>sum+v[1],0)/3;
        ctx.fillStyle=palette[(i+2+j+k)%3];
        a10Path(ctx,points.map(([px,py])=>[px+(cx-px)*p.gap,py+(cy-py)*p.gap]),true);ctx.fill();
      }
    }
  },'<path d="M0 0h26L13 19zm26 0h26L39 19zM13 19h26L26 38z" fill="#c65543"/><path d="M13 19 26 0l13 19zM0 38l13-19 13 19zm26 0 13-19 13 19z" fill="#4c756a"/>',overlay);

  a10Effect('opwave','ornament','渐密波纹线','OPTICAL WAVES','optical-wave-lines','非等距线条穿过正弦波场，线距和起伏共同产生动感',[
    r('count','线数',42,6,100,1),r('frequency','波数',2.5,.5,10,.1),r('amp','起伏',.068,0,.23,.002),
    r('density','密集端',1.65,.55,3,.05),r('weight','线宽',.002,.0007,.009,.0003),color('ink','线色','#c4ddd5')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h);
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.5,s*p.weight);ctx.beginPath();
    for(let row=0;row<p.count;row++){
      const t=row/(p.count-1),base=h*Math.pow(t,p.density);
      for(let i=0;i<=160;i++){
        const x=w*i/160, y=base+Math.sin(i/160*Math.PI*2*p.frequency+t*4)*s*p.amp;
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    }
    ctx.stroke();ctx.restore();
  },'<path d="M0 10q13-14 26 0t26 0M0 16q13-14 26 0t26 0M0 22q13-14 26 0t26 0M0 28q13-14 26 0t26 0M0 34q13-14 26 0t26 0" fill="none" stroke="#486661" stroke-width="1.4"/>',overlay);

  a10Effect('opdots','ornament','压缩点场','DOT COMPRESSION','optical-dot-compression','圆点向一条竖轴聚拢并压扁，形成凹凸错觉',[
    r('repeat','短边点数',17,5,52,1),r('center','压缩轴 X',.5,0,1,.01),r('pressure','压缩',.76,0,.96,.01),r('size','点径',.66,.12,.95,.01),color('ink','点色','#e6dfcd')
  ],(ctx,w,h,p)=>{
    const cell=a10Cell(w,h,p.repeat),axis=w*p.center;
    ctx.save();ctx.fillStyle=p.ink;ctx.beginPath();
    for(let y=cell/2;y<h;y+=cell)for(let x=cell/2;x<w;x+=cell){
      const delta=x-axis,distance=Math.abs(delta)/(w*.5);
      const squeeze=p.pressure*Math.exp(-distance*distance*9);
      const center=x-delta*squeeze*.5,rx=cell*p.size/2*(1-squeeze),ry=cell*p.size/2;
      ctx.moveTo(center+rx,y);ctx.ellipse(center,y,rx,ry,0,0,Math.PI*2);
    }
    ctx.fill();ctx.restore();
  },'<path d="M0 0h52v38H0z" fill="#243438"/><g fill="#e4e1d4"><circle cx="9" cy="12" r="4"/><ellipse cx="23" cy="12" rx="1.5" ry="4"/><ellipse cx="29" cy="12" rx="1.5" ry="4"/><circle cx="43" cy="12" r="4"/><circle cx="9" cy="26" r="4"/><ellipse cx="23" cy="26" rx="1.5" ry="4"/><ellipse cx="29" cy="26" rx="1.5" ry="4"/><circle cx="43" cy="26" r="4"/></g>',overlay);

  a10Effect('bacterio','ornament','细菌短曲纹','BACTERIO','bacterio-squiggles','以种子固定散点，在每格内画出不同方向的短曲线',[
    r('repeat','短边单元数',12,3,32,1),r('density','填充率',.82,.1,1,.01),r('length','短线长度',.69,.18,1,.01),
    r('seed','种子',28,1,999,1),color('ink','纹色','#db724c')
  ],(ctx,w,h,p)=>{
    const cell=a10Cell(w,h,p.repeat),random=a10Seed(p.seed),length=cell*p.length;
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.7,cell*.075);ctx.lineCap='round';
    for(let y=cell/2;y<h;y+=cell)for(let x=cell/2;x<w;x+=cell){
      if(random()>p.density)continue;
      ctx.save();ctx.translate(x+(random()-.5)*cell*.5,y+(random()-.5)*cell*.5);ctx.rotate(random()*Math.PI*2);
      ctx.beginPath();ctx.moveTo(-length/2,0);ctx.bezierCurveTo(-length*.15,-length*.48,length*.14,length*.48,length/2,0);
      ctx.stroke();ctx.restore();
    }
    ctx.restore();
  },'<path d="M3 10q7-9 14 0m12-5q-8 7 0 14m10-7q7-8 11-1M5 25q4 11 10 3m9-4q4-8 10 0m4 8q6-7 12-1" fill="none" stroke="#bd5941" stroke-width="2.5" stroke-linecap="round"/>',overlay);

  a10Effect('checkdensity','ornament','疏密棋盘','CHECKER DENSITY','checkerboard-density-gradient','连续改变相邻棋盘块的宽度，使深浅随位置过渡',[
    r('repeat','横向格数',24,4,80,1),r('contrast','密度差',.84,0,.98,.01),r('weight','整体墨量',.78,.1,1,.01),color('ink','纹色','#ddd4bf')
  ],(ctx,w,h,p)=>{
    const rows=clamp(Math.round(h/w*p.repeat),2,220),cell=w/p.repeat,height=h/rows;
    ctx.save();ctx.fillStyle=p.ink;ctx.globalAlpha=p.weight;
    for(let y=0;y<rows;y++)for(let x=0;x<p.repeat;x++){
      const fill=clamp(.5+(x/(p.repeat-1)-.5)*p.contrast,.01,.99);
      const left=x*cell+(y%2?cell*(1-fill):0);
      ctx.fillRect(left,y*height,cell*fill,height*.55);
    }
    ctx.restore();
  },'<path d="M2 3h2v6H2zm9 0h4v6h-4zm9 0h6v6h-6zm10 0h8v6h-8zm11 0h10v6H41zM7 13h3v6H7zm9 0h5v6h-5zm10 0h7v6h-7zm10 0h9v6h-9zM2 23h2v6H2zm9 0h4v6h-4zm9 0h6v6h-6zm10 0h8v6h-8zm11 0h10v6H41z" fill="#57645c"/>',overlay);

  a10Effect('patternzones','ornament','异质纹样分区','PATTERN ZONES','pattern-blocking','用斜边将点阵与排线接成两块，适合盖在照片或色面上',[
    r('split','斜边位置',.53,.1,.9,.01),r('tilt','斜边倾斜',.33,-.7,.7,.01),r('repeat','短边单元数',17,5,48,1),
    color('dots','点色','#e6a155'),color('lines','线色','#84c7bb')
  ],(ctx,w,h,p)=>{
    const left=w*(p.split-p.tilt/2),right=w*(p.split+p.tilt/2),cell=a10Cell(w,h,p.repeat);
    ctx.save();a10Path(ctx,[[0,0],[left,0],[right,h],[0,h]],true);ctx.clip();
    ctx.fillStyle=p.dots;ctx.beginPath();
    for(let y=cell/2;y<h;y+=cell)for(let x=cell/2;x<w;x+=cell){
      ctx.moveTo(x+cell*.18,y);ctx.arc(x,y,cell*.18,0,Math.PI*2);
    }
    ctx.fill();ctx.restore();
    ctx.save();a10Path(ctx,[[left,0],[w,0],[w,h],[right,h]],true);ctx.clip();
    ctx.strokeStyle=p.lines;ctx.lineWidth=Math.max(.6,cell*.16);ctx.beginPath();
    for(let x=-h;x<w;x+=cell){ctx.moveTo(x,0);ctx.lineTo(x+h,h);}
    ctx.stroke();ctx.restore();
  },'<path d="M0 0h52v38H0z" fill="#344f53"/><g fill="#e7a762"><circle cx="7" cy="8" r="2"/><circle cx="17" cy="8" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/><circle cx="7" cy="30" r="2"/><circle cx="17" cy="30" r="2"/><circle cx="27" cy="30" r="2"/></g><path d="M22 0l25 38M30 0l22 34M38 0l14 22M46 0l6 9" stroke="#89c4bd" stroke-width="2"/>',overlay);
}
