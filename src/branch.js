/* Branch-only tools. Solo is a preview aid, export always uses the whole stack. */
let soloId = null;
const oldRenderTo = renderTo;
renderTo = function(ctx,W,H,tag,strict) {
  const target = layers.find(l => l.id === soloId);
  if (!tag || !target) return oldRenderTo(ctx,W,H,tag,strict);
  const saved=layers.map(l=>l.on);
  try { layers.forEach((l,i)=>l.on=target.mode==='filter' ? i<=layers.indexOf(target)&&saved[i] : l.id===soloId); return oldRenderTo(ctx,W,H,tag,strict); }
  finally { layers.forEach((l,i)=>l.on=saved[i]); }
};
const oldBuildLayers=buildLayers;
buildLayers=function(){
  if(!layers.some(l=>l.id===soloId))soloId=null;
  oldBuildLayers();
  const host=$('#layersPane');
  host.querySelectorAll('[data-lid]').forEach(row=>{
    const L=layers.find(l=>l.id===row.dataset.lid);
    row.dataset.effect=L.key;
    const b=document.createElement('button');b.className='mini'+(soloId===L.id?' on':'');
    b.textContent='◎';b.title='仅预览此层（导出仍包含完整图层）';b.setAttribute('aria-pressed',String(soloId===L.id));
    b.dataset.solo=L.id;b.onclick=e=>{e.stopPropagation();soloId=soloId===L.id?null:L.id;buildLayers();requestRender();};
    row.querySelector('.acts').prepend(b);
  });
  if(soloId){const n=document.createElement('div');n.className='solo-note';n.innerHTML='<span>正在单层预览 · 导出仍为完整合成</span><button>返回合成 ×</button>';n.querySelector('button').onclick=()=>{soloId=null;buildLayers();requestRender();};host.querySelector('.lp-head').after(n);}
  const b=document.createElement('button');b.className='layer-base';b.innerHTML='<span>原图 · 独立位置与尺寸</span><span>编辑原图框 ↗</span>';b.onclick=()=>setTarget('base');host.append(b);
};
const oldBuildParams=buildParams;
buildParams=function(){
  oldBuildParams();const L=selLayer();if(!L)return;
  const b=document.createElement('button');b.className='ref-open';b.innerHTML='技法说明与实例 ↗ <span>FORM INDEX / REFERENCE</span>';
  b.onclick=()=>openReference(L.key);$('#params .ptabs').before(b);
};
// Every effect keeps its own small swatch; nothing overrides the workbench or brand.
updateSkin=function(){
  Array.from(document.body.classList).filter(c=>c.startsWith('fx-')).forEach(c=>document.body.classList.remove(c));
  const el=document.getElementById('branchStatus');if(el)el.textContent=layers.filter(l=>l.on).length+' 层已启用 · 独立控制';
};
const refDialog=document.createElement('dialog');refDialog.id='referenceDialog';
refDialog.innerHTML='<div class="ref-top"><span>FORM INDEX / 技法阅读</span><button type="button" aria-label="关闭技法说明">关闭 ×</button></div><div id="refBody"></div>';
document.body.append(refDialog);refDialog.querySelector('button').onclick=()=>refDialog.close();
refDialog.addEventListener('click',e=>{if(e.target===refDialog){const r=refDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)refDialog.close();}});
function a33GetBranchRefs(){
  return window.__FI_BRANCH_REFS__||(typeof BRANCH_REFS!=='undefined'?BRANCH_REFS:{});
}
function openReference(key){
  const E=EFFECTS[key],rec=a33GetBranchRefs()[key]||{},term=rec.term;
  const refs=rec.works||[];
  const link=s=>/^https?:\/\//.test(s||'')?esc(s):'';
  $('#refBody').innerHTML='<div class="ref-content"><div class="ref-visual">'+(THUMBS[key]||'')+'<p>工具效果示意<br>与右侧历史作品分别标示</p><p>'+esc(E.desc)+'</p></div><div><div class="ref-kicker">'+esc(term?term.category:'工作台工具')+'</div><h2>'+esc(term?term.title:E.name)+'</h2><div class="ref-en">'+esc(term?term.en:E.en)+'</div><p>'+esc(term?term.summary:E.desc)+'</p><p class="ref-scope">'+esc(rec.scope||'工作台中的近似实现，参数与输出请结合原图判断。')+'</p><div class="ref-tabs" role="tablist"><button role="tab" aria-selected="true" data-ref-tab="guide">说明与用法</button><button role="tab" aria-selected="false" data-ref-tab="works">实例与来源 '+refs.length+'</button></div><section class="ref-panel" data-ref-panel="guide"><h3>01 / 如何使用</h3><p>'+esc(term?term.how:'以位置、大小与合成参数组织画面。')+'</p>'+(term&&term.distinction?'<h3>02 / 容易混淆的是</h3><p>'+esc(term.distinction)+'</p>':'')+'<h3>工作台参数</h3><p>'+E.params.map(p=>esc(p.lb)).join(' · ')+'</p></section><section class="ref-panel" data-ref-panel="works" hidden>'+(refs.length?refs.map(w=>'<article class="ref-work">'+(w.inlineImage?'<img src="'+w.inlineImage+'" alt="'+esc(w.title)+'">':'<div class="a33-ref-slim">离线精简交付包已省略词典示例缩略图 · 词条说明与出处完整保留</div>')+'<h3>'+esc(w.title)+'</h3><small>'+esc([w.creator,w.date].filter(Boolean).join(' · '))+'</small><p>'+esc(w.note||'')+'</p><small>'+esc(w.credit||'')+'</small><small>'+esc(w.rights||'')+'</small>'+(link(w.url)?'<a target="_blank" rel="noopener noreferrer" href="'+link(w.url)+'">打开作品来源 ↗</a>':'')+'</article>').join(''):'<p>本条目暂无内置作品图。</p>')+(term&&term.example?'<h3>词典中的实例</h3><p>'+esc(term.example)+'</p>':'')+((term&&term.sources)||[]).map(s=>'<p><a target="_blank" rel="noopener noreferrer" href="'+link(s.url)+'">'+esc(s.title)+' ↗</a></p>').join('')+'<p class="note">说明摘自本机词典。图片在本文件内离线显示；仅点击来源链接时访问外部网站。</p></section></div></div>';
  refDialog.querySelectorAll('[data-ref-tab]').forEach(b=>b.onclick=()=>{refDialog.querySelectorAll('[data-ref-tab]').forEach(t=>t.setAttribute('aria-selected',String(t===b)));refDialog.querySelectorAll('[data-ref-panel]').forEach(p=>p.hidden=p.dataset.refPanel!==b.dataset.refTab);});
  if(!refDialog.open)refDialog.showModal();refDialog.scrollTop=0;
}
document.addEventListener('keydown',e=>{if(refDialog.open)e.stopImmediatePropagation();},true);
refreshAll();
