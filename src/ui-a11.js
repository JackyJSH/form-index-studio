/* A11 compact active summary and transient, category-specific visual feedback. */
{
  effectRail.remove();
  const status = $('.hstat');
  status.innerHTML = '<details id="activeEffects"><summary><span class="active-kicker">已启用</span><strong id="activeCount">0</strong><span id="activeDots" aria-hidden="true"></span></summary><div id="activeList"></div></details>';
  const toast = document.createElement('div');
  toast.id = 'effectToast';
  toast.role = 'status';
  toast.hidden = true;
  const pulse = document.createElement('div');
  pulse.id = 'effectPulse';
  pulse.setAttribute('aria-hidden', 'true');
  $('#bench').append(pulse, toast);
  const tones = { color:'#e894b9', print:'#e6b361', digit:'#a5b9fa', layout:'#8cc4df',
    mask:'#c6a4ed', ornament:'#dfaf7c', typefx:'#e7c786', basic:'#ded1bd' };
  let seen = new Set(), timer = 0, animations = [];
  const hue = layer => SWATCH[layer.key] || tones[EFFECTS[layer.key].cat] || '#dea27f';
  function showFeedback(layer, count) {
    const effect = EFFECTS[layer.key];
    const color = hue(layer);
    toast.innerHTML = '<span class="effect-mark">' + (THUMBS[layer.key] || '') + '</span><span><small>效果已启用</small><b>' +
      esc(effect.name) + (count > 1 ? ' +' + (count-1) : '') + '</b></span>';
    toast.style.setProperty('--effect-ink', color);
    pulse.style.setProperty('--effect-ink', color);
    pulse.dataset.family = effect.cat;
    toast.hidden = false;
    for (const animation of animations) animation.cancel();
    animations = [];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animations.push(pulse.animate([{opacity:.60},{opacity:0}],{duration:1150,easing:'ease-out'}));
      animations.push(toast.animate([{transform:'translateY(5px)',opacity:0},{transform:'none',opacity:1}],{duration:210,easing:'ease-out'}));
    }
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 1900);
  }
  updateSkin = function () {
    const active = layers.filter(l => l.on);
    const keys = new Map();
    for (const l of active) {
      const entry = keys.get(l.key);
      if (entry) { entry.count++; entry.layer = l; }
      else keys.set(l.key,{count:1,layer:l});
    }
    $('#activeCount').textContent = active.length;
    $('#activeDots').innerHTML = [...keys.values()].slice(0,3).map(e => '<i style="background:'+hue(e.layer)+'"></i>').join('');
    $('#activeEffects summary').title = active.length + ' 层 · ' + keys.size + ' 种';
    if ($('#activeEffects').open) paintList(keys);
    const added = active.filter(l => l.key !== 'image' && !seen.has(l.id));
    seen = new Set(active.map(l => l.id));
    if (added.length) showFeedback(added.find(l=>l.id===selId) || added.at(-1), added.length);
  };
  function paintList(keys) {
    const list = $('#activeList');
    list.replaceChildren();
    if (!keys.size) { list.textContent = '还没有启用图层'; return; }
    for (const {layer,count} of [...keys.values()].reverse()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.setProperty('--effect-ink',hue(layer));
      button.innerHTML = '<i></i><span>'+esc(EFFECTS[layer.key].name)+'</span><small>'+count+' 层</small>';
      button.onclick = () => { selId=layer.id; $('#activeEffects').open=false; refreshAll(); };
      list.append(button);
    }
  }
  $('#activeEffects').addEventListener('toggle', updateSkin);
  document.addEventListener('pointerdown', e => {
    const active = $('#activeEffects');
    if (active.open && !active.contains(e.target)) active.open = false;
  });
  updateSkin();
}

/* The draft holds a current shape and any other shapes already drawn. */
{
  const bench=$('#bench'),wrap=$('#cvwrap');
  const toggle=document.createElement('button'),show=document.createElement('button');
  toggle.type=show.type='button';toggle.id='rangeToggle';show.id='rangeOutlineToggle';
  toggle.setAttribute('aria-controls','rangeEditor');
  show.textContent='轮廓';show.title='显示或隐藏选中范围的轮廓';
  $('#opReset').after(toggle,show);

  const toolbar=document.createElement('div');
  toolbar.id='rangeEditor';toolbar.hidden=true;
  toolbar.innerHTML='<div class="range-tools"><button type="button" data-range-tool="rect">矩形</button>'+
    '<button type="button" data-range-tool="poly">多边形</button><button type="button" data-range-tool="pen">钢笔</button>'+
    '<button type="button" data-range-tool="brush">画笔</button><label id="rangeBrushWrap" hidden>笔宽 <input id="rangeBrush" type="range" min="1" max="25" step="0.5" value="4"></label>'+
    '<button type="button" id="rangeNew">＋ 区域</button><button type="button" id="rangeInvert">反选</button></div>'+
    '<div class="range-tools"><button type="button" id="rangeDraftEnabled" role="switch">启用蒙版</button>'+
    '<button type="button" id="rangeUndo">撤回</button>'+
    '<button type="button" id="rangeClear">清除蒙版</button><button type="button" id="rangeCancel">取消</button>'+
    '<button type="button" id="rangeApply">应用</button></div><small id="rangeHint"></small>';
  bench.append(toolbar);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.id='rangeOverlay';svg.setAttribute('aria-hidden','true');
  const passive=svg.cloneNode();passive.id='rangePassive';passive.hidden=true;
  wrap.append(passive,svg);

  let draft=null,gesture=null,rotationDragging=false,brushDragging=false,showOutline=true;
  const chooseOwner=()=>img?(opTarget==='base'?BASE:selLayer()||(opTarget==='both'&&includeBase?BASE:null)):null;
  const ownerName=owner=>owner===BASE?'原图':EFFECTS[owner.key].name;
  const points=nodes=>nodes.map(node=>({...node}));
  const current=()=>({nodes:points(draft.nodes),tool:draft.tool,brush:draft.brush,closed:draft.closed});
  const parts=()=>[...draft.parts,...(a26HasShape(draft)?[current()]:[])];
  const preserve=({nodes,tool,brush})=>({nodes:points(nodes),tool,brush});

  function remember(){
    draft.history.push({...current(),parts:draft.parts.map(a26PartCopy),inverted:draft.inverted,rotation:draft.rotation,enabled:draft.enabled});
    if(draft.history.length>32)draft.history.shift();
  }
  function closeEditor(){
    draft=null;gesture=null;rotationDragging=brushDragging=false;
    toolbar.hidden=true;$('#rangeApply').textContent='应用';$('#rangeInvert').hidden=false;
    bench.classList.remove('range-editing');svg.replaceChildren();
    syncButtons();drawPassive();
  }
  function openEditor(owner,options={}){
    if(!owner)return;
    const panel=$('#mobilePanels [aria-expanded="true"]');
    if(document.body.classList.contains('mobile-workspace')&&panel)panel.click();
    const range=copyRange(owner.range);
    draft={owner,options,documentSize:JSON.stringify(docSize()),mode:owner.mode,
      tool:range?.tool||(options.external?'rect':'poly'),nodes:range?.nodes||[],parts:range?.parts||[],
      brush:range?.brush||.04,closed:!!range,inverted:!!range?.inverted,rotation:range?.rotation||0,
      enabled:range?.enabled!==false,feather:range?.feather||0,history:[]};
    toolbar.hidden=false;$('#rangeApply').textContent=options.applyLabel||'应用';
    $('#rangeInvert').hidden=!!options.noInvert;bench.classList.add('range-editing');
    syncEditor();updateOverlays();
  }
  function apply(){
    if(!draft||(!draft.options.external&&chooseOwner()!==draft.owner))return;
    const shapes=parts().map(preserve);
    if(!shapes.length)return;
    const range={...shapes[0],inverted:draft.inverted,rotation:draft.rotation,enabled:draft.enabled,feather:draft.feather};
    if(shapes.length>1)range.parts=shapes.slice(1);
    const {owner,options}=draft;
    documentHistory.perform(()=>{
      closeEditor();
      if(options.onApply){options.onApply(range);return;}
      owner.range=range;buildParams();requestRender();
      setHint('已应用「'+ownerName(owner)+'」的 '+shapes.length+' 片范围');
    });
  }
  function undo(){
    if(!draft?.history.length)return;
    Object.assign(draft,draft.history.pop());syncEditor();
  }
  function nextPart(tool){
    if(!draft)return;
    if(a26HasShape(draft))draft.parts.push({...current(),closed:true});
    draft.tool=tool;draft.nodes=[];draft.closed=false;
  }
  function focusPart(index){
    if(index===draft.parts.length)return;
    const part=draft.parts.splice(index,1)[0];
    if(a26HasShape(draft))draft.parts.push({...current(),closed:true});
    Object.assign(draft,{tool:part.tool,nodes:part.nodes,brush:part.brush||.04,closed:true});
  }
  function toggleEnabled(owner){
    if(!owner.range){openEditor(owner);return;}
    documentHistory.perform(()=>{
      owner.range.enabled=owner.range.enabled===false;
      if(draft?.owner===owner)draft.enabled=owner.range.enabled;
      buildParams();updateOverlays();requestRender();
    });
  }
  toggle.onclick=()=>draft?closeEditor():openEditor(chooseOwner());
  show.onclick=()=>{showOutline=!showOutline;syncButtons();drawPassive();};
  toolbar.querySelectorAll('[data-range-tool]').forEach(button=>button.onclick=()=>{
    if(!draft||draft.parts.length>=31&&a26HasShape(draft))return;
    remember();nextPart(button.dataset.rangeTool);syncEditor();
  });
  $('#rangeNew').onclick=()=>{if(draft){remember();nextPart(draft.tool);syncEditor();}};
  $('#rangeDraftEnabled').onclick=()=>{if(draft){remember();draft.enabled=!draft.enabled;syncEditor();}};
  $('#rangeCancel').onclick=closeEditor;
  $('#rangeUndo').onclick=undo;$('#rangeApply').onclick=apply;
  $('#rangeInvert').onclick=()=>{if(draft){remember();draft.inverted=!draft.inverted;syncEditor();}};
  $('#rangeClear').onclick=()=>{
    if(!draft)return;
    documentHistory.perform(()=>{
      delete draft.owner.range;closeEditor();buildParams();requestRender();setHint('已恢复完整作用范围');
    });
  };
  const brush=$('#rangeBrush');
  brush.addEventListener('pointerdown',()=>{if(draft){remember();brushDragging=true;}});
  for(const type of ['change','pointercancel','blur'])brush.addEventListener(type,()=>{brushDragging=false;});
  brush.oninput=()=>{
    if(!draft)return;
    if(!brushDragging)remember();
    draft.brush=Number(brush.value)/100;drawEditor();
  };
  const syncRotation=rotationFields(toolbar,{
    kind:'draft',label:'遮罩旋转',
    onDragStart:()=>{if(draft){remember();rotationDragging=true;}},
    onDragEnd:()=>{rotationDragging=false;},
    read:()=>draft?.closed&&!gesture?draft.rotation||0:null,
    write:angle=>{
      if(!rotationDragging)remember();
      const {w,h}=docSize();
      rotateSelection(draft,rangeFrame(draft.owner,w,h),angle);syncEditor();
    }
  });

  function syncViewport(element,owner){
    const R=canvasRectInWrap(),x=wrap.scrollLeft,y=wrap.scrollTop,W=wrap.clientWidth,H=wrap.clientHeight;
    Object.assign(element.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'});
    element.setAttribute('viewBox','0 0 '+W+' '+H);
    const frame=rangeFrame(owner,R.w,R.h);
    frame.x+=R.left-x;frame.y+=R.top-y;
    return frame;
  }
  function pathMarkup(part,frame,closed){
    const d=[];
    traceRange({
      moveTo:(...v)=>d.push('M',...v),lineTo:(...v)=>d.push('L',...v),
      bezierCurveTo:(...v)=>d.push('C',...v),closePath:()=>d.push('Z')
    },part.nodes,frame,closed&&part.tool!=='brush');
    return d.join(' ');
  }
  function shapeMarkup(part,frame,index,interactive=false){
    const tags=[],brushed=part.tool==='brush',width=(part.brush||.04)*Math.min(frame.w,frame.h);
    const d=pathMarkup(part,frame,part.closed!==false);
    const shape=brushed&&part.nodes.length===1
      ? '<circle cx="'+(frame.x+part.nodes[0].x*frame.w)+'" cy="'+(frame.y+part.nodes[0].y*frame.h)+'" r="'+width/2+'"'
      : '<path d="'+d+'"';
    const paint=brushed?' class="a26-brush" stroke-width="'+width+'"':
      ' class="range-shape"'+(part.closed===false?' fill="none"':'');
    tags.push(shape+paint+'/>');
    if(interactive&&(part.closed||brushed)){
      const hit=brushed?' stroke-width="'+Math.max(12,width)+'"':'';
      tags.push(shape+' class="range-body'+(brushed?' a26-brush-hit':'')+'" data-part="'+index+'"'+hit+'/>');
    }
    return tags.join('');
  }
  function rotationMarkup(frame){
    return frame.angle?' transform="rotate('+frame.angle+' '+(frame.x+frame.w/2)+' '+(frame.y+frame.h/2)+')"':'';
  }
  function drawPassive(){
    const owner=chooseOwner(),range=owner&&a26Active(owner);
    passive.toggleAttribute('hidden',!showOutline||!range||!!draft);
    if(passive.hasAttribute('hidden'))return;
    const frame=syncViewport(passive,owner);
    passive.innerHTML='<g'+rotationMarkup(frame)+'>'+a26Parts(range).map(part=>shapeMarkup(part,frame,0)).join('')+'</g>';
  }
  function drawEditor(){
    if(!draft)return;
    const frame=syncViewport(svg,draft.owner),markup=draft.parts.map((part,i)=>shapeMarkup(part,frame,i,true));
    markup.push(shapeMarkup(draft,frame,draft.parts.length,true));
    if(draft.tool!=='brush')draft.nodes.forEach((n,i)=>{
      const x=frame.x+n.x*frame.w,y=frame.y+n.y*frame.h,hx=(n.hx||0)*frame.w,hy=(n.hy||0)*frame.h;
      if(hx||hy){
        markup.push('<line x1="'+(x-hx)+'" y1="'+(y-hy)+'" x2="'+(x+hx)+'" y2="'+(y+hy)+'"/>');
        for(const side of [-1,1])markup.push('<circle cx="'+(x+side*hx)+'" cy="'+(y+side*hy)+
          '" class="range-handle" r="4" data-handle="'+i+'" data-side="'+side+'"/>');
      }
      markup.push('<circle cx="'+x+'" cy="'+y+'" class="range-node'+(i===0?' first':'')+'" r="5" data-node="'+i+'"/>');
    });
    svg.innerHTML='<g'+rotationMarkup(frame)+'>'+markup.join('')+'</g>';
  }
  function syncButtons(){
    const owner=chooseOwner();
    toggle.disabled=!owner;toggle.textContent=owner?.range?'范围 ✓':'作用范围';
    toggle.title=owner?'打开或收起范围编辑':'请选择一个图层';
    toggle.setAttribute('aria-expanded',String(!!draft));
    toggle.setAttribute('aria-pressed',String(!!draft));
    show.disabled=!owner?.range;
    show.setAttribute('aria-pressed',String(showOutline));
  }
  function syncEditor(){
    if(!draft)return;
    toolbar.querySelectorAll('[data-range-tool]').forEach(b=>b.setAttribute('aria-pressed',String(draft.tool===b.dataset.rangeTool)));
    $('#rangeInvert').setAttribute('aria-pressed',String(draft.inverted));
    $('#rangeApply').disabled=!parts().length||!!gesture;
    $('#rangeUndo').disabled=!draft.history.length||!!gesture;
    $('#rangeClear').disabled=!draft.owner.range;
    $('#rangeNew').disabled=!a26HasShape(draft)||!!gesture||draft.parts.length>=31;
    $('#rangeDraftEnabled').hidden=!!draft.options.external;
    $('#rangeDraftEnabled').setAttribute('aria-checked',String(draft.enabled));
    $('#rangeBrushWrap').hidden=draft.tool!=='brush';
    brush.value=String(draft.brush*100);
    const hint=draft.closed?'拖动轮廓移动该区域，或点「＋ 区域」继续添加。':
      {rect:'拖出矩形，可从画布外开始。',poly:'逐点添加，可在画布外落点。',pen:'点按为角点，拖出曲线手柄。',brush:'按住拖动绘制蒙版，可继续添加笔迹。'}[draft.tool];
    $('#rangeHint').textContent=(draft.options.label||ownerName(draft.owner))+' · '+hint;
    syncButtons();syncRotation();drawEditor();drawPassive();
  }

  function localPoint(event){
    const R=$('#cv').getBoundingClientRect(),frame=rangeFrame(draft.owner,R.width,R.height);
    const p=rotatePoint({x:event.clientX-R.left,y:event.clientY-R.top},frame,-frame.angle);
    return {x:(p.x-frame.x)/frame.w,y:(p.y-frame.y)/frame.h};
  }
  svg.addEventListener('pointerdown',event=>{
    if(!draft||gesture||event.button!==0)return;
    const handle=event.target.closest('[data-handle]'),anchor=event.target.closest('[data-node]'),body=event.target.closest('[data-part]');
    if(!draft.closed&&!handle&&anchor?.dataset.node==='0'&&draft.nodes.length>=3){
      event.preventDefault();remember();draft.closed=true;syncEditor();return;
    }
    const moving=!!body&&draft.closed&&(draft.tool!=='brush'||event.altKey)&&!event.shiftKey;
    if(draft.nodes.length>=160&&!draft.closed&&draft.tool!=='brush'&&!handle&&!anchor)return;
    if(!handle&&!anchor&&!moving&&draft.closed&&draft.parts.length>=31)return;
    event.preventDefault();remember();
    const p=localPoint(event);
    gesture={id:event.pointerId,start:p,x:event.clientX,y:event.clientY};
    if(handle){gesture.kind='handle';gesture.index=+handle.dataset.handle;gesture.side=+handle.dataset.side;}
    else if(anchor){gesture.kind='anchor';gesture.index=+anchor.dataset.node;}
    else if(moving){focusPart(+body.dataset.part);gesture.kind='move';gesture.nodes=points(draft.nodes);}
    else{
      if(draft.closed)nextPart(draft.tool);
      if(draft.tool==='rect')gesture.kind='rect';
      else if(draft.tool==='brush'){gesture.kind='brush';draft.nodes.push(p);}
      else{
        gesture.kind=draft.tool==='pen'?'handle':'point';
        gesture.index=draft.nodes.length;gesture.side=1;draft.nodes.push(p);
      }
    }
    svg.setPointerCapture(event.pointerId);syncEditor();
  });
  svg.addEventListener('pointermove',event=>{
    if(!draft||!gesture||event.pointerId!==gesture.id)return;
    if(Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<3&&!gesture.moved)return;
    gesture.moved=true;
    const p=localPoint(event),n=draft.nodes[gesture.index];
    if(gesture.kind==='rect'){
      const start=gesture.start;draft.nodes=[start,{x:p.x,y:start.y},p,{x:start.x,y:p.y}];draft.closed=true;
    }else if(gesture.kind==='brush'){
      const last=gesture.last||gesture;
      if(draft.nodes.length<512&&Math.hypot(event.clientX-last.x,event.clientY-last.y)>=2){
        draft.nodes.push(p);gesture.last={x:event.clientX,y:event.clientY};
      }
    }else if(gesture.kind==='move'){
      const dx=p.x-gesture.start.x,dy=p.y-gesture.start.y;
      draft.nodes=gesture.nodes.map(n=>({...n,x:n.x+dx,y:n.y+dy}));
    }else if(gesture.kind==='anchor'){n.x=p.x;n.y=p.y;}
    else if(gesture.kind==='handle'){n.hx=(p.x-n.x)*gesture.side;n.hy=(p.y-n.y)*gesture.side;}
    drawEditor();
  });
  function endGesture(event){
    if(!gesture||event.pointerId!==gesture.id)return;
    const revert=event.type!=='pointerup'||(gesture.kind==='rect'&&!gesture.moved);
    if(!revert&&gesture.kind==='brush')draft.closed=true;
    gesture=null;if(revert)undo();else syncEditor();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,endGesture);
  wrap.addEventListener('scroll',()=>{if(draft)drawEditor();else drawPassive();},{passive:true});
  document.addEventListener('keydown',event=>{
    if(!draft||!['Escape','Enter','Backspace','Delete','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','v','V'].includes(event.key))return;
    if(event.target.matches('input')&&event.key!=='Escape')return;
    event.stopImmediatePropagation();
    if(event.key==='Escape'){event.preventDefault();closeEditor();}
    if(event.key==='Enter'&&event.target.tagName!=='BUTTON'){event.preventDefault();apply();}
    if(event.key==='Backspace'||event.key==='Delete'){event.preventDefault();undo();}
  },true);

  const previousOverlay=updateOverlays;
  updateOverlays=function(){
    previousOverlay();
    const owner=chooseOwner();
    if(draft&&(!img||(!draft.options.external&&(draft.owner!==owner||draft.mode!==owner?.mode))||
        draft.documentSize!==JSON.stringify(docSize())))closeEditor();
    syncButtons();if(draft)drawEditor();drawPassive();
  };
  const previousParams=buildParams;
  buildParams=function(){
    previousParams();
    const layer=selLayer(),tabs=$('#params .ptabs');
    if(!layer||!tabs)return;
    const row=document.createElement('div');row.className='range-param a26-range-param';
    const enable=document.createElement('button'),edit=document.createElement('button');
    enable.type=edit.type='button';enable.setAttribute('role','switch');
    const on=!!a26Active(layer);
    enable.setAttribute('aria-checked',String(on));enable.textContent='限制范围';
    enable.onclick=()=>{setTarget('layer');toggleEnabled(layer);};
    edit.textContent=layer.range?'编辑蒙版':'绘制蒙版';
    edit.onclick=()=>{setTarget('layer');if(draft?.owner===layer)closeEditor();else openEditor(layer);};
    row.append(enable,edit);tabs.before(row);
  };
  FI.editRange=openEditor;FI.closeRange=closeEditor;
  FI.remapRangeDraft=(owner,from,to)=>{
    if(draft?.owner!==owner)return;
    for(const state of [draft,...draft.history]){
      const mapped=mapRange(state,from,to);
      Object.assign(state,{nodes:mapped.nodes,parts:mapped.parts||[],brush:mapped.brush||.04});
    }
  };
  buildParams();updateOverlays();
}
