/* A8 mobile layout reuses the desktop controls and their existing listeners. */
{
  const mobileQuery = matchMedia('(max-width: 760px), (max-width: 1024px) and (pointer: coarse)');
  const sidebar = $('#asideBox');
  const bench = $('#bench');
  const tabs = document.createElement('nav');
  tabs.id = 'mobilePanels';
  tabs.setAttribute('aria-label', '工作台面板');
  tabs.hidden = true;
  tabs.innerHTML = '<button type="button" data-panel="effects" aria-controls="picker">效果</button>' +
    '<button type="button" data-panel="layers" aria-controls="layersPane">图层</button>' +
    '<button type="button" data-panel="params" aria-controls="params">参数</button>' +
    '<button type="button" data-panel="more" aria-controls="mobileMore">更多</button>';
  bench.after(tabs);

  const more = document.createElement('section');
  more.id = 'mobileMore';
  more.hidden = true;
  more.innerHTML = '<div class="mobile-options"></div>';
  sidebar.append(more);
  const mobileOptions = more.firstElementChild;
  const canvasTools = document.createElement('div');
  canvasTools.id = 'mobileCanvasTools';
  canvasTools.hidden = true;
  navigatorBox.before(canvasTools);

  const movable = [
    [$('#baseWrap'), mobileOptions],
    [$('#themeSeg'), mobileOptions],
    [$('#resetAll'), mobileOptions],
    [docTools, more],
    [manual, more],
    [$('.zoombar'), canvasTools]
  ].map(([element, destination]) => {
    const home = document.createComment('desktop control position');
    element.before(home);
    return { element, destination, home };
  });
  let desktopNavigationOpen = navigatorBox.open;
  let autoFit = true;
  const desktopFit = fitZoom;
  const studioZoom = setZoom;

  setZoom = function (scale) {
    if (mobileQuery.matches) autoFit = false;
    studioZoom(scale);
  };
  fitZoom = function () {
    if (!mobileQuery.matches) return desktopFit();
    if (!img) return;
    autoFit = true;
    const {w:W,h:H} = docSize(), preview = {W,H};
    const padding = getComputedStyle(wrap);
    const width = wrap.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
    const height = wrap.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
    if (width <= 0 || height <= 0) return;
    studioZoom(Math.min(width / preview.W, height / preview.H, 2));
    wrap.scrollLeft = 0;
    wrap.scrollTop = 0;
    queueNavigator();
  };
  $('#zFit').onclick = () => fitZoom();

  function selectPanel(panel) {
    document.body.dataset.mobilePanel = panel;
    more.hidden = panel !== 'more';
    for (const button of tabs.children) {
      button.setAttribute('aria-expanded', String(button.dataset.panel === panel));
    }
  }
  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-panel]');
    if (!button) return;
    const panel = button.dataset.panel;
    selectPanel(document.body.dataset.mobilePanel === panel ? '' : panel);
  });

  function applyMobileLayout() {
    const mobile = mobileQuery.matches;
    if (mobile) desktopNavigationOpen = navigatorBox.open;
    document.body.classList.toggle('mobile-workspace', mobile);
    for (const { element, destination, home } of movable) {
      if (mobile) destination.append(element);
      else home.after(element);
    }
    selectPanel('');
    tabs.hidden = !mobile;
    canvasTools.hidden = !mobile;
    navigatorBox.open = mobile ? false : desktopNavigationOpen;
    if (img) fitZoom();
  }

  let resizeFrame = 0;
  new ResizeObserver(() => {
    if (!mobileQuery.matches || !img || resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (!mobileQuery.matches) return;
      if (autoFit) fitZoom();
      else updateOverlays();
    });
  }).observe(wrap);
  mobileQuery.addEventListener('change', applyMobileLayout);
  applyMobileLayout();
}
