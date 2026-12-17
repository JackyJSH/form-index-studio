/* Editable overlays generated from geometry, text and seeded variation. */
{
  const fx=a10Effect, color=a10Color, text=a10Text, select=a10Select;
  const r=(k,lb,d,min,max,st)=>({k,lb,d,min,max,st,t:'range'});
  const ink=color('ink','主色','#244853'), accent=color('accent','强调色','#c55541');
  const panel=color('paper','底色','#e9e3d2'), opts={noSrc:true};
  const lineThumb='<path d="M5 7h42M5 13h24m-24 9h35M5 27h29m-29 5h11" stroke="#244853" stroke-width="2"/>';
  const uiThumb='<path d="M5 6h33v21H5Z" fill="#c55541"/><path d="M15 12h32v21H15Z" fill="#244853" stroke="#e9e3d2"/><path d="M17 16h27m-25 5h18m-18 5h22" stroke="#e9e3d2"/>';
  const geomThumb='<circle cx="26" cy="19" r="13" fill="none" stroke="#244853" stroke-width="2"/><circle cx="25" cy="19" r="7" fill="#c55541"/>';
  const font=(ctx,size,bold=false,face='monospace')=>{ctx.font=(bold?'700 ':'400 ')+Math.max(1,size)+'px '+face;ctx.textBaseline='middle';};
  const drawLine=(ctx,x1,y1,x2,y2)=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);};
  const short=(w,h)=>Math.min(w,h);
  const label=(value,fallback)=>String(value||fallback).slice(0,100);

  fx('microlabel','layout','技术微标注','TECH LABEL STRIP','techno-micro-labels','短标签、序号、刻度及引线组合成可独立摆放的编号条',[
    text('label','标注前缀','REF /'),r('count','数量',6,1,16,1),
    r('size','字级',.026,.008,.12,.001),r('start','初始序号',12,0,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const s=short(w,h), step=w*.9/p.count, y=h*.49;
    font(ctx,s*p.size,true);
    ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.5,s*.001);
    ctx.beginPath();drawLine(ctx,w*.05,y,w*.95,y);
    for(let i=0;i<p.count;i++){
      const x=w*.05+step*i;drawLine(ctx,x,y,x,y+h*.084);
      ctx.fillStyle=i===0?p.accent:p.ink;
      ctx.fillText(label(p.label,'REF')+' '+String(p.start+i).padStart(3,'0'),x+s*.008,y+h*.14,step-s*.01);
      for(let j=1;j<5;j++)drawLine(ctx,x+step*j*.2,y,x+step*j*.2,y+h*.031);
    }
    ctx.stroke();
  },lineThumb,opts);

  fx('legend','layout','数据图例','DATA LEGEND','data-legend','将自定义标签排列为带色标、序号与底板的图例',[
    text('labels','条目（用 | 分隔）','Signal | Noise | Drift | Gain'),
    r('x','位置 X',.12,0,.82,.005),r('y','位置 Y',.18,0,.84,.005),
    r('size','字级',.044,.012,.12,.002),ink,accent,panel
  ],(ctx,w,h,p)=>{
    const names=label(p.labels,'Signal | Noise').split('|').map(v=>v.trim()).filter(Boolean).slice(0,7);
    const sz=short(w,h)*p.size,x=w*p.x,y=h*p.y,pitch=sz*1.7,width=Math.min(w-x,w*.42);
    ctx.fillStyle=p.paper;ctx.fillRect(x,y,width,pitch*(names.length+1));
    font(ctx,sz,true);ctx.fillStyle=p.ink;ctx.fillText('LEGEND',x+sz*.55,y+pitch*.5,width-sz);
    names.forEach((name,i)=>{
      const top=y+(i+1)*pitch;
      ctx.fillStyle=i%2?p.ink:p.accent;ctx.globalAlpha=.48+.48*i/Math.max(1,names.length-1);
      ctx.fillRect(x+sz*.5,top+sz*.52,sz*.58,sz*.58);
      ctx.globalAlpha=1;ctx.fillStyle=p.ink;
      ctx.fillText(String(i+1).padStart(2,'0')+' '+name,x+sz*1.46,top+pitch*.5,Math.max(1,width-sz*1.75));
    });
  },lineThumb,opts);

  fx('dial','layout','径向仪表盘','RADIAL DIAL','radial-composition','轮廓、主副刻线、指针和刻度数字共用一个中心',[
    r('cx','中心 X',.5,0,1,.01),r('cy','中心 Y',.5,0,1,.01),
    r('radius','半径',.33,.06,.49,.005),r('ticks','刻线数',48,12,108,4),
    r('needle','指针角度',42,-180,180,1),ink,accent
  ],(ctx,w,h,p)=>{
    const s=short(w,h), R=s*p.radius;
    ctx.translate(w*p.cx,h*p.cy);
    ctx.lineWidth=Math.max(.6,s*.0014);ctx.strokeStyle=ctx.fillStyle=p.ink;
    for(const v of [.71,.91,1]){
      ctx.beginPath();ctx.arc(0,0,R*v,0,Math.PI*2);ctx.stroke();
    }
    font(ctx,R*.095);
    ctx.textAlign='center';ctx.beginPath();
    for(let i=0;i<p.ticks;i++){
      const a=i*2*Math.PI/p.ticks, x=Math.cos(a), y=Math.sin(a);
      const main=i%4===0;
      drawLine(ctx,x*R*(main?.78:.84),y*R*(main?.78:.84),x*R*.91,y*R*.91);
      if(main)ctx.fillText(String(i),x*R*.64,y*R*.64);
    }
    ctx.stroke();ctx.rotate(p.needle*Math.PI/180);ctx.strokeStyle=p.accent;ctx.lineWidth=R*.014;
    ctx.beginPath();drawLine(ctx,-R*.15,0,R*.73,0);ctx.stroke();
  },geomThumb,opts);

  fx('codesheet','typefx','等宽代码页','CODE TEXTURE','code-as-visible-image','用可设种子的字符与标点生成疏密不一的代码排版',[
    text('program','词元（用 | 分隔）','SIGNAL|const|buffer|trace|phase|NULL'),
    r('rows','行数',14,3,42,1),r('spacing','行距',.88,.45,1.5,.02),
    r('seed','种子',47,1,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const random=a10Seed(p.seed), tokens=label(p.program,'trace').split('|').filter(Boolean);
    const s=Math.min(w*.048,h*.74/p.rows), step=s*p.spacing*1.42;
    font(ctx,s);
    for(let y=0;y<p.rows;y++){
      let x=w*.09, yy=h*.10+y*step;
      const n=2+Math.floor(random()*5);
      for(let i=0;i<n&&x<w*.87;i++){
        const token=i===0?String(y+1).padStart(2,'0'):(tokens[Math.floor(random()*tokens.length)]||'_');
        const str=token+(i===n-1?';':'');
        ctx.fillStyle=i%3===1?p.accent:p.ink;ctx.globalAlpha=i===0?.52:.94;
        ctx.fillText(str,x,yy,w*.93-x);
        x+=ctx.measureText(str).width+s*(.45+random()*.75);
      }
    }
  },lineThumb,opts);

  fx('windowpile','layout','窗口堆叠','WINDOW STACK','digital-jodi-window-overload','排列半透明窗口、标题栏和点阵，模拟层叠界面',[
    text('title','窗口标题','Signal archive'),r('count','窗口数',5,2,12,1),
    r('offset','错位量',.045,.012,.105,.001),r('opacity','面板覆盖',.72,.15,.98,.01),ink,accent,panel
  ],(ctx,w,h,p)=>{
    const W=w*.53,H=h*.43,bar=Math.min(W,H)*.17;
    const dx=Math.min(w*p.offset,(w-W)*.8/(p.count-1)),dy=Math.min(h*p.offset*.78,(h-H)*.8/(p.count-1));
    ctx.lineWidth=Math.max(.6,short(w,h)*.0018);font(ctx,bar*.49,true);
    for(let i=0;i<p.count;i++){
      const x=(w-W-dx*(p.count-1))/2+i*dx, y=(h-H-dy*(p.count-1))/2+i*dy;
      ctx.globalAlpha=p.opacity;ctx.fillStyle=p.paper;ctx.fillRect(x,y,W,H);
      ctx.globalAlpha=1;ctx.strokeStyle=p.ink;ctx.strokeRect(x,y,W,H);
      ctx.fillStyle=i===p.count-1?p.accent:p.ink;ctx.fillRect(x,y,W,bar);
      ctx.fillStyle=p.paper;ctx.fillText(label(p.title,'Signal')+' '+(i+1),x+bar*.28,y+bar*.53,W-bar);
      ctx.strokeStyle=p.paper;ctx.strokeRect(x+W-bar*.75,y+bar*.26,bar*.5,bar*.49);
      ctx.strokeStyle=p.ink;ctx.globalAlpha=.32;ctx.beginPath();
      for(let j=1;j<6;j++)drawLine(ctx,x+bar*.4,y+bar*(1.25+j*.42),x+W*(.48+(j%3)*.16),y+bar*(1.25+j*.42));
      ctx.stroke();
    }
  },uiThumb,opts);

  fx('controlplate','layout','控件图版','CONTROL PLATE','native-control-composition','生成可当构图元素的复选框、指示灯和滑杆示意',[
    r('rows','行数',5,2,12,1),r('seed','种子',7,1,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const random=a10Seed(p.seed), step=h*.78/p.rows, sz=Math.min(w*.042,step*.42);
    font(ctx,sz,true);ctx.lineWidth=Math.max(.6,sz*.075);
    for(let i=0;i<p.rows;i++){
      const y=h*.11+step*(i+.5),x=w*.105,V=random(), x1=w*.47,x2=w*.88;
      ctx.fillStyle=p.ink;ctx.fillText('CH '+String(i+1).padStart(2,'0'),x+sz*1.4,y,w*.29);
      ctx.strokeStyle=p.ink;ctx.strokeRect(x,y-sz*.45,sz*.9,sz*.9);
      if(V>.5){ctx.fillStyle=p.accent;ctx.fillRect(x+sz*.22,y-sz*.23,sz*.45,sz*.45);}
      ctx.beginPath();drawLine(ctx,x1,y,x2,y);ctx.stroke();
      ctx.fillStyle=p.accent;ctx.fillRect(x1+(x2-x1)*V-sz*.21,y-sz*.53,sz*.42,sz*1.06);
    }
  },uiThumb,opts);

  fx('gridfracture','layout','断列网格','FRACTURED GRID','broken-type-grid','用小色块和短横线错断列对齐，生成可叠加的编辑骨架',[
    r('cols','列数',6,2,12,1),r('rows','行数',8,3,16,1),r('drift','错位',.34,0,.8,.01),
    r('seed','种子',11,1,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const random=a10Seed(p.seed), W=w*.85/p.cols,H=h*.82/p.rows;
    for(let j=0;j<p.rows;j++)for(let i=0;i<p.cols;i++){
      if(random()<.22)continue;
      const x=w*.07+W*(i+(random()-.5)*p.drift),y=h*.09+H*(j+.13+random()*.39);
      const point=random()>.86;
      ctx.fillStyle=point?p.accent:p.ink;ctx.globalAlpha=.25+.65*random();
      ctx.fillRect(x,y,W*(.22+.69*random()),H*(point?.23:.035+.07*random()));
    }
  },lineThumb,opts);

  fx('volumetype','typefx','音量字级','VOLUME TYPE','expressive-type-scale','用渐变字号、深浅和字重排列自定义短词',[
    text('words','短词（用 | 分隔）','listen | repeat | SIGNAL'),
    r('min','最小字级',.045,.02,.19,.005),r('max','最大字级',.23,.07,.36,.005),
    r('weight','字重变化',1,0,1,.01),ink,accent
  ],(ctx,w,h,p)=>{
    const words=label(p.words,'SIGNAL').split('|').filter(Boolean).slice(0,6);
    const s=short(w,h);
    words.forEach((word,i)=>{
      const t=(i+1)/words.length, size=s*(p.min+(p.max-p.min)*t),y=h*(.13+.74*(i+.5)/words.length);
      font(ctx,size,p.weight*t>.47,'Arial,sans-serif');ctx.fillStyle=t>.86?p.accent:p.ink;
      ctx.fillText(word.trim(),w*(.11+(1-t)*.16),y,w*.80);
    });
  },lineThumb,opts);

  fx('digitfracture','typefx','错码切片字','GLITCH TYPE','imperfect-digital-type','把同一行字切成不同偏移的横条，保留原字形结构',[
    text('text','字样','SIGNAL'),r('size','字级',.34,.08,.65,.01),
    r('slices','切片数',9,3,28,1),r('shift','错位量',.062,0,.20,.002),
    r('seed','种子',23,1,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const src=makeSurface(w,h), g=src.getContext('2d'), s=short(w,h)*p.size;
    const random=a10Seed(p.seed), band=s*1.17/p.slices,start=h*.5-s*.565;
    font(g,s,true,'Arial,sans-serif');g.textAlign='center';g.fillStyle=p.ink;
    g.fillText(label(p.text,'SIGNAL'),w*.5,h*.5,w*.78);
    for(let i=0;i<p.slices;i++){
      const y=Math.round(start+band*i),H=Math.round(start+band*(i+1))-y;
      if(H<=0)continue;
      const dx=(random()-.5)*w*p.shift;
      ctx.drawImage(src,0,y,w,H,dx,y,w,H);
      if(i%5===1){
        ctx.fillStyle=p.accent;ctx.globalAlpha=.48;
        ctx.fillRect(w*.16+dx,y,w*.23,Math.max(1,H*.13));ctx.globalAlpha=1;
      }
    }
  },lineThumb,opts);

  fx('jointpaper','ornament','纸片接缝','PAPER JOINT','torn-paper-joins',
    '生成两块带锯齿接缝的纸片与窄阴影，可铺在图层之间',[
    r('seam','接缝位置',.52,.15,.85,.005),r('rough','边缘起伏',.028,.004,.12,.002),
    r('gap','接缝宽度',.013,0,.08,.001),r('seed','种子',61,1,999,1),panel,
    color('paper2','另一侧','#c3a782'),ink
  ],(ctx,w,h,p)=>{
    const random=a10Seed(p.seed), n=57, s=short(w,h),gap=s*p.gap;
    const points=Array.from({length:n},(_,i)=>[w*p.seam+(random()-.5)*s*p.rough,h*i/(n-1)]);
    for(const side of [-1,1]){
      const edge=side<0?0:w;
      ctx.fillStyle=side<0?p.paper:p.paper2;
      a10Path(ctx,[[edge,0],...points.map(([x,y])=>[x+side*gap/2,y]),[edge,h]],true);ctx.fill();
    }
    ctx.strokeStyle=p.ink;ctx.globalAlpha=.28;ctx.lineWidth=Math.max(1,s*.003);
    a10Path(ctx,points.map(([x,y])=>[x-gap*.5,y]));ctx.stroke();
  },'<path d="M0 0h25l-2 7 5 6-6 7 6 7-2 11H0Z" fill="#d5b681"/><path d="M30 0h22v38H31l2-11-6-7 6-7-5-6Z" fill="#b76d5b"/>',opts);

  fx('strokefamily','ornament','同网格符号族','GRID SYMBOL FAMILY','constrained-combination',
    '把有限的几种节点连线重组成一组共享骨架的几何符号',[
    r('cols','列数',4,2,8,1),r('rows','行数',3,1,7,1),r('weight','笔画',.067,.02,.16,.003),
    r('seed','种子',9,1,999,1),ink,accent
  ],(ctx,w,h,p)=>{
    const W=w*.86/p.cols,H=h*.86/p.rows,R=Math.min(W,H)*.32,random=a10Seed(p.seed);
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=Math.max(1,R*p.weight);
    const points=[[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]];
    for(let j=0;j<p.rows;j++)for(let i=0;i<p.cols;i++){
      const x=w*.07+(i+.5)*W,y=h*.07+(j+.5)*H;
      ctx.strokeStyle=(i+j)%4===0?p.accent:p.ink;
      const chain=[0,4,8];
      chain.splice(1,0,random()<.5?1:3);
      chain.splice(3,0,random()<.5?5:7);
      const list=random()<.5?chain:chain.map(k=>8-k);
      a10Path(ctx,list.map(k=>[x+points[k][0]*R,y+points[k][1]*R]));ctx.stroke();
      if(random()<.66){ctx.beginPath();ctx.arc(x+R,y-R,R*.17,0,Math.PI*2);ctx.stroke();}
    }
  },geomThumb,opts);

  fx('brackets','layout','共同区域框','GROUP BRACKETS','common-region',
    '以开角框、边线和短标签围出共享区域',[
    text('label','边框标签','AREA 01'),r('x','位置 X',.12,0,.8,.005),r('y','位置 Y',.18,0,.8,.005),
    r('w','宽度',.74,.1,.97,.005),r('h','高度',.62,.1,.97,.005),
    r('length','角标长度',.17,.03,.5,.005),ink,accent
  ],(ctx,w,h,p)=>{
    const x=w*p.x,y=h*p.y,W=Math.min(w-x,w*p.w),H=Math.min(h-y,h*p.h),s=short(w,h);
    const len=Math.min(W,H)*p.length;
    ctx.lineWidth=Math.max(.7,s*.002);ctx.strokeStyle=p.ink;ctx.beginPath();
    for(const u of [0,1])for(const v of [0,1]){
      const X=x+u*W,Y=y+v*H;
      ctx.moveTo(X+(u?-len:len),Y);ctx.lineTo(X,Y);ctx.lineTo(X,Y+(v?-len:len));
    }
    ctx.stroke();
    const fs=Math.max(1,s*.026);
    font(ctx,fs,true);
    const txt=label(p.label,'AREA');
    const asc=ctx.measureText(txt).actualBoundingBoxAscent||fs*.75;
    const padTop=Math.ceil(asc)+Math.max(2,Math.round(s*.006));
    let ty=y-s*.024;
    if(ty<padTop){
      const insideY=y+Math.ceil(asc)+Math.max(3,Math.round(s*.01));
      ty=insideY<=y+H-padTop?Math.max(padTop,insideY):padTop;
    }
    ctx.fillStyle=p.accent;ctx.fillText(txt,x+len*.16,ty,W);
  },geomThumb,opts);
}
