/* A4 additions: modular grid / contact sheet / torn paper edge. Dictionary-derived, CPU Canvas2D.
   All three redraw the layer canvas, so they snapshot the source first and force identity transform.

   Sizing note: structural dimensions here are RATIOS of the short edge, not px.
   A fixed px gutter (6px on a 1496x2664 photo = 0.4%) is invisible in preview and meaningless across
   different source sizes. Ratios keep the structure identical at every resolution, so these params
   deliberately do NOT carry u:' px' and never enter pxKeys conversion. */

const a4short = (w, h) => Math.min(w, h);

/* ---- 模块网格 Modular grid ----
   词典 modular-grid：将列与横向分区交叉，形成重复的二维模块，使内容按模块或模块组合占位。 */
function fxModularGrid(ctx,w,h,p){
  const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
  const tc=tmp.getContext('2d');tc.drawImage(ctx.canvas,0,0,w,h);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,w,h);
  if(p.back==='1'){ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);}
  const S=a4short(w,h);
  const cols=Math.max(1,Math.round(p.cols)),rows=Math.max(1,Math.round(p.rows));
  const g=Math.max(0,p.gutter)*S;
  const gw=(w-g*(cols-1))/cols,gh=(h-g*(rows-1))/rows;
  if(gw<3||gh<3){ctx.clearRect(0,0,w,h);ctx.drawImage(tmp,0,0);ctx.restore();return;}
  const z=Math.max(.1,p.zoom),st=Math.max(0,p.stroke)*S;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const shift=(j%2?1:0)*p.offset*g*2;
    const dx=i*(gw+g)+shift,dy=j*(gh+g);
    const cx=i*(gw+g)+gw/2,cy=j*(gh+g)+gh/2;
    const sw=Math.min(w,Math.max(3,gw/z)),sh=Math.min(h,Math.max(3,gh/z));
    const sx=clamp(cx-sw/2,0,w-sw),sy=clamp(cy-sh/2,0,h-sh);
    ctx.drawImage(tmp,sx,sy,sw,sh,dx,dy,gw,gh);
    if(st>0){ctx.strokeStyle=p.ink;ctx.lineWidth=st;ctx.strokeRect(dx+st/2,dy+st/2,gw-st,gh-st);}
  }
  ctx.restore();
}

/* ---- 接触印样 Contact sheet ----
   词典 contact-sheet-layout：以成组小幅照片并列呈现，保留帧号与圈选，使选择本身成为内容。 */
function fxContactSheet(ctx,w,h,p){
  const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
  const tc=tmp.getContext('2d');tc.drawImage(ctx.canvas,0,0,w,h);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
  const S=a4short(w,h);
  const cols=Math.max(1,Math.round(p.cols)),rows=Math.max(1,Math.round(p.rows));
  const gap=Math.max(0,p.gap)*S,pad=S*.014;
  const gw=(w-gap*(cols-1))/cols,gh=(h-gap*(rows-1))/rows;
  const n=cols*rows,seqTo=Math.max(1,p.seq),mark=Math.round(p.mark);
  const lw=Math.max(1,S*.0025),fs=Math.max(7,S*.022);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const idx=j*cols+i,dx=i*(gw+gap),dy=j*(gh+gap);
    const iw=gw-pad*2,ih=gh-pad*2;
    if(iw<6||ih<6)continue;
    let sx=0,sy=0,sw=w,sh=h;
    if(p.frame==='seq'){
      const k=n>1?idx/(n-1):0,z=1+(seqTo-1)*k;
      sw=w/z;sh=h/z;sx=(w-sw)*k;sy=(h-sh)*k;
    }
    const s=Math.min(iw/sw,ih/sh),dw=sw*s,dh=sh*s;
    const ox=dx+pad+(iw-dw)/2,oy=dy+pad+(ih-dh)/2;
    ctx.drawImage(tmp,sx,sy,sw,sh,ox,oy,dw,dh);
    ctx.strokeStyle=p.ink;ctx.lineWidth=lw;
    ctx.strokeRect(dx+lw/2,dy+lw/2,gw-lw,gh-lw);
    if(p.num==='1'){
      ctx.fillStyle=p.ink;
      ctx.font='600 '+fs+'px ui-monospace,Menlo,Consolas,monospace';
      ctx.textAlign='left';ctx.textBaseline='top';
      ctx.fillText(String(idx+1).padStart(2,'0'),dx+pad,dy+pad*.6);
    }
  }
  if(mark>0&&mark<=n){
    const idx=mark-1,i=idx%cols,j=Math.floor(idx/cols);
    const dx=i*(gw+gap),dy=j*(gh+gap);
    ctx.strokeStyle=p.accent;ctx.lineWidth=Math.max(1.6,lw*2.4);
    ctx.beginPath();
    ctx.ellipse(dx+gw*.5,dy+gh*.5,gw*.46,gh*.44,-.12,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
}

/* ---- 纸撕边 Torn paper edge ----
   词典 torn-paper-edge：撕裂纸张形成不规则纤维边界，用于分割、遮挡，保留材料的破裂感。 */
function fxTornEdge(ctx,w,h,p){
  const id=ctx.getImageData(0,0,w,h),d=id.data;
  const seed=Math.round(p.seed)||1,long=Math.max(w,h),S=a4short(w,h);
  const hash=n=>{const s=Math.sin(n*127.1+seed*311.7)*43758.5453123;return (s-Math.floor(s))*2-1;};
  const vn=(t,f)=>{const x=t*f,i=Math.floor(x),fr=x-i,a=hash(i),b=hash(i+1),u=fr*fr*(3-2*fr);return a+(b-a)*u;};
  const baseF=Math.max(.0005,p.freq/long);
  const depth=p.depth*S;
  /* 噪声均值 0 会让约一半位置不撕（offset 摆到 0 附近）。压到 0..depth 全正区间，
     四边都稳定向内吃进一块，这才是撕纸的直觉。 */
  const edge=(t,off)=>{let v=0,amp=1,f=baseF,norm=0;
    for(let k=0;k<4;k++){v+=vn(t+off*97.3,f)*amp;norm+=amp;amp*=Math.max(.1,p.rough);f*=2.6;}
    return ((v/norm)*.5+.5)*depth;};
  const E=p.edges;
  const doT=E==='top'||E==='horiz'||E==='all',doB=E==='bottom'||E==='horiz'||E==='all';
  const doL=E==='left'||E==='vert'||E==='all',doR=E==='right'||E==='vert'||E==='all';
  const ink=hex2rgb(p.ink),fiber=Math.max(1,p.fiber*S),tint=clamp(p.tint,0,1);
  const top=new Float32Array(w),bot=new Float32Array(w),lef=new Float32Array(h),rig=new Float32Array(h);
  for(let x=0;x<w;x++){top[x]=Math.max(0,edge(x,1));bot[x]=h-Math.max(0,edge(x,2));}
  for(let y=0;y<h;y++){lef[y]=Math.max(0,edge(y,3));rig[y]=w-Math.max(0,edge(y,4));}
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      let de=1e9;
      if(doT){const dd=y-top[x];if(dd<0){d[i+3]=0;continue;}if(dd<de)de=dd;}
      if(doB){const dd=bot[x]-y;if(dd<0){d[i+3]=0;continue;}if(dd<de)de=dd;}
      if(doL){const dd=x-lef[y];if(dd<0){d[i+3]=0;continue;}if(dd<de)de=dd;}
      if(doR){const dd=rig[y]-x;if(dd<0){d[i+3]=0;continue;}if(dd<de)de=dd;}
      if(de<fiber&&tint>0){
        const t=1-de/fiber;
        for(let c=0;c<3;c++)d[i+c]=d[i+c]+(ink[c]-d[i+c])*t*t*tint;
      }
    }
  }
  ctx.putImageData(id,0,0);
}

const a4r=(k,lb,d,min,max,st)=>({k,lb,d,min,max,st,t:'range'});

Object.assign(EFFECTS,{
  modulargrid:{cat:'layout',name:'模块网格',en:'MODULAR GRID',dict:'modular-grid',isNew:true,
    desc:'列与横向分区交叉成二维模块，内容按模块占位，可留间隔与错位',
    params:[
      a4r('cols','列数',3,1,12,1),a4r('rows','行数',3,1,12,1),
      a4r('gutter','模块间隔（短边比）',.022,0,.15,.001),
      a4r('offset','奇偶行错位',0,0,1,.01),
      a4r('zoom','模块内取景',1,.4,2.5,.02),
      a4r('stroke','模块描边（短边比）',.0025,0,.02,.0005),
      {k:'ink',t:'color',d:'#1f2b26',lb:'描边色'},
      {k:'back',t:'seg',d:'1',lb:'间隔填充',opts:[['0','透明'],['1','纸色']]},
      {k:'paper',t:'color',d:'#ece6d8',lb:'纸色'}],
    apply:fxModularGrid},
  contactsheet:{cat:'layout',name:'接触印样',en:'CONTACT SHEET',dict:'contact-sheet-layout',isNew:true,
    desc:'整幅缩成成组小图并列，带帧号与圈选，选择本身成为内容',
    params:[
      a4r('cols','列数',4,1,10,1),a4r('rows','行数',3,1,10,1),
      a4r('gap','帧间距（短边比）',.006,0,.06,.001),
      {k:'frame',t:'seg',d:'full',lb:'取景',opts:[['full','整幅重复'],['seq','逐格推进']]},
      a4r('seq','推进终点缩放',2.2,1,4,.05),
      {k:'num',t:'seg',d:'1',lb:'帧号',opts:[['1','显示'],['0','隐藏']]},
      a4r('mark','圈选帧号',0,0,60,1),
      {k:'ink',t:'color',d:'#202a27',lb:'墨色'},
      {k:'paper',t:'color',d:'#ece6d8',lb:'纸色'},
      {k:'accent',t:'color',d:'#c0452f',lb:'圈选色'}],
    apply:fxContactSheet},
  tornedge:{cat:'mask',name:'纸撕边',en:'TORN PAPER EDGE',dict:'torn-paper-edge',isNew:true,
    desc:'不规则纤维边界把画面撕开，露出下层，边缘带纸纤维色',
    params:[
      {k:'edges',t:'seg',d:'all',lb:'撕哪几边',opts:[['all','四边'],['horiz','上下'],['vert','左右'],['top','上边'],['bottom','下边'],['left','左边'],['right','右边']]},
      a4r('depth','撕裂深度（短边比）',.055,.005,.25,.002),
      a4r('freq','纤维密度',16,3,60,.5),
      a4r('rough','分形粗糙',.55,.1,1,.01),
      a4r('fiber','纤维宽度（短边比）',.009,.002,.04,.001),
      a4r('tint','纤维着色',.8,0,1,.01),
      a4r('seed','随机种子',7,1,99,1),
      {k:'ink',t:'color',d:'#f0e9d8',lb:'纤维色'}],
    apply:fxTornEdge}
});

Object.assign(THUMBS,{
  modulargrid:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#17232a"/><g fill="#e8b04b"><rect x="3" y="3" width="20" height="14"/><rect x="27" y="3" width="22" height="14"/><rect x="3" y="21" width="20" height="14"/><rect x="27" y="21" width="22" height="14"/></g><g stroke="#17232a" stroke-width="2"><path d="M24 2v34M2 19h48"/></g></svg>',
  contactsheet:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><g fill="#2b3436"><rect x="4" y="4" width="13" height="9"/><rect x="19" y="4" width="13" height="9"/><rect x="34" y="4" width="13" height="9"/><rect x="4" y="15" width="13" height="9"/><rect x="19" y="15" width="13" height="9"/><rect x="34" y="15" width="13" height="9"/><rect x="4" y="26" width="13" height="9"/><rect x="19" y="26" width="13" height="9"/><rect x="34" y="26" width="13" height="9"/></g><ellipse cx="25.5" cy="19.5" rx="7" ry="6" fill="none" stroke="#c0452f" stroke-width="1.8"/></svg>',
  tornedge:'<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#17232a"/><path d="M3 8l5 3 4-2 6 4 5-3 6 3 5-2 6 4 6-3v22l-6-3-5 2-6-4-5 3-6-3-5 2-6-4-6 3z" fill="#e6dfcc"/></svg>'
});
