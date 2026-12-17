{
  const bench=$('#bench'),wrap=$('#cvwrap'),tools=$('#docTools .doc-controls');
  tools.insertAdjacentHTML('beforeend','<label>扩边填充 <select id="extendFill">'+
    '<option value="transparent">透明</option><option value="edge">延展原图边色</option>'+
    '<option value="color">自选颜色</option><option value="solid-full">纯色铺满全幅</option><option value="smear">边色晕染</option></select></label>'+
    '<input type="color" id="extendColor" value="#e8dfd2" aria-label="扩边颜色" hidden>');
  const foot=$('#docTools > p');
  foot.textContent='可输入尺寸，或在画布工具栏开启「拉扩」后直接拖出四边与角。扩边填充独立于画布底色；三明治穿插可选「纯色铺满全幅」。';
  const fill=$('#extendFill'),color=$('#extendColor');
  fill.onchange=()=>{color.hidden=!['color','solid-full','smear'].includes(fill.value);};
  const expand=(w,h,anchor)=>a25Expand(w,h,anchor,fill.value,color.value);
  const commit=(w,h,anchor)=>{
    try{if(!img)throw Error('请先载入图片');expand(w,h,anchor);}
    catch(error){setHint(error.message,true);}
  };
  $('#expandDocument').onclick=()=>commit(+$('#docWidth').value,+$('#docHeight').value,$('#docAnchor').value);

  const toggle=document.createElement('button');toggle.id='extendDrag';toggle.type='button';
  toggle.textContent='拉扩';toggle.title='拖动现有画布的边或角扩展';toggle.setAttribute('aria-pressed','false');
  $('#opbar').append(toggle);
  const overlay=document.createElement('div');overlay.id='extendOverlay';overlay.hidden=true;
  const ghost=document.createElement('div');ghost.className='a25-extend-ghost';overlay.append(ghost);
  const label=document.createElement('output');label.className='a25-extend-label';overlay.append(label);
  for(const [edge,name] of Object.entries({t:'上',tr:'右上',r:'右',br:'右下',b:'下',bl:'左下',l:'左',tl:'左上'})){
    const grip=document.createElement('span');
    grip.dataset.extendEdge=edge;grip.title='向'+name+'扩展';overlay.append(grip);
  }
  wrap.append(overlay);
  let enabled=false,drag=null;
  function sync(){
    overlay.hidden=!enabled||!img;
    if(overlay.hidden)return;
    const R=canvasRectInWrap(),d=docSize(),edges=drag?.edges||{l:0,r:0,t:0,b:0};
    const x=R.w/d.w,y=R.h/d.h;
    Object.assign(overlay.style,{left:R.left+'px',top:R.top+'px',width:R.w+'px',height:R.h+'px'});
    Object.assign(ghost.style,{left:-edges.l*x+'px',top:-edges.t*y+'px',
      width:R.w+(edges.l+edges.r)*x+'px',height:R.h+(edges.t+edges.b)*y+'px'});
    label.textContent=(d.w+edges.l+edges.r)+' × '+(d.h+edges.t+edges.b)+' px';
  }
  function setEnabled(on){
    enabled=on;drag=null;
    if(on)FI.closeRange?.();
    bench.classList.toggle('a25-extending',on);toggle.classList.toggle('on',on);
    toggle.setAttribute('aria-pressed',String(on));sync();
  }
  toggle.onclick=()=>setEnabled(!enabled);
  overlay.addEventListener('pointerdown',event=>{
    const edge=event.target.dataset.extendEdge;
    if(!edge||event.button!==0||drag)return;
    event.preventDefault();overlay.setPointerCapture(event.pointerId);
    const d=docSize(),R=canvasRectInWrap();
    drag={id:event.pointerId,edge,w:d.w,h:d.h,x:event.clientX,y:event.clientY,sx:d.w/R.w,sy:d.h/R.h,edges:{l:0,r:0,t:0,b:0}};
  });
  overlay.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=Math.round((event.clientX-drag.x)*drag.sx),dy=Math.round((event.clientY-drag.y)*drag.sy);
    const {edge,edges}=drag;
    edges.l=edge.includes('l')?Math.max(0,-dx):0;edges.r=edge.includes('r')?Math.max(0,dx):0;
    edges.t=edge.includes('t')?Math.max(0,-dy):0;edges.b=edge.includes('b')?Math.max(0,dy):0;
    sync();
  });
  function finish(event){
    if(drag?.id!==event.pointerId)return;
    const {w,h,edges:{l,r,t,b}}=drag;drag=null;
    if(event.type==='pointerup'&&(l||r||t||b)){
      setEnabled(false);commit(w+l+r,h+t+b,{dx:l,dy:t});
    }else sync();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,finish);
  document.addEventListener('keydown',event=>{if(enabled&&event.key==='Escape')setEnabled(false);});
  const previous=updateOverlays;
  updateOverlays=function(){
    previous();
    if(enabled&&(!img||bench.classList.contains('range-editing')))setEnabled(false);
    sync();
  };
}