/* A10 lettering uses local system fonts and bounded user text. */
{
  const r=a9Range,color=a10Color,text=a10Text,select=a10Select,overlay={noSrc:true};
  const fonts=[['sans-serif','无衬线'],['serif','衬线'],['monospace','等宽']];
  const fontParam=()=>select('family','字体','sans-serif',fonts);
  const typeThumb='<text x="26" y="29" text-anchor="middle" font-family="sans-serif" font-size="27" font-weight="bold" fill="#394e51">Ag</text>';
  const letters=(value,limit=40)=>Array.from(String(value??'')).slice(0,limit);
  function setLine(ctx, value, weight, size, family, maxWidth) {
    let fontSize=size;
    ctx.font=weight+' '+fontSize+'px '+family;
    const width=ctx.measureText(value).width;
    if(width>maxWidth){
      fontSize*=maxWidth/width;
      ctx.font=weight+' '+fontSize+'px '+family;
    }
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    return fontSize;
  }

  a10Effect('ransom','typefx','剪报拼字','RANSOM LETTERING','ransom-note-lettering','字母分贴在不同纸片上，字体、底色与旋转随种子变化',[
    text('text','文字','CUT & PASTE'),r('size','字号',.20,.06,.48,.01),r('jitter','错位',.24,0,.7,.01),
    r('seed','种子',32,1,999,1),color('paper','纸色','#f3e5bf'),color('accent','跳色','#c56355'),color('ink','字色','#293442')
  ],(ctx,w,h,p)=>{
    const chars=letters(p.text,24),random=a10Seed(p.seed),s=a10Short(w,h);
    if(!chars.length)return;
    const size=Math.min(s*p.size,w*.85/(chars.length*.85)),cell=size*.85;
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
    chars.forEach((ch,i)=>{
      const y=(random()-.5)*size*p.jitter;
      const angle=(random()-.5)*p.jitter*1.7;
      if(ch===' ')return;
      ctx.save();ctx.translate(w/2+(i-(chars.length-1)/2)*cell,h/2+y);ctx.rotate(angle);
      ctx.fillStyle=i%3===1?p.accent:p.paper;ctx.fillRect(-cell*.47,-size*.64,cell*.94,size*1.28);
      ctx.font=(i%2?'700 ':'500 ')+size+'px '+fonts[i%3][0];
      ctx.fillStyle=p.ink;ctx.fillText(ch,0,0,cell*.83);ctx.restore();
    });
    ctx.restore();
  },'<path d="M3 10l13-2 2 19-13 2zM19 6l14 2-2 22-14-2zM34 13l14-2 3 18-14 2z" fill="#cf775d"/><text x="6" y="24" font-size="15" font-family="serif" fill="#312c35">CUT</text>',overlay);

  a10Effect('typorhythm','typefx','字宽字重节奏','TYPE RHYTHM','variable-width-rhythm','逐字改变横向比例与字重，产生紧张、舒展的节拍',[
    text('text','文字','EXPAND'),fontParam(),r('size','字号',.26,.06,.65,.01),r('width','字宽变化',.73,0,.94,.01),
    r('weight','字重变化',.9,0,1,.01),r('cycles','节拍数',1.25,.25,4,.05),color('ink','字色','#ddcb9c')
  ],(ctx,w,h,p)=>{
    const chars=letters(p.text,30),size=a10Short(w,h)*p.size;
    if(!chars.length)return;
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.ink;
    const runs=chars.map((ch,i)=>{
      const phase=Math.sin((i/Math.max(1,chars.length-1))*Math.PI*2*p.cycles);
      const weight=Math.round((550+phase*p.weight*350)/100)*100;
      const font=weight+' '+size+'px '+p.family;
      ctx.font=font;
      const scale=1+phase*p.width*.8;
      return {ch,font,scale,width:ctx.measureText(ch).width*scale+size*.038};
    });
    const sum=runs.reduce((total,run)=>total+run.width,0);
    ctx.translate(w/2,h/2);ctx.scale(Math.min(1,w*.87/sum),1);
    let x=-sum/2;
    for(const run of runs){
      ctx.save();ctx.translate(x+run.width/2,0);ctx.scale(run.scale,1);ctx.font=run.font;ctx.fillText(run.ch,0,0);ctx.restore();
      x+=run.width;
    }
    ctx.restore();
  },typeThumb,overlay);

  a10Effect('dropcap','typefx','装饰下沉首字','ILLUMINATED INITIAL','illuminated-initial','首字置于描边色框内，正文前几行沿色框右侧环绕',[
    text('initial','首字','F'),text('body','正文','orm is the visible rhythm of an idea. Light, spacing and detail shape the way an image is read.'),
    r('columns','每行字数上限',28,12,70,1),r('lines','首字占行',3,2,5,1),r('size','正文字号',.045,.018,.09,.001),
    color('panel','首字底色','#446c68'),color('initialInk','首字色','#f5d98a'),color('ink','正文色','#e9dfc7')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),size=s*p.size,lineHeight=size*1.37,m=w*.09,top=h*.18;
    const panel=lineHeight*p.lines;
    const body=letters(p.body,360),initial=letters(p.initial,1).join('');
    ctx.save();
    ctx.fillStyle=p.panel;ctx.fillRect(m,top,panel,panel);
    ctx.strokeStyle=p.initialInk;ctx.lineWidth=Math.max(.5,size*.05);
    ctx.strokeRect(m+size*.12,top+size*.12,panel-size*.24,panel-size*.24);
    setLine(ctx,initial,700,panel*.75,'serif',panel*.8);ctx.fillStyle=p.initialInk;
    ctx.fillText(initial,m+panel/2,top+panel*.51);
    ctx.font='400 '+size+'px serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=p.ink;
    for(let i=0;i<12&&body.length&&top+(i+1)*lineHeight<h*.94;i++){
      const x=i<p.lines?m+panel+size*.4:m,available=w-m-x;
      if(available<size)continue;
      let line='';
      while(body.length&&Array.from(line).length<p.columns){
        const next=line+body[0];
        if(ctx.measureText(next).width>available&&line)break;
        line+=body.shift();
      }
      // When possible, keep a word intact across a Latin-script line break.
      if(body.length && /[A-Za-z]$/.test(line) && /^[A-Za-z]/.test(body[0])){
        const space=line.lastIndexOf(' ');
        if(space>0){body.unshift(...Array.from(line.slice(space+1)));line=line.slice(0,space);}
      }
      ctx.fillText(line.trimStart(),x,top+i*lineHeight,available);
      while(body[0]===' ')body.shift();
    }
    ctx.restore();
  },'<rect x="4" y="7" width="18" height="21" fill="#4f756c"/><text x="7" y="24" font-size="18" font-family="serif" fill="#f1d983">F</text><path d="M26 10h22m-22 6h19m-19 6h22M4 32h42" stroke="#54615b" stroke-width="2"/>',overlay);

  a10Effect('melttext','typefx','融化字','MELTING TYPE','melting-lettering','沿字形底部取样，向下延伸不等长的滴痕',[
    text('text','文字','MELT'),fontParam(),r('size','字号',.34,.08,.65,.01),
    r('drips','滴痕数',23,4,64,1),r('length','滴痕长度',.16,0,.35,.005),r('seed','种子',17,1,999,1),color('ink','字色','#c96585')
  ],(ctx,w,h,p)=>{
    const label=letters(p.text,30).join(''),s=a10Short(w,h),y=h*.42;
    if(!label.trim())return;
    ctx.save();setLine(ctx,label,900,s*p.size,p.family,w*.85);ctx.fillStyle=p.ink;ctx.fillText(label,w/2,y);
    const tinyW=Math.min(192,w),tinyH=Math.max(1,Math.min(160,h)),tiny=makeSurface(tinyW,tinyH);
    const sample=tiny.getContext('2d',{willReadFrequently:true});sample.drawImage(ctx.canvas,0,0,tinyW,tinyH);
    const d=sample.getImageData(0,0,tinyW,tinyH).data,random=a10Seed(p.seed);
    ctx.strokeStyle=p.ink;ctx.lineCap='round';
    for(let i=0;i<p.drips;i++){
      const x=Math.min(tinyW-1,Math.floor((i+.5)/p.drips*tinyW));
      for(let row=tinyH-1;row>=0;row--){
        if(d[(row*tinyW+x)*4+3]<130)continue;
        const px=(x+.5)*w/tinyW,py=(row+.35)*h/tinyH;
        ctx.lineWidth=s*(.004+random()*.019);ctx.beginPath();ctx.moveTo(px,py-h/tinyH);
        ctx.quadraticCurveTo(px+s*.005,py+s*p.length*.3,px,py+s*p.length*(.2+random()*.8));ctx.stroke();
        break;
      }
    }
    ctx.restore();
  },'<text x="7" y="24" font-size="23" font-weight="bold" fill="#a95171">ME</text><path d="M10 21v11m7-11v6m15-7v13m8-13v8" stroke="#a95171" stroke-width="2.5" stroke-linecap="round"/>',overlay);

  a10Effect('lineglyph','typefx','平行线字','LINE GLYPHS','concentric-line-type','以同心环或平行线切分字形内部，透明缝保留',[
    text('text','文字','FORM'),fontParam(),r('size','字号',.40,.08,.8,.01),r('pitch','线距',.021,.005,.09,.001),
    r('weight','线占比',.42,.12,.9,.01),a10Select('pattern','纹路','rings',[['rings','同心环'],['lines','平行线']]),color('ink','线色','#83d4c8')
  ],(ctx,w,h,p)=>{
    const label=letters(p.text,26).join(''),s=a10Short(w,h),pitch=Math.max(.7,s*p.pitch);
    ctx.save();setLine(ctx,label,900,s*p.size,p.family,w*.91);
    ctx.fillStyle='#fff';ctx.fillText(label,w/2,h/2);
    ctx.globalCompositeOperation='source-in';ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(.35,pitch*p.weight);
    ctx.beginPath();
    if(p.pattern==='rings'){
      const radiusLimit=Math.min(Math.hypot(w,h)/2,pitch*480);
      for(let radius=pitch/2;radius<radiusLimit;radius+=pitch){
        ctx.moveTo(w/2+radius,h/2);ctx.arc(w/2,h/2,radius,0,Math.PI*2);
      }
    }else{
      const step=Math.max(pitch,(w+h)/900);
      for(let x=-h;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x+h,h);}
    }
    ctx.stroke();ctx.restore();
  },'<path d="M4 4h20v5H9v7h12v5H9v13H4zm26 0h18v5H35v7h10v5H35v13h-5z" fill="#496967"/><path d="M1 13h51m-51 13h51" stroke="#e8e4d9" stroke-width="2"/>',overlay);

  a10Effect('bitmaptype','typefx','位图字','BITMAP TYPE','bitmap-display-type','先在低分辨率网格绘字，再用整数硬边放大像素',[
    text('text','文字','8 BIT'),fontParam(),r('size','字号',.39,.08,.75,.01),r('cells','短边像素数',54,18,160,1),
    r('threshold','硬边阈值',.43,.05,.95,.01),color('ink','字色','#75e5b5')
  ],(ctx,w,h,p)=>{
    const size=a10Short(w,h)*p.size;
    const scale=Math.min(p.cells/a10Short(w,h),480/Math.max(w,h));
    const tiny=makeSurface(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
    const x=tiny.getContext('2d',{willReadFrequently:true}),label=letters(p.text,30).join('');
    setLine(x,label,900,size*scale,p.family,tiny.width*.94);
    x.fillStyle=p.ink;x.fillText(label,tiny.width/2,tiny.height/2);
    const image=x.getImageData(0,0,tiny.width,tiny.height),[red,green,blue]=hex2rgb(p.ink);
    for(let i=0;i<image.data.length;i+=4){
      image.data[i]=red;image.data[i+1]=green;image.data[i+2]=blue;
      image.data[i+3]=image.data[i+3]>=p.threshold*255?255:0;
    }
    x.putImageData(image,0,0);
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(tiny,0,0,w,h);ctx.restore();
  },'<path d="M5 7h16v4h4v7h-4v4h4v8h-4v3H5zm5 6v4h9v-4zm0 10v5h9v-5zm21-16h16v5h-5v16h5v5H31v-5h5V12h-5z" fill="#426b61" fill-rule="evenodd"/>',overlay);

  a10Effect('sealtype','typefx','方印字阵','SQUARE SEAL','seal-square-composition','在双框方印内排列四字，可切换朱文和反白',[
    text('text','印文','形態索引'),r('size','印章大小',.49,.12,.88,.01),r('weight','边框厚度',.031,.01,.11,.001),
    select('style','印式','reverse',[['reverse','反白'],['outline','朱文']]),color('ink','印泥','#bc5042'),color('paper','字色','#f6e7cc')
  ],(ctx,w,h,p)=>{
    const size=a10Short(w,h)*p.size,x=(w-size)/2,y=(h-size)/2,letters4=letters(p.text,4);
    ctx.save();ctx.lineWidth=size*p.weight;
    if(p.style==='reverse'){ctx.fillStyle=p.ink;ctx.fillRect(x,y,size,size);}
    ctx.strokeStyle=p.ink;ctx.strokeRect(x,y,size,size);
    ctx.strokeStyle=p.style==='reverse'?p.paper:p.ink;
    const margin=size*.075;ctx.strokeRect(x+margin,y+margin,size-2*margin,size-2*margin);
    ctx.fillStyle=p.style==='reverse'?p.paper:p.ink;
    ctx.font='700 '+size*.31+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';
    letters4.forEach((ch,i)=>ctx.fillText(ch,x+size*(i<2?.69:.31),y+size*(i%2?.69:.31),size*.32));
    ctx.restore();
  },'<rect x="9" y="3" width="34" height="32" fill="#b85043"/><rect x="12" y="6" width="28" height="26" fill="none" stroke="#f4e6c7"/><path d="M16 11h7v7h-7zm13 0h7v7h-7zm-13 10h7v7h-7zm13 0h7v7h-7z" fill="#f4e6c7"/>',overlay);

  a10Effect('comicburst','typefx','拟声爆炸框','COMIC BURST','comic-impact-burst','带可调尖角的拟声框，可把短词叠到画面上',[
    text('text','拟声字','BAM!'),r('spikes','尖角数',13,5,30,1),r('depth','尖角深度',.36,.05,.65,.01),r('size','框大小',.73,.2,.93,.01),
    color('paper','底色','#f0c94d'),color('ink','线与字','#382b36')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),rx=Math.min(w*.46,s*p.size*.62),ry=s*p.size*.37;
    const points=Array.from({length:p.spikes*2},(_,i)=>{
      const a=i/(p.spikes*2)*Math.PI*2,scale=i%2?1-p.depth:1;
      return [w/2+Math.cos(a)*rx*scale,h/2+Math.sin(a)*ry*scale];
    });
    ctx.save();ctx.fillStyle=p.paper;ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1,s*.008);ctx.lineJoin='round';
    a10Path(ctx,points,true);ctx.fill();ctx.stroke();
    const value=letters(p.text,15).join('');
    setLine(ctx,value,900,ry*.85,'sans-serif',rx*1.3);ctx.fillStyle=p.ink;ctx.fillText(value,w/2,h/2);
    ctx.restore();
  },'<path d="M26 1l4 9 13-6-5 11 13 2-10 6 6 11-15-4-6 7-5-8-15 5 6-12-11-5 13-2L9 4l13 6z" fill="#eac651" stroke="#4a3a3b" stroke-width="1.4"/>',overlay);

  a10Effect('extrudetype','typefx','字形立体挤出','EXTRUDED TYPE','extruded-abstract-letterform','按角度逐层平移字形，画出厚度、背色与正面',[
    text('text','文字','FORM'),fontParam(),r('size','字号',.32,.07,.69,.01),r('depth','挤出深度',.095,0,.25,.005),r('angle','方向',42,0,359,1),
    color('face','字面','#edc678'),color('side','侧面','#7e5269')
  ],(ctx,w,h,p)=>{
    const s=a10Short(w,h),label=letters(p.text,26).join(''),depth=s*p.depth,angle=a10Angle(p.angle);
    const dx=Math.cos(angle)*depth,dy=Math.sin(angle)*depth,steps=Math.min(160,Math.ceil(depth));
    ctx.save();setLine(ctx,label,900,s*p.size,p.family,Math.max(w*.25,w*.9-Math.abs(dx)));
    const x=(w-dx)/2,y=(h-dy)/2;
    ctx.fillStyle=p.side;
    for(let i=steps;i>0;i--)ctx.fillText(label,x+dx*i/steps,y+dy*i/steps);
    ctx.fillStyle=p.face;ctx.fillText(label,x,y);ctx.restore();
  },'<text x="8" y="31" font-size="22" font-weight="900" fill="#7e5269">3D</text><text x="3" y="25" font-size="22" font-weight="900" fill="#b18442">3D</text>',overlay);
}
