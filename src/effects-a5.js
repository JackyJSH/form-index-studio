/* A5 additions: asciiart / ridgeline / emboss / selectivecolor / lenticular / posterize / iridescence / woodcut.
   Same rules as A4: deterministic, alpha-preserving unless a paper option is on, structural sizes are short-edge ratios. */

const a5S = (w, h) => Math.min(w, h);
const a5r = (k, lb, d, min, max, st) => ({ k, lb, d, min, max, st, t: 'range' });
const a5lum = (d, i) => (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;
function a5hsv(hh, s, v) {
  hh = ((hh % 1) + 1) % 1;
  const i = Math.floor(hh * 6), f = hh * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  const R = [v, q, p, p, t, v][i % 6], G = [t, v, v, q, p, p][i % 6], B = [p, p, q, v, v, t][i % 6];
  return [Math.round(R * 255), Math.round(G * 255), Math.round(B * 255)];
}
function a5snap(ctx, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(ctx.canvas, 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
}

/* ---- ASCII 字符画 · 词典 ascii-product-double ----
   按每格平均明度选字符，用字符密度代替影调。 */
function fxAsciiArt(ctx, w, h, p) {
  const src = a5snap(ctx, w, h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (p.back === '1') { ctx.fillStyle = p.paper; ctx.fillRect(0, 0, w, h); }
  const chars = String(p.chars || ' .:-=+*#%@');
  const cols = Math.max(4, Math.round(p.cols));
  const cw = w / cols, ch = cw / Math.max(.3, p.aspect);
  const rows = Math.ceil(h / ch);
  const fs = Math.max(2, ch * p.scale);
  ctx.font = '700 ' + fs + 'px ui-monospace,Consolas,Menlo,monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = p.ink;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = Math.floor(i * cw), x1 = Math.min(w, Math.floor((i + 1) * cw));
    const y0 = Math.floor(j * ch), y1 = Math.min(h, Math.floor((j + 1) * ch));
    if (x1 <= x0 || y1 <= y0) continue;
    const stx = Math.max(1, Math.floor((x1 - x0) / 3)), sty = Math.max(1, Math.floor((y1 - y0) / 3));
    let sum = 0, n = 0;
    for (let y = y0; y < y1; y += sty) for (let x = x0; x < x1; x += stx) { sum += a5lum(src, (y * w + x) * 4); n++; }
    const lum = n ? sum / n : .5;
    const ci = clamp(Math.round(lum * (chars.length - 1)), 0, chars.length - 1);
    const ch2 = chars[ci];
    if (ch2 === ' ') continue;
    ctx.fillText(ch2, x0 + cw / 2, y0 + ch / 2);
  }
  ctx.restore();
}

/* ---- 数据脊线 · 词典 ridgeline-data-image ----
   每层取源图不同高度的一条扫描线，明度当作起伏，叠成山脊。 */
function fxRidgeline(ctx, w, h, p) {
  const src = a5snap(ctx, w, h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (p.back === '1') { ctx.fillStyle = p.paper; ctx.fillRect(0, 0, w, h); }
  const layers = Math.max(1, Math.round(p.layers));
  const n = Math.max(8, Math.round(p.samples));
  const amp = h * p.amp, stack = p.stack;
  for (let L = layers - 1; L >= 0; L--) {
    const sy = clamp(Math.floor(((L + .5) / layers) * h), 0, h - 1);
    const base = h * (1 - ((L + 1) / (layers + 1)) * stack);
    /* 采样后先平滑：人物图的亮度是高频噪声，不平滑出来是尖刺带而不是山脊 */
    const vals = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const sx = clamp(Math.floor((i / n) * w), 0, w - 1);
      vals[i] = a5lum(src, (sy * w + sx) * 4);
    }
    for (let it = 0; it < Math.round(p.smooth || 0); it++) {
      const cp = Float32Array.from(vals);
      for (let i = 1; i < n; i++) vals[i] = (cp[i - 1] + cp[i] * 2 + cp[i + 1]) / 4;
    }
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i <= n; i++) {
      ctx.lineTo((i / n) * w, base - amp * vals[i]);
    }
    ctx.lineTo(w, h); ctx.closePath();
    ctx.fillStyle = (L % 2) ? p.inkB : p.inkA;
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = Math.max(1, a5S(w, h) * .0022);
    ctx.stroke();
  }
  ctx.restore();
}

/* ---- 压凸浮雕 · 词典 embossing ----
   沿指定方向做亮度差分，模拟斜光下的纸面隆起。 */
function fxEmboss(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const s = new Uint8ClampedArray(d);
  const a = p.angle * Math.PI / 180;
  const dx = Math.cos(a) * Math.max(1, p.radius), dy = Math.sin(a) * Math.max(1, p.radius);
  const depth = p.depth, mid = p.mid, keep = p.keep;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const x1 = clamp(Math.round(x + dx), 0, w - 1), y1 = clamp(Math.round(y + dy), 0, h - 1);
    const x2 = clamp(Math.round(x - dx), 0, w - 1), y2 = clamp(Math.round(y - dy), 0, h - 1);
    for (let c = 0; c < 3; c++) {
      const v = s[(y1 * w + x1) * 4 + c] - s[(y2 * w + x2) * 4 + c];
      const e = clamp(mid + v * depth, 0, 255);
      d[i + c] = e * (1 - keep) + s[i + c] * keep;
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 局部保色 · 词典 portrait-chromatic-interior ----
   只把符合条件的一部分留在彩色里，其余去色或转单色调。 */
function fxSelectiveColor(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const S = a5S(w, h), cx = w * p.cx, cy = h * p.cy, rad = Math.max(1, S * p.radius);
  const tr = hex2rgb(p.tintc), mono = p.mono, soft = Math.max(.001, p.soft), thr = p.thr;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    let k;
    if (p.mode === 'center') k = 1 - clamp(Math.hypot(x - cx, y - cy) / rad, 0, 1);
    else if (p.mode === 'sat') {
      const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
      k = (mx - mn) / 255;
    } else k = a5lum(d, i);
    const t = clamp((k - thr) / soft + .5, 0, 1);
    const g = a5lum(d, i);
    for (let c = 0; c < 3; c++) {
      const flat = g * 255 * (1 - mono) + (tr[c] * (g * .55 + .45)) * mono;
      d[i + c] = d[i + c] * t + flat * (1 - t);
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 柱镜光栅 · 词典 lenticular-printing ----
   把画面切成细条，奇偶条各取一个方向的偏移，形成视差错动。 */
function fxLenticular(ctx, w, h, p, fx) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const s = new Uint8ClampedArray(d), S = a5S(w, h);
  const stripe = Math.max(1, p.stripe * S * Math.max(.1,fx?.zoom||1)), shift = p.shift * S, vert = p.axis === 'v';
  const normal = rotateVector(vert ? 1 : 0, vert ? 0 : 1, fx?.angle || 0);
  const origin = (vert ? w : h) / 2 - (fx?.ox||0)*w*normal.x - (fx?.oy||0)*h*normal.y;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const projected = (x - w / 2) * normal.x + (y - h / 2) * normal.y + origin;
    const cycle = projected / (stripe*2) - (p.phase||0);
    const odd = cycle-Math.floor(cycle) >= 1-(p.duty??.5);
    const offset = odd ? shift : -shift;
    const sx = clamp(x + Math.round(offset * normal.x), 0, w - 1);
    const sy = clamp(y + Math.round(offset * normal.y), 0, h - 1);
    const j = (sy * w + sx) * 4;
    if(s[j+3]){d[i] = s[j]; d[i + 1] = s[j + 1]; d[i + 2] = s[j + 2];}
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 平涂色阶 · 词典 flat-color-photo ----
   色块均值 + 色阶量化，把照片压成有限的平涂色域。 */
function fxPosterize(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const S = a5S(w, h), blk = Math.round(p.block * S);
  if (blk >= 3) {
    for (let y0 = 0; y0 < h; y0 += blk) for (let x0 = 0; x0 < w; x0 += blk) {
      const y1 = Math.min(h, y0 + blk), x1 = Math.min(w, x0 + blk);
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      r /= n; g /= n; b /= n;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; }
    }
  }
  const steps = Math.max(2, Math.round(p.steps)), q = 255 / (steps - 1), sat = p.sat;
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
    for (let c = 0; c < 3; c++) {
      const v = l + (d[i + c] - l) * sat;
      d[i + c] = Math.round(clamp(v, 0, 255) / q) * q;
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 虹彩反射 · 词典 specular-iridescence ----
   色相沿明度或位置扫过，以乘法混合，保留原图明暗结构。 */
function fxIridescence(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const S = a5S(w, h), cx = w * p.cx, cy = h * p.cy, rad = Math.max(1, S * p.radius);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    let t;
    if (p.mode === 'lum') t = a5lum(d, i);
    else if (p.mode === 'radial') t = clamp(Math.hypot(x - cx, y - cy) / rad, 0, 1);
    else t = ((x / w) + (y / h)) * .5;
    const hue = (p.hue0 / 360) + t * p.spread;
    const rgb = a5hsv(hue, p.sat, p.val);
    for (let c = 0; c < 3; c++) {
      const mul = d[i + c] * rgb[c] / 255;
      d[i + c] = d[i + c] * (1 - p.mix) + mul * p.mix;
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 木版轮廓 · 词典 woodcut-keyline ----
   先量化成有限色阶，再在明度梯度上压一条轮廓线，像套色木版的墨线。 */
function fxWoodcut(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const steps = Math.max(2, Math.round(p.levels)), q = 255 / (steps - 1);
  const lum = new Float32Array(w * h);
  for (let i = 0, k = 0; i < d.length; i += 4, k++) {
    lum[k] = Math.round(clamp(a5lum(d, i) * 255, 0, 255) / q) * q;
  }
  const sat = p.sat, ink = hex2rgb(p.ink), thr = p.line * 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, i = k * 4;
    const xl = Math.max(0, x - 1), xr = Math.min(w - 1, x + 1);
    const yu = Math.max(0, y - 1), yd = Math.min(h - 1, y + 1);
    const gx = lum[y * w + xr] - lum[y * w + xl];
    const gy = lum[yd * w + x] - lum[yu * w + x];
    const e = Math.abs(gx) + Math.abs(gy);
    if (e > thr) { d[i] = ink[0]; d[i + 1] = ink[1]; d[i + 2] = ink[2]; continue; }
    const l = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
    for (let c = 0; c < 3; c++) {
      const v = l + (d[i + c] - l) * sat;
      d[i + c] = Math.round(clamp(v, 0, 255) / q) * q;
    }
  }
  ctx.putImageData(id, 0, 0);
}

Object.assign(EFFECTS, {
  asciiart: {
    cat: 'digit', name: 'ASCII 字符画', en: 'ASCII ART', dict: 'ascii-product-double', isNew: true,
    desc: '按方格平均明度选字符，用字符密度代替影调',
    params: [
      a5r('cols', '字符列数', 64, 8, 200, 1),
      a5r('aspect', '字符宽高比', .55, .3, .9, .01),
      a5r('scale', '字号占比', .95, .4, 1.2, .01),
      { k: 'chars', t: 'text', d: ' .:-=+*#%@', lb: '字符集' },
      { k: 'ink', t: 'color', d: '#14201c', lb: '字色' },
      { k: 'back', t: 'seg', d: '0', lb: '底色', opts: [['0', '透明'], ['1', '纸色']] },
      { k: 'paper', t: 'color', d: '#ece6d8', lb: '纸色' }],
    apply: fxAsciiArt
  },
  ridgeline: {
    cat: 'digit', name: '数据脊线', en: 'RIDGELINE', dict: 'ridgeline-data-image', isNew: true,
    desc: '每层取一条扫描线，明度当起伏，叠成山脊',
    params: [
      a5r('layers', '层数', 4, 1, 10, 1),
      a5r('samples', '横向采样', 220, 8, 500, 1),
      a5r('smooth', '脊线平滑', 3, 0, 10, 1),
      a5r('amp', '起伏幅度', .15, .02, .6, .01),
      a5r('stack', '层间堆叠', 1, .3, 1, .01),
      { k: 'inkA', t: 'color', d: '#243b39', lb: '深色层' },
      { k: 'inkB', t: 'color', d: '#8fa8a0', lb: '浅色层' },
      { k: 'line', t: 'color', d: '#ece6d8', lb: '脊线色' },
      { k: 'back', t: 'seg', d: '1', lb: '底色', opts: [['0', '透明'], ['1', '纸色']] },
      { k: 'paper', t: 'color', d: '#ece6d8', lb: '纸色' }],
    apply: fxRidgeline
  },
  emboss: {
    cat: 'print', name: '压凸浮雕', en: 'EMBOSS', dict: 'embossing', isNew: true,
    desc: '沿指定方向做亮度差分，模拟斜光下纸面的隆起',
    params: [
      a5r('angle', '光方向', 135, 0, 359, 1),
      a5r('radius', '取样半径', 1, 1, 6, 1),
      a5r('depth', '隆起强度', 1.4, .2, 4, .1),
      a5r('mid', '中灰基线', 128, 0, 255, 1),
      a5r('keep', '保留原色', 0, 0, 1, .01)],
    apply: fxEmboss
  },
  selectivecolor: {
    cat: 'color', name: '局部保色', en: 'SELECTIVE COLOR', dict: 'portrait-chromatic-interior', isNew: true,
    desc: '只把符合条件的一部分留在彩色里，其余转灰或单色调',
    params: [
      { k: 'mode', t: 'seg', d: 'sat', lb: '保留依据', opts: [['sat', '饱和度'], ['lum', '亮度'], ['center', '中心范围']] },
      a5r('thr', '阈值', .28, 0, 1, .01),
      a5r('soft', '过渡宽度', .18, .01, .8, .01),
      a5r('cx', '中心 X', .5, 0, 1, .01),
      a5r('cy', '中心 Y', .42, 0, 1, .01),
      a5r('radius', '范围半径', .34, .02, 1, .01),
      a5r('mono', '单色调程度', 0, 0, 1, .01),
      { k: 'tintc', t: 'color', d: '#b05a3c', lb: '单色调' }],
    apply: fxSelectiveColor
  },
  lenticular: {
    cat: 'print', name: '柱镜光栅', en: 'LENTICULAR', dict: 'lenticular-printing', isNew: true,
    desc: '细条奇偶各取一个方向的偏移，形成视差错动',
    params: [
      a5r('stripe', '条宽（短边比）', .004, .001, .03, .0005),
      a5r('shift', '视差（短边比）', .012, 0, .08, .001),
      { k: 'axis', t: 'seg', d: 'v', lb: '条带方向', opts: [['v', '竖条'], ['h', '横条']] }],
    apply: fxLenticular
  },
  posterize: {
    cat: 'color', name: '平涂色阶', en: 'POSTERIZE', dict: 'flat-color-photo', isNew: true,
    desc: '色块均值加色阶量化，把照片压成有限平涂色域',
    params: [
      a5r('steps', '色阶数', 5, 2, 12, 1),
      a5r('block', '色块大小（短边比）', .012, 0, .12, .001),
      a5r('sat', '饱和度', 1.1, 0, 2, .02)],
    apply: fxPosterize
  },
  iridescence: {
    cat: 'color', name: '虹彩反射', en: 'IRIDESCENCE', dict: 'specular-iridescence', isNew: true,
    desc: '色相沿明度或位置扫过，乘法混合保住明暗结构',
    params: [
      { k: 'mode', t: 'seg', d: 'lum', lb: '色相依据', opts: [['lum', '明度'], ['linear', '位置'], ['radial', '径向']] },
      a5r('hue0', '起始色相', 190, 0, 359, 1),
      a5r('spread', '色相跨度', 1.4, .1, 4, .05),
      a5r('sat', '饱和', .6, 0, 1, .01),
      a5r('val', '明度增益', 1, .3, 1.6, .01),
      a5r('mix', '混合量', .55, 0, 1, .01),
      a5r('cx', '中心 X', .5, 0, 1, .01),
      a5r('cy', '中心 Y', .5, 0, 1, .01),
      a5r('radius', '半径', .7, .05, 1.5, .01)],
    apply: fxIridescence
  },
  woodcut: {
    cat: 'print', name: '木版轮廓', en: 'WOODCUT KEYLINE', dict: 'woodcut-keyline', isNew: true,
    desc: '量化成有限色阶，再在明度梯度上压一条墨线',
    params: [
      a5r('levels', '色阶数', 4, 2, 8, 1),
      a5r('line', '墨线阈值', .16, .02, .6, .01),
      a5r('sat', '色彩强度', .9, 0, 2, .02),
      { k: 'ink', t: 'color', d: '#191d1b', lb: '墨线色' }],
    apply: fxWoodcut
  }
});

Object.assign(THUMBS, {
  asciiart: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><text x="6" y="14" font-family="monospace" font-size="9" font-weight="700" fill="#14201c">@#*+=</text><text x="6" y="24" font-family="monospace" font-size="9" font-weight="700" fill="#14201c">:-. @#</text><text x="6" y="34" font-family="monospace" font-size="9" font-weight="700" fill="#14201c">*+=-.</text></svg>',
  ridgeline: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><path d="M0 26l8-10 7 5 8-9 9 7 8-6 12 8v17H0z" fill="#8fa8a0"/><path d="M0 31l9-7 7 4 8-6 9 5 8-4 11 6v9H0z" fill="#243b39"/></svg>',
  emboss: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#808080"/><path d="M14 26L26 10l12 16z" fill="#c8c8c8"/><path d="M26 10l12 16H26z" fill="#5a5a5a"/></svg>',
  selectivecolor: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#8d8d8d"/><circle cx="26" cy="19" r="9" fill="#c8452f"/><circle cx="26" cy="19" r="13" fill="none" stroke="#3a3a3a" stroke-dasharray="2 2"/></svg>',
  lenticular: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#17232a"/><g fill="#e8b04b"><rect x="3" y="4" width="3" height="30"/><rect x="9" y="4" width="3" height="30"/><rect x="15" y="4" width="3" height="30"/><rect x="21" y="4" width="3" height="30"/><rect x="27" y="4" width="3" height="30"/><rect x="33" y="4" width="3" height="30"/><rect x="39" y="4" width="3" height="30"/><rect x="45" y="4" width="3" height="30"/></g><g fill="#62d8de" opacity=".55"><rect x="6" y="4" width="3" height="30"/><rect x="12" y="4" width="3" height="30"/><rect x="18" y="4" width="3" height="30"/><rect x="24" y="4" width="3" height="30"/><rect x="30" y="4" width="3" height="30"/><rect x="36" y="4" width="3" height="30"/><rect x="42" y="4" width="3" height="30"/></g></svg>',
  posterize: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><rect x="3" y="3" width="22" height="14" fill="#2a4a44"/><rect x="25" y="3" width="24" height="14" fill="#6d8a7d"/><rect x="3" y="17" width="22" height="18" fill="#c0714a"/><rect x="25" y="17" width="24" height="18" fill="#e0b48a"/></svg>',
  iridescence: '<svg viewBox="0 0 52 38"><defs><linearGradient id="ir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#39c6d6"/><stop offset=".4" stop-color="#8a6cf0"/><stop offset=".7" stop-color="#e4559a"/><stop offset="1" stop-color="#e8b04b"/></linearGradient></defs><rect width="52" height="38" fill="#1a1f1e"/><circle cx="26" cy="19" r="12" fill="url(#ir)"/></svg>',
  woodcut: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><path d="M10 30l8-14 6 8 5-11 9 17z" fill="#3d5b52" stroke="#191d1b" stroke-width="1.6"/><circle cx="34" cy="12" r="4" fill="#e0b48a" stroke="#191d1b" stroke-width="1.6"/></svg>'
});
