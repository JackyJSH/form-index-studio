/* A36: Physical Dual-Shadow (Contact AO + Cast), Luminance Blend-If, Custom Font Store & 4-View Visual QA Audit. */
let a36BelowComposite = null;
let a36BelowDims = null;

function a36HasShadow(sh) {
  return !!(sh && typeof sh === 'object' && ((Number(sh.ao) || 0) > 0.003 || (Number(sh.cast) || 0) > 0.003));
}

function a36NormalizeShadow(sh) {
  if (!a36HasShadow(sh)) return null;
  const ao = clamp(Number.isFinite(+sh.ao) ? +sh.ao : 0, 0, 1);
  const cast = clamp(Number.isFinite(+sh.cast) ? +sh.cast : 0, 0, 1);
  if (ao <= 0.003 && cast <= 0.003) return null;
  const angle = clamp(Number.isFinite(+sh.angle) ? +sh.angle : 128, -180, 180);
  const distance = clamp(Number.isFinite(+sh.distance) ? +sh.distance : 18, 0, 160);
  const blur = clamp(Number.isFinite(+sh.blur) ? +sh.blur : 22, 0, 96);
  const color = (typeof sh.color === 'string' && /^#[a-f\d]{6}$/i.test(sh.color))
    ? sh.color.toLowerCase()
    : '#0a101d';
  return {
    ao: Math.round(ao * 1000) / 1000,
    cast: Math.round(cast * 1000) / 1000,
    angle: Math.round(angle * 10) / 10,
    distance: Math.round(distance * 10) / 10,
    blur: Math.round(blur * 10) / 10,
    color
  };
}

function a36DrawDualShadow(ctx, placed, shadow, docScale, layerOpacity) {
  const norm = a36NormalizeShadow(shadow);
  if (!norm || !placed?.canvas || layerOpacity <= 0.002) return;
  const sw = placed.canvas.width, sh = placed.canvas.height;
  if (sw < 1 || sh < 1) return;

  // Build tinted alpha silhouette once at placed layer resolution (capped reasonably for fast blur)
  const maxSide = Math.max(sw, sh);
  const silScale = maxSide > 1600 ? 1600 / maxSide : 1;
  const mw = Math.max(1, Math.round(sw * silScale));
  const mh = Math.max(1, Math.round(sh * silScale));
  const pad = Math.ceil(Math.max(4, norm.blur * docScale * silScale * 1.8));
  const tw = mw + pad * 2, th = mh + pad * 2;
  const tintCv = makeSurface(tw, th);
  const tx = tintCv.getContext('2d');
  tx.drawImage(placed.canvas, 0, 0, sw, sh, pad, pad, mw, mh);
  tx.globalCompositeOperation = 'source-in';
  tx.fillStyle = norm.color;
  tx.fillRect(0, 0, tw, th);

  const rad = norm.angle * Math.PI / 180;
  const dirX = Math.cos(rad), dirY = Math.sin(rad);
  const expandX = (pad / silScale) * (placed.w / sw);
  const expandY = (pad / silScale) * (placed.h / sh);
  const baseBox = {
    x: placed.x - expandX,
    y: placed.y - expandY,
    w: placed.w + expandX * 2,
    h: placed.h + expandY * 2,
    angle: placed.angle || 0
  };

  // Pass 1: Far soft Cast Shadow along single master light axis
  if (norm.cast > 0.003) {
    const distPx = norm.distance * docScale;
    const blurPx = Math.max(0.5, norm.blur * docScale);
    ctx.save();
    ctx.globalAlpha = clamp(layerOpacity * norm.cast, 0, 1);
    ctx.globalCompositeOperation = 'multiply';
    if (blurPx >= 0.6) ctx.filter = 'blur(' + blurPx.toFixed(2) + 'px)';
    drawPlaced(ctx, {
      canvas: tintCv,
      x: baseBox.x + dirX * distPx,
      y: baseBox.y + dirY * distPx,
      w: baseBox.w,
      h: baseBox.h,
      angle: baseBox.angle
    });
    ctx.restore();
  }

  // Pass 2: Tight crisp Contact AO (1.5px micro-bite locking physical contact weight)
  if (norm.ao > 0.003) {
    const aoDist = Math.min(2.4, Math.max(0.8, norm.distance * 0.12)) * docScale;
    const aoBlur = Math.max(0.4, Math.min(2.2, 1.35 * docScale));
    ctx.save();
    ctx.globalAlpha = clamp(layerOpacity * norm.ao, 0, 1);
    ctx.globalCompositeOperation = 'multiply';
    ctx.filter = 'blur(' + aoBlur.toFixed(2) + 'px)';
    drawPlaced(ctx, {
      canvas: tintCv,
      x: baseBox.x + dirX * aoDist,
      y: baseBox.y + dirY * aoDist,
      w: baseBox.w,
      h: baseBox.h,
      angle: baseBox.angle
    });
    ctx.restore();
  }

  tintCv.width = tintCv.height = 0;
}

function a36HasBlendIf(bi) {
  if (!bi || typeof bi !== 'object') return false;
  const min = Number.isFinite(+bi.min) ? +bi.min : 0;
  const max = Number.isFinite(+bi.max) ? +bi.max : 1;
  return min > 0.002 || max < 0.998 || !!bi.invert;
}

function a36NormalizeBlendIf(bi) {
  if (!a36HasBlendIf(bi)) return null;
  const target = bi.target === 'self' ? 'self' : 'below';
  let min = clamp(Number.isFinite(+bi.min) ? +bi.min : 0, 0, 1);
  let max = clamp(Number.isFinite(+bi.max) ? +bi.max : 1, 0, 1);
  if (min > max) { const t = min; min = max; max = t; }
  const feather = clamp(Number.isFinite(+bi.feather) ? +bi.feather : 0.12, 0, 0.5);
  const invert = !!bi.invert;
  if (min <= 0.002 && max >= 0.998 && !invert) return null;
  return {
    target,
    min: Math.round(min * 1000) / 1000,
    max: Math.round(max * 1000) / 1000,
    feather: Math.round(feather * 1000) / 1000,
    ...(invert ? { invert: true } : {})
  };
}

function a36Smoothstep(e0, e1, x) {
  if (e1 <= e0 + 1e-6) return x >= e0 ? 1 : 0;
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function a36BuildBlendIfLUT(spec) {
  const lut = new Float32Array(256);
  const f = spec.feather || 0;
  for (let i = 0; i < 256; i++) {
    const lum = i / 255;
    const lowW = spec.min <= 0.001 ? 1 : a36Smoothstep(Math.max(0, spec.min - f), Math.min(1, spec.min + f * 0.5), lum);
    const highW = spec.max >= 0.999 ? 1 : (1 - a36Smoothstep(Math.max(0, spec.max - f * 0.5), Math.min(1, spec.max + f), lum));
    const w = clamp(lowW * highW, 0, 1);
    lut[i] = spec.invert ? (1 - w) : w;
  }
  return lut;
}

function a36ApplyFilterBlendIf(changedData, origData, spec) {
  const norm = a36NormalizeBlendIf(spec);
  if (!norm) return;
  const lut = a36BuildBlendIfLUT(norm);
  const useSelf = norm.target === 'self';
  for (let i = 0; i < changedData.length; i += 4) {
    const r = useSelf ? changedData[i] : origData[i];
    const g = useSelf ? changedData[i + 1] : origData[i + 1];
    const b = useSelf ? changedData[i + 2] : origData[i + 2];
    const lumIdx = clamp((r * 77 + g * 150 + b * 29) >> 8, 0, 255);
    const w = lut[lumIdx];
    if (w >= 0.999) continue;
    changedData[i] = origData[i] + (changedData[i] - origData[i]) * w;
    changedData[i + 1] = origData[i + 1] + (changedData[i + 1] - origData[i + 1]) * w;
    changedData[i + 2] = origData[i + 2] + (changedData[i + 2] - origData[i + 2]) * w;
  }
}

function a36ApplyLayerBlendIf(layerCanvas, belowCanvas, frame, angle, W, H, spec) {
  const norm = a36NormalizeBlendIf(spec);
  if (!norm) return layerCanvas;
  const cw = layerCanvas.width, ch = layerCanvas.height;
  if (cw < 1 || ch < 1) return layerCanvas;

  const out = makeSurface(cw, ch);
  const ox = out.getContext('2d', { willReadFrequently: true });
  ox.drawImage(layerCanvas, 0, 0);
  const layerImg = ox.getImageData(0, 0, cw, ch);
  const ld = layerImg.data;
  const lut = a36BuildBlendIfLUT(norm);

  if (norm.target === 'self') {
    for (let i = 0; i < ld.length; i += 4) {
      if (ld[i + 3] === 0) continue;
      const lumIdx = clamp((ld[i] * 77 + ld[i + 1] * 150 + ld[i + 2] * 29) >> 8, 0, 255);
      ld[i + 3] = Math.round(ld[i + 3] * lut[lumIdx]);
    }
    ox.putImageData(layerImg, 0, 0);
    return out;
  }

  if (!belowCanvas) return out;
  const sub = makeSurface(cw, ch);
  const sx = sub.getContext('2d', { willReadFrequently: true });
  sx.save();
  sx.scale(cw / Math.max(1, frame.w), ch / Math.max(1, frame.h));
  sx.translate(-frame.x, -frame.y);
  if (angle) frameTransform(sx, frame, -angle);
  sx.drawImage(belowCanvas, 0, 0, W, H);
  sx.restore();
  const bd = sx.getImageData(0, 0, cw, ch).data;
  sub.width = sub.height = 0;

  for (let i = 0; i < ld.length; i += 4) {
    if (ld[i + 3] === 0) continue;
    const lumIdx = clamp((bd[i] * 77 + bd[i + 1] * 150 + bd[i + 2] * 29) >> 8, 0, 255);
    ld[i + 3] = Math.round(ld[i + 3] * lut[lumIdx]);
  }
  ox.putImageData(layerImg, 0, 0);
  return out;
}

/* Custom local font registry for CLI --font & offline .editable.html persistence */
const a36FontStore = new Map();

async function a36RegisterCustomFont(familyName, dataUrl, fileName = '') {
  const cleanFamily = String(familyName || '').replace(/["\\]/g, '').trim();
  if (!cleanFamily) throw Error('字体家族名称不能为空');
  if (typeof dataUrl !== 'string' || !/^data:[^;]+;base64,/i.test(dataUrl)) {
    throw Error('字体需要 base64 data URL');
  }
  const match = /^data:([^;]+);base64,(.*)$/s.exec(dataUrl);
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const face = new FontFace(cleanFamily, bytes.buffer);
  await face.load();
  document.fonts.add(face);
  const entry = { family: cleanFamily, fileName: fileName || cleanFamily, dataUrl };
  a36FontStore.set(cleanFamily, entry);
  if (typeof a36OnFontRegistered === 'function') a36OnFontRegistered(cleanFamily);
  layerCache.clear();
  if (typeof a28ClearPreview === 'function') a28ClearPreview();
  return { family: cleanFamily, fileName: entry.fileName, bytes: bytes.byteLength };
}

function a36ListCustomFonts() {
  return [...a36FontStore.values()].map(({ family, fileName, dataUrl }) => ({
    family,
    fileName,
    bytes: Math.round((dataUrl.length * 3) / 4)
  }));
}

function a36ReferencedCustomFonts() {
  const used = new Set();
  for (const L of layers) {
    const fc = L?.p?.fontCustom;
    if (fc && a36FontStore.has(fc)) used.add(fc);
  }
  return [...used].map(name => ({ ...a36FontStore.get(name) }));
}

/* 4-View Design Director Visual QA Telemetry (Luminance 3-tier balance, 300px thumbnail contrast, layer hygiene) */
function a36ComputeVisualAudit() {
  if (!img) throw Error('请先导入图片');
  const { w: docW, h: docH } = docSize();
  const maxAuditEdge = 720;
  const scale = Math.min(1, maxAuditEdge / Math.max(docW, docH));
  const aw = Math.max(16, Math.round(docW * scale));
  const ah = Math.max(16, Math.round(docH * scale));

  const afterCv = makeSurface(aw, ah);
  const afterCx = afterCv.getContext('2d', { willReadFrequently: true });
  renderTo(afterCx, aw, ah, null, true);
  const ad = afterCx.getImageData(0, 0, aw, ah).data;

  const beforeCv = makeSurface(aw, ah);
  const beforeCx = beforeCv.getContext('2d', { willReadFrequently: true });
  beforeCx.drawImage(img, BASE.x * aw, BASE.y * ah, BASE.w * aw, BASE.h * ah);
  const bd = beforeCx.getImageData(0, 0, aw, ah).data;

  let dark = 0, mid = 0, light = 0, pureWhite = 0, deadBlack = 0, opaque = 0;
  let sumL = 0, sumL2 = 0, changed = 0, absDeltaSum = 0;
  const totalPx = aw * ah;

  for (let i = 0; i < ad.length; i += 4) {
    const dr = Math.abs(ad[i] - bd[i]), dg = Math.abs(ad[i + 1] - bd[i + 1]), db = Math.abs(ad[i + 2] - bd[i + 2]), da = Math.abs(ad[i + 3] - bd[i + 3]);
    if (dr + dg + db + da > 6) changed++;
    absDeltaSum += (dr + dg + db) / 3;

    if (ad[i + 3] < 16) continue;
    opaque++;
    const lum = (0.2126 * ad[i] + 0.7152 * ad[i + 1] + 0.0722 * ad[i + 2]) / 255;
    sumL += lum;
    sumL2 += lum * lum;
    if (lum < 0.33) dark++;
    else if (lum < 0.67) mid++;
    else light++;
    if (ad[i] >= 251 && ad[i + 1] >= 251 && ad[i + 2] >= 251) pureWhite++;
    if (ad[i] <= 5 && ad[i + 1] <= 5 && ad[i + 2] <= 5) deadBlack++;
  }

  // 300px thumbnail micro-contrast check (simulates feed card readability)
  const tw = docW >= docH ? 300 : Math.max(24, Math.round(300 * docW / docH));
  const th = docH > docW ? 300 : Math.max(24, Math.round(300 * docH / docW));
  const thumbCv = makeSurface(tw, th);
  const thumbCx = thumbCv.getContext('2d', { willReadFrequently: true });
  thumbCx.drawImage(afterCv, 0, 0, tw, th);
  const td = thumbCx.getImageData(0, 0, tw, th).data;
  let edgeEnergy = 0, edgeSamples = 0;
  for (let y = 1; y < th - 1; y++) {
    for (let x = 1; x < tw - 1; x++) {
      const idx = (y * tw + x) * 4;
      const l0 = 0.299 * td[idx] + 0.587 * td[idx + 1] + 0.114 * td[idx + 2];
      const lx = 0.299 * td[idx + 4] + 0.587 * td[idx + 5] + 0.114 * td[idx + 6];
      const ly = 0.299 * td[idx + tw * 4] + 0.587 * td[idx + tw * 4 + 1] + 0.114 * td[idx + tw * 4 + 2];
      edgeEnergy += Math.hypot(lx - l0, ly - l0);
      edgeSamples++;
    }
  }
  afterCv.width = afterCv.height = beforeCv.width = beforeCv.height = thumbCv.width = thumbCv.height = 0;

  const denom = Math.max(1, opaque);
  const pct = n => Math.round((n / denom) * 1000) / 10;
  const meanLuma = sumL / denom;
  const stdLuma = Math.sqrt(Math.max(0, sumL2 / denom - meanLuma * meanLuma));

  const active = layers.filter(l => l.on);
  const groups = new Set(active.map(l => l.groupId).filter(Boolean));
  const unlabeled = active.filter(l => !l.label || !String(l.label).trim()).map(l => l.key);
  const heavySet = new Set(['halftone', 'risostencil', 'channeloffset', 'rowglitch', 'pixelsort', 'duotone', 'gradmap', 'cyanprint', 'isolines']);
  const fullScreenHeavy = active.filter(l =>
    heavySet.has(l.key) && l.mode === 'filter' && !l.range && !l.blendIf && l.opacity > 0.55
  ).map(l => l.label || l.key);

  const hints = [];
  if (pct(pureWhite) > 38) hints.push('纯白(#FFFFFF)占比偏高(' + pct(pureWhite) + '%)，浅色缩略图易溶边，建议改用矿石/棉纸底色或 printseal 压白');
  if (pct(deadBlack) > 32) hints.push('死黑(#000000)占比偏高(' + pct(deadBlack) + '%)，暗部易闷死，建议用 printseal 抬墨底或 bokashi 柔化');
  if (stdLuma < 0.12) hints.push('全图明度标准差偏低(' + stdLuma.toFixed(3) + ')，画面可能发灰缺乏主次反差');
  if (active.length >= 12 && groups.size < 2) hints.push('启用层数 ≥12 但未划分业务 group，建议划入 3～5 个中文分组');
  if (unlabeled.length > 0) hints.push('存在 ' + unlabeled.length + ' 个未命名业务图层，建议补齐中文 label');
  if (fullScreenHeavy.length > 0) hints.push('检测到无蒙版高强度全屏滤镜(' + fullScreenHeavy.join(', ') + ')，请确认未污损主角面部禁区');

  return {
    edition: 'A36',
    canvas: { width: docW, height: docH, aspect: Math.round((docW / docH) * 1000) / 1000 },
    lumaBalance: {
      darkPct: pct(dark),
      midPct: pct(mid),
      lightPct: pct(light),
      pureWhitePct: pct(pureWhite),
      deadBlackPct: pct(deadBlack),
      meanLuma: Math.round(meanLuma * 1000) / 1000,
      stdLuma: Math.round(stdLuma * 1000) / 1000
    },
    thumbnail300: {
      width: tw,
      height: th,
      meanEdgeContrast: Math.round((edgeEnergy / Math.max(1, edgeSamples)) * 100) / 100
    },
    changeMetrics: {
      changedPixelsPct: Math.round((changed / totalPx) * 1000) / 10,
      meanAbsDelta: Math.round(absDeltaSum / totalPx * 100) / 100
    },
    layerHygiene: {
      totalLayers: layers.length,
      activeLayers: active.length,
      groupCount: groups.size,
      customFonts: a36FontStore.size,
      dualShadowLayers: active.filter(l => a36HasShadow(l.shadow)).length,
      blendIfLayers: active.filter(l => a36HasBlendIf(l.blendIf)).length,
      unlabeledCount: unlabeled.length,
      fullScreenHeavyFilters: fullScreenHeavy
    },
    verdictHints: hints
  };
}
