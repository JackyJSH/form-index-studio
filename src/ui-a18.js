/* A18 editable combinations, compact stack and visual font selection. */
{
  const families=['Arial','Georgia','Consolas','Microsoft YaHei','SimSun','KaiTi','SimHei','FangSong','Segoe UI','Times New Roman','Courier New'];
  let localFamilies=[];
  const oldParams=buildParams;
  buildParams=function(){
    oldParams();
    const L=selLayer();
    if(!L||L.key!=='eltext')return;
    const input=$('#params [data-p="fontCustom"]');
    if(!input)return;
    input.hidden=true;
    const select=document.createElement('select');
    select.className='a18-font';
    select.setAttribute('aria-label','字体');
    const options=[...new Set(['',...families,...localFamilies,L.p.fontCustom||''])];
    for(const name of options){
      const o=document.createElement('option');
      o.value=name;o.textContent=name||'使用上方字体类别';
      o.style.fontFamily=name;select.append(o);
    }
    select.value=L.p.fontCustom||'';
    const preview=document.createElement('div');
    preview.className='a18-font-preview';
    preview.textContent='形态索引 Aa 0123';
    const sync=()=>{preview.style.fontFamily=select.value||'sans-serif';};
    sync();
    select.onchange=()=>documentHistory.perform(()=>{
      L.p.fontCustom=select.value;input.value=select.value;sync();layerCache.clear();requestRender();
    });
    input.after(select,preview);
    if(window.queryLocalFonts){
      const scan=document.createElement('button');
      scan.type='button';scan.textContent='读取本机字体';
      scan.onclick=async()=>{
        try{
          const fonts=await window.queryLocalFonts();
          localFamilies=[...new Set(fonts.map(f=>f.family))].sort((a,b)=>a.localeCompare(b));
          buildParams();
        }catch(e){setHint('字体读取未获允许，可使用列表字体或导入字体文件',true);}
      };
      preview.after(scan);
    }
    const upload=document.createElement('input');
    upload.type='file';upload.accept='.ttf,.otf,.woff,.woff2';upload.hidden=true;
    const importButton=document.createElement('button');
    importButton.type='button';importButton.textContent='导入字体文件';
    importButton.onclick=()=>upload.click();
    upload.onchange=async()=>{
      const file=upload.files[0];if(!file)return;
      try{
        const name='Imported '+file.name;
        const face=new FontFace(name,await file.arrayBuffer());await face.load();document.fonts.add(face);
        localFamilies.push(name);
        documentHistory.perform(()=>{L.p.fontCustom=name;layerCache.clear();refreshAll();});
      }catch(e){setHint('字体文件无法读取',true);}
    };
    preview.after(importButton,upload);
    const texture=document.createElement('select');
    texture.setAttribute('aria-label','字内材质');
    texture.innerHTML='<option value="">字内材质…</option><option value="image">当前素材图</option><option value="stencilrepeat">型纸纹样</option><option value="petalrepeat">花叶纹样</option><option value="dotregister">双色网点</option>';
    texture.onchange=()=>{
      const key=texture.value;if(!key)return;
      documentHistory.perform(()=>{
        const material=newLayer(key);
        Object.assign(material,{mode:'layer',mask:true,opacity:1,x:L.x,y:L.y,w:L.w,h:L.h,rotation:L.rotation||0,srcIdx:L.srcIdx});
        material.label='字内材质 · '+EFFECTS[key].name;
        a21InheritGroup(material,L);
        layers.splice(layers.indexOf(L)+1,0,material);selId=material.id;layerCache.clear();refreshAll();
      });
    };
    preview.after(texture);
  };

  const bar=document.createElement('div');
  bar.className='a18-draw';
  bar.innerHTML='<select aria-label="随机方案风格"><option value="print">轻印刷</option><option value="graphic">图形点缀</option><option value="type">文字海报</option></select><button type="button">抽一个方案</button><button type="button">保留这一组</button>';
  $('#cards').before(bar);
  const [draw,keep]=bar.querySelectorAll('button');
  keep.title='保留当前生成层，下次抽取另建一组';
  keep.onclick=()=>documentHistory.perform(()=>{for(const L of layers)delete L.a18Draft;setHint('当前方案已保留，下次抽取新增一组');});
  draw.onclick=()=>{
    if(!img){setHint('请先载入图片');return;}
    documentHistory.perform(()=>{
      layers=layers.filter(l=>!l.a18Draft);
      const rand=()=>Math.random(),pick=a=>a[Math.floor(rand()*a.length)];
      const theme=bar.querySelector('select').value;
      const keys=theme==='print'?[pick(['woodblockwash','lithogrit','screenink']),pick(['microlabel','emblemfield'])]:
        theme==='graphic'?[pick(['stencilrepeat','petalrepeat']),pick(['elrect','elline'])]:
        [pick(['woodblockwash','lithogrit']),'eltext',pick(['elline','emblemfield'])];
      const palette=pick([['#203850','#b44938'],['#332540','#c28e39'],['#1e3835','#e0cda1']]);
      for(const key of keys){
        const L=newLayer(key);L.a18Draft=true;L.opacity=.25+rand()*.35;
        if(EFFECTS[key].noSrc){
          L.mode='layer';L.w=.25+rand()*.2;L.h=.15+rand()*.15;
          L.x=rand()>.5?.06:.94-L.w;L.y=rand()>.5?.06:.94-L.h;
          L.opacity=.7+rand()*.25;
          if('ink' in L.p)L.p.ink=palette[0];
          if('color' in L.p)L.p.color=palette[1];
          if('bg' in L.p)L.p.bg='clear';
        }
        if(key==='eltext')Object.assign(L.p,{text:'FORM / '+String(Math.floor(rand()*99)).padStart(2,'0'),size:.3,x:.06,y:.5,bold:'1',color:palette[0]});
        layers.push(L);selId=L.id;
      }
      layerCache.clear();refreshAll();setHint('已生成 '+keys.length+' 个可编辑图层；再抽替换本组，撤销可回到上组');
    });
  };
  buildLayers();buildParams();
}

