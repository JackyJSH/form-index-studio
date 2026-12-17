/* Compact inspector tools; reuse the original range and reference handlers. */
{
  const original = buildParams;
  buildParams = function () {
    original();
    const layer = selLayer();
    const inspector = $('#params');
    const header = inspector.querySelector('.ph');
    if (!layer || !header) return;

    const rotation = header.querySelector('.rotation-panel');
    const reference = inspector.querySelector('.ref-open');
    const range = inspector.querySelector('.range-param');
    const tools = document.createElement('div');
    tools.className = 'inspector-tools';
    header.querySelector('.row1').after(tools);

    if (defaultLayerMode(layer.key) === 'filter') {
      tools.append(makeModeSwitch(layer));
    }
    if (range) tools.append(range);
    if (rotation) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.textContent = '变换';
      toggle.setAttribute('aria-controls', 'inspectorRotation');
      rotation.id = 'inspectorRotation';
      const ownSummary = rotation.querySelector('summary');
      ownSummary.hidden = true;
      toggle.setAttribute('aria-expanded', String(rotation.open));
      toggle.onclick = () => {
        ownSummary.click(); // Keep the disclosure state used by the original rotation panel.
        toggle.setAttribute('aria-expanded', String(rotation.open));
      };
      tools.append(toggle);
    }
    if (reference) {
      reference.textContent = '技法 ↗';
      reference.title = EFFECTS[layer.key].desc;
      reference.setAttribute('aria-label', '技法说明与实例');
      tools.append(reference);
    }
    header.querySelector('.desc')?.remove();

    const blend = inspector.querySelector('[data-pane="blend"]');
    if (blend) blend.prepend(makeDownwardMaskSwitch(layer));

    pairControls(inspector.querySelector('[data-pane="param"]'), 'param', [
      ['x','y','位置','X','Y'], ['cx','cy','中心','X','Y'],
      ['dx','dy','偏移','X','Y'], ['ox','oy','偏移','X','Y'],
      ['offsetX','offsetY','偏移','X','Y'], ['w','h','尺寸','宽','高'],
      ['rx','ry','遮挡范围','宽','高'], ['vx','vy','消失点','X','Y'],
      ['width','height','尺寸','宽','高']
    ]);
    pairControls(inspector.querySelector('[data-pane="frame"]'), 'layer', [
      ['x','y','图层位置','X','Y'], ['w','h','图层尺寸','宽','高'],
      ['srcX','srcY','取景中心','X','Y'], ['fxX','fxY','图案偏移','X','Y']
    ]);

    // Keep the direction used most often on the parameter page itself.
    if (['lenticular','scanlines','linegraph'].includes(layer.key)) {
      const direction = rotation?.querySelector('[data-rotation="effect"]');
      if (direction) {
        direction.classList.add('pattern-direction');
        inspector.querySelector('[data-pane="param"]').prepend(direction);
      }
    }
  };

  function makeModeSwitch(layer) {
    const mode = document.createElement('button');
    mode.type = 'button';
    mode.className = 'mode-switch';
    mode.setAttribute('role', 'switch');
    mode.setAttribute('aria-label', '处理下方合成');
    mode.setAttribute('aria-checked', String(layer.mode === 'filter'));
    mode.title = '作用方式：在处理下方合成与独立取源之间切换';
    mode.innerHTML = '<span class="switch-track" aria-hidden="true"></span><span>' +
      (layer.mode === 'filter' ? '下方合成' : '独立取源') + '</span>';
    mode.onclick = () => {
      setLayerMode(layer, layer.mode === 'filter' ? 'layer' : 'filter');
      refreshAll();
      $('#params .mode-switch')?.focus({ preventScroll: true });
    };
    return mode;
  }

  function makeDownwardMaskSwitch(layer) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mode-switch downward-switch';
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-label', '向下蒙版');
    button.setAttribute('aria-checked', String(layer.mask));
    button.title = '只在下方独立图层的覆盖范围内显示';
    button.innerHTML = '<span class="switch-track" aria-hidden="true"></span><span>向下蒙版</span>';
    button.onclick = () => {
      layer.mask = !layer.mask;
      button.setAttribute('aria-checked', String(layer.mask));
      buildLayers();
      requestRender();
    };
    return button;
  }

  function pairControls(pane, scope, pairs) {
    if (!pane) return;
    for (const [x, y, title, xLabel, yLabel] of pairs) {
      const field = key => pane.querySelector('[data-num="' + key + '"][data-t="' + scope + '"]')?.closest('.ctl');
      const a = field(x), b = field(y);
      if (!a || !b || a.nextElementSibling !== b) continue;
      const group = document.createElement('div');
      group.className = 'paired-controls';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', title);
      const name = document.createElement('span');
      name.className = 'pair-title';
      name.textContent = title;
      a.before(group);
      group.append(name, a, b);
      for (const [control, label] of [[a,xLabel],[b,yLabel]]) {
        const caption = control.querySelector('.lb');
        const full = caption.title;
        caption.textContent = label;
        control.querySelectorAll('input').forEach(input => input.setAttribute('aria-label', full));
      }
    }
  }
  buildParams();
}
