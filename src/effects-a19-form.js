/* A19 programmable form and perception studies. */
{
  const r=a17Range,color=a10Color,choice=a10Select;
  const tau=2*Math.PI;
  function center(ctx,w,h,fx){
    const d=a10Short(w,h)*a17Zoom(fx);
    ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
    ctx.scale(d,d);
    return d;
  }
  a10Effect('profilevase','ornament','双侧剪影反转','Profile and Vase','figure-ground-reversal',
    '以同一曲线描出双侧人物剪影和中央瓶形。互换颜色可以切换图底阅读。',
    [r('width','瓶形宽度',1,.42,1.4,.01),r('size','形体高度',.69,.25,1,.01),
     choice('invert','图底用色','0',[['0','深瓶'],['1','浅瓶']]),color('ink','深色','#243447'),color('paper','浅色','#efd8ac')],
    (ctx,w,h,p,fx)=>{
      const invert=p.invert==='1';
      ctx.fillStyle=invert?p.ink:p.paper;ctx.fillRect(0,0,w,h);
      center(ctx,w,h,fx);
      const points=[[.31,-.5],[.26,-.44],[.19,-.41],[.17,-.32],[.18,-.24],[.07,-.15],[.15,-.12],[.12,-.06],[.17,-.01],[.13,.08],[.19,.16],[.25,.2],[.22,.33],[.29,.42],[.31,.5]];
      const trace=points.map(([x,y])=>[x*p.width*p.size,y*p.size]);
      a10Path(ctx,trace.concat(trace.slice().reverse().map(([x,y])=>[-x,y])),true);
      ctx.fillStyle=invert?p.paper:p.ink;ctx.fill();
    },'<path fill="#243447" d="M16 4h20l-6 9 5 4-4 4 2 4 5 9H14l5-9 2-4-4-4 5-4z"/>',{noSrc:true});

  a10Effect('closurecorners','ornament','错觉闭合轮廓','Illusory Contour','closure',
    '用缺角圆盘提示一个不存在的中央轮廓。可选择三角、方形或六边形。',
    [r('radius','圆盘大小',.12,.045,.22,.005),r('span','轮廓尺寸',.29,.15,.37,.005),
     choice('sides','闭合轮廓','3',[['3','三角'],['4','方形'],['6','六边形']]),
     color('ink','圆盘','#243444'),color('paper','场底','#f4e6c8')],
    (ctx,w,h,p,fx)=>{
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      center(ctx,w,h,fx);
      const n=Number(p.sides), points=Array.from({length:n},(_,i)=>{
        const a=i*tau/n-Math.PI/2;return [Math.cos(a)*p.span,Math.sin(a)*p.span];
      });
      ctx.fillStyle=p.ink;
      for(const [x,y] of points){
        ctx.beginPath();ctx.arc(x,y,p.radius,0,tau);ctx.fill();
      }
      a10Path(ctx,points,true);ctx.fillStyle=p.paper;ctx.fill();
    },'<g fill="#243444"><circle cx="26" cy="9" r="7"/><circle cx="13" cy="28" r="7"/><circle cx="39" cy="28" r="7"/></g><path fill="#e8e4d9" d="M26 9l13 19H13z"/>',{noSrc:true});

  a10Effect('orbitmandala','ornament','多中心环带','Multi-centre Radial Diagram','sugiura-mandala-density',
    '用中心、外围节点和连接环组织局部密度，每个外围节点也有独立的同心环。',
    [r('nodes','外围中心数',8,3,14),r('bands','同心环层数',4,1,8),r('spread','外围距离',.28,.13,.37,.005),
     color('ink','环线','#244856'),color('mark','节点','#c65b42')],
    (ctx,w,h,p,fx)=>{
      const d=center(ctx,w,h,fx);
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1/d,.003);
      const round=(x,y,radius)=>{ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.stroke();};
      for(let j=1;j<=p.bands;j++)round(0,0,p.spread*j/(p.bands+1));
      for(let i=0;i<p.nodes;i++){
        const a=tau*i/p.nodes;
        const x=p.spread*Math.cos(a),y=p.spread*Math.sin(a),n=.19*p.spread+ .03;
        for(let j=1;j<=p.bands;j++)round(x,y,n*j/p.bands);
        ctx.fillStyle=p.mark;ctx.beginPath();ctx.arc(x,y,.012,0,tau);ctx.fill();
        ctx.beginPath();ctx.moveTo(x*.24,y*.24);ctx.lineTo(x*.87,y*.87);ctx.stroke();
      }
      round(0,0,p.spread);
    },'<g stroke="#244856" fill="none"><circle cx="26" cy="19" r="7"/><circle cx="26" cy="19" r="13"/><circle cx="26" cy="19" r="17"/><circle cx="13" cy="19" r="4"/><circle cx="39" cy="19" r="4"/></g>',{noSrc:true});

  a10Effect('wiremark','ornament','可变折线标记','Responsive Zigzag Mark','systems-whitney-responsive-w',
    '在共同的折线骨架内伸缩波峰和波谷，用不同版幅试验标记的比例。',
    [r('rise','高低差',.35,.08,.82,.01),r('skew','峰谷偏移',.34,-.7,.7,.01),
     r('weight','线宽',.025,.003,.07,.001),color('ink','线色','#ac493c')],
    (ctx,w,h,p,fx)=>{
      const z=a17Zoom(fx),sx=w*.39*z,sy=h*p.rise/2*z;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      a10Path(ctx,[[-sx,-sy],[-sx*(.48+p.skew*.32),sy],[sx*p.skew*.32,-sy*.68],[sx*(.47+p.skew*.32),sy],[sx,-sy]]);
      ctx.strokeStyle=p.ink;ctx.lineWidth=a10Short(w,h)*p.weight*z;ctx.lineJoin='round';ctx.stroke();
    },'<path d="M6 7l10 24 9-16 11 16L47 7" fill="none" stroke="#ac493c" stroke-width="2"/>',{noSrc:true});

  a10Effect('flowribbon','ornament','流动双层色带','Flowing Ribbon','systems-ns-flow-language',
    '让两条圆端色带沿同一曲线流动，以弧度、宽度和错层控制静态方向。',
    [r('bend','弧度',.28,-.46,.46,.01),r('width','色带宽度',.19,.04,.32,.01),
     r('layer','内层宽度',.46,.12,.8,.01),color('ink','外色','#294987'),color('accent','内色','#e4ad48')],
    (ctx,w,h,p,fx)=>{
      center(ctx,w,h,fx);
      const curve=(shift)=>{
        ctx.beginPath();ctx.moveTo(-.54,shift+.12);
        ctx.bezierCurveTo(-.17,shift+.12,-.21,p.bend+shift,.04,shift);
        ctx.bezierCurveTo(.23,-p.bend+shift,.34,shift-.13,.53,shift-.12);
      };
      ctx.lineCap='round';ctx.strokeStyle=p.ink;ctx.lineWidth=p.width;curve(0);ctx.stroke();
      ctx.strokeStyle=p.accent;ctx.lineWidth=p.width*p.layer;curve(-p.width*.14);ctx.stroke();
    },'<path d="M4 27C25 29 24 5 48 11" fill="none" stroke="#294987" stroke-width="12"/><path d="M4 25C25 27 24 3 48 9" fill="none" stroke="#e4ad48" stroke-width="4"/>',{noSrc:true});

  a10Effect('ratioseries','layout','比例递进样张','Proportion Studies','systems-norm-proportion-study',
    '以同宽矩形组对照一条连续比例变化，格数、递进范围和标注可调。',
    [r('count','对照格数',5,2,10),r('first','起始比例',.2,.05,.95,.01),
     r('last','终止比例',.84,.05,.95,.01),color('ink','轮廓','#203746'),color('accent','比例色','#cf6748')],
    (ctx,w,h,p,fx)=>{
      const span=w*.86*a17Zoom(fx),cell=span/p.count, top=-h*.21, block=h*.42;
      ctx.translate(w*(.5+fx.ox)-span/2,h*(.5+fx.oy));
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(1,a10Short(w,h)*.004);
      for(let i=0;i<p.count;i++){
        const t=p.first+(p.last-p.first)*i/(p.count-1),x=cell*(i+.13),bw=cell*.74;
        ctx.fillStyle=p.accent;ctx.fillRect(x,top+block*(1-t),bw,block*t);
        ctx.strokeStyle=p.ink;ctx.strokeRect(x,top,bw,block);
        ctx.fillStyle=p.ink;
        const label=Math.round(t*100)+'%';
        a17Font(ctx,label,Math.min(w,h)*.046,bw,'monospace');ctx.fillText(label,x+bw/2,top+block+h*.065);
      }
    },'<path stroke="#203746" fill="none" d="M5 7h12v24H5zm15 0h12v24H20zm15 0h12v24H35Z"/><path fill="#cf6748" d="M5 25h12v6H5zm15-7h12v13H20zM35 10h12v21H35Z"/>',{noSrc:true});

  a10Effect('fragmenttile','ornament','标记碎片密铺','Mark Fragment Tile','logo-fragments-as-pattern',
    '重复素材的一处放大碎片，交替旋转或镜像。可用透明标记，也可取照片局部。',
    [r('count','重复密度',6,2,22),r('crop','取样宽度',.48,.12,1,.01),
     r('gap','单元间隙',.08,0,.32,.01),
     choice('turn','交替方式','rotate',[['rotate','旋转'],['mirror','镜像']]),color('paper','间隙底色','#e9d6b2')],
    (ctx,w,h,p,fx)=>{
      const original=a10Copy(ctx,w,h),s=a10Short(w,h)*p.crop;
      const pitch=Math.max(2,a10Short(w,h)*a17Zoom(fx)/p.count);
      const sw=pitch*(1-p.gap);
      ctx.clearRect(0,0,w,h);ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      const ox=w*fx.ox%pitch,oy=h*fx.oy%pitch;
      for(let row=-1;row<=Math.ceil(h/pitch);row++)for(let col=-1;col<=Math.ceil(w/pitch);col++){
        ctx.save();ctx.translate(ox+(col+.5)*pitch,oy+(row+.5)*pitch);
        if((row+col)%2){
          if(p.turn==='mirror')ctx.scale(-1,1);
          else ctx.rotate(Math.PI);
        }
        ctx.drawImage(original,(w-s)/2,(h-s)/2,s,s,-sw/2,-sw/2,sw,sw);
        ctx.restore();
      }
      original.width=original.height=0;
    },'<path fill="#31545e" d="M5 5h18v12H5zm24 16h18v12H29z"/><path fill="#bd6c52" d="M29 5h18v12H29zM5 21h18v12H5z"/>',{layerOnly:true});

  a10Effect('jointedfigure','ornament','几何关节组像','Jointed Geometric Figure','geometric-figure-assembly',
    '用头、躯干、关节和肢体色块组合人物。可调步幅、手臂摆角和各部分颜色。',
    [r('stride','步幅',.36,0,.9,.01),r('swing','手臂摆幅',.62,0,1.1,.01),
     color('ink','躯干','#2c5262'),color('limb','肢体','#678e96'),color('accent','关节','#cb744c')],
    (ctx,w,h,p,fx)=>{
      center(ctx,w,h,fx);
      const circle=(x,y,r,fill)=>{
        ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
      };
      const limb=(x,y,a,length,b,thickness)=>{
        ctx.lineCap='round';ctx.lineWidth=thickness;ctx.strokeStyle=p.limb;
        const u=x+Math.sin(a)*length,v=y+Math.cos(a)*length;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineTo(u+Math.sin(b)*length,v+Math.cos(b)*length);ctx.stroke();
        circle(u,v,thickness*.43,p.accent);
      };
      for(const dir of [-1,1]){
        limb(dir*.07,.05,dir*p.stride,.18,-dir*p.stride*.45,.069);
        limb(dir*.13,-.16,-dir*p.swing,.14,dir*p.swing*.55,.052);
      }
      ctx.fillStyle=p.ink;ctx.beginPath();ctx.roundRect(-.12,-.21,.24,.31,.045);ctx.fill();
      circle(0,-.325,.082,p.accent);
    },'<circle cx="26" cy="7" r="4" fill="#cb744c"/><path stroke="#678e96" stroke-width="4" d="M21 15l-6 10m16-10 6 10M23 24l-5 10m11-10 5 10"/><rect x="20" y="12" width="12" height="13" rx="3" fill="#2c5262"/>',{noSrc:true});
}

