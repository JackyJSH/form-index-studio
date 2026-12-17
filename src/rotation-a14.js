/* Rotation for the three independent parts of a layer. */
function defaultLayerMode(key) {
  const effect = EFFECTS[key];
  return effect.noSrc || effect.layerOnly || key === 'image' ? 'layer' : 'filter';
}

function normalizeRotation(angle) {
  const wrapped = ((angle % 360) + 540) % 360 - 180;
  return wrapped === -180 ? 180 : Math.round(wrapped * 1000) / 1000;
}

function rotateMaterial(owner, angle) {
  const { w, h } = docSize();
  const before = rangeFrame(owner, w, h);
  owner.rotation = angle;
  const after = rangeFrame(owner, w, h);
  if (owner.range) owner.range = mapRange(owner.range, before, after);
  if (typeof FI !== "undefined") FI.remapRangeDraft?.(owner, before, after);
}

function rotateSelection(range, frame, angle) {
  const parts=a26Parts(range),nodes=parts.flatMap(part=>part.nodes);
  const turn = normalizeRotation(angle - (range.rotation || 0));
  if (!nodes.length || !turn) return;
  // The centroid stays fixed as the contour turns, even for an asymmetric path.
  const pivot = nodes.reduce((p, n) => ({ x: p.x + n.x, y: p.y + n.y }), { x: 0, y: 0 });
  pivot.x /= nodes.length;
  pivot.y /= nodes.length;
  for(const part of parts)part.nodes=part.nodes.map(n => {
    const p = rotateVector((n.x - pivot.x) * frame.w, (n.y - pivot.y) * frame.h, turn);
    const h = rotateVector((n.hx || 0) * frame.w, (n.hy || 0) * frame.h, turn);
    return { x: pivot.x + p.x / frame.w, y: pivot.y + p.y / frame.h, hx: h.x / frame.w, hy: h.y / frame.h };
  });
  range.rotation = angle;
}

const nativeEffectRotation = new Set(['linegraph', 'lenticular', 'scanlines', 'halftone', 'moire']);

function applyOrientedEffect(layer, ctx, w, h, scale, below) {
  const effect = EFFECTS[layer.key];
  const angle = layer.fxRotation || 0;
  const fx = { zoom: layer.fxZoom, ox: layer.fxX, oy: layer.fxY, angle };
  // These patterns rotate their own coordinates without resampling the whole frame.
  const stamps=layer.key==='elpoint'&&layer.p.mode==='3';
  if (!angle || stamps || effect.nativeRotation || nativeEffectRotation.has(layer.key)) {
    effect.apply(ctx, w, h, scaledParams(layer, scale), fx, below);
    return;
  }

  // Give effects a rotated working coordinate system and composite back into the original frame.
  const axis = rotateVector(1, 0, angle);
  const boxW = Math.ceil(Math.abs(axis.x) * w + Math.abs(axis.y) * h - 1e-8);
  const boxH = Math.ceil(Math.abs(axis.y) * w + Math.abs(axis.x) * h - 1e-8);
  const ratio = Math.min(1, 12000 / boxW, 12000 / boxH, Math.sqrt(32e6 / (boxW * boxH)));
  const W = Math.max(1, Math.floor(boxW * ratio));
  const H = Math.max(1, Math.floor(boxH * ratio));
  const surface = makeSurface(W, H);
  const work = surface.getContext('2d', { willReadFrequently: true });
  work.save();
  work.translate(W / 2, H / 2);
  work.scale(ratio, ratio);
  work.rotate(-angle * Math.PI / 180);
  work.drawImage(ctx.canvas, -w / 2, -h / 2);
  work.restore();
  effect.apply(work, W, H, scaledParams(layer, scale * ratio), fx, below);
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(angle * Math.PI / 180);
  ctx.scale(1 / ratio, 1 / ratio);
  ctx.drawImage(surface, -W / 2, -H / 2);
  ctx.restore();
}
