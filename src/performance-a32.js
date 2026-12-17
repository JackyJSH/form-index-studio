/* A32: time-sliced async mouseup settle & export with generation-token stale cancellation. */
let a32RenderEpoch = 0;
let a32SettleTask = null;
let a32LastSettle = null;

const a32SettleBadge = (() => {
  const el = document.createElement('div');
  el.id = 'a32SettleBadge';
  el.hidden = true;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<span id="a32SettleText">高清合成</span><span class="a32-bar"><b></b></span>';
  $('#bench').append(el);
  return el;
})();

function a32ShowSettleBadge(done, total) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  $('#a32SettleText').textContent = '高清重算 ' + done + ' / ' + total + ' 层';
  a32SettleBadge.style.setProperty('--a32-pct', pct + '%');
  a32SettleBadge.hidden = false;
}

function a32HideSettleBadge() {
  a32SettleBadge.hidden = true;
  a32SettleBadge.style.removeProperty('--a32-pct');
}

function a32YieldTask() {
  return new Promise(resolve => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => { ch.port1.onmessage = null; resolve(); };
    ch.port2.postMessage(0);
  });
}

async function renderToAsync(ctx, W, H, tag, strict = false, options = {}) {
  const { budgetMs = 16, paintCadenceMs = 0, shouldAbort, onProgress } = options;
  const wallStart = performance.now();
  const job = a32CreateRenderJob(ctx, W, H, tag, strict);
  if (!job) return { count: 0, aborted: false, slices: 0, maxSliceMs: 0, computeMs: 0, totalMs: 0 };
  let sliceStart = performance.now();
  let lastPaint = sliceStart;
  let computeMs = 0, maxSliceMs = 0, slices = 1;
  onProgress?.(job.done, job.total);
  try {
    while (true) {
      if (shouldAbort?.()) {
        job.cleanup();
        return { count: 0, aborted: true, slices, maxSliceMs, computeMs, totalMs: performance.now() - wallStart };
      }
      const more = job.step();
      onProgress?.(job.done, job.total);
      const now = performance.now();
      const sliceElapsed = now - sliceStart;
      if (!more) {
        computeMs += sliceElapsed;
        maxSliceMs = Math.max(maxSliceMs, sliceElapsed);
        break;
      }
      if (sliceElapsed >= budgetMs) {
        computeMs += sliceElapsed;
        maxSliceMs = Math.max(maxSliceMs, sliceElapsed);
        if (paintCadenceMs > 0 && now - lastPaint >= paintCadenceMs) {
          await nextPaint();
          lastPaint = performance.now();
        } else {
          await a32YieldTask();
        }
        if (shouldAbort?.()) {
          job.cleanup();
          return { count: 0, aborted: true, slices, maxSliceMs, computeMs, totalMs: performance.now() - wallStart };
        }
        slices++;
        sliceStart = performance.now();
      }
    }
    const finishStart = performance.now();
    const count = job.finish();
    const finishMs = performance.now() - finishStart;
    computeMs += finishMs;
    maxSliceMs = Math.max(maxSliceMs, finishMs);
    return {
      count,
      aborted: false,
      slices,
      maxSliceMs: Math.round(maxSliceMs * 10) / 10,
      computeMs: Math.round(computeMs * 10) / 10,
      totalMs: Math.round((performance.now() - wallStart) * 10) / 10
    };
  } catch (e) {
    job.cleanup();
    throw e;
  }
}

function a32SyncReadouts(sz, n, draft) {
  const L = selLayer();
  const msTxt = lastMs < 1 ? '<1 ms' : lastMs + ' ms';
  const d = docSize();
  $('#modeLabel').textContent = (L ? EFFECTS[L.key].en + (L.on ? '' : ' · MUTED') : 'READY') + ' · ' + opTarget.toUpperCase();
  $('#readout').innerHTML = d.w + '×' + d.h + '<b>' + msTxt + (draft ? ' · DRAFT' : '') + '</b>';
  $('#cornerBR').innerHTML = 'SRC ' + img.naturalWidth + '×' + img.naturalHeight + ' · PREVIEW ' + sz.W + '×' + sz.H +
    ' · <b>' + msTxt.toUpperCase() + '</b>' + (draft ? ' · DRAFT' : '');
  $('#timing').textContent = msTxt + ' · ' + n + ' 层';
  updateStack();
  updateOverlays();
  $('#docDimensions').textContent = d.w + ' × ' + d.h;
  for (const [id, val] of [['docWidth', d.w], ['docHeight', d.h]]) {
    if (document.activeElement !== $('#' + id)) $('#' + id).value = val;
  }
  queueNavigator();
}

{
  const priorBeginFast = beginFast;
  beginFast = function () {
    a32RenderEpoch++;
    a32HideSettleBadge();
    return priorBeginFast();
  };
  const priorRender = render;
  render = function () {
    a32RenderEpoch++;
    a32HideSettleBadge();
    return priorRender();
  };
  FI.render = () => render();
  const priorRequestRender = requestRender;
  requestRender = function () {
    a32RenderEpoch++;
    a32HideSettleBadge();
    return priorRequestRender();
  };
}

function a32StartAsyncSettle() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  const epoch = ++a32RenderEpoch;
  const sz = a30PreviewSize();
  const activeCount = a32ActiveLayers('p').length;
  layerCache.forEach((v, key) => {
    if (!layers.some(l => key === l.id + 'p' || key === l.id + 'f')) layerCache.delete(key);
  });
  a32ShowSettleBadge(0, activeCount);
  const task = (async () => {
    let surface = null;
    try {
      await a32YieldTask();
      if (epoch !== a32RenderEpoch || fastMode || !img) {
        a32LastSettle = { epoch, aborted: true, slices: 0, maxSliceMs: 0, computeMs: 0, totalMs: 0 };
        return a32LastSettle;
      }
      surface = makeSurface(sz.W, sz.H);
      const res = await renderToAsync(surface.getContext('2d'), sz.W, sz.H, 'p', false, {
        budgetMs: 16,
        paintCadenceMs: 48,
        shouldAbort: () => epoch !== a32RenderEpoch || fastMode || !img,
        onProgress: (done, total) => {
          if (epoch === a32RenderEpoch && !fastMode) a32ShowSettleBadge(done, total);
        }
      });
      if (res.aborted || epoch !== a32RenderEpoch || fastMode || !img) {
        a32LastSettle = { ...res, epoch, aborted: true };
        return a32LastSettle;
      }
      const cv = $('#cv'), ctx = cv.getContext('2d');
      if (cv.width !== sz.W || cv.height !== sz.H) { cv.width = sz.W; cv.height = sz.H; }
      applyCanvasCss();
      ctx.clearRect(0, 0, sz.W, sz.H);
      ctx.drawImage(surface, 0, 0);
      lastMs = Math.round(res.computeMs);
      lastFullMs = lastMs;
      lastDraft = false;
      a32SyncReadouts(sz, res.count, false);
      a32HideSettleBadge();
      a32LastSettle = { ...res, epoch, aborted: false };
      return a32LastSettle;
    } finally {
      if (surface) surface.width = surface.height = 0;
      if (a32SettleTask === task) a32SettleTask = null;
      if (epoch === a32RenderEpoch) a32HideSettleBadge();
    }
  })();
  a32SettleTask = task;
  return task;
}

function a32EndFast() {
  if (!img) { requestRender(); return; }
  const full = previewSize();
  const activeCount = a32ActiveLayers('p').length;
  if (lastDraft && activeCount > 1 && a30PreviewCost(full.W, full.H) > a30DraftBudget) {
    a32StartAsyncSettle();
  } else {
    requestRender();
  }
}

exportFull = async function () {
  if (!img) return;
  const { w: W, h: H } = docSize();
  const busy = $('#busy'), busyTxt = $('#busyTxt'), dlBtn = $('#dl');
  const origDlText = dlBtn.dataset.origLabel || dlBtn.textContent || '导出 PNG';
  dlBtn.dataset.origLabel = origDlText;
  const activeTotal = layers.filter(l => l.on).length;
  busy.classList.toggle('a32-determinate', activeTotal > 0);
  busy.style.setProperty('--busy-pct', '0%');
  busyTxt.textContent = activeTotal > 0
    ? '正在渲染 ' + W + '×' + H + ' · 0 / ' + activeTotal + ' 层'
    : '正在渲染 ' + W + '×' + H;
  busy.hidden = false;
  dlBtn.disabled = true;
  dlBtn.textContent = '导出中…';
  await nextPaint();
  let c = null;
  try {
    c = makeSurface(W, H);
    const res = await renderToAsync(c.getContext('2d'), W, H, null, false, {
      budgetMs: 20,
      paintCadenceMs: 45,
      onProgress: (done, total) => {
        if (!total) return;
        const pct = Math.round((done / total) * 100);
        busy.style.setProperty('--busy-pct', pct + '%');
        busyTxt.textContent = '正在渲染 ' + W + '×' + H + ' · ' + done + ' / ' + total + ' 层 (' + pct + '%)';
      }
    });
    busy.classList.remove('a32-determinate');
    busy.style.removeProperty('--busy-pct');
    busyTxt.textContent = '正在编码 PNG (' + W + '×' + H + ')…';
    await nextPaint();
    const blob = await new Promise((resolve, reject) =>
      c.toBlob(b => b ? resolve(b) : reject(new Error('PNG 编码失败（可能超出浏览器画布上限）')), 'image/png')
    );
    const a = document.createElement('a'), href = URL.createObjectURL(blob);
    a.href = href;
    a.download = (imgName || 'fi') + '_studio.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 15000);
    setHint('已导出 ' + W + '×' + H + ' PNG · 渲染 ' + Math.round(res.computeMs) + ' ms · ' + Math.round(blob.size / 1024) + ' KB');
  } catch (e) {
    setHint('导出失败：' + e.message, true);
  } finally {
    if (c) { c.width = 0; c.height = 0; }
    busy.classList.remove('a32-determinate');
    busy.style.removeProperty('--busy-pct');
    busy.hidden = true;
    dlBtn.textContent = origDlText;
    dlBtn.disabled = !img;
  }
};

FI.exportFull = exportFull;
FI.renderToAsync = renderToAsync;
FI.renderEpoch = () => a32RenderEpoch;
FI.settleMetrics = () => a32LastSettle ? { ...a32LastSettle } : null;
FI.whenSettled = async function () {
  for (let guard = 0; guard < 12; guard++) {
    if (rafId) await new Promise(resolve => requestAnimationFrame(() => resolve()));
    if (a32SettleTask) await a32SettleTask;
    if (!rafId && !a32SettleTask) break;
  }
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  return { epoch: a32RenderEpoch, lastMs, lastFullMs, lastDraft, metrics: FI.settleMetrics() };
};
