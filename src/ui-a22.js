/* A22 canvas point placement uses the same pointer history as frame dragging. */
{
  const canvas=$('#cv'),bench=$('#bench');
  const limit=720;
  let stampLayer=null,gesture=null;
  const current=()=>{
    const layer=selLayer();
    return img&&layer?.key==='elpoint'&&layer.on&&layer.p.mode==='3'&&layer.id===stampLayer?layer:null;
  };
  function finish(){
    if(!gesture)return;
    const id=gesture.id;
    gesture=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    endFast();
    updateCount();
  }
  function activate(layer){
    finish();
    stampLayer=layer?.id||null;
    bench.classList.toggle('a22-stamp-mode',!!stampLayer);
  }
  function updateCount(){
    const layer=selLayer(),label=$('#a22PointCount');
    if(label)label.textContent=(layer?.p.stamps?.length||0)+' 点';
    const clear=$('#a22ClearPoints');
    if(clear)clear.disabled=!(layer?.p.stamps?.length);
  }
  function point(clientX,clientY,layer){
    const rect=canvas.getBoundingClientRect();
    const width=rect.width,height=rect.height;
    const frame=rangeFrame(layer,width,height);
    const local=rotatePoint({x:clientX-rect.left,y:clientY-rect.top},frame,-frame.angle-(layer.fxRotation||0));
    const x=(local.x-frame.x)/frame.w,y=(local.y-frame.y)/frame.h;
    if(x<0||x>1||y<0||y>1)return false;
    const stamps=layer.p.stamps||(layer.p.stamps=[]);
    if(stamps.length>=limit)return false;
    stamps.push({x:Math.round(x*1e5)/1e5,y:Math.round(y*1e5)/1e5});
    return true;
  }
  canvas.addEventListener('pointerdown',event=>{
    const layer=current();
    if(!layer||event.button!==0||gesture||bench.classList.contains('range-editing'))return;
    event.preventDefault();event.stopImmediatePropagation();
    if((layer.p.stamps?.length||0)>=limit){setHint('当前点层已达 '+limit+' 点',true);return;}
    if(!point(event.clientX,event.clientY,layer)){setHint('请在当前点图层的框内打点');return;}
    const rect=canvas.getBoundingClientRect();
    const spacing=Math.max(3,Math.min(rect.width*layer.w,rect.height*layer.h)*layer.p.r*layer.p.step);
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,spacing};
    canvas.setPointerCapture(event.pointerId);
    beginFast();requestRender();updateCount();
  },true);
  canvas.addEventListener('pointermove',event=>{
    const layer=current();
    if(!layer||gesture?.id!==event.pointerId)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    const distance=Math.hypot(dx,dy),steps=Math.floor(distance/gesture.spacing);
    if(!steps)return;
    const unit=gesture.spacing/distance;
    let changed=false;
    for(let i=1;i<=steps;i++){
      if(layer.p.stamps.length>=limit)break;
      changed=point(gesture.x+dx*unit*i,gesture.y+dy*unit*i,layer)||changed;
    }
    gesture.x+=dx*unit*steps;gesture.y+=dy*unit*steps;
    if(changed){requestRender();updateCount();}
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(type,event=>{if(gesture?.id===event.pointerId)finish();});
  }
  window.addEventListener('blur',finish);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!stampLayer)return;
    activate(null);buildParams();
  },true);

  const original=buildParams;
  buildParams=function(){
    original();
    const layer=selLayer(),pane=$('#params [data-pane=param]');
    if(stampLayer&&!current())activate(null);
    if(!layer||!pane)return;
    if(a22PlaneMask(layer)){
      const note=document.createElement('div');note.className='note a22-note';
      note.textContent='裁切下方合成。可用羽化和图层不透明度控制边缘与裁切强度。';
      pane.prepend(note);
    }
    if(layer.key!=='elpoint'||layer.p.mode!=='3')return;
    const bar=document.createElement('div');bar.className='a22-points';
    bar.innerHTML='<button type="button" id="a22StampToggle"></button><button type="button" id="a22ClearPoints">清空手打</button><span id="a22PointCount"></span>';
    const toggle=bar.querySelector('#a22StampToggle'),active=!!current();
    toggle.textContent=active?'结束打点':'开始在画布打点';
    toggle.setAttribute('aria-pressed',String(active));
    toggle.disabled=!img||!layer.on;
    toggle.onclick=()=>{
      if(current())activate(null);
      else{
        FI.closeRange?.();
        opTarget='layer';
        activate(layer);updateOverlays();
        setHint('点击或拖动画布打点，Esc 退出；一次笔迹可整体撤销');
      }
      buildParams();
    };
    bar.querySelector('#a22ClearPoints').onclick=()=>documentHistory.perform(()=>{
      delete layer.p.stamps;updateCount();requestRender();
    });
    pane.prepend(bar);updateCount();
  };
  buildParams();
}

