/* A19 editorial, typographic and data-driven elements. */
{
  const r=a17Range,color=a10Color,choice=a10Select,text=a10Text;
  const ink='#263b48',paper='#f0e3c8',accent='#b65645',tau=2*Math.PI;
  const parts=(value,max=8)=>String(value).split('|').map(x=>a17TextValue(x,32)).filter(Boolean).slice(0,max);

  function label(ctx,value,x,y,size,width,fill=ink,face='monospace',weight=700){
    ctx.fillStyle=fill;a17Font(ctx,value,size,width,face,weight);ctx.fillText(value,x,y);
  }

  a10Effect('iconstats','layout','等单位图像统计','Unit Pictogram Chart','pictorial-statistics',
    '用同样大的符号表示数量，按标尺绘制整枚与余数。手填类别及数值。',
    [r('unit','每枚代表数量',5,1,50),r('cols','每行符号数',10,4,20),
     text('data','数据（名称:数字 | …）','A:38 | B:21 | C:12'),
     choice('shape','符号','dot',[['dot','圆'],['box','方块']]),
     color('ink','图文色',ink),color('accent','符号色',accent)],
    (ctx,w,h,p,fx)=>{
      const rows=parts(p.data,6).map(part=>{
        const [name,value]=part.split(/[:：]/);
        return [name,Number(value)];
      }).filter(([,value])=>Number.isFinite(value)&&value>=0);
      if(!rows.length)return;
      const z=a17Zoom(fx),w0=w*.82*z,h0=h*.73*z;
      const col=w0*.64/p.cols,row=h0/(rows.length+1),d=Math.min(col*.68,row*.51);
      ctx.translate(w*(.5+fx.ox)-w0/2,h*(.5+fx.oy)-h0/2);
      ctx.textBaseline='middle';
      label(ctx,'1 SYMBOL = '+p.unit,0,row*.36,Math.min(row*.28,w0*.043),w0,p.ink);
      rows.forEach(([name,value],i)=>{
        const y=(i+1.2)*row;
        label(ctx,name,0,y,Math.min(row*.35,w0*.05),w0*.13,p.ink);
        label(ctx,String(value),w0*.88,y,Math.min(row*.31,w0*.045),w0*.12,p.ink);
        const count=Math.min(p.cols,value/p.unit);
        for(let n=0;n<Math.ceil(count);n++){
          const x=w0*.19+col*n;
          ctx.fillStyle=a10Rgba(p.accent,.16);
          ctx.fillRect(x,y-d/2,d,d);
          ctx.save();ctx.beginPath();ctx.rect(x,y-d/2,d*Math.min(1,count-n),d);ctx.clip();
          ctx.fillStyle=p.accent;ctx.beginPath();
          if(p.shape==='dot')ctx.arc(x+d/2,y,d/2,0,tau);else ctx.rect(x,y-d/2,d,d);
          ctx.fill();ctx.restore();
        }
        if(value>p.cols*p.unit)label(ctx,'+',w0*.84,y,Math.min(row*.31,w0*.045),w0*.04,p.ink);
      });
    },'<path fill="#263b48" d="M5 8h8v3H5zm0 9h8v3H5zm0 9h8v3H5z"/><path stroke="#b65645" stroke-width="4" stroke-dasharray="3 2" d="M17 10h30m-30 9h20m-20 9h10"/>',{noSrc:true});

  a10Effect('stretchhead','typefx','拉伸标题与小字','Stretched Display Type','systems-public-2018-stretch',
    '主标题填满可调宽高，横纵比例独立。小字号副标题保留正常字形。',
    [r('height','标题占高',.33,.08,.68,.01),r('width','标题占宽',.86,.25,.96,.01),
     text('title','主标题','FORM'),text('caption','副标题','TYPE AND SPACE / 01'),
     color('ink','字色',ink),color('accent','小字色',accent)],
    (ctx,w,h,p,fx)=>{
      const title=a17TextValue(p.title,36),caption=a17TextValue(p.caption,64),z=a17Zoom(fx);
      const d=a10Short(w,h),dx=w*p.width*z,dy=h*p.height*z;
      ctx.translate(w*(.5+fx.ox),h*(.48+fx.oy));
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
      if(title){
        ctx.font='900 '+d*.3+'px sans-serif';
        const m=ctx.measureText(title);
        const sx=dx/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
        const sy=dy/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
        ctx.save();ctx.translate(-dx/2,-dy/2);ctx.scale(sx,sy);
        ctx.fillStyle=p.ink;ctx.fillText(title,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);ctx.restore();
      }
      label(ctx,caption,-dx/2,dy/2+d*.065*z,d*.037*z,dx,p.accent);
    },'<text x="4" y="27" font-size="22" font-weight="900" fill="#263b48">FM</text><path stroke="#b65645" d="M6 32h31"/>',{noSrc:true});

  a10Effect('offgrid','typefx','基线局部错位','Selective Baseline Offset','intentional-misalignment',
    '在同一基线上排布一组短词，指定其中一项偏离，其余位置作为参照。',
    [r('shift','偏离距离',.22,-.42,.42,.01),r('pick','错位项',2,1,6),
     r('angle','错位转角',-12,-45,45),text('words','标签（用 | 分隔）','FORM | INDEX | STUDY'),
     color('ink','常规字',ink),color('accent','偏离项',accent)],
    (ctx,w,h,p,fx)=>{
      const words=parts(p.words,6),n=words.length;
      if(!n)return;
      const span=w*.83*a17Zoom(fx),cell=span/n,d=a10Short(w,h);
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.textBaseline='bottom';ctx.textAlign='center';ctx.strokeStyle=p.ink;
      ctx.beginPath();ctx.moveTo(-span/2,0);ctx.lineTo(span/2,0);ctx.stroke();
      words.forEach((word,j)=>{
        const selected=j===Math.min(n,p.pick)-1;
        ctx.save();ctx.translate(-span/2+(j+.5)*cell,selected?-h*p.shift:0);
        if(selected)ctx.rotate(a10Angle(p.angle));
        label(ctx,word,0,-d*.014,d*.124,cell*.9,selected?p.accent:p.ink,'sans-serif');ctx.restore();
      });
    },'<path stroke="#263b48" d="M4 25h44"/><path fill="#263b48" d="M6 17h10v6H6zm30 0h10v6H36z"/><path fill="#b65645" d="M19 9l11-3 2 6-11 3z"/>',{noSrc:true});

  a10Effect('ruleset','layout','粗细线分组','Rules and Hierarchy','rules-as-structure',
    '用主色条标出标题，再用较细分隔线对齐下方栏目。',
    [r('weight','主色条厚度',.035,.006,.12,.001),r('gap','栏目间距',.11,.05,.17,.005),
     text('title','标题','FORM INDEX'),text('rows','栏目（用 | 分隔）','IMAGE | STRUCTURE | TEXT'),
     color('ink','文字与细线',ink),color('accent','主色条',accent)],
    (ctx,w,h,p,fx)=>{
      const rows=parts(p.rows,5),x=w*(.14+fx.ox),y=h*(.23+fx.oy),span=w*.72*a17Zoom(fx),d=a10Short(w,h);
      ctx.fillStyle=p.accent;ctx.fillRect(x,y,span,d*p.weight);
      ctx.textBaseline='top';
      label(ctx,a17TextValue(p.title),x,y+d*(p.weight+.025),d*.12,span,p.ink,'sans-serif');
      const first=y+d*(p.weight+.18);
      rows.forEach((word,i)=>{
        const v=first+i*h*p.gap;
        ctx.fillStyle=p.ink;ctx.fillRect(x,v,span,Math.max(1,d*.002));
        label(ctx,word,x,v+d*.016,d*.045,span,p.ink);
      });
    },'<path fill="#b65645" d="M6 7h40v5H6z"/><path stroke="#263b48" d="M6 18h26m-26 7h40M6 31h40"/>',{noSrc:true});

  a10Effect('windowplanes','layout','倾斜窗口层叠','Tilted Window Stack','digital-vista-flip3d',
    '把照片重复到统一倾斜的窗口面，随层深递减。可调层数与视角。',
    [r('count','窗口数量',4,2,7),r('angle','倾斜角度',17,-38,38),
     r('spread','层间错距',.12,.04,.2,.005),color('paper','背景',ink),color('edge','窗边色','#d1ced1')],
    (ctx,w,h,p,fx)=>{
      const image=a10Copy(ctx,w,h),d=a10Short(w,h),spread=d*p.spread, z=a17Zoom(fx);
      ctx.clearRect(0,0,w,h);ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      for(let i=p.count-1;i>=0;i--){
        const scale=(1-i*.08)*z,fw=w*.63*scale,fh=h*.49*scale;
        const offset=(i-(p.count-1)/2)*spread;
        ctx.save();ctx.translate(w*(.5+fx.ox)+offset,h*(.5+fx.oy)-offset*.47);
        ctx.transform(1,Math.tan(a10Angle(p.angle)),0,1,0,0);
        ctx.globalAlpha=1-i*.067;
        const border=Math.max(1,d*.012*scale),header=border*3;
        ctx.fillStyle=p.edge;ctx.fillRect(-fw/2-border,-fh/2-header,fw+border*2,fh+header+border);
        a17Cover(ctx,image,-fw/2,-fh/2,fw,fh);
        ctx.restore();
      }
      image.width=image.height=0;
    },'<g fill="#58717e" stroke="#e8e4d9"><path d="M21 7l24 6v18l-24-6z"/><path d="M15 7l24 6v18l-24-6z"/><path d="M7 7l24 6v18L7 25z"/></g>',{layerOnly:true});

  a10Effect('cropsequence','layout','连续分格取景','Sequential Crop Panels','sequential-panels',
    '沿同一照片平移和缩放取景，形成带序号的连续分格。',
    [r('count','画格数',3,2,6),r('travel','取景位移',.7,0,1,.01),r('zoom','末格放大',1.5,1,3,.01),
     choice('axis','阅读方向','y',[['x','横向'],['y','纵向']]),color('paper','页底',paper),color('ink','编号',ink)],
    (ctx,w,h,p)=>{
      const image=a10Copy(ctx,w,h),d=a10Short(w,h),margin=d*.07,gap=d*.025;
      const horizontal=p.axis==='x',available=(horizontal?w:h)-2*margin;
      const length=(available-gap*(p.count-1))/p.count;
      if(length<=0){image.width=image.height=0;return;}
      const cw=horizontal?length:w-2*margin,ch=horizontal?h-2*margin:length;
      ctx.clearRect(0,0,w,h);ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      ctx.textBaseline='top';
      for(let i=0;i<p.count;i++){
        const t=i/(p.count-1),travel=(.5+(t-.5)*p.travel),z=1+(p.zoom-1)*t;
        const x=margin+(horizontal?i*(length+gap):0),y=margin+(horizontal?0:i*(length+gap));
        const ratio=Math.max(cw/w,ch/h)*z,sw=cw/ratio,sh=ch/ratio;
        const sx=(w-sw)*(horizontal?travel:.5),sy=(h-sh)*(horizontal?.5:travel);
        ctx.drawImage(image,sx,sy,sw,sh,x,y,cw,ch);
        ctx.fillStyle=p.paper;ctx.fillRect(x,y,d*.12,d*.064);
        label(ctx,String(i+1).padStart(2,'0'),x+d*.018,y+d*.008,d*.041,d*.085,p.ink);
      }
      image.width=image.height=0;
    },'<path fill="#536f7a" d="M4 8h13v22H4zm15 0h14v22H19zm16 0h13v22H35z"/><path stroke="#ead1a5" d="M5 13h5m10 0h5m11 0h5"/>',{layerOnly:true});

  a10Effect('foldstaples','layout','骑马订中缝','Saddle Stitch Centre Fold','saddle-stitching',
    '在页面中央叠加折缝明暗和订钉。可调整订钉间距、数量和纸缝宽度。',
    [r('width','折缝半宽',.035,.008,.12,.001),r('count','订钉数',2,1,4),
     r('span','订钉跨度',.54,.15,.8,.01),r('shade','阴影浓度',.55,0,.86,.01),
     color('metal','订钉颜色','#c7b99c')],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h),x=w*(.5+fx.ox),wide=d*p.width;
      const g=ctx.createLinearGradient(x-wide,0,x+wide,0);
      g.addColorStop(0,'transparent');g.addColorStop(.49,a10Rgba('#20151b',p.shade));
      g.addColorStop(.55,a10Rgba('#fff4e5',p.shade*.52));g.addColorStop(1,'transparent');
      ctx.fillStyle=g;ctx.fillRect(x-wide,0,wide*2,h);
      ctx.lineCap='round';
      for(let i=0;i<p.count;i++){
        const t=p.count===1?0:i/(p.count-1)-.5;
        const y=h*(.5+t*p.span+fx.oy),length=d*.055;
        ctx.strokeStyle='#312a34';ctx.lineWidth=Math.max(1,d*.009);
        ctx.beginPath();ctx.moveTo(x,y-length/2);ctx.lineTo(x,y+length/2);ctx.stroke();
        ctx.strokeStyle=p.metal;ctx.lineWidth=Math.max(1,d*.0035);
        ctx.beginPath();ctx.moveTo(x-d*.0015,y-length*.4);ctx.lineTo(x-d*.0015,y+length*.4);ctx.stroke();
      }
    },'<rect x="5" y="5" width="42" height="28" fill="#f3dfbf"/><path stroke="#6e625a" d="M26 5v28"/><path stroke="#342c31" stroke-width="2" d="M26 10v5m0 8v5"/>',{noSrc:true});

  a10Effect('weatherform','ornament','风温参数标记','Weather-driven Mark','systems-nordkyn-weather-logo',
    '让输入的风向、风速和气温驱动相同的几何骨架，标记下方显示原值。',
    [r('wind','风向角度',65,0,359),r('speed','风速 m/s',12,0,40),r('temp','气温 °C',4,-35,38),
     color('cold','低温色','#357f9c'),color('warm','高温色','#d16443'),color('ink','标注色',ink)],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h)*a17Zoom(fx),rad=d*.26,t=clamp((p.temp+35)/73,0,1);
      const a=hex2rgb(p.cold),b=hex2rgb(p.warm);
      const fill='rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
      ctx.translate(w*(.5+fx.ox),h*(.47+fx.oy));
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.003);ctx.beginPath();ctx.arc(0,0,rad*1.36,0,tau);ctx.stroke();
      ctx.save();ctx.rotate(a10Angle(p.wind));
      const speed=p.speed/40;
      a10Path(ctx,[[0,-rad*(.83+speed*.46)],[rad*.63,-rad*.22],[rad*.43,rad*.64],[0,rad*.83],[-rad*.43,rad*.64],[-rad*.63,-rad*.22]],true);
      ctx.fillStyle=fill;ctx.fill();ctx.restore();
      ctx.textAlign='center';ctx.textBaseline='middle';
      label(ctx,p.temp+'°C  /  '+p.wind+'°  /  '+p.speed+' m/s',0,rad*1.68,d*.053,w*.9,p.ink);
    },'<circle cx="26" cy="16" r="12" fill="none" stroke="#263b48"/><path fill="#357f9c" d="M26 5l9 8-4 10-10 2-5-8z"/><path stroke="#263b48" d="M13 32h26"/>',{noSrc:true});

  a10Effect('forecrop','layout','前景跨框截切','Oversized Foreground Crop','cropped-foreground',
    '从照片取局部放大到靠近画幅边缘的位置，借遮挡突出与后方原图的尺度差。',
    [r('zoom','局部放大',2.2,1,5,.05),r('focus','取样中心 X',.55,0,1,.005),
     r('vertical','取样中心 Y',.37,0,1,.005),r('reach','伸入画面的宽度',.44,.16,.75,.005),
     choice('side','出框边','left',[['left','左'],['right','右']]),
     choice('edge','截切边缘','arc',[['arc','弧切'],['straight','直切']])],
    (ctx,w,h,p,fx)=>{
      const image=a10Copy(ctx,w,h),left=p.side==='left',dw=w*p.reach,dh=h*.82;
      const x=(left?0:w-dw)+w*fx.ox,y=h*.09+h*fx.oy;
      const ratio=Math.max(dw/w,dh/h)*p.zoom,sw=dw/ratio,sh=dh/ratio;
      ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();
      if(p.edge==='arc'){
        const outer=left?x:x+dw,inner=left?x+dw:x;
        ctx.moveTo(outer,y);ctx.lineTo(outer,y+dh);
        ctx.bezierCurveTo(inner,y+dh,inner,y,outer,y);ctx.closePath();
      }else ctx.rect(x,y,dw,dh);
      ctx.clip();
      ctx.drawImage(image,(w-sw)*p.focus,(h-sh)*p.vertical,sw,sh,x,y,dw,dh);
      ctx.restore();image.width=image.height=0;
    },'<path fill="#7e9797" d="M4 5h44v28H4z"/><path fill="#354e5b" d="M4 5Q41 19 4 33z"/><circle cx="39" cy="21" r="4" fill="#f1dfba"/>',{layerOnly:true});

  a10Effect('navquadrants','layout','四格结构排版','Four-part Editorial Navigation','digital-56-structural-homepage',
    '用一条共同横线和纵向分割组织四区，直接在区块中填写标签。',
    [r('split','纵线位置',.52,.23,.77,.005),r('rise','横线位置',.57,.22,.78,.005),
     text('labels','区块文字（用 | 分隔）','WORK | INDEX | INFO | CONTACT'),
     color('ink','线条与字',ink),color('accent','页眉',accent)],
    (ctx,w,h,p,fx)=>{
      const d=a10Short(w,h),m=d*.1,x=m+w*fx.ox,y=m+h*fx.oy,ew=w-2*m,eh=h-2*m;
      const a=ew*p.split,b=eh*p.rise;
      ctx.lineWidth=Math.max(1,d*.004);ctx.strokeStyle=p.ink;
      ctx.strokeRect(x,y,ew,eh);
      ctx.beginPath();ctx.moveTo(x+a,y);ctx.lineTo(x+a,y+eh);
      ctx.moveTo(x,y+b);ctx.lineTo(x+ew,y+b);ctx.stroke();
      const names=parts(p.labels,4);
      ctx.textBaseline='top';
      names.forEach((name,i)=>{
        const right=i%2,lower=i>=2;
        label(ctx,name,x+(right?a:0)+m*.25,y+(lower?b:0)+m*.27,d*.074,(right?ew-a:a)-m*.5,lower?p.ink:p.accent,'sans-serif');
      });
    },'<path fill="none" stroke="#263b48" d="M5 5h42v28H5zm0 15h42M27 5v28"/><path stroke="#b65645" stroke-width="2" d="M8 10h11m12 0h10"/>',{noSrc:true});
}

