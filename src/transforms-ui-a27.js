function a27TransformRows(panel,owner){
  const listeners=[];
  for(const [kind,label] of [['material','素材'],['effect','效果'],['mask','蒙版']]){
    if(kind==='material'&&(owner.mode==='filter'||owner.key&&EFFECTS[owner.key].noSrc))continue;
    if(kind==='effect'&&(!owner.key||owner.key==='image'))continue;
    const mask=kind==='mask',property=kind+'Transform';
    const row=document.createElement('div');row.className='a27-transform-row';row.dataset.transform=kind;
    row.innerHTML='<strong>'+label+'</strong><button type="button" data-axis="x" title="水平镜像">↔</button>'+
      '<button type="button" data-axis="y" title="垂直镜像">↕</button>'+
      '<label>羽化 px <input type="range" min="0" max="256" step="1" aria-label="'+label+'羽化滑杆">'+
      '<input type="number" min="0" max="256" step="1" aria-label="'+label+'羽化像素"></label>';
    panel.append(row);
    const number=row.querySelector('[type=number]'),slider=row.querySelector('[type=range]');
    const buttons=[...row.querySelectorAll('button')];
    const get=()=>mask?owner.range:owner[property];
    const ensure=()=>mask?owner.range:(owner[property]||={});
    const update=()=>{if(mask)FI.closeRange?.();updateOverlays();requestRender();};
    function sync(){
      const value=get(),amount=value?.feather||0,disabled=mask&&!value;
      for(const b of buttons){
        b.disabled=disabled;
        b.setAttribute('aria-label',label+(b.dataset.axis==='x'?'水平镜像':'垂直镜像'));
        if(!mask)b.setAttribute('aria-pressed',String(!!value?.[b.dataset.axis]));
      }
      number.disabled=slider.disabled=disabled;
      if(document.activeElement!==number)number.value=amount;
      if(document.activeElement!==slider)slider.value=amount;
    }
    listeners.push(sync);
    for(const b of buttons)b.onclick=()=>documentHistory.perform(()=>{
      const axis=b.dataset.axis;
      if(mask){if(owner.range)a27MirrorRange(owner.range,axis);}
      else{const value=ensure();value[axis]=!value[axis];}
      update();
    });
    function feather(value){
      const state=ensure();
      if(!state)return;
      state.feather=clamp(Number(value)||0,0,256);
      number.value=slider.value=state.feather;
      update();
    }
    number.onchange=()=>feather(number.value);
    slider.onpointerdown=()=>beginFast();
    slider.oninput=()=>feather(slider.value);
    sync();
  }
  return ()=>listeners.forEach(sync=>sync());
}