/* A20 image and print techniques. */
{
  const r=a17Range,c=a10Color,t=a10Text;
  function inkThumb(mark){return '<rect x="4" y="5" width="44" height="28" fill="#eadfc5"/>'+mark;}
  function gray(d,w,h){
    const l=new Uint8Array(w*h);
    for(let i=0;i<l.length;i++)l[i]=a17Luma(d[4*i],d[4*i+1],d[4*i+2]);
    return l;
  }

  a10Effect('copieredge','print','阈值复印黑边','Xerox Edge and Threshold','xerox-threshold-texture',
    '用局部亮度差加重黑边，再以二值曝光和固定纸噪点模拟多代复印。',
    [r('threshold','曝光阈值',.47,.15,.78,.01),r('edge','黑边增益',.85,0,2,.01),
     r('grain','纸噪点',.18,0,.6,.01),c('ink','黑墨','#272426'),c('paper','纸底','#ede2ca')],
    (ctx,w,h,p)=>{
      const f=ctx.getImageData(0,0,w,h),d=f.data,l=gray(d,w,h);
      const paper=hex2rgb(p.paper),ink=hex2rgb(p.ink);
      const gap=Math.max(1,Math.round(a10Short(w,h)*.004)),grainScale=720/Math.max(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const n=y*w+x,i=n*4;
        if(!d[i+3])continue;
        const a=clamp(x-gap,0,w-1),b=clamp(x+gap,0,w-1);
        const u=clamp(y-gap,0,h-1),v=clamp(y+gap,0,h-1);
        const edge=Math.abs(l[y*w+b]-l[y*w+a])+Math.abs(l[v*w+x]-l[u*w+x]);
        const hash=Math.imul(Math.floor(x*grainScale)+29,374761393)^Math.imul(Math.floor(y*grainScale)+11,668265263);
        const noise=(Math.imul(hash^(hash>>>13),1274126177)>>>0)/4294967296-.5;
        const selected=l[n]/255-p.edge*edge/510+noise*p.grain<p.threshold?ink:paper;
        d[i]=selected[0];d[i+1]=selected[1];d[i+2]=selected[2];
      }
      ctx.putImageData(f,0,0);
    },inkThumb('<path fill="#272426" d="M8 29L25 8l19 21z"/><path stroke="#eadfc5" stroke-dasharray="2 1" d="M15 22h28M10 28h33"/>'));

  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  a10Effect('risostencil','print','孔版双色网格','Two-stencil Dither','digital-stencil-printing',
    '把照片拆为亮度版与色差版，用有序阈值落墨，控制套版错位和两色交叠。',
    [r('cell','网格单点尺寸',.013,.004,.05,.001),r('offset','色版错位',.018,0,.1,.001),
     r('load','墨量',.85,.3,1,.01),c('a','明度版','#2c4973'),c('b','色差版','#ca6141'),c('paper','纸底','#f4e6c5')],
    (ctx,w,h,p,fx)=>{
      const f=ctx.getImageData(0,0,w,h),d=f.data,s=d.slice();
      const paper=hex2rgb(p.paper),ink=hex2rgb(p.a),accent=hex2rgb(p.b);
      const cell=Math.max(1,a10Short(w,h)*p.cell*a17Zoom(fx));
      const step=Math.round(a10Short(w,h)*p.offset),angle=a10Angle(fx.angle||0);
      const ca=Math.cos(angle)/cell,sa=Math.sin(angle)/cell;
      const gate=(x,y)=> (bayer[((Math.floor(y)&3)<<2)|(Math.floor(x)&3)]+.5)/16;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        if(!s[i+3])continue;
        const j=(clamp(y-step,0,h-1)*w+clamp(x+step,0,w-1))*4;
        const u=x*ca+y*sa,v=y*ca-x*sa;
        const first=1-a17Luma(s[i],s[i+1],s[i+2])/255>gate(u,v);
        const density=clamp(.45+(s[j]-s[j+2])/280-a17Luma(s[j],s[j+1],s[j+2])/680,0,1);
        const second=s[j+3]&&density>gate(u+1.25,v+1.5);
        for(let z=0;z<3;z++)d[i+z]=paper[z]*(first?1-p.load*(1-ink[z]/255):1)*(second?1-p.load*(1-accent[z]/255):1);
      }
      ctx.putImageData(f,0,0);
    },inkThumb('<path fill="#2c4973" d="M10 28l11-18 14 18z"/><path stroke="#ca6141" stroke-width="4" stroke-dasharray="2 2" d="M22 13h19M22 20h19M22 27h19"/>'),{nativeRotation:true});

  a10Effect('tonalmark','typefx','同色压印标记','Tone-on-tone Mark','tonal-performance-mark',
    '字标取用下方图像的色相，在字形区域轻微提亮或压暗，保留图上的纹理。',
    [r('lift','字面明暗偏移',.22,-.5,.5,.01),r('size','字标大小',.24,.055,.7,.005),t('title','字标','TONE')],
    (ctx,w,h,p,fx)=>{
      const frame=ctx.getImageData(0,0,w,h),mask=makeSurface(w,h),m=mask.getContext('2d');
      const title=a17TextValue(p.title,48);
      a17Font(m,title,a10Short(w,h)*p.size*a17Zoom(fx),w*.92,'sans-serif',900);
      m.textAlign='center';m.textBaseline='middle';m.fillText(title,w*(.5+fx.ox),h*(.5+fx.oy));
      const alpha=m.getImageData(0,0,w,h).data,d=frame.data;
      for(let i=0;i<d.length;i+=4){
        const a=Math.abs(p.lift)*alpha[i+3]/255;
        if(!d[i+3]||a===0)continue;
        const base=p.lift>0?255:0;
        for(let z=0;z<3;z++)d[i+z]+=(base-d[i+z])*a;
      }
      ctx.putImageData(frame,0,0);mask.width=mask.height=0;
    },inkThumb('<path fill="#466170" d="M7 8h38v22H7z"/><text x="13" y="24" font-size="13" font-weight="bold" fill="#7b949c">TON</text>'));

  a10Effect('brushgraft','layout','照片叠擦色笔触','Brush over Photograph','topic-joe-cruz-last-summer',
    '把不均匀的擦色笔触叠在照片局部，可调落笔方向、颜色和种子。',
    [r('count','笔触数',22,4,64),r('spread','分散范围',.31,.05,.65,.01),r('seed','随机种子',31,1,999),
     r('load','覆色强度',.66,.15,1,.01),c('a','主色','#f2ae49'),c('b','辅色','#bc3b63')],
    (ctx,w,h,p,fx)=>{
      const rand=a10Seed(p.seed),d=a10Short(w,h)*a17Zoom(fx),a=a10Angle(fx.angle||0)-.37;
      ctx.translate(w*(.36+fx.ox),h*(.58+fx.oy));ctx.rotate(a);
      ctx.globalCompositeOperation='multiply';ctx.lineCap='round';
      for(let i=0;i<p.count;i++){
        const x=(rand()-.5)*d*p.spread,y=(rand()-.5)*d*p.spread,len=d*(.04+.27*rand());
        ctx.strokeStyle=i%4===0?p.b:p.a;ctx.lineWidth=d*(.007+rand()*.025);ctx.globalAlpha=p.load*(.23+.77*rand());
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.36,y+(rand()-.5)*d*.04,x+len,y-d*.04);ctx.stroke();
      }
    },inkThumb('<path fill="#657d8b" d="M9 8h34v22H9z"/><path stroke="#f2ae49" stroke-width="4" d="M12 24l24-10m-20 14l24-10"/><path stroke="#bc3b63" stroke-width="3" d="M11 27l19-10"/>'),{nativeRotation:true});

  a10Effect('contactshade','print','感光物影试样','Contact Shadow Exposure','photogram',
    '在曝光纸上排布不同距离的遮光圆片。离纸越远，轮廓过渡越柔。',
    [r('count','遮光物数量',5,2,12),r('distance','离纸距离',.34,0,.9,.01),
     r('seed','布局种子',54,1,999),c('ink','曝光底色','#1d3751'),c('paper','遮光亮色','#e5e4cf')],
    (ctx,w,h,p,fx)=>{
      const rand=a10Seed(p.seed),d=a10Short(w,h)*a17Zoom(fx);
      ctx.fillStyle=p.ink;ctx.fillRect(0,0,w,h);
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      for(let i=0;i<p.count;i++){
        const angle=(i+(rand()-.5)*.55)*2*Math.PI/p.count;
        const reach=d*(.2+rand()*.12),rad=d*(.065+rand()*.085);
        const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach;
        const blur=p.distance*(.1+.8*i/(p.count-1));
        ctx.fillStyle=p.paper;
        if(blur>0){
          const gradient=ctx.createRadialGradient(x,y,rad*(1-blur),x,y,rad);
          gradient.addColorStop(0,p.paper);gradient.addColorStop(1,a10Rgba(p.paper,0));
          ctx.fillStyle=gradient;
        }
        ctx.beginPath();ctx.arc(x,y,rad,0,2*Math.PI);ctx.fill();
      }
    },'<rect x="3" y="4" width="46" height="30" fill="#1d3751"/><circle cx="20" cy="16" r="10" fill="#e5e4cf"/><circle cx="32" cy="22" r="9" fill="#e5e4cf" opacity=".63"/>',{noSrc:true});
}

