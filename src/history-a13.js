/* Document history shares decoded assets and snapshots editable geometry and parameters. */
const documentHistory = (() => {
  const limit = 60, past = [], future = [];
  let pending = null, timer = 0, pointer = null, heldArrow = false;
  const pointerWaiters = [];
  const undoButton = $('#undoDocument'), redoButton = $('#redoDocument');

  function snapshot() {
    return {
      content: JSON.stringify({ DOC, BASE, layers, includeBase, imgName }),
      assets: images.slice(), urls: imageUrls.slice(), selId, opTarget
    };
  }
  function changed(a, b) {
    return a.content !== b.content || a.assets.length !== b.assets.length ||
      a.assets.some((asset, i) => asset !== b.assets[i]);
  }
  function sync() {
    const dirty = pending && changed(pending.before, snapshot());
    undoButton.disabled = !past.length && !dirty;
    redoButton.disabled = !future.length || !!dirty;
  }
  function releaseUnused(entries) {
    const retained = new Set(imageUrls);
    for (const entry of [...past, ...future]) {
      for (const state of [entry.before, entry.after]) for (const url of state.urls) retained.add(url);
    }
    for (const entry of entries) {
      for (const state of [entry.before, entry.after]) {
        for (const url of state.urls) if (!retained.has(url)) URL.revokeObjectURL(url);
      }
    }
  }
  function record(before) {
    const after = snapshot();
    if (changed(before, after)) {
      past.push({before, after});
      const removed = future.splice(0);
      if (past.length > limit) removed.push(past.shift());
      if (removed.length) releaseUnused(removed);
    }
    sync();
  }
  function flush() {
    clearTimeout(timer);
    if (!pending) return;
    const {before} = pending;
    pending = null;
    record(before);
  }
  function begin(kind, target) {
    if (pending?.kind === kind && pending.target === target && kind !== 'event') return;
    flush();
    pending = {kind, target, before: snapshot()};
  }
  function settle(delay = 0, commit = true) {
    clearTimeout(timer);
    timer = setTimeout(commit ? flush : sync, delay);
  }
  function perform(action) {
    flush();
    const before = snapshot();
    try { return action(); }
    finally { record(before); }
  }
  function restore(state) {
    const hadImage = !!img, oldSize = img && docSize();
    FI.closeRange?.();
    ({ DOC, BASE, layers, includeBase, imgName } = JSON.parse(state.content));
    images = state.assets.slice();
    imageUrls = state.urls.slice();
    img = images[0] || null;
    selId = state.selId;
    opTarget = state.opTarget;
    soloId = null;
    layerCache.clear();
    syncDocumentImage();
    if (!img) {
      $('#docDimensions').textContent = '';
      $('#docWidth').value = '';
      $('#docHeight').value = '';
      $('#readout').innerHTML = 'NO IMAGE<b>—</b>';
      $('#cornerBR').textContent = '';
      $('#timing').textContent = '—';
      $('#cv').width = $('#cv').height = 1;
      lastFullMs = 0;
      updateStack();
    }
    refreshAll();
    updateOverlays();
    queueNavigator();
    if (img && (!hadImage || oldSize.w !== docSize().w || oldSize.h !== docSize().h)) fitZoom();
  }
  function step(redo) {
    if (pointer !== null) return;
    flush();
    const from = redo ? future : past, to = redo ? past : future;
    const entry = from.pop();
    if (!entry) return;
    to.push(entry);
    restore(redo ? entry.after : entry.before);
    sync();
    setHint(redo ? '已重做' : '已撤销');
  }

  const editable = target => target.closest('input:not([type=file]),textarea,[contenteditable=true]');
  const scope = '#cards,#layersPane,#params,#opbar,#rangeEditor,#docTools,#baseWrap,#baseRotation,#resetAll';
  const fields = '#params input,#params textarea,#docTools input,#baseRotation input';
  const liveFields = 'textarea,input[type=text],input[type=number],input[type=color],input[type=range]';
  const arrow = event => /^Arrow/.test(event.key);

  // Capture before target handlers, including handlers that stop bubbling.
  // Finalize in a task after the native event and its default action complete.
  for (const type of ['click', 'dblclick', 'input', 'change']) {
    document.addEventListener(type, event => {
      const target = event.target;
      if (!target.closest?.(scope)) return;
      if (pointer !== null && pending?.kind === 'pointer' &&
          (type === 'input' || type === 'change')) {
        settle(0, false);
        return;
      }
      if ((type === 'input' || type === 'change') && target.matches(fields) && target.matches(liveFields)) {
        begin('field', target);
        if (type === 'change') settle();
        else if (target.matches('input[type=text],input[type=number],textarea')) settle(0, false);
        else { settle(750); setTimeout(sync, 0); }
        return;
      }
      begin('event', target);
      settle();
    }, true);
  }
  document.addEventListener('focusout', event => {
    if (pending?.kind === 'field' && pending.target === event.target) settle();
  }, true);
  document.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0 ||
        !event.target.closest('#framebox,#cv,[data-lop],#params input[type=range],#baseRotation input[type=range]')) return;
    pointer = event.pointerId;
    begin('pointer', event.target);
  }, true);
  function releasePointer() {
    pointer = null;
    if (pending?.kind === 'pointer') settle();
    for (const resolve of pointerWaiters.splice(0)) resolve();
  }
  function endPointer(event) {
    if (pointer === event.pointerId) releasePointer();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, endPointer, true);
  }
  window.addEventListener('blur', () => {
    releasePointer(); heldArrow = false; settle();
  });
  document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === 'z' || key === 'y')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) step(key === 'y' || event.shiftKey);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || !arrow(event) || !img ||
        editable(event.target) || event.target.closest('select') || $('#bench').classList.contains('range-editing')) return;
    if (!heldArrow) begin('arrow', null);
    heldArrow = true;
    settle(0, false);
  }, true);
  document.addEventListener('keyup', event => {
    if (heldArrow && arrow(event)) {
      heldArrow = false;
      if (pending?.kind === 'arrow') settle();
    }
  }, true);
  undoButton.onclick = () => step(false);
  redoButton.onclick = () => step(true);
  function resetBaseline() {
    clearTimeout(timer);
    pending = null;
    const removed = [...past.splice(0), ...future.splice(0)];
    if (removed.length) releaseUnused(removed);
    sync();
  }
  return { perform, undo: () => step(false), redo: () => step(true), resetBaseline,
    afterPointer: () => pointer === null ? Promise.resolve() : new Promise(resolve => pointerWaiters.push(resolve)),
    counts: () => ({undo: past.length, redo: future.length}) };
})();
FI.history = documentHistory;
