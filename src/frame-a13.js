function initFramebox() {
  const framebox = $('#framebox'), canvas = $('#cv');
  let active = null;

  function start(event) {
    if (event.button !== 0 || active || !img || $('#bench').classList.contains('range-editing')) return;
    const R = canvas.getBoundingClientRect();
    if (event.currentTarget === canvas) {
      if (opTarget !== 'layer') return;
      const point = {x:event.clientX-R.left,y:event.clientY-R.top};
      const hit = [...layers].reverse().find(L => {
        if (!L.on || L.mode === 'filter' || (soloId && L.id !== soloId)) return false;
        const f = rangeFrame(L,R.width,R.height), p = rotatePoint(point,f,-f.angle);
        return p.x >= f.x && p.y >= f.y && p.x <= f.x+f.w && p.y <= f.y+f.h;
      });
      if (!hit) return;
      if (hit.id !== selId) {
        selId = hit.id;
        refreshAll();
      }
    }
    const snap = snapTarget();
    if (!snap) return;
    const el = event.currentTarget;
    const angle = snap.kind === 'base' ? frameAngle(BASE) : snap.kind === 'layer' ? frameAngle(snap.L) : 0;
    const groupedRotation = snap.kind === 'both' && (frameAngle(BASE) || frameAngle(snap.L));
    const mode = event.target.dataset.corner || 'move';
    const sx = event.clientX, sy = event.clientY;
    const pointerId = event.pointerId;
    event.preventDefault();
    el.setPointerCapture(pointerId);
    active = pointerId;
    beginFast();

    const move = ev => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      let box;
      if (mode === 'move') {
        box = {...snap.box, x:snap.box.x+dx/R.width, y:snap.box.y+dy/R.height};
        if (typeof a36SnapMoveBox === 'function') {
          box = a36SnapMoveBox(snap, box, R, ev);
        }
      } else {
        const local = rotateVector(dx,dy,-angle);
        box = resizeBox(snap.box,mode,local.x/R.width,local.y/R.height,ev.shiftKey || !!groupedRotation);
        if (groupedRotation && mode.length === 1) {
          const horizontal = mode === 'l' || mode === 'r';
          const scale = horizontal ? box.w/snap.box.w : box.h/snap.box.h;
          if (horizontal) { box.h = snap.box.h*scale; box.y = snap.box.y+(snap.box.h-box.h)/2; }
          else { box.w = snap.box.w*scale; box.x = snap.box.x+(snap.box.w-box.w)/2; }
        }
        if (angle) {
          const oldX=snap.box.x+snap.box.w/2, oldY=snap.box.y+snap.box.h/2;
          const shift=rotateVector((box.x+box.w/2-oldX)*R.width,(box.y+box.h/2-oldY)*R.height,angle);
          box.x=oldX+shift.x/R.width-box.w/2;
          box.y=oldY+shift.y/R.height-box.h/2;
        }
      }
      applyBoxChange(snap,box);
      updateOverlays();
      requestRender();
    };
    const finish = ev => {
      if (ev.pointerId !== pointerId) return;
      active = null;
      el.removeEventListener('pointermove',move);
      for (const type of ['pointerup','pointercancel','lostpointercapture']) el.removeEventListener(type,finish);
      if (typeof a36ClearSnapGuides === 'function') a36ClearSnapGuides();
      endFast();
      buildParams();
    };
    el.addEventListener('pointermove',move);
    for (const type of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(type,finish);
  }
  framebox.addEventListener('pointerdown',start);
  canvas.addEventListener('pointerdown',start);
}
