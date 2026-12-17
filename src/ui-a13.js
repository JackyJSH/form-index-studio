/* Desktop controls for document pixels, image rotation, and stack ordering. */
{
  const quality = $('#previewQuality');
  const actual = $('#navActual');
  actual.title = '100% 原尺寸预览 · 1 文档像素 = 1 CSS 像素';
  $('#zVal').title = '观看倍率相对于文档像素';
  function selectQuality(value) {
    previewQuality = value;
    quality.value = value;
    layerCache.clear();
    requestRender();
  }
  quality.onchange = () => selectQuality(quality.value);
  actual.onclick = () => { if (img) { selectQuality('native'); setZoom(1); } };

  const basePanel = document.createElement('div');
  basePanel.id = 'baseRotation';
  basePanel.hidden = true;
  $('#opbar').after(basePanel);
  let boundBase, syncBase, syncLayer, rotationOpen = false;
  const previousOverlay = updateOverlays;
  updateOverlays = function () {
    previousOverlay();
    basePanel.hidden = !img || !includeBase || opTarget !== 'base' || $('#bench').classList.contains('range-editing');
    if (boundBase !== BASE) {
      boundBase = BASE;
      basePanel.replaceChildren();
      syncBase = layerRotationPanel(basePanel, BASE, '原图旋转');
    }
    syncBase?.();
    syncLayer?.();
  };
  const previousParams = buildParams;
  buildParams = function () {
    previousParams();
    const L = selLayer(), heading = $('#params .ph .row1');
    syncLayer = null;
    if (!L || !heading) return;
    const host = document.createElement('div');
    heading.after(host);
    syncLayer = layerRotationPanel(host, L, EFFECTS[L.key].noSrc ? '图层旋转' : '素材旋转');
    const panel = host.firstElementChild;
    panel.open = rotationOpen;
    panel.querySelector('summary').onclick = () => { rotationOpen = !panel.open; };
  };

  const pane = $('#layersPane');
  let dragged = null;
  function clearDrop() {
    for (const row of pane.querySelectorAll('.stack-before,.stack-after')) row.classList.remove('stack-before','stack-after');
  }
  function moveLayer(id,index) {
    if (!a21MoveLayer(id,index)) return;
    selId = id;
    opTarget = 'layer';
    refreshAll();
  }
  const previousLayers = buildLayers;
  buildLayers = function () {
    previousLayers();
    for (const grip of pane.querySelectorAll('.lrow .idx')) {
      grip.draggable = true;
      grip.classList.add('layer-grip');
      grip.title = '拖动以重排图层';
    }
    const L = selLayer();
    const buttons = [[true,'lpTop','⇈','置顶 · Alt+Home'],[false,'lpBottom','⇊','置底 · Alt+End']];
    for (const [top,id,mark,title] of buttons) {
      const index = top ? layers.length-1 : 0;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'mini'; button.id = id;
      button.title = title; button.setAttribute('aria-label',title); button.textContent = mark;
      button.disabled = !L || layers.indexOf(L) === index;
      button.onclick = () => moveLayer(L.id,index);
      pane.querySelector('.lp-head .act').append(button);
    }
  };
  pane.addEventListener('dragstart', event => {
    const grip = event.target.closest('.layer-grip');
    if (!grip) return;
    dragged = grip.closest('[data-lid]').dataset.lid;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain',dragged);
  });
  function dropPoint(event) {
    const row = event.target.closest('[data-lid]');
    if (!row || row.dataset.lid === dragged) return null;
    const rect = row.getBoundingClientRect();
    return {row,before:event.clientY < rect.top+rect.height/2};
  }
  pane.addEventListener('dragover', event => {
    if (!dragged) return;
    clearDrop();
    const point = dropPoint(event);
    if (!point) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    point.row.classList.add(point.before ? 'stack-before' : 'stack-after');
  });
  pane.addEventListener('dragleave', event => {
    if (!pane.contains(event.relatedTarget)) clearDrop();
  });
  pane.addEventListener('drop', event => {
    if (!dragged) return;
    event.preventDefault();
    const point = dropPoint(event), id = dragged;
    dragged = null;
    clearDrop();
    if (!point) return;
    const from = layers.findIndex(L => L.id === id);
    const target = layers.findIndex(L => L.id === point.row.dataset.lid);
    if (from < 0 || target < 0) return;
    const moving = layers[from], destLayer = layers[target];
    const crossGroup = (moving.groupId || '') !== (destLayer.groupId || '');
    const index = target+(point.before ? 1 : 0)-(from < target ? 1 : 0);
    documentHistory.perform(() => {
      if (crossGroup) {
        layers.splice(from, 1);
        if (destLayer.groupId) {
          moving.groupId = destLayer.groupId;
          moving.groupName = destLayer.groupName;
        } else {
          delete moving.groupId;
          delete moving.groupName;
        }
        layers.splice(clamp(index, 0, layers.length), 0, moving);
        selId = id;
        opTarget = 'layer';
        refreshAll();
      } else {
        moveLayer(id, index);
      }
    });
  });
  pane.addEventListener('dragend', () => { dragged = null; clearDrop(); });
  document.addEventListener('keydown', event => {
    if (!event.altKey || event.ctrlKey || event.metaKey || !['Home','End'].includes(event.key) ||
        event.target.closest('input,select,textarea,[contenteditable=true]')) return;
    const L = selLayer();
    if (!L) return;
    event.preventDefault();
    documentHistory.perform(() => moveLayer(L.id,event.key === 'Home' ? layers.length-1 : 0));
  });
  const keys = manual.querySelector('.manual-keys');
  keys.textContent += ' · Ctrl+Z 撤销 · Ctrl+Shift+Z / Ctrl+Y 重做 · Alt+Home / Alt+End 置顶 / 置底';
  const note = document.createElement('p');
  note.textContent = '预览默认最高约 4 MP，可切换流畅或原尺寸。拖图层序号可重排。参数区「旋转」可分别控制素材、效果方向和遮罩。选择原图目标时可旋转原图。';
  keys.before(note);
  for (const name of ['resetTarget','add','inc','dec','sw']) {
    const action = FI[name];
    FI[name] = (...args) => documentHistory.perform(() => action(...args));
  }
  for (const name of ['extract','arrange','preset']) {
    const action = FI.collage[name];
    FI.collage[name] = (...args) => documentHistory.perform(() => action(...args));
  }
  FI.collage.undo = documentHistory.undo;
  FI.expandCanvas = (...args) => documentHistory.perform(() => expandCanvas(...args));
  refreshAll();
  updateOverlays();
}
