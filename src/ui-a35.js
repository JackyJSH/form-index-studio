/* A35 UI: Built-in transparent cutout controls for BASE & image/source layers + A35 Quick Manual discovery card. */
{
  if (typeof SWATCH === 'object' && SWATCH) {
    Object.assign(SWATCH, {
      palettebar: '#2B6CB0',
      papergrain: '#C4B399',
      lensblur: '#568BB7',
      meshgrad: '#8A7ED6'
    });
  }

  function a35EnsureCutoutState(owner) {
    if (!owner.cutout || typeof owner.cutout !== 'object') {
      owner.cutout = { mode: 'none', tolerance: 24, feather: 1.5, decontaminate: 0.85, innerHoles: false };
    }
    return owner.cutout;
  }

  function a35CreateCutoutCard(owner, titleText, onModeChanged) {
    const card = document.createElement('section');
    card.className = 'a35-cutout-card';
    card.dataset.a35Cutout = owner === BASE ? 'base' : 'layer';
    card.innerHTML =
      '<div class="a35-cutout-head"><strong>' + esc(titleText) + '</strong><small>CUTOUT · 四边泛洪防误挖</small></div>' +
      '<div class="a35-cutout-modes" role="group" aria-label="' + esc(titleText) + '模式">' +
        [['none', '原样'], ['flood-white', '去白底'], ['flood-corner', '四角吸底'], ['chroma', '纯色抠除']].map(([val, lb]) =>
          '<button type="button" data-cutout-mode="' + val + '">' + lb + '</button>'
        ).join('') +
      '</div>' +
      '<div class="a35-cutout-body" hidden>' +
        '<div class="a35-cutout-row"><span>容差</span>' +
          '<input type="range" min="0" max="80" step="1" data-cutout-slider="tolerance" aria-label="抠图容差滑杆">' +
          '<input type="number" min="0" max="80" step="1" data-cutout-num="tolerance" aria-label="抠图容差数值">' +
        '</div>' +
        '<div class="a35-cutout-row"><span>边缘柔羽</span>' +
          '<input type="range" min="0" max="6" step="0.1" data-cutout-slider="feather" aria-label="边缘羽化滑杆">' +
          '<input type="number" min="0" max="6" step="0.1" data-cutout-num="feather" aria-label="边缘羽化数值">' +
        '</div>' +
        '<div class="a35-cutout-row"><span>去白晕</span>' +
          '<input type="range" min="0" max="1" step="0.05" data-cutout-slider="decontaminate" aria-label="边缘去白晕滑杆">' +
          '<input type="number" min="0" max="1" step="0.05" data-cutout-num="decontaminate" aria-label="边缘去白晕数值">' +
        '</div>' +
        '<div class="a35-cutout-extra">' +
          '<span class="a35-cutout-holes"><button type="button" data-cutout-holes aria-pressed="false">镂空线稿封闭白隙</button></span>' +
          '<label data-cutout-chroma-wrap hidden>目标底色 <input type="color" data-cutout-color value="#ffffff" aria-label="纯色抠除目标颜色"></label>' +
        '</div>' +
      '</div>' +
      '<p class="a35-cutout-tip">仅清除与四边连通的背景并反混边缘白晕，保护人物内部白衣、白丝与高光。</p>';

    const body = card.querySelector('.a35-cutout-body');
    const modeBtns = [...card.querySelectorAll('[data-cutout-mode]')];
    const holesBtn = card.querySelector('[data-cutout-holes]');
    const chromaWrap = card.querySelector('[data-cutout-chroma-wrap]');
    const colorInput = card.querySelector('[data-cutout-color]');

    const invalidateAndRender = () => {
      layerCache.clear();
      a28ClearPreview();
      requestRender();
    };

    function sync() {
      const c = owner.cutout;
      const mode = a35HasCutout(c) ? c.mode : 'none';
      for (const b of modeBtns) {
        const active = b.dataset.cutoutMode === mode;
        b.classList.toggle('on', active);
        b.setAttribute('aria-pressed', String(active));
      }
      body.hidden = mode === 'none';
      if (mode === 'none') return;

      const tol = Number.isFinite(c.tolerance) ? c.tolerance : 24;
      const fea = Number.isFinite(c.feather) ? c.feather : 1.5;
      const dec = Number.isFinite(c.decontaminate) ? c.decontaminate : 0.85;
      const vals = { tolerance: tol, feather: fea, decontaminate: dec };
      for (const [k, v] of Object.entries(vals)) {
        const sl = card.querySelector('[data-cutout-slider="' + k + '"]');
        const nm = card.querySelector('[data-cutout-num="' + k + '"]');
        if (sl && document.activeElement !== sl) sl.value = v;
        if (nm && document.activeElement !== nm) nm.value = v;
      }
      const holesOn = !!c.innerHoles;
      holesBtn.classList.toggle('on', holesOn);
      holesBtn.setAttribute('aria-pressed', String(holesOn));
      holesBtn.hidden = mode === 'chroma';
      chromaWrap.hidden = mode !== 'chroma';
      if (c.color && /^#[a-f\d]{6}$/i.test(c.color) && document.activeElement !== colorInput) {
        colorInput.value = c.color;
      }
    }

    for (const btn of modeBtns) {
      btn.onclick = () => documentHistory.perform(() => {
        const nextMode = btn.dataset.cutoutMode;
        if (nextMode === 'none') {
          owner.cutout = null;
        } else {
          const st = a35EnsureCutoutState(owner);
          st.mode = nextMode;
          if (!Number.isFinite(st.tolerance)) st.tolerance = 24;
          if (!Number.isFinite(st.feather)) st.feather = 1.5;
          if (!Number.isFinite(st.decontaminate)) st.decontaminate = 0.85;
        }
        sync();
        onModeChanged?.();
        invalidateAndRender();
      });
    }

    const ranges = [
      ['tolerance', 0, 80],
      ['feather', 0, 6],
      ['decontaminate', 0, 1]
    ];
    for (const [key, min, max] of ranges) {
      const sl = card.querySelector('[data-cutout-slider="' + key + '"]');
      const nm = card.querySelector('[data-cutout-num="' + key + '"]');
      const writeVal = raw => {
        const st = a35EnsureCutoutState(owner);
        if (!a35HasCutout(st)) st.mode = 'flood-white';
        const v = clamp(Number.isFinite(+raw) ? +raw : st[key], min, max);
        st[key] = Math.round(v * 1000) / 1000;
        sl.value = nm.value = st[key];
        invalidateAndRender();
      };
      sl.onpointerdown = () => beginFast();
      sl.oninput = () => writeVal(sl.value);
      nm.onchange = () => writeVal(nm.value);
    }

    holesBtn.onclick = () => documentHistory.perform(() => {
      const st = a35EnsureCutoutState(owner);
      st.innerHoles = !st.innerHoles;
      sync();
      onModeChanged?.();
      invalidateAndRender();
    });

    colorInput.oninput = () => {
      const st = a35EnsureCutoutState(owner);
      st.color = colorInput.value.toLowerCase();
      invalidateAndRender();
    };

    sync();
    return { card, sync };
  }

  // 1. Mount Cutout controls into #params for independent source-taking layers (and primary tab of 'image' layers)
  const priorBuildParams = buildParams;
  buildParams = function () {
    priorBuildParams();
    const L = selLayer();
    if (!L || L.mode !== 'layer' || EFFECTS[L.key]?.noSrc) return;

    const syncers = [];
    const syncAll = () => syncers.forEach(fn => fn());
    const framePane = $('#params [data-pane="frame"]');
    if (framePane && !framePane.querySelector('.a35-cutout-card')) {
      const widget = a35CreateCutoutCard(L, '一键去白底 / 纯色抠图', syncAll);
      syncers.push(widget.sync);
      const fitSeg = framePane.querySelector('[data-pseg="fit"]')?.closest('.ctl');
      if (fitSeg) fitSeg.after(widget.card);
      else framePane.prepend(widget.card);
    }

    if (L.key === 'image') {
      const paramPane = $('#params [data-pane="param"]');
      if (paramPane && !paramPane.querySelector('.a35-cutout-card')) {
        const widget = a35CreateCutoutCard(L, '一键去白底 / 纯色透明抠图', syncAll);
        syncers.push(widget.sync);
        paramPane.prepend(widget.card);
      }
    }
  };

  // Reveal shadowColor/shadowX/shadowY cleanly after releasing eltext offsetShadow slider
  $('#params')?.addEventListener('change', ev => {
    const inp = ev.target;
    if (!inp?.matches?.('input[data-p="offsetShadow"][data-t="param"]')) return;
    const L = selLayer();
    if (L?.key === 'eltext') buildParams();
  });

  // 2. Mount Cutout controls into #baseRotation (01 原图层 toolbar)
  let baseCutoutWidget = null;
  let baseCutoutOwner = null;
  const priorUpdateOverlays = updateOverlays;
  updateOverlays = function () {
    priorUpdateOverlays();
    const basePanel = $('#baseRotation');
    if (!basePanel || !img) return;
    if (baseCutoutOwner !== BASE || !basePanel.contains(baseCutoutWidget?.card)) {
      baseCutoutOwner = BASE;
      baseCutoutWidget = a35CreateCutoutCard(BASE, '原图一键去白底 / 去底色');
      basePanel.append(baseCutoutWidget.card);
    } else {
      baseCutoutWidget?.sync();
    }
  };

  // 3. Refresh Quick Manual (?) AI onboarding hint to A35
  const manualAi = $('#manualAiGuide');
  if (manualAi) {
    manualAi.innerHTML =
      '<strong>AI 接入、零脚本去白底与 5 套预设路数（A35 自发现）</strong>' +
      '<p>本文件与导出的 <code>.editable.html</code> 均内置 <code>#fi-ai-guide</code>，调用 <code>FI.automation.guide()</code> 或 <code>playbooks(id?)</code> 可直读规范；支持内置 <code>cutout</code> 四边泛洪去白底（防误挖白衣）、<code>eltext</code> 竖排/硬边偏影、<code>palettebar</code> 吸色及 <code>papergrain</code> / <code>lensblur</code> / <code>meshgrad</code>。</p>' +
      '<p>纯 Node 秒查：<code>node form-index-render-a35.mjs guide</code> · <code>playbooks [id]</code> → <code>catalog</code> / <code>describe</code> → <code>deliver</code> 四件套。</p>' +
      '<p>路数仅作结构骨架与审美红线启发，请按原图禁区、负空间与画内吸色定制，严禁照抄示例文案与死板套壳。</p>';
  }

  refreshAll();
  updateOverlays();
}
