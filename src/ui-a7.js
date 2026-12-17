const docTools=document.createElement('details');docTools.id='docTools';
docTools.innerHTML='<summary>画布与图片 <span id="docDimensions"></span></summary><div class="doc-controls"><button id="addImage">＋ 追加图片</button><label>宽 px <input id="docWidth" type="number" min="1" step="1"></label><label>高 px <input id="docHeight" type="number" min="1" step="1"></label><select id="docAnchor" aria-label="扩展锚点"><option value="center">居中扩展</option><option value="top-left">向右下扩展</option></select><button id="expandDocument">扩展画布</button></div><p>新增区域透明；保留图片像素尺寸。首次多选以第一张建立画布，其余加入图层。调整层只影响下方的合成结果。</p>';
$('header').after(docTools);
const importInput=document.createElement('input');importInput.type='file';importInput.accept='image/jpeg,image/png,image/webp';importInput.multiple=true;importInput.hidden=true;document.body.append(importInput);
$('#addImage').onclick=()=>importInput.click();importInput.onchange=()=>{loadFile(importInput.files);importInput.value='';};
$('#expandDocument').onclick=()=>{try{expandCanvas(Number($('#docWidth').value),Number($('#docHeight').value),$('#docAnchor').value);}catch(e){setHint(e.message,true);}};
const a7Render=render;
render=function(){a7Render();if(img){const d=docSize();$('#docDimensions').textContent=d.w+' × '+d.h;for(const [id,n]of [['docWidth',d.w],['docHeight',d.h]])if(document.activeElement!==$('#'+id))$('#'+id).value=n;}};
const a7Layers=buildLayers;
buildLayers=function(){a7Layers();$('#layersPane').querySelectorAll('[data-lid]').forEach(row=>{const L=layers.find(l=>l.id===row.dataset.lid);if(L.key==='image'&&L.label){row.querySelector('.nm').firstChild.textContent=L.label;row.title=L.label;}});};
const styleA7=document.createElement('style');
styleA7.textContent='#docTools{margin:6px 14px;padding:8px 12px;border:1px solid var(--line);font-size:12px;background:var(--paper)}#docTools summary{cursor:pointer;font-weight:600}#docDimensions{margin-left:12px;opacity:.65}.doc-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}.doc-controls input{width:90px}.doc-controls input,.doc-controls select,.direct-mode select{background:var(--paper);color:var(--ink);border:1px solid var(--line);padding:5px}.doc-controls button{padding:6px 10px;border:1px solid var(--line);color:var(--ink);background:var(--paper);cursor:pointer}#docTools p,.direct-mode small{font-size:11px;opacity:.7;line-height:1.6}.direct-mode{padding:10px 0;display:grid;gap:6px}.direct-mode label{display:grid;gap:6px}';
document.head.append(styleA7);
document.querySelectorAll('label[for="file2"]').forEach(e=>e.textContent='＋ 追加图片');
const a7State=FI.state;FI.state=()=>({...a7State(),document:img?{...docSize()}:null,imageCount:images.length});
FI.expandCanvas=expandCanvas;FI.loadFiles=loadFile;FI.renderTo=(...args)=>renderTo(...args);FI.render=()=>render();refreshAll();

