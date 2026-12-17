/* A10 finishers cover surface wear, metal, and free-form graphic elements. */
{
  const r=a9Range,color=a10Color,overlay={noSrc:true};
  a10Effect('fibermask','mask','纤维剥落','FIBER MASK','texture-mask','用成束方向性细线削弱局部覆盖，做出磨损纸纤维',[
    r('count','划痕数量',115,10,420,1),r('length','划痕长度',.14,.025,.55,.005),r('angle','纤维方向',24,0,179,1),
    r('loss','剥落程度',.78,.04,1,.01),r('seed','种子',18,1,999,1)
  ],(ctx,w,h,p)=>{
    const random=a10Seed(p.seed),s=a10Short(w,h),angle=a10Angle(p.angle);
    ctx.save();ctx.globalCompositeOperation='destination-out';ctx.strokeStyle='#000';ctx.lineCap='round';
    for(let i=0;i<p.count;i++){
      const x=random()*w,y=random()*h,length=s*p.length*(.15+random()*.85);
      const a=angle+(random()-.5)*.65;
      ctx.lineWidth=Math.max(.6,s*(.001+random()*.008));ctx.globalAlpha=p.loss*(.28+random()*.72);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*length,y+Math.sin(a)*length);ctx.stroke();
    }
    ctx.restore();
  },'<path d="M0 0h52v38H0z" fill="#886957"/><path d="M1 4l18 8m-14 1 20 8m1-14 23 9m-37 9 19 8m4-14 15 7m-12 4 12 4" stroke="#e8e4d9" stroke-width="2"/>',{layerOnly:true});

  a10Effect('chrometype','typefx','镀铬字面','CHROME TYPE','chrome-shading','用亮带、反射地平线和暗带构造高反差金属字面',[
    a10Text('text','文字','CHROME'),r('size','字号',.39,.09,.79,.01),r('horizon','反射线',.51,.23,.77,.01),
    r('angle','反射倾角',-8,-40,40,1),color('sky','天空色','#a4c7dd'),color('ground','地面色','#bba48e')
  ],(ctx,w,h,p)=>{
    const label=Array.from(p.text).slice(0,26).join(''),s=a10Short(w,h),angle=a10Angle(p.angle);
    if(!label.trim())return;
    let size=s*p.size;
    ctx.save();ctx.font='900 '+size+'px sans-serif';
    const width=ctx.measureText(label).width;
    if(width>w*.9){size*=w*.9/width;ctx.font='900 '+size+'px sans-serif';}
    const extent=size*.46+Math.abs(Math.sin(angle))*Math.min(width,w*.9)/2;
    const dx=Math.sin(angle)*extent,dy=Math.cos(angle)*extent;
    const g=ctx.createLinearGradient(w/2-dx,h/2-dy,w/2+dx,h/2+dy);
    g.addColorStop(0,'#f2fbff');g.addColorStop(p.horizon*.60,p.sky);
    g.addColorStop(p.horizon,'#efffff');g.addColorStop(Math.min(.89,p.horizon+.018),'#273745');
    g.addColorStop(p.horizon+(1-p.horizon)*.52,p.ground);g.addColorStop(1,'#fff2d7');
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='#283746';ctx.lineWidth=Math.max(.7,size*.032);ctx.strokeText(label,w/2,h/2);
    ctx.fillStyle=g;ctx.fillText(label,w/2,h/2);
    ctx.restore();
  },'<path d="M9 5h34v8H20v4h18v7H20v4h23v6H9z" fill="#4d5965"/><path d="M10 6h32v6H20v5H10z" fill="#b8d3de"/><path d="M10 25h9v4h23v4H10z" fill="#cbbca0"/>',overlay);

  a10Effect('spiral','ornament','递进螺旋','PROGRESSIVE SPIRAL','spiral-as-film-metaphor','连续螺旋从中心向外递进，可调间距、线宽与手性',[
    r('turns','圈数',6,1,22,1),r('curve','间距曲线',1.15,.45,2.5,.05),r('weight','线宽',.009,.002,.04,.001),
    r('angle','起始角',-42,-180,180,1),a10Select('hand','手性','cw',[['cw','顺时针'],['ccw','逆时针']]),color('ink','线色','#ded9ad')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),length=p.turns*64,turn=p.hand==='cw'?1:-1;
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.6,s*p.weight);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(w/2,h/2);
    for(let i=1;i<=length;i++){
      const t=i/length,radius=s*.47*Math.pow(t,p.curve),angle=a10Angle(p.angle)+t*Math.PI*2*p.turns*turn;
      ctx.lineTo(w/2+radius*Math.cos(angle),h/2+radius*Math.sin(angle));
    }
    ctx.stroke();ctx.restore();
  },'<path d="M26 19q7-3 7 4 0 7-10 6-13-2-12-13 3-14 16-13 19 2 17 21-2 15-19 13" fill="none" stroke="#4a6666" stroke-width="2.2"/>',overlay);

  a10Effect('biomorph','basic','仿生软形','BIOMORPHIC FORM','biomorphic-form','以可重复的软边瓣形组合出抽象有机色面',[
    r('lobes','瓣数',5,2,11,1),r('bend','轮廓起伏',.65,0,1,.01),r('scale','形体大小',.81,.12,.94,.01),
    r('seed','种子',37,1,999,1),color('core','中心色','#e8a174'),color('edge','边沿色','#76578d')
  ],(ctx,w,h,p)=>{
    const radius=a10Short(w,h)*p.scale*.48,random=a10Seed(p.seed),phase=random()*Math.PI*2;
    const cx=w/2,cy=h/2;
    const g=ctx.createRadialGradient(cx-radius*.25,cy-radius*.28,0,cx,cy,radius);
    g.addColorStop(0,p.core);g.addColorStop(1,p.edge);
    const points=Array.from({length:180},(_,i)=>{
      const a=i/180*Math.PI*2;
      const envelope=1-p.bend*(.13*(1+Math.sin(a*p.lobes+phase))+.08*(1+Math.sin(a*(p.lobes-1)-phase)));
      return [cx+Math.cos(a)*radius*envelope,cy+Math.sin(a)*radius*envelope];
    });
    ctx.save();ctx.fillStyle=g;a10Path(ctx,points,true);ctx.fill();ctx.restore();
  },'<path d="M8 24C1 16 7 5 17 7c6 1 5-5 11-5 9-1 9 9 15 11 9 4 5 18-3 18-6 0-8 5-14 5-7 0-7-6-12-6-4 0-5-1-6-6z" fill="#9c7590"/><path d="M9 15q5-8 11-3m8-4q6 1 9 7" fill="none" stroke="#dfa27d" stroke-width="2"/>',overlay);
}
