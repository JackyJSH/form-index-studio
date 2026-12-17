/* A12: local extraction + editable collage, reusing A11 mouse/touch path editor. */
{
 const host=document.createElement('div');host.id='collageTools';
 host.innerHTML='<details open><summary>剪取与复制 <small>原图像素 · 非破坏</small></summary><div class="collage-controls">'+
 '<label>剪片来源<select id="cropSource"><option value="base">原图</option><option value="selected">选中图片层的取景</option></select></label>'+
 '<button id="extractRegion">框选 / 钢笔剪片</button><button id="extractRange">复制已有范围</button>'+
 '<label>新副本数<input id="repeatCount" type="number" min="1" max="8" value="2"></label>'+
 '<label>排列<select id="repeatAxis"><option value="row">横向</option><option value="column">纵向</option></select></label>'+
 '<label>间距 px<input id="repeatGap" type="number" min="0" max="2000" value="24"></label>'+
 '<label>副本尺寸 %<input id="repeatScale" type="number" min="10" max="400" value="100"></label>'+
 '<button id="repeatCrop">复制并自动扩画布</button></div><p>框选后点「生成剪片」。保留原图，新剪片可拖动缩放；多边形 / 钢笔保留透明轮廓。取源图片，不烘焙滤镜，不自动抠人物。</p></details>'+
 '<details><summary>构图预设 <small>生成可编辑图层</small></summary><div id="collagePresets"></div><p>按比例取景，不自动识别人脸；可在生成后改标题、位置和取景。保留已有图层。建议在新图片上试用。</p></details>'+
 '<div class="collage-controls"><label>画布底色<select id="paperMode"><option value="transparent">透明</option><option value="paper">纸白</option><option value="custom">自选</option></select></label><input id="paperColor" type="color" value="#f2ecdf" aria-label="画布底色"></div>';
 docTools.append(host);
 docTools.querySelector('summary').firstChild.textContent='画布 / 剪片 / 排版 ';
 const guard=fn=>{try{fn();}catch(e){setHint(e.message,true);}};
 function startCrop(){
  const owner=a12SourceOwner($('#cropSource').value);
  const proxy={...owner,key:owner.key||'image',range:null};
  FI.editRange(proxy,{external:true,label:'剪取局部',applyLabel:'生成剪片',noInvert:true,
   onApply:range=>guard(()=>a12Extract(owner,range))});
 }
 $('#extractRegion').onclick=()=>guard(startCrop);
 $('#extractRange').onclick=()=>guard(()=>{const owner=a12SourceOwner($('#cropSource').value);a12Extract(owner,copyRange(owner.range));});
 const quick=document.createElement('button');quick.id='quickCrop';quick.type='button';quick.textContent='剪取局部';
 quick.title='从原图或选中图片层框选，生成独立剪片';$('#rangeToggle').after(quick);quick.onclick=()=>guard(startCrop);
 $('#repeatCrop').onclick=()=>guard(()=>a12Arrange(+$('#repeatCount').value,$('#repeatAxis').value,+$('#repeatGap').value,+$('#repeatScale').value/100));
 $('#paperMode').onchange=()=>guard(()=>{if(!img)throw Error('请先上传图片');DOC.background=$('#paperMode').value==='transparent'?null:$('#paperColor').value;requestRender();});
 $('#paperColor').oninput=()=>{if(img){$('#paperMode').value='custom';DOC.background=$('#paperColor').value;requestRender();}};
 for(const preset of A12_PRESETS.filter(item=>!item.configurable)){
  const button=document.createElement('button');button.type='button';button.dataset.collagePreset=preset.key;
  button.innerHTML='<b>'+esc(preset.name)+'</b><small>'+esc(preset.desc)+'</small>';
  button.onclick=()=>guard(()=>a12ApplyPreset(preset.key));$('#collagePresets').append(button);
 }
 a23PresetControls($('#collagePresets'),guard);
 const syncStripExport=a24StripExport($('.a23-presets details'));
 $('#docAnchor').innerHTML=[['center','居中'],['top-left','左上固定'],['top','上边固定'],['top-right','右上固定'],['left','左边固定'],['right','右边固定'],['bottom-left','左下固定'],['bottom','下边固定'],['bottom-right','右下固定']].map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('');

 const oldParams=buildParams;
 buildParams=function(){
  oldParams();const L=selLayer();if(!L||!L.crop||L.mode==='filter')return;
  const pane=$('#params [data-pane="frame"]');if(!pane)return;
  const section=document.createElement('div');section.className='crop-fields';
  section.innerHTML='<strong>剪片源区域 <small>相对源图片 %</small></strong><div class="collage-controls">'+
   ['x','y','w','h'].map((key,i)=>'<label>'+['左','上','宽','高'][i]+'<input data-crop="'+key+'" type="number" step="0.1" value="'+(L.crop[key]*100).toFixed(1)+'"></label>').join('')+
   '</div><div class="collage-controls"><label>边框 px<input data-border="width" type="number" min="0" max="100" value="'+(L.border?.width||0)+'"></label><input data-border="color" type="color" value="'+(L.border?.color||'#f2ecdf')+'" aria-label="剪片边框颜色"></div><small>原图取景的缩放和中心在此源区域内生效；边框沿剪片外框。</small>';
  pane.prepend(section);
  section.querySelectorAll('[data-crop]').forEach(input=>input.onchange=()=>guard(()=>{
   const value=+input.value/100,key=input.dataset.crop;
   if(!Number.isFinite(value)||(key==='w'||key==='h'?value<=0||value>4:value < -2||value>3)){input.value=(L.crop[key]*100).toFixed(1);throw Error('源区域宽高需大于 0 且不超过 400%；位置 -200–300%');}
   L.crop[key]=value;layerCache.clear();requestRender();
  }));
  section.querySelectorAll('[data-border]').forEach(input=>input.oninput=()=>{
   const width=+section.querySelector('[data-border="width"]').value;
   L.border={width:clamp(Number.isFinite(width)?width:0,0,100),color:section.querySelector('[data-border="color"]').value};layerCache.clear();requestRender();
  });
 };
 const oldRender=render;render=function(){
  oldRender();syncStripExport();quick.disabled=!img;$('#incBase').checked=includeBase;$('#baseWrap').classList.toggle('on',includeBase);
  if(img){$('#paperMode').value=DOC.background?'custom':'transparent';if(DOC.background)$('#paperColor').value=DOC.background;}
 };
 FI.collage={extract:a12Extract,arrange:a12Arrange,preset:a12ApplyPreset,resize:a12ResizeDocument};
 const note=document.createElement('p');note.textContent='剪片排版：画布 / 剪片 / 排版中选择来源，框选或钢笔圈定后生成剪片；副本排列可自动扩画布。构图预设的标题、剪片、线框都是独立图层，在「框与取景」修改剪片源区域。原图和效果层的作用范围与剪片选区互不替代。';manual.append(note);
 refreshAll();
}
