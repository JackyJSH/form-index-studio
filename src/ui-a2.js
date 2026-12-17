/* A2: additive feedback, navigation, foldaway manual */
Object.assign(SWATCH,{channeloffset:'#4eaaa9',scanlines:'#619486',photocopy:'#88755c',concentric:'#527881'});
const effectRail=document.createElement('section');effectRail.id='effectRail';effectRail.setAttribute('aria-label','已启用效果');document.querySelector('header').after(effectRail);
let lastActive=new Set();
updateSkin=function(){
 const active=layers.filter(l=>l.on), keys=[...new Set(active.map(l=>l.key))];
 Array.from(document.body.classList).filter(c=>c.startsWith('fx-')).forEach(c=>document.body.classList.remove(c));
 effectRail.innerHTML='<span class="rail-title">ACTIVE<br>效果印记</span><div class="rail-items">'+(keys.length?keys.map(k=>'<button class="rail-effect '+(!lastActive.has(k)?'just-added':'')+'" data-rail="'+k+'" title="选中 '+EFFECTS[k].name+'"><span class="rail-art">'+(THUMBS[k]||'')+'</span><span>'+EFFECTS[k].name+'<small>'+active.filter(l=>l.key===k).length+' 层 · 已启用</small></span></button>').join(''):'<span class="rail-empty">启用效果后，这里会留下各自的纹理印记</span>')+'</div>';
 effectRail.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>{selId=active.find(l=>l.key===b.dataset.rail).id;refreshAll();});
 lastActive=new Set(keys);const el=$('#branchStatus');if(el)el.textContent=active.length+' 层 · '+keys.length+' 种效果';
};
const manual=document.createElement('details');manual.id='quickManual';manual.innerHTML='<summary>使用说明 <span>?</span></summary><div class="manual-body"><b>从一张图开始</b><ol><li><strong>载入：</strong>拖放图片，或点「加图」。支持一次最多 8 张。</li><li><strong>加效果：</strong>开关启用；＋复制一层；关闭只隐藏，参数会保留。</li><li><strong>调图层：</strong>点击图层后调参数。▲▼改变叠放顺序；眼睛控制显隐；◎仅预览该层。</li><li><strong>移动与缩放：</strong>右上选择原图／效果／一并，再拖框；Shift 拖角保持比例。</li><li><strong>查看细节：</strong>右下滑杆或 Ctrl+滚轮放大；小图点按或拖动定位；FIT 回到全图。</li><li><strong>基础元素：</strong>点线面文字的「造型模板」可一键起步，再改参数。文字可选择字体或填写本机已安装字体名，缺失时自动回退；输入 \\n 换行，字距、旋转、描边独立可调。</li><li><strong>了解技法：</strong>参数区「技法说明与实例」打开词典说明与作品。</li><li><strong>导出：</strong>PNG 按文档尺寸输出完整合成。◎单层预览不改变导出。</li></ol><p>缩放只改变观看大小；100% 时一个文档像素对应一个 CSS 像素；右下角 100% 按钮同时切到原尺寸预览。小图显示当前预览，框线表示当前可见区域。</p><div class="manual-keys">/ 搜索 · V 切目标 · 0 适应窗口 · 方向键微移</div></div>';
 document.querySelector('.hright').prepend(manual);
const navigatorBox=document.createElement('details');navigatorBox.id='navigator';navigatorBox.open=true;navigatorBox.innerHTML='<summary>全图导航 <span>OVERVIEW</span></summary><div class="nav-body"><div id="miniStage"><canvas id="miniCanvas" width="192" height="132"></canvas><div id="miniViewport"></div><span id="miniEmpty">载入图片后显示全图</span></div><div class="nav-zoom"><button id="navMinus" aria-label="缩小">−</button><input id="navZoom" aria-label="预览缩放" type="range" min="1" max="600" value="100"><button id="navPlus" aria-label="放大">＋</button></div><div class="nav-actions"><input id="navPercent" type="number" min="1" max="600" value="100" aria-label="预览缩放百分比"><span>%</span><button id="navActual">100%</button><button id="navFit">FIT 全图</button></div></div>';
 document.querySelector('.bench').append(navigatorBox);
const mini=$('#miniCanvas'),mctx=mini.getContext('2d'),wrap=$('#cvwrap');let miniBox=null,navRaf=null;
function updateNavigator(){
 if(!img){$('#miniEmpty').hidden=false;$('#miniViewport').hidden=true;return;}
 if(!navigatorBox.open){$('#navZoom').value=Math.round(zoom*100);if(document.activeElement!==$('#navPercent'))$('#navPercent').value=Math.round(zoom*100);return;}
 $('#miniEmpty').hidden=true;const cv=$('#cv');const w=mini.width,h=mini.height,k=Math.min(w/cv.width,h/cv.height);miniBox={x:(w-cv.width*k)/2,y:(h-cv.height*k)/2,w:cv.width*k,h:cv.height*k};
 mctx.clearRect(0,0,w,h);mctx.drawImage(cv,miniBox.x,miniBox.y,miniBox.w,miniBox.h);
 const r=cv.getBoundingClientRect(),v=wrap.getBoundingClientRect();
 const x0=clamp((v.left+wrap.clientLeft-r.left)/r.width,0,1),y0=clamp((v.top+wrap.clientTop-r.top)/r.height,0,1);
 const x1=clamp((v.left+wrap.clientLeft+wrap.clientWidth-r.left)/r.width,0,1),y1=clamp((v.top+wrap.clientTop+wrap.clientHeight-r.top)/r.height,0,1);
 const b=$('#miniViewport');b.hidden=x1<=x0||y1<=y0;b.style.left=(miniBox.x+x0*miniBox.w)+'px';b.style.top=(miniBox.y+y0*miniBox.h)+'px';b.style.width=Math.max(2,(x1-x0)*miniBox.w)+'px';b.style.height=Math.max(2,(y1-y0)*miniBox.h)+'px';
 $('#navZoom').value=Math.round(zoom*100);if(document.activeElement!==$('#navPercent'))$('#navPercent').value=Math.round(zoom*100);
}
function queueNavigator(){if(navRaf)return;navRaf=requestAnimationFrame(()=>{navRaf=null;updateNavigator();});}
const a2Render=render;render=function(){a2Render();queueNavigator();};
const a2Zoom=setZoom;setZoom=function(z){
 if(!img){a2Zoom(z);queueNavigator();return;}
 const cv=$('#cv'),r=cv.getBoundingClientRect(),v=wrap.getBoundingClientRect();const u=(v.left+wrap.clientWidth/2-r.left)/r.width,t=(v.top+wrap.clientHeight/2-r.top)/r.height;
 a2Zoom(z);const nr=cv.getBoundingClientRect();wrap.scrollLeft+=nr.left+u*nr.width-(v.left+wrap.clientWidth/2);wrap.scrollTop+=nr.top+t*nr.height-(v.top+wrap.clientHeight/2);queueNavigator();
};
$('#navMinus').onclick=()=>setZoom(zoom/1.25);$('#navPlus').onclick=()=>setZoom(zoom*1.25);$('#navActual').onclick=()=>setZoom(1);$('#navFit').onclick=()=>{fitZoom();queueNavigator();};
$('#navZoom').oninput=e=>setZoom(Number(e.target.value)/100);
$('#navPercent').onchange=e=>{const n=Number(e.target.value);setZoom(Number.isFinite(n)?n/100:1);e.target.value=Math.round(zoom*100);};
function locateMini(e){if(!img||!miniBox)return;const r=mini.getBoundingClientRect();const u=clamp(((e.clientX-r.left)*mini.width/r.width-miniBox.x)/miniBox.w,0,1),t=clamp(((e.clientY-r.top)*mini.height/r.height-miniBox.y)/miniBox.h,0,1);const cv=$('#cv').getBoundingClientRect(),v=wrap.getBoundingClientRect();wrap.scrollLeft+=cv.left+u*cv.width-v.left-wrap.clientWidth/2;wrap.scrollTop+=cv.top+t*cv.height-v.top-wrap.clientHeight/2;queueNavigator();}
mini.addEventListener('pointerdown',e=>{if(e.button!==0)return;mini.setPointerCapture(e.pointerId);locateMini(e);});mini.addEventListener('pointermove',e=>{if(mini.hasPointerCapture(e.pointerId))locateMini(e);});
mini.addEventListener('dblclick',()=>{fitZoom();queueNavigator();});wrap.addEventListener('scroll',queueNavigator,{passive:true});new ResizeObserver(queueNavigator).observe(wrap);navigatorBox.addEventListener('toggle',queueNavigator);
refreshAll();queueNavigator();

