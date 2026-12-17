/* A10 image operations. CPU bounds depend on the current surface or a fixed cell count. */
{
  const r = a9Range, color = a10Color, select = a10Select;
  const flowThumb = '<path d="M0 9Q15 0 26 9t26 0M0 20q15-9 26 0t26 0M0 31q15-9 26 0t26 0" fill="none" stroke="#347788" stroke-width="3"/>';
  a10Effect('liquify','digit','局部液化','LIQUIFY','liquify-warp','围绕中心旋拧、膨胀或收缩，位移在半径边缘平滑归零',[
    r('cx','中心 X',.5,0,1,.01),r('cy','中心 Y',.48,0,1,.01),r('radius','作用半径',.4,.04,.8,.01),r('twist','旋拧角度',160,-720,720,5),r('bulge','膨胀／收缩',0,-1,1,.01)
  ],(ctx,w,h,p)=>{
    if(!p.twist&&!p.bulge)return;
    const cx=p.cx*w,cy=p.cy*h,radius=p.radius*a10Short(w,h);
    const x0=Math.max(0,Math.floor(cx-radius)),y0=Math.max(0,Math.floor(cy-radius));
    const width=Math.min(w,Math.ceil(cx+radius))-x0,height=Math.min(h,Math.ceil(cy+radius))-y0;
    const pixels=ctx.getImageData(x0,y0,width,height),src=pixels.data.slice();
    const twist=a10Angle(p.twist);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const dx=x+x0-cx,dy=y+y0-cy,d=(dx*dx+dy*dy)/(radius*radius);
      if(d>=1)continue;
      const fade=(1-d)*(1-d),angle=-twist*fade;
      const c=Math.cos(angle),s=Math.sin(angle),scale=1-.55*(p.bulge||0)*fade;
      const sx=clamp(Math.round(cx-x0+(dx*c-dy*s)*scale),0,width-1);
      const sy=clamp(Math.round(cy-y0+(dx*s+dy*c)*scale),0,height-1);
      const from=(sy*width+sx)*4,to=(y*width+x)*4;
      for(let channel=0;channel<4;channel++)pixels.data[to+channel]=src[from+channel];
    }
    ctx.putImageData(pixels,x0,y0);
  },'<circle cx="26" cy="19" r="14" fill="#4e8190"/><path d="M26 6C44 12 32 34 18 26S20 8 30 18s-10 12-10 4" fill="none" stroke="#e9ebdc" stroke-width="2"/>');

  a10Effect('waveshift','digit','波形位移','WAVE DISPLACE','displacement-mapping','以正弦位移场推动图像条带，可选方向、周期和边缘方式',[
    r('amplitude','位移幅度',.043,0,.25,.001),r('waves','周期数',3,1,20,1),r('phase','相位',0,0,360,1),
    select('axis','方向','x',[['x','水平'],['y','垂直']]),select('edge','边缘','wrap',[['wrap','环绕'],['clear','透明']])
  ],(ctx,w,h,p)=>{
    if(!p.amplitude)return;
    const source=a10Copy(ctx,w,h),vertical=p.axis==='y',length=vertical?h:w,cross=vertical?w:h;
    const step=Math.max(1,Math.floor(cross/900)),amplitude=p.amplitude*a10Short(w,h);
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<cross;i+=step){
      const band=Math.min(step,cross-i);
      const shift=Math.round(amplitude*Math.sin((i/cross)*p.waves*Math.PI*2+a10Angle(p.phase)));
      for(const offset of p.edge==='wrap'?[shift,shift-length,shift+length]:[shift]){
        if(vertical)ctx.drawImage(source,i,0,band,h,i,offset,band,h);
        else ctx.drawImage(source,0,i,w,band,offset,i,w,band);
      }
    }
  },flowThumb,{layerOnly:true});

  a10Effect('rowglitch','digit','断带故障','BAND GLITCH','databending','固定随机种子重排水平数据带，生成可复现的断层',[
    r('bands','断带数量',18,2,72,1),r('amount','错位范围',.16,0,.8,.01),r('density','受损比例',.62,0,1,.01),r('seed','种子',21,1,999,1)
  ],(ctx,w,h,p)=>{
    const source=a10Copy(ctx,w,h),random=a10Seed(p.seed),bands=Math.min(h,Math.round(p.bands));
    for(let i=0;i<bands;i++){
      if(random()>=p.density)continue;
      const y=Math.floor(i*h/bands),end=Math.floor((i+1)*h/bands),height=end-y;
      const shift=Math.round((random()*2-1)*w*p.amount);
      if(!shift)continue;
      ctx.clearRect(0,y,w,height);
      ctx.drawImage(source,0,y,w,height,shift,y,w,height);
      ctx.drawImage(source,0,y,w,height,shift+(shift>0?-w:w),y,w,height);
    }
  },'<path d="M0 6h42v7H0zm12 10h40v6H12zM0 25h34v7H0z" fill="#537e85"/><path d="M24 8h28v3H24zM0 18h16v3H0zM30 27h22v3H30z" fill="#d26858"/>',{layerOnly:true});

  a10Effect('codecblocks','digit','压缩块伪影','CODEC BLOCKS','compression-artifacts','以块内均值压低细节和色度，再粗量化亮度残差',[
    r('blocks','短边块数',34,6,100,1),r('loss','细节损失',.56,0,1,.01),r('quant','量化强度',.36,0,1,.01)
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data;
    const block=Math.max(2,Math.round(a10Short(w,h)/p.blocks));
    const q=1+Math.round(63*p.quant);
    for(let top=0;top<h;top+=block)for(let left=0;left<w;left+=block){
      const bottom=Math.min(h,top+block),right=Math.min(w,left+block);
      let r=0,g=0,b=0,weight=0;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        const i=(y*w+x)*4,a=d[i+3];
        r+=d[i]*a;g+=d[i+1]*a;b+=d[i+2]*a;weight+=a;
      }
      if(!weight)continue;
      r/=weight;g/=weight;b/=weight;
      const luma=.299*r+.587*g+.114*b;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        const i=(y*w+x)*4;
        if(!d[i+3])continue;
        const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2];
        const residual=Math.round((lum-luma)*(1-p.loss)/q)*q;
        d[i]+=p.loss*(r+residual-d[i]);
        d[i+1]+=p.loss*(g+residual-d[i+1]);
        d[i+2]+=p.loss*(b+residual-d[i+2]);
      }
    }
    ctx.putImageData(image,0,0);
  },'<path d="M0 0h19v15H0zm20 0h32v15H20zM0 16h30v22H0zm31 0h21v22H31z" fill="#627a85"/><path d="M6 20h9v9H6zm27-13h13v8H33zm1 21h18v10H34z" fill="#bb8b66"/>');

  a10Effect('frostpanel','digit','局部磨砂玻璃','FROSTED PANEL','frosted-glass-layering','在圆角窗口内模糊并染色，边缘留一圈亮线',[
    r('cx','中心 X',.5,0,1,.01),r('cy','中心 Y',.52,0,1,.01),r('width','面板宽',.78,.1,1,.01),r('height','面板高',.35,.1,1,.01),
    r('blur','模糊',.025,.001,.08,.001),r('tint','雾色浓度',.32,0,1,.01),color('glass','雾色','#e0ecf7')
  ],(ctx,w,h,p)=>{
    const source=a10Copy(ctx,w,h),s=a10Short(w,h);
    const width=w*p.width,height=h*p.height;
    const shape=new Path2D();
    shape.roundRect(w*p.cx-width/2,h*p.cy-height/2,width,height,s*.025);
    ctx.save();
    ctx.clip(shape);
    ctx.globalCompositeOperation='source-atop';
    ctx.filter='blur('+Math.max(.5,s*p.blur)+'px)';
    ctx.drawImage(source,0,0);
    ctx.filter='none';
    ctx.fillStyle=a10Rgba(p.glass,p.tint);
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#ffffffa0';
    ctx.lineWidth=Math.max(1,s*.006);
    ctx.stroke(shape);
    ctx.restore();
  },'<path d="M0 0h52v38H0z" fill="#557c8d"/><path d="M0 32L20 4l24 34z" fill="#c68969"/><rect x="7" y="10" width="38" height="20" rx="4" fill="#d9f1fa" fill-opacity=".72" stroke="#fff"/>');

  a10Effect('watermirror','digit','镜面倒影','FADED REFLECTION','reflection-compositing','沿水平线翻转上方图像，下方倒影逐渐淡出',[
    r('horizon','镜线高度',.59,.15,.9,.01),r('stretch','纵向拉伸',.8,.2,2,.01),r('strength','倒影强度',.68,.05,1,.01),
    r('ripple','横向波纹',.017,0,.08,.001),r('waves','波纹数',6,1,18,1),r('fade','淡出曲线',1,.2,4,.05)
  ],(ctx,w,h,p)=>{
    const source=a10Copy(ctx,w,h),axis=Math.max(1,Math.min(h,Math.round(h*p.horizon)));
    const span=Math.min(h-axis,Math.floor(axis*p.stretch));
    if(span<=0)return;
    ctx.clearRect(0,axis,w,h-axis);
    ctx.save();
    const step=Math.max(1,Math.floor(span/460));
    for(let i=0;i<span;i+=step){
      const y=Math.max(0,axis-1-Math.floor(i/p.stretch)),depth=i/span;
      const dx=Math.sin(depth*p.waves*Math.PI*2)*w*p.ripple*depth;
      ctx.globalAlpha=p.strength*(1-depth)**(p.fade??1);
      ctx.drawImage(source,0,y,w,1,dx,axis+i,w,Math.min(step,span-i));
    }
    ctx.restore();
  },'<path d="M0 18l13-12 11 7 12-10 16 15z" fill="#2f7071"/><path d="M0 21l13 11 11-6 12 10 16-15z" fill="#83a4a0"/><path d="M0 20h52" stroke="#254e50"/>',{layerOnly:true});

  a10Effect('dissolve','mask','颗粒溶解','GRAIN DISSOLVE','dissolve-transition','沿指定方向逐格剥落透明像素，以种子固定颗粒分布',[
    r('amount','溶解进度',.49,0,1,.01),r('cells','短边格数',80,8,160,1),r('soft','过渡离散度',.37,0,1,.01),r('seed','种子',7,1,999,1),
    select('axis','方向','x',[['x','左向右'],['y','上向下']])
  ],(ctx,w,h,p)=>{
    if(p.amount<=0)return;
    if(p.amount>=1){ctx.clearRect(0,0,w,h);return;}
    const cell=Math.round(a10Cell(w,h,p.cells)),random=a10Seed(p.seed);
    for(let y=0;y<h;y+=cell)for(let x=0;x<w;x+=cell){
      const at=p.axis==='x'?x/w:y/h;
      const threshold=at*(1-p.soft)+random()*p.soft;
      if(threshold<p.amount)ctx.clearRect(x,y,cell,cell);
    }
  },'<path d="M28 5h19v28H28zM19 8h6v6h-6zm0 14h6v7h-6zm-9-8h5v5h-5zm2 17h5v4h-5zM3 22h4v4H3z" fill="#a55554"/>',{layerOnly:true});

  a10Effect('alphabevel','digit','倒角浮雕','ALPHA BEVEL','digital-bevel','在已有不透明边缘内侧生成受光与背光，给图形加倒角',[
    r('size','倒角宽度',.025,.003,.15,.001),r('angle','光向',45,0,359,1),r('depth','明暗强度',.72,0,1,.01)
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data;
    const span=a10Short(w,h)*p.size,angle=a10Angle(p.angle);
    const dx=Math.round(Math.cos(angle)*span),dy=Math.round(Math.sin(angle)*span);
    function alpha(x,y){
      return x>=0&&x<w&&y>=0&&y<h?d[(y*w+x)*4+3]:0;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(!d[i+3])continue;
      const shade=(alpha(x+dx,y+dy)-alpha(x-dx,y-dy))/255*p.depth;
      const target=shade>0?255:0,mix=Math.abs(shade);
      for(let ch=0;ch<3;ch++)d[i+ch]+=(target-d[i+ch])*mix;
    }
    ctx.putImageData(image,0,0);
  },'<path d="M7 6h38v26H7z" fill="#bcc5ac"/><path d="M7 6h38l-5 5H12v16l-5 5z" fill="#f7f6dd"/><path d="M45 6v26H7l5-5h28V11z" fill="#637264"/>');

  a10Effect('reliefmesh','digit','图像起伏网线','RELIEF WIREFRAME','wireframe-surface-overlay','用低分辨率亮度取样抬升二维网线，可保留照片或只看线框',[
    r('rows','横线数',15,4,48,1),r('cols','纵线数',12,4,48,1),r('height','起伏高度',.055,0,.24,.005),
    r('stroke','线宽',.0025,.0006,.015,.0005),color('ink','网线颜色','#50e7ca'),select('back','底图','photo',[['photo','保留'],['none','仅网线']])
  ],(ctx,w,h,p)=>{
    const cols=Math.round(p.cols),rows=Math.round(p.rows),tiny=makeSurface(cols,rows);
    const sample=tiny.getContext('2d',{willReadFrequently:true});
    sample.drawImage(ctx.canvas,0,0,cols,rows);
    const d=sample.getImageData(0,0,cols,rows).data,s=a10Short(w,h);
    if(p.back==='none')ctx.clearRect(0,0,w,h);
    const points=Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>{
      const i=(y*cols+x)*4,light=(d[i]+d[i+1]+d[i+2])*d[i+3]/195075;
      return [(.04+.92*x/(cols-1))*w,(.12+.82*y/(rows-1))*h-light*s*p.height];
    }));
    ctx.save();
    ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.5,s*p.stroke);
    for(const row of points){a10Path(ctx,row);ctx.stroke();}
    for(let x=0;x<cols;x++){a10Path(ctx,points.map(row=>row[x]));ctx.stroke();}
    ctx.restore();
  },'<path d="M0 0h52v38H0z" fill="#243b47"/><path d="M3 30l11-9 12 4 11-14 12 8M3 20l11-9 12 4 11-9 12 7M3 30V20m11 1V11m12 14V15m11-4V6m12 13v-6" fill="none" stroke="#66d6c2" stroke-width="1.6"/>',{layerOnly:true});
}
