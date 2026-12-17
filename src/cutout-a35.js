/* A35: Zero-dependency border-connected flood-fill transparent cutout with feathering, color decontamination & WeakMap caching. */
const A35_CUTOUT_MODES = ['none', 'flood-white', 'flood-corner', 'chroma'];
const a35CutoutCache = new WeakMap();
let a35ActiveLayerRef = null;

function a35HasCutout(spec) {
  return !!(spec && typeof spec === 'object' && typeof spec.mode === 'string' &&
    spec.mode !== 'none' && A35_CUTOUT_MODES.includes(spec.mode));
}

function a35NormalizeCutout(spec) {
  if (!a35HasCutout(spec)) return null;
  const out = {
    mode: spec.mode,
    tolerance: clamp(Number.isFinite(spec.tolerance) ? Math.round(spec.tolerance * 100) / 100 : 24, 0, 80),
    feather: clamp(Number.isFinite(spec.feather) ? Math.round(spec.feather * 100) / 100 : 1.5, 0, 6),
    decontaminate: clamp(Number.isFinite(spec.decontaminate) ? Math.round(spec.decontaminate * 1000) / 1000 : 0.85, 0, 1)
  };
  if (spec.innerHoles === true) out.innerHoles = true;
  if (spec.mode === 'chroma' && typeof spec.color === 'string' && /^#[a-f\d]{6}$/i.test(spec.color)) {
    out.color = spec.color.toLowerCase();
  }
  return out;
}

function a35SampleBorderBg(data, sw, sh) {
  const patches = [];
  const bw = Math.min(5, sw), bh = Math.min(5, sh);
  const origins = [
    [0, 0],
    [Math.max(0, sw - bw), 0],
    [0, Math.max(0, sh - bh)],
    [Math.max(0, sw - bw), Math.max(0, sh - bh)],
    [Math.max(0, (sw - bw) >> 1), 0],
    [0, Math.max(0, (sh - bh) >> 1)],
    [Math.max(0, sw - bw), Math.max(0, (sh - bh) >> 1)]
  ];
  for (const [ox, oy] of origins) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let dy = 0; dy < bh; dy++) {
      for (let dx = 0; dx < bw; dx++) {
        const idx = ((oy + dy) * sw + (ox + dx)) * 4;
        if (data[idx + 3] < 32) continue;
        r += data[idx]; g += data[idx + 1]; b += data[idx + 2]; n++;
      }
    }
    if (n > 0) patches.push([r / n, g / n, b / n]);
  }
  if (!patches.length) return [255, 255, 255];
  // Choose the patch with the smallest sum of distances to its 3 closest peers (robust to 1-2 occluded corners).
  let best = patches[0], bestScore = Infinity;
  for (let i = 0; i < patches.length; i++) {
    const dists = [];
    for (let j = 0; j < patches.length; j++) {
      if (i === j) continue;
      const dr = patches[i][0] - patches[j][0];
      const dg = patches[i][1] - patches[j][1];
      const db = patches[i][2] - patches[j][2];
      dists.push(Math.hypot(dr, dg, db));
    }
    dists.sort((a, b) => a - b);
    const score = dists.slice(0, Math.min(3, dists.length)).reduce((s, v) => s + v, 0);
    if (score < bestScore) { bestScore = score; best = patches[i]; }
  }
  return [Math.round(best[0]), Math.round(best[1]), Math.round(best[2])];
}

function a35BlurAlphaSeparable(src, sw, sh, radius) {
  const r = Math.max(1, Math.round(radius));
  const N = sw * sh;
  const tmp = new Float32Array(N);
  const dst = new Float32Array(N);
  const win = 2 * r + 1;
  // Horizontal pass
  for (let y = 0; y < sh; y++) {
    const row = y * sw;
    let sum = src[row] * (r + 1);
    for (let x = 1; x <= r; x++) sum += src[row + Math.min(sw - 1, x)];
    for (let x = 0; x < sw; x++) {
      tmp[row + x] = sum / win;
      const left = Math.max(0, x - r);
      const right = Math.min(sw - 1, x + r + 1);
      sum += src[row + right] - src[row + left];
    }
  }
  // Vertical pass
  for (let x = 0; x < sw; x++) {
    let sum = tmp[x] * (r + 1);
    for (let y = 1; y <= r; y++) sum += tmp[Math.min(sh - 1, y) * sw + x];
    for (let y = 0; y < sh; y++) {
      dst[y * sw + x] = sum / win;
      const top = Math.max(0, y - r);
      const bot = Math.min(sh - 1, y + r + 1);
      sum += tmp[bot * sw + x] - tmp[top * sw + x];
    }
  }
  return dst;
}

function a35ComputeCutoutCanvas(source, norm) {
  const sw = source.naturalWidth || source.width;
  const sh = source.naturalHeight || source.height;
  if (!sw || !sh) return source;

  const canvas = makeSurface(sw, sh);
  canvas.naturalWidth = sw;
  canvas.naturalHeight = sh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;
  const N = sw * sh;

  let bgR = 255, bgG = 255, bgB = 255;
  if (norm.mode === 'chroma' && norm.color) {
    [bgR, bgG, bgB] = hex2rgb(norm.color);
  } else if (norm.mode !== 'flood-white') {
    [bgR, bgG, bgB] = a35SampleBorderBg(data, sw, sh);
  }

  const tol = norm.tolerance;
  const distArr = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const p = i * 4;
    const dr = data[p] - bgR;
    const dg = data[p + 1] - bgG;
    const db = data[p + 2] - bgB;
    const maxC = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db));
    const lumaD = Math.sqrt(0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db);
    distArr[i] = 0.65 * lumaD + 0.35 * maxC;
  }

  // bgMask: 1 = removed background, 0 = retained foreground
  const bgMask = new Uint8Array(N);

  if (norm.mode === 'chroma') {
    for (let i = 0; i < N; i++) {
      if (data[i * 4 + 3] === 0 || distArr[i] <= tol) bgMask[i] = 1;
    }
  } else {
    // 4-border-connected 4-neighborhood flood-fill (never jumps diagonally over 1px anime lineart!)
    const queue = new Int32Array(N);
    let head = 0, tail = 0;
    const trySeed = idx => {
      if (bgMask[idx]) return;
      if (data[idx * 4 + 3] === 0 || distArr[idx] <= tol) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };
    for (let x = 0; x < sw; x++) {
      trySeed(x);
      trySeed((sh - 1) * sw + x);
    }
    for (let y = 1; y < sh - 1; y++) {
      trySeed(y * sw);
      trySeed(y * sw + (sw - 1));
    }

    const stepCap = Math.max(14, tol * 0.78);
    const easyTol = tol * 0.58;
    const canStep = (fromIdx, toIdx) => {
      const d = distArr[toIdx];
      if (d > tol) return false;
      if (d <= easyTol) return true;
      const p0 = fromIdx * 4, p1 = toIdx * 4;
      const jump = Math.max(
        Math.abs(data[p0] - data[p1]),
        Math.abs(data[p0 + 1] - data[p1 + 1]),
        Math.abs(data[p0 + 2] - data[p1 + 2])
      );
      return jump <= stepCap;
    };

    while (head < tail) {
      const cur = queue[head++];
      const x = cur % sw;
      const y = (cur - x) / sw;
      if (x > 0) {
        const nb = cur - 1;
        if (!bgMask[nb] && canStep(cur, nb)) { bgMask[nb] = 1; queue[tail++] = nb; }
      }
      if (x < sw - 1) {
        const nb = cur + 1;
        if (!bgMask[nb] && canStep(cur, nb)) { bgMask[nb] = 1; queue[tail++] = nb; }
      }
      if (y > 0) {
        const nb = cur - sw;
        if (!bgMask[nb] && canStep(cur, nb)) { bgMask[nb] = 1; queue[tail++] = nb; }
      }
      if (y < sh - 1) {
        const nb = cur + sw;
        if (!bgMask[nb] && canStep(cur, nb)) { bgMask[nb] = 1; queue[tail++] = nb; }
      }
    }

    // Optional innerHoles: ONLY remove flat background pockets enclosed >=68% by crisp contour lineart
    if (norm.innerHoles && tol > 0) {
      const pocketTol = Math.min(tol * 0.56, 13.5);
      const barrierThr = Math.max(25, tol * 1.12);
      const minArea = Math.max(24, Math.round(N * 0.00004));
      const maxArea = Math.round(N * 0.12);
      const visited = new Uint8Array(N);

      for (let start = 0; start < N; start++) {
        if (bgMask[start] || visited[start] || distArr[start] > pocketTol) continue;
        let qh = 0, qt = 0;
        visited[start] = 1;
        queue[qt++] = start;
        let borderChecks = 0, barrierHits = 0;

        while (qh < qt) {
          const cur = queue[qh++];
          const cx = cur % sw, cy = (cur - cx) / sw;
          const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
          for (let d = 0; d < 4; d++) {
            const nx = cx + dirs[d][0], ny = cy + dirs[d][1];
            if (nx < 0 || nx >= sw || ny < 0 || ny >= sh) continue;
            const nb = ny * sw + nx;
            if (bgMask[nb]) continue;
            if (distArr[nb] <= pocketTol) {
              if (!visited[nb]) { visited[nb] = 1; queue[qt++] = nb; }
            } else {
              // Step 2-3px along outward normal past anti-aliased edge onto contour stroke
              borderChecks++;
              const ox2 = clamp(cx + dirs[d][0] * 2, 0, sw - 1);
              const oy2 = clamp(cy + dirs[d][1] * 2, 0, sh - 1);
              const ox3 = clamp(cx + dirs[d][0] * 3, 0, sw - 1);
              const oy3 = clamp(cy + dirs[d][1] * 3, 0, sh - 1);
              const maxOut = Math.max(distArr[nb], distArr[oy2 * sw + ox2], distArr[oy3 * sw + ox3]);
              if (maxOut >= barrierThr) barrierHits++;
            }
          }
        }
        if (qt >= minArea && qt <= maxArea && borderChecks > 0 && (barrierHits / borderChecks) >= 0.68) {
          for (let k = 0; k < qt; k++) bgMask[queue[k]] = 1;
        }
      }
    }
  }

  // Build sub-pixel anti-aliased alpha along the background-foreground boundary
  const alphaArr = new Float32Array(N);
  const edgeBand = new Uint8Array(N);
  const aaSpan = Math.max(2, tol * 1.72);
  const aaFloor = tol * 0.28;

  for (let y = 0; y < sh; y++) {
    const row = y * sw;
    for (let x = 0; x < sw; x++) {
      const i = row + x;
      if (bgMask[i]) { alphaArr[i] = 0; continue; }
      const baseA = data[i * 4 + 3];
      if (!baseA) { alphaArr[i] = 0; continue; }
      const touches4 =
        (x > 0 && bgMask[i - 1]) ||
        (x < sw - 1 && bgMask[i + 1]) ||
        (y > 0 && bgMask[i - sw]) ||
        (y < sh - 1 && bgMask[i + sw]);
      const touchesDiag = !touches4 && (
        (x > 0 && y > 0 && bgMask[i - sw - 1]) ||
        (x < sw - 1 && y > 0 && bgMask[i - sw + 1]) ||
        (x > 0 && y < sh - 1 && bgMask[i + sw - 1]) ||
        (x < sw - 1 && y < sh - 1 && bgMask[i + sw + 1])
      );
      if (touches4 || touchesDiag) {
        edgeBand[i] = touches4 ? 2 : 1;
        if (tol > 0 && distArr[i] < tol * 2.25) {
          let t = clamp((distArr[i] - aaFloor) / aaSpan, 0.04, 1);
          t = t * t * (3 - 2 * t);
          alphaArr[i] = baseA * (touches4 ? t : (0.45 + 0.55 * t));
        } else {
          alphaArr[i] = baseA;
        }
      } else {
        alphaArr[i] = baseA;
      }
    }
  }

  // Optional inward-safe soft feather (never leaks white background halo outside silhouette; preserves 255 interior!)
  if (norm.feather > 0) {
    const rad = Math.max(1, Math.ceil(norm.feather));
    const mix = clamp(norm.feather / rad, 0, 1);
    let blurred = a35BlurAlphaSeparable(alphaArr, sw, sh, rad);
    if (norm.feather >= 2.2) blurred = a35BlurAlphaSeparable(blurred, sw, sh, Math.max(1, Math.floor(rad * 0.6)));
    const tuck = 72 * Math.min(1, norm.feather * 0.42);
    const scale = 1 / Math.max(0.35, 1 - tuck / 255);
    for (let i = 0; i < N; i++) {
      if (bgMask[i]) { alphaArr[i] = 0; continue; }
      const bVal = clamp((blurred[i] - tuck) * scale, 0, 255);
      if (bVal < alphaArr[i]) {
        alphaArr[i] = alphaArr[i] + (bVal - alphaArr[i]) * mix;
        if (alphaArr[i] < 253 && !edgeBand[i]) edgeBand[i] = 1;
      }
    }
  }

  // Color decontamination: unmix background color using true ratio against adjacent interior foreground pixel
  const decon = norm.decontaminate;
  for (let y = 0; y < sh; y++) {
    const row = y * sw;
    for (let x = 0; x < sw; x++) {
      const i = row + x;
      const p = i * 4;
      let a = Math.round(clamp(alphaArr[i], 0, 255));
      if (a <= 0) {
        data[p + 3] = 0;
        continue;
      }
      if (decon > 0 && (a < 252 || edgeBand[i])) {
        // Find crisp interior neighbor (preferring non-edge interior pixels) to measure true foreground contrast
        let bestNb = -1, bestDist = 0;
        for (let pass = 0; pass < 2 && bestNb < 0; pass++) {
          for (let dy = -2; dy <= 2; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= sh) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= sw) continue;
              const ni = ny * sw + nx;
              if (bgMask[ni]) continue;
              if (pass === 0 && (edgeBand[ni] || alphaArr[ni] < 246)) continue;
              if (pass === 1 && alphaArr[ni] < 220) continue;
              if (distArr[ni] > bestDist) {
                bestDist = distArr[ni];
                bestNb = ni * 4;
              }
            }
          }
        }

        const hasDarkerInterior = bestNb >= 0 && bestDist > distArr[i] * 1.15 && bestDist > Math.max(18, tol);
        const trueCov = hasDarkerInterior
          ? clamp(distArr[i] / bestDist, 0.06, 1)
          : (tol > 0 ? clamp(distArr[i] / Math.max(12, tol * 2.35), 0.14, 1) : (a / 255));

        if (hasDarkerInterior && edgeBand[i]) {
          const refinedA = a * (1 - decon * 0.62 * (1 - trueCov));
          a = Math.max(1, Math.round(clamp(refinedA, 0, 255)));
        }
        const aNorm = a / 255;
        const fgEst = clamp(Math.min(aNorm, trueCov), 0.10, 1);
        const bgW = (1 - fgEst) * decon;
        const inv = 1 / Math.max(0.12, 1 - bgW);
        let r = clamp((data[p] - bgW * bgR) * inv, 0, 255);
        let g = clamp((data[p + 1] - bgW * bgG) * inv, 0, 255);
        let b = clamp((data[p + 2] - bgW * bgB) * inv, 0, 255);

        if (bestNb >= 0) {
          const pull = hasDarkerInterior
            ? clamp((1 - trueCov) * 0.86 * decon, 0, 0.92)
            : (1 - aNorm) * 0.42 * decon;
          r = r + (data[bestNb] - r) * pull;
          g = g + (data[bestNb + 1] - g) * pull;
          b = b + (data[bestNb + 2] - b) * pull;
        }
        data[p] = Math.round(r);
        data[p + 1] = Math.round(g);
        data[p + 2] = Math.round(b);
      }
      data[p + 3] = a;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function a35ResolveCutout(source, spec) {
  if (!source) return source;
  const norm = a35NormalizeCutout(spec);
  if (!norm) return source;
  let perSource = a35CutoutCache.get(source);
  if (!perSource) {
    perSource = new Map();
    a35CutoutCache.set(source, perSource);
  }
  const sig = JSON.stringify(norm);
  const cached = perSource.get(sig);
  if (cached) {
    perSource.delete(sig);
    perSource.set(sig, cached);
    return cached;
  }
  const computed = a35ComputeCutoutCanvas(source, norm);
  if (perSource.size >= 4) {
    const oldestKey = perSource.keys().next().value;
    const oldCanvas = perSource.get(oldestKey);
    if (oldCanvas && oldCanvas !== source) oldCanvas.width = oldCanvas.height = 0;
    perSource.delete(oldestKey);
  }
  perSource.set(sig, computed);
  return computed;
}
