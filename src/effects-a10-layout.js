/* A10 layout: reusable graphic structures rather than fixed templates for named works. */
{
  const r=a9Range,color=a10Color,text=a10Text,overlay={noSrc:true};
  const gridThumb='<rect x="6" y="5" width="40" height="28" fill="none" stroke="#467771"/><path d="M16 5v28M26 5v28M36 5v28M6 14h40M6 23h40" stroke="#6e9892"/>';
  a10Effect('editgrid','layout','编辑栏格','EDITORIAL GRID','modular-editorial-grid','把版心、栏距和横向基线作为可导出的独立标记层',[
    r('cols','栏数',6,2,16,1),r('rows','横向分区',8,2,24,1),r('margin','版心边距',.075,.01,.22,.005),
    r('gutter','栏沟占比',.18,0,.6,.01),r('fill','栏底透明度',.08,0,.4,.01),color('ink','标记色','#78d7be')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),m=s*p.margin,gridW=w-m*2,gridH=h-m*2,step=gridW/p.cols;
    ctx.save();ctx.lineWidth=Math.max(.5,s*.0018);ctx.strokeStyle=p.ink;
    ctx.strokeRect(m,m,gridW,gridH);ctx.beginPath();
    for(let i=0;i<p.cols;i++){
      const x=m+i*step,gap=step*p.gutter/2;
      ctx.fillStyle=a10Rgba(p.ink,p.fill);ctx.fillRect(x+gap,m,step-gap*2,gridH);
      ctx.moveTo(x+gap,m);ctx.lineTo(x+gap,m+gridH);
      ctx.moveTo(x+step-gap,m);ctx.lineTo(x+step-gap,m+gridH);
    }
    ctx.stroke();ctx.setLineDash([s*.006,s*.005]);ctx.beginPath();
    for(let i=1;i<p.rows;i++){const y=m+i*gridH/p.rows;ctx.moveTo(m,y);ctx.lineTo(w-m,y);}
    ctx.stroke();ctx.restore();
  },gridThumb,overlay);

  a10Effect('diagonalfield','layout','斜向力场','DIAGONAL FORCE','diagonal-force-field','宽斜带、错位细线和箭头共用一根方向轴',[
    r('angle','方向',-32,-180,180,1),r('offset','轴偏移',.17,-.5,.5,.01),r('width','斜带宽度',.27,.04,.65,.01),
    r('opacity','色带透明度',.40,.04,.95,.01),color('field','色带','#c05842'),color('ink','方向标记','#f3d49b')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),length=Math.hypot(w,h),half=s*p.width/2;
    ctx.save();ctx.translate(w/2,h/2);ctx.rotate(a10Angle(p.angle));ctx.translate(0,s*p.offset);
    ctx.fillStyle=a10Rgba(p.field,p.opacity);
    a10Path(ctx,[[-length,-half],[length,-half*.35],[length,half],[-length,half*.46]],true);ctx.fill();
    ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,s*.006);ctx.beginPath();
    ctx.moveTo(-length,half*.62);ctx.lineTo(length,half*.62);
    ctx.moveTo(-s*.21,-half*.6);ctx.lineTo(s*.29,-half*.6);ctx.lineTo(s*.24,-half*.6-s*.035);
    ctx.moveTo(s*.29,-half*.6);ctx.lineTo(s*.24,-half*.6+s*.035);ctx.stroke();ctx.restore();
  },'<path d="M0 25L52 4v13L0 37z" fill="#bb6c56"/><path d="M5 28L43 13l-6-1m6 1-4 6" fill="none" stroke="#553f40" stroke-width="2"/>',overlay);

  a10Effect('hudframe','layout','周边读数框','PERIMETER HUD','racing-hud-perimeter','用角标、刻度和微标签组织画面边缘，中央留空',[
    text('label','主标签','FRAME / 01'),text('sub','副标签','F.I. OPTICAL INDEX'),r('margin','边距',.07,.018,.22,.002),
    r('ticks','刻度数',18,4,44,1),r('weight','线宽',.003,.001,.014,.001),color('ink','读数色','#7de4b1')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),m=s*p.margin,c=s*.11;
    ctx.save();ctx.strokeStyle=p.ink;ctx.fillStyle=p.ink;ctx.lineWidth=Math.max(.6,s*p.weight);
    ctx.beginPath();
    for(const [x,y,dx,dy]of [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]){
      ctx.moveTo(x+dx*c,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy*c);
    }
    for(let i=0;i<=p.ticks;i++){
      const x=m+c+(w-2*(m+c))*i/p.ticks,y=m+c+(h-2*(m+c))*i/p.ticks;
      const tick=s*(i%4===0?.031:.012);
      ctx.moveTo(x,m);ctx.lineTo(x,m+tick);
      ctx.moveTo(w-m,y);ctx.lineTo(w-m-tick,y);
    }
    ctx.stroke();ctx.font='600 '+s*.031+'px monospace';ctx.textBaseline='top';
    ctx.fillText(Array.from(p.label).slice(0,30).join(''),m+s*.023,m+s*.046,w-2*m);
    ctx.textBaseline='bottom';ctx.fillText(Array.from(p.sub).slice(0,36).join(''),m+s*.023,h-m-s*.018,w-2*m);
    ctx.restore();
  },'<path d="M14 4H5v9m33-9h9v9M5 25v9h9m24 0h9v-9M19 4v4m7-4v6m7-6v4m14 8h-4m4 5h-6" fill="none" stroke="#4d8772" stroke-width="2"/>',overlay);

  a10Effect('segmeter','layout','分段指示条','SEGMENT METER','segmented-bar-indicator','可标注百分比的离散状态条，适合和周边读数框组合',[
    text('label','标签','SIGNAL'),r('level','数值',.66,0,1,.01),r('segments','段数',14,3,32,1),r('width','条长',.68,.2,.94,.01),
    color('on','亮段','#78de9e'),color('off','暗段','#435359'),color('ink','字色','#e5e9d3')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),width=w*p.width,left=(w-width)/2,step=width/p.segments,height=s*.062;
    ctx.save();ctx.font='600 '+s*.037+'px monospace';ctx.textBaseline='bottom';ctx.fillStyle=p.ink;
    ctx.fillText(Array.from(p.label).slice(0,24).join(''),left,h/2-s*.025,width*.75);
    ctx.textAlign='right';ctx.fillText(Math.round(p.level*100)+'%',left+width,h/2-s*.025,width*.25);
    for(let i=0;i<p.segments;i++){
      const x=left+i*step;
      ctx.fillStyle=p.off;ctx.fillRect(x,h/2,step*.83,height);
      const level=clamp(p.level*p.segments-i,0,1);
      if(level>0){ctx.fillStyle=p.on;ctx.fillRect(x,h/2,step*.83*level,height);}
    }
    ctx.restore();
  },'<path d="M5 15h42v11H5z" fill="#34474b"/><path d="M7 17h4v7H7zm6 0h4v7h-4zm6 0h4v7h-4zm6 0h4v7h-4zm6 0h4v7h-4z" fill="#70c495"/>',overlay);

  a10Effect('routegrid','layout','拓扑线路图','SCHEMATIC ROUTES','topological-transit-map','生成有编号的抽象线路与换乘节点，可作版面底纹',[
    r('routes','线路数',3,2,5,1),r('stops','每线节点',6,3,10,1),r('seed','种子',26,1,999,1),
    color('a','线路一','#d48556'),color('b','线路二','#5ab8a4'),color('c','线路三','#8988cf'),color('node','节点色','#f0e6ce')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),step=w*.77/(p.stops-1),height=h*.71,random=a10Seed(p.seed);
    const palette=[p.a,p.b,p.c];
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.font=s*.022+'px monospace';ctx.textBaseline='bottom';
    for(let route=0;route<p.routes;route++){
      const points=Array.from({length:p.stops},(_,i)=>{
        const at=i===Math.floor(p.stops/2)?4:clamp(1+Math.round(route*7/(p.routes-1))+(random()<.5?-1:1),0,8);
        return [w*.115+i*step,h*.145+at*height/8];
      });
      ctx.strokeStyle=palette[route%3];ctx.lineWidth=s*.012;ctx.beginPath();ctx.moveTo(...points[0]);
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i],[px,py]=points[i-1],mid=(px+x)/2;
        ctx.lineTo(mid,py);ctx.lineTo(mid,y);ctx.lineTo(x,y);
      }
      ctx.stroke();ctx.fillStyle=p.node;
      points.forEach(([x,y],i)=>{
        ctx.beginPath();ctx.arc(x,y,s*(i===Math.floor(p.stops/2)?.018:.011),0,Math.PI*2);ctx.fill();
        if(i===0||i===points.length-1)ctx.fillText((route+1)+'-'+(i+1),x+s*.015,y-s*.015);
      });
    }
    ctx.restore();
  },'<path d="M3 27h13V13h22v-7h12M3 13h15v10h18v8h14M4 33h22V19h23" fill="none" stroke="#5b9a8b" stroke-width="2.2"/><circle cx="18" cy="13" r="3" fill="#e2a053"/><circle cx="36" cy="23" r="3" fill="#e2a053"/>',overlay);

  a10Effect('foldprint','layout','风琴折面','ACCORDION FOLDS','accordion-fold','压缩交替图面并加冷暖明暗，近似展开的风琴折',[
    r('folds','折面数',7,2,24,1),r('depth','折面压缩',.44,0,.85,.01),r('shade','折痕深浅',.65,0,1,.01),
    a10Select('axis','折叠方向','x',[['x','竖折痕'],['y','横折痕']])
  ],(ctx,w,h,p)=>{
    const source=a10Copy(ctx,w,h),vertical=p.axis==='x',length=vertical?w:h,cross=vertical?h:w;
    const count=Math.round(p.folds),weights=Array.from({length:count},(_,i)=>i%2?1-p.depth:1);
    const total=weights.reduce((sum,v)=>sum+v,0);
    let pos=0;
    ctx.clearRect(0,0,w,h);ctx.save();
    for(let i=0;i<count;i++){
      const from=length*i/count,span=length/count,band=length*weights[i]/total;
      const dest=vertical?[pos,0,band,cross]:[0,pos,cross,band];
      ctx.globalCompositeOperation='source-over';
      if(vertical)ctx.drawImage(source,from,0,span,cross,...dest);
      else ctx.drawImage(source,0,from,cross,span,...dest);
      ctx.globalCompositeOperation='source-atop';
      const grad=vertical?ctx.createLinearGradient(pos,0,pos+band,0):ctx.createLinearGradient(0,pos,0,pos+band);
      const strong=i%2?p.shade*.65:p.shade*.35;
      const ink=i%2?'#131a24':'#ffefcd';
      grad.addColorStop(0,a10Rgba(ink,i%2?strong:0));grad.addColorStop(1,a10Rgba(ink,i%2?0:strong));
      ctx.fillStyle=grad;ctx.fillRect(...dest);pos+=band;
    }
    ctx.restore();
  },'<path d="M2 11l13-6 8 6 13-6 8 6 6-3v22l-6 3-8-6-13 6-8-6-13 6z" fill="#e3a664"/><path d="M15 5l8 6v22l-8-6zm21 0l8 6v22l-8-6z" fill="#674f58"/>',{layerOnly:true});

  a10Effect('windowcards','layout','窗口堆叠','INTERFACE WINDOWS','native-ui-ornament','用窗口框、关闭点、滑杆和读数组成一叠静态图形',[
    text('title','窗口标题','FORM / INDEX'),r('count','窗口数',3,1,6,1),r('shift','叠放错移',.18,0,.4,.01),
    r('alpha','面板透明度',.83,.1,1,.01),color('panel','面板色','#223841'),color('titleInk','标题条','#4c7c84'),color('ink','线字色','#e9dcc3')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),width=s*.54,height=s*.32,dy=s*p.shift*.45,dx=s*p.shift*.67;
    ctx.save();ctx.font='600 '+s*.026+'px monospace';ctx.textBaseline='middle';ctx.lineWidth=Math.max(.7,s*.0025);
    for(let i=0;i<p.count;i++){
      const x=(w-width)/2+(i-(p.count-1)/2)*dx,y=(h-height)/2+(i-(p.count-1)/2)*dy;
      ctx.fillStyle=a10Rgba(p.panel,p.alpha);ctx.fillRect(x,y,width,height);
      ctx.fillStyle=p.titleInk;ctx.fillRect(x,y,width,height*.21);ctx.strokeStyle=p.ink;ctx.strokeRect(x,y,width,height);
      ctx.fillStyle=p.ink;ctx.fillText(Array.from(p.title).slice(0,20).join(''),x+width*.045,y+height*.115,width*.67);
      for(let dot=0;dot<3;dot++){
        ctx.beginPath();ctx.arc(x+width*(.79+dot*.065),y+height*.105,s*.007,0,Math.PI*2);ctx.fill();
      }
      for(let row=0;row<2;row++){
        const yy=y+height*(.47+row*.22);
        ctx.fillRect(x+width*.09,yy,width*.78,Math.max(1,s*.003));
        ctx.fillRect(x+width*(.26+row*.22),yy-s*.012,s*.021,s*.027);
      }
    }
    ctx.restore();
  },'<rect x="5" y="4" width="34" height="22" fill="#5f8e91" stroke="#e1ddc9"/><rect x="12" y="10" width="34" height="22" fill="#2e4953" stroke="#e1ddc9"/><path d="M12 16h34m-28 8h22" stroke="#e1ddc9" stroke-width="2"/>',overlay);

  a10Effect('printmarks','layout','裁切定位标','PRINT MARKS','bleed','在画布内画裁切角与套准十字，可设安全边距',[
    r('margin','裁切边距',.11,.04,.27,.005),r('length','角线长度',.058,.01,.13,.001),
    r('weight','线宽',.0025,.001,.015,.0005),color('ink','标记色','#d95e5b')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),m=s*p.margin,l=Math.min(m*.8,s*p.length),gap=l*.26;
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.6,s*p.weight);ctx.beginPath();
    for(const [x,y,dx,dy]of [[m,m,-1,-1],[w-m,m,1,-1],[m,h-m,-1,1],[w-m,h-m,1,1]]){
      ctx.moveTo(x+gap*dx,y);ctx.lineTo(x+l*dx,y);
      ctx.moveTo(x,y+gap*dy);ctx.lineTo(x,y+l*dy);
    }
    const center=w/2,cy=m/2,rad=l*.28;
    ctx.moveTo(center+rad,cy);ctx.arc(center,cy,rad,0,Math.PI*2);
    ctx.moveTo(center-l*.46,cy);ctx.lineTo(center+l*.46,cy);
    ctx.moveTo(center,cy-l*.46);ctx.lineTo(center,cy+l*.46);
    ctx.stroke();ctx.restore();
  },'<path d="M0 9h8m2-9v7m32-7v7m2 2h8M0 29h8m2 9v-7m32 7v-7m2-2h8" stroke="#c36559" stroke-width="2"/><circle cx="26" cy="6" r="4" fill="none" stroke="#c36559"/>',overlay);
}
