/* A20 graphics and editable visual studies. */
{
  const r=a17Range,c=a10Color,t=a10Text,s=a10Select;
  const ink='#243947',accent='#b95743',tau=2*Math.PI;
  function say(ctx,text,x,y,size,width,fill=ink,family='monospace',weight=600){
    const word=a17TextValue(text,64);
    a17Font(ctx,word,size,width,family,weight);
    ctx.fillStyle=fill;
    ctx.fillText(word,x,y);
  }

  a10Effect('plantplates','ornament','植物几何剪形','Geometric Botanical Cutouts','geometric-botanical-abstraction',
    '用一条骨架组织重复叶片，切换折角叶与椭圆叶。可调节叶片缩减和枝条伸展。',
    [r('count','叶片层数',5,2,9),r('spread','枝幅',.58,.22,.87,.01),r('taper','顶端收束',.64,0,.93,.01),
     s('leaf','叶形','diamond',[['diamond','折角'],['round','椭圆']]),c('ink','叶片','#382b50'),c('accent','支脉','#b17239')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),height=d*.77,span=d*p.spread;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.strokeStyle=p.accent;ctx.lineWidth=Math.max(1,d*.009);
      ctx.beginPath();ctx.moveTo(0,-height/2);ctx.lineTo(0,height/2);ctx.stroke();
      for(let i=0;i<p.count;i++)for(const side of [-1,1]){
        const a=i/(p.count-1),length=span*(.5-a*p.taper*.42),y=height*(.34-.73*a);
        ctx.save();ctx.translate(0,y);ctx.scale(side,1);ctx.rotate(-.49);
        ctx.fillStyle=i%3===2?p.accent:p.ink;
        if(p.leaf==='round'){
          ctx.beginPath();ctx.ellipse(length/2,0,length/2,Math.min(length*.31,height*.075),0,0,tau);
        }else a10Path(ctx,[[0,0],[length*.4,-height*.09],[length,0],[length*.53,height*.082]],true);
        ctx.fill();ctx.restore();
      }
    },'<path d="M26 5v29" stroke="#b17239"/><path fill="#382b50" d="M26 12l-7-5-3 3 10 5 8-7 3 3-11 7M26 22l-10-8-4 4 14 7 13-10 3 5-16 8"/>',{noSrc:true});

  a10Effect('fontcollision','typefx','异体字并置','Mixed Typeface Collision','heterogeneous-type-collision',
    '交替排放衬线、无衬线与等宽字块，压紧相邻词的间距可让字面互相穿插。',
    [r('overlap','挤靠程度',.34,0,.75,.01),r('slope','字块倾角',9,0,32),
     t('words','词组（用 | 分隔）','FORM | VARIATION | INDEX'),c('ink','字色',ink),c('accent','强调色',accent)],
    (ctx,w,h,p,fx)=>{
      const words=p.words.split('|').map(word=>a17TextValue(word,18)).filter(Boolean).slice(0,6);
      if(!words.length)return;
      const d=a10Short(w,h)*a17Zoom(fx),span=w*.92,slot=span/words.length;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.textAlign='center';ctx.textBaseline='middle';
      const families=['serif','sans-serif','monospace'];
      words.forEach((word,i)=>{
        const offset=(i-(words.length-1)/2)*slot*(1-p.overlap*.48);
        ctx.save();ctx.translate(offset,(i%2?.03:-.03)*d);ctx.rotate(a10Angle((i%2?1:-1)*p.slope));
        say(ctx,word,0,0,d*(i%2?.27:.32),slot*(1+p.overlap*.8),i%2?p.accent:p.ink,families[i%3],i%2?800:600);
        ctx.restore();
      });
    },'<text x="5" y="27" font-size="22" fill="#243947" font-family="serif">A</text><text x="18" y="23" font-size="19" font-weight="900" fill="#b95743">B</text><text x="32" y="29" font-size="17" font-family="monospace" fill="#243947">C</text>',{noSrc:true});

  a10Effect('surfacecallout','layout','沿结构引线注释','Surface Callout','hardware-surface-annotation',
    '从指定表面位置引出折线，可将文字标注贴合器物边缘和局部结构。',
    [r('reach','引线长度',.36,.12,.6,.01),r('cx','起点 X',.36,0,1,.005),r('cy','起点 Y',.54,0,1,.005),
     r('angle','斜段角度',-38,-82,82),t('label','标注','SURFACE / 01'),
     c('ink','标注色','#f5dda6'),c('back','底色','#31424d')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),x=w*p.cx,y=h*p.cy,angle=a10Angle(p.angle);
      const u=x+Math.cos(angle)*d*p.reach*.72,v=y+Math.sin(angle)*d*p.reach*.72;
      a10Path(ctx,[[x,y],[u,v],[u+d*p.reach*.4,v]]);
      ctx.strokeStyle=p.back;ctx.lineWidth=Math.max(2,d*.008);ctx.stroke();
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.003);ctx.stroke();
      ctx.fillStyle=p.ink;ctx.beginPath();ctx.arc(x,y,d*.008,0,tau);ctx.fill();
      const size=d*.04,width=d*.35;
      ctx.fillStyle=p.back;ctx.fillRect(u,v-size*1.28,width,size*1.28);
      ctx.textBaseline='bottom';say(ctx,p.label,u+d*.013,v-d*.005,size,width-d*.025,p.ink);
    },'<circle cx="9" cy="27" r="3" fill="#b95743"/><path d="M9 27l16-14h23" fill="none" stroke="#243947"/><path d="M26 8h18" stroke="#243947" stroke-width="3"/>',{noSrc:true});

  a10Effect('datapost','layout','日记符号图例','Diary Symbol Legend','systems-dear-data-postcards',
    '在日格里用不同符号表示两组记录。每天每组填写 0–9，下面显示自定义图例。',
    [r('days','记录天数',7,3,12),r('dot','符号大小',.26,.12,.52,.01),
     t('a','记录 A（逗号分隔）','2,4,3,2,1,7,4'),t('b','记录 B（逗号分隔）','0,1,2,1,4,1,3'),
     t('names','图例（用 | 分隔）','READ | WALK'),c('ink','记录 A','#244967'),c('mark','记录 B','#b95743')],
    (ctx,w,h,p,fx)=>{
      const parse=value=>value.split(/[,，]/).map(n=>clamp(parseInt(n,10)||0,0,9));
      const data=[parse(p.a),parse(p.b)],names=p.names.split('|'),colors=[p.ink,p.mark];
      const height=h*.58*a17Zoom(fx),width=w*.88*a17Zoom(fx),cell=width/p.days,step=height/15;
      const size=Math.min(cell,step*2)*p.dot,z=Math.min(cell*.36,height*.065);
      ctx.translate(w*(.5+fx.ox)-width/2,h*(.5+fx.oy)-height/2);
      for(let i=0;i<p.days;i++){
        const x=cell*(i+.5);
        ctx.strokeStyle='#aaa396';ctx.strokeRect(cell*i,0,cell,height*.83);
        ctx.textAlign='center';ctx.textBaseline='middle';
        say(ctx,String(i+1).padStart(2,'0'),x,step,z,cell*.9,p.ink);
        for(let k=0;k<2;k++){
          ctx.fillStyle=colors[k];
          const count=data[k][i]||0;
          for(let j=0;j<count;j++){
            const u=x+(k===0?-.19:.19)*cell,y=step*(2.5+j);
            if(k===0){ctx.beginPath();ctx.arc(u,y,size/2,0,tau);ctx.fill();}
            else ctx.fillRect(u-size/2,y-size/2,size,size);
          }
        }
      }
      ctx.textAlign='left';
      for(let k=0;k<2;k++){
        const x=k*width*.5;
        ctx.fillStyle=colors[k];ctx.fillRect(x,height*.91,size,size);
        say(ctx,names[k]||('SET '+(k+1)),x+size*1.8,height*.91+size/2,Math.min(width*.045,height*.06),width*.39,colors[k]);
      }
    },'<path fill="none" stroke="#243947" d="M5 6h42v26H5zM19 6v26m14-26v26"/><path fill="#b95743" d="M8 13h4v4H8zm15 7h4v4h-4zm14-9h4v4h-4z"/>',{noSrc:true});

  a10Effect('easeframes','layout','缓动探针序列','Easing Sequence','easing',
    '把等时采样的位移和曲线画到同一图上，切换直线、渐入、渐出和两端缓动。',
    [r('frames','采样点数',7,3,15),r('power','缓动力度',2.4,1,6,.1),
     s('curve','曲线','both',[['linear','匀速'],['in','渐入'],['out','渐出'],['both','渐入渐出']]),c('ink','曲线色',ink),c('accent','采样点',accent)],
    (ctx,w,h,p,fx)=>{
      const width=w*.75*a17Zoom(fx),height=h*.58*a17Zoom(fx);
      ctx.translate(w*(.5+fx.ox)-width/2,h*(.5+fx.oy)+height/2);
      const f=t=>{
        if(p.curve==='in')return t**p.power;
        if(p.curve==='out')return 1-(1-t)**p.power;
        if(p.curve==='both')return t<.5?(2*t)**p.power/2:1-((1-t)*2)**p.power/2;
        return t;
      };
      ctx.strokeStyle='#9e9a91';ctx.strokeRect(0,-height,width,height);
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,a10Short(w,h)*.007);
      const nodes=Array.from({length:65},(_,i)=>[i/64*width,-f(i/64)*height]);
      a10Path(ctx,nodes);ctx.stroke();
      ctx.fillStyle=p.accent;
      for(let i=0;i<p.frames;i++){
        const tick=i/(p.frames-1);
        ctx.beginPath();ctx.arc(tick*width,-f(tick)*height,a10Short(w,h)*.014,0,tau);ctx.fill();
      }
    },'<path fill="none" stroke="#243947" d="M5 6v26h42M5 31C26 31 25 8 47 8"/><circle cx="22" cy="24" r="3" fill="#b95743"/>',{noSrc:true});

  a10Effect('ambiguouscube','ornament','双稳态线框立方体','Ambiguous Wire Cube','visual-paradox',
    '叠合两个方形与四条连线，让立方体可被读成两个朝向。也可用浅色面强调其中一个。',
    [r('offset','透视偏移',.23,.05,.43,.005),r('size','骨架尺寸',.63,.25,.91,.01),
     s('face','朝向提示','none',[['none','无'],['near','左下'],['far','右上']]),c('ink','线色',ink),c('accent','提示色','#d4a564')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*p.size*a17Zoom(fx),offset=d*p.offset,b=d*.61;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      const a=[[-b/2-offset/2,-b/2+offset/2],[b/2-offset/2,-b/2+offset/2],[b/2-offset/2,b/2+offset/2],[-b/2-offset/2,b/2+offset/2]];
      const far=a.map(([x,y])=>[x+offset,y-offset]);
      if(p.face!=='none'){
        a10Path(ctx,p.face==='near'?a:far,true);ctx.fillStyle=a10Rgba(p.accent,.44);ctx.fill();
      }
      ctx.lineWidth=Math.max(1,d*.011);ctx.strokeStyle=p.ink;
      for(const corners of [a,far]){a10Path(ctx,corners,true);ctx.stroke();}
      for(let i=0;i<4;i++){a10Path(ctx,[a[i],far[i]]);ctx.stroke();}
    },'<g fill="none" stroke="#243947"><path d="M9 14h23v19H9zm11-8h23v19H20zM9 14l11-8m12 8l11-8M9 33l11-8m12 8l11-8"/></g>',{noSrc:true});

  a10Effect('reliefknob','ornament','拟物旋钮','Skeuomorphic Dial','digital-skeuomorphism',
    '以投影、金属亮边和方向刻度塑造旋钮体积。可调旋钮朝向和布光角度。',
    [r('turn','指示方向',45,-180,180),r('size','旋钮半径',.29,.12,.39,.005),r('light','布光方向',-48,-180,180),
     c('ink','暗色','#182832'),c('highlight','亮色','#adc4ca'),c('accent','指示色','#be7044')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),rad=d*p.size,a=a10Angle(p.light);
      const x=Math.cos(a)*rad,y=Math.sin(a)*rad;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      const disk=(x,y,r,fill)=>{
        ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
      };
      disk(-x*.13,-y*.13,rad*1.04,a10Rgba(p.ink,.42));
      const g=ctx.createLinearGradient(x,y,-x,-y);g.addColorStop(0,p.highlight);g.addColorStop(1,p.ink);
      disk(0,0,rad,g);
      const face=ctx.createLinearGradient(-x,-y,x,y);face.addColorStop(0,p.highlight);face.addColorStop(1,p.ink);
      disk(0,0,rad*.88,face);
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.006);
      for(let i=0;i<11;i++){
        const a=(-150+i*30)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
        a10Path(ctx,[[c*rad*1.12,s*rad*1.12],[c*rad*1.22,s*rad*1.22]]);ctx.stroke();
      }
      ctx.rotate(a10Angle(p.turn-90));ctx.strokeStyle=p.accent;ctx.lineWidth=rad*.09;ctx.lineCap='round';
      a10Path(ctx,[[rad*.49,0],[rad*.77,0]]);ctx.stroke();
    },'<circle cx="26" cy="19" r="14" fill="#182832"/><circle cx="26" cy="19" r="10" fill="#78939c"/><path d="M28 17l5-5" stroke="#be7044" stroke-width="3"/>',{noSrc:true});

  a10Effect('borderchain','ornament','重复纹饰边框','Repeated Ornament Frame','ornamental-border',
    '把同一单元沿四边排布，独立控制框距、重复数量和单元大小。',
    [r('repeats','单边重复数',11,3,28),r('inset','框内距',.12,.04,.22,.005),
     r('scale','纹样尺寸',.021,.005,.05,.001),
     s('motif','单元','rhombus',[['rhombus','菱形'],['ring','圆环'],['tick','短划']]),c('ink','纹样色',ink),c('accent','框线色',accent)],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h),margin=d*p.inset,size=d*p.scale*a17Zoom(fx),x=w*fx.ox,y=h*fx.oy;
      ctx.translate(x,y);
      ctx.strokeStyle=p.accent;ctx.lineWidth=Math.max(1,d*.003);
      ctx.strokeRect(margin,margin,w-margin*2,h-margin*2);
      ctx.strokeStyle=p.ink;
      for(let i=0;i<p.repeats;i++){
        const q=(i+.5)/p.repeats;
        const u=margin+q*(w-margin*2),v=margin+q*(h-margin*2);
        for(const [a,b,side] of [[u,margin,0],[u,h-margin,0],[margin,v,1],[w-margin,v,1]]){
          ctx.save();ctx.translate(a,b);if(side)ctx.rotate(Math.PI/2);
          ctx.beginPath();
          if(p.motif==='ring')ctx.arc(0,0,size*.72,0,tau);
          else if(p.motif==='tick'){ctx.moveTo(-size,-size*.6);ctx.lineTo(size,size*.6);}
          else a10Path(ctx,[[-size,0],[0,-size*.68],[size,0],[0,size*.68]],true);
          ctx.stroke();ctx.restore();
        }
      }
    },'<rect x="6" y="6" width="40" height="26" fill="none" stroke="#b95743"/><path fill="none" stroke="#243947" d="M10 6l3-3 3 3-3 3zm10 0l3-3 3 3-3 3zm10 0l3-3 3 3-3 3zm10 0l3-3 3 3-3 3z"/>',{noSrc:true});
}

