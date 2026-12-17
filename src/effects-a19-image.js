/* A19 techniques derived from the current image or composite. */
{
  const r=a17Range, color=a10Color, choice=a10Select;
  const paper='#f1e4ca', ink='#243846';

  function proof(ctx,w,h,p){
    const frame=ctx.getImageData(0,0,w,h),d=frame.data;
    const base=hex2rgb(p.paper);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(!d[i+3])continue;
      let c=1-d[i]/255,m=1-d[i+1]/255,n=1-d[i+2]/255;
      const k=Math.min(c,m,n)*p.black;
      c-=k;m-=k;n-=k;
      const sum=c+m+n+k;
      const scale=sum>p.limit?p.limit/sum:1;
      c*=scale;m*=scale;n*=scale;
      const dark=1-k*scale;
      if(p.view==='preview'){
        d[i]=base[0]*(1-c)*dark;
        d[i+1]=base[1]*(1-m)*dark;
        d[i+2]=base[2]*(1-n)*dark;
      }else{
        const amount=p.view==='c'?c:p.view==='m'?m:p.view==='y'?n:k*scale;
        for(let z=0;z<3;z++)d[i+z]=base[z]*(1-amount);
      }
    }
    ctx.putImageData(frame,0,0);
  }

  a10Effect('inkproof','print','CMYK 分色打样','CMYK Separation Proof','cmyk',
    '查看四张灰度色版或纸上合成，调节灰成分替代和总墨量。按 RGB 估算分色。',
    [r('black','灰成分替代',.82,0,1,.01),r('limit','总墨量上限',2.3,1,4,.01),
     choice('view','查看色版','k',[['preview','合成'],['c','青'],['m','品红'],['y','黄'],['k','黑']]),color('paper','纸色',paper)],
    proof,'<path fill="#2a9aaf" d="M6 7h20v12H6z"/><path fill="#b04a7a" d="M26 7h20v12H26z"/><path fill="#cfa32c" d="M6 19h20v12H6z"/><path fill="#243846" d="M26 19h20v12H26z"/>');

  a10Effect('reliefplates','print','木版三色套印','Three-block Colour Print','colour-woodblock',
    '由冷暖差和明度导出三张硬边色版，让深版、暖版和冷版分别定位。',
    [r('offset','套准距离',.025,0,.12,.001),r('threshold','深版阈值',.34,.14,.74,.01),
     r('coverage','色版墨量',.76,.25,1,.01),color('key','深版','#313349'),
     color('warm','暖版','#cb6342'),color('cool','冷版','#438b93'),color('paper','纸色',paper)],
    (ctx,w,h,p,fx)=>{
      const frame=ctx.getImageData(0,0,w,h),data=frame.data,src=data.slice();
      const angle=a10Angle(fx.angle||0),offset=a10Short(w,h)*p.offset*a17Zoom(fx);
      const dx=Math.round(offset*Math.cos(angle)),dy=Math.round(offset*Math.sin(angle));
      const key=hex2rgb(p.key),warm=hex2rgb(p.warm),cool=hex2rgb(p.cool),base=hex2rgb(p.paper);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        if(!src[i+3])continue;
        const a=(clamp(y-dy,0,h-1)*w+clamp(x-dx,0,w-1))*4;
        const b=(clamp(y+dy,0,h-1)*w+clamp(x+dx,0,w-1))*4;
        const dark=a17Luma(src[i],src[i+1],src[i+2])/255<p.threshold;
        const hot=src[a+3]>0 && src[a]-src[a+2]>-9 && src[a+1]<221;
        const cold=src[b+3]>0 && src[b+2]-src[b]>-9 && src[b+1]<196;
        for(let z=0;z<3;z++){
          const m=dark?1-p.coverage*(1-key[z]/255):1;
          const u=hot?1-p.coverage*(1-warm[z]/255):1;
          const v=cold?1-p.coverage*(1-cool[z]/255):1;
          data[i+z]=base[z]*m*u*v;
        }
      }
      ctx.putImageData(frame,0,0);
    },'<path fill="#c36442" d="M5 30L13 6l19 12-5 14z"/><path fill="#438b93" d="M18 29l9-22 19 7-5 18z" opacity=".8"/><path fill="#313349" d="M17 26l7-11 10 12-7 5z"/>',{nativeRotation:true});

  a10Effect('inkoverlap','print','双墨叠印试样','Overprint Swatches','overprint',
    '用两张几何色版比较叠墨与挖空，两版相交处的颜色随墨量改变。',
    [r('offset','色版距离',.29,.05,.7,.01),r('load','墨量',.9,.3,1,.01),
     choice('join','交叠方式','multiply',[['multiply','叠印'],['knockout','挖空']]),
     color('plateA','第一版','#b94e5d'),color('plateB','第二版','#38848b'),color('paper','纸色',paper)],
    (ctx,w,h,p,fx)=>{
      ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
      const d=a10Short(w,h)*a17Zoom(fx), gap=d*p.offset;
      ctx.translate(w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.globalAlpha=p.load;
      ctx.globalCompositeOperation='multiply';
      ctx.fillStyle=p.plateA;
      ctx.beginPath();ctx.arc(-gap/2,0,d*.27,0,2*Math.PI);ctx.fill();
      ctx.beginPath();ctx.roundRect(gap/2-d*.25,-d*.23,d*.5,d*.46,d*.07);
      if(p.join==='knockout'){
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
        ctx.fillStyle=p.paper;ctx.fill();
        ctx.globalAlpha=p.load;ctx.globalCompositeOperation='multiply';
      }
      ctx.fillStyle=p.plateB;ctx.fill();
    },'<circle cx="20" cy="19" r="11" fill="#b94e5d"/><rect x="23" y="9" width="20" height="20" rx="4" fill="#38848b" opacity=".85"/>',{noSrc:true});

  a10Effect('keystone','digit','透视夸张','Perspective Stretch','exaggerated-perspective',
    '沿画幅一端放大并向另一端渐缩，同时重映射纵向坐标。可调消失轴与方向。',
    [r('depth','近远差',.48,0,.78,.01),r('axis','消失轴',.5,.12,.88,.01),
     choice('end','近端','bottom',[['bottom','下方'],['top','上方']])],
    (ctx,w,h,p)=>{
      if(!p.depth)return;
      const original=a10Copy(ctx,w,h);
      ctx.clearRect(0,0,w,h);
      for(let y=0;y<h;y++){
        const v=y/Math.max(1,h-1),t=p.end==='bottom'?v:1-v;
        const k=1-p.depth*t, curved=t*(1-p.depth)/(1-p.depth*t);
        const sample=p.end==='bottom'?curved:1-curved;
        ctx.drawImage(original,w*p.axis*(1-k),sample*(h-1),w*k,1,0,y,w,1);
      }
      original.width=original.height=0;
    },'<path fill="#7995a1" d="M21 5h10l16 28H5z"/><path stroke="#243846" d="M17 13h18m-23 9h28M24 5l-7 28M28 5l7 28"/>');

  a10Effect('creviceshade','digit','凹槽暗部','Crevice Shading','ambient-occlusion',
    '根据局部周围亮度压暗凹缝，模拟静态画面里接触阴影的层次。',
    [r('strength','压暗强度',.9,0,2,.02),r('radius','阴影半径',.018,.003,.09,.001),
     r('limit','最低透光',.38,.12,.85,.01)],
    (ctx,w,h,p,fx)=>{
      const frame=ctx.getImageData(0,0,w,h),d=frame.data;
      const gray=new Uint8Array(w*h);
      for(let i=0;i<gray.length;i++)gray[i]=a17Luma(d[i*4],d[i*4+1],d[i*4+2]);
      const step=Math.max(1,Math.round(p.radius*a10Short(w,h)*a17Zoom(fx)));
      for(let y=0;y<h;y++){
        const row=y*w, top=Math.max(0,y-step)*w, bottom=Math.min(h-1,y+step)*w;
        for(let x=0;x<w;x++){
          const n=row+x,i=n*4;
          if(!d[i+3])continue;
          const a=Math.max(0,x-step),b=Math.min(w-1,x+step);
          const around=(gray[top+x]+gray[bottom+x]+gray[row+a]+gray[row+b]+gray[top+a]+gray[top+b]+gray[bottom+a]+gray[bottom+b])/8;
          const mult=Math.max(p.limit,1-Math.max(0,around-gray[n])*p.strength/120);
          for(let c=0;c<3;c++)d[i+c]*=mult;
        }
      }
      ctx.putImageData(frame,0,0);
    },'<path fill="#94a0a2" d="M6 7h40v24H6z"/><path stroke="#263444" stroke-width="4" d="M7 16l17 10 22-13"/><path stroke="#cedada" d="M7 17l17 11 22-14"/>');

  a10Effect('depthheadline','layout','标题穿入景深','Headline Behind Foreground','headline-inside-photograph',
    '铺上标题，再用可调的椭圆或矩形恢复前景像素。移动遮挡区贴合想保留的位置。',
    [r('rx','遮挡半宽',.19,.01,.5,.005),r('ry','遮挡半高',.22,.01,.5,.005),
     r('cx','遮挡中心 X',.46,0,1,.005),r('cy','遮挡中心 Y',.46,0,1,.005),
     r('size','标题字号',.43,.09,.85,.01),a10Text('title','标题','BEHIND'),
     choice('shape','遮挡形状','oval',[['oval','椭圆'],['box','矩形']]),color('ink','标题色','#fbefbf')],
    (ctx,w,h,p,fx)=>{
      const original=a10Copy(ctx,w,h),title=a17TextValue(p.title,48);
      a17Font(ctx,title,a10Short(w,h)*p.size*a17Zoom(fx),w*.94,'sans-serif',900);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.ink;
      ctx.fillText(title,w*(.5+fx.ox),h*(.5+fx.oy));
      ctx.save();ctx.beginPath();
      if(p.shape==='box')ctx.rect(w*(p.cx-p.rx),h*(p.cy-p.ry),2*w*p.rx,2*h*p.ry);
      else ctx.ellipse(w*p.cx,h*p.cy,w*p.rx,h*p.ry,0,0,2*Math.PI);
      ctx.clip();ctx.clearRect(0,0,w,h);ctx.drawImage(original,0,0);ctx.restore();
      original.width=original.height=0;
    },'<rect x="3" y="4" width="46" height="30" fill="#6d8793"/><path stroke="#f9ebba" stroke-width="6" d="M6 20h40"/><circle cx="25" cy="19" r="10" fill="#3f5b62"/>',{layerOnly:true});

  a10Effect('capturecard','layout','摄像头界面肖像','Webcam Capture Frame','digital-vvebcam-platform-portrait',
    '为照片加入取景框、摄像头状态标记和可编辑的录制时间文字。',
    [r('inset','取景框内距',.09,.025,.24,.005),r('opacity','界面反差',.88,.25,1,.01),
     a10Text('label','状态文字','REC  00:00:12'),color('ink','界面色','#fff2d0'),color('rec','状态灯','#e1444b')],
    (ctx,w,h,p)=>{
      const d=a10Short(w,h),m=d*p.inset,u=d*.13;
      ctx.save();
      ctx.globalAlpha=p.opacity;
      ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,d*.006);
      ctx.beginPath();
      for(const [x,y,s,t] of [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]){
        ctx.moveTo(x+s*u,y);ctx.lineTo(x,y);ctx.lineTo(x,y+t*u);
      }
      ctx.stroke();
      const text=a17TextValue(p.label,42);
      ctx.fillStyle=p.rec;ctx.beginPath();ctx.arc(m+d*.04,m+d*.065,d*.015,0,2*Math.PI);ctx.fill();
      ctx.fillStyle=p.ink;a17Font(ctx,text,d*.04,w-2*m-d*.12,'monospace');
      ctx.textBaseline='middle';ctx.fillText(text,m+d*.075,m+d*.065);
      ctx.restore();
    },'<rect x="4" y="5" width="44" height="28" fill="#314b57"/><path stroke="#f6e8cb" d="M8 14V9h7m22 0h7v5M8 24v5h7m22 0h7v-5"/><circle cx="13" cy="15" r="2" fill="#e1444b"/>');
}

