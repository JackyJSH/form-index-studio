/* A35: Curated high-leverage primitives & tactile/optical effects (palettebar, papergrain, lensblur, meshgrad). */
{
  const fx = a10Effect;
  const color = a10Color;
  const text = a10Text;
  const select = a10Select;
  const range = (k, lb, d, min, max, st, u) => (u ? { k, lb, d, min, max, st, u, t: 'range' } : { k, lb, d, min, max, st, t: 'range' });
  const a35PaletteCache = new WeakMap();

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        default: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return [h * 360, s, l];
  }

  function rgbToHex(r, g, b) {
    const h = n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
    return '#' + h(r) + h(g) + h(b);
  }

  function parseManualColors(raw) {
    const tokens = String(raw || '').split(/[|,;\s]+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    for (const tok of tokens) {
      const m6 = /^#?([a-f\d]{6})$/i.exec(tok);
      if (m6) { out.push('#' + m6[1].toUpperCase()); continue; }
      const m3 = /^#?([a-f\d]{3})$/i.exec(tok);
      if (m3) {
        const [a, b, c] = m3[1].toUpperCase().split('');
        out.push('#' + a + a + b + b + c + c);
      }
    }
    return out.length ? out : ['#184694', '#5BA8E8', '#252B36', '#C6D4E8'];
  }

  function extractSourcePalette(src, count) {
    if (!src) return ['#184694', '#5BA8E8', '#252B36', '#C6D4E8'].slice(0, count);
    let cached = a35PaletteCache.get(src);
    if (!cached) {
      const sw = src.naturalWidth || src.width || 1;
      const sh = src.naturalHeight || src.height || 1;
      const gw = Math.min(160, Math.max(16, sw));
      const gh = Math.min(160, Math.max(16, sh));
      const cv = makeSurface(gw, gh);
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.imageSmoothingEnabled = false;
      cx.drawImage(src, 0, 0, gw, gh);
      const data = cx.getImageData(0, 0, gw, gh).data;
      cv.width = cv.height = 0;

      const cornerBg = typeof a35SampleBorderBg === 'function' ? a35SampleBorderBg(data, gw, gh) : [255, 255, 255];
      const cornerIsFlat = (() => {
        let hits = 0, total = 0;
        for (let x = 0; x < gw; x += 2) {
          for (const y of [0, gh - 1]) {
            const p = (y * gw + x) * 4;
            if (data[p + 3] < 128) continue;
            total++;
            if (Math.hypot(data[p] - cornerBg[0], data[p + 1] - cornerBg[1], data[p + 2] - cornerBg[2]) < 20) hits++;
          }
        }
        return total > 0 && (hits / total) >= 0.45;
      })();

      // 18 hue x 2 sat bins + 4 neutral/structural bins = 40 bins
      const bins = Array.from({ length: 40 }, () => ({ n: 0, r: 0, g: 0, b: 0, sSum: 0, lSum: 0 }));
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // Skip pure/near white and pure/near black dead zones
        if (r > 241 && g > 241 && b > 241) continue;
        if (r < 17 && g < 17 && b < 17) continue;
        if (cornerIsFlat && Math.hypot(r - cornerBg[0], g - cornerBg[1], b - cornerBg[2]) < 22) continue;

        const [hue, sat, lum] = rgbToHsl(r, g, b);
        if (lum > 0.92 && sat < 0.22) continue;
        if (lum < 0.065) continue;

        let binIdx;
        if (sat < 0.14) {
          binIdx = 36 + Math.min(3, Math.floor(lum * 4));
        } else {
          const hBin = Math.floor(hue / 20) % 18;
          const sTier = sat >= 0.42 ? 1 : 0;
          binIdx = hBin * 2 + sTier;
        }
        const bin = bins[binIdx];
        bin.n++;
        bin.r += r; bin.g += g; bin.b += b;
        bin.sSum += sat; bin.lSum += lum;
      }

      const candidates = bins.filter(b => b.n > 0).map(b => {
        const r = b.r / b.n, g = b.g / b.n, bl = b.b / b.n;
        const sat = b.sSum / b.n, lum = b.lSum / b.n;
        const chromaBoost = 1 + 3.4 * sat * sat + 1.1 * sat;
        const salience = Math.pow(b.n, 0.52) * chromaBoost * (1 - 0.34 * Math.abs(lum - 0.46));
        return { r, g, b: bl, sat, lum, hex: rgbToHex(r, g, bl), salience };
      }).sort((a, b) => b.salience - a.salience);

      cached = candidates;
      a35PaletteCache.set(src, cached);
    }

    if (!cached.length) {
      return ['#184694', '#5BA8E8', '#252B36', '#C6D4E8', '#8FA4C4', '#3E6FB8'].slice(0, count);
    }

    const picked = [cached[0]];
    const colorDist = (a, b) => {
      const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
      const dLum = Math.abs(a.lum - b.lum) * 110;
      return Math.sqrt(0.30 * dr * dr + 0.59 * dg * dg + 0.11 * db * db) * 0.75 + dLum * 0.35;
    };

    while (picked.length < count && picked.length < cached.length) {
      let best = null, bestVal = -1;
      for (const cand of cached) {
        if (picked.includes(cand)) continue;
        let minD = Infinity;
        for (const p of picked) minD = Math.min(minD, colorDist(cand, p));
        const diversity = minD < 18 ? (minD / 18) * 0.12 : clamp(minD / 46, 0.25, 1.55);
        const val = cand.salience * diversity;
        if (val > bestVal) { bestVal = val; best = cand; }
      }
      if (!best) break;
      picked.push(best);
    }

    // Pad gracefully if source image had fewer than count distinct color clusters
    let padIdx = 0;
    const fallbacks = ['#184694', '#5BA8E8', '#252B36', '#C6D4E8', '#7D95B8', '#3B6CB7'];
    while (picked.length < count) {
      const hx = fallbacks[padIdx++ % fallbacks.length];
      const [r, g, b] = hex2rgb(hx);
      const [, sat, lum] = rgbToHsl(r, g, b);
      picked.push({ r, g, b, sat, lum, hex: hx });
    }

    // Sort cleanly from deep structural anchor -> chromatic accents -> light harmony tone
    picked.sort((a, b) => a.lum - b.lum);
    return picked.slice(0, count).map(c => c.hex);
  }

  /* 1. palettebar (basic · A 常用 · 独立层) */
  fx('palettebar', 'basic', '吸色色标条', 'PALETTE SWATCH BAR', 'colour-coding',
    '自动从源图聚类提取 3～6 个和谐高辨识度主色（避开纯白纯黑底），或按自定色值生成圆点/色块/胶囊色标条与色值微标', [
      select('auto', '取色方式', '1', [['1', '画内自动吸色'], ['0', '手填色值']]),
      select('style', '色标造型', 'dots', [['dots', '圆点'], ['swatches', '色块条'], ['pills', '胶囊条']]),
      select('axis', '排列方向', 'h', [['h', '横向'], ['v', '纵向']]),
      select('showHex', '色值微标', '1', [['1', '显示 #HEX'], ['0', '仅色标']]),
      range('count', '色标数量', 4, 3, 6, 1),
      range('x', '位置 X', 0.72, 0, 1, 0.005),
      range('y', '位置 Y', 0.055, 0, 1, 0.005),
      range('size', '色标尺寸', 0.022, 0.008, 0.36, 0.002),
      range('gap', '色标间距', 0.48, 0, 2.2, 0.04),
      select('align', '对齐锚点', '1', [['0', '起点'], ['1', '居中'], ['2', '终点']]),
      text('colors', '自定色值（| 分隔）', '#184694 | #4EA5E8 | #232936 | #C7D6EA'),
      color('labelInk', '微标字色', '#223042'),
      range('stroke', '细边线强度', 0.22, 0, 1, 0.02)
    ], (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      const count = clamp(Math.round(p.count || 4), 3, 6);
      const src = (typeof a35ActiveLayerRef !== 'undefined' && a35ActiveLayerRef && images[a35ActiveLayerRef.srcIdx]) || img;
      const palette = p.auto === '0'
        ? (() => {
            const list = parseManualColors(p.colors);
            const out = [];
            for (let i = 0; i < count; i++) out.push(list[i % list.length]);
            return out;
          })()
        : extractSourcePalette(src, count);

      const short = Math.min(w, h);
      const D = Math.max(4, short * p.size);
      const horiz = p.axis !== 'v';
      const showHex = p.showHex === '1';

      let itemW = D, itemH = D;
      if (p.style === 'swatches') {
        itemW = horiz ? D * 1.35 : D * 0.85;
        itemH = horiz ? D * 0.78 : D * 1.25;
      } else if (p.style === 'pills') {
        itemW = horiz ? D * 1.65 : D * 0.68;
        itemH = horiz ? D * 0.66 : D * 1.55;
      }

      const fontSize = Math.max(7, Math.min(D * 0.42, horiz ? itemW * 0.34 : D * 0.44));
      const minHexPitch = showHex && horiz ? fontSize * 4.55 : 0;
      const stepMain = horiz
        ? Math.max(itemW * (1 + p.gap), minHexPitch)
        : itemH * (1 + p.gap) + (showHex ? fontSize * 0.35 : 0);
      const totalSpan = count > 1 ? stepMain * (count - 1) + (horiz ? itemW : itemH) : (horiz ? itemW : itemH);

      const anchorOffset = p.align === '1' ? -totalSpan / 2 : p.align === '2' ? -totalSpan : 0;
      const baseX = w * p.x + (horiz ? anchorOffset : -itemW / 2);
      const baseY = h * p.y + (horiz ? -itemH / 2 : anchorOffset);

      ctx.save();
      const strokeAlpha = clamp(p.stroke ?? 0.22, 0, 1);
      const lw = Math.max(0.75, short * 0.0012);

      for (let i = 0; i < count; i++) {
        const hex = palette[i];
        const ix = horiz ? baseX + i * stepMain : baseX;
        const iy = horiz ? baseY : baseY + i * stepMain;
        const cx = ix + itemW / 2, cy = iy + itemH / 2;

        ctx.beginPath();
        if (p.style === 'dots') {
          ctx.arc(cx, cy, D / 2, 0, Math.PI * 2);
        } else if (p.style === 'pills') {
          ctx.roundRect(ix, iy, itemW, itemH, Math.min(itemW, itemH) / 2);
        } else {
          ctx.rect(ix, iy, itemW, itemH);
        }
        ctx.fillStyle = hex;
        ctx.fill();
        if (strokeAlpha > 0.01) {
          ctx.lineWidth = lw;
          ctx.strokeStyle = a10Rgba(p.labelInk || '#223042', strokeAlpha * 0.55);
          ctx.stroke();
        }

        if (showHex) {
          ctx.font = '600 ' + fontSize.toFixed(1) + 'px "JetBrains Mono","Cascadia Mono",Consolas,monospace';
          ctx.fillStyle = p.labelInk || '#223042';
          if (horiz) {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(hex, cx, iy + itemH + Math.max(2, D * 0.18));
          } else {
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(hex, ix + itemW + Math.max(4, D * 0.28), cy);
          }
        }
      }
      ctx.restore();
    },
    '<circle cx="11" cy="16" r="5" fill="#184694"/><circle cx="22" cy="16" r="5" fill="#4ea5e8"/><circle cx="33" cy="16" r="5" fill="#232936"/><circle cx="43" cy="16" r="5" fill="#b7cae4"/><path d="M7 27h8m4 0h8m4 0h8m3 0h6" stroke="#24303e" stroke-width="1.5"/>',
    { layerOnly: true, skipBitmap: true }
  );

  /* 2. papergrain (print · A 常用 · 滤镜/独立层) */
  const a35GrainTileCache = new Map();
  function getPaperTile(seed, preset) {
    const key = seed + ':' + preset;
    let tile = a35GrainTileCache.get(key);
    if (tile) return tile;
    if (a35GrainTileCache.size > 12) a35GrainTileCache.clear();
    const S = 256;
    const rng = a10Seed(seed * 977 + (preset === 'washi' ? 31 : preset === 'film' ? 73 : 11));
    const raw = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      // Box-Muller-like sum of 3 uniforms for natural bell-curve grain
      raw[i] = ((rng() + rng() + rng()) / 1.5 - 1);
    }
    // Smooth copy for cotton dimple relief
    const smooth = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      const ym = ((y - 1) & 255) * S, y0 = y * S, yp = ((y + 1) & 255) * S;
      for (let x = 0; x < S; x++) {
        const xm = (x - 1) & 255, xp = (x + 1) & 255;
        smooth[y0 + x] = (
          raw[ym + xm] + raw[ym + x] * 2 + raw[ym + xp] +
          raw[y0 + xm] * 2 + raw[y0 + x] * 4 + raw[y0 + xp] * 2 +
          raw[yp + xm] + raw[yp + x] * 2 + raw[yp + xp]
        ) / 16;
      }
    }
    tile = new Int16Array(S * S);
    for (let y = 0; y < S; y++) {
      const y0 = y * S, yp = ((y + 1) & 255) * S;
      for (let x = 0; x < S; x++) {
        const xp = (x + 1) & 255;
        let val;
        if (preset === 'cotton') {
          // Micro-emboss relief from directional derivative + fine tooth
          const emboss = (smooth[y0 + xp] - smooth[y0 + x] + smooth[yp + x] - smooth[y0 + x]) * 2.1;
          val = emboss * 0.72 + raw[y0 + x] * 0.35;
        } else if (preset === 'washi') {
          // Layered laid-screen tooth + soft cloudy massing
          const laid = Math.sin((y / S) * Math.PI * 64) * 0.24;
          val = smooth[y0 + x] * 0.75 + raw[y0 + x] * 0.28 + laid;
        } else {
          // Crisp silver-halide film grain
          val = raw[y0 + x] * 0.85 + (raw[y0 + x] - smooth[y0 + x]) * 0.45;
        }
        tile[y0 + x] = clamp(Math.round(val * 128), -180, 180);
      }
    }
    a35GrainTileCache.set(key, tile);
    return tile;
  }

  fx('papergrain', 'print', '纸纹与颗粒', 'PAPER & FILM GRAIN', 'texture-mask',
    '叠加实体纯棉版画纸、手工和纸长纤维或柔和胶片细颗粒与冷暖纸调，半透明润泽绝不盖死原画', [
      select('preset', '质感预设', 'cotton', [['cotton', '纯棉纸纹'], ['washi', '和纸长纤'], ['film', '胶片细粒']]),
      range('amount', '肌理强度', 0.36, 0, 1, 0.01),
      range('scale', '颗粒尺度', 1.0, 0.4, 3.0, 0.05),
      range('fiber', '纤维密度', 0.45, 0, 1, 0.02),
      range('warmth', '冷暖色温', 0.12, -1, 1, 0.02),
      range('seed', '纹理种子', 35, 1, 999, 1)
    ], (ctx, w, h, p) => {
      if (p.amount <= 0 && Math.abs(p.warmth) < 1e-4 && p.fiber <= 0) return;
      const preset = p.preset || 'cotton';
      const tile = getPaperTile(Math.round(p.seed || 35), preset);
      const resScale = Math.max(0.35, (Math.max(w, h) / 960) * (p.scale || 1));
      const step = Math.round(256 / resScale); // fixed-point 8.8 step
      const step2 = Math.round((256 / resScale) * 0.43);

      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      // Capped gentle amplitude so even amount=1.0 never washes out or obscures artwork
      const amp = (p.amount ?? 0.36) * (preset === 'film' ? 30 : 24) / 128;
      const warmR = (p.warmth || 0) * 9 * (0.35 + 0.65 * (p.amount ?? 0.36));
      const warmG = (p.warmth || 0) * 2.2 * (0.35 + 0.65 * (p.amount ?? 0.36));
      const warmB = -(p.warmth || 0) * 10 * (0.35 + 0.65 * (p.amount ?? 0.36));
      const isFilm = preset === 'film';

      for (let y = 0; y < h; y++) {
        const ty1 = ((y * step) >> 8) & 255;
        const ty2 = (((y * step2) >> 8) + 97) & 255;
        const rOff1 = ty1 << 8, rOff2 = ty2 << 8;
        let pIdx = y * w * 4;
        for (let x = 0; x < w; x++, pIdx += 4) {
          if (d[pIdx + 3] === 0) continue;
          const tx1 = ((x * step) >> 8) & 255;
          const tx2 = (((x * step2) >> 8) + 53) & 255;
          const gVal = (tile[rOff1 + tx1] + (tile[rOff2 + tx2] >> 1)) * amp;

          const r = d[pIdx], g = d[pIdx + 1], b = d[pIdx + 2];
          // Midtone-weighted modulation keeps deep lineart crisp and highlights clean
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
          const weight = isFilm ? (0.28 + 2.6 * lum * (1 - lum)) : (0.45 + 1.4 * lum * (1 - lum * 0.65));
          const delta = gVal * weight;

          d[pIdx] = clamp(Math.round(r + delta + warmR * (0.4 + 0.6 * lum)), 0, 255);
          d[pIdx + 1] = clamp(Math.round(g + delta + warmG * (0.4 + 0.6 * lum)), 0, 255);
          d[pIdx + 2] = clamp(Math.round(b + delta + warmB * (0.4 + 0.6 * lum)), 0, 255);
        }
      }
      ctx.putImageData(frame, 0, 0);

      // Tactile organic bast fibers for washi & subtle cotton lint wisps (clipped to existing non-transparent alpha)
      const fiberAmt = (p.fiber ?? 0.45) * (p.amount ?? 0.36);
      if (fiberAmt > 0.02 && preset !== 'film') {
        const rng = a10Seed(Math.round(p.seed || 35) * 131 + 17);
        const areaFactor = (w * h) / (960 * 960);
        const baseCount = preset === 'washi' ? 135 : 42;
        const fiberCount = clamp(Math.round(baseCount * (p.fiber ?? 0.45) * Math.sqrt(areaFactor)), 6, 420);
        const short = Math.min(w, h);

        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.lineCap = 'round';
        for (let i = 0; i < fiberCount; i++) {
          const x0 = rng() * w, y0 = rng() * h;
          const len = short * (preset === 'washi' ? (0.018 + rng() * 0.055) : (0.008 + rng() * 0.022)) * (p.scale || 1);
          const ang = rng() * Math.PI * 2;
          const bend = (rng() - 0.5) * len * 0.65;
          const x2 = x0 + Math.cos(ang) * len, y2 = y0 + Math.sin(ang) * len;
          const cx = (x0 + x2) / 2 - Math.sin(ang) * bend;
          const cy = (y0 + y2) / 2 + Math.cos(ang) * bend;
          const lightFiber = preset === 'washi' ? rng() > 0.28 : rng() > 0.45;
          const alpha = (preset === 'washi' ? 0.16 : 0.09) * fiberAmt * (0.5 + 0.5 * rng());

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(cx, cy, x2, y2);
          ctx.lineWidth = Math.max(0.6, short * 0.0009 * (0.6 + rng() * 0.9) * (p.scale || 1));
          ctx.strokeStyle = lightFiber
            ? 'rgba(252,249,242,' + alpha.toFixed(3) + ')'
            : 'rgba(128,116,98,' + (alpha * 0.72).toFixed(3) + ')';
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    '<rect width="52" height="38" fill="#efe9dc"/><path d="M6 10q8-4 15 2M28 8q9 5 17-1M9 24q10 4 18-3M31 28q7-5 15 2M14 33q6-3 12 1" fill="none" stroke="#b9ad96" stroke-width="1.1"/><circle cx="15" cy="16" r="1" fill="#9c8f78"/><circle cx="38" cy="18" r="1" fill="#9c8f78"/><circle cx="24" cy="29" r="1" fill="#9c8f78"/>'
  );

  /* 3. lensblur (digit · A 常用 · 滤镜层) */
  function boxBlurSeparableHDR(buf, w, h, radius) {
    const r = Math.max(1, Math.round(radius));
    const win = 2 * r + 1;
    const inv = 1 / win;
    const tmp = new Float32Array(buf.length);
    const out = new Float32Array(buf.length);

    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      let sr = buf[row] * (r + 1), sg = buf[row + 1] * (r + 1), sb = buf[row + 2] * (r + 1), sa = buf[row + 3] * (r + 1);
      for (let x = 1; x <= r; x++) {
        const p = row + Math.min(w - 1, x) * 4;
        sr += buf[p]; sg += buf[p + 1]; sb += buf[p + 2]; sa += buf[p + 3];
      }
      for (let x = 0; x < w; x++) {
        const d = row + x * 4;
        tmp[d] = sr * inv; tmp[d + 1] = sg * inv; tmp[d + 2] = sb * inv; tmp[d + 3] = sa * inv;
        const pAdd = row + Math.min(w - 1, x + r + 1) * 4;
        const pSub = row + Math.max(0, x - r) * 4;
        sr += buf[pAdd] - buf[pSub];
        sg += buf[pAdd + 1] - buf[pSub + 1];
        sb += buf[pAdd + 2] - buf[pSub + 2];
        sa += buf[pAdd + 3] - buf[pSub + 3];
      }
    }

    const stride = w * 4;
    for (let x = 0; x < w; x++) {
      const col = x * 4;
      let sr = tmp[col] * (r + 1), sg = tmp[col + 1] * (r + 1), sb = tmp[col + 2] * (r + 1), sa = tmp[col + 3] * (r + 1);
      for (let y = 1; y <= r; y++) {
        const p = Math.min(h - 1, y) * stride + col;
        sr += tmp[p]; sg += tmp[p + 1]; sb += tmp[p + 2]; sa += tmp[p + 3];
      }
      for (let y = 0; y < h; y++) {
        const d = y * stride + col;
        out[d] = sr * inv; out[d + 1] = sg * inv; out[d + 2] = sb * inv; out[d + 3] = sa * inv;
        const pAdd = Math.min(h - 1, y + r + 1) * stride + col;
        const pSub = Math.max(0, y - r) * stride + col;
        sr += tmp[pAdd] - tmp[pSub];
        sg += tmp[pAdd + 1] - tmp[pSub + 1];
        sb += tmp[pAdd + 2] - tmp[pSub + 2];
        sa += tmp[pAdd + 3] - tmp[pSub + 3];
      }
    }
    return out;
  }

  function vogelBokehSpreadHDR(buf, w, h, radius) {
    if (radius < 1.2) return buf;
    const taps = [
      [0, 0, 1.2],
      [0.62, 0.0, 1.0], [-0.46, 0.53, 1.0], [-0.09, -0.78, 1.0],
      [0.68, -0.52, 1.0], [-0.88, -0.18, 1.0], [0.35, 0.89, 1.0],
      [0.98, 0.22, 0.95], [-0.62, -0.78, 0.95]
    ];
    const out = new Float32Array(buf.length);
    const wSum = taps.reduce((s, t) => s + t[2], 0);
    const invW = 1 / wSum;
    const offs = taps.map(([dx, dy, wt]) => [Math.round(dx * radius), Math.round(dy * radius), wt]);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sr = 0, sg = 0, sb = 0, sa = 0;
        for (let k = 0; k < offs.length; k++) {
          const sx = clamp(x + offs[k][0], 0, w - 1);
          const sy = clamp(y + offs[k][1], 0, h - 1);
          const wt = offs[k][2];
          const p = (sy * w + sx) * 4;
          sr += buf[p] * wt;
          sg += buf[p + 1] * wt;
          sb += buf[p + 2] * wt;
          sa += buf[p + 3] * wt;
        }
        const d = (y * w + x) * 4;
        out[d] = sr * invW; out[d + 1] = sg * invW; out[d + 2] = sb * invW; out[d + 3] = sa * invW;
      }
    }
    return out;
  }

  fx('lensblur', 'digit', '景深柔焦散景', 'DEPTH & BOKEH BLUR', 'soft-image-hard-type',
    '可控径向护焦圈、移轴条带焦点或局部散景柔焦，100% 保护主角五官清晰同时将四周背景柔化为奶油光斑', [
      select('focus', '景深模式', 'radial', [['radial', '径向护焦'], ['tilt', '移轴条带'], ['uniform', '均匀柔焦']]),
      range('radius', '虚化半径', 16, 0, 48, 0.5, ' px'),
      range('bokeh', '散景高光', 0.42, 0, 1, 0.02),
      range('cx', '焦点中心 X', 0.5, 0, 1, 0.005),
      range('cy', '焦点中心 Y', 0.38, 0, 1, 0.005),
      range('clearRadius', '清晰保护圈', 0.26, 0, 0.85, 0.01),
      range('falloff', '景深过渡带', 0.32, 0.02, 0.85, 0.01),
      range('angle', '移轴角度', 0, -90, 90, 1)
    ], (ctx, w, h, p) => {
      const R = p.radius || 0;
      if (R < 0.25 || w < 2 || h < 2) return;

      const origImg = ctx.getImageData(0, 0, w, h);
      const orig = origImg.data;
      const bokeh = clamp(p.bokeh ?? 0.42, 0, 1);

      // Downsample blur pyramid by 2x when radius >= 6 on large frames for O(1) speed while keeping t=0 100% native sharp!
      const ds = (R >= 6 && w >= 240 && h >= 240) ? 2 : 1;
      const bw = Math.max(2, Math.floor(w / ds));
      const bh = Math.max(2, Math.floor(h / ds));
      const hdr0 = new Float32Array(bw * bh * 4);

      for (let by = 0; by < bh; by++) {
        const sy = Math.min(h - 1, by * ds);
        for (let bx = 0; bx < bw; bx++) {
          const sx = Math.min(w - 1, bx * ds);
          let r = 0, g = 0, b = 0, a = 0;
          if (ds === 2) {
            const sx1 = Math.min(w - 1, sx + 1), sy1 = Math.min(h - 1, sy + 1);
            const i00 = (sy * w + sx) * 4, i10 = (sy * w + sx1) * 4;
            const i01 = (sy1 * w + sx) * 4, i11 = (sy1 * w + sx1) * 4;
            r = (orig[i00] + orig[i10] + orig[i01] + orig[i11]) * 0.25;
            g = (orig[i00 + 1] + orig[i10 + 1] + orig[i01 + 1] + orig[i11 + 1]) * 0.25;
            b = (orig[i00 + 2] + orig[i10 + 2] + orig[i01 + 2] + orig[i11 + 2]) * 0.25;
            a = (orig[i00 + 3] + orig[i10 + 3] + orig[i01 + 3] + orig[i11 + 3]) * 0.25;
          } else {
            const i0 = (sy * w + sx) * 4;
            r = orig[i0]; g = orig[i0 + 1]; b = orig[i0 + 2]; a = orig[i0 + 3];
          }
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const boost = (bokeh > 0 && lum > 0.66)
            ? 1 + bokeh * 2.4 * Math.pow((lum - 0.66) / 0.34, 2)
            : 1;
          const di = (by * bw + bx) * 4;
          hdr0[di] = r * boost;
          hdr0[di + 1] = g * boost;
          hdr0[di + 2] = b * boost;
          hdr0[di + 3] = a;
        }
      }

      const rEff = R / ds;
      const rMid = Math.max(1, rEff * 0.45);
      let lvl1 = boxBlurSeparableHDR(hdr0, bw, bh, rMid);
      lvl1 = boxBlurSeparableHDR(lvl1, bw, bh, Math.max(1, rMid * 0.75));

      let lvl2 = bokeh > 0.05 ? vogelBokehSpreadHDR(lvl1, bw, bh, rEff * 0.58) : lvl1;
      lvl2 = boxBlurSeparableHDR(lvl2, bw, bh, Math.max(1, rEff * 0.72));
      lvl2 = boxBlurSeparableHDR(lvl2, bw, bh, Math.max(1, rEff * 0.55));

      const focusMode = p.focus || 'radial';
      const cx = p.cx ?? 0.5, cy = p.cy ?? 0.38;
      const clearR = p.clearRadius ?? 0.26;
      const invFall = 1 / Math.max(0.02, p.falloff ?? 0.32);
      const ang = a10Angle(p.angle || 0);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const short = Math.min(w, h);
      const scaleX = w / short, scaleY = h / short;
      const toneKnee = 255 * (1 + bokeh * 0.65);

      const sampleBilinear = (buf, fxCoord, fyCoord, outRGBA) => {
        const x0 = clamp(Math.floor(fxCoord), 0, bw - 1);
        const y0 = clamp(Math.floor(fyCoord), 0, bh - 1);
        const x1 = Math.min(bw - 1, x0 + 1);
        const y1 = Math.min(bh - 1, y0 + 1);
        const tx = clamp(fxCoord - x0, 0, 1), ty = clamp(fyCoord - y0, 0, 1);
        const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        const p00 = (y0 * bw + x0) * 4, p10 = (y0 * bw + x1) * 4;
        const p01 = (y1 * bw + x0) * 4, p11 = (y1 * bw + x1) * 4;
        for (let c = 0; c < 4; c++) {
          outRGBA[c] = buf[p00 + c] * w00 + buf[p10 + c] * w10 + buf[p01 + c] * w01 + buf[p11 + c] * w11;
        }
      };

      const s1 = [0, 0, 0, 0], s2 = [0, 0, 0, 0];
      const compressHdr = v => {
        if (v <= 240) return v;
        const over = v - 240;
        return 240 + (15 * over) / (over + (toneKnee - 240));
      };

      for (let y = 0; y < h; y++) {
        const uy = (y + 0.5) / h;
        const fy = (y + 0.5) / ds - 0.5;
        for (let x = 0; x < w; x++) {
          const ux = (x + 0.5) / w;
          let t;
          if (focusMode === 'uniform') {
            t = 1;
          } else if (focusMode === 'tilt') {
            const dist = Math.abs((ux - cx) * scaleX * nx + (uy - cy) * scaleY * ny);
            t = clamp((dist - clearR) * invFall, 0, 1);
            t = t * t * (3 - 2 * t);
          } else {
            const dist = Math.hypot((ux - cx) * scaleX, (uy - cy) * scaleY);
            t = clamp((dist - clearR) * invFall, 0, 1);
            t = t * t * (3 - 2 * t);
          }
          if (t <= 0.002) continue; // 100% sharp original pixel in focal protection zone!

          const pIdx = (y * w + x) * 4;
          const fxCoord = (x + 0.5) / ds - 0.5;
          let br, bg, bb;
          if (t < 0.5) {
            const u = t * 2;
            sampleBilinear(lvl1, fxCoord, fy, s1);
            br = orig[pIdx] + (compressHdr(s1[0]) - orig[pIdx]) * u;
            bg = orig[pIdx + 1] + (compressHdr(s1[1]) - orig[pIdx + 1]) * u;
            bb = orig[pIdx + 2] + (compressHdr(s1[2]) - orig[pIdx + 2]) * u;
          } else {
            const u = (t - 0.5) * 2;
            sampleBilinear(lvl1, fxCoord, fy, s1);
            sampleBilinear(lvl2, fxCoord, fy, s2);
            const r1 = compressHdr(s1[0]), g1 = compressHdr(s1[1]), b1 = compressHdr(s1[2]);
            const r2 = compressHdr(s2[0]), g2 = compressHdr(s2[1]), b2 = compressHdr(s2[2]);
            br = r1 + (r2 - r1) * u;
            bg = g1 + (g2 - g1) * u;
            bb = b1 + (b2 - b1) * u;
          }
          orig[pIdx] = clamp(Math.round(br), 0, 255);
          orig[pIdx + 1] = clamp(Math.round(bg), 0, 255);
          orig[pIdx + 2] = clamp(Math.round(bb), 0, 255);
        }
      }
      ctx.putImageData(origImg, 0, 0);
    },
    '<rect width="52" height="38" fill="#1e2c3a"/><circle cx="11" cy="10" r="5" fill="#77b6ea" opacity=".45"/><circle cx="42" cy="28" r="6" fill="#ffd28a" opacity=".4"/><circle cx="40" cy="10" r="4" fill="#9be3f5" opacity=".38"/><circle cx="26" cy="19" r="9" fill="none" stroke="#f0ebe0" stroke-dasharray="2 2"/><circle cx="26" cy="19" r="3.5" fill="#f0ebe0"/>'
  );

  /* 4. meshgrad (color · A 常用 · 独立层) */
  fx('meshgrad', 'color', '柔光氛围纸底', 'ATMOSPHERIC MESH GRADIENT', 'gradient',
    '4 锚点空气感柔光叠加在温润纸基（或透明层）之上，1 层直出画册级呼吸感渐变底板', [
      select('bg', '基底模式', 'paper', [['paper', '纸基柔光'], ['clear', '透明光云']]),
      color('paper', '纸基底色', '#EDF2F9'),
      range('intensity', '柔光浓度', 0.72, 0, 1, 0.01),
      range('radius', '全局光斑半径', 0.82, 0.2, 1.6, 0.02),
      color('c1', '锚点1 色', '#BED8F8'),
      range('x1', '锚点1 X', 0.16, 0, 1, 0.01),
      range('y1', '锚点1 Y', 0.18, 0, 1, 0.01),
      range('r1', '锚点1 半径', 0.88, 0.15, 1.5, 0.02),
      color('c2', '锚点2 色', '#D8CEF2'),
      range('x2', '锚点2 X', 0.84, 0, 1, 0.01),
      range('y2', '锚点2 Y', 0.20, 0, 1, 0.01),
      range('r2', '锚点2 半径', 0.78, 0.15, 1.5, 0.02),
      color('c3', '锚点3 色', '#B5E1EE'),
      range('x3', '锚点3 X', 0.20, 0, 1, 0.01),
      range('y3', '锚点3 Y', 0.84, 0, 1, 0.01),
      range('r3', '锚点3 半径', 0.84, 0.15, 1.5, 0.02),
      color('c4', '锚点4 色', '#F4DEC9'),
      range('x4', '锚点4 X', 0.82, 0, 1, 0.01),
      range('y4', '锚点4 Y', 0.80, 0, 1, 0.01),
      range('r4', '锚点4 半径', 0.76, 0.15, 1.5, 0.02)
    ], (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      if (p.bg !== 'clear') {
        ctx.fillStyle = p.paper || '#EDF2F9';
        ctx.fillRect(0, 0, w, h);
      }
      const amt = clamp(p.intensity ?? 0.72, 0, 1);
      if (amt <= 0.001) { ctx.restore(); return; }

      const diag = Math.hypot(w, h) * 0.62 * (p.radius || 0.82);
      const stops = [
        [0.0, 1.0],
        [0.22, 0.905],
        [0.44, 0.650],
        [0.66, 0.318],
        [0.84, 0.088],
        [1.0, 0.0]
      ];
      const anchors = [
        [p.x1 ?? 0.16, p.y1 ?? 0.18, p.r1 ?? 0.88, p.c1 || '#BED8F8'],
        [p.x2 ?? 0.84, p.y2 ?? 0.20, p.r2 ?? 0.78, p.c2 || '#D8CEF2'],
        [p.x3 ?? 0.20, p.y3 ?? 0.84, p.r3 ?? 0.84, p.c3 || '#B5E1EE'],
        [p.x4 ?? 0.82, p.y4 ?? 0.80, p.r4 ?? 0.76, p.c4 || '#F4DEC9']
      ];
      for (const [ax, ay, ar, col] of anchors) {
        const cx = w * ax, cy = h * ay;
        const rad = Math.max(4, diag * ar);
        const [r, g, b] = hex2rgb(col);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        for (const [pos, weight] of stops) {
          grad.addColorStop(pos, 'rgba(' + r + ',' + g + ',' + b + ',' + (amt * weight).toFixed(4) + ')');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    },
    '<rect width="52" height="38" fill="#edf2f9"/><circle cx="12" cy="10" r="16" fill="#9ec5f5" opacity=".65"/><circle cx="42" cy="11" r="15" fill="#d3c1f2" opacity=".6"/><circle cx="14" cy="31" r="15" fill="#9fdce8" opacity=".58"/><circle cx="41" cy="30" r="14" fill="#f2d3b6" opacity=".6"/>',
    { noSrc: true }
  );
}
