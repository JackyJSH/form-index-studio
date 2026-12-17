/* A32 UI: 3-column desktop inspector, colloquial search, floating doc drawer, collapsed overview & offline delivery controls. */
{
  /* 1. Colloquial Chinese/English synonym matching in #fxq */
  const fxSearchInput = $('#fxq');
  if (fxSearchInput) {
    fxSearchInput.placeholder = '搜效果 / 口语词(噪点·暗角) / 英文';
  }
  const priorFxMatches = fxMatches;
  fxMatches = function (k) {
    if (!fxQuery) return true;
    if (priorFxMatches(k)) return true;
    const E = EFFECTS[k];
    if (!E) return false;
    const aliases = (typeof A32_EFFECT_ALIASES !== 'undefined' && A32_EFFECT_ALIASES[k]) || [];
    const tokens = fxQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    const haystack = [E.name, E.en, E.desc, E.dict || '', k, ...aliases].join(' ').toLowerCase();
    return tokens.every(token => haystack.includes(token));
  };

  /* 2. Relocate any stray paragraphs appended outside #quickManual > .manual-body */
  const quickManual = $('#quickManual');
  const manualBody = $('#quickManual > .manual-body');
  if (quickManual && manualBody) {
    const manualKeys = manualBody.querySelector('.manual-keys');
    for (const child of [...quickManual.children]) {
      if (child.tagName !== 'SUMMARY' && child !== manualBody) {
        if (manualKeys) manualKeys.before(child);
        else manualBody.append(child);
      }
    }
  }

  /* 3. Default OVERVIEW navigator to compact collapsed pill on desktop so canvas corner stays clear */
  if (!document.body.classList.contains('mobile-workspace') && typeof navigatorBox !== 'undefined' && navigatorBox) {
    navigatorBox.open = false;
  }

  /* 4. Custom layer label visibility across all effect types (preserving full first-line width for Chinese labels) */
  const priorBuildLayers = buildLayers;
  buildLayers = function () {
    priorBuildLayers();
    const effectName = key => EFFECTS[key]?.name || key;
    for (const row of $('#layersPane').querySelectorAll('[data-lid]')) {
      const L = layers.find(item => item.id === row.dataset.lid);
      if (!L || !L.label) continue;
      const nm = row.querySelector('.nm');
      if (!nm) continue;
      const kind = effectName(L.key);
      if (nm.firstChild?.nodeType === 3) {
        nm.firstChild.textContent = L.label;
      }
      const inst = nm.querySelector('i');
      const sub = nm.querySelector('small');
      if (sub) {
        const instTxt = inst ? ' ' + inst.textContent : '';
        if (inst) inst.remove();
        if (L.label !== kind && !sub.querySelector('.a32-layer-kind')) {
          const badge = document.createElement('span');
          badge.className = 'a32-layer-kind';
          badge.textContent = kind + instTxt;
          sub.prepend(badge);
        } else if (instTxt && !sub.textContent.includes(instTxt.trim())) {
          sub.textContent = instTxt.trim() + ' · ' + sub.textContent;
        }
      }
      row.title = L.label === kind ? kind : L.label + ' · ' + kind;
    }
  };

  const priorBuildParams = buildParams;
  buildParams = function () {
    priorBuildParams();
    const L = selLayer();
    const ph = $('#params .ph');
    const row1 = ph?.querySelector('.row1');
    if (!L || !ph || !row1 || !L.label) return;
    const kind = EFFECTS[L.key]?.name || L.key;
    if (L.label === kind) return;
    const tag = document.createElement('div');
    tag.className = 'a32-ph-label';
    tag.textContent = L.label;
    tag.title = '图层标注：' + L.label;
    row1.after(tag);
  };

  /* 5. Offline editable HTML & recipe buttons + floating #docTools popover wrapper */
  const controls = $('#docTools .doc-controls');
  const recipeInput = document.createElement('input');
  recipeInput.type = 'file';
  recipeInput.accept = '.json,application/json';
  recipeInput.hidden = true;
  document.body.append(recipeInput);

  if (controls) {
    const group = document.createElement('span');
    group.className = 'a32-doc-actions';
    group.innerHTML =
      '<button type="button" id="saveEditableHtml" title="将源图、画布扩展与完整图层栈打包为可双击离线续改的单文件 HTML" disabled>保存可编辑 HTML</button>' +
      '<button type="button" id="exportRecipeJson" title="导出当前图层栈与画布的配方 JSON" disabled>导出配方 JSON</button>' +
      '<button type="button" id="importRecipeJson" title="从配方 JSON 应用图层栈（支持一步撤销）" disabled>载入配方</button>';
    controls.append(group);

    const saveHtmlBtn = $('#saveEditableHtml');
    const exportJsonBtn = $('#exportRecipeJson');
    const importJsonBtn = $('#importRecipeJson');
    const syncButtons = () => {
      const off = !img;
      saveHtmlBtn.disabled = off;
      exportJsonBtn.disabled = off;
      importJsonBtn.disabled = off;
    };

    const priorRender = render;
    render = function () {
      const out = priorRender();
      syncButtons();
      return out;
    };
    FI.render = () => render();

    const priorSyncDoc = syncDocumentImage;
    syncDocumentImage = function () {
      priorSyncDoc();
      syncButtons();
    };
    syncButtons();

    const downloadBlob = (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 20000);
    };

    saveHtmlBtn.onclick = async () => {
      if (!img) return;
      const busy = $('#busy'), busyTxt = $('#busyTxt');
      busy.classList.remove('a32-determinate');
      busyTxt.textContent = '正在打包离线可编辑 HTML…';
      busy.hidden = false;
      saveHtmlBtn.disabled = true;
      try {
        await nextPaint();
        const blob = await FI.automation.exportEditableHTML();
        const name = (imgName || 'fi') + '.editable.html';
        downloadBlob(blob, name);
        setHint('已保存离线可编辑工作台 ' + name + ' · ' + (blob.size / (1024 * 1024)).toFixed(2) + ' MB');
      } catch (err) {
        setHint('保存可编辑 HTML 失败：' + err.message, true);
      } finally {
        busy.hidden = true;
        syncButtons();
      }
    };

    exportJsonBtn.onclick = () => {
      if (!img) return;
      try {
        const recipe = FI.automation.exportRecipe();
        const blob = new Blob([JSON.stringify(recipe, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
        const name = (imgName || 'fi') + '.recipe.json';
        downloadBlob(blob, name);
        setHint('已导出配方 ' + name + ' · ' + recipe.layers.length + ' 层');
      } catch (err) {
        setHint('导出配方失败：' + err.message, true);
      }
    };

    importJsonBtn.onclick = () => {
      if (!img) return;
      recipeInput.click();
    };

    recipeInput.onchange = async () => {
      const file = recipeInput.files?.[0];
      recipeInput.value = '';
      if (!file || !img) return;
      try {
        const text = (await file.text()).replace(/^\uFEFF/, '');
        const recipe = JSON.parse(text);
        const applied = await FI.automation.apply(recipe);
        setHint('已应用配方「' + file.name + '」· ' + applied.layerIds.length + ' 层（可一步撤销）');
      } catch (err) {
        setHint('载入配方失败：' + err.message, true);
      }
    };
  }

  const docDrawer = $('#docTools');
  if (docDrawer) {
    const docSummary = docDrawer.querySelector(':scope > summary');
    if (docSummary && !docSummary.querySelector('.a32-doc-summary-hint')) {
      const hint = document.createElement('span');
      hint.className = 'a32-doc-summary-hint';
      hint.textContent = '扩边 · 剪片排版 · 可编辑 HTML / 配方 JSON';
      docSummary.append(hint);
    }
    if (!docDrawer.querySelector(':scope > .a32-doc-popover')) {
      const popover = document.createElement('div');
      popover.className = 'a32-doc-popover';
      for (const child of [...docDrawer.children]) {
        if (child.tagName !== 'SUMMARY') popover.append(child);
      }
      docDrawer.append(popover);
    }
  }

  document.addEventListener('pointerdown', e => {
    if (document.body.classList.contains('mobile-workspace')) return;
    if (docDrawer?.open && !docDrawer.contains(e.target)) {
      docDrawer.open = false;
    }
    if (quickManual?.open && !quickManual.contains(e.target)) {
      quickManual.open = false;
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.body.classList.contains('mobile-workspace')) return;
    if (quickManual?.open) quickManual.open = false;
    if (docDrawer?.open) docDrawer.open = false;
  });

  /* 6. Desktop widescreen 3-column layout: dock #params into right-hand #inspectorAside (>=1180px) */
  const benchEl = $('#bench');
  const paramsPane = $('#params');
  const spLayers = $('#spLayers');
  if (benchEl && paramsPane && spLayers) {
    const paramsHome = document.createComment('a32-params-home');
    paramsPane.before(paramsHome);

    const spInspector = document.createElement('div');
    spInspector.className = 'sp col';
    spInspector.id = 'spInspector';
    spInspector.title = '拖动调整参数栏宽度';
    spInspector.hidden = true;

    const inspectorAside = document.createElement('aside');
    inspectorAside.id = 'inspectorAside';
    inspectorAside.setAttribute('aria-label', '参数检查器');
    inspectorAside.hidden = true;

    benchEl.after(spInspector, inspectorAside);
    if (location.hash === '#raw') {
      spInspector.style.display = 'none';
      inspectorAside.style.display = 'none';
    }

    spInspector.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      try { spInspector.setPointerCapture(e.pointerId); } catch (err) {}
      const root = document.documentElement;
      const start = parseFloat(getComputedStyle(root).getPropertyValue('--w-right')) || inspectorAside.getBoundingClientRect().width || 336;
      const x0 = e.clientX;
      spInspector.classList.add('drag');
      document.body.style.cursor = 'col-resize';
      const mv = ev => {
        const maxW = Math.min(500, Math.max(300, window.innerWidth - 680));
        root.style.setProperty('--w-right', clamp(start - (ev.clientX - x0), 280, maxW) + 'px');
        updateOverlays();
      };
      const up = () => {
        spInspector.classList.remove('drag');
        document.body.style.cursor = '';
        spInspector.removeEventListener('pointermove', mv);
        spInspector.removeEventListener('pointerup', up);
        spInspector.removeEventListener('pointercancel', up);
        updateOverlays();
      };
      spInspector.addEventListener('pointermove', mv);
      spInspector.addEventListener('pointerup', up);
      spInspector.addEventListener('pointercancel', up);
    });

    let syncingLayout = false;
    const syncDesktopLayout = () => {
      if (syncingLayout) return;
      syncingLayout = true;
      try {
        const isMobile = document.body.classList.contains('mobile-workspace');
        const wide = !isMobile && window.innerWidth >= 1180;
        const wasWide = document.body.classList.contains('a32-wide-desktop');
        if (wide !== wasWide) {
          document.body.classList.toggle('a32-wide-desktop', wide);
        }
        if (wide) {
          if (paramsPane.parentElement !== inspectorAside) inspectorAside.append(paramsPane);
          inspectorAside.hidden = false;
          spInspector.hidden = false;
          spLayers.hidden = true;
        } else {
          if (paramsPane.parentElement !== paramsHome.parentElement) paramsHome.after(paramsPane);
          inspectorAside.hidden = true;
          spInspector.hidden = true;
          spLayers.hidden = false;
        }
        if (wide !== wasWide) {
          buildLayers();
          if (img) fitZoom();
          else updateOverlays();
        }
      } finally {
        syncingLayout = false;
      }
    };

    window.addEventListener('resize', syncDesktopLayout);
    new MutationObserver(syncDesktopLayout).observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
    syncDesktopLayout();
  }

  refreshAll();
}
