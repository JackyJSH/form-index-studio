/* A2 additions: dictionary-derived, CPU Canvas2D. */
function fxChannelOffset(ctx,w,h,p){
 const id=ctx.getImageData(0,0,w,h),s=new Uint8ClampedArray(id.data),d=id.data;
 const dx=Math.round(Math.cos(p.angle*Math.PI/180)*p.offset),dy=Math.round(Math.sin(p.angle*Math.PI/180)*p.offset);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
  for(let c=0;c<3;c++){const sign=c===0?1:c===2?-1:0;const xx=clamp(x+dx*sign,0,w-1),yy=clamp(y+dy*sign,0,h-1);d[i+c]=s[i+c]*(1-p.mix)+s[(yy*w+xx)*4+c]*p.mix;}}
 ctx.putImageData(id,0,0);
}
function fxScanlines(ctx,w,h,p,fx){
 const id=ctx.getImageData(0,0,w,h),d=id.data;
 const horizontal=p.axis==='h', angle=fx?.angle||0;
 const origin=(horizontal?h:w)/2, frequency=Math.PI*2/Math.max(2,p.period);
 if(!angle){
  if(horizontal){
   const rowF=new Float64Array(h);
   for(let y=0;y<h;y++){
    const q=(y-h/2)+origin;
    const v=(1+Math.cos(q*frequency))/2;
    rowF[y]=1-p.depth*Math.pow(v,p.width);
   }
   for(let y=0,i=0;y<h;y++){
    const f=rowF[y];
    for(let x=0;x<w;x++,i+=4){d[i]*=f;d[i+1]*=f;d[i+2]*=f;}
   }
  }else{
   const colF=new Float64Array(w);
   for(let x=0;x<w;x++){
    const q=(x-w/2)+origin;
    const v=(1+Math.cos(q*frequency))/2;
    colF[x]=1-p.depth*Math.pow(v,p.width);
   }
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    const f=colF[x];d[i]*=f;d[i+1]*=f;d[i+2]*=f;
   }
  }
  ctx.putImageData(id,0,0);
  return;
 }
 const normal=rotateVector(horizontal?0:1,horizontal?1:0,angle);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const q=(x-w/2)*normal.x+(y-h/2)*normal.y+origin;
  const v=(1+Math.cos(q*frequency))/2, f=1-p.depth*Math.pow(v,p.width);
  const i=(y*w+x)*4;for(let c=0;c<3;c++)d[i+c]*=f;
 }
 ctx.putImageData(id,0,0);
}
function fxPhotocopy(ctx,w,h,p){
 const id=ctx.getImageData(0,0,w,h),d=id.data,a=hex2rgb(p.ink),b=hex2rgb(p.paper),ref=960/Math.max(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;let seed=Math.imul(Math.floor(x*ref)+1,374761393)^Math.imul(Math.floor(y*ref)+p.seed,668265263);seed=Math.imul(seed^(seed>>>13),1274126177);const noise=((seed>>>0)/4294967295-.5)*p.grain;
 const l=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;let t=clamp((l-p.level)*p.contrast+.5+noise,0,1);t=Math.round(t*(p.steps-1))/(p.steps-1);for(let c=0;c<3;c++)d[i+c]=a[c]+(b[c]-a[c])*t;}
 ctx.putImageData(id,0,0);
}
function fxConcentric(ctx,w,h,p){
 const id=ctx.getImageData(0,0,w,h),d=id.data,a=hex2rgb(p.ink),b=hex2rgb(p.paper),period=Math.max(2,p.period);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,l=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;
 const r=Math.hypot(x-w*p.cx,y-h*p.cy);const t=(r/period)%1;const dist=Math.min(t,1-t)*period;const half=period*(.06+.4*(1-l))*p.weight;const coverage=clamp(half-dist+.5,0,1);
 for(let c=0;c<3;c++)d[i+c]=b[c]+(a[c]-b[c])*coverage;}
 ctx.putImageData(id,0,0);
}
Object.assign(EFFECTS,{
 channeloffset:{cat:'digit',name:'通道错位',en:'CHANNEL OFFSET',dict:'channel-offset',isNew:true,desc:'红蓝通道沿相反方向偏移，产生彩边与数字失准感',params:[{k:'offset',t:'range',d:7,min:0,max:40,st:.5,lb:'错位距离',u:' px'},{k:'angle',t:'range',d:0,min:0,max:360,st:1,lb:'方向',u:'°'},{k:'mix',t:'range',d:1,min:0,max:1,st:.01,lb:'强度'}],apply:fxChannelOffset},
 scanlines:{cat:'digit',name:'扫描线',en:'SCANLINES',dict:'scanline-modulation',isNew:true,desc:'周期性压暗画面，模拟扫描显示的条带节奏',params:[{k:'axis',t:'seg',d:'h',lb:'方向',opts:[['h','横线'],['v','竖线']]},{k:'period',t:'range',d:6,min:2,max:32,st:.5,lb:'间距',u:' px'},{k:'depth',t:'range',d:.65,min:0,max:1,st:.01,lb:'深度'},{k:'width',t:'range',d:3,min:.5,max:8,st:.1,lb:'细窄度'}],apply:fxScanlines},
 photocopy:{cat:'print',name:'复印机质感',en:'PHOTOCOPY',dict:'photocopier-art',isNew:true,desc:'压缩色阶、墨色颗粒与纸底，近似复印件的硬调纹理',params:[{k:'level',t:'range',d:.5,min:.1,max:.9,st:.01,lb:'曝光阈值'},{k:'contrast',t:'range',d:2.4,min:1,max:6,st:.1,lb:'反差'},{k:'steps',t:'range',d:4,min:2,max:8,st:1,lb:'色阶'},{k:'grain',t:'range',d:.4,min:0,max:1,st:.01,lb:'颗粒'},{k:'seed',t:'range',d:7,min:1,max:99,st:1,lb:'随机种子'},{k:'ink',t:'color',d:'#262728',lb:'墨色'},{k:'paper',t:'color',d:'#eee8d9',lb:'纸色'}],apply:fxPhotocopy},
 concentric:{cat:'layout',name:'同心圆节奏',en:'CONCENTRIC RHYTHM',dict:'concentric-rhythm',isNew:true,desc:'随原图明暗变化的同心环线，组织视线与节奏',params:[{k:'period',t:'range',d:9,min:3,max:35,st:.5,lb:'环间距',u:' px'},{k:'cx',t:'range',d:.5,min:0,max:1,st:.01,lb:'圆心 X'},{k:'cy',t:'range',d:.5,min:0,max:1,st:.01,lb:'圆心 Y'},{k:'weight',t:'range',d:1,min:.2,max:1.5,st:.02,lb:'墨量'},{k:'ink',t:'color',d:'#243f45',lb:'线色'},{k:'paper',t:'color',d:'#ede8dc',lb:'纸色'}],apply:fxConcentric}
});
Object.assign(THUMBS,{
 channeloffset:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#17232a"/><circle cx="22" cy="19" r="11" fill="#ee596e"/><circle cx="30" cy="19" r="11" fill="#62d8de" opacity=".8"/></svg>',
 scanlines:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#8bc4bb"/><path d="M0 5H52M0 11H52M0 17H52M0 23H52M0 29H52M0 35H52" stroke="#223d37" stroke-width="3"/></svg>',
 photocopy:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#eee8d9"/><path d="M8 31L25 5 44 31Z" fill="#262728"/><path d="M14 20h25M9 26h33" stroke="#eee8d9" stroke-dasharray="1 3"/></svg>',
 concentric:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ede8dc"/><g fill="none" stroke="#243f45" stroke-width="2"><circle cx="26" cy="19" r="4"/><circle cx="26" cy="19" r="9"/><circle cx="26" cy="19" r="14"/><circle cx="26" cy="19" r="19"/><circle cx="26" cy="19" r="24"/></g></svg>'
});
