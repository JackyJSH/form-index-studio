/* A36 UI:
 * 1. Swatches for 10 new physical-synthesis & vanguard editorial effectors (200 total)
 * 2. Smart axis-aligned canvas magnetic snapping + live hairline guides (#a36SnapOverlay & #a36SnapToggle)
 * 3. 1-click Quick Align & Native Aspect Ratio toolbar in #params [data-pane="frame"]
 * 4. Physical Dual-Shadow (Contact AO + Cast) & Luminance Blend-If cards in #params [data-pane="blend"]
 * 5. Persistent custom font selector for knifetype & eltext + Ctrl+D / 1-click Layer Duplicate
 */
let a36SnapEnabled = true;
let a36SnapOverlayEl = null;

function a36EnsureSnapOverlay() {
  if (a36SnapOverlayEl && document.body.contains(a36SnapOverlayEl)) return a36SnapOverlayEl;
  const wrap = $('#cvwrap');
  if (!wrap) return null;
  const el = document.createElement('div');
  el.id = 'a36SnapOverlay';
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  wrap.append(el);
  a36SnapOverlayEl = el;
  return el;
}

function a36ClearSnapGuides() {
  if (!a36SnapOverlayEl) return;
  a36SnapOverlayEl.innerHTML = '';
  a36SnapOverlayEl.hidden = true;
}

function a36SnapMoveBox(snap, box, canvasRect, ev) {
  if (!a36SnapEnabled || ev?.altKey || snap?.kind !== 'layer' || !snap.L) {
    a36ClearSnapGuides();
    return box;
  }
  // Skip magnetic auto-snap on rotated frames so free-angle drags stay purely linear
  if (Math.abs(frameAngle(snap.L)) > 0.01) {
    a36ClearSnapGuides();
    return box;
  }
  const cw = Math.max(120, canvasRect.width), ch = Math.max(120, canvasRect.height);
  const tolX = 5 / cw, tolY = 5 / ch;

  const xTargets = [
    { v: 0, kind: 'doc' }, { v: 0.05, kind: 'doc' }, { v: 0.5, kind: 'doc' }, { v: 0.95, kind: 'doc' }, { v: 1, kind: 'doc' }
  ];
  const yTargets = [
    { v: 0, kind: 'doc' }, { v: 0.05, kind: 'doc' }, { v: 0.5, kind: 'doc' }, { v: 0.95, kind: 'doc' }, { v: 1, kind: 'doc' }
  ];

  if (includeBase && BASE && Math.abs(frameAngle(BASE)) < 0.01) {
    xTargets.push({ v: BASE.x, kind: 'peer' }, { v: BASE.x + BASE.w * 0.5, kind: 'peer' }, { v: BASE.x + BASE.w, kind: 'peer' });
    yTargets.push({ v: BASE.y, kind: 'peer' }, { v: BASE.y + BASE.h * 0.5, kind: 'peer' }, { v: BASE.y + BASE.h, kind: 'peer' });
  }
  for (const peer of layers) {
    if (!peer.on || peer.id === snap.L.id || peer.mode !== 'layer' || Math.abs(frameAngle(peer)) > 0.01) continue;
    xTargets.push({ v: peer.x, kind: 'peer' }, { v: peer.x + peer.w * 0.5, kind: 'peer' }, { v: peer.x + peer.w, kind: 'peer' });
    yTargets.push({ v: peer.y, kind: 'peer' }, { v: peer.y + peer.h * 0.5, kind: 'peer' }, { v: peer.y + peer.h, kind: 'peer' });
  }

  let bestX = null, bestDx = tolX;
  for (const [offset, anchor] of [[0, box.x], [box.w * 0.5, box.x + box.w * 0.5], [box.w, box.x + box.w]]) {
    for (const t of xTargets) {
      const d = Math.abs(anchor - t.v);
      if (d <= bestDx) { bestDx = d; bestX = { x: t.v - offset, line: t.v, kind: t.kind }; }
    }
  }

  let bestY = null, bestDy = tolY;
  for (const [offset, anchor] of [[0, box.y], [box.h * 0.5, box.y + box.h * 0.5], [box.h, box.y + box.h]]) {
    for (const t of yTargets) {
      const d = Math.abs(anchor - t.v);
      if (d <= bestDy) { bestDy = d; bestY = { y: t.v - offset, line: t.v, kind: t.kind }; }
    }
  }

  const out = {
    ...box,
    ...(bestX ? { x: Math.round(bestX.x * 1e6) / 1e6 } : {}),
    ...(bestY ? { y: Math.round(bestY.y * 1e6) / 1e6 } : {})
  };

  const overlay = a36EnsureSnapOverlay();
  if (overlay) {
    const wrapRect = overlay.getBoundingClientRect();
    let html = '';
    if (bestX) {
      const px = Math.round((canvasRect.left - wrapRect.left) + bestX.line * canvasRect.width);
      html += '<i class="a36-guide-line v' + (bestX.kind === 'peer' ? ' peer' : '') + '" style="left:' + px + 'px"></i>';
    }
    if (bestY) {
      const py = Math.round((canvasRect.top - wrapRect.top) + bestY.line * canvasRect.height);
      html += '<i class="a36-guide-line h' + (bestY.kind === 'peer' ? ' peer' : '') + '" style="top:' + py + 'px"></i>';
    }
    overlay.innerHTML = html;
    overlay.hidden = !html;
  }
  return out;
}

function a36DuplicateLayer(targetLayer = selLayer()) {
  if (!img || !targetLayer) return null;
  let copyLayer = null;
  documentHistory.perform(() => {
    const src = targetLayer;
    const L = newLayer(src.key);
    a21InheritGroup(L, src);
    L.mode = src.mode;
    L.opacity = src.opacity;
    L.blend = src.blend;
    L.on = src.on;
    L.mask = src.mask;
    L.x = src.x; L.y = src.y; L.w = src.w; L.h = src.h;
    L.rotation = src.rotation || 0;
    L.fxRotation = src.fxRotation || 0;
    L.srcIdx = src.srcIdx;
    L.srcZoom = src.srcZoom; L.srcX = src.srcX; L.srcY = src.srcY;
    L.fit = src.fit || 'stretch';
    L.fxZoom = src.fxZoom; L.fxX = src.fxX; L.fxY = src.fxY;
    L.p = JSON.parse(JSON.stringify(src.p));
    L.range = copyRange(src.range);
    L.crop = src.crop ? { ...src.crop } : null;
    L.cutout = src.cutout ? { ...src.cutout } : null;
    L.shadow = src.shadow ? { ...src.shadow } : null;
    L.blendIf = src.blendIf ? { ...src.blendIf } : null;
    L.border = src.border ? { ...src.border } : null;
    L.label = src.label ? (src.label + ' 副本') : '';
    L.materialTransform = src.materialTransform ? { ...src.materialTransform } : undefined;
    L.effectTransform = src.effectTransform ? { ...src.effectTransform } : undefined;
    const idx = layers.indexOf(src);
    layers.splice(idx >= 0 ? idx + 1 : layers.length, 0, L);
    selId = L.id;
    copyLayer = L;
    layerCache.clear();
    a28ClearPreview();
    refreshAll();
    setHint('已复制图层「' + (src.label || EFFECTS[src.key]?.name || src.key) + '」');
  });
  return copyLayer;
}

let a36OnFontRegistered = null;

{
  if (typeof SWATCH === 'object' && SWATCH) {
    Object.assign(SWATCH, {
      lightbeam: '#F4C56A',
      relight: '#5A92DC',
      printseal: '#8C8272',
      monohalftone: '#1F48F2',
      knifetype: '#E0422D',
      archline: '#3A4E6C',
      specimentag: '#D94334',
      inkwear: '#B34738',
      acrylicframe: '#74B8E8',
      guidearrow: '#E62E25'
    });
  }

  // 1. Mount magnetic snap toggle button in #opbar
  const opbar = $('#opbar');
  if (opbar && !$('#a36SnapToggle')) {
    const snapBtn = document.createElement('button');
    snapBtn.type = 'button';
    snapBtn.id = 'a36SnapToggle';
    snapBtn.className = 'on';
    snapBtn.textContent = '磁吸';
    snapBtn.title = '拖动独立图层框时自动吸附画布中心、5% 安全边与其他图层边缘（按住 Alt 临时跳过）';
    snapBtn.setAttribute('aria-pressed', 'true');
    snapBtn.onclick = () => {
      a36SnapEnabled = !a36SnapEnabled;
      snapBtn.classList.toggle('on', a36SnapEnabled);
      snapBtn.setAttribute('aria-pressed', String(a36SnapEnabled));
      if (!a36SnapEnabled) a36ClearSnapGuides();
    };
    opbar.append(snapBtn);
  }

  // 2. Quick Align & Aspect Ratio Card builder
  function createQuickAlignCard(L) {
    const card = document.createElement('section');
    card.className = 'a36-card a36-align-card';
    card.innerHTML =
      '<div class="a36-card-head"><strong>快捷对齐与原始比例</strong><small>ALIGN · 一步撤销</small></div>' +
      '<div class="a36-btn-grid" role="group" aria-label="图层快捷对齐">' +
        '<button type="button" data-a36-align="center" title="同时水平与垂直居中">画布正中</button>' +
        '<button type="button" data-a36-align="cx" title="水平居中 (保持 Y)">水平居中</button>' +
        '<button type="button" data-a36-align="cy" title="垂直居中 (保持 X)">垂直居中</button>' +
        '<button type="button" data-a36-align="safe" title="缩入 5% 画册安全版心 (0.05..0.95)">贴安全框</button>' +
        '<button type="button" data-a36-align="aspect" title="按源图或裁切区真实宽高比修正当前图层框形变">等比还原</button>' +
        '<button type="button" data-a36-align="fill" title="铺满整张画布并归零旋转">铺满画布</button>' +
      '</div>';

    card.querySelectorAll('[data-a36-align]').forEach(btn => {
      btn.onclick = () => documentHistory.perform(() => {
        const action = btn.dataset.a36Align;
        const d = docSize();
        if (action === 'center') {
          L.x = Math.round((0.5 - L.w * 0.5) * 1e6) / 1e6;
          L.y = Math.round((0.5 - L.h * 0.5) * 1e6) / 1e6;
        } else if (action === 'cx') {
          L.x = Math.round((0.5 - L.w * 0.5) * 1e6) / 1e6;
        } else if (action === 'cy') {
          L.y = Math.round((0.5 - L.h * 0.5) * 1e6) / 1e6;
        } else if (action === 'safe') {
          L.x = 0.05; L.y = 0.05; L.w = 0.90; L.h = 0.90;
        } else if (action === 'fill') {
          L.x = 0; L.y = 0; L.w = 1; L.h = 1; L.rotation = 0;
        } else if (action === 'aspect') {
          const src = images[L.srcIdx] || img;
          const sw = L.crop ? L.crop.w * (src?.naturalWidth || d.w) : (src?.naturalWidth || d.w);
          const sh = L.crop ? L.crop.h * (src?.naturalHeight || d.h) : (src?.naturalHeight || d.h);
          if (sw > 0 && sh > 0 && d.w > 0 && d.h > 0) {
            const cx = L.x + L.w * 0.5, cy = L.y + L.h * 0.5;
            const pxArea = Math.max(64, (L.w * d.w) * (L.h * d.h));
            const ratio = sw / sh;
            let nwPx = Math.sqrt(pxArea * ratio);
            let nhPx = nwPx / ratio;
            const fitScale = Math.min(1, (d.w * 0.96) / nwPx, (d.h * 0.96) / nhPx);
            nwPx *= fitScale; nhPx *= fitScale;
            L.w = Math.round((nwPx / d.w) * 1e6) / 1e6;
            L.h = Math.round((nhPx / d.h) * 1e6) / 1e6;
            L.x = Math.round((cx - L.w * 0.5) * 1e6) / 1e6;
            L.y = Math.round((cy - L.h * 0.5) * 1e6) / 1e6;
          }
        }
        layerCache.clear();
        a28ClearPreview();
        refreshAll();
      });
    });
    return card;
  }

  // 3. Physical Dual-Shadow Card (Contact AO + Cast Shadow)
  function createDualShadowCard(L) {
    const card = document.createElement('section');
    card.className = 'a36-card a36-shadow-card';
    card.innerHTML =
      '<div class="a36-card-head"><strong>双重物理投影（接触影 AO + 投射影）</strong><small>DUAL SHADOW</small></div>' +
      '<div class="a36-preset-grid" role="group" aria-label="物理投影预设">' +
        '<button type="button" data-a36-sh="none">无投影</button>' +
        '<button type="button" data-a36-sh="sticker">贴纸微影</button>' +
        '<button type="button" data-a36-sh="ticket">悬浮票签</button>' +
        '<button type="button" data-a36-sh="hero">立绘深影</button>' +
      '</div>' +
      '<div class="a36-card-body" hidden>' +
        '<div class="a36-row"><span>接触影 AO</span><input type="range" min="0" max="1" step="0.02" data-sh-s="ao" aria-label="接触影强度"><input type="number" min="0" max="1" step="0.02" data-sh-n="ao" aria-label="接触影数值"></div>' +
        '<div class="a36-row"><span>投射影</span><input type="range" min="0" max="1" step="0.02" data-sh-s="cast" aria-label="投射影强度"><input type="number" min="0" max="1" step="0.02" data-sh-n="cast" aria-label="投射影数值"></div>' +
        '<div class="a36-row"><span>光轴角度</span><input type="range" min="-180" max="180" step="1" data-sh-s="angle" aria-label="投影光轴角度"><input type="number" min="-180" max="180" step="1" data-sh-n="angle" aria-label="投影光轴角度数值"></div>' +
        '<div class="a36-row"><span>投射距离</span><input type="range" min="0" max="160" step="1" data-sh-s="distance" aria-label="投影偏移距离"><input type="number" min="0" max="160" step="1" data-sh-n="distance" aria-label="投影偏移距离数值"></div>' +
        '<div class="a36-row"><span>散射柔度</span><input type="range" min="0" max="96" step="1" data-sh-s="blur" aria-label="投影柔化半径"><input type="number" min="0" max="96" step="1" data-sh-n="blur" aria-label="投影柔化半径数值"></div>' +
        '<div class="a36-extra-row"><label>阴影墨色 <input type="color" data-sh-color value="#0a101d" aria-label="物理投影颜色"></label></div>' +
      '</div>' +
      '<p class="a36-tip">同时生成 1.5px 近锐接触影与顺主光轴的柔和投射影，消灭贴片与抠图浮空感。</p>';

    const body = card.querySelector('.a36-card-body');
    const presetBtns = [...card.querySelectorAll('[data-a36-sh]')];
    const colorInp = card.querySelector('[data-sh-color]');
    const presets = {
      sticker: { ao: 0.52, cast: 0.22, angle: 128, distance: 8, blur: 10, color: '#0a101d' },
      ticket: { ao: 0.48, cast: 0.32, angle: 128, distance: 18, blur: 22, color: '#0a101d' },
      hero: { ao: 0.42, cast: 0.36, angle: 128, distance: 30, blur: 36, color: '#0a101d' }
    };

    const invalidate = () => { a28ClearPreview(); requestRender(); };
    const ensure = () => {
      if (!L.shadow || typeof L.shadow !== 'object') {
        L.shadow = { ...presets.ticket };
      }
      return L.shadow;
    };

    const sync = () => {
      const active = a36HasShadow(L.shadow);
      body.hidden = !active;
      let matched = active ? '' : 'none';
      if (active) {
        for (const [k, pv] of Object.entries(presets)) {
          if (Math.abs((L.shadow.distance ?? 18) - pv.distance) < 1.5 && Math.abs((L.shadow.ao ?? 0) - pv.ao) < 0.05) {
            matched = k; break;
          }
        }
      }
      for (const b of presetBtns) {
        const on = b.dataset.a36Sh === matched;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
      if (!active) return;
      const sh = L.shadow;
      for (const [k, def] of [['ao', 0.48], ['cast', 0.32], ['angle', 128], ['distance', 18], ['blur', 22]]) {
        const v = Number.isFinite(+sh[k]) ? +sh[k] : def;
        const sl = card.querySelector('[data-sh-s="' + k + '"]');
        const nm = card.querySelector('[data-sh-n="' + k + '"]');
        if (sl && document.activeElement !== sl) sl.value = v;
        if (nm && document.activeElement !== nm) nm.value = v;
      }
      if (sh.color && /^#[a-f\d]{6}$/i.test(sh.color) && document.activeElement !== colorInp) {
        colorInp.value = sh.color;
      }
    };

    for (const btn of presetBtns) {
      btn.onclick = () => documentHistory.perform(() => {
        const mode = btn.dataset.a36Sh;
        L.shadow = mode === 'none' ? null : { ...presets[mode] };
        sync();
        invalidate();
      });
    }

    for (const [k, min, max] of [['ao', 0, 1], ['cast', 0, 1], ['angle', -180, 180], ['distance', 0, 160], ['blur', 0, 96]]) {
      const sl = card.querySelector('[data-sh-s="' + k + '"]');
      const nm = card.querySelector('[data-sh-n="' + k + '"]');
      const write = raw => {
        const st = ensure();
        st[k] = Math.round(clamp(Number.isFinite(+raw) ? +raw : st[k], min, max) * 1000) / 1000;
        sl.value = nm.value = st[k];
        invalidate();
      };
      sl.onpointerdown = () => beginFast();
      sl.oninput = () => write(sl.value);
      nm.onchange = () => documentHistory.perform(() => { write(nm.value); sync(); });
    }

    colorInp.oninput = () => {
      const st = ensure();
      st.color = colorInp.value.toLowerCase();
      invalidate();
    };

    sync();
    return card;
  }

  // 4. Luminance Blend-If Card (Underlying Paper Bite / Highlight & Shadow Protection)
  function createBlendIfCard(L) {
    const card = document.createElement('section');
    card.className = 'a36-card alt a36-blendif-card';
    card.innerHTML =
      '<div class="a36-card-head"><strong>亮度穿透（Blend If 咬纹与护光）</strong><small>BLEND IF</small></div>' +
      '<div class="a36-preset-grid" role="group" aria-label="亮度穿透预设">' +
        '<button type="button" data-a36-bi="none">全通</button>' +
        '<button type="button" data-a36-bi="keepHi">护底层高光</button>' +
        '<button type="button" data-a36-bi="keepLo">护底层暗部</button>' +
        '<button type="button" data-a36-bi="selfKnock">抠本层亮底</button>' +
      '</div>' +
      '<div class="a36-card-body" hidden>' +
        '<div class="a36-row"><span>暗部起点</span><input type="range" min="0" max="1" step="0.01" data-bi-s="min" aria-label="亮度下限"><input type="number" min="0" max="1" step="0.01" data-bi-n="min" aria-label="亮度下限数值"></div>' +
        '<div class="a36-row"><span>亮部终点</span><input type="range" min="0" max="1" step="0.01" data-bi-s="max" aria-label="亮度上限"><input type="number" min="0" max="1" step="0.01" data-bi-n="max" aria-label="亮度上限数值"></div>' +
        '<div class="a36-row"><span>柔化过渡</span><input type="range" min="0" max="0.5" step="0.01" data-bi-s="feather" aria-label="亮度过渡羽化"><input type="number" min="0" max="0.5" step="0.01" data-bi-n="feather" aria-label="亮度过渡羽化数值"></div>' +
        '<div class="a36-extra-row">' +
          '<label>参考源 <select data-bi-target aria-label="亮度穿透参考源"><option value="below">底层合成亮度</option><option value="self">本层自身亮度</option></select></label>' +
          '<label><input type="checkbox" data-bi-invert> 反转区间</label>' +
        '</div>' +
      '</div>' +
      '<p class="a36-tip">按底层或本层明度柔和剥离亮端/暗端，让字标、印章与栏格自然吃进纸纤维明暗。</p>';

    const body = card.querySelector('.a36-card-body');
    const btns = [...card.querySelectorAll('[data-a36-bi]')];
    const targetSel = card.querySelector('[data-bi-target]');
    const invertChk = card.querySelector('[data-bi-invert]');
    const presets = {
      keepHi: { target: 'below', min: 0, max: 0.76, feather: 0.16, invert: false },
      keepLo: { target: 'below', min: 0.20, max: 1, feather: 0.16, invert: false },
      selfKnock: { target: 'self', min: 0, max: 0.80, feather: 0.14, invert: false }
    };

    const invalidate = () => { a28ClearPreview(); requestRender(); };
    const ensure = () => {
      if (!L.blendIf || typeof L.blendIf !== 'object') {
        L.blendIf = { ...presets.keepHi };
      }
      return L.blendIf;
    };

    const sync = () => {
      const active = a36HasBlendIf(L.blendIf);
      body.hidden = !active;
      let matched = active ? '' : 'none';
      if (active) {
        for (const [k, pv] of Object.entries(presets)) {
          if (L.blendIf.target === pv.target && Math.abs((L.blendIf.min ?? 0) - pv.min) < 0.02 && Math.abs((L.blendIf.max ?? 1) - pv.max) < 0.02 && !L.blendIf.invert) {
            matched = k; break;
          }
        }
      }
      for (const b of btns) {
        const on = b.dataset.a36Bi === matched;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
      if (!active) return;
      const bi = L.blendIf;
      for (const [k, def] of [['min', 0], ['max', 0.76], ['feather', 0.14]]) {
        const v = Number.isFinite(+bi[k]) ? +bi[k] : def;
        const sl = card.querySelector('[data-bi-s="' + k + '"]');
        const nm = card.querySelector('[data-bi-n="' + k + '"]');
        if (sl && document.activeElement !== sl) sl.value = v;
        if (nm && document.activeElement !== nm) nm.value = v;
      }
      targetSel.value = bi.target === 'self' ? 'self' : 'below';
      invertChk.checked = !!bi.invert;
    };

    for (const btn of btns) {
      btn.onclick = () => documentHistory.perform(() => {
        const mode = btn.dataset.a36Bi;
        L.blendIf = mode === 'none' ? null : { ...presets[mode] };
        sync();
        invalidate();
      });
    }

    for (const [k, min, max] of [['min', 0, 1], ['max', 0, 1], ['feather', 0, 0.5]]) {
      const sl = card.querySelector('[data-bi-s="' + k + '"]');
      const nm = card.querySelector('[data-bi-n="' + k + '"]');
      const write = raw => {
        const st = ensure();
        st[k] = Math.round(clamp(Number.isFinite(+raw) ? +raw : st[k], min, max) * 1000) / 1000;
        if (k === 'min' && st.min > st.max) st.max = st.min;
        if (k === 'max' && st.max < st.min) st.min = st.max;
        sl.value = nm.value = st[k];
        invalidate();
      };
      sl.onpointerdown = () => beginFast();
      sl.oninput = () => write(sl.value);
      nm.onchange = () => documentHistory.perform(() => { write(nm.value); sync(); });
    }

    targetSel.onchange = () => documentHistory.perform(() => {
      ensure().target = targetSel.value;
      invalidate();
    });
    invertChk.onchange = () => documentHistory.perform(() => {
      ensure().invert = invertChk.checked;
      invalidate();
    });

    sync();
    return card;
  }

  // 5. Persistent custom font selector for knifetype + sync registered fonts into eltext selector
  const baseFamilies = ['Arial', 'Georgia', 'Consolas', 'Microsoft YaHei', 'SimSun', 'KaiTi', 'SimHei', 'FangSong', 'Segoe UI', 'Times New Roman', 'Courier New'];

  function mountKnifetypeFontControl(L) {
    const input = $('#params [data-p="fontCustom"]');
    if (!input || input.parentElement.querySelector('.a18-font')) return;
    input.hidden = true;
    const select = document.createElement('select');
    select.className = 'a18-font';
    select.setAttribute('aria-label', '字体');
    const customLoaded = [...a36FontStore.keys()];
    const opts = [...new Set(['', ...baseFamilies, ...customLoaded, L.p.fontCustom || ''])];
    for (const name of opts) {
      const o = document.createElement('option');
      o.value = name;
      o.textContent = name || '使用上方字体体系';
      if (name) o.style.fontFamily = '"' + name + '"';
      select.append(o);
    }
    select.value = L.p.fontCustom || '';
    select.onchange = () => documentHistory.perform(() => {
      L.p.fontCustom = select.value;
      input.value = select.value;
      layerCache.clear();
      a28ClearPreview();
      requestRender();
    });

    const upload = document.createElement('input');
    upload.type = 'file';
    upload.accept = '.ttf,.otf,.woff,.woff2';
    upload.hidden = true;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '导入并内嵌字体';
    btn.onclick = () => upload.click();
    upload.onchange = async () => {
      const file = upload.files?.[0];
      if (!file) return;
      try {
        const family = file.name.replace(/\.[^.]+$/, '').replace(/["\\]/g, '').trim() || 'CustomFont';
        const dataUrl = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(String(r.result));
          r.onerror = () => rej(Error('读取字体失败'));
          r.readAsDataURL(file);
        });
        await a36RegisterCustomFont(family, dataUrl, file.name);
        documentHistory.perform(() => {
          L.p.fontCustom = family;
          layerCache.clear();
          refreshAll();
        });
        setHint('已加载并内嵌字体「' + family + '」（保存可编辑 HTML 将自动随包持久化）');
      } catch (err) {
        setHint('字体导入失败：' + err.message, true);
      }
    };
    input.after(select, btn, upload);
  }

  function enhanceEltextFontSelector(L) {
    const select = $('#params .a18-font');
    if (!select) return;
    const existing = new Set([...select.options].map(o => o.value));
    for (const family of a36FontStore.keys()) {
      if (!existing.has(family)) {
        const o = document.createElement('option');
        o.value = family;
        o.textContent = family + ' (内嵌)';
        o.style.fontFamily = '"' + family + '"';
        select.append(o);
      }
    }
    if (L.p.fontCustom && [...select.options].some(o => o.value === L.p.fontCustom)) {
      select.value = L.p.fontCustom;
    }
    // Upgrade eltext's file importer to also register into a36FontStore so .editable.html embeds it!
    const fileInput = select.parentElement?.querySelector('input[type="file"][accept*=".ttf"]');
    if (fileInput && !fileInput.dataset.a36Bound) {
      fileInput.dataset.a36Bound = '1';
      fileInput.onchange = async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        try {
          const family = file.name.replace(/\.[^.]+$/, '').replace(/["\\]/g, '').trim() || ('Imported ' + file.name);
          const dataUrl = await new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(String(r.result));
            r.onerror = () => rej(Error('读取字体失败'));
            r.readAsDataURL(file);
          });
          await a36RegisterCustomFont(family, dataUrl, file.name);
          documentHistory.perform(() => {
            L.p.fontCustom = family;
            layerCache.clear();
            refreshAll();
          });
          setHint('已加载并内嵌字体「' + family + '」');
        } catch (e) {
          setHint('字体文件无法读取', true);
        }
      };
    }
  }

  a36OnFontRegistered = () => {
    const L = selLayer();
    if (L && (L.key === 'eltext' || L.key === 'knifetype')) buildParams();
  };

  // Hook buildParams once to mount Quick Align, Dual Shadow, Blend-If, Duplicate button & Font enhancements
  const priorBuildParams = buildParams;
  buildParams = function () {
    priorBuildParams();
    const L = selLayer();
    if (!L) return;

    // Inspector header quick duplicate button
    const row1 = $('#params .ph .row1');
    if (row1 && !row1.querySelector('.a36-dup-btn')) {
      const dup = document.createElement('button');
      dup.type = 'button';
      dup.className = 'a36-dup-btn';
      dup.textContent = '复制层';
      dup.title = '完整复制当前图层（含抠图、蒙版、双重投影与亮度穿透 · Ctrl+D）';
      dup.onclick = () => a36DuplicateLayer(L);
      row1.append(dup);
    }

    if (L.key === 'knifetype') mountKnifetypeFontControl(L);
    else if (L.key === 'eltext') enhanceEltextFontSelector(L);

    if (L.mode === 'layer') {
      const framePane = $('#params [data-pane="frame"]');
      if (framePane && !framePane.querySelector('.a36-align-card')) {
        framePane.prepend(createQuickAlignCard(L));
      }
    }

    const blendPane = $('#params [data-pane="blend"]');
    if (blendPane) {
      if (L.mode === 'layer' && !blendPane.querySelector('.a36-shadow-card')) {
        blendPane.append(createDualShadowCard(L));
      }
      if (!blendPane.querySelector('.a36-blendif-card')) {
        blendPane.append(createBlendIfCard(L));
      }
    }
  };

  // Ctrl+D quick layer duplicate shortcut
  document.addEventListener('keydown', ev => {
    const tg = ev.target;
    if (tg && (/^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName) || tg.isContentEditable)) return;
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === 'd') {
      if (img && selLayer()) {
        ev.preventDefault();
        a36DuplicateLayer(selLayer());
      }
    }
  });

  // 6. Refresh Quick Manual (?) AI onboarding hint to A36
  const manualAi = $('#manualAiGuide');
  if (manualAi) {
    manualAi.innerHTML =
      '<strong>AI 接入、200 项实体合成手法与 6 套预设路数（A36 自发现）</strong>' +
      '<p>本文件与导出的 <code>.editable.html</code> 均内置 <code>#fi-ai-guide</code>，调用 <code>FI.automation.guide()</code>、<code>playbooks(id?)</code> 或 <code>audit()</code> 可直读 6 套路数与四视图质检指标；A36 新增 10 项实体光线/封膜/双极刀切字/建筑线稿场/三段票签效果（总计 200 项）、图层级双重物理投影 <code>shadow</code>、亮度穿透 <code>blendIf</code>、画布磁吸对齐与 <code>--font</code> 内嵌商用字体。</p>' +
      '<p>纯 Node 秒查：<code>node form-index-render-a36.mjs guide</code> · <code>playbooks [id]</code> → <code>catalog</code> / <code>describe</code> → <code>audit</code> → <code>deliver</code> 四件套。</p>' +
      '<p>路数仅作结构骨架与审美红线启发，请按原图禁区、唯一主光轴与画内吸色定制，严禁照抄示例文案与死板套壳。</p>';
  }

  refreshAll();
}
