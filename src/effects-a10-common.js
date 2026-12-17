/* A10 shared registration and Canvas helpers. All dimensions are document-relative. */
const a10Catalog = [];
const a10Color = (k, lb, d) => ({ k, lb, d, t: 'color' });
const a10Text = (k, lb, d) => ({ k, lb, d, t: 'text' });
const a10Select = (k, lb, d, opts) => ({ k, lb, d, opts, t: 'seg' });
const a10Short = (w, h) => Math.min(w, h);
const a10Cell = (w, h, count) => Math.max(a10Short(w,h)/count, Math.max(w,h)/240, 1);
const a10Angle = degrees => degrees * Math.PI / 180;
function a10Effect(key, cat, name, en, dict, desc, params, apply, thumb, options = {}) {
  EFFECTS[key] = { cat, name, en, dict, desc, params, apply, isNew: true, ...options };
  THUMBS[key] = '<svg viewBox="0 0 52 38" aria-hidden="true"><rect width="52" height="38" fill="#e8e4d9"/>' + thumb + '</svg>';
  a10Catalog.push({ key, dict });
}
function a10Copy(ctx, w, h) {
  const source = makeSurface(w, h);
  source.getContext('2d').drawImage(ctx.canvas, 0, 0, w, h);
  return source;
}
function a10Seed(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function a10Path(ctx, points, close = false) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
}
function a10Rgba(color, alpha) {
  return 'rgba(' + [...hex2rgb(color), alpha].join(',') + ')';
}
CATS.push({ id: 'ornament', cn: '程序纹样', en: 'PATTERN' }, { id: 'typefx', cn: '字形效果', en: 'TYPE' });
