/* Image-derived plots, print treatments and optical textures. */
{
  const fx = a10Effect, color = a10Color, select = a10Select;
  const range = (k, lb, d, min, max, st) => ({k, lb, d, min, max, st, t:'range'});
  const ink = color('ink','线色','#28464e');
  const paper = color('paper','纸色','#eee9dd');
  const plotThumb = '<path d="M2 28L9 22L15 24L24 8L31 19L37 13L50 24" fill="none" stroke="#28464e" stroke-width="2"/>';
  const maskThumb = '<path d="M0 38L52 0V38Z" fill="#416b82"/><circle cx="31" cy="16" r="10" fill="#d0a369"/>';
  const luminance = (d,i) => (d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722)/255;

  fx('isolines','layout','等值线图谱','ISOLINES','contour-line',
    '在平滑的明度或程序地形中提取多级等值线，区分主线与细线',[
    select('source','高度场','image',[['image','图片明度'],['terrain','程序地形']]),
    range('levels','线级数',12,3,34,1),range('smooth','平滑',.018,0,.09,.001),
    range('major','主线间隔',4,2,8,1),range('weight','线宽',.0012,.0003,.009,.0001),
    select('bg','底层','keep',[['keep','保留底图'],['paper','纸底'],['clear','透明']]),ink,paper
  ],(ctx,w,h,p)=>{
    const resolution=Math.min(1,180/Math.max(w,h));
    const cols=Math.max(2,Math.round(w*resolution)), rows=Math.max(2,Math.round(h*resolution));
    const samples=makeSurface(cols,rows).getContext('2d',{willReadFrequently:true});
    const values=new Float32Array(cols*rows), valid=new Uint8Array(cols*rows);
    if(p.source==='image'){
      if(p.smooth) samples.filter='blur('+Math.min(cols,rows)*p.smooth+'px)';
      samples.drawImage(ctx.canvas,0,0,cols,rows);
      const d=samples.getImageData(0,0,cols,rows).data;
      for(let i=0;i<values.length;i++){values[i]=luminance(d,i*4);valid[i]=d[i*4+3]>80;}
    }else{
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const x=i/(cols-1),y=j/(rows-1);
        values[j*cols+i]=.47+.20*Math.sin(x*9+y*4)+.14*Math.sin(y*12-x*5)+.07*Math.cos(x*25+y*19);
        valid[j*cols+i]=1;
      }
    }
    if(p.bg!=='keep')ctx.clearRect(0,0,w,h);
    if(p.bg==='paper'){ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);}
    const dx=w/(cols-1), dy=h/(rows-1);
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineJoin='round';ctx.lineCap='round';
    for(let level=1;level<=p.levels;level++){
      const iso=level/(p.levels+1), main=level%p.major===0;
      ctx.globalAlpha=main?.95:.57;
      ctx.lineWidth=Math.max(.4,Math.min(w,h)*p.weight)*(main?1.95:1);
      ctx.beginPath();
      for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
        const i=y*cols+x, j=i+cols;
        if(!(valid[i]&&valid[i+1]&&valid[j]&&valid[j+1]))continue;
        const a=values[i],b=values[i+1],c=values[j+1],d=values[j];
        if(iso<=Math.min(a,b,c,d)||iso>Math.max(a,b,c,d))continue;
        const X=x*dx,Y=y*dy, points=[];
        if((a>=iso)!==(b>=iso))points.push([X+dx*(iso-a)/(b-a),Y]);
        if((b>=iso)!==(c>=iso))points.push([X+dx,Y+dy*(iso-b)/(c-b)]);
        if((c>=iso)!==(d>=iso))points.push([X+dx*(iso-d)/(c-d),Y+dy]);
        if((d>=iso)!==(a>=iso))points.push([X,Y+dy*(iso-a)/(d-a)]);
        if(points.length===2){ctx.moveTo(...points[0]);ctx.lineTo(...points[1]);}
        if(points.length===4){
          const turn=((a+b+c+d)*.25>=iso)===(a>=iso);
          ctx.moveTo(...points[0]);ctx.lineTo(...points[turn?1:3]);
          ctx.moveTo(...points[2]);ctx.lineTo(...points[turn?3:1]);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  },'<path d="M8 19c3-13 24-17 34-9s-1 19-10 22S6 29 8 19Zm7 0c3-8 16-12 23-6s0 13-7 15-18-2-16-9Zm7 0c3-4 9-6 12-2s-3 8-8 6-5-2-4-4Z" fill="none" stroke="#28464e"/>');

  fx('slitscan','digit','单轴像素拉伸','SLIT STRETCH','digital-pal-transition',
    '采一条窄带沿单轴铺开，混入原画以保留细节',[
    select('axis','方向','x',[['x','纵向拖伸'],['y','横向拖伸']]),
    range('sample','取样位置',.43,0,1,.005),range('band','取样带宽',.055,.004,.5,.002),
    range('mix','拉伸强度',.86,0,1,.01)
  ],(ctx,w,h,p)=>{
    const input=a10Copy(ctx,w,h), vertical=p.axis==='x', size=vertical?h:w;
    const band=Math.max(1,Math.round(size*p.band)), start=clamp(Math.round(size*p.sample-band/2),0,size-band);
    ctx.save();ctx.globalAlpha=p.mix;
    if(vertical)ctx.drawImage(input,0,start,w,band,0,0,w,h);
    else ctx.drawImage(input,start,0,band,h,0,0,w,h);
    ctx.restore();
  },'<path d="M3 0v38m4-38v38m5-38v38m3-38v38m6-38v38m8-38v38m4-38v38m7-38v38m3-38v38m5-38v38" stroke="#416b82" stroke-width="2"/>');

  fx('cyanprint','print','蓝晒','CYANOTYPE','cyanotype',
    '将明暗换成普鲁士蓝与曝光纸白，可叠加纸纹',[
    range('expose','曝光',.92,.35,2,.01),range('grain','纸纹',.07,0,.24,.005),
    color('blue','蓝印','#07395f'),paper
  ],(ctx,w,h,p)=>{
    const im=ctx.getImageData(0,0,w,h),d=im.data, blue=hex2rgb(p.blue), white=hex2rgb(p.paper);
    const scale=700/Math.max(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(!d[i+3])continue;
      const seed=Math.imul(Math.floor(x*scale)+1,374761393)^Math.imul(Math.floor(y*scale)+1,668265263);
      const noise=((Math.imul(seed^(seed>>>13),1274126177)>>>0)/4294967295-.5)*p.grain;
      const tone=clamp(Math.pow(luminance(d,i),p.expose)+noise,0,1);
      for(let c=0;c<3;c++)d[i+c]=blue[c]+(white[c]-blue[c])*tone;
    }
    ctx.putImageData(im,0,0);
  },maskThumb);

  fx('phosphorbloom','digit','高光辉光','HIGHLIGHT BLOOM','bloom','从亮部提取软阈值高光，再将模糊光晕回叠',[
    range('threshold','高光门槛',.62,.2,.97,.01),range('radius','光晕半径',.022,.002,.09,.001),
    range('gain','光晕强度',.78,0,1,.01),color('light','光色','#e9d5a5')
  ],(ctx,w,h,p)=>{
    const scale=Math.min(1,720/Math.max(w,h)), W=Math.max(1,Math.round(w*scale)), H=Math.max(1,Math.round(h*scale));
    const glow=makeSurface(W,H),g=glow.getContext('2d',{willReadFrequently:true});
    g.drawImage(ctx.canvas,0,0,W,H);
    const im=g.getImageData(0,0,W,H),d=im.data,c=hex2rgb(p.light);
    for(let i=0;i<d.length;i+=4){
      d[i+3]*=clamp((luminance(d,i)-p.threshold)/(1-p.threshold),0,1);
      d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];
    }
    g.putImageData(im,0,0);
    ctx.save();ctx.filter='blur('+Math.min(w,h)*p.radius+'px)';
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=p.gain;
    ctx.drawImage(glow,0,0,w,h);ctx.restore();
  },'<circle cx="26" cy="19" r="17" fill="#d7a558" opacity=".48"/><circle cx="26" cy="19" r="8" fill="#fff5d2"/>');

  fx('chromemetal','color','液态金属色阶','LIQUID METAL TONES','liquid-metal-surface','由明度生成冷暗部、镜面亮带和有色反光',[
    range('bands','反光频率',2.4,.4,5,.1),range('polish','反光锐度',3.2,1,9,.2),
    range('mix','强度',.82,0,1,.01),color('dark','暗部','#14262b'),color('light','亮部','#f7f4dd')
  ],(ctx,w,h,p)=>{
    const im=ctx.getImageData(0,0,w,h),d=im.data,a=hex2rgb(p.dark),b=hex2rgb(p.light);
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      const y=luminance(d,i), t=.13*y+.87*Math.pow(.5-.5*Math.cos(y*p.bands*Math.PI*2),p.polish);
      for(let c=0;c<3;c++)d[i+c]+=(a[c]+(b[c]-a[c])*t-d[i+c])*p.mix;
    }
    ctx.putImageData(im,0,0);
  },'<path d="M0 0h52v38H0z" fill="#253b42"/><path d="M0 28Q20 0 52 10M0 36Q21 10 52 17" stroke="#dcd9c7" fill="none" stroke-width="4"/>');

  fx('spotmap','print','专色分段','SPOT INKS','spot-color','用两道明度分界把图像分为三块专色',[
    range('low','暗部界线',.32,0,1,.01),range('high','亮部界线',.69,0,1,.01),
    color('lowInk','暗色','#182a44'),color('midInk','中色','#b45346'),color('highInk','亮色','#e9d7a3')
  ],(ctx,w,h,p)=>{
    const im=ctx.getImageData(0,0,w,h),d=im.data, inks=[p.lowInk,p.midInk,p.highInk].map(hex2rgb);
    const lo=Math.min(p.low,p.high),hi=Math.max(p.low,p.high);
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      const t=luminance(d,i), rgb=inks[t<lo?0:t<hi?1:2];
      d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];
    }
    ctx.putImageData(im,0,0);
  },maskThumb);

  fx('signalplot','layout','明度波形窗','LUMA WAVEFORM','visual-variable-encoding',
    '从图片一条横带提取区域平均与明度起伏，画成带刻度的波形窗',[
    range('sample','取样中心',.45,0,1,.005),range('height','取样带宽',.11,.01,.5,.005),
    range('gain','起伏强度',.82,.1,2,.01),range('density','采样数',128,24,240,1),ink
  ],(ctx,w,h,p)=>{
    const N=p.density, source=makeSurface(N,8).getContext('2d',{willReadFrequently:true});
    const band=Math.max(1,h*p.height);
    source.drawImage(ctx.canvas,0,clamp(h*p.sample-band/2,0,h-band),w,band,0,0,N,8);
    const data=source.getImageData(0,0,N,8).data;
    ctx.clearRect(0,0,w,h);
    const x=w*.085,y=h*.26,W=w*.83,H=h*.48,short=Math.min(w,h);
    ctx.save();ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.5,short*.0015);
    ctx.globalAlpha=.45;
    ctx.beginPath();ctx.rect(x,y,W,H);
    for(let i=1;i<16;i++){const a=x+W*i/16;ctx.moveTo(a,y);ctx.lineTo(a,y+H);}
    ctx.moveTo(x,y+H/2);ctx.lineTo(x+W,y+H/2);ctx.stroke();
    ctx.globalAlpha=1;ctx.beginPath();
    for(let i=0;i<N;i++){
      let mean=0,min=1,max=0;
      for(let j=0;j<8;j++){const l=luminance(data,(j*N+i)*4);mean+=l/8;min=Math.min(min,l);max=Math.max(max,l);}
      const sx=x+W*(i+.5)/N, center=y+H*(.5+(mean-.5)*.55);
      const amp=Math.min(H*.22,H*(.026+(max-min)*.36)*p.gain);
      ctx.moveTo(sx,center-amp);ctx.lineTo(sx,center+amp);
    }
    ctx.stroke();ctx.restore();
  },plotThumb,{layerOnly:true});

  fx('smallmultiples','layout','小多图切片','SMALL MULTIPLES','small-multiples',
    '把同一源图重复成多格，每格逐步改变取景；保留透明间距',[
    range('cols','列数',3,1,8,1),range('rows','行数',2,1,7,1),
    range('gap','格间距',.019,0,.085,.002),range('variation','取景变化',.32,0,.8,.01)
  ],(ctx,w,h,p)=>{
    const source=a10Copy(ctx,w,h), gap=Math.min(w,h)*p.gap;
    const W=w/p.cols,H=h/p.rows;
    ctx.clearRect(0,0,w,h);
    const tw=Math.max(1,W-gap),th=Math.max(1,H-gap),ratio=tw/th;
    for(let j=0;j<p.rows;j++)for(let i=0;i<p.cols;i++){
      const t=(j*p.cols+i)/Math.max(1,p.cols*p.rows-1);
      const sw=Math.min(w,h*ratio)*(1-t*p.variation),sh=sw/ratio;
      ctx.drawImage(source,(w-sw)*(.2+.6*t),(h-sh)*(.8-.6*t),sw,sh,i*W+gap/2,j*H+gap/2,tw,th);
    }
  },'<path d="M3 4h13v12H3zM20 4h13v12H20zM37 4h12v12H37zM3 21h13v12H3zM20 21h13v12H20zM37 21h12v12H37z" fill="#416b82"/>',{layerOnly:true});
}
