/* A19 practical overlays, reusable marks and visual studies. */
{
  const r=a17Range,color=a10Color,option=a10Select,text=a10Text;
  const ink='#213746',paper='#f1e3c9',accent='#b94f42',tau=2*Math.PI;
  const swatch='<path fill="#213746" d="M5 7h42v24H5z"/><path fill="#b94f42" d="M5 20h42v11H5z"/>';

  a10Effect('colorveil','color','双色渐变覆色','Two-stop Gradient','gradient',
    '在线性或径向渐变的两端设置颜色与透明度，使用图案控件调方向和位置。',
    [r('spread','渐变跨度',.84,.12,1.6,.01),r('alphaA','起点不透明度',.03,0,1,.01),
     r('alphaB','终点不透明度',.85,0,1,.01),option('mode','渐变类型','line',[['line','线性'],['radial','径向']]),
     color('a','起点色','#e9c778'),color('b','终点色','#264b76')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*p.spread*a17Zoom(fx),a=a10Angle(fx.angle||0);
      const x=w*(.5+fx.ox),y=h*(.5+fx.oy),u=Math.cos(a)*d/2,v=Math.sin(a)*d/2;
      const g=p.mode==='radial'?ctx.createRadialGradient(x,y,0,x,y,d):ctx.createLinearGradient(x-u,y-v,x+u,y+v);
      g.addColorStop(0,a10Rgba(p.a,p.alphaA));g.addColorStop(1,a10Rgba(p.b,p.alphaB));
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    },swatch,{noSrc:true,nativeRotation:true});

  a10Effect('rgbplates','color','RGB 通道检视','RGB Channel View','rgb',
    '独立查看红、绿、蓝三个通道，也可分别改变通道增益后重新加色合成。',
    [r('red','红通道增益',1.14,0,2,.01),r('green','绿通道增益',.85,0,2,.01),r('blue','蓝通道增益',1.18,0,2,.01),
     option('view','检视通道','all',[['all','合成'],['0','红'],['1','绿'],['2','蓝']])],
    (ctx,w,h,p)=>{
      const frame=ctx.getImageData(0,0,w,h),d=frame.data,gain=[p.red,p.green,p.blue];
      const n=Number(p.view);
      for(let i=0;i<d.length;i+=4){
        if(p.view==='all'){
          d[i]*=gain[0];d[i+1]*=gain[1];d[i+2]*=gain[2];
        }else d[i]=d[i+1]=d[i+2]=d[i+n]*gain[n];
      }
      ctx.putImageData(frame,0,0);
    },'<g fill-opacity=".8"><circle cx="20" cy="14" r="10" fill="#d94954"/><circle cx="32" cy="14" r="10" fill="#4ab27d"/><circle cx="26" cy="25" r="10" fill="#4260bf"/></g>');

  function fitMark(ctx,source,x,y,side){
    const scale=side/Math.max(source.width,source.height);
    const width=source.width*scale,height=source.height*scale;
    ctx.drawImage(source,x+(side-width)/2,y+(side-height)/2,width,height);
  }

  a10Effect('marklockup','layout','图标与字标组合','Symbol and Wordmark Lockup','logo-lockup',
    '把图形素材与可编辑字标放在同一对齐线上。支持横排、竖排和图标大小调整。',
    [r('size','图标大小',.23,.1,.47,.005),r('gap','图文间距',.085,.015,.23,.005),
     r('weight','字重',700,400,900,100),text('title','字标','FORM INDEX'),
     option('mode','排列','row',[['row','横排'],['column','竖排']]),color('ink','字色',ink)],
    (ctx,w,h,p,fx)=>{
      const src=a10Copy(ctx,w,h),d=a10Short(w,h)*a17Zoom(fx),size=d*p.size,gap=d*p.gap;
      ctx.clearRect(0,0,w,h);
      const title=a17TextValue(p.title,48),row=p.mode==='row',maxW=row?Math.max(1,w*.88-size-gap):w*.88;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      a17Font(ctx,title,d*.126,maxW,'sans-serif',p.weight);
      const tw=ctx.measureText(title).width, used=size+(title?gap:0);
      const x=row?-(used+tw)/2:-size/2,y=row?-size/2:-used/2-size*.13;
      fitMark(ctx,src,x,y,size);
      ctx.fillStyle=p.ink;ctx.textBaseline='middle';ctx.textAlign=row?'left':'center';
      ctx.fillText(title,row?x+used:0,row?0:y+used+size*.3);
      src.width=src.height=0;
    },'<rect x="5" y="9" width="17" height="20" fill="#60848f"/><path stroke="#213746" stroke-width="3" d="M27 16h19m-19 7h13"/>',{layerOnly:true});

  a10Effect('marksafe','layout','标志保护区示意','Mark Clear Space','clear-space',
    '以图标外接方框为基准画出保护区，可隐藏辅助线。留白尺寸由你设定。',
    [r('margin','净空与标志之比',.25,.06,.6,.01),r('size','标志大小',.43,.13,.58,.005),
     option('guide','辅助线','1',[['1','显示'],['0','隐藏']]),
     color('ink','辅助线','#317b8e'),color('paper','背景',paper)],
    (ctx,w,h,p,fx)=>{
      const src=a10Copy(ctx,w,h),d=a10Short(w,h)*a17Zoom(fx),size=d*p.size,gap=size*p.margin;
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      fitMark(ctx,src,-size/2,-size/2,size);
      src.width=src.height=0;
      if(p.guide==='0')return;
      const u=size/2+gap;
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.004);
      ctx.strokeRect(-u,-u,u*2,u*2);
      ctx.setLineDash([d*.014,d*.009]);ctx.strokeRect(-size/2,-size/2,size,size);
      ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(size/2,0);ctx.lineTo(u,0);ctx.stroke();
    },'<rect x="8" y="5" width="36" height="28" fill="none" stroke="#317b8e"/><rect x="17" y="10" width="18" height="18" fill="#60848f"/>',{layerOnly:true});

  a10Effect('horizonstudy','layout','低地平线留白','Low Horizon and Open Space','horizon-brand-emptiness',
    '在下方放窄幅照片和细地平线，上方保留纸色与一行可调小字。',
    [r('level','地平线位置',.74,.35,.9,.005),r('focus','取景高度',.51,0,1,.01),
     text('title','标记文字','A PLACE TO PAUSE'),color('paper','留白色',paper),color('ink','标记色',ink)],
    (ctx,w,h,p,fx)=>{
      const image=a10Copy(ctx,w,h),y=h*p.level,d=a10Short(w,h);
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      const strip=h-y,sourceH=Math.max(1,strip);
      ctx.drawImage(image,0,(h-sourceH)*p.focus,w,sourceH,0,y,w,strip);
      image.width=image.height=0;
      ctx.fillStyle=p.ink;ctx.fillRect(0,y,w,Math.max(1,d*.005));
      const title=a17TextValue(p.title);
      a17Font(ctx,title,d*.052*a17Zoom(fx),w*.81,'monospace',600);
      ctx.textBaseline='bottom';
      ctx.fillText(title,w*(.09+fx.ox),y-d*.08+h*fx.oy);
    },'<path fill="#5e828d" d="M3 27h46v8H3z"/><path stroke="#213746" d="M3 27h46m-40-6h15"/>',{layerOnly:true});

  a10Effect('sanslevels','typefx','无衬线三级排印','Sans-serif Type Hierarchy','sans-serif-hierarchy',
    '同一字族排出眉题、标题和简介，分别控制比例、行间距和位置。',
    [r('contrast','主标题比例',.2,.06,.42,.005),r('gap','行间距',.065,.02,.16,.005),
     text('kicker','眉题','01 / VISUAL LANGUAGE'),text('title','主标题','FORM INDEX'),text('caption','简介','AN EDITORIAL STUDY'),
     color('ink','字色',ink),color('accent','眉题色',accent)],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),x=w*(.09+fx.ox),y=h*(.34+fx.oy),span=w*.82;
      const line=(s,size,top,fill,weight)=>{
        const value=a17TextValue(s,64);
        a17Font(ctx,value,size,span,'sans-serif',weight);ctx.fillStyle=fill;ctx.fillText(value,x,top);
      };
      ctx.textBaseline='middle';
      line(p.kicker,d*.04,y,p.accent,600);
      line(p.title,d*p.contrast,y+d*(p.contrast*.6+p.gap),p.ink,900);
      line(p.caption,d*.048,y+d*(p.contrast*1.18+2*p.gap),p.ink,400);
    },'<path stroke="#b94f42" d="M6 9h26"/><path stroke="#213746" stroke-width="6" d="M6 19h41"/><path stroke="#213746" d="M6 30h32"/>',{noSrc:true});

  a10Effect('silkfold','ornament','渐亮柔褶','Soft Ribbon Folds','topic-windows11-organic',
    '让多条弯曲带沿同一流向层叠，带内独立布光，用于生成有柔和高光的抽象褶皱。',
    [r('folds','褶层数',7,3,16),r('bend','回卷力度',.8,.12,1.3,.01),
     r('span','褶带间距',.07,.025,.12,.005),
     color('lit','高光','#9fa9e7'),color('dark','阴影','#303e79'),color('paper','背景','#e4dae1')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx);
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));ctx.scale(d,d);
      for(let i=p.folds-1;i>=0;i--){
        const t=(i-(p.folds-1)/2)*p.span;
        ctx.beginPath();ctx.moveTo(-.57,-.24+t);
        ctx.bezierCurveTo(-.11,-.67*p.bend+t,.04,.63*p.bend+t,.61,.05+t);
        ctx.bezierCurveTo(.22,.43+t,-.14,.36+t,-.57,-.02+t);ctx.closePath();
        const glow=ctx.createLinearGradient(-.42,-.23+t,.32,.24+t);
        glow.addColorStop(0,p.dark);glow.addColorStop(.4,p.lit);glow.addColorStop(.67,p.dark);glow.addColorStop(1,p.lit);
        ctx.fillStyle=glow;ctx.fill();
      }
    },'<path fill="#303e79" d="M3 9Q24 34 47 5L44 20Q23 42 3 16z"/><path fill="#9fa9e7" d="M3 13Q24 38 47 9L44 23Q23 44 3 20z"/>',{noSrc:true});

  a10Effect('formmorph','ornament','轮廓渐变','Contour Morph Sequence','metamorphosis',
    '把圆形采样点与规则多边形一一对应，沿一排逐幅过渡。可控制边数、进度和间距。',
    [r('count','形态帧数',5,2,8),r('sides','终点边数',3,3,9),
     r('phase','终点变形量',1,.05,1,.01),color('ink','轮廓色',ink),color('accent','终点色',accent)],
    (ctx,w,h,p,fx)=>{
      const span=w*.88*a17Zoom(fx),slot=span/p.count,R=Math.min(slot*.4,h*.25);
      ctx.translate(w*(.5+fx.ox)-span/2,h*(.5+fx.oy));
      ctx.lineWidth=Math.max(1,R*.064);
      for(let i=0;i<p.count;i++){
        const t=i/(p.count-1)*p.phase, cx=slot*(i+.5),sector=tau/p.sides;
        const nodes=Array.from({length:p.sides*20},(_,j)=>{
          const angle=tau*j/(p.sides*20),inner=angle%sector-sector/2;
          const scale=1-t+t*Math.cos(sector/2)/Math.cos(inner);
          return [cx+Math.sin(angle)*R*scale,-Math.cos(angle)*R*scale];
        });
        a10Path(ctx,nodes,true);ctx.strokeStyle=i===p.count-1?p.accent:p.ink;ctx.stroke();
      }
    },'<circle cx="10" cy="19" r="7" fill="none" stroke="#213746"/><path d="M22 13q10-4 11 9q-5 8-13 3zM43 12l8 14H35z" fill="none" stroke="#b94f42"/>',{noSrc:true});

  a10Effect('hudreticle','layout','瞄准刻度叠层','HUD Reticle','head-up-display',
    '围绕目标点画距离环、刻度和角度标记。范围与数字均可独立调整。',
    [r('radius','刻度圈半径',.28,.1,.46,.005),r('rings','距离圈数',3,1,5),
     r('heading','指向角度',42,0,359),text('label','读数','DIST / 120'),
     color('ink','刻度色','#3a7f72'),color('accent','指示色',accent)],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),R=d*p.radius;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.003);
      for(let i=1;i<=p.rings;i++){
        ctx.beginPath();ctx.arc(0,0,R*i/p.rings,0,tau);ctx.stroke();
      }
      ctx.beginPath();
      for(let j=0;j<24;j++){
        const a=j*tau/24,c=Math.cos(a),s=Math.sin(a),end=R*(j%3?.92:.84);
        ctx.moveTo(R*c,R*s);ctx.lineTo(end*c,end*s);
      }
      ctx.moveTo(-R*.13,0);ctx.lineTo(R*.13,0);ctx.moveTo(0,-R*.13);ctx.lineTo(0,R*.13);ctx.stroke();
      const a=a10Angle(p.heading-90),x=Math.cos(a)*R,y=Math.sin(a)*R;
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x,y,R*.043,0,tau);ctx.fill();
      const title=a17TextValue(p.label,32);
      ctx.textAlign='center';ctx.textBaseline='middle';
      a17Font(ctx,title,d*.046,w*.8,'monospace',600);ctx.fillStyle=p.ink;ctx.fillText(title,0,R+d*.062);
    },'<circle cx="26" cy="19" r="14" fill="none" stroke="#3a7f72"/><circle cx="26" cy="19" r="8" fill="none" stroke="#3a7f72"/><path stroke="#3a7f72" d="M22 19h8m-4-4v8"/><circle cx="37" cy="10" r="2" fill="#b94f42"/>',{noSrc:true});

  a10Effect('glyphgrid','ornament','同骨架图标组','Pictogram Grid Family','pictogram-family-grammar',
    '成组绘制箭头、圆、方框和菱形，共用线宽、底框和间距。按需要显示骨架格。',
    [r('width','图标线宽',.061,.018,.13,.002),r('spacing','图标间距',.13,0,.32,.005),
     option('guide','底框','1',[['1','显示'],['0','隐藏']]),color('ink','线色',ink),color('accent','底框色','#9f9b8a')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx)*.3,cell=d*(1+p.spacing);
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      for(let i=0;i<4;i++){
        ctx.save();ctx.translate((i%2-.5)*cell,(Math.floor(i/2)-.5)*cell);ctx.scale(d,d);
        if(p.guide==='1'){
          ctx.strokeStyle=p.accent;ctx.lineWidth=.012;ctx.strokeRect(-.45,-.45,.9,.9);
        }
        ctx.strokeStyle=p.ink;ctx.lineWidth=p.width;ctx.lineCap='round';ctx.lineJoin='round';
        if(i===0){
          a10Path(ctx,[[-.26,0],[.26,0],[.07,-.19]]);
          ctx.moveTo(.26,0);ctx.lineTo(.07,.19);
        }else if(i===1){
          ctx.beginPath();ctx.arc(0,0,.25,0,tau);
        }else if(i===2){
          ctx.beginPath();ctx.roundRect(-.23,-.23,.46,.46,.085);
        }else a10Path(ctx,[[0,-.28],[.28,0],[0,.28],[-.28,0]],true);
        ctx.stroke();ctx.restore();
      }
    },'<path fill="none" stroke="#213746" stroke-width="2" d="M9 11h14l-5-5m5 5-5 5m-9 8h12v9H9zm26-2 7 6-7 6-7-6z"/><circle cx="36" cy="11" r="5" fill="none" stroke="#213746"/>',{noSrc:true});
}

