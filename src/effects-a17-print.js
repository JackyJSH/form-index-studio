/* A17 print simulations. Raster plates are sampled from the current image or composite. */
const a17Range = (k, lb, d, min, max, st = 1) => a9Range(k, lb, d, min, max, st);
const a17Luma = (r, g, b) => (r * 54 + g * 183 + b * 19) / 256;
const a17Zoom = fx => Math.max(.1, fx.zoom || 1);

function a17TonalGrain(ctx, w, h, p, fx, relief) {
  const frame = ctx.getImageData(0, 0, w, h), pixels = frame.data;
  const paper = hex2rgb(p.paper), ink = hex2rgb(p.ink);
  const field = a10Seed(p.seed), size = a10Short(w,h);
  const count = Math.max(1, Math.round(p.grain * a17Zoom(fx)));
  const cell = Math.max(1, size / count);
  const cols = Math.ceil(w / cell) + 1;
  const noise = new Float32Array(cols * (Math.ceil(h / cell) + 1));
  for (let i = 0; i < noise.length; i++) noise[i] = field() - .5;
  for (let y = 0; y < h; y++) {
    const v = y / cell, cy = Math.floor(v), fy = v - cy;
    for (let x = 0; x < w; x++) {
      const at = (y*w+x)*4;
      if (!pixels[at+3]) continue;
      const u = x / cell, cx = Math.floor(u), frac = u - cx, i = cy*cols+cx;
      const a = noise[i] * (1-frac) + noise[i+1] * frac;
      const b = noise[i+cols] * (1-frac) + noise[i+cols+1] * frac;
      const texture = a * (1-fy) + b * fy;
      const tone = 1 - a17Luma(pixels[at], pixels[at+1], pixels[at+2]) / 255;
      const level = relief ? Math.round(tone * p.steps) / p.steps : tone;
      const inkLoad = clamp(level + texture*p.rough*Math.sin(Math.PI*tone),0,1);
      for (let c = 0; c < 3; c++) {
        const neutral = paper[c] + (ink[c]-paper[c])*inkLoad;
        const original = pixels[at+c] - 255*(1-tone);
        pixels[at+c] = neutral + (relief ? original*p.color : 0);
      }
    }
  }
  ctx.putImageData(frame,0,0);
}

a10Effect('woodblockwash','print','水印木版色阶','Woodblock Wash','woodblock-watercolour',
  '对原图分级压印，用纸色、墨色和可调原色保留表现彩色水印的层次。',
  [a17Range('steps','套版层次',6,2,12),a17Range('color','保留原色',.8,0,1,.01),
   a17Range('rough','水痕强度',.4,0,1,.01),a17Range('grain','水痕密度',78,16,220),
   a17Range('seed','随机种子',22,1,999),a10Color('ink','深墨','#17323b'),a10Color('paper','纸色','#f6e6c5')],
  (ctx,w,h,p,fx)=>a17TonalGrain(ctx,w,h,p,fx,true),
  '<path fill="#254956" d="M2 28L14 11l12 9L37 6l13 20v10H2Z"/><path fill="#b17050" d="M2 29l12-7 12 5 11-9 13 8v10H2Z"/>');

a10Effect('lithogrit','print','石版蜡笔颗粒','Lithographic Crayon','lithography',
  '在连续灰阶中加入可调蜡笔颗粒，纸白与纯深墨处保留层次边界。',
  [a17Range('rough','颗粒对比',.95,0,1.8,.01),a17Range('grain','颗粒密度',180,28,650),
   a17Range('seed','随机种子',49,1,999),a10Color('ink','印墨','#291f29'),a10Color('paper','纸色','#faefce')],
  (ctx,w,h,p,fx)=>a17TonalGrain(ctx,w,h,p,fx,false),
  '<path fill="#514653" d="M4 12h44v18H4z"/><path fill="#241a27" d="M5 19h23v10H5z"/><path stroke="#e8e4d9" stroke-dasharray="1 2" d="M6 15h40M7 20h40M7 26h40"/>');

function a17PrintGrid(ctx, w, h, p, fx, twoPlates) {
  const frame = ctx.getImageData(0, 0, w, h), data = frame.data;
  const cell = a10Cell(w,h,p.spacing / a17Zoom(fx));
  const paper = hex2rgb(p.paper), ink = hex2rgb(p.ink);
  const second = twoPlates ? hex2rgb(p.second) : ink;
  const angle = a10Angle(fx.angle || 0), other = angle + a10Angle(twoPlates ? p.delta : 0);
  const ca = Math.cos(angle), sa = Math.sin(angle), cb = Math.cos(other), sb = Math.sin(other);
  const offsetX = w*(.5+fx.ox), offsetY = h*(.5+fx.oy);
  const dot = (u,v,r,edge) => {
    const x = u - Math.floor(u) - .5, y = v - Math.floor(v) - .5;
    return clamp((r - Math.sqrt(x*x+y*y))*cell+edge,0,1);
  };
  for (let y = 0; y < h; y++) {
    const dy = (y-offsetY)/cell;
    for (let x = 0; x < w; x++) {
      const i = (y*w+x)*4;
      if (!data[i+3]) continue;
      const dx = (x-offsetX)/cell;
      const tone = (1-a17Luma(data[i],data[i+1],data[i+2])/255);
      const radius = Math.sqrt(tone)*p.load;
      const u=dx*ca+dy*sa, v=dy*ca-dx*sa;
      let wear=0;
      if(!twoPlates && p.wear){
        const hash=Math.imul(Math.floor(u*24),374761393)^Math.imul(Math.floor(v*24),668265263);
        const crumb=(Math.imul(hash ^ (hash >>> 13),1274126177)>>>0)/4294967296-.5;
        wear=crumb*p.wear*Math.max(1,cell*.18);
      }
      const a = dot(u,v,radius,.5+wear);
      const b = twoPlates ? dot(dx*cb+dy*sb+p.phase,dy*cb-dx*sb+p.phase,radius*.94,.5) : 0;
      for (let c = 0; c < 3; c++) {
        data[i+c] = paper[c] * (1-a*(1-ink[c]/255)) * (1-b*(1-second[c]/255));
      }
    }
  }
  ctx.putImageData(frame,0,0);
}

a10Effect('screenink','print','丝网单色印迹','Screen Ink','screenprinting',
  '把明度变成单色墨点，控制网点疏密、墨量和边缘破损，保留原图透明度。',
  [a17Range('spacing','网点密度',44,8,130),a17Range('load','墨量',.57,.26,.75,.01),
   a17Range('wear','网点边缘破损',.75,0,1,.01),a10Color('ink','印墨','#172152'),a10Color('paper','纸色','#faeed4')],
  (ctx,w,h,p,fx)=>a17PrintGrid(ctx,w,h,p,fx,false),
  '<g fill="#172152"><circle cx="11" cy="10" r="3"/><circle cx="24" cy="10" r="4"/><circle cx="38" cy="10" r="5"/><circle cx="11" cy="26" r="4"/><circle cx="24" cy="26" r="5"/><circle cx="38" cy="26" r="6"/></g>',{nativeRotation:true});

a10Effect('dotregister','print','双色网点干涉','Dot Screen Interference','layered-halftone-moire',
  '两版圆形网点分别旋转与错位后叠墨，用角差与套准位移形成摩尔纹。',
  [a17Range('spacing','网点密度',35,8,125),a17Range('delta','色版角差',9,-45,45),
   a17Range('phase','套准位移',.15,-.5,.5,.01),a17Range('load','墨量',.56,.25,.75,.01),
   a10Color('ink','第一版','#094678'),a10Color('second','第二版','#e0502b'),a10Color('paper','纸色','#fff3d5')],
  (ctx,w,h,p,fx)=>a17PrintGrid(ctx,w,h,p,fx,true),
  '<g fill="#094678"><circle cx="13" cy="11" r="5"/><circle cx="34" cy="13" r="6"/><circle cx="19" cy="28" r="6"/></g><g fill="#e0502b" opacity=".65"><circle cx="18" cy="8" r="5"/><circle cx="39" cy="18" r="7"/><circle cx="26" cy="28" r="6"/></g>',{nativeRotation:true});

