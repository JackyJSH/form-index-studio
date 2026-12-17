/* One row for each independently editable angle. */
function rotationFields(host, { kind, label, read, write, slider = true, onDragStart, onDragEnd }) {
  const section = document.createElement('div');
  section.className = 'rotation-fields angle-drag';
  section.dataset.rotation = kind;
  section.innerHTML = '<label>' + label + ' <input type="number" step="any" aria-label="' + label + '角度"></label>' +
    (slider ? '<input type="range" min="-180" max="180" step="0.1" aria-label="' + label + '滑杆" title="左右拖动设定角度">' : '') +
    '<button type="button" data-rotate="90">+90°</button>' +
    '<button type="button" data-rotate="180">+180°</button>' +
    '<button type="button" data-rotate="0" title="角度复位">0°</button>';
  host.append(section);

  const number = section.querySelector('input[type=number]');
  const range = section.querySelector('input[type=range]');
  function sync() {
    const angle = read();
    section.querySelectorAll('input,button').forEach(control => { control.disabled = angle == null; });
    if (document.activeElement !== number) number.value = angle ?? '';
    if (range) range.value = angle ?? 0;
  }
  function set(value) {
    const before = read();
    if (before == null) return;
    const angle = Number.isFinite(value) ? normalizeRotation(value) : before;
    number.value = angle;
    if (angle !== before) write(angle);
    sync();
  }

  number.onchange = () => set(number.valueAsNumber);
  if (range) {
    range.addEventListener('pointerdown', event => {
      if(event.button!==0)return;
      beginFast();
      onDragStart?.();
    });
    if(onDragEnd){
      range.addEventListener('change',onDragEnd);
      range.addEventListener('pointercancel',onDragEnd);
      range.addEventListener('lostpointercapture',onDragEnd);
    }
    range.oninput = () => set(range.valueAsNumber);
  }
  section.querySelectorAll('button').forEach(button => {
    button.onclick = () => set(+button.dataset.rotate ? read() + (+button.dataset.rotate) : 0);
  });
  sync();
  return sync;
}

function layerRotationPanel(host, owner, label) {
  const panel = document.createElement('details');
  panel.className = 'rotation-panel';
  panel.innerHTML = '<summary>变换</summary>';
  host.append(panel);
  const fields = [];
  const update = () => { requestRender(); updateOverlays(); };
  if (owner.mode !== 'filter') {
    fields.push(rotationFields(panel, {
      kind: 'material', label, read: () => frameAngle(owner),
      write: angle => { rotateMaterial(owner, angle); update(); }
    }));
  }
  if (owner.key && owner.key !== 'image' && !EFFECTS[owner.key].noSrc) {
    fields.push(rotationFields(panel, {
      kind: 'effect', label: '效果方向', read: () => owner.fxRotation || 0,
      write: angle => { owner.fxRotation = angle; update(); }
    }));
  }
  fields.push(rotationFields(panel, {
    kind: 'mask', label: '遮罩旋转', read: () => owner.range ? owner.range.rotation || 0 : null,
    write: angle => {
      const { w, h } = docSize();
      rotateSelection(owner.range, rangeFrame(owner, w, h), angle);
      update();
    }
  }));
  const note = document.createElement('small');
  note.textContent = '在「作用范围」画出选区后可旋转遮罩。';
  panel.append(note);
  const syncTransform=a27TransformRows(panel,owner);
  return () => {
    fields.forEach(sync => sync());syncTransform();
    note.hidden = !!owner.range;
  };
}
