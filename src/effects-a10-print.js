/* A10 print approximations. RGB output intended for artwork previews. */
{
  const r=a9Range,color=a10Color;
  const inkThumb='<path d="M0 0h52v38H0z" fill="#e8dabe"/><path d="M0 35l10-12 12 4 13-16 17 10v17H0z" fill="#c66454"/><path d="M0 38l13-8 13 3 10-11 16 8v8z" fill="#3d5f63"/>';
  function luma(data,i){return (.299*data[i]+.587*data[i+1]+.114*data[i+2])/255;}
  a10Effect('pochoir','print','漏版叠色','POCHOIR STENCILS','pochoir','按明度分出两块着色模板，可调套位与叠色区域',[
    r('low','深版阈值',.33,.02,.9,.01),r('high','浅版阈值',.73,.05,.99,.01),r('offset','套位偏移',.009,-.065,.065,.001),
    color('paper','纸色','#f1e1b7'),color('middle','浅版','#dd765d'),color('dark','深版','#416a78')
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data;
    const paper=hex2rgb(p.paper),light=hex2rgb(p.middle),dark=hex2rgb(p.dark);
    const tones=new Uint8Array(w*h),shift=Math.round(a10Short(w,h)*p.offset);
    const lo=Math.min(p.low,p.high),hi=Math.max(p.low,p.high);
    for(let i=0;i<tones.length;i++)tones[i]=d[i*4+3]?Math.round(luma(d,i*4)*255):255;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x,i=n*4;
      if(!d[i+3])continue;
      const first=tones[n]/255<hi;
      const sx=x-shift,sy=y+shift;
      const second=sx>=0&&sx<w&&sy>=0&&sy<h&&tones[sy*w+sx]/255<lo;
      for(let k=0;k<3;k++)d[i+k]=second?(first?light[k]*dark[k]/255:dark[k]):first?light[k]:paper[k];
    }
    ctx.putImageData(image,0,0);
  },inkThumb);

  a10Effect('lightprint','print','物影曝光','PHOTOGRAM EXPOSURE','photogram-shadow','以明度和透明度近似遮光密度，可加一份错位的重曝影',[
    r('exposure','曝光曲线',1.6,.4,4,.1),r('ghost','重曝影',.35,0,1,.01),r('offset','影子距离',.022,0,.16,.002),
    color('bed','曝光底色','#202939'),color('shade','遮光亮色','#f4e4b7')
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data,density=new Uint8Array(w*h);
    const bed=hex2rgb(p.bed),shade=hex2rgb(p.shade),offset=Math.round(a10Short(w,h)*p.offset);
    for(let i=0;i<density.length;i++)density[i]=(1-luma(d,i*4))*d[i*4+3];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x,i=n*4;
      if(!d[i+3])continue;
      const ghost=x>=offset&&y>=offset?density[(y-offset)*w+x-offset]/255:0;
      const cover=Math.pow(1-(1-density[n]/255)*(1-p.ghost*ghost),p.exposure);
      for(let k=0;k<3;k++)d[i+k]=bed[k]+(shade[k]-bed[k])*cover;
    }
    ctx.putImageData(image,0,0);
  },'<path d="M0 0h52v38H0z" fill="#24313f"/><circle cx="19" cy="21" r="13" fill="#e7d9ad"/><circle cx="31" cy="16" r="12" fill="#e7d9ad" opacity=".48"/><path d="M15 5l15 26" stroke="#fff3cd" stroke-width="2"/>');

  a10Effect('primarypalette','color','原色限量','PRIMARY PALETTE','primary-color-coding','将像素归入纸白、深墨和三种指定专色，可与原图混合',[
    r('mix','归色强度',1,0,1,.01),r('bias','灰度权重',.42,0,1,.01),
    color('paper','纸色','#ece4c8'),color('ink','深色','#252a37'),color('a','一号色','#cb523e'),color('b','二号色','#e8b944'),color('c','三号色','#395c9a')
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data;
    const colors=[p.paper,p.ink,p.a,p.b,p.c].map(hex2rgb);
    const light=colors.map(([r,g,b])=>.299*r+.587*g+.114*b);
    // Quantize the RGB search into a 16³ lookup table so export stays linear in pixel count.
    const table=new Uint8Array(4096);
    for(let i=0;i<table.length;i++){
      const r=(i>>8)*17,g=((i>>4)&15)*17,b=(i&15)*17;
      const y=.299*r+.587*g+.114*b;
      let min=Infinity;
      for(let j=0;j<colors.length;j++){
        const c=colors[j];
        const score=((r-c[0])**2+(g-c[1])**2+(b-c[2])**2)*(1-p.bias)+3*(y-light[j])**2*p.bias;
        if(score<min){table[i]=j;min=score;}
      }
    }
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      const c=colors[table[((d[i]>>4)<<8)|((d[i+1]>>4)<<4)|(d[i+2]>>4)]];
      for(let k=0;k<3;k++)d[i+k]+=(c[k]-d[i+k])*p.mix;
    }
    ctx.putImageData(image,0,0);
  },'<path d="M0 0h22v25H0z" fill="#cf573f"/><path d="M22 0h30v13H22z" fill="#e3b749"/><path d="M22 13h30v25H22z" fill="#3a6096"/><path d="M0 25h22v13H0z" fill="#27323b"/>');

  a10Effect('splitink','color','双色分区','TWO-ZONE INK','semantic-color-split','以移动的分界线把画面染成两色，保留原有细节和透明区',[
    r('split','分界位置',.5,.04,.96,.01),r('angle','分界方向',20,0,359,1),r('soft','过渡宽度',.045,0,.5,.005),r('mix','染色强度',.63,0,1,.01),
    color('a','一侧色','#d46c50'),color('b','另一侧色','#477db8')
  ],(ctx,w,h,p)=>{
    const angle=a10Angle(p.angle),dx=Math.cos(angle),dy=Math.sin(angle);
    const span=(Math.abs(dx)*w+Math.abs(dy)*h)/2;
    const g=ctx.createLinearGradient(w/2-dx*span,h/2-dy*span,w/2+dx*span,h/2+dy*span);
    g.addColorStop(clamp(p.split-p.soft/2,0,1),a10Rgba(p.a,p.mix));
    g.addColorStop(clamp(p.split+p.soft/2,0,1),a10Rgba(p.b,p.mix));
    ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore();
  },'<path d="M0 0h34L18 38H0z" fill="#cf765d"/><path d="M34 0h18v38H18z" fill="#4b729b"/>');

  a10Effect('inktrap','print','扩边陷印','INK TRAP','trapping','明度分版后沿边缘扩出暗版，显示两色重叠带',[
    r('threshold','分版阈值',.51,.06,.94,.01),r('spread','扩边量',.012,0,.05,.001),
    color('paper','浅版','#e4b354'),color('dark','暗版','#447987'),color('overlap','叠印边色','#38434b')
  ],(ctx,w,h,p)=>{
    const image=ctx.getImageData(0,0,w,h),d=image.data,mask=new Uint8Array(w*h);
    const s=Math.round(a10Short(w,h)*p.spread);
    const light=hex2rgb(p.paper),dark=hex2rgb(p.dark),edge=hex2rgb(p.overlap);
    for(let i=0;i<mask.length;i++)mask[i]=d[i*4+3]>0&&luma(d,i*4)<p.threshold?1:0;
    const expanded = new Uint8Array(w*h);
    if(s>0){
      const horizontal = new Uint8Array(w*h);
      // Sliding windows form a continuous spread, even around thin lines.
      for(let y=0;y<h;y++){
        const base=y*w;
        let sum=0;
        for(let x=0;x<=Math.min(s,w-1);x++)sum+=mask[base+x];
        for(let x=0;x<w;x++){
          horizontal[base+x]=sum>0?1:0;
          if(x>=s)sum-=mask[base+x-s];
          if(x+s+1<w)sum+=mask[base+x+s+1];
        }
      }
      for(let x=0;x<w;x++){
        let sum=0;
        for(let y=0;y<=Math.min(s,h-1);y++)sum+=horizontal[y*w+x];
        for(let y=0;y<h;y++){
          expanded[y*w+x]=sum>0?1:0;
          if(y>=s)sum-=horizontal[(y-s)*w+x];
          if(y+s+1<h)sum+=horizontal[(y+s+1)*w+x];
        }
      }
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x,i=n*4;
      if(!d[i+3])continue;
      let c=light;
      if(mask[n])c=dark;
      else if(expanded[n])c=edge;
      d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];
    }
    ctx.putImageData(image,0,0);
  },'<path d="M0 0h52v38H0z" fill="#e6b25d"/><circle cx="26" cy="19" r="14" fill="#3f4655"/><circle cx="26" cy="19" r="11" fill="#5c8a98"/>');
}
