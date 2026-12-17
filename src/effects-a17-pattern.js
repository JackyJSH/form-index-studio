/* A17 tiling and repeatable ornament. */
function a17Tile(ctx,w,h,fx,density,stamp) {
  const pitch = a10Cell(w,h,density/a17Zoom(fx));
  const angle = a10Angle(fx.angle || 0);
  const cos=Math.cos(angle),sin=Math.sin(angle),rowHeight=Math.sqrt(3)/2;
  const cx = w*(.5+fx.ox), cy = h*(.5+fx.oy);
  const tx=w/2-cx,ty=h/2-cy;
  const u0=(tx*cos+ty*sin)/pitch,v0=(-tx*sin+ty*cos)/pitch;
  const a=(w*Math.abs(cos)+h*Math.abs(sin))/(2*pitch)+1;
  const b=(w*Math.abs(sin)+h*Math.abs(cos))/(2*pitch)+1;
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(angle);
  ctx.scale(pitch,pitch);
  for (let j = Math.floor((v0-b)/rowHeight); j <= Math.ceil((v0+b)/rowHeight); j++) {
    for (let i = Math.floor(u0-a); i <= Math.ceil(u0+a); i++) {
      const x = i+(j%2 ? .5 : 0), y = j*rowHeight;
      const dx = pitch*(x*cos-y*sin)+cx;
      const dy = pitch*(x*sin+y*cos)+cy;
      if (dx < -pitch || dx > w+pitch || dy < -pitch || dy > h+pitch) continue;
      ctx.save();
      ctx.translate(x,y);
      stamp(i,j,dx,dy);
      ctx.restore();
    }
  }
  ctx.restore();
}

function a17Hex(ctx,radius) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i+.5)*Math.PI/3;
    const x = radius*Math.cos(angle), y = radius*Math.sin(angle);
    if (i) ctx.lineTo(x,y);
    else ctx.moveTo(x,y);
  }
  ctx.closePath();
}

a10Effect('photohex','digit','六角取色密铺','Hexagonal Color Sampling','tessellation',
  '从原图取样填进交错六边形，可调格距、缝宽和接缝颜色。',
  [a17Range('cells','密铺密度',24,5,70),a17Range('gap','接缝宽度',.09,0,.38,.01),
   a10Color('joint','缝色','#151925')],
  (ctx,w,h,p,fx)=>{
    const scale = Math.min(1,512/Math.max(w,h));
    const sample = makeSurface(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
    const sx = sample.getContext('2d',{willReadFrequently:true}), sw=sample.width,sh=sample.height;
    sx.drawImage(ctx.canvas,0,0,sw,sh);
    const pixels = sx.getImageData(0,0,sw,sh).data;
    ctx.fillStyle=p.joint;
    ctx.fillRect(0,0,w,h);
    a17Tile(ctx,w,h,fx,p.cells,(_i,_j,x,y)=>{
      const u=clamp(Math.floor(x*sw/w),0,sw-1),v=clamp(Math.floor(y*sh/h),0,sh-1);
      const k=(v*sw+u)*4;
      ctx.fillStyle='rgba('+pixels[k]+','+pixels[k+1]+','+pixels[k+2]+','+pixels[k+3]/255+')';
      a17Hex(ctx,(1-p.gap)/Math.sqrt(3));
      ctx.fill();
    });
  },'<g fill="#5c7789" stroke="#eee5d0"><path d="M15 4l8 5v9l-8 5-8-5V9Z"/><path d="M32 4l8 5v9l-8 5-8-5V9Z"/><path fill="#ba6859" d="M23.5 18l8 5v9l-8 5-8-5v-9Z"/></g>',{nativeRotation:true});

a10Effect('stencilrepeat','ornament','型纸连续镂纹','Katagami Repeat','katagami-continuous-pattern',
  '重复相连的镂刻单元，可切换鳞纹、七宝和角花，纸底可透明。',
  [a17Range('cells','花版密度',9,2,32),a17Range('web','留桥宽度',.07,.02,.22,.005),
   a10Select('motif','单元','shippo',[['shippo','七宝'],['scales','鳞纹'],['diamond','角花']]),
   a10Select('bg','纸底','clear',[['clear','透明'],['paper','实色']]),
   a10Color('ink','型纸色','#27465b'),a10Color('paper','纸底色','#f1e0b0')],
  (ctx,w,h,p,fx)=>{
    if(p.bg==='paper'){
      ctx.fillStyle=p.paper;
      ctx.fillRect(0,0,w,h);
    }
    ctx.fillStyle=p.ink;
    ctx.strokeStyle=p.ink;
    a17Tile(ctx,w,h,fx,p.cells,()=>{
      ctx.lineWidth=p.web;
      if(p.motif==='diamond'){
        ctx.beginPath();
        ctx.moveTo(0,-.38);ctx.lineTo(.48,0);ctx.lineTo(0,.38);ctx.lineTo(-.48,0);
        ctx.closePath();ctx.stroke();
        ctx.fillRect(-p.web/2,-.36,p.web,.72);
      }else if(p.motif==='scales'){
        ctx.beginPath();ctx.arc(0,.3,.5,Math.PI,Math.PI*2);ctx.stroke();
        ctx.beginPath();ctx.arc(0,.3,.33,Math.PI,Math.PI*2);ctx.stroke();
      }else{
        ctx.beginPath();
        ctx.ellipse(0,0,.5,.27,0,0,Math.PI*2);
        ctx.moveTo(.25,Math.sqrt(3)/4);
        ctx.ellipse(0,0,.5,.27,Math.PI/3,0,Math.PI*2);
        ctx.moveTo(.25,-Math.sqrt(3)/4);
        ctx.ellipse(0,0,.5,.27,-Math.PI/3,0,Math.PI*2);
        ctx.stroke();
      }
    });
  },'<g fill="none" stroke="#27465b" stroke-width="2"><ellipse cx="18" cy="16" rx="13" ry="6"/><ellipse cx="18" cy="16" rx="13" ry="6" transform="rotate(60 18 16)"/><ellipse cx="34" cy="25" rx="13" ry="6" transform="rotate(-60 34 25)"/></g>',{noSrc:true,nativeRotation:true});

a10Effect('petalrepeat','ornament','几何花叶连续纹','Botanical Rosette Repeat','botanical-stylization',
  '把花叶简化成对称的弧形单元，以交错阵列重复，可调瓣数、尖钝与颜色。',
  [a17Range('cells','纹样密度',6,2,25),a17Range('petals','花瓣数',6,3,12),
   a17Range('span','花径',.86,.3,1,.01),a17Range('round','瓣宽',.18,.06,.32,.01),
   a10Color('ink','花瓣','#973f51'),a10Color('heart','花芯','#e9b44c')],
  (ctx,w,h,p,fx)=>{
    a17Tile(ctx,w,h,fx,p.cells,(i,j)=>{
      ctx.rotate((i+j)*Math.PI/p.petals);
      ctx.scale(p.span,p.span);
      ctx.fillStyle=p.ink;
      for(let k=0;k<p.petals;k++){
        ctx.rotate(2*Math.PI/p.petals);
        ctx.beginPath();ctx.moveTo(0,.04);
        ctx.quadraticCurveTo(p.round,.23,0,.46);
        ctx.quadraticCurveTo(-p.round,.23,0,.04);
        ctx.fill();
      }
      ctx.fillStyle=p.heart;
      ctx.beginPath();ctx.arc(0,0,.065,0,Math.PI*2);ctx.fill();
    });
  },'<path fill="#973f51" d="M26 18Q16 5 26 1Q36 5 26 18M26 18Q38 6 48 12Q46 24 26 18M26 18Q44 22 39 35Q29 37 26 18M26 18Q24 37 13 35Q8 22 26 18M26 18Q6 24 4 12Q14 6 26 18"/><circle cx="26" cy="18" r="3" fill="#e9b44c"/>',{noSrc:true,nativeRotation:true});

