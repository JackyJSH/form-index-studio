/* Load after ui-a11.js. A12 decorates UI only; A11 owns the bench feedback. */
{
  const cards = $('#cards');
  const rows = $('#layersPane');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 600;
  const family = key => key !== 'image' && EFFECTS[key]?.cat;
  const enabledEffects = () => layers.filter(layer => layer.on && family(layer.key));

  let enabledIds = new Set(enabledEffects().map(layer => layer.id));
  let batch = null;
  let frame = 0;
  let expiry = 0;
  const bursts = new Map();

  function clearBatch() {
    clearTimeout(expiry);
    cancelAnimationFrame(frame);
    frame = 0;
    batch = null;
    for (const spark of bursts.values()) spark.remove();
    bursts.clear();
  }

  function paintBursts() {
    frame = 0;
    if (!batch) return;
    const elapsed = performance.now() - batch.start;
    if (elapsed >= duration || motion.matches) {
      clearBatch();
      return;
    }

    const targets = new Map();
    const live = batch.layers.filter(layer => enabledIds.has(layer.id));
    for (const layer of live) {
      const card = cards.querySelector('[data-key="' + CSS.escape(layer.key) + '"]');
      const row = rows.querySelector('[data-lid="' + CSS.escape(layer.id) + '"]');
      if (card) targets.set(card, family(layer.key));
      if (row) targets.set(row, family(layer.key));
    }
    if (live.length) {
      // A8/A11 hide the header count in compact layouts. Use the visible panel count.
      const count = ['#activeCount', '#pcount > b', '#layersPane .lp-head em']
        .map(selector => $(selector)).find(node => node?.getClientRects().length);
      if (count) targets.set(count, family(live[0].key));
    }

    for (const [target, spark] of bursts) {
      if (spark.parentNode === target && targets.get(target) === spark.dataset.a12Family && target.getClientRects().length) continue;
      spark.remove();
      bursts.delete(target);
    }
    for (const [target, category] of targets) {
      if (bursts.has(target) || !target.getClientRects().length) continue;
      const spark = document.createElement('span');
      spark.className = 'a12-burst';
      spark.dataset.a12Family = category;
      spark.setAttribute('aria-hidden', 'true');
      spark.style.setProperty('--a12-duration', duration + 'ms');
      spark.style.animationDelay = -elapsed + 'ms';
      target.append(spark);
      bursts.set(target, spark);
    }
  }

  function queueBursts() {
    if (batch && !frame) frame = requestAnimationFrame(paintBursts);
  }

  function markTrace(node, key) {
    const category = family(key);
    if (category) node.dataset.a12Trace = category;
  }

  function markRows() {
    for (const row of rows.querySelectorAll('.lrow:not(.muted)[data-effect]')) {
      markTrace(row, row.dataset.effect);
    }
  }

  const previousMakeRow = makeRow;
  makeRow = function (key) {
    const card = previousMakeRow(key);
    if (card.classList.contains('on')) markTrace(card, key);
    return card;
  };

  const previousBuildCards = buildCards;
  buildCards = function () {
    previousBuildCards();
    queueBursts();
  };

  const previousBuildLayers = buildLayers;
  buildLayers = function () {
    previousBuildLayers();
    markRows();
    queueBursts();
  };

  const previousUpdateSkin = updateSkin;
  updateSkin = function () {
    previousUpdateSkin();
    const enabled = enabledEffects();
    const activated = enabled.filter(layer => !enabledIds.has(layer.id));
    enabledIds = new Set(enabled.map(layer => layer.id));

    if (activated.length && !motion.matches) {
      clearBatch();
      const primary = activated.find(layer => layer.id === selId) || activated.at(-1);
      const secondary = activated.findLast(layer => layer !== primary && layer.key !== primary.key)
        || activated.findLast(layer => layer !== primary);
      // One batch at a time, with up to two cards, two rows and one count.
      batch = { start: performance.now(), layers: secondary ? [primary, secondary] : [primary] };
      expiry = setTimeout(clearBatch, duration);
    }
    queueBursts();
  };

  motion.addEventListener('change', clearBatch);
  $('#mobilePanels')?.addEventListener('click', queueBursts);

  // Decorate the controls already built by earlier scripts without rebuilding them.
  for (const card of cards.querySelectorAll('.fx.on[data-key]')) {
    markTrace(card, card.dataset.key);
  }
  markRows();
}
