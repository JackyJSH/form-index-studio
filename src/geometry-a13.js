/* Frames use document axes; positive rotation is clockwise around the frame center. */
function frameAngle(owner) {
  return owner.mode === 'filter' ? 0 : (owner.rotation || 0);
}
function rotateVector(x, y, degrees) {
  const angle = degrees * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: x * c - y * s, y: x * s + y * c };
}
function rotatePoint(point, frame, degrees) {
  if (!degrees) return point;
  const x = frame.x + frame.w / 2, y = frame.y + frame.h / 2;
  const delta = rotateVector(point.x - x, point.y - y, degrees);
  return { x: x + delta.x, y: y + delta.y };
}
function frameTransform(ctx, frame, degrees) {
  if (!degrees) return;
  const x = frame.x + frame.w / 2, y = frame.y + frame.h / 2;
  ctx.translate(x, y);
  ctx.rotate(degrees * Math.PI / 180);
  ctx.translate(-x, -y);
}
function drawPlaced(ctx, item) {
  ctx.save();
  frameTransform(ctx, item, item.angle);
  ctx.drawImage(item.canvas, item.x, item.y, item.w, item.h);
  ctx.restore();
}
function placedBounds(box, angle, W, H) {
  if (!angle) return box;
  const w = box.w * W, h = box.h * H;
  const vector = rotateVector(1, 0, angle);
  const rw = (Math.abs(vector.x) * w + Math.abs(vector.y) * h) / W;
  const rh = (Math.abs(vector.y) * w + Math.abs(vector.x) * h) / H;
  return {x:box.x + (box.w-rw)/2, y:box.y + (box.h-rh)/2, w:rw, h:rh};
}
function previewSize(draft = false) {
  const {w, h} = docSize();
  let k = 1;
  if (previewQuality === 'fast') k = Math.min(1, EFFECT_REFERENCE_LONG / Math.max(w, h));
  if (previewQuality === 'auto') k = Math.min(1, Math.sqrt(4194304 / (w*h)));
  if (draft) k = Math.min(k * .5, EFFECT_REFERENCE_LONG / Math.max(w,h));
  return {W:Math.max(1, Math.round(w*k)), H:Math.max(1, Math.round(h*k))};
}
