/* A23 editable presets for native-size strips and postcards. */
A12_PRESETS.push(
  {key:'strips',name:'长图切片',configurable:true},
  {key:'postcard',name:'明信片',configurable:true},
  {key:'postcards',name:'明信片拼版',configurable:true}
);

function a23Integer(value,min,max,label){
  const n=Number(value);
  if(!Number.isInteger(n)||n<min||n>max)throw Error(label+'需为 '+min+'–'+max+' 的整数');
  return n;
}

function a23Source(){
  const layer=selLayer();
  return layer&&!EFFECTS[layer.key].noSrc&&images[layer.srcIdx]?layer.srcIdx:0;
}

function a23Title(index){
  return String(images[index].formIndexName||(index===0?imgName:'图片 '+(index+1))).replace(/\.[^.]+$/,'').slice(0,60);
}

function a23Layout(old,w,h,paper,name,content){
  const W=Math.max(old.w,w),H=Math.max(old.h,h);
  if(W>12000||H>12000||W*H>32e6)throw Error('排版超过单边 12000 px 或 3200 万像素，请缩小单元或减少间距');
  const insetX=Math.floor((W-w)/2),insetY=Math.floor((H-h)/2);
  const box=(x,y,w,h)=>({x:x+insetX,y:y+insetY,w,h});
  return ()=>{
    if(W!==old.w||H!==old.h)a12ResizeDocument(W,H,'top-left');
    const doc=docSize(),start=layers.length;
    layers.push(a12PresetElement('elrect','纸底',{x:0,y:0,w:W,h:H},doc,
      {x:0,y:0,w:1,h:1,fill:'1',color:paper}));
    content(doc,box);
    const id=uid();
    layers.slice(start).forEach(layer=>{layer.groupId=id;layer.groupName=name;});
  };
}

function a23Lengths(total,count,raw){
  const fields=String(raw??'').trim()?String(raw).split(/[,，]/):[];
  if(fields.length>count)throw Error('指定宽高的项数超过切片数');
  const values=Array.from({length:count},(_,index)=>{
    const value=fields[index]?.trim();
    return value?a23Integer(value,1,total,'切片宽高'):0;
  });
  const free=values.filter(n=>!n).length,left=total-values.reduce((sum,n)=>sum+n,0);
  if(left<free||(!free&&left!==0))throw Error('切片宽高总和需等于原图，空位可自动分配');
  let rest=left,remaining=free;
  return values.map(n=>{
    if(n)return n;
    const length=Math.floor(rest/remaining);
    rest-=length;remaining--;
    return length;
  });
}

function a23Strips(old,opts){
  const index=a23Source(),src=images[index]||img,w=src.naturalWidth,h=src.naturalHeight;
  const count=a23Integer(opts.count??3,2,24,'切片数');
  const gap=a23Integer(opts.gap??24,0,1200,'间距');
  const vertical=opts.axis==='y',length=vertical?h:w;
  const sizes=a23Lengths(length,count,opts.sizes);
  const extra=gap*(count-1);
  return a23Layout(old,w+(vertical?0:extra),h+(vertical?extra:0),opts.paper||'#ede8e0','长图切片',(_doc,box)=>{
    let offset=0;
    sizes.forEach((size,i)=>{
      const start=offset+i*gap;
      const crop=vertical?{x:0,y:offset/h,w:1,h:size/h}:{x:offset/w,y:0,w:size/w,h:1};
      const destination=vertical?box(0,start,w,size):box(start,0,size,h);
      const layer=a12Image(index,crop,destination,'切片 '+String(i+1).padStart(2,'0'));
      layer.stripIndex=i+1;
      layers.push(layer);
      offset+=size;
    });
  });
}

function a23Caption(text,label,area,doc,ink){
  if(!text||area.h<1||area.w<1)return;
  layers.push(a12PresetElement('eltext',label,area,doc,{
    text, x:.5,y:.48,align:'1',fit:'shrink',width:.94,size:.77,lh:1.12,
    face:'kai',tracking:0,bold:'0',color:ink
  }));
}

function a23Postcards(old,opts,sheet){
  const indexes=sheet?images.map((_image,index)=>index):[a23Source()];
  const border=a23Integer(opts.border??48,0,1400,'纸边');
  const footer=a23Integer(opts.footer??118,0,1400,'额外底边');
  const scale=a23Integer(opts.scale??100,10,100,'图片缩放')/100;
  const gap=sheet?a23Integer(opts.gap??28,0,1200,'拼版间距'):0;
  const columns=sheet?Math.min(indexes.length,a23Integer(opts.cols??2,1,8,'列数')):1;
  const paper=opts.paper||'#f6efe2',ink=opts.ink||'#48372f';
  const items=indexes.map(index=>{
    const src=images[index]||img;
    const w=Math.max(1,Math.round(src.naturalWidth*scale)),h=Math.max(1,Math.round(src.naturalHeight*scale));
    return {index,w,h,title:opts.hideTitle?'':String(opts.title||a23Title(index)).slice(0,60)};
  });
  const cellW=Math.max(...items.map(item=>item.w))+2*border;
  const cellH=Math.max(...items.map(item=>item.h))+2*border+footer;
  const rows=Math.ceil(items.length/columns);
  const W=columns*cellW+(columns-1)*gap,H=rows*cellH+(rows-1)*gap;
  const signature=String(opts.signature||'').slice(0,60);
  return a23Layout(old,W,H,paper,sheet?'明信片拼版':'明信片',(doc,box)=>{
    for(const [i,item] of items.entries()){
      const x=(i%columns)*(cellW+gap),y=Math.floor(i/columns)*(cellH+gap);
      const photoX=x+Math.floor((cellW-item.w)/2),photoY=y+border+Math.floor((cellH-item.h-2*border-footer)/2);
      layers.push(a12Image(item.index,{x:0,y:0,w:1,h:1},box(photoX,photoY,item.w,item.h),'插图 · '+a23Title(item.index)));
      const yBottom=photoY+item.h,space=cellH+y-yBottom;
      const areaH=Math.min(space*.7,item.w*.058),innerW=Math.max(1,item.w*.92);
      const labelX=photoX+(item.w-innerW)/2;
      if(item.title&&signature){
        a23Caption(item.title,'明信片标题',box(labelX,yBottom+space*.16,innerW,areaH*.57),doc,ink);
        a23Caption(signature,'明信片署名',box(labelX,yBottom+space*.59,innerW,areaH*.36),doc,ink);
      }else{
        a23Caption(item.title||signature,item.title?'明信片标题':'明信片署名',
          box(labelX,yBottom+space*.22,innerW,areaH),doc,ink);
      }
    }
  });
}

function a23Preset(key,doc,options){
  if(key==='strips')return a23Strips(doc,options);
  return a23Postcards(doc,options,key==='postcards');
}

function a23PresetControls(presets,guard){
  const forms=document.createElement('div');
  forms.className='a23-presets';
  forms.innerHTML='<details><summary>长图切片</summary><div class="collage-controls">'+
    '<label>切片顺序<select data-option="axis"><option value="x">从左到右</option><option value="y">从上到下</option></select></label>'+
    '<label>切片数<input data-option="count" type="number" min="2" max="24" value="3"></label>'+
    '<label>间距 px<input data-option="gap" type="number" min="0" max="1200" value="24"></label>'+
    '<label>背景<input data-option="paper" type="color" value="#ede8e0"></label>'+
    '<label class="a23-wide">指定宽度或高度（选填，逗号分隔）<input data-option="sizes" type="text" placeholder="留空等分，例如 300,,450"></label>'+
    '<button type="button" data-collage-preset="strips">应用长图切片</button></div></details>'+
    '<details><summary>明信片与拼版</summary><div class="collage-controls">'+
    '<label>纸边 px<input data-option="border" type="number" min="0" max="1400" value="48"></label>'+
    '<label>额外底边 px<input data-option="footer" type="number" min="0" max="1400" value="118"></label>'+
    '<label>纸色<input data-option="paper" type="color" value="#f6efe2"></label>'+
    '<label>字色<input data-option="ink" type="color" value="#48372f"></label>'+
    '<label>图片尺寸 %<input data-option="scale" type="number" min="10" max="100" value="100"></label>'+
    '<label>拼版列数<input data-option="cols" type="number" min="1" max="8" value="2"></label>'+
    '<label>拼版间距 px<input data-option="gap" type="number" min="0" max="1200" value="28"></label>'+
    '<label class="a23-wide">统一标题<input data-option="title" type="text" maxlength="60" placeholder="留空使用素材名"></label>'+
    '<label class="a23-wide">署名（选填）<input data-option="signature" type="text" maxlength="60"></label>'+
    '<label class="a23-check"><input data-option="hideTitle" type="checkbox">隐藏标题</label>'+
    '<button type="button" data-collage-preset="postcard">制作单张</button>'+
    '<button type="button" data-collage-preset="postcards">全部素材拼版</button></div></details>';
  presets.after(forms);
  for(const button of forms.querySelectorAll('[data-collage-preset]')){
    button.onclick=()=>guard(()=>{
      const inputs=button.closest('details').querySelectorAll('[data-option]');
      const options=Object.fromEntries(Array.from(inputs,input=>[input.dataset.option,input.type==='checkbox'?input.checked:input.value]));
      a12ApplyPreset(button.dataset.collagePreset,options);
    });
  }
}

