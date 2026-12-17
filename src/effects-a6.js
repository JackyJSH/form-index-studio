/* A6 additions: comicdot / photomontage / pixelcollage / vibrating / prussian / glow / serial / orthogonal.
   Pure canvas, no model, no external assets. Deterministic. Structural sizes are short-edge ratios. */

const a6S = (w, h) => Math.min(w, h);
const a6r = (k, lb, d, min, max, st) => ({ k, lb, d, min, max, st, t: 'range' });
const a6lum = (d, i) => (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;
const a6hash = (n, seed) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123; return s - Math.floor(s); };
function a6snap(ctx, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(ctx.canvas, 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
}
function a6rgb(d, i) { return [d[i], d[i + 1], d[i + 2]]; }

/* ---- 漫画网点 · 词典 comic-dot ----
   三块色版各自以不同角度加网，用点径表达该通道浓度。 */
function fxComicDot(ctx, w, h, p) {
  const src = a6snap(ctx, w, h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = p.paper; ctx.fillRect(0, 0, w, h);
  const S = a6S(w, h), cell = Math.max(2, p.cell * S);
  const inks = [hex2rgb(p.inkC), hex2rgb(p.inkM), hex2rgb(p.inkY)];
  const cols = Math.ceil(w / cell) + 2, rows = Math.ceil(h / cell) + 2;
  const gamma = Math.max(.2, p.gamma), maxR = cell * .72;
  for (let v = 0; v < 3; v++) {
    const ang = (p.angle + v * p.sep) * Math.PI / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ctx.fillStyle = 'rgb(' + inks[v].join(',') + ')';
    const corners=[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>[w/2+(x-w/2)*ca+(y-h/2)*sa,h/2-(x-w/2)*sa+(y-h/2)*ca]);
    const xmin=Math.floor((Math.min(...corners.map(p=>p[0]))-maxR)/cell),xmax=Math.ceil((Math.max(...corners.map(p=>p[0]))+maxR)/cell);
    const ymin=Math.floor((Math.min(...corners.map(p=>p[1]))-maxR)/cell),ymax=Math.ceil((Math.max(...corners.map(p=>p[1]))+maxR)/cell);
    for (let j = ymin; j <= ymax; j++) for (let i = xmin; i <= xmax; i++) {
      const gx = i * cell, gy = j * cell;
      const cx = w / 2 + (gx - w / 2) * ca - (gy - h / 2) * sa;
      const cy = h / 2 + (gx - w / 2) * sa + (gy - h / 2) * ca;
      if (cx < -cell || cx > w + cell || cy < -cell || cy > h + cell) continue;
      const k = (clamp(Math.round(cy), 0, h - 1) * w + clamp(Math.round(cx), 0, w - 1)) * 4;
      const dens = 1 - src[k + v] / 255;
      const r = maxR * Math.pow(dens, gamma);
      if (r < .4) continue;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/* ---- 报刊蒙太奇 · 词典 press-photomontage ----
   切成网格块，每块独立位移/反相/去色，像剪贴重组。 */
function fxPhotomontage(ctx, w, h, p) {
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
  tmp.getContext('2d').drawImage(ctx.canvas, 0, 0, w, h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = p.paper; ctx.fillRect(0, 0, w, h);
  const cols = Math.max(1, Math.round(p.cols)), rows = Math.max(1, Math.round(p.rows));
  const gap = Math.max(0, p.gap) * a6S(w, h);
  const gw = (w - gap * (cols - 1)) / cols, gh = (h - gap * (rows - 1)) / rows;
  if (gw < 4 || gh < 4) { ctx.restore(); return; }
  const seed = Math.round(p.seed) || 1, chaos = p.chaos, mix = p.mix;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const dx = i * (gw + gap), dy = j * (gh + gap);
    const n = j * cols + i;
    const ox = (a6hash(n, seed) - .5) * gw * chaos;
    const oy = (a6hash(n + 77, seed) - .5) * gh * chaos;
    const inv = a6hash(n + 13, seed) < p.invert;
    const gry = a6hash(n + 29, seed) < p.gray;
    ctx.save();
    ctx.beginPath(); ctx.rect(dx, dy, gw, gh); ctx.clip();
    ctx.drawImage(tmp, dx + ox, dy + oy, gw, gh, dx, dy, gw, gh);
    if (inv || gry) {
      const ww = Math.max(1, Math.round(gw)), hh = Math.max(1, Math.round(gh));
      const X = Math.round(dx), Y = Math.round(dy);
      const id = ctx.getImageData(X, Y, ww, hh);
      const dd = id.data;
      for (let k = 0; k < dd.length; k += 4) {
        const r0 = dd[k], g0 = dd[k + 1], b0 = dd[k + 2];
        const l = r0 * .299 + g0 * .587 + b0 * .114;
        let nr, ng, nb;
        if (gry && !inv) { nr = ng = nb = l; }
        else if (inv && !gry) { nr = 255 - r0; ng = 255 - g0; nb = 255 - b0; }
        else { nr = ng = nb = 255 - l; }
        dd[k] = r0 * (1 - mix) + nr * mix;
        dd[k + 1] = g0 * (1 - mix) + ng * mix;
        dd[k + 2] = b0 * (1 - mix) + nb * mix;
      }
      ctx.putImageData(id, X, Y);
    }
    ctx.restore();
  }
  ctx.restore();
}

/* ---- 像素混合拼贴 · 词典 hybrid-pixel-collage ----
   一块区域像素化、一块保留细节，两种质感并置。 */
function fxPixelCollage(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const S = a6S(w, h), blk = Math.max(2, Math.round(p.block * S));
  const mode = p.mode, thr = p.thr, mix = p.mix;
  for (let y0 = 0; y0 < h; y0 += blk) for (let x0 = 0; x0 < w; x0 += blk) {
    const x1 = Math.min(w, x0 + blk), y1 = Math.min(h, y0 + blk);
    let r = 0, g = 0, b = 0, n = 0, l = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; l += a6lum(d, i); n++;
    }
    r /= n; g /= n; b /= n; l /= n;
    let on;
    const cx = (x0 + x1) / 2 / w, cy = (y0 + y1) / 2 / h;
    if (mode === 'bright') on = l > thr;
    else if (mode === 'dark') on = l < thr;
    else if (mode === 'diag') on = (cx + cy) / 2 > thr;
    else on = (a6hash(x0 * 7 + y0 * 13, Math.round(p.seed) || 1)) > thr;
    if (!on) continue;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4;
      d[i] = d[i] * (1 - mix) + r * mix; d[i + 1] = d[i + 1] * (1 - mix) + g * mix; d[i + 2] = d[i + 2] * (1 - mix) + b * mix;
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 邻接振动色 · 词典 vibrating-colors ----
   把色阶压到很少的档位并提饱和，相邻高纯色交界会跳动。 */
function fxVibrating(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const steps = Math.max(2, Math.round(p.levels)), q = 255 / (steps - 1);
  const sat = p.sat, lift = p.lift;
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
    for (let c = 0; c < 3; c++) {
      let v = l + (d[i + c] - l) * sat;
      v = Math.round(clamp(v, 0, 255) / q) * q;
      d[i + c] = clamp(v + (l - 128) * -lift, 0, 255);
    }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 蓝色限量 · 词典 prussian-blue-limited-palette ----
   按明度分段映射到深蓝、中蓝、暖纸白三档。 */
function fxPrussian(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const [c1r, c1g, c1b] = hex2rgb(p.deep), [c2r, c2g, c2b] = hex2rgb(p.mid), [c3r, c3g, c3b] = hex2rgb(p.paper);
  const lo = p.lo, hi = p.hi, con = p.contrast;
  for (let i = 0; i < d.length; i += 4) {
    const l = clamp((a6lum(d, i) - .5) * con + .5, 0, 1);
    if (l < lo) { d[i] = c1r; d[i + 1] = c1g; d[i + 2] = c1b; }
    else if (l < hi) { d[i] = c2r; d[i + 1] = c2g; d[i + 2] = c2b; }
    else { d[i] = c3r; d[i + 1] = c3g; d[i + 2] = c3b; }
  }
  ctx.putImageData(id, 0, 0);
}

/* ---- 霓虹辉光 · 词典 digital-2814-night-city ----
   压暗暗部、提亮高光并染色，再把高光模糊叠加成辉光。 */
function fxGlow(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const hue = (p.hue / 360), tint = hex2rgb(p.tint), thr = p.thr, dark = p.dark, mix = p.mix;
  const hi = document.createElement('canvas'); hi.width = w; hi.height = h;
  const hc = hi.getContext('2d', { willReadFrequently: true });
  const hid = hc.createImageData(w, h), hd = hid.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = a6lum(d, i);
    let v = l;
    if (l < thr) v = l * dark; else v = Math.min(1, l + (l - thr) * p.boost);
    for (let c = 0; c < 3; c++) {
      /* 线性衰减会让中间调也大面积染色（整张变粉），用幂曲线把发光压回真正的高光 */
      const t = Math.pow(clamp((l - thr) / Math.max(.001, 1 - thr), 0, 1), Math.max(.5, p.curve));
      const base = clamp(d[i + c] * v / Math.max(.001, l), 0, 255);
      const tinted = clamp(tint[c] * v, 0, 255);
      d[i + c] = clamp(base * (1 - t * mix) + tinted * (t * mix), 0, 255);
      hd[i + c] = tint[c] * t;
      hd[i + 3] = t > 0 ? 255 * t : 0;
    }
  }
  ctx.putImageData(id, 0, 0);
  hc.putImageData(hid, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp(p.glow, 0, 1);
  ctx.filter = 'blur(' + Math.max(1, p.radius * a6S(w, h)) + 'px)';
  ctx.drawImage(hi, 0, 0);
  ctx.restore();
}

/* ---- 重复变色肖像 · 词典 serial-color-portraits ----
   整幅重复平铺，每一份色相偏移一位，形成连续变奏。 */
function fxSerial(ctx, w, h, p) {
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
  const tc = tmp.getContext('2d', { willReadFrequently: true });
  tc.drawImage(ctx.canvas, 0, 0, w, h);
  const base = tc.getImageData(0, 0, w, h).data;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = p.paper; ctx.fillRect(0, 0, w, h);
  const cols = Math.max(1, Math.round(p.cols)), rows = Math.max(1, Math.round(p.rows));
  const gap = Math.max(0, p.gap) * a6S(w, h);
  const gw = (w - gap * (cols - 1)) / cols, gh = (h - gap * (rows - 1)) / rows;
  if (gw < 4 || gh < 4) { ctx.restore(); return; }
  const n = cols * rows, hueStep = p.hueStep;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const dx = i * (gw + gap), dy = j * (gh + gap);
    const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(gw)); c.height = Math.max(2, Math.round(gh));
    const cc = c.getContext('2d', { willReadFrequently: true });
    const cid = cc.createImageData(c.width, c.height), cd = cid.data;
    const sw = w / c.width, sh = h / c.height, shift = ((j * cols + i) / Math.max(1, n - 1)) * hueStep;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const si = ((Math.min(h - 1, Math.floor(y * sh))) * w + Math.min(w - 1, Math.floor(x * sw))) * 4;
      const di = (y * c.width + x) * 4;
      const rgb = a6rotate(base[si], base[si + 1], base[si + 2], shift * 360);
      cd[di] = rgb[0]; cd[di + 1] = rgb[1]; cd[di + 2] = rgb[2]; cd[di + 3] = base[si + 3];
    }
    cc.putImageData(cid, 0, 0);
    ctx.drawImage(c, dx, dy, gw, gh);
  }
  ctx.restore();
}
function a6rotate(r, g, b, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const m = [
    .213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928,
    .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283,
    .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
  return [clamp(r * m[0] + g * m[1] + b * m[2], 0, 255), clamp(r * m[3] + g * m[4] + b * m[5], 0, 255), clamp(r * m[6] + g * m[7] + b * m[8], 0, 255)];
}

/* ---- 正交分割 · 词典 orthogonal-division ----
   横竖线把画面切成分块，相邻块交替调色，露出结构。 */
function fxOrthogonal(ctx, w, h, p) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data;
  const cols = Math.max(1, Math.round(p.cols)), rows = Math.max(1, Math.round(p.rows));
  const cw = w / cols, ch = h / rows;
  const tint = p.tint, alt = p.alt, line = p.line * a6S(w, h), ink = hex2rgb(p.ink);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const ci = Math.min(cols - 1, Math.floor(x / cw)), cj = Math.min(rows - 1, Math.floor(y / ch));
    if ((ci + cj) % 2 === 1) {
      const l = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
      const rgb = a6rotate(d[i], d[i + 1], d[i + 2], tint * 360);
      for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - alt) + rgb[c] * alt;
    }
    if (line > 0) {
      const lx = x - ci * cw, ly = y - cj * ch;
      if (lx < line || ly < line || lx > cw - line || ly > ch - line) {
        for (let c = 0; c < 3; c++) d[i + c] = ink[c];
      }
    }
  }
  ctx.putImageData(id, 0, 0);
}

Object.assign(EFFECTS, {
  comicdot: {
    cat: 'print', name: '漫画网点', en: 'COMIC DOT', dict: 'comic-dot', isNew: true,
    desc: '三块色版各自加网，用点径表达每个通道的浓度',
    params: [
      a6r('cell', '点距（短边比）', .011, .003, .05, .0005),
      a6r('angle', '主网角', 15, 0, 90, 1),
      a6r('sep', '色版夹角', 30, 0, 45, 1),
      a6r('gamma', '点径曲线', 1, .3, 2.5, .05),
      { k: 'inkC', t: 'color', d: '#1aa6c8', lb: '青版' },
      { k: 'inkM', t: 'color', d: '#d8346e', lb: '品红版' },
      { k: 'inkY', t: 'color', d: '#efc23a', lb: '黄版' },
      { k: 'paper', t: 'color', d: '#f2ecdd', lb: '纸色' }],
    apply: fxComicDot
  },
  photomontage: {
    cat: 'print', name: '报刊蒙太奇', en: 'PHOTOMONTAGE', dict: 'press-photomontage', isNew: true,
    desc: '切成网格块，每块独立位移、反相或去色，像剪贴重组',
    params: [
      a6r('cols', '列数', 4, 1, 10, 1), a6r('rows', '行数', 5, 1, 10, 1),
      a6r('gap', '块间距（短边比）', .004, 0, .04, .001),
      a6r('chaos', '位移幅度', .45, 0, 1, .01),
      a6r('invert', '反相块占比', .4, 0, 1, .01),
      a6r('gray', '去色块占比', .35, 0, 1, .01),
      a6r('mix', '处理强度', .9, 0, 1, .01),
      a6r('seed', '随机种子', 5, 1, 99, 1),
      { k: 'paper', t: 'color', d: '#ece6d8', lb: '纸色' }],
    apply: fxPhotomontage
  },
  pixelcollage: {
    cat: 'digit', name: '像素混合拼贴', en: 'PIXEL COLLAGE', dict: 'hybrid-pixel-collage', isNew: true,
    desc: '一块区域像素化、一块保留细节，两种质感并置',
    params: [
      a6r('block', '像素块（短边比）', .018, .002, .1, .001),
      { k: 'mode', t: 'seg', d: 'diag', lb: '像素化区域', opts: [['diag', '对角'], ['bright', '亮部'], ['dark', '暗部'], ['noise', '随机']] },
      a6r('thr', '分界阈值', .5, 0, 1, .01),
      a6r('mix', '像素化强度', 1, 0, 1, .01),
      a6r('seed', '随机种子', 3, 1, 99, 1)],
    apply: fxPixelCollage
  },
  vibrating: {
    cat: 'color', name: '邻接振动色', en: 'VIBRATING COLORS', dict: 'vibrating-colors', isNew: true,
    desc: '色阶压到很少档位并提饱和，相邻高纯色交界会跳动',
    params: [
      a6r('levels', '色阶数', 4, 2, 10, 1),
      a6r('sat', '饱和度', 1.9, 1, 3, .05),
      a6r('lift', '明度分离', .25, 0, 1, .01)],
    apply: fxVibrating
  },
  prussian: {
    cat: 'color', name: '蓝色限量', en: 'PRUSSIAN BLUE', dict: 'prussian-blue-limited-palette', isNew: true,
    desc: '按明度分段映射到深蓝、中蓝与暖纸白三档',
    params: [
      { k: 'deep', t: 'color', d: '#0f2a44', lb: '深蓝' },
      { k: 'mid', t: 'color', d: '#4a7fa8', lb: '中蓝' },
      { k: 'paper', t: 'color', d: '#efe6d2', lb: '暖白' },
      a6r('lo', '深蓝分界', .42, 0, 1, .01),
      a6r('hi', '中蓝分界', .68, 0, 1, .01),
      a6r('contrast', '反差', 1.2, .4, 2.5, .05)],
    apply: fxPrussian
  },
  glow: {
    cat: 'color', name: '霓虹辉光', en: 'NEON GLOW', dict: 'digital-2814-night-city', isNew: true,
    desc: '压暗暗部、提亮高光并染色，再叠一层模糊辉光',
    params: [
      a6r('thr', '高光阈值', .72, .3, .95, .01),
      a6r('boost', '高光提亮', 1.4, 0, 3, .05),
      a6r('dark', '暗部压缩', .55, .1, 1, .01),
      a6r('glow', '辉光强度', .35, 0, 1, .01),
      a6r('radius', '辉光半径（短边比）', .008, .001, .05, .0005),
      a6r('mix', '着色比例', .5, 0, 1, .01),
      a6r('curve', '高光收束', 3, .5, 6, .1),
      a6r('hue', '色相', 320, 0, 359, 1),
      { k: 'tint', t: 'color', d: '#ff4fa3', lb: '染色' }],
    apply: fxGlow
  },
  serial: {
    cat: 'color', name: '重复变色', en: 'SERIAL VARIANTS', dict: 'serial-color-portraits', isNew: true,
    desc: '整幅重复平铺，每一份色相偏移一位，形成连续变奏',
    params: [
      a6r('cols', '列数', 3, 1, 8, 1), a6r('rows', '行数', 3, 1, 8, 1),
      a6r('gap', '间距（短边比）', .006, 0, .05, .001),
      a6r('hueStep', '色相总偏移（圈）', 1, -.5, 2, .02),
      { k: 'paper', t: 'color', d: '#ece6d8', lb: '纸色' }],
    apply: fxSerial
  },
  orthogonal: {
    cat: 'layout', name: '正交分割', en: 'ORTHOGONAL DIVISION', dict: 'orthogonal-division', isNew: true,
    desc: '横竖线切成分块，相邻块交替调色并压线',
    params: [
      a6r('cols', '列数', 3, 1, 10, 1), a6r('rows', '行数', 3, 1, 10, 1),
      a6r('tint', '交替色相偏移（圈）', .12, -.5, .5, .01),
      a6r('alt', '交替强度', .5, 0, 1, .01),
      a6r('line', '分界线宽（短边比）', .002, 0, .02, .0005),
      { k: 'ink', t: 'color', d: '#1d2724', lb: '线色' }],
    apply: fxOrthogonal
  }
});

Object.assign(THUMBS, {
  comicdot: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#f2ecdd"/><g fill="#1aa6c8"><circle cx="8" cy="8" r="3.4"/><circle cx="20" cy="12" r="2.4"/><circle cx="33" cy="8" r="3"/><circle cx="45" cy="13" r="2"/></g><g fill="#d8346e"><circle cx="13" cy="22" r="3"/><circle cx="27" cy="26" r="3.6"/><circle cx="41" cy="22" r="2.6"/></g><g fill="#efc23a"><circle cx="7" cy="32" r="2.2"/><circle cx="22" cy="34" r="2.6"/><circle cx="38" cy="33" r="3.2"/></g></svg>',
  photomontage: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><rect x="3" y="3" width="20" height="13" fill="#2f4a44"/><rect x="26" y="3" width="23" height="13" fill="#c9a84a"/><rect x="3" y="19" width="20" height="16" fill="#b6563a"/><rect x="26" y="19" width="23" height="16" fill="#5a6f8a"/><path d="M26 3h2v32h-2zM3 17h46v2H3z" fill="#ece6d8"/></svg>',
  pixelcollage: '<svg viewBox="0 0 52 38"><defs><linearGradient id="pc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f4a44"/><stop offset="1" stop-color="#e8b04b"/></linearGradient></defs><rect width="52" height="38" fill="url(#pc)"/><g fill="#2f4a44"><rect x="26" y="0" width="6" height="6"/><rect x="32" y="0" width="6" height="6"/><rect x="38" y="0" width="6" height="6"/><rect x="26" y="6" width="6" height="6"/><rect x="38" y="6" width="6" height="6"/><rect x="32" y="12" width="6" height="6"/><rect x="44" y="12" width="6" height="6"/><rect x="26" y="18" width="6" height="6"/><rect x="38" y="18" width="6" height="6"/><rect x="32" y="24" width="6" height="6"/><rect x="44" y="24" width="6" height="6"/><rect x="26" y="30" width="6" height="6"/><rect x="38" y="30" width="6" height="6"/></g></svg>',
  vibrating: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ff2d55"/><rect x="0" y="0" width="26" height="19" fill="#00c2a8"/><rect x="26" y="19" width="26" height="19" fill="#ffd400"/><rect x="26" y="0" width="26" height="19" fill="#0047ff"/><rect x="0" y="19" width="26" height="19" fill="#ff7a00"/></svg>',
  prussian: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#efe6d2"/><path d="M0 30l12-8 8 5 10-9 9 6 13-8v22H0z" fill="#4a7fa8"/><path d="M0 34l12-6 8 4 10-7 9 5 13-6v14H0z" fill="#0f2a44"/></svg>',
  glow: '<svg viewBox="0 0 52 38"><defs><radialGradient id="gl"><stop offset="0" stop-color="#ff8ec4"/><stop offset="1" stop-color="#1a1024"/></radialGradient></defs><rect width="52" height="38" fill="url(#gl)"/><g fill="none" stroke="#ff4fa3" stroke-width="1.2" opacity=".8"><circle cx="26" cy="19" r="6"/><circle cx="26" cy="19" r="9"/><circle cx="26" cy="19" r="13"/></g></svg>',
  serial: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#ece6d8"/><g><rect x="3" y="3" width="14" height="14" fill="#c0452f"/><rect x="19" y="3" width="14" height="14" fill="#e0a33a"/><rect x="35" y="3" width="14" height="14" fill="#4a8c6a"/><rect x="3" y="19" width="14" height="14" fill="#3a6ea8"/><rect x="19" y="19" width="14" height="14" fill="#8a5aa8"/><rect x="35" y="19" width="14" height="14" fill="#c0452f"/></g></svg>',
  orthogonal: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#2f4a44"/><g fill="#4a7f74"><rect x="2" y="2" width="15" height="10"/><rect x="33" y="2" width="15" height="10"/><rect x="2" y="26" width="15" height="10"/><rect x="33" y="26" width="15" height="10"/></g><g stroke="#1d2724" stroke-width="1.6"><path d="M18.5 2v34M33 2v34M2 13.5h48M2 25h48"/></g></svg>'
});
