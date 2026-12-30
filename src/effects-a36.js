/* A36: 10 physical-synthesis & vanguard editorial effectors (190 -> 200 milestone, +10 unique dictionary terms).
 * Zero filler: every effector implements a distinct physical/optical/typographic mechanism from ignoredone & visual-lexicon.
 */
{
  const fx = a10Effect;
  const color = a10Color;
  const text = a10Text;
  const select = a10Select;
  const range = (k, lb, d, min, max, st, u) => (u ? { k, lb, d, min, max, st, u, t: 'range' } : { k, lb, d, min, max, st, t: 'range' });

  function a36Smooth(e0, e1, v) {
    if (e1 <= e0 + 1e-6) return v >= e0 ? 1 : 0;
    const t = clamp((v - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function a36BoxBlur1D(src, w, h, radius) {
    const r = Math.max(1, Math.round(radius));
    const win = 2 * r + 1, inv = 1 / win;
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = src[row] * (r + 1);
      for (let x = 1; x <= r; x++) sum += src[row + Math.min(w - 1, x)];
      for (let x = 0; x < w; x++) {
        tmp[row + x] = sum * inv;
        sum += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = tmp[x] * (r + 1);
      for (let y = 1; y <= r; y++) sum += tmp[Math.min(h - 1, y) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum * inv;
        sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
    return out;
  }

  function a36BoxBlurRGB(data, w, h, radius) {
    const r = Math.max(1, Math.round(radius));
    const win = 2 * r + 1, inv = 1 / win;
    const n = w * h * 3;
    const tmp = new Float32Array(n);
    const out = new Float32Array(n);
    for (let y = 0; y < h; y++) {
      const row4 = y * w * 4, row3 = y * w * 3;
      let sr = data[row4] * (r + 1), sg = data[row4 + 1] * (r + 1), sb = data[row4 + 2] * (r + 1);
      for (let x = 1; x <= r; x++) {
        const p = row4 + Math.min(w - 1, x) * 4;
        sr += data[p]; sg += data[p + 1]; sb += data[p + 2];
      }
      for (let x = 0; x < w; x++) {
        const d3 = row3 + x * 3;
        tmp[d3] = sr * inv; tmp[d3 + 1] = sg * inv; tmp[d3 + 2] = sb * inv;
        const pAdd = row4 + Math.min(w - 1, x + r + 1) * 4;
        const pSub = row4 + Math.max(0, x - r) * 4;
        sr += data[pAdd] - data[pSub];
        sg += data[pAdd + 1] - data[pSub + 1];
        sb += data[pAdd + 2] - data[pSub + 2];
      }
    }
    const stride = w * 3;
    for (let x = 0; x < w; x++) {
      const col = x * 3;
      let sr = tmp[col] * (r + 1), sg = tmp[col + 1] * (r + 1), sb = tmp[col + 2] * (r + 1);
      for (let y = 1; y <= r; y++) {
        const p = Math.min(h - 1, y) * stride + col;
        sr += tmp[p]; sg += tmp[p + 1]; sb += tmp[p + 2];
      }
      for (let y = 0; y < h; y++) {
        const d3 = y * stride + col;
        out[d3] = sr * inv; out[d3 + 1] = sg * inv; out[d3 + 2] = sb * inv;
        const pAdd = Math.min(h - 1, y + r + 1) * stride + col;
        const pSub = Math.max(0, y - r) * stride + col;
        sr += tmp[pAdd] - tmp[pSub];
        sg += tmp[pAdd + 1] - tmp[pSub + 1];
        sb += tmp[pAdd + 2] - tmp[pSub + 2];
      }
    }
    return out;
  }

  /* 1. lightbeam · 四层物理光束栈 (color · A · filter/layer · dict: contrast) */
  fx('lightbeam', 'color', '四层物理光束栈', 'VOLUMETRIC LIGHT STACK', 'contrast',
    '按单一主光轴一次性合成丁达尔空气射线、朦胧光核、主题染晕与动线补光带，取代廉价单层荧光发光', [
      range('rays', '丁达尔射线 (L1)', 0.56, 0, 1, 0.01),
      range('core', '朦胧光核 (L2)', 0.42, 0, 1, 0.01),
      range('wash', '主题染晕 (L3)', 0.34, 0, 1, 0.01),
      range('guide', '补光光路 (L4)', 0.24, 0, 1, 0.01),
      range('angle', '主光轴角度', 38, -180, 180, 1),
      range('spread', '扇形张角', 0.44, 0.08, 1.2, 0.02),
      range('sourceX', '光源锚点 X', 0.14, -0.4, 1.4, 0.01),
      range('sourceY', '光源锚点 Y', 0.10, -0.4, 1.4, 0.01),
      color('coreColor', '光核高光色', '#FFF8EB'),
      color('tintColor', '氛围染晕色', '#4A90E2'),
      range('seed', '光束种子', 36, 1, 999, 1)
    ], (ctx, w, h, p) => {
      if ((p.rays || 0) <= 0.002 && (p.core || 0) <= 0.002 && (p.wash || 0) <= 0.002 && (p.guide || 0) <= 0.002) return;
      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      let hasOpaque = false;
      for (let i = 3; i < d.length; i += 64) { if (d[i] > 0) { hasOpaque = true; break; } }

      // Precompute smooth multi-frequency angular ray profile (512 bins)
      const BINS = 512;
      const rayLut = new Float32Array(BINS);
      const rng = a10Seed(Math.round(p.seed || 36) * 613 + 29);
      const phases = Array.from({ length: 7 }, () => [rng() * Math.PI * 2, 0.5 + rng() * 0.9]);
      const freqs = [5, 11, 19, 31, 47, 71, 103];
      for (let i = 0; i < BINS; i++) {
        const theta = (i / BINS) * Math.PI * 2;
        let acc = 0, wSum = 0;
        for (let k = 0; k < freqs.length; k++) {
          const amp = phases[k][1] / (1 + k * 0.55);
          acc += (0.5 + 0.5 * Math.sin(theta * freqs[k] + phases[k][0])) * amp;
          wSum += amp;
        }
        const norm = acc / wSum;
        // White-rich sharp shafts with clean dark gaps
        rayLut[i] = Math.pow(clamp((norm - 0.34) / 0.66, 0, 1), 1.85);
      }

      const ang = a10Angle(p.angle ?? 38);
      const ax = Math.cos(ang), ay = Math.sin(ang);
      const nx = -ay, ny = ax;
      const sx = (p.sourceX ?? 0.14) * w, sy = (p.sourceY ?? 0.10) * h;
      const diag = Math.hypot(w, h) || 1;
      const spread = Math.max(0.06, p.spread ?? 0.44);
      const [cr, cg, cb] = hex2rgb(p.coreColor || '#FFF8EB');
      const [tr, tg, tb] = hex2rgb(p.tintColor || '#4A90E2');
      const kRays = clamp(p.rays ?? 0.56, 0, 1);
      const kCore = clamp(p.core ?? 0.42, 0, 1);
      const kWash = clamp(p.wash ?? 0.34, 0, 1);
      const kGuide = clamp(p.guide ?? 0.24, 0, 1);

      for (let y = 0; y < h; y++) {
        const dy = y - sy;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          if (hasOpaque && d[idx + 3] === 0) continue;
          const dx = x - sx;
          const dist = Math.hypot(dx, dy) + 1e-4;
          const distN = dist / diag;
          const along = (dx * ax + dy * ay) / dist; // cos(deltaTheta)
          const perp = (dx * nx + dy * ny) / diag;

          // Cone envelope along master light axis
          const cone = along > -0.25 ? Math.pow(clamp((along + 0.15) / 1.15, 0, 1), 1.4 / spread) : 0;
          const falloff = Math.max(0, 1 - distN * 0.78);

          // L1: Tyndall ray streaks (Screen)
          const theta = Math.atan2(dy, dx);
          const bin = ((Math.round((theta / (Math.PI * 2)) * BINS) % BINS) + BINS) % BINS;
          const l1 = kRays * rayLut[bin] * cone * Math.pow(falloff, 0.85) * 0.78;

          // L2: Hazy core bloom (Overlay + Screen hybrid)
          const coreRad = Math.exp(-(distN * distN) / (0.14 + spread * 0.22));
          const l2 = kCore * coreRad * 0.72;

          // L3: Theme directional wash
          const washEnv = clamp(1 - distN * 0.92, 0, 1) * (0.35 + 0.65 * Math.max(0, along));
          const l3 = kWash * washEnv * 0.52;

          // L4: Narrow kinetic guide light band along axis
          const band = Math.exp(-(perp * perp) / (0.0045 + spread * 0.006)) * Math.max(0, along) * falloff;
          const l4 = kGuide * band * 0.55;

          const totalLight = clamp(l1 + l2 + l3 + l4, 0, 1);
          if (!hasOpaque) {
            // Standalone procedural layer on empty surface
            const lr = clamp(Math.round((cr * (l1 + l2 + l4) + tr * l3) / Math.max(1e-4, l1 + l2 + l3 + l4)), 0, 255);
            const lg = clamp(Math.round((cg * (l1 + l2 + l4) + tg * l3) / Math.max(1e-4, l1 + l2 + l3 + l4)), 0, 255);
            const lb = clamp(Math.round((cb * (l1 + l2 + l4) + tb * l3) / Math.max(1e-4, l1 + l2 + l3 + l4)), 0, 255);
            d[idx] = lr; d[idx + 1] = lg; d[idx + 2] = lb;
            d[idx + 3] = clamp(Math.round(totalLight * 255), 0, 255);
          } else {
            let r = d[idx] / 255, g = d[idx + 1] / 255, b = d[idx + 2] / 255;
            // Screen pass for L1 + L3 + L4
            const sr = clamp((l1 + l4) * (cr / 255) + l3 * (tr / 255), 0, 0.95);
            const sg = clamp((l1 + l4) * (cg / 255) + l3 * (tg / 255), 0, 0.95);
            const sb = clamp((l1 + l4) * (cb / 255) + l3 * (tb / 255), 0, 0.95);
            r = 1 - (1 - r) * (1 - sr);
            g = 1 - (1 - g) * (1 - sg);
            b = 1 - (1 - b) * (1 - sb);
            // Soft vivid-core boost for L2
            if (l2 > 0.002) {
              const ov = (base, br) => base < 0.5 ? 2 * base * br : 1 - 2 * (1 - base) * (1 - br);
              r = r + (ov(r, cr / 255) - r) * l2 * 0.65 + (1 - r) * l2 * (cr / 255) * 0.42;
              g = g + (ov(g, cg / 255) - g) * l2 * 0.65 + (1 - g) * l2 * (cg / 255) * 0.42;
              b = b + (ov(b, cb / 255) - b) * l2 * 0.65 + (1 - b) * l2 * (cb / 255) * 0.42;
            }
            d[idx] = clamp(Math.round(r * 255), 0, 255);
            d[idx + 1] = clamp(Math.round(g * 255), 0, 255);
            d[idx + 2] = clamp(Math.round(b * 255), 0, 255);
          }
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    '<rect width="52" height="38" fill="#131b28"/><polygon points="0,0 52,14 52,32 0,8" fill="#fff6e3" opacity=".32"/><polygon points="0,0 52,25 36,38 0,12" fill="#5da4f0" opacity=".38"/><circle cx="7" cy="6" r="9" fill="#fff9ec" opacity=".75"/>'
  );

  /* 2. relight · 主体受光重整 (color · A · filter/layer · dict: digital-blade-runner-noir-pyramid) */
  fx('relight', 'color', '主体受光重整', 'DIRECTIONAL RIM & AO', 'digital-blade-runner-noir-pyramid',
    '沿主光轴为抠图立绘或画面注入受光侧窄高光边缘光，并在背光侧包裹环境 AO 阴影与暗部降饱和，彻底消灭白灯笼脸与浮贴感', [
      range('rimAmt', '受光边缘光', 0.68, 0, 1, 0.01),
      range('aoAmt', '背光环境 AO', 0.46, 0, 1, 0.01),
      range('angle', '主光源方向', -42, -180, 180, 1),
      range('rimWidth', '边缘光宽度', 7.5, 1, 28, 0.5, ' px'),
      range('aoWrap', '背光包裹深度', 0.42, 0.08, 1, 0.02),
      range('desat', '暗部降饱和', 0.28, 0, 0.85, 0.02),
      color('rimColor', '边缘光色', '#FFF3D6'),
      color('aoColor', '环境影色', '#14223B')
    ], (ctx, w, h, p) => {
      const kRim = clamp(p.rimAmt ?? 0.68, 0, 1);
      const kAo = clamp(p.aoAmt ?? 0.46, 0, 1);
      if (kRim <= 0.002 && kAo <= 0.002) return;

      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      let transparentCount = 0;
      const nPx = w * h;
      const luma = new Float32Array(nPx);
      const alpha = new Float32Array(nPx);
      for (let i = 0, p4 = 0; i < nPx; i++, p4 += 4) {
        const a = d[p4 + 3] / 255;
        alpha[i] = a;
        if (a < 0.5) transparentCount++;
        luma[i] = (0.299 * d[p4] + 0.587 * d[p4 + 1] + 0.114 * d[p4 + 2]) / 255;
      }
      const hasCutoutSilhouette = transparentCount > nPx * 0.03 && transparentCount < nPx * 0.99;

      // Light direction vector pointing FROM light source INTO subject; lit side faces (-lx, -ly)
      const rad = a10Angle(p.angle ?? -42);
      const lx = Math.cos(rad), ly = Math.sin(rad); // light source sits toward (lx, ly)
      const rimStep = Math.max(1, Math.round(p.rimWidth ?? 7.5));
      const aoStep = Math.max(2, Math.round(rimStep * 2.4));
      const [rr, rg, rb] = hex2rgb(p.rimColor || '#FFF3D6');
      const [ar, ag, ab] = hex2rgb(p.aoColor || '#14223B');
      const desat = clamp(p.desat ?? 0.28, 0, 0.85);
      const aoWrap = clamp(p.aoWrap ?? 0.42, 0.08, 1);

      for (let y = 0; y < h; y++) {
        const ny = (y / Math.max(1, h - 1)) * 2 - 1;
        for (let x = 0; x < w; x++) {
          const i = y * w + x, p4 = i * 4;
          if (d[p4 + 3] < 6) continue;
          const nx = (x / Math.max(1, w - 1)) * 2 - 1;

          let rimFactor = 0, aoFactor = 0;
          if (hasCutoutSilhouette) {
            // Probe toward light source (x + lx*s, y + ly*s): if transparent outside, this pixel is on the lit contour!
            const sx1 = clamp(Math.round(x + lx * rimStep), 0, w - 1);
            const sy1 = clamp(Math.round(y + ly * rimStep), 0, h - 1);
            const sxHalf = clamp(Math.round(x + lx * Math.max(1, rimStep * 0.45)), 0, w - 1);
            const syHalf = clamp(Math.round(y + ly * Math.max(1, rimStep * 0.45)), 0, h - 1);
            const outsideLit = (1 - alpha[sy1 * w + sx1]) * 0.65 + (1 - alpha[syHalf * w + sxHalf]) * 0.35;
            rimFactor = clamp(outsideLit * alpha[i], 0, 1);

            // Probe away from light source (x - lx*s, y - ly*s) + global counter-light axis for warm shadow wrap
            const bx = clamp(Math.round(x - lx * aoStep), 0, w - 1);
            const by = clamp(Math.round(y - ly * aoStep), 0, h - 1);
            const outsideShadow = 1 - alpha[by * w + bx];
            const axisShade = clamp((-(nx * lx + ny * ly) * 0.5 + 0.5 - (1 - aoWrap)) / Math.max(0.15, aoWrap), 0, 1);
            aoFactor = clamp(outsideShadow * 0.55 + axisShade * 0.65, 0, 1);
          } else {
            // Full-frame composite relighting: directional normal from luma gradient + spatial distance attenuation
            const xm = Math.max(0, x - 2), xp = Math.min(w - 1, x + 2);
            const ym = Math.max(0, y - 2), yp = Math.min(h - 1, y + 2);
            const gx = luma[y * w + xp] - luma[y * w + xm];
            const gy = luma[yp * w + x] - luma[ym * w + x];
            const dotLit = clamp((gx * lx + gy * ly) * 3.2, 0, 1);
            const axisLit = clamp((nx * lx + ny * ly) * 0.5 + 0.5, 0, 1);
            rimFactor = dotLit * (0.45 + 0.55 * axisLit);
            aoFactor = clamp(((1 - axisLit) - (1 - aoWrap) * 0.65) / Math.max(0.2, aoWrap), 0, 1) * (1 - dotLit * 0.5);
          }

          let r = d[p4], g = d[p4 + 1], b = d[p4 + 2];

          // Distance Attenuation Law: "远暗、暗处必降饱和度"
          if (kAo > 0.002 && aoFactor > 0.002) {
            const shade = kAo * aoFactor;
            if (desat > 0.005) {
              const gray = 0.299 * r + 0.587 * g + 0.114 * b;
              const ds = clamp(shade * desat, 0, 0.85);
              r += (gray - r) * ds;
              g += (gray - g) * ds;
              b += (gray - b) * ds;
            }
            // Multiply + ambient tint wrap
            const mr = (r * ar) / 255, mg = (g * ag) / 255, mb = (b * ab) / 255;
            r = r + (mr - r) * shade * 0.78;
            g = g + (mg - g) * shade * 0.78;
            b = b + (mb - b) * shade * 0.78;
          }

          // Crisp directional narrow rim light (Screen + Plus-Lighter edge)
          if (kRim > 0.002 && rimFactor > 0.002) {
            const rim = kRim * Math.pow(rimFactor, 0.85);
            r = 255 - ((255 - r) * (255 - rr * rim)) / 255;
            g = 255 - ((255 - g) * (255 - rg * rim)) / 255;
            b = 255 - ((255 - b) * (255 - rb * rim)) / 255;
          }

          d[p4] = clamp(Math.round(r), 0, 255);
          d[p4 + 1] = clamp(Math.round(g), 0, 255);
          d[p4 + 2] = clamp(Math.round(b), 0, 255);
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    '<rect width="52" height="38" fill="#141d2e"/><circle cx="26" cy="20" r="12" fill="#2c3e5e"/><path d="M18 10a12 12 0 0 1 17 3" fill="none" stroke="#fff3cf" stroke-width="2.6" stroke-linecap="round"/><path d="M35 28a12 12 0 0 1-17-2" fill="none" stroke="#0a101c" stroke-width="3" opacity=".75"/>'
  );

  /* 3. printseal · 末级印刷封膜 (print · A · filter · dict: digital-image-objects-versioning) */
  fx('printseal', 'print', '末级印刷封膜', 'HIGH-PASS PRINT SEAL', 'digital-image-objects-versioning',
    '末级全局统一封膜：HighPass 微锐化拉出纸纤与字缘咬合力 + 矿石防刺眼压白/油墨抬黑 + 单色银盐微粒，将矢量与原画焊成同一张实体印刷物', [
      range('acutance', '高反差微锐度', 0.52, 0, 1, 0.01),
      range('radius', '高频采样半径', 1.6, 0.6, 5.0, 0.1, ' px'),
      range('grain', '单色封膜微粒', 0.24, 0, 0.8, 0.01),
      range('inkFloor', '油墨暗底柔抬', 0.16, 0, 0.5, 0.01),
      range('whiteClamp', '矿石纸白防眩', 0.14, 0, 0.5, 0.01),
      range('warmth', '印纸冷暖倾向', 0.06, -0.6, 0.6, 0.02),
      range('seed', '颗粒种子', 64, 1, 999, 1)
    ], (ctx, w, h, p) => {
      const acutance = clamp(p.acutance ?? 0.52, 0, 1);
      const grain = clamp(p.grain ?? 0.24, 0, 1);
      const inkFloor = clamp(p.inkFloor ?? 0.16, 0, 0.5);
      const whiteClamp = clamp(p.whiteClamp ?? 0.14, 0, 0.5);
      const warmth = clamp(p.warmth ?? 0.06, -0.6, 0.6);
      if (acutance <= 0.001 && grain <= 0.001 && inkFloor <= 0.001 && whiteClamp <= 0.001 && Math.abs(warmth) < 0.002) return;

      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      const blurR = Math.max(1, Math.round(p.radius ?? 1.6));
      const lowpass = acutance > 0.002 ? a36BoxBlurRGB(d, w, h, blurR) : null;

      // Fast deterministic 256x256 monochrome silver-halide micro-grain LUT
      const rng = a10Seed(Math.round(p.seed || 64) * 887 + 19);
      const gTile = new Float32Array(256 * 256);
      if (grain > 0.002) {
        for (let i = 0; i < gTile.length; i++) {
          gTile[i] = ((rng() + rng() + rng()) / 1.5 - 1);
        }
      }

      const floorVal = inkFloor * 26;       // lifts dead #000000 up to ~#0D0E12 rich print ink
      const ceilVal = 255 - whiteClamp * 24; // softens harsh #FFFFFF glare to ~#F3F2EE mineral paper
      const span = (ceilVal - floorVal) / 255;
      const hpGain = acutance * 1.15;
      const grainAmp = grain * 15;
      const wR = warmth * 7, wG = warmth * 1.6, wB = -warmth * 8;

      for (let y = 0; y < h; y++) {
        const gyOff = (y & 255) << 8;
        for (let x = 0; x < w; x++) {
          const p3 = (y * w + x) * 3, p4 = p3 + (y * w + x);
          if (d[p4 + 3] === 0) continue;
          let r = d[p4], g = d[p4 + 1], b = d[p4 + 2];

          // 1. HighPass(r) Overlay / Linear-Light micro-acutance
          if (lowpass) {
            r += (r - lowpass[p3]) * hpGain;
            g += (g - lowpass[p3 + 1]) * hpGain;
            b += (b - lowpass[p3 + 2]) * hpGain;
          }

          // 2. Mineral paper white clamp + rich charcoal ink floor
          r = floorVal + clamp(r, 0, 255) * span + wR;
          g = floorVal + clamp(g, 0, 255) * span + wG;
          b = floorVal + clamp(b, 0, 255) * span + wB;

          // 3. Midtone-weighted monochrome silver-halide print grain
          if (grainAmp > 0.02) {
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const gWeight = 0.35 + 2.1 * lum * (1 - lum);
            const gn = gTile[gyOff + (x & 255)] * grainAmp * gWeight;
            r += gn; g += gn; b += gn;
          }

          d[p4] = clamp(Math.round(r), 0, 255);
          d[p4 + 1] = clamp(Math.round(g), 0, 255);
          d[p4 + 2] = clamp(Math.round(b), 0, 255);
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    '<rect width="52" height="38" fill="#eae5da"/><rect x="5" y="5" width="42" height="28" fill="none" stroke="#232830" stroke-width="1.4"/><path d="M10 25l9-11 8 8 6-5 9 8" fill="none" stroke="#232830" stroke-width="1.8"/><circle cx="15" cy="12" r="1.2" fill="#5c564c"/><circle cx="37" cy="11" r="1.2" fill="#5c564c"/>'
  );

  /* 4. monohalftone · 同角渐变半调幕 (print · A · layer/filter · dict: topic-risottopia-100) */
  fx('monohalftone', 'print', '同角渐变半调幕', 'MONO-ANGLE HALFTONE', 'topic-risottopia-100',
    '商业级零彩偏单角锁定（45°错位点阵/90°垂直点列）程序渐变半调色幕，支持圆点/菱形/胶囊/十字网屏与透明底拼贴入侵', [
      range('cell', '网屏节距', 18, 4, 72, 1, ' px'),
      select('ramp', '密度驱动', 'linear', [['linear', '线性渐变'], ['radial', '径向渐变'], ['corner', '斜角楔形'], ['luma', '原图明度耦合']]),
      select('shape', '网点几何', 'circle', [['circle', '圆点'], ['diamond', '锐菱形'], ['pill', '长胶囊'], ['cross', '十字星']]),
      range('screenAngle', '网屏锁定角', 45, -90, 90, 1),
      range('gradAngle', '渐变推进角', 90, -180, 180, 1),
      range('startLoad', '起始墨量', 0.88, 0, 1, 0.01),
      range('endLoad', '收尾墨量', 0.0, 0, 1, 0.01),
      select('bg', '背景底板', 'clear', [['clear', '透明网幕'], ['paper', '实心纸底'], ['over', '叠印原画']]),
      color('ink', '网点印色', '#1434FF'),
      color('paper', '纸基底色', '#F3F4F8')
    ], (ctx, w, h, p, fxTransform) => {
      const hasSource = p.ramp === 'luma' || p.bg === 'over';
      const srcImg = hasSource ? ctx.getImageData(0, 0, w, h) : null;
      const sd = srcImg?.data;

      if (p.bg === 'clear') ctx.clearRect(0, 0, w, h);
      else if (p.bg === 'paper') {
        ctx.fillStyle = p.paper || '#F3F4F8';
        ctx.fillRect(0, 0, w, h);
      }

      const step = Math.max(1.25, (p.cell ?? 18) * (fxTransform?.zoom || 1));
      const scrAng = a10Angle((p.screenAngle ?? 45) + (fxTransform?.angle || 0));
      const cs = Math.cos(scrAng), sn = Math.sin(scrAng);
      const gAng = a10Angle(p.gradAngle ?? 90);
      const gx = Math.cos(gAng), gy = Math.sin(gAng);
      const gSpan = Math.max(1, (Math.abs(gx) * w + Math.abs(gy) * h) * 0.5);

      const diag = Math.hypot(w, h);
      const cols = Math.ceil(diag / step) + 2;
      const rows = Math.ceil(diag / step) + 2;
      const cx0 = w * 0.5, cy0 = h * 0.5;
      const sLoad = clamp(p.startLoad ?? 0.88, 0, 1);
      const eLoad = clamp(p.endLoad ?? 0.0, 0, 1);
      const shape = p.shape || 'circle';

      ctx.save();
      ctx.fillStyle = p.ink || '#1434FF';
      for (let r = -rows; r <= rows; r++) {
        const v = r * step;
        const stagger = (r & 1) ? step * 0.5 : 0;
        for (let c = -cols; c <= cols; c++) {
          const u = c * step + stagger;
          const px = cx0 + u * cs - v * sn;
          const py = cy0 + u * sn + v * cs;
          if (px < -step || px > w + step || py < -step || py > h + step) continue;

          let t;
          if (p.ramp === 'radial') {
            t = clamp(Math.hypot(px - cx0, py - cy0) / (Math.min(w, h) * 0.62), 0, 1);
          } else if (p.ramp === 'corner') {
            const tx = clamp(px / Math.max(1, w), 0, 1);
            const ty = clamp(py / Math.max(1, h), 0, 1);
            t = clamp((tx + ty) * 0.5, 0, 1);
          } else {
            t = clamp(((px - cx0) * gx + (py - cy0) * gy) / (2 * gSpan) + 0.5, 0, 1);
          }

          let load = sLoad + (eLoad - sLoad) * (t * t * (3 - 2 * t));
          if (p.ramp === 'luma' && sd) {
            const ix = clamp(Math.round(px), 0, w - 1);
            const iy = clamp(Math.round(py), 0, h - 1);
            const pi = (iy * w + ix) * 4;
            const darkness = 1 - (0.299 * sd[pi] + 0.587 * sd[pi + 1] + 0.114 * sd[pi + 2]) / 255;
            load = clamp(darkness * 0.68 + load * 0.48, 0, 1);
          }
          if (load <= 0.018) continue;

          const rad = step * 0.54 * Math.sqrt(load);
          ctx.beginPath();
          if (shape === 'diamond') {
            ctx.moveTo(px, py - rad * 1.15);
            ctx.lineTo(px + rad * 1.15, py);
            ctx.lineTo(px, py + rad * 1.15);
            ctx.lineTo(px - rad * 1.15, py);
            ctx.closePath();
            ctx.fill();
          } else if (shape === 'pill') {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(scrAng);
            const pw = step * 0.88 * load, ph = Math.max(1.2, rad * 0.92);
            ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
            ctx.fill();
            ctx.restore();
          } else if (shape === 'cross') {
            const arm = rad * 1.18, bar = Math.max(1, rad * 0.42);
            ctx.rect(px - arm, py - bar, arm * 2, bar * 2);
            ctx.rect(px - bar, py - arm, bar * 2, arm * 2);
            ctx.fill();
          } else {
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    },
    '<rect width="52" height="38" fill="#f3f4f8"/><circle cx="10" cy="8" r="4.2" fill="#1434ff"/><circle cx="22" cy="8" r="4.2" fill="#1434ff"/><circle cx="34" cy="8" r="4.2" fill="#1434ff"/><circle cx="46" cy="8" r="4.2" fill="#1434ff"/><circle cx="16" cy="18" r="2.8" fill="#1434ff"/><circle cx="28" cy="18" r="2.8" fill="#1434ff"/><circle cx="40" cy="18" r="2.8" fill="#1434ff"/><circle cx="10" cy="28" r="1.4" fill="#1434ff"/><circle cx="22" cy="28" r="1.4" fill="#1434ff"/><circle cx="34" cy="28" r="1.4" fill="#1434ff"/>'
  );

  /* 5. knifetype · 跨界双极反白字 (typefx · A · layer · dict: integrated-display-lettering) */
  fx('knifetype', 'typefx', '跨界双极反白字', 'DUAL-POLARITY KNIFE TYPE', 'integrated-display-lettering',
    '美术馆级跨界刀切主标：同一字形横跨纸白与深色色块（或自动侦测底层实景暗部）在锋线处零误差切换深墨 ↔ 象牙白反白互锁', [
      text('text', '主标文字（\\n换行）', 'ARCHIVE // 036'),
      select('mode', '互锁模式', 'slab', [['slab', '几何色块互锁'], ['knife', '纯刀锋双色字'], ['luma', '底层明暗自动反白']]),
      select('face', '字体体系', 'sans', [['sans', '现代无衬线'], ['geo', '古典衬线'], ['mono', '技术等宽'], ['hei', '重黑体'], ['song', '刀刻宋体']]),
      text('fontCustom', '本机定制字体', ''),
      range('size', '字号比例', 0.14, 0.02, 1.0, 0.005),
      select('bold', '粗体字重', '1', [['1', '粗体'], ['0', '常规']]),
      select('italic', '斜体动势', '0', [['0', '正体'], ['1', '斜体']]),
      range('tracking', '字距 (Tracking)', 0.04, -0.06, 0.45, 0.005),
      range('leading', '行距 (Leading)', 1.08, 0.82, 2.0, 0.02),
      select('align', '对齐锚点', '1', [['0', '左对齐'], ['1', '居中'], ['2', '右对齐']]),
      range('x', '文字锚点 X', 0.50, 0, 1, 0.005),
      range('y', '文字锚点 Y', 0.50, 0, 1, 0.005),
      range('splitPos', '刀锋切线位置', 0.48, 0.05, 0.95, 0.005),
      range('splitAngle', '刀锋倾角', -81, -180, 180, 0.5),
      range('lumaThr', '底层反白阈值', 0.46, 0.05, 0.95, 0.01),
      color('inkA', '亮区墨色 (A)', '#101622'),
      color('inkB', '暗区反白色 (B)', '#F5F2EA'),
      color('slabColor', '刀切色块色', '#1434FF'),
      range('ruleWidth', '锋线细丝宽', 1.5, 0, 8, 0.5, ' px')
    ], (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      const fonts = {
        geo: 'Georgia,"Times New Roman",serif',
        mono: '"JetBrains Mono","Cascadia Mono",Consolas,monospace',
        hei: '"Microsoft YaHei",SimHei,sans-serif',
        song: 'SimSun,serif',
        sans: '"Segoe UI",Arial,sans-serif'
      };
      const fontSize = Math.max(8, (p.size ?? 0.13) * h);
      const custom = String(p.fontCustom || '').replace(/["\\]/g, '').trim();
      const fontSpec = (p.italic === '1' ? 'italic ' : '') + (p.bold !== '0' ? '800 ' : '400 ') +
        fontSize.toFixed(2) + 'px ' + (custom ? '"' + custom + '",' : '') + (fonts[p.face] || fonts.sans);

      const rawLines = String(p.text || 'FORM').split(/\\n|\r?\n/);
      const gap = (p.tracking ?? 0.04) * fontSize;
      const lead = (p.leading ?? 1.08) * fontSize;

      const drawTypography = (targetCtx, fillHex) => {
        targetCtx.save();
        targetCtx.font = fontSpec;
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = fillHex;
        const measured = rawLines.map(str => {
          const chars = Array.from(str);
          const widths = chars.map(ch => targetCtx.measureText(ch).width);
          return { chars, widths, total: widths.reduce((s, n) => s + n, 0) + Math.max(0, chars.length - 1) * gap };
        });
        const blockH = (measured.length - 1) * lead;
        const baseX = (p.x ?? 0.5) * w;
        const baseY = (p.y ?? 0.5) * h - blockH * 0.5;
        for (let r = 0; r < measured.length; r++) {
          const ln = measured[r];
          const ly = baseY + r * lead;
          let cx = baseX + (p.align === '1' ? -ln.total * 0.5 : p.align === '2' ? -ln.total : 0);
          for (let i = 0; i < ln.chars.length; i++) {
            targetCtx.fillText(ln.chars[i], cx, ly);
            cx += ln.widths[i] + gap;
          }
        }
        targetCtx.restore();
      };

      const mode = p.mode || 'slab';
      if (mode === 'luma') {
        // Automatic Dual-Polarity Interlock against live underlying composite luminance!
        const maskCv = makeSurface(w, h);
        const mx = maskCv.getContext('2d', { willReadFrequently: true });
        drawTypography(mx, '#FFFFFF');
        const maskImg = mx.getImageData(0, 0, w, h);
        const md = maskImg.data;

        let belowData = null;
        if (typeof a36BelowComposite !== 'undefined' && a36BelowComposite && a36BelowDims) {
          const sub = makeSurface(w, h);
          const sx = sub.getContext('2d', { willReadFrequently: true });
          const { W, H, frame, angle } = a36BelowDims;
          sx.save();
          sx.scale(w / Math.max(1, frame.w), h / Math.max(1, frame.h));
          sx.translate(-frame.x, -frame.y);
          if (angle) frameTransform(sx, frame, -angle);
          sx.drawImage(a36BelowComposite, 0, 0, W, H);
          sx.restore();
          belowData = sx.getImageData(0, 0, w, h).data;
          sub.width = sub.height = 0;
        }

        const [rA, gA, bA] = hex2rgb(p.inkA || '#101622');
        const [rB, gB, bB] = hex2rgb(p.inkB || '#F5F2EA');
        const thr = clamp(p.lumaThr ?? 0.46, 0.05, 0.95);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            if (md[i + 3] === 0) continue;
            let lum;
            if (belowData && belowData[i + 3] > 16) {
              lum = (0.2126 * belowData[i] + 0.7152 * belowData[i + 1] + 0.0722 * belowData[i + 2]) / 255;
            } else {
              // Fallback geometric split when previewed without underlying canvas
              lum = (x / Math.max(1, w)) < (p.splitPos ?? 0.48) ? 0.85 : 0.15;
            }
            const t = a36Smooth(thr - 0.04, thr + 0.04, lum); // t=1 on bright bg -> inkA, t=0 on dark bg -> inkB
            md[i] = Math.round(rB + (rA - rB) * t);
            md[i + 1] = Math.round(gB + (gA - gB) * t);
            md[i + 2] = Math.round(bB + (bA - bB) * t);
          }
        }
        ctx.putImageData(maskImg, 0, 0);
        maskCv.width = maskCv.height = 0;
        return;
      }

      // Geometric razor-sharp Knife-Edge half-plane clip
      const ang = a10Angle(p.splitAngle ?? -81);
      const nx = Math.cos(ang), ny = Math.sin(ang);
      const tx = -ny, ty = nx;
      const px0 = (p.splitPos ?? 0.48) * w;
      const py0 = 0.5 * h;
      const reach = Math.hypot(w, h) * 2.2;

      const clipHalfPlane = (sign) => {
        ctx.beginPath();
        const ax = px0 + tx * reach, ay = py0 + ty * reach;
        const bx = px0 - tx * reach, by = py0 - ty * reach;
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + nx * reach * sign, by + ny * reach * sign);
        ctx.lineTo(ax + nx * reach * sign, ay + ny * reach * sign);
        ctx.closePath();
        ctx.clip();
      };

      // Side A (-1 half-plane): clean negative space -> inkA
      ctx.save();
      clipHalfPlane(-1);
      drawTypography(ctx, p.inkA || '#101622');
      ctx.restore();

      // Side B (+1 half-plane): optional high-voltage solid slab + reversed-out inkB
      ctx.save();
      clipHalfPlane(1);
      if (mode === 'slab') {
        ctx.fillStyle = p.slabColor || '#1434FF';
        ctx.fillRect(0, 0, w, h);
      }
      drawTypography(ctx, p.inkB || '#F5F2EA');
      ctx.restore();

      // Optional precision hairline datum along knife edge
      const rw = p.ruleWidth ?? 1.5;
      if (rw > 0.1 && mode === 'knife') {
        ctx.save();
        ctx.strokeStyle = p.slabColor || '#1434FF';
        ctx.lineWidth = rw;
        ctx.beginPath();
        ctx.moveTo(px0 - tx * reach, py0 - ty * reach);
        ctx.lineTo(px0 + tx * reach, py0 + ty * reach);
        ctx.stroke();
        ctx.restore();
      }
    },
    '<rect width="25" height="38" fill="#f3f2ec"/><rect x="25" width="27" height="38" fill="#1434ff"/><text x="26" y="24" font-family="Arial,sans-serif" font-size="16" font-weight="900" text-anchor="middle" fill="#111622">A3</text><clipPath id="a36kt"><rect x="25" width="27" height="38"/></clipPath><text x="26" y="24" font-family="Arial,sans-serif" font-size="16" font-weight="900" text-anchor="middle" fill="#f5f2ea" clip-path="url(#a36kt)">A3</text>',
    { layerOnly: true, skipBitmap: true, usesComposite: true }
  );

  /* 6. archline · 先锋线稿信息场 (layout · A · filter/layer · dict: black-white-silhouette) */
  fx('archline', 'layout', '先锋线稿信息场', 'ARCHITECTURAL LINE FIELD', 'black-white-silhouette',
    'ariiol 系先锋平面底座：将全彩场景提纯为无泥雾高洁度建筑结构技术线稿，并按焦点与排印留白区做由密到疏的空间呼吸透明度雕琢', [
      range('detail', '结构细节提取', 0.66, 0.1, 1, 0.01),
      range('threshold', '去雾净边阈值', 0.14, 0.02, 0.55, 0.01),
      range('minFade', '留白区轻压度', 0.22, 0.04, 1, 0.02),
      range('breathRadius', '焦点高密半径', 0.46, 0.12, 1.2, 0.02),
      range('focusX', '结构焦点 X', 0.52, 0, 1, 0.01),
      range('focusY', '结构焦点 Y', 0.46, 0, 1, 0.01),
      select('bg', '场域底板', 'paper', [['paper', '冷瓷白纸场'], ['clear', '纯透明线稿']]),
      select('ticks', '测绘坐标刻线', '1', [['1', '附十字标尺'], ['0', '纯线稿']]),
      color('ink', '技术线墨色', '#182232'),
      color('paper', '冷瓷纸底色', '#F3F5F8')
    ], (ctx, w, h, p) => {
      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      const n = w * h;
      const luma = new Float32Array(n);
      for (let i = 0, p4 = 0; i < n; i++, p4 += 4) {
        luma[i] = (0.299 * d[p4] + 0.587 * d[p4 + 1] + 0.114 * d[p4 + 2]) / 255;
      }

      // Multi-scale DoG + Sobel structural gradient (suppresses flat shading fog, keeps crisp architectural & figure lines)
      const blurFine = a36BoxBlur1D(luma, w, h, 1);
      const blurBroad = a36BoxBlur1D(blurFine, w, h, Math.max(2, Math.round(Math.max(w, h) / 280)));

      const [ir, ig, ib] = hex2rgb(p.ink || '#182232');
      const [pr, pg, pb] = hex2rgb(p.paper || '#F3F5F8');
      const isClear = p.bg === 'clear';
      const detail = clamp(p.detail ?? 0.66, 0.1, 1);
      const thr = clamp(p.threshold ?? 0.14, 0.02, 0.55);
      const minFade = clamp(p.minFade ?? 0.22, 0.04, 1);
      const fxX = p.focusX ?? 0.52, fxY = p.focusY ?? 0.46;
      const bRad = Math.max(0.1, p.breathRadius ?? 0.46);
      const short = Math.max(1, Math.min(w, h));
      const sxScale = w / short, syScale = h / short;

      for (let y = 0; y < h; y++) {
        const ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
        const uy = (y + 0.5) / h;
        for (let x = 0; x < w; x++) {
          const i = y * w + x, p4 = i * 4;
          const srcAlpha = d[p4 + 3];
          if (srcAlpha === 0) continue;
          const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);

          // Sobel magnitude
          const gx =
            -blurFine[ym * w + xm] + blurFine[ym * w + xp] +
            -2 * blurFine[y * w + xm] + 2 * blurFine[y * w + xp] +
            -blurFine[yp * w + xm] + blurFine[yp * w + xp];
          const gy =
            -blurFine[ym * w + xm] - 2 * blurFine[ym * w + x] - blurFine[ym * w + xp] +
            blurFine[yp * w + xm] + 2 * blurFine[yp * w + x] + blurFine[yp * w + xp];
          const sobel = Math.hypot(gx, gy) * 0.34;

          // Dark ridge DoG response (catches fine lineart strokes cleanly)
          const dog = Math.max(0, blurBroad[i] - luma[i]) * 2.6;
          const rawEdge = sobel * (0.55 + 0.45 * detail) + dog * (0.35 + 0.85 * detail);
          let inkStrength = a36Smooth(thr * 0.55, thr + (1.08 - detail) * 0.38, rawEdge);

          // Spatial breathing density sculpting: near focal point = 88% crisp structural ink; outer negative space = minFade silver-gray
          const ux = (x + 0.5) / w;
          const dist = Math.hypot((ux - fxX) * sxScale, (uy - fxY) * syScale);
          const focusEnv = 1 - a36Smooth(bRad * 0.32, bRad * 1.15, dist);
          const breathWeight = minFade + (0.94 - minFade) * focusEnv;
          inkStrength = clamp(inkStrength * breathWeight, 0, 1);

          if (isClear) {
            d[p4] = ir; d[p4 + 1] = ig; d[p4 + 2] = ib;
            d[p4 + 3] = Math.round(inkStrength * (srcAlpha / 255) * 255);
          } else {
            d[p4] = Math.round(pr + (ir - pr) * inkStrength);
            d[p4 + 1] = Math.round(pg + (ig - pg) * inkStrength);
            d[p4 + 2] = Math.round(pb + (ib - pb) * inkStrength);
            d[p4 + 3] = srcAlpha;
          }
        }
      }
      ctx.putImageData(frame, 0, 0);

      // Subtle architectural coordinate datum ticks & hairlines
      if (p.ticks !== '0') {
        const lw = Math.max(0.75, short * 0.0011);
        const crossR = Math.max(4, short * 0.009);
        ctx.save();
        ctx.strokeStyle = a10Rgba(p.ink || '#182232', 0.24);
        ctx.lineWidth = lw;
        for (const gx of [0.16, 0.50, 0.84]) {
          for (const gy of [0.16, 0.50, 0.84]) {
            const cx = Math.round(w * gx) + 0.5, cy = Math.round(h * gy) + 0.5;
            ctx.beginPath();
            ctx.moveTo(cx - crossR, cy); ctx.lineTo(cx + crossR, cy);
            ctx.moveTo(cx, cy - crossR); ctx.lineTo(cx, cy + crossR);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    },
    '<rect width="52" height="38" fill="#f3f5f8"/><path d="M6 31L20 11l11 13 8-9 7 16" fill="none" stroke="#182232" stroke-width="1.3"/><path d="M8 14h12M34 9h11M11 26h28" stroke="#182232" stroke-width=".7" opacity=".35"/><path d="M40 16v6m-3-3h6" stroke="#182232" stroke-width=".9" opacity=".5"/>'
  );

  /* 7. specimentag · 三段缓冲档案票签 (layout · A · layer · dict: rudnick-trance-pass) */
  fx('specimentag', 'layout', '三段缓冲档案票签', 'ARCHIVE SPECIMEN TAG', 'rudnick-trance-pass',
    '高真实感纯平面预制票据零件：严格遵循「副券撞色锚点区 + 高留白细网格档案区 + 精密条码打孔区」三段呼吸缓冲，配双重阴影即刻落纸生根', [
      range('w', '票签宽度', 0.54, 0.16, 0.96, 0.005),
      range('h', '票签高度', 0.22, 0.07, 0.82, 0.005),
      select('style', '裁切造型', 'ticket', [['ticket', '打孔副券票'], ['chamfer', '切角工业牌'], ['thermal', '瑞士热敏签']]),
      select('axis', '分栏朝向', 'h', [['h', '横向三段'], ['v', '竖向三段']]),
      range('x', '中心位置 X', 0.50, 0, 1, 0.005),
      range('y', '中心位置 Y', 0.50, 0, 1, 0.005),
      text('code', '副券大编号', 'A-36'),
      text('header', '档案主栏头', 'FORM INDEX // SPECIMEN RECORD'),
      text('meta', '网格字段 (| 分隔)', 'CLASS : ARCHIVE-IV | SCALE : 1:1 NATIVE | AXIS : 128 DEG | STATUS : VERIFIED'),
      color('paper', '票纸底色', '#F4F1E8'),
      color('ink', '印墨字色', '#141923'),
      color('accent', '副券锚点色', '#E23B2E')
    ], (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      const cw = Math.max(48, w * (p.w ?? 0.54));
      const ch = Math.max(32, h * (p.h ?? 0.22));
      const x0 = (p.x ?? 0.5) * w - cw * 0.5;
      const y0 = (p.y ?? 0.5) * h - ch * 0.5;
      const short = Math.min(cw, ch);
      const horiz = p.axis !== 'v';
      const style = p.style || 'ticket';
      const notch = Math.max(4, short * 0.085);

      const traceTicketOutline = () => {
        ctx.beginPath();
        if (style === 'chamfer') {
          ctx.moveTo(x0 + notch, y0);
          ctx.lineTo(x0 + cw - notch, y0);
          ctx.lineTo(x0 + cw, y0 + notch);
          ctx.lineTo(x0 + cw, y0 + ch - notch);
          ctx.lineTo(x0 + cw - notch, y0 + ch);
          ctx.lineTo(x0 + notch, y0 + ch);
          ctx.lineTo(x0, y0 + ch - notch);
          ctx.lineTo(x0, y0 + notch);
          ctx.closePath();
        } else {
          ctx.roundRect(x0, y0, cw, ch, style === 'thermal' ? Math.max(2, short * 0.03) : 2);
        }
      };

      ctx.save();
      traceTicketOutline();
      ctx.fillStyle = p.paper || '#F4F1E8';
      ctx.fill();
      ctx.clip();

      // Zone 1: Color anchor stub (22% span)
      const stubSpan = horiz ? cw * 0.23 : ch * 0.24;
      ctx.fillStyle = p.accent || '#E23B2E';
      if (horiz) ctx.fillRect(x0, y0, stubSpan, ch);
      else ctx.fillRect(x0, y0, cw, stubSpan);

      const mono = '"JetBrains Mono","Cascadia Mono",Consolas,monospace';
      const sans = '"Segoe UI","Microsoft YaHei",Arial,sans-serif';
      const ink = p.ink || '#141923';
      const paperHex = p.paper || '#F4F1E8';

      // Zone 1 text (reversed-out clean code anchor)
      ctx.fillStyle = paperHex;
      const codeSize = clamp(horiz ? Math.min(stubSpan * 0.34, ch * 0.30) : Math.min(cw * 0.22, stubSpan * 0.46), 8, 96);
      ctx.font = '800 ' + codeSize.toFixed(1) + 'px ' + mono;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (horiz) {
        ctx.fillText(String(p.code || 'A-36').slice(0, 8), x0 + stubSpan * 0.5, y0 + ch * 0.46);
        ctx.font = '600 ' + Math.max(6, codeSize * 0.34).toFixed(1) + 'px ' + mono;
        ctx.fillText('LOT // 01', x0 + stubSpan * 0.5, y0 + ch * 0.74);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(String(p.code || 'A-36').slice(0, 10), x0 + cw * 0.07, y0 + stubSpan * 0.52);
      }

      // Zone 2 (High-whitespace fine hair-grid archive zone) & Zone 3 (Precision vector barcode)
      const pairs = String(p.meta || '').split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
      const hairLw = Math.max(0.75, short * 0.008);
      ctx.strokeStyle = a10Rgba(ink, 0.22);
      ctx.lineWidth = hairLw;

      if (horiz) {
        const barW = cw * 0.17;
        const bodyX = x0 + stubSpan, bodyW = cw - stubSpan - barW;
        const padX = bodyW * 0.065, padY = ch * 0.14;

        // Perforation dashed line between stub & body
        ctx.save();
        ctx.setLineDash([Math.max(2, short * 0.04), Math.max(2, short * 0.03)]);
        ctx.beginPath();
        ctx.moveTo(bodyX, y0); ctx.lineTo(bodyX, y0 + ch);
        ctx.moveTo(bodyX + bodyW, y0); ctx.lineTo(bodyX + bodyW, y0 + ch);
        ctx.stroke();
        ctx.restore();

        // Header title
        const headSize = clamp(Math.min(ch * 0.125, bodyW * 0.052), 7, 36);
        ctx.fillStyle = ink;
        ctx.font = '700 ' + headSize.toFixed(1) + 'px ' + sans;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(String(p.header || 'SPECIMEN'), bodyX + padX, y0 + padY, bodyW - padX * 2);

        // Fine 2x2 archive grid with breathing room
        const gridTop = y0 + padY + headSize * 1.75;
        const gridH = Math.max(12, y0 + ch - padY - gridTop);
        ctx.beginPath();
        ctx.moveTo(bodyX + padX, gridTop); ctx.lineTo(bodyX + bodyW - padX, gridTop);
        ctx.moveTo(bodyX + padX, gridTop + gridH * 0.5); ctx.lineTo(bodyX + bodyW - padX, gridTop + gridH * 0.5);
        ctx.moveTo(bodyX + bodyW * 0.5, gridTop); ctx.lineTo(bodyX + bodyW * 0.5, gridTop + gridH);
        ctx.stroke();

        const cellSize = clamp(Math.min(gridH * 0.24, bodyW * 0.038), 6, 22);
        ctx.font = '600 ' + cellSize.toFixed(1) + 'px ' + mono;
        ctx.textBaseline = 'middle';
        for (let i = 0; i < pairs.length; i++) {
          const cx = bodyX + padX + (i % 2) * (bodyW * 0.5 - padX * 0.5);
          const cy = gridTop + (Math.floor(i / 2) + 0.5) * (gridH * 0.5);
          ctx.fillText(pairs[i], cx + 2, cy, bodyW * 0.45);
        }

        // Zone 3: Vertical Code-128 style vector barcode
        const bx = bodyX + bodyW + barW * 0.18, bw = barW * 0.64;
        const by = y0 + ch * 0.14, bh = ch * 0.72;
        const rng = a10Seed(3607);
        let curY = by;
        ctx.fillStyle = ink;
        while (curY < by + bh - 2) {
          const barThick = Math.max(1, bh * (0.014 + rng() * 0.032));
          if (curY + barThick <= by + bh) ctx.fillRect(bx, curY, bw, barThick);
          curY += barThick + Math.max(1, bh * (0.012 + rng() * 0.025));
        }
      } else {
        // Vertical 3-zone thermal label
        const barH = ch * 0.19;
        const bodyY = y0 + stubSpan, bodyH = ch - stubSpan - barH;
        const padX = cw * 0.08;
        const headSize = clamp(Math.min(cw * 0.072, bodyH * 0.12), 7, 32);
        ctx.fillStyle = ink;
        ctx.font = '700 ' + headSize.toFixed(1) + 'px ' + sans;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(String(p.header || 'SPECIMEN'), x0 + padX, bodyY + bodyH * 0.08, cw - padX * 2);

        const listTop = bodyY + bodyH * 0.28;
        const rowH = (bodyH * 0.66) / Math.max(1, pairs.length);
        const cellSize = clamp(Math.min(rowH * 0.46, cw * 0.056), 6, 20);
        ctx.font = '600 ' + cellSize.toFixed(1) + 'px ' + mono;
        ctx.textBaseline = 'middle';
        for (let i = 0; i < pairs.length; i++) {
          const ry = listTop + i * rowH;
          ctx.beginPath();
          ctx.moveTo(x0 + padX, ry); ctx.lineTo(x0 + cw - padX, ry);
          ctx.stroke();
          ctx.fillText(pairs[i], x0 + padX, ry + rowH * 0.5, cw - padX * 2);
        }

        // Zone 3: Horizontal vector barcode
        const bx = x0 + padX, bw = cw - padX * 2;
        const by = bodyY + bodyH + barH * 0.16, bh = barH * 0.62;
        const rng = a10Seed(3607);
        let curX = bx;
        ctx.fillStyle = ink;
        while (curX < bx + bw - 2) {
          const barThick = Math.max(1, bw * (0.012 + rng() * 0.028));
          if (curX + barThick <= bx + bw) ctx.fillRect(curX, by, barThick, bh);
          curX += barThick + Math.max(1, bw * (0.010 + rng() * 0.022));
        }
      }
      ctx.restore();

      // Ticket circular punch-out notches & crisp border stroke
      ctx.save();
      if (style === 'ticket') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        if (horiz) {
          ctx.arc(x0 + stubSpan, y0, notch * 0.72, 0, Math.PI * 2);
          ctx.arc(x0 + stubSpan, y0 + ch, notch * 0.72, 0, Math.PI * 2);
        } else {
          ctx.arc(x0, y0 + stubSpan, notch * 0.72, 0, Math.PI * 2);
          ctx.arc(x0 + cw, y0 + stubSpan, notch * 0.72, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      traceTicketOutline();
      ctx.strokeStyle = a10Rgba(ink, 0.48);
      ctx.lineWidth = Math.max(1, short * 0.011);
      ctx.stroke();
      ctx.restore();
    },
    '<rect width="52" height="38" fill="#1b212b"/><rect x="4" y="9" width="44" height="20" rx="1.5" fill="#f4f1e8"/><rect x="4" y="9" width="11" height="20" fill="#e23b2e"/><path d="M18 14h18M18 19h18M18 24h14" stroke="#141923" stroke-width="1.2" opacity=".65"/><path d="M40 12v14m2.5-14v14m2-14v14" stroke="#141923" stroke-width="1.1"/>',
    { noSrc: true }
  );

  /* 8. inkwear · 斑驳咬纹磨损 (mask · A · filter · dict: topic-drme-night-land) */
  fx('inkwear', 'mask', '斑驳咬纹磨损', 'BLEND-IF INK DISTRESS', 'topic-drme-night-land',
    '基于 Blend-If 亮度阈值的木刻/印章干滚筒斑驳磨损：破除矢量字标、印章与色块的数码塑料味，让残缺墨迹自然咬进底层纸纤维或真镂空透底', [
      range('amount', '斑驳剥蚀度', 0.54, 0, 1, 0.01),
      select('mode', '磨损工艺', 'paper', [['paper', '印纸残墨 (露纸白)'], ['erode', '镂空透底 (镂穿墨层)'], ['speckle', '干墨飞白碎点']]),
      range('scale', '斑驳尺度', 1.15, 0.35, 3.5, 0.05),
      range('lumaHigh', '亮部保护点', 0.82, 0.25, 1.0, 0.01),
      range('streak', '滚筒拉丝感', 0.32, 0, 1, 0.02),
      color('paperInk', '残墨底纸色', '#F2EEE4'),
      range('seed', '磨损种子', 36, 1, 999, 1)
    ], (ctx, w, h, p) => {
      const amt = clamp(p.amount ?? 0.54, 0, 1);
      if (amt <= 0.002) return;

      // Build deterministic multi-octave value noise field (128x128 bilinearly sampled + fine hash)
      const G = 128;
      const rng = a10Seed(Math.round(p.seed || 36) * 733 + 41);
      const baseGrid = new Float32Array(G * G);
      for (let i = 0; i < G * G; i++) baseGrid[i] = rng();
      const coarse = a36BoxBlur1D(baseGrid, G, G, 4);
      const med = a36BoxBlur1D(baseGrid, G, G, 1);
      for (let i = 0; i < G * G; i++) {
        coarse[i] = clamp(0.5 + (coarse[i] - 0.5) * 3.6, 0, 1);
        med[i] = clamp(0.5 + (med[i] - 0.5) * 2.2, 0, 1);
      }

      const frame = ctx.getImageData(0, 0, w, h);
      const d = frame.data;
      const resScale = Math.max(0.4, (Math.max(w, h) / 960) * (p.scale ?? 1.15));
      const streak = clamp(p.streak ?? 0.32, 0, 1);
      const freqX = (1 / (7.5 * resScale)) * (1 - streak * 0.65);
      const freqY = (1 / (7.5 * resScale)) * (1 + streak * 0.85);
      const lumaHigh = clamp(p.lumaHigh ?? 0.82, 0.25, 1);
      const mode = p.mode || 'erode';
      const [pr, pg, pb] = hex2rgb(p.paperInk || '#F2EEE4');

      const sampleGrid = (buf, fxC, fyC) => {
        const x0 = ((Math.floor(fxC) % G) + G) % G, y0 = ((Math.floor(fyC) % G) + G) % G;
        const x1 = (x0 + 1) & 127, y1 = (y0 + 1) & 127;
        const tx = fxC - Math.floor(fxC), ty = fyC - Math.floor(fyC);
        const a = buf[y0 * G + x0] * (1 - tx) + buf[y0 * G + x1] * tx;
        const b = buf[y1 * G + x0] * (1 - tx) + buf[y1 * G + x1] * tx;
        return a * (1 - ty) + b * ty;
      };

      const cutThr = 0.96 - amt * 0.52;

      for (let y = 0; y < h; y++) {
        const fy = y * freqY;
        for (let x = 0; x < w; x++) {
          const p4 = (y * w + x) * 4;
          if (d[p4 + 3] === 0) continue;
          const fxC = x * freqX;
          const n1 = sampleGrid(coarse, fxC * 0.38, fy * 0.38);
          const n2 = sampleGrid(med, fxC * 1.15 + 31.7, fy * 1.15 + 17.3);
          const fine = baseGrid[((y & 127) << 7) + (x & 127)];
          const mottle = n1 * 0.54 + n2 * 0.32 + fine * 0.14;

          const lum = (0.299 * d[p4] + 0.587 * d[p4 + 1] + 0.114 * d[p4 + 2]) / 255;
          // Blend-If style protection: affects dark/saturated ink strongly, fades out smoothly near bright paper highlights
          const inkMask = 1 - a36Smooth(lumaHigh - 0.22, lumaHigh, lum);
          const wear = a36Smooth(cutThr - 0.055, cutThr + 0.065, mottle) * (mode === 'speckle' ? 1 : (0.35 + 0.65 * inkMask));
          if (wear <= 0.005) continue;

          if (mode === 'erode') {
            d[p4 + 3] = Math.round(d[p4 + 3] * (1 - wear * 0.94));
          } else if (mode === 'paper') {
            d[p4] = Math.round(d[p4] + (pr - d[p4]) * wear);
            d[p4 + 1] = Math.round(d[p4 + 1] + (pg - d[p4 + 1]) * wear);
            d[p4 + 2] = Math.round(d[p4 + 2] + (pb - d[p4 + 2]) * wear);
          } else {
            // Dry-ink dark speckle bite
            const sp = wear * 0.82;
            d[p4] = Math.round(d[p4] * (1 - sp * 0.72));
            d[p4 + 1] = Math.round(d[p4 + 1] * (1 - sp * 0.72));
            d[p4 + 2] = Math.round(d[p4 + 2] * (1 - sp * 0.72));
          }
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    '<rect width="52" height="38" fill="#f1ece1"/><rect x="8" y="8" width="36" height="22" rx="2" fill="#c83228"/><circle cx="15" cy="14" r="2.2" fill="#f1ece1"/><circle cx="33" cy="22" r="3" fill="#f1ece1"/><circle cx="24" cy="12" r="1.5" fill="#f1ece1"/><circle cx="39" cy="14" r="1.8" fill="#f1ece1"/><path d="M11 25l8-3-5 5z" fill="#f1ece1"/>',
    { carvesAlpha: true }
  );

  /* 9. acrylicframe · 亚克力折射封套 (digit · B · filter/layer · dict: castro-new-rave-metal) */
  fx('acrylicframe', 'digit', '亚克力折射封套', 'REFRACTIVE ACRYLIC SLEEVE', 'castro-new-rave-metal',
    '内部 100% 澄澈透明不糊脸，仅在 6～18px 外扩切角厚度壁内产生物理像素折射、色散、斜切高光反光带与明亮折射焦散线', [
      range('wall', '折射厚壁宽', 0.068, 0.015, 0.24, 0.005),
      select('shape', '封套倒角', 'chamfer', [['chamfer', '工业45°切角'], ['round', '圆润厚亚克力'], ['rect', '直角标本盒']]),
      range('refract', '边缘折射位移', 14, 0, 42, 0.5, ' px'),
      range('gloss', '斜切反光带', 0.44, 0, 1, 0.02),
      range('caustic', '焦散亮边线', 0.72, 0, 1, 0.02),
      range('x', '封套中心 X', 0.50, 0, 1, 0.005),
      range('y', '封套中心 Y', 0.50, 0, 1, 0.005),
      range('w', '封套外宽', 0.84, 0.15, 1, 0.005),
      range('h', '封套外高', 0.84, 0.15, 1, 0.005),
      color('glassColor', '冰透染色', '#DCEEFF')
    ], (ctx, w, h, p) => {
      const origImg = ctx.getImageData(0, 0, w, h);
      const src = origImg.data;
      const outImg = ctx.createImageData(w, h);
      outImg.data.set(src);
      const dst = outImg.data;

      const short = Math.min(w, h);
      const fw = Math.max(16, w * (p.w ?? 0.84));
      const fh = Math.max(16, h * (p.h ?? 0.84));
      const cx = w * (p.x ?? 0.5), cy = h * (p.y ?? 0.5);
      const hx = fw * 0.5, hy = fh * 0.5;
      const wallPx = Math.max(3, short * (p.wall ?? 0.068));
      const shape = p.shape || 'chamfer';
      const corner = shape === 'rect' ? 0 : Math.min(hx, hy) * 0.14;
      const refractPx = p.refract ?? 14;
      const [gr, gg, gb] = hex2rgb(p.glassColor || '#DCEEFF');

      // Signed distance to box / chamfered-box / rounded-box boundary (sdf <= 0 inside outer perimeter)
      const evalSdf = (dx, dy) => {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if (shape === 'round' && corner > 0) {
          const qx = Math.max(ax - (hx - corner), 0);
          const qy = Math.max(ay - (hy - corner), 0);
          return Math.hypot(qx, qy) + Math.min(Math.max(ax - (hx - corner), ay - (hy - corner)), 0) - corner;
        }
        if (shape === 'chamfer' && corner > 0) {
          const dRect = Math.max(ax - hx, ay - hy);
          const dCham = (ax + ay - (hx + hy - corner * 1.15)) * Math.SQRT1_2;
          return Math.max(dRect, dCham);
        }
        return Math.max(ax - hx, ay - hy);
      };

      const xMin = Math.max(0, Math.floor(cx - hx - 2)), xMax = Math.min(w - 1, Math.ceil(cx + hx + 2));
      const yMin = Math.max(0, Math.floor(cy - hy - 2)), yMax = Math.min(h - 1, Math.ceil(cy + hy + 2));

      for (let y = yMin; y <= yMax; y++) {
        const dy = y - cy;
        for (let x = xMin; x <= xMax; x++) {
          const dx = x - cx;
          const sdf = evalSdf(dx, dy);
          if (sdf > 0) continue; // Outside sleeve

          const depth = -sdf; // 0 at outer rim, wallPx at inner window boundary
          const idx = (y * w + x) * 4;

          if (depth < wallPx) {
            // Inside the thick refractive acrylic bevel wall!
            const u = depth / wallPx; // 0..1 across wall thickness
            const bevelProfile = Math.sin(u * Math.PI); // peaks mid-wall
            const nLen = Math.hypot(dx / Math.max(1, hx), dy / Math.max(1, hy)) || 1;
            const nx = (dx / Math.max(1, hx)) / nLen;
            const ny = (dy / Math.max(1, hy)) / nLen;

            // Refracted chromatic sampling (R/G/B slightly dispersed across glass thickness)
            const shift = refractPx * bevelProfile;
            const sxR = clamp(Math.round(x - nx * shift * 1.14), 0, w - 1);
            const syR = clamp(Math.round(y - ny * shift * 1.14), 0, h - 1);
            const sxG = clamp(Math.round(x - nx * shift), 0, w - 1);
            const syG = clamp(Math.round(y - ny * shift), 0, h - 1);
            const sxB = clamp(Math.round(x - nx * shift * 0.86), 0, w - 1);
            const syB = clamp(Math.round(y - ny * shift * 0.86), 0, h - 1);

            let r = src[(syR * w + sxR) * 4];
            let g = src[(syG * w + sxG) * 4 + 1];
            let b = src[(syB * w + sxB) * 4 + 2];
            const baseA = Math.max(src[idx + 3], 215);

            // Subtle ice-acrylic tint + top-left lit bevel / bottom-right caustic line
            const tintAmt = 0.22 * bevelProfile;
            r = r + (gr - r) * tintAmt;
            g = g + (gg - g) * tintAmt;
            b = b + (gb - b) * tintAmt;

            const rimEdge = Math.exp(-Math.pow((u - 0.08) / 0.09, 2)) + Math.exp(-Math.pow((u - 0.92) / 0.08, 2)) * 0.85;
            const causticBoost = (p.caustic ?? 0.72) * rimEdge * (0.45 + 0.55 * clamp((-nx * 0.6 - ny * 0.8) * 0.5 + 0.5, 0, 1));
            r = r + (255 - r) * clamp(causticBoost * 0.72, 0, 0.92);
            g = g + (255 - g) * clamp(causticBoost * 0.75, 0, 0.92);
            b = b + (255 - b) * clamp(causticBoost * 0.82, 0, 0.95);

            dst[idx] = clamp(Math.round(r), 0, 255);
            dst[idx + 1] = clamp(Math.round(g), 0, 255);
            dst[idx + 2] = clamp(Math.round(b), 0, 255);
            dst[idx + 3] = baseA;
          }
        }
      }
      ctx.putImageData(outImg, 0, 0);

      // Diagonal crisp specular reflection sheen band (clipped inside sleeve, very subtle over interior so face stays crystal sharp!)
      const gloss = clamp(p.gloss ?? 0.44, 0, 1);
      if (gloss > 0.01) {
        ctx.save();
        ctx.beginPath();
        if (shape === 'chamfer' && corner > 0) {
          const x0 = cx - hx, y0 = cy - hy;
          ctx.moveTo(x0 + corner, y0);
          ctx.lineTo(x0 + fw - corner, y0);
          ctx.lineTo(x0 + fw, y0 + corner);
          ctx.lineTo(x0 + fw, y0 + fh - corner);
          ctx.lineTo(x0 + fw - corner, y0 + fh);
          ctx.lineTo(x0 + corner, y0 + fh);
          ctx.lineTo(x0, y0 + fh - corner);
          ctx.lineTo(x0, y0 + corner);
          ctx.closePath();
        } else if (shape === 'round' && corner > 0) {
          ctx.roundRect(cx - hx, cy - hy, fw, fh, corner);
        } else {
          ctx.rect(cx - hx, cy - hy, fw, fh);
        }
        ctx.clip();

        const g = ctx.createLinearGradient(cx - hx, cy - hy, cx + hx * 0.6, cy + hy * 0.4);
        g.addColorStop(0.0, 'rgba(255,255,255,0)');
        g.addColorStop(0.24, 'rgba(255,255,255,0)');
        g.addColorStop(0.29, 'rgba(255,255,255,' + (gloss * 0.22).toFixed(3) + ')');
        g.addColorStop(0.35, 'rgba(255,255,255,' + (gloss * 0.08).toFixed(3) + ')');
        g.addColorStop(0.38, 'rgba(255,255,255,0)');
        g.addColorStop(1.0, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - hx, cy - hy, fw, fh);
        ctx.restore();
      }
    },
    '<rect width="52" height="38" fill="#1e2a3a"/><polygon points="10,5 42,5 47,10 47,28 42,33 10,33 5,28 5,10" fill="none" stroke="#d9eeff" stroke-width="3.5" opacity=".75"/><polygon points="10,5 42,5 47,10 47,28 42,33 10,33 5,28 5,10" fill="none" stroke="#ffffff" stroke-width="1"/><path d="M12 8l10 22" stroke="#ffffff" stroke-width="2" opacity=".35"/>'
  );

  /* 10. guidearrow · 共轴穿插导视箭 (basic · B · layer · dict: diagonal-axis) */
  fx('guidearrow', 'basic', '共轴穿插导视箭', 'COAXIAL VECTOR GUIDE', 'diagonal-axis',
    '纯哑光构成主义硬边导视箭/双折标/测绘跨距线：内置 <0.01px 数学共轴遮挡断口 (gapStart..gapEnd)，单层直出「穿人背→钻出袖口」物理穿插', [
      range('thick', '箭杆粗细', 0.018, 0.002, 0.25, 0.001),
      select('style', '导视造型', 'arrow', [['arrow', '刻槽构成大箭'], ['chevron', '动能阵列折箭'], ['measure', '工程共轴测距']]),
      range('x1', '起点 X', 0.12, -0.2, 1.2, 0.005),
      range('y1', '起点 Y', 0.80, -0.2, 1.2, 0.005),
      range('x2', '指向终点 X', 0.88, -0.2, 1.2, 0.005),
      range('y2', '指向终点 Y', 0.20, -0.2, 1.2, 0.005),
      range('headSize', '箭头翼展', 3.4, 1.5, 7.5, 0.1),
      range('gapStart', '穿人断口起', 0.36, 0, 1, 0.01),
      range('gapEnd', '穿人断口止', 0.58, 0, 1, 0.01),
      select('notch', '机械刻槽与刻度', '1', [['1', '带构成刻槽'], ['0', '极简纯块']]),
      text('label', '轴上微标注', 'AXIS // +38.4'),
      color('color', '主箭体色', '#E62420'),
      color('accent', '刻度副色', '#14161D')
    ], (ctx, w, h, p) => {
      ctx.clearRect(0, 0, w, h);
      const ax = (p.x1 ?? 0.12) * w, ay = (p.y1 ?? 0.80) * h;
      const bx = (p.x2 ?? 0.88) * w, by = (p.y2 ?? 0.20) * h;
      const dx = bx - ax, dy = by - ay;
      const len = Math.hypot(dx, dy);
      if (len < 4) return;

      const short = Math.min(w, h);
      const thick = Math.max(2, short * (p.thick ?? 0.018));
      const ang = Math.atan2(dy, dx);
      let g0 = clamp(p.gapStart ?? 0.36, 0, 1), g1 = clamp(p.gapEnd ?? 0.58, 0, 1);
      if (g0 > g1) { const t = g0; g0 = g1; g1 = t; }
      const hasGap = (g1 - g0) > 0.008;
      const headLen = Math.min(len * 0.38, thick * (p.headSize ?? 3.4));
      const shaftEnd = p.style === 'arrow' ? Math.max(0, len - headLen * 0.68) : len;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);

      const mainCol = p.color || '#E62420';
      const subCol = p.accent || '#14161D';
      const style = p.style || 'arrow';

      const drawSegment = (s0, s1) => {
        if (s1 - s0 <= 1) return;
        ctx.fillStyle = mainCol;
        if (style === 'chevron') {
          const pitch = Math.max(thick * 1.45, short * 0.032);
          const wing = thick * (p.headSize ?? 3.4) * 0.48;
          for (let pos = s0 + pitch * 0.5; pos <= s1 - pitch * 0.2; pos += pitch) {
            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos - wing * 0.85, -wing);
            ctx.lineTo(pos - wing * 0.85 - thick * 0.8, -wing);
            ctx.lineTo(pos - thick * 0.8, 0);
            ctx.lineTo(pos - wing * 0.85 - thick * 0.8, wing);
            ctx.lineTo(pos - wing * 0.85, wing);
            ctx.closePath();
            ctx.fill();
          }
        } else {
          const barH = style === 'measure' ? Math.max(1.5, thick * 0.36) : thick;
          ctx.fillRect(s0, -barH * 0.5, s1 - s0, barH);
          // Constructivist milled notch cutouts (pure matte geometric notch, zero cheesy gradient!)
          if (p.notch !== '0' && (s1 - s0) > barH * 3.2 && style === 'arrow') {
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            const nw = barH * 0.42;
            const nm = s0 + (s1 - s0) * 0.32;
            ctx.beginPath();
            ctx.moveTo(nm, -barH * 0.55);
            ctx.lineTo(nm + nw, -barH * 0.55);
            ctx.lineTo(nm + nw * 0.4, 0);
            ctx.lineTo(nm - nw * 0.6, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      };

      const cut0 = g0 * len, cut1 = g1 * len;
      if (!hasGap) {
        drawSegment(0, shaftEnd);
      } else {
        drawSegment(0, Math.min(shaftEnd, cut0));
        drawSegment(Math.max(0, cut1), shaftEnd);
        // Clean coaxial terminal caps at occlusion break
        if (p.notch !== '0') {
          ctx.fillStyle = subCol;
          const capW = Math.max(1.5, thick * 0.22);
          if (cut0 > capW * 2 && cut0 < shaftEnd) ctx.fillRect(cut0 - capW, -thick * 0.72, capW, thick * 1.44);
          if (cut1 < shaftEnd - capW * 2) ctx.fillRect(cut1, -thick * 0.72, capW, thick * 1.44);
        }
      }

      // Arrowhead / Measure end datum ticks
      if (style === 'arrow') {
        const wing = headLen * 0.74;
        ctx.fillStyle = mainCol;
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(len - headLen, -wing);
        ctx.lineTo(len - headLen * 0.68, 0);
        ctx.lineTo(len - headLen, wing);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'measure') {
        const endH = Math.max(6, thick * 1.8);
        const capW = Math.max(1.5, thick * 0.34);
        ctx.fillStyle = mainCol;
        ctx.fillRect(0, -endH * 0.5, capW, endH);
        ctx.fillRect(len - capW, -endH * 0.5, capW, endH);
      }

      // Precision ruler ticks & micro-callout label along ray
      if (p.notch !== '0') {
        const tickStep = Math.max(16, short * 0.055);
        ctx.fillStyle = subCol;
        for (let pos = tickStep; pos < shaftEnd - tickStep * 0.5; pos += tickStep) {
          if (hasGap && pos >= cut0 - 4 && pos <= cut1 + 4) continue;
          ctx.fillRect(pos, thick * 0.72, Math.max(1, thick * 0.14), thick * 0.52);
        }
      }
      const lbl = String(p.label || '').trim();
      if (lbl) {
        const fSize = clamp(Math.max(8, thick * 0.85), 8, 28);
        ctx.font = '700 ' + fSize.toFixed(1) + 'px "JetBrains Mono","Cascadia Mono",Consolas,monospace';
        ctx.fillStyle = subCol;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        const lx = hasGap && cut0 > fSize * 4 ? Math.max(4, cut0 * 0.18) : Math.max(4, len * 0.08);
        ctx.fillText(lbl, lx, -thick * 0.78);
      }

      ctx.restore();
    },
    '<rect width="52" height="38" fill="#efece6"/><path d="M7 31L20 21M30 14L43 5" stroke="#e62420" stroke-width="3.6"/><polygon points="46,3 37,5 41,12" fill="#e62420"/><rect x="19" y="19" width="2" height="6" transform="rotate(-36 20 22)" fill="#14161d"/><rect x="29" y="12" width="2" height="6" transform="rotate(-36 30 15)" fill="#14161d"/>',
    { noSrc: true }
  );
}
