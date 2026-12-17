/* A33 UI: compact non-occluding #stack micro-heatmap, full-height scrollable layer stack, full-width Chinese labels, 11-blend grid & range border controls. */
{
  /* 1. [P0-1] Compact fixed-height horizontal micro-heatmap #stack.stackbadge (0px canvas occlusion at 30-50+ layers) */
  let a33StackFolded = false;
  updateStack = function () {
    const box = $('#stack');
    if (!box) return;
    const active = img ? layers.filter(l => l.on) : [];
    if (!active.length) {
      box.innerHTML = '';
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.classList.toggle('a33-folded', a33StackFolded);
    const countHtml = '<span class="a33-stack-count">' + active.length + 'L</span>';
    const barsHtml = a33StackFolded
      ? ''
      : '<span class="a33-stack-heat" aria-hidden="true">' +
        active.map(L => '<i style="background:' + (SWATCH[L.key] || 'var(--accent)') + '"></i>').join('') +
        '</span>';
    const btnHtml = '<button type="button" class="a33-stack-btn" aria-expanded="' + (!a33StackFolded) +
      '" title="' + (a33StackFolded ? '展开层深色带' : '收起层深色带') + '">' +
      (a33StackFolded ? '▸' : '▾') + '</button>';
    box.innerHTML = countHtml + barsHtml + btnHtml;
    const btn = box.querySelector('.a33-stack-btn');
    if (btn) {
      btn.onclick = ev => {
        ev.stopPropagation();
        a33StackFolded = !a33StackFolded;
        updateStack();
      };
    }
  };

  /* 2. [P1-1] Left column full-height STACK toggle + smooth scrolling empty-state placement */
  let a33StackFull = false;
  function setStackFull(next) {
    a33StackFull = !!next;
    document.body.classList.toggle('a33-stack-full', a33StackFull);
    if (a33StackFull) $('#layersPane').style.flexBasis = '';
    buildLayers();
  }

  const priorLayers = buildLayers;
  buildLayers = function () {
    priorLayers();
    const pane = $('#layersPane');
    if (!pane) return;
    const stack = pane.querySelector('.a21-stack');
    const empty = pane.querySelector(':scope > .lp-empty');
    if (stack && empty) stack.append(empty);

    const act = pane.querySelector('.lp-head .act');
    if (act && !act.querySelector('#lpFullToggle')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'lpFullToggle';
      btn.className = 'mini a33-full-toggle' + (a33StackFull ? ' on' : '');
      btn.textContent = a33StackFull ? '⤡ 展开库' : '⤢ 全高';
      btn.title = a33StackFull ? '展开上方效果库' : '折叠上方效果库，让图层栈占满左栏高度';
      btn.setAttribute('aria-pressed', String(a33StackFull));
      btn.onclick = ev => {
        ev.stopPropagation();
        setStackFull(!a33StackFull);
      };
      act.prepend(btn);
    }
  };

  document.addEventListener('keydown', e => {
    const tg = e.target;
    if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)) return;
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && a33StackFull) {
      setStackFull(false);
    }
  }, true);

  /* 3. [P1-4] Border width & color controls for independent layers (without crop) and filter layers with range */
  const priorParams = buildParams;
  buildParams = function () {
    priorParams();
    const L = selLayer();
    if (!L) return;
    const pane = $('#params [data-pane="frame"]');
    if (!pane || pane.querySelector('.crop-fields')) return;
    const canBorder = L.mode === 'layer' || (L.mode === 'filter' && !!L.range);
    if (!canBorder) return;

    const section = document.createElement('div');
    section.className = 'crop-fields a33-border-fields';
    const title = L.mode === 'filter' ? '范围蒙版细边框' : '图层外框描边';
    section.innerHTML = '<strong>' + title + ' <small>文档像素 px</small></strong>' +
      '<div class="collage-controls">' +
      '<label>边框 px<input data-a33-border="width" type="number" min="0" max="100" step="0.5" value="' + (L.border?.width || 0) + '"></label>' +
      '<input data-a33-border="color" type="color" value="' + (L.border?.color || '#19458c') + '" aria-label="图层边框颜色">' +
      '</div>';
    pane.append(section);
    section.querySelectorAll('[data-a33-border]').forEach(input => {
      input.oninput = () => {
        const raw = +section.querySelector('[data-a33-border="width"]').value;
        const width = clamp(Number.isFinite(raw) ? raw : 0, 0, 100);
        const color = section.querySelector('[data-a33-border="color"]').value;
        L.border = width > 0 ? { width, color } : null;
        layerCache.clear();
        a28ClearPreview();
        requestRender();
      };
    });
  };

  refreshAll();
  updateStack();
}
