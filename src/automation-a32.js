/* A32: JSON recipe + canvas expansion + 4-piece human-editable delivery (PNG, editable HTML, comparison, recipe). */
FI.automation = (() => {
  const version = 1;
  const copy = value => JSON.parse(JSON.stringify(value));
  const ANCHORS = ['center', 'top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'];
  const FILLS = ['transparent', 'edge', 'color', 'solid-full', 'smear'];
  const FITS = ['stretch', 'cover', 'contain'];
  const CUTOUT_MODES = ['none', 'flood-white', 'flood-corner', 'chroma'];
  const RANGE_TOOLS = ['rect', 'poly', 'pen', 'brush'];

  function fields(value, allowed, path) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(path + ' 必须是对象');
    for (const key of Object.keys(value)) if (!allowed.includes(key)) throw Error(path + '.' + key + ' 未定义');
    return value;
  }
  function number(value, min, max, path) {
    if (!Number.isFinite(value) || value < min || value > max) throw Error(path + ' 需要 ' + min + '～' + max + ' 之间的数值');
    return value;
  }
  function integer(value, min, max, path) {
    if (!Number.isInteger(value) || value < min || value > max) throw Error(path + ' 需要 ' + min + '～' + max + ' 之间的整数');
    return value;
  }
  function bool(value, path) {
    if (typeof value !== 'boolean') throw Error(path + ' 需要布尔值');
    return value;
  }
  function hexColor(value, path) {
    if (typeof value !== 'string' || !/^#[a-f\d]{6}$/i.test(value)) throw Error(path + ' 需要 #RRGGBB');
    return value;
  }
  function definition(key) {
    if (typeof key !== 'string' || !Object.hasOwn(EFFECTS, key)) throw Error('未知效果 ' + String(key));
    return EFFECTS[key];
  }
  function modes(key) {
    return defaultLayerMode(key) === 'filter' ? ['filter', 'layer'] : ['layer'];
  }
  function info(key) {
    const effect = definition(key);
    const aliases = (typeof A32_EFFECT_ALIASES !== 'undefined' && A32_EFFECT_ALIASES[key]) || [];
    return {
      key, name: effect.name, english: effect.en, category: effect.cat, rating: a29Grade(key).id,
      defaultMode: defaultLayerMode(key), dict: a33GetBranchRefs()[key]?.term?.id || effect.dict || null,
      ...(aliases.length ? { aliases: [...aliases] } : {})
    };
  }
  function catalog(query = '') {
    if (typeof query !== 'string') throw Error('查询词需要字符串');
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const items = FX_ORDER.map(info);
    if (!tokens.length) return items;
    const scored = [];
    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      const effect = EFFECTS[entry.key];
      const score = a32ScoreCatalogEntry(entry, effect?.desc || '', entry.aliases || [], tokens);
      if (score > 0) scored.push({ entry, score, index: i });
    }
    scored.sort((a, b) => b.score - a.score || a.index - b.index);
    return scored.map(item => item.entry);
  }
  function describe(key) {
    const effect = definition(key);
    return {
      ...info(key), description: effect.desc, modes: modes(key), input: effect.noSrc ? 'procedural' : 'image',
      blends: BLENDS.map(([value, label]) => ({ value, label })),
      params: effect.params.map(({ k, lb, t, d, min, max, st, u, opts }) => ({
        key: k, label: lb, type: t, default: copy(d ?? null),
        ...(min == null ? {} : { min, max, step: st }), ...(u ? { unit: u.trim() } : {}),
        ...(opts ? { options: opts.map(([value, label]) => ({ value: String(value), label })) } : {})
      }))
    };
  }
  let cachedAiGuide = null;
  function readRawAiGuide() {
    if (cachedAiGuide) return cachedAiGuide;
    const node = document.getElementById('fi-ai-guide');
    if (!node?.textContent?.trim()) throw Error('缺少内嵌 AI 设计指引 (#fi-ai-guide)');
    cachedAiGuide = JSON.parse(node.textContent);
    return cachedAiGuide;
  }
  function summarizePlaybook(pb) {
    return {
      id: pb.id,
      title: pb.title,
      whenToUse: pb.whenToUse,
      targetLayers: pb.targetLayers,
      recommendedSources: pb.recommendedSources,
      canvasStrategy: pb.canvasStrategy,
      groupsOverview: (pb.groupsSkeleton || []).map(g => ({
        group: copy(g.group),
        layerBudget: g.layerBudget,
        recommendedKeys: [...(g.recommendedKeys || [])]
      })),
      stoppingRule: pb.stoppingRule
    };
  }
  function guide() {
    const raw = readRawAiGuide();
    return copy({
      schema: raw.schema,
      edition: raw.edition,
      antiTemplatePledge: raw.antiTemplatePledge,
      discovery: raw.discovery,
      workflow: raw.workflow,
      diagnostics: raw.diagnostics,
      hardRules: raw.hardRules,
      playbooks: (raw.playbooks || []).map(summarizePlaybook)
    });
  }
  function playbooks(id) {
    const raw = readRawAiGuide();
    const list = raw.playbooks || [];
    if (id === undefined || id === null || (typeof id === 'string' && !id.trim())) {
      return copy(list.map(summarizePlaybook));
    }
    if (typeof id !== 'string') throw Error('路数 id 需要字符串');
    const key = id.trim();
    const found = list.find(item => item.id === key);
    if (!found) {
      throw Error('未知预设路数 ' + key + '（可选：' + list.map(item => item.id).join(', ') + '）');
    }
    return copy({
      antiTemplatePledge: raw.antiTemplatePledge,
      ...found
    });
  }
  function param(value, spec, path) {
    if (spec.t === 'range') return number(value, spec.min, spec.max, path);
    if (spec.t === 'seg' || spec.t === 'select') {
      if (typeof value !== 'string' || !spec.opts?.some(([key]) => String(key) === value)) throw Error(path + ' 不在 describe 返回的选项中');
    } else if (spec.t === 'color') {
      hexColor(value, path);
    } else if (typeof value !== 'string') {
      throw Error(path + ' 需要字符串');
    }
    return value;
  }
  function frame(value, path) {
    const rect = fields(value, ['x', 'y', 'w', 'h'], path), result = {};
    for (const key of Object.keys(rect)) {
      const span = key === 'w' || key === 'h';
      result[key] = number(rect[key], span ? .001 : -2, span ? 4 : 3, path + '.' + key);
    }
    return result;
  }
  function transformSpec(value, path) {
    fields(value, ['x', 'y', 'feather'], path);
    const out = {};
    if (value.x !== undefined) out.x = bool(value.x, path + '.x');
    if (value.y !== undefined) out.y = bool(value.y, path + '.y');
    if (value.feather !== undefined) out.feather = number(value.feather, 0, 4000, path + '.feather');
    return out;
  }
  function cutoutSpec(value, path) {
    if (value === null) return null;
    fields(value, ['mode', 'tolerance', 'feather', 'decontaminate', 'innerHoles', 'color'], path);
    const mode = value.mode ?? 'none';
    if (typeof mode !== 'string' || !CUTOUT_MODES.includes(mode)) {
      throw Error(path + '.mode 需要 none、flood-white、flood-corner 或 chroma');
    }
    const tolerance = value.tolerance !== undefined ? number(value.tolerance, 0, 80, path + '.tolerance') : 24;
    const feather = value.feather !== undefined ? number(value.feather, 0, 6, path + '.feather') : 1.5;
    const decontaminate = value.decontaminate !== undefined ? number(value.decontaminate, 0, 1, path + '.decontaminate') : 0.85;
    const out = { mode, tolerance, feather, decontaminate };
    if (value.innerHoles !== undefined) out.innerHoles = bool(value.innerHoles, path + '.innerHoles');
    if (value.color !== undefined) out.color = hexColor(value.color, path + '.color').toLowerCase();
    return mode === 'none' ? null : out;
  }
  function shadowSpec(value, path) {
    if (value === null) return null;
    fields(value, ['ao', 'cast', 'angle', 'distance', 'blur', 'color'], path);
    const ao = value.ao !== undefined ? number(value.ao, 0, 1, path + '.ao') : 0.45;
    const cast = value.cast !== undefined ? number(value.cast, 0, 1, path + '.cast') : 0.32;
    const angle = value.angle !== undefined ? number(value.angle, -180, 180, path + '.angle') : 128;
    const distance = value.distance !== undefined ? number(value.distance, 0, 160, path + '.distance') : 18;
    const blur = value.blur !== undefined ? number(value.blur, 0, 96, path + '.blur') : 22;
    const color = value.color !== undefined ? hexColor(value.color, path + '.color').toLowerCase() : '#0a101d';
    return typeof a36NormalizeShadow === 'function'
      ? a36NormalizeShadow({ ao, cast, angle, distance, blur, color })
      : (ao <= 0.003 && cast <= 0.003 ? null : { ao, cast, angle, distance, blur, color });
  }
  function blendIfSpec(value, path) {
    if (value === null) return null;
    fields(value, ['target', 'min', 'max', 'feather', 'invert'], path);
    const target = value.target ?? 'below';
    if (!['below', 'self'].includes(target)) throw Error(path + '.target 需要 below 或 self');
    const min = value.min !== undefined ? number(value.min, 0, 1, path + '.min') : 0;
    const max = value.max !== undefined ? number(value.max, 0, 1, path + '.max') : 1;
    if (min > max) throw Error(path + '.min 不能大于 max');
    const feather = value.feather !== undefined ? number(value.feather, 0, 0.5, path + '.feather') : 0.12;
    const invert = value.invert !== undefined ? bool(value.invert, path + '.invert') : false;
    return typeof a36NormalizeBlendIf === 'function'
      ? a36NormalizeBlendIf({ target, min, max, feather, invert })
      : { target, min, max, feather, ...(invert ? { invert: true } : {}) };
  }
  function rangeNode(node, path) {
    fields(node, ['x', 'y', 'hx', 'hy'], path);
    const out = {
      x: number(node.x, -4, 5, path + '.x'),
      y: number(node.y, -4, 5, path + '.y')
    };
    if (node.hx !== undefined) out.hx = number(node.hx, -4, 4, path + '.hx');
    if (node.hy !== undefined) out.hy = number(node.hy, -4, 4, path + '.hy');
    return out;
  }
  function rangePart(part, path) {
    fields(part, ['tool', 'nodes', 'closed', 'brush'], path);
    const tool = part.tool ?? 'poly';
    if (!RANGE_TOOLS.includes(tool)) throw Error(path + '.tool 不受支持');
    if (!Array.isArray(part.nodes) || part.nodes.length < (tool === 'brush' ? 1 : 3)) {
      throw Error(path + '.nodes 节点数量不足');
    }
    const out = {
      tool,
      closed: part.closed !== undefined ? bool(part.closed, path + '.closed') : tool !== 'brush',
      nodes: part.nodes.map((n, i) => rangeNode(n, path + '.nodes[' + i + ']'))
    };
    if (part.brush !== undefined) out.brush = number(part.brush, .001, 1, path + '.brush');
    return out;
  }
  function maskRange(value, path, targetSize) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(path + ' 必须是对象');
    if ('nodes' in value || 'parts' in value) {
      fields(value, ['tool', 'nodes', 'closed', 'inverted', 'feather', 'featherPx', 'rotation', 'enabled', 'brush', 'parts'], path);
      const base = rangePart({
        tool: value.tool ?? 'poly',
        nodes: value.nodes ?? [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }],
        closed: value.closed,
        brush: value.brush
      }, path);
      const featherVal = value.featherPx ?? value.feather ?? 0;
      const out = {
        ...base,
        inverted: bool(value.inverted ?? false, path + '.inverted'),
        feather: number(featherVal, 0, 512, path + '.featherPx')
      };
      if (value.rotation !== undefined) out.rotation = number(value.rotation, -180, 180, path + '.rotation');
      if (value.enabled !== undefined) out.enabled = bool(value.enabled, path + '.enabled');
      if (value.parts !== undefined) {
        if (!Array.isArray(value.parts)) throw Error(path + '.parts 需要数组');
        out.parts = value.parts.map((part, i) => rangePart(part, path + '.parts[' + i + ']'));
      }
      return out;
    }
    fields(value, ['x', 'y', 'w', 'h', 'inverted', 'featherPx', 'rotation', 'enabled'], path);
    const { x, y, w, h } = frame({ x: value.x, y: value.y, w: value.w, h: value.h }, path);
    const out = {
      tool: 'rect',
      closed: true,
      inverted: bool(value.inverted ?? false, path + '.inverted'),
      feather: number(value.featherPx ?? 0, 0, 256, path + '.featherPx'),
      nodes: [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }]
    };
    if (value.enabled !== undefined) out.enabled = bool(value.enabled, path + '.enabled');
    if (value.rotation !== undefined) {
      const rot = number(value.rotation, -180, 180, path + '.rotation');
      if (rot) rotateSelection(out, targetSize || { x: 0, y: 0, w: 1000, h: 1000 }, rot);
    }
    return out;
  }

  function validateCanvasSpec(spec, mode) {
    if (spec === undefined) return null;
    const path = 'recipe.canvas';
    fields(spec, ['width', 'height', 'anchor', 'fill', 'color', 'background', 'extensions'], path);
    const width = integer(spec.width, 1, 12000, path + '.width');
    const height = integer(spec.height, 1, 12000, path + '.height');
    if (width * height > 32e6) throw Error(path + ' 超过 3200 万像素上限');
    const background = spec.background === undefined || spec.background === null ? null : hexColor(spec.background, path + '.background');
    if (spec.extensions !== undefined) {
      if (!Array.isArray(spec.extensions)) throw Error(path + '.extensions 需要数组');
      const extensions = spec.extensions.map((ring, i) => {
        const rp = path + '.extensions[' + i + ']';
        fields(ring, ['x', 'y', 'w', 'h', 'dx', 'dy', 'innerW', 'innerH', 'mode', 'color'], rp);
        const modeVal = ring.mode;
        if (!FILLS.includes(modeVal) || modeVal === 'transparent') throw Error(rp + '.mode 不受支持');
        return {
          x: number(ring.x, -12000, 12000, rp + '.x'),
          y: number(ring.y, -12000, 12000, rp + '.y'),
          w: integer(ring.w, 1, 12000, rp + '.w'),
          h: integer(ring.h, 1, 12000, rp + '.h'),
          dx: number(ring.dx, 0, 12000, rp + '.dx'),
          dy: number(ring.dy, 0, 12000, rp + '.dy'),
          innerW: integer(ring.innerW, 1, 12000, rp + '.innerW'),
          innerH: integer(ring.innerH, 1, 12000, rp + '.innerH'),
          mode: modeVal,
          ...(ring.color !== undefined ? { color: hexColor(ring.color, rp + '.color') } : {})
        };
      });
      return { kind: 'exact', width, height, background, extensions };
    }
    const baseSize = mode === 'replace' ? { w: img.naturalWidth, h: img.naturalHeight } : docSize();
    if (width < baseSize.w || height < baseSize.h) {
      throw Error(path + ' 扩展尺寸不能小于基准画布 ' + baseSize.w + '×' + baseSize.h);
    }
    let anchor = spec.anchor ?? 'center';
    if (typeof anchor === 'string') {
      if (!ANCHORS.includes(anchor)) throw Error(path + '.anchor 不受支持');
    } else {
      fields(anchor, ['dx', 'dy'], path + '.anchor');
      anchor = {
        dx: number(anchor.dx, 0, width - baseSize.w, path + '.anchor.dx'),
        dy: number(anchor.dy, 0, height - baseSize.h, path + '.anchor.dy')
      };
    }
    const fill = spec.fill ?? 'transparent';
    if (!FILLS.includes(fill)) throw Error(path + '.fill 不受支持');
    const color = spec.color !== undefined ? hexColor(spec.color, path + '.color') : '#e8dfd2';
    return { kind: 'expand', width, height, anchor, fill, color, background };
  }

  function validateBaseSpec(spec, targetDoc) {
    if (spec === undefined) return null;
    const path = 'recipe.base';
    fields(spec, ['frame', 'rotation', 'range', 'materialTransform', 'cutout'], path);
    const out = {};
    if (spec.frame !== undefined) out.frame = frame(spec.frame, path + '.frame');
    if (spec.rotation !== undefined) out.rotation = number(spec.rotation, -180, 180, path + '.rotation');
    if (spec.materialTransform !== undefined) out.materialTransform = transformSpec(spec.materialTransform, path + '.materialTransform');
    if (spec.cutout !== undefined) out.cutout = cutoutSpec(spec.cutout, path + '.cutout');
    const box = out.frame || { x: 0, y: 0, w: 1, h: 1 };
    if (spec.range !== undefined) {
      out.range = spec.range === null ? null : maskRange(spec.range, path + '.range', {
        x: 0, y: 0, w: Math.max(1, targetDoc.w * box.w), h: Math.max(1, targetDoc.h * box.h)
      });
    }
    return out;
  }

  function makeLayer(spec, index, targetDoc) {
    const path = 'layers[' + index + ']';
    fields(spec, [
      'key', 'label', 'params', 'frame', 'opacity', 'mode', 'blend', 'visible', 'sourceIndex',
      'rotation', 'effectRotation', 'maskBelow', 'range', 'sourceView', 'patternTransform',
      'crop', 'fit', 'cutout', 'shadow', 'blendIf', 'border', 'materialTransform', 'effectTransform', 'group', 'stripIndex'
    ], path);
    const effect = definition(spec.key);
    const layer = newLayer(spec.key);
    layer.rotation = 0;
    layer.mode = spec.mode ?? layer.mode;
    if (!modes(spec.key).includes(layer.mode)) throw Error(path + '.mode 不适用于 ' + spec.key);
    if (spec.frame !== undefined || spec.rotation !== undefined) {
      if (layer.mode !== 'layer') throw Error(path + ' 的 frame 和 rotation 需要 layer 模式');
      if (spec.frame !== undefined) Object.assign(layer, frame(spec.frame, path + '.frame'));
      if (spec.rotation !== undefined) layer.rotation = number(spec.rotation, -180, 180, path + '.rotation');
    }
    if (spec.effectRotation !== undefined) layer.fxRotation = number(spec.effectRotation, -180, 180, path + '.effectRotation');
    if (spec.label !== undefined) {
      if (typeof spec.label !== 'string') throw Error(path + '.label 需要字符串');
      layer.label = spec.label;
    }
    if (spec.sourceIndex !== undefined) {
      const sourceIndex = spec.sourceIndex;
      if (layer.mode !== 'layer' || effect.noSrc || !Number.isInteger(sourceIndex) || !images[sourceIndex]) {
        throw Error(path + '.sourceIndex 需要可取源的图层及有效素材序号');
      }
      layer.srcIdx = sourceIndex;
    }
    if (spec.sourceView !== undefined) {
      fields(spec.sourceView, ['zoom', 'x', 'y'], path + '.sourceView');
      if (spec.sourceView.zoom !== undefined) layer.srcZoom = number(spec.sourceView.zoom, .1, 12, path + '.sourceView.zoom');
      if (spec.sourceView.x !== undefined) layer.srcX = number(spec.sourceView.x, -3, 4, path + '.sourceView.x');
      if (spec.sourceView.y !== undefined) layer.srcY = number(spec.sourceView.y, -3, 4, path + '.sourceView.y');
    }
    if (spec.patternTransform !== undefined) {
      fields(spec.patternTransform, ['zoom', 'x', 'y'], path + '.patternTransform');
      if (spec.patternTransform.zoom !== undefined) layer.fxZoom = number(spec.patternTransform.zoom, .05, 10, path + '.patternTransform.zoom');
      if (spec.patternTransform.x !== undefined) layer.fxX = number(spec.patternTransform.x, -3, 3, path + '.patternTransform.x');
      if (spec.patternTransform.y !== undefined) layer.fxY = number(spec.patternTransform.y, -3, 3, path + '.patternTransform.y');
    }
    if (spec.crop !== undefined && spec.crop !== null) {
      layer.crop = frame(spec.crop, path + '.crop');
    }
    if (spec.fit !== undefined) {
      if (layer.mode !== 'layer' || effect.noSrc) throw Error(path + '.fit 需要独立取源图层');
      if (!FITS.includes(spec.fit)) throw Error(path + '.fit 需要 stretch、cover 或 contain');
      layer.fit = spec.fit;
    }
    if (spec.cutout !== undefined) {
      if (layer.mode !== 'layer' || effect.noSrc) throw Error(path + '.cutout 需要独立取源图层');
      layer.cutout = cutoutSpec(spec.cutout, path + '.cutout');
    }
    if (spec.shadow !== undefined) {
      if (layer.mode !== 'layer') throw Error(path + '.shadow 需要独立图层模式 (mode:"layer")');
      layer.shadow = shadowSpec(spec.shadow, path + '.shadow');
    }
    if (spec.blendIf !== undefined) {
      layer.blendIf = blendIfSpec(spec.blendIf, path + '.blendIf');
    }
    if (spec.border !== undefined && spec.border !== null) {
      fields(spec.border, ['width', 'color'], path + '.border');
      layer.border = {
        width: number(spec.border.width, 0, 1000, path + '.border.width'),
        color: spec.border.color !== undefined ? hexColor(spec.border.color, path + '.border.color') : '#f4eee0'
      };
    }
    if (spec.materialTransform !== undefined) layer.materialTransform = transformSpec(spec.materialTransform, path + '.materialTransform');
    if (spec.effectTransform !== undefined) layer.effectTransform = transformSpec(spec.effectTransform, path + '.effectTransform');
    if (spec.group !== undefined && spec.group !== null) {
      fields(spec.group, ['id', 'name'], path + '.group');
      if (typeof spec.group.id !== 'string' || !spec.group.id) throw Error(path + '.group.id 需要非空字符串');
      if (spec.group.name !== undefined && typeof spec.group.name !== 'string') throw Error(path + '.group.name 需要字符串');
      layer.groupId = spec.group.id;
      layer.groupName = spec.group.name || '组';
    }
    if (spec.stripIndex !== undefined) layer.stripIndex = integer(spec.stripIndex, 1, 999, path + '.stripIndex');
    if (spec.blend !== undefined) {
      if (!BLENDS.some(([key]) => key === spec.blend)) throw Error(path + '.blend 不受支持');
      layer.blend = spec.blend;
    }
    if (spec.opacity !== undefined) layer.opacity = number(spec.opacity, 0, 1, path + '.opacity');
    if (spec.visible !== undefined) layer.on = bool(spec.visible, path + '.visible');
    if (spec.maskBelow !== undefined) layer.mask = bool(spec.maskBelow, path + '.maskBelow');
    if (spec.range !== undefined) {
      const targetBox = layer.mode === 'filter'
        ? { x: 0, y: 0, w: targetDoc.w, h: targetDoc.h }
        : { x: 0, y: 0, w: Math.max(1, targetDoc.w * layer.w), h: Math.max(1, targetDoc.h * layer.h) };
      layer.range = maskRange(spec.range, path + '.range', targetBox);
    }
    if (spec.params !== undefined) {
      const definitions = new Map(effect.params.map(item => [item.k, item]));
      fields(spec.params, [...definitions.keys()], path + '.params');
      const values = Object.fromEntries(Object.entries(spec.params).map(([key, value]) => [
        key, param(value, definitions.get(key), path + '.params.' + key)
      ]));
      const preset = values[effect.presetKey];
      if (preset && Object.hasOwn(effect.presetVals || {}, preset)) Object.assign(layer.p, effect.presetVals[preset]);
      Object.assign(layer.p, values);
    }
    return layer;
  }

  function state() {
    return copy({
      apiVersion: version,
      canvas: img ? docSize() : null,
      base: img ? BASE : null,
      includeBase,
      selectedId: selId,
      sources: images.map((asset, index) => ({
        index, name: asset.formIndexName || '', width: asset.naturalWidth, height: asset.naturalHeight
      })),
      layers: layers.map(({ p, ...layer }) => ({ ...layer, params: p }))
    });
  }

  async function apply(recipe) {
    fields(recipe, ['version', 'mode', 'layers', 'includeBase', 'canvas', 'base'], 'recipe');
    if (recipe.version !== version) throw Error('recipe.version 需要 ' + version);
    const mode = recipe.mode ?? 'append';
    if (!['append', 'replace'].includes(mode)) throw Error('recipe.mode 需要 append 或 replace');
    if (!Array.isArray(recipe.layers)) throw Error('recipe.layers 需要数组');
    if (recipe.includeBase !== undefined) bool(recipe.includeBase, 'recipe.includeBase');
    await documentHistory.afterPointer();
    if (!img) throw Error('请先导入图片');
    const canvasPlan = validateCanvasSpec(recipe.canvas, mode);
    const targetDoc = canvasPlan
      ? { w: canvasPlan.width, h: canvasPlan.height }
      : docSize();
    const basePlan = validateBaseSpec(recipe.base, targetDoc);
    const added = recipe.layers.map((spec, idx) => makeLayer(spec, idx, targetDoc));
    const priorDims = docSize();
    documentHistory.perform(() => {
      FI.closeRange?.();
      if (canvasPlan) {
        if (mode === 'replace') {
          DOC = { w: img.naturalWidth, h: img.naturalHeight };
          BASE = { x: 0, y: 0, w: 1, h: 1 };
          layers = [];
        }
        if (canvasPlan.kind === 'exact') {
          DOC = {
            w: canvasPlan.width,
            h: canvasPlan.height,
            ...(canvasPlan.background ? { background: canvasPlan.background } : {}),
            ...(canvasPlan.extensions.length ? { extensions: copy(canvasPlan.extensions) } : {})
          };
        } else {
          const old = docSize();
          if (canvasPlan.width !== old.w || canvasPlan.height !== old.h) {
            const { dx, dy } = a25CanvasOffset(canvasPlan.width, canvasPlan.height, canvasPlan.anchor, old);
            a12ResizeDocument(canvasPlan.width, canvasPlan.height, canvasPlan.anchor);
            if (canvasPlan.fill !== 'transparent') {
              const ring = {
                x: 0, y: 0, w: canvasPlan.width, h: canvasPlan.height,
                dx, dy, innerW: old.w, innerH: old.h, mode: canvasPlan.fill, color: canvasPlan.color
              };
              DOC.extensions = [...(DOC.extensions || []), ring];
            }
          } else if (canvasPlan.fill === 'solid-full') {
            const ring = {
              x: 0, y: 0, w: old.w, h: old.h,
              dx: 0, dy: 0, innerW: old.w, innerH: old.h, mode: 'solid-full', color: canvasPlan.color
            };
            DOC.extensions = [...(DOC.extensions || []), ring];
          }
          if (canvasPlan.background) DOC.background = canvasPlan.background;
        }
      }
      if (basePlan) {
        if (basePlan.frame) Object.assign(BASE, basePlan.frame);
        if (basePlan.rotation !== undefined) BASE.rotation = basePlan.rotation;
        if (basePlan.materialTransform !== undefined) BASE.materialTransform = copy(basePlan.materialTransform);
        if (basePlan.cutout !== undefined) BASE.cutout = copy(basePlan.cutout);
        if (basePlan.range !== undefined) BASE.range = copy(basePlan.range);
      }
      if (mode === 'replace') layers = added;
      else layers.push(...added);
      if (recipe.includeBase !== undefined) includeBase = recipe.includeBase;
      selId = added.at(-1)?.id ?? (mode === 'replace' ? null : selId);
      soloId = null;
      if (added.length) opTarget = 'layer';
      layerCache.clear();
      a28ClearPreview();
      syncDocumentImage();
      refreshAll();
      const nextDims = docSize();
      if (nextDims.w !== priorDims.w || nextDims.h !== priorDims.h) fitZoom();
    });
    return { layerIds: added.map(layer => layer.id), state: state() };
  }

  function serializeRange(range) {
    if (!range) return undefined;
    const isSimpleRect = range.tool === 'rect' && !range.parts?.length && !range.rotation &&
      range.nodes?.length === 4 && range.nodes.every(n => !n.hx && !n.hy) &&
      Math.abs(range.nodes[0].y - range.nodes[1].y) < 1e-7 &&
      Math.abs(range.nodes[1].x - range.nodes[2].x) < 1e-7 &&
      Math.abs(range.nodes[2].y - range.nodes[3].y) < 1e-7 &&
      Math.abs(range.nodes[3].x - range.nodes[0].x) < 1e-7 &&
      range.nodes[2].x > range.nodes[0].x && range.nodes[2].y > range.nodes[0].y;
    if (isSimpleRect && range.enabled !== false) {
      const out = {
        x: Math.round(range.nodes[0].x * 1e6) / 1e6,
        y: Math.round(range.nodes[0].y * 1e6) / 1e6,
        w: Math.round((range.nodes[2].x - range.nodes[0].x) * 1e6) / 1e6,
        h: Math.round((range.nodes[2].y - range.nodes[0].y) * 1e6) / 1e6
      };
      if (range.inverted) out.inverted = true;
      if (range.feather) out.featherPx = range.feather;
      return out;
    }
    const cleanPart = part => ({
      tool: part.tool || 'poly',
      ...(part.closed === false ? { closed: false } : {}),
      ...(part.brush ? { brush: part.brush } : {}),
      nodes: part.nodes.map(n => ({
        x: n.x, y: n.y,
        ...(n.hx ? { hx: n.hx } : {}),
        ...(n.hy ? { hy: n.hy } : {})
      }))
    });
    const out = {
      ...cleanPart(range),
      ...(range.inverted ? { inverted: true } : {}),
      ...(range.feather ? { featherPx: range.feather } : {}),
      ...(range.rotation ? { rotation: range.rotation } : {}),
      ...(range.enabled === false ? { enabled: false } : {}),
      ...(range.parts?.length ? { parts: range.parts.map(cleanPart) } : {})
    };
    return out;
  }

  function exportRecipe() {
    if (!img) throw Error('请先导入图片');
    const d = docSize();
    const srcW = img.naturalWidth, srcH = img.naturalHeight;
    const recipe = { version: 1, mode: 'replace' };
    if (!includeBase) recipe.includeBase = false;
    const exts = DOC?.extensions || [];
    const hasExpansion = d.w !== srcW || d.h !== srcH || exts.length > 0 || !!DOC?.background;
    let expectedBase = { x: 0, y: 0, w: 1, h: 1 };
    if (hasExpansion) {
      if (exts.length === 1 && exts[0].x === 0 && exts[0].y === 0 &&
          exts[0].w === d.w && exts[0].h === d.h && exts[0].innerW === srcW && exts[0].innerH === srcH) {
        const ring = exts[0];
        const centered = Math.abs(ring.dx - (d.w - srcW) / 2) < 1e-6 && Math.abs(ring.dy - (d.h - srcH) / 2) < 1e-6;
        const topLeft = ring.dx === 0 && ring.dy === 0;
        recipe.canvas = {
          width: d.w,
          height: d.h,
          anchor: centered ? 'center' : topLeft ? 'top-left' : { dx: ring.dx, dy: ring.dy },
          fill: ring.mode,
          ...(ring.mode === 'color' || ring.mode === 'solid-full' || ring.mode === 'smear' ? { color: ring.color || '#e8dfd2' } : {}),
          ...(DOC?.background ? { background: DOC.background } : {})
        };
        expectedBase = { x: ring.dx / d.w, y: ring.dy / d.h, w: srcW / d.w, h: srcH / d.h };
      } else if (exts.length === 0) {
        const dx = Math.round(BASE.x * d.w), dy = Math.round(BASE.y * d.h);
        const matchesTransparentExpand = Math.abs(BASE.w * d.w - srcW) < 1 && Math.abs(BASE.h * d.h - srcH) < 1 &&
          dx >= 0 && dy >= 0 && dx <= d.w - srcW && dy <= d.h - srcH;
        if (matchesTransparentExpand) {
          const centered = Math.abs(dx - (d.w - srcW) / 2) < 1e-6 && Math.abs(dy - (d.h - srcH) / 2) < 1e-6;
          recipe.canvas = {
            width: d.w,
            height: d.h,
            anchor: centered ? 'center' : (dx === 0 && dy === 0 ? 'top-left' : { dx, dy }),
            fill: 'transparent',
            ...(DOC?.background ? { background: DOC.background } : {})
          };
          expectedBase = { x: dx / d.w, y: dy / d.h, w: srcW / d.w, h: srcH / d.h };
        } else {
          recipe.canvas = {
            width: d.w, height: d.h, extensions: [],
            ...(DOC?.background ? { background: DOC.background } : {})
          };
        }
      } else {
        recipe.canvas = {
          width: d.w,
          height: d.h,
          extensions: copy(exts),
          ...(DOC?.background ? { background: DOC.background } : {})
        };
      }
    }
    const serializeCutout = c => {
      if (typeof a35NormalizeCutout !== 'function' || !a35HasCutout(c)) return undefined;
      return a35NormalizeCutout(c) || undefined;
    };
    const baseMoved = Math.abs(BASE.x - expectedBase.x) > 1e-5 || Math.abs(BASE.y - expectedBase.y) > 1e-5 ||
      Math.abs(BASE.w - expectedBase.w) > 1e-5 || Math.abs(BASE.h - expectedBase.h) > 1e-5;
    const baseRot = frameAngle(BASE);
    const hasBaseTransform = !!(BASE.materialTransform && (BASE.materialTransform.x || BASE.materialTransform.y || BASE.materialTransform.feather));
    const baseCutout = serializeCutout(BASE.cutout);
    if (baseMoved || baseRot || BASE.range || hasBaseTransform || baseCutout) {
      recipe.base = {
        ...(baseMoved || recipe.canvas?.extensions ? { frame: { x: BASE.x, y: BASE.y, w: BASE.w, h: BASE.h } } : {}),
        ...(baseRot ? { rotation: baseRot } : {}),
        ...(BASE.range ? { range: serializeRange(BASE.range) } : {}),
        ...(hasBaseTransform ? { materialTransform: copy(BASE.materialTransform) } : {}),
        ...(baseCutout ? { cutout: baseCutout } : {})
      };
    }
    recipe.layers = layers.map(L => {
      const defMode = defaultLayerMode(L.key);
      const item = { key: L.key };
      if (L.label) item.label = L.label;
      if (L.mode !== defMode) item.mode = L.mode;
      item.opacity = Math.round(L.opacity * 10000) / 10000;
      if (L.blend && L.blend !== 'source-over') item.blend = L.blend;
      if (!L.on) item.visible = false;
      if (L.mode === 'layer') {
        if (L.srcIdx && !EFFECTS[L.key].noSrc) item.sourceIndex = L.srcIdx;
        if (Math.abs(L.x) > 1e-6 || Math.abs(L.y) > 1e-6 || Math.abs(L.w - 1) > 1e-6 || Math.abs(L.h - 1) > 1e-6) {
          item.frame = { x: L.x, y: L.y, w: L.w, h: L.h };
        }
        const rot = frameAngle(L);
        if (rot) item.rotation = rot;
        if (L.srcZoom !== 1 || L.srcX !== .5 || L.srcY !== .5) {
          item.sourceView = { zoom: L.srcZoom, x: L.srcX, y: L.srcY };
        }
        if (!EFFECTS[L.key].noSrc && L.fit && L.fit !== 'stretch') item.fit = L.fit;
        if (!EFFECTS[L.key].noSrc) {
          const layerCutout = serializeCutout(L.cutout);
          if (layerCutout) item.cutout = layerCutout;
        }
        if (L.crop) item.crop = copy(L.crop);
        if (typeof a36NormalizeShadow === 'function') {
          const layerShadow = a36NormalizeShadow(L.shadow);
          if (layerShadow) item.shadow = layerShadow;
        }
      }
      if (typeof a36NormalizeBlendIf === 'function') {
        const layerBlendIf = a36NormalizeBlendIf(L.blendIf);
        if (layerBlendIf) item.blendIf = layerBlendIf;
      }
      if (L.border?.width && (L.mode === 'layer' || L.range)) item.border = copy(L.border);
      if (L.fxRotation) item.effectRotation = L.fxRotation;
      if (L.fxZoom !== 1 || L.fxX !== 0 || L.fxY !== 0) {
        item.patternTransform = { zoom: L.fxZoom, x: L.fxX, y: L.fxY };
      }
      if (L.mask) item.maskBelow = true;
      if (L.range) item.range = serializeRange(L.range);
      if (L.materialTransform && (L.materialTransform.x || L.materialTransform.y || L.materialTransform.feather)) {
        item.materialTransform = copy(L.materialTransform);
      }
      if (L.effectTransform && (L.effectTransform.x || L.effectTransform.y || L.effectTransform.feather)) {
        item.effectTransform = copy(L.effectTransform);
      }
      if (L.groupId) item.group = { id: L.groupId, ...(L.groupName ? { name: L.groupName } : {}) };
      if (Number.isInteger(L.stripIndex)) item.stripIndex = L.stripIndex;
      item.params = copy(L.p);
      return item;
    });
    return recipe;
  }

  async function renderPNG(options = {}) {
    fields(options, ['maxEdge'], 'render');
    if (!img) throw Error('请先导入图片');
    if (options.maxEdge !== undefined) number(options.maxEdge, 1, 12000, 'render.maxEdge');
    await document.fonts?.ready;
    if (!img) throw Error('渲染前图片已被移除');
    const { w, h } = docSize();
    const scale = options.maxEdge === undefined ? 1 : Math.min(1, options.maxEdge / Math.max(w, h));
    const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
    const canvas = makeSurface(width, height);
    try {
      renderTo(canvas.getContext('2d'), width, height, null, true);
      return await new Promise((resolve, reject) => canvas.toBlob(
        blob => blob ? resolve(blob) : reject(Error('PNG 编码失败')), 'image/png'
      ));
    } finally { canvas.width = canvas.height = 0; }
  }

  function drawChecker(ctx, x, y, w, h, cell = 14) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#181C20'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#20262B';
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    for (let r = 0; r < rows; r++) {
      for (let c = (r & 1); c < cols; c += 2) {
        ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
      }
    }
    ctx.restore();
  }

  async function renderComparisonPNG(options = {}) {
    fields(options, ['maxEdge', 'layout', 'title'], 'comparison');
    if (!img) throw Error('请先导入图片');
    const maxEdge = options.maxEdge === undefined ? 2400 : integer(options.maxEdge, 480, 8192, 'comparison.maxEdge');
    const layoutOpt = options.layout ?? 'auto';
    if (!['auto', 'horizontal', 'vertical'].includes(layoutOpt)) throw Error('comparison.layout 需要 auto、horizontal 或 vertical');
    if (options.title !== undefined && typeof options.title !== 'string') throw Error('comparison.title 需要字符串');
    await document.fonts?.ready;
    if (!img) throw Error('渲染前图片已被移除');

    const srcW = img.naturalWidth, srcH = img.naturalHeight;
    const { w: docW, h: docH } = docSize();
    const expanded = docW !== srcW || docH !== srcH;
    const sideBySide = layoutOpt === 'horizontal' ? true : layoutOpt === 'vertical' ? false : (docW / docH <= 1.38);

    const pad = 36, gap = 28, headH = 74, capH = 30, baseFootH = 44;
    const mono = '"JetBrains Mono","Cascadia Mono",Consolas,monospace';
    const sans = '"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';
    let scale;
    if (sideBySide) {
      const maxStageW = Math.max(200, (maxEdge - pad * 2 - gap) / 2);
      const maxStageH = Math.max(200, maxEdge - headH - capH - baseFootH - pad);
      scale = Math.min(1, maxStageW / docW, maxStageH / docH);
    } else {
      const maxStageW = Math.max(240, maxEdge - pad * 2);
      const maxStageH = Math.max(180, (maxEdge - headH - (capH * 2) - gap - baseFootH - pad) / 2);
      scale = Math.min(1, maxStageW / docW, maxStageH / docH);
    }
    const stageW = Math.max(1, Math.round(docW * scale));
    const stageH = Math.max(1, Math.round(docH * scale));
    const sheetW = sideBySide ? Math.max(820, pad * 2 + stageW * 2 + gap) : Math.max(820, pad * 2 + stageW);

    const activeLayers = layers.filter(l => l.on);
    const maxTextW = sheetW - pad * 2;
    const footerLines = (() => {
      const mc = makeSurface(1, 1), mx = mc.getContext('2d');
      mx.font = '500 11px ' + mono;
      const wrapTokens = (prefix, tokens, sep = '  →  ') => {
        const out = [];
        let line = prefix;
        for (let i = 0; i < tokens.length; i++) {
          const piece = (line === prefix ? '' : sep) + tokens[i];
          if (line !== prefix && mx.measureText(line + piece).width > maxTextW) {
            out.push(line);
            line = '    →  ' + tokens[i];
          } else {
            line += piece;
          }
        }
        if (line) out.push(line);
        return out;
      };
      const fmt = l => (l.label ? l.label + '[' + EFFECTS[l.key].name + ']' : EFFECTS[l.key].name) + (l.range ? '◈' : '');
      let lines;
      if (!activeLayers.length) {
        lines = ['STACK (0): （无叠加图层）'];
      } else if (activeLayers.length > 8 && activeLayers.some(l => l.groupId)) {
        const segs = [];
        for (const l of activeLayers) {
          const gid = l.groupId || '';
          const gname = l.groupName || (gid || '未分组');
          const last = segs.at(-1);
          if (last && last.gid === gid) last.items.push(l);
          else segs.push({ gid, gname, items: [l] });
        }
        lines = ['STACK (' + activeLayers.length + ' LAYERS · ' + segs.length + ' GROUPS):'];
        for (const seg of segs) {
          lines.push(...wrapTokens('  ▸ ' + seg.gname + ' (' + seg.items.length + '): ', seg.items.map(fmt)));
        }
      } else {
        lines = wrapTokens('STACK (' + activeLayers.length + '): ', activeLayers.map(fmt));
      }
      mc.width = mc.height = 0;
      if (lines.length > 16) {
        lines = [...lines.slice(0, 15), '  … (其余 ' + (lines.length - 15) + ' 行详见 recipe.json)'];
      }
      return lines;
    })();
    const lineH = 17;
    const footH = Math.max(baseFootH, 24 + footerLines.length * lineH);
    const sheetH = sideBySide
      ? headH + capH + stageH + footH + 16
      : headH + (capH + stageH) * 2 + gap + footH + 16;

    const fullAfter = makeSurface(docW, docH);
    const sheet = makeSurface(sheetW, sheetH);
    try {
      renderTo(fullAfter.getContext('2d'), docW, docH, null, true);
      const ctx = sheet.getContext('2d');
      ctx.fillStyle = '#111417';
      ctx.fillRect(0, 0, sheetW, sheetH);

      // Top editorial header
      ctx.fillStyle = '#171B1F';
      ctx.fillRect(0, 0, sheetW, headH - 12);
      ctx.strokeStyle = '#2B3238';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, headH - 12.5); ctx.lineTo(sheetW, headH - 12.5); ctx.stroke();

      const heading = options.title || imgName || 'UNTITLED';
      ctx.fillStyle = '#E2654F';
      ctx.fillRect(pad, 20, 4, 24);
      ctx.fillStyle = '#ECE8DC';
      ctx.font = '700 15px ' + sans;
      ctx.textBaseline = 'top';
      ctx.fillText('FORM INDEX STUDIO · A36  /  ' + heading, pad + 12, 18);
      ctx.fillStyle = '#8B928E';
      ctx.font = '500 11px ' + mono;
      ctx.fillText('1:1 SAME-SCALE & ALIGNED FRAMING COMPARISON', pad + 12, 38);

      // Canvas delta badge
      const badgeText = expanded
        ? 'CANVAS EXPANDED: ' + srcW + '×' + srcH + ' → ' + docW + '×' + docH + ' px (' +
          (docW >= srcW ? '+' : '') + (docW - srcW) + 'w / ' + (docH >= srcH ? '+' : '') + (docH - srcH) + 'h)'
        : 'SAME CANVAS: ' + docW + '×' + docH + ' px (NO EXPANSION)';
      ctx.font = '600 11px ' + mono;
      const bw = Math.ceil(ctx.measureText(badgeText).width) + 20;
      const bx = sheetW - pad - bw, by = 19, bh = 24;
      ctx.fillStyle = expanded ? 'rgba(226,101,79,0.16)' : 'rgba(99,181,166,0.14)';
      ctx.strokeStyle = expanded ? '#E2654F' : '#63B5A6';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx + .5, by + .5, bw - 1, bh - 1);
      ctx.fillStyle = expanded ? '#FFB4A4' : '#9BE2D5';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, bx + 10, by + bh / 2);

      const positions = sideBySide
        ? [
            { x: Math.round((sheetW - (stageW * 2 + gap)) / 2), y: headH + capH },
            { x: Math.round((sheetW - (stageW * 2 + gap)) / 2) + stageW + gap, y: headH + capH }
          ]
        : [
            { x: Math.round((sheetW - stageW) / 2), y: headH + capH },
            { x: Math.round((sheetW - stageW) / 2), y: headH + capH + stageH + gap + capH }
          ];

      const captions = [
        ['01 / BEFORE · 原图同尺度定位', srcW + ' × ' + srcH + ' px' + (expanded ? ' (置于 ' + docW + '×' + docH + ' 画布原位)' : '')],
        ['02 / AFTER · A36 后处理成品', docW + ' × ' + docH + ' px · ' + activeLayers.length + ' 层启用']
      ];

      positions.forEach((pos, idx) => {
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = idx === 0 ? '#A9B0AC' : '#ECE8DC';
        ctx.font = '700 12px ' + sans;
        ctx.fillText(captions[idx][0], pos.x, pos.y - 8);
        ctx.fillStyle = idx === 0 ? '#7D8581' : '#63B5A6';
        ctx.font = '600 11px ' + mono;
        const rightTxt = captions[idx][1];
        ctx.fillText(rightTxt, pos.x + stageW - ctx.measureText(rightTxt).width, pos.y - 8);

        drawChecker(ctx, pos.x, pos.y, stageW, stageH, 14);
      });

      // Draw BEFORE stage at exact aligned BASE coordinates
      {
        const p0 = positions[0];
        ctx.save();
        ctx.beginPath(); ctx.rect(p0.x, p0.y, stageW, stageH); ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const rx = p0.x + BASE.x * stageW, ry = p0.y + BASE.y * stageH;
        const rw = BASE.w * stageW, rh = BASE.h * stageH;
        const ang = frameAngle(BASE);
        ctx.save();
        if (ang) {
          ctx.translate(rx + rw / 2, ry + rh / 2);
          ctx.rotate(ang * Math.PI / 180);
          ctx.drawImage(img, -rw / 2, -rh / 2, rw, rh);
        } else {
          ctx.drawImage(img, rx, ry, rw, rh);
        }
        ctx.restore();
        if (expanded || Math.abs(BASE.w - 1) > 1e-4 || Math.abs(BASE.h - 1) > 1e-4 || Math.abs(BASE.x) > 1e-4 || Math.abs(BASE.y) > 1e-4) {
          ctx.save();
          ctx.strokeStyle = 'rgba(226,101,79,0.85)';
          ctx.lineWidth = 1.25;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(rx + .5, ry + .5, Math.max(1, rw - 1), Math.max(1, rh - 1));
          ctx.setLineDash([]);
          const tag = 'SRC ' + srcW + '×' + srcH;
          ctx.font = '600 10px ' + mono;
          const tw = Math.ceil(ctx.measureText(tag).width) + 10;
          const tx = clamp(rx + 6, p0.x + 4, p0.x + stageW - tw - 4);
          const ty = clamp(ry + 6, p0.y + 4, p0.y + stageH - 20);
          ctx.fillStyle = 'rgba(17,20,23,0.86)';
          ctx.fillRect(tx, ty, tw, 16);
          ctx.fillStyle = '#FFB4A4';
          ctx.textBaseline = 'middle';
          ctx.fillText(tag, tx + 5, ty + 8);
          ctx.restore();
        }
        ctx.restore();
      }

      // Draw AFTER stage
      {
        const p1 = positions[1];
        ctx.save();
        ctx.beginPath(); ctx.rect(p1.x, p1.y, stageW, stageH); ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(fullAfter, p1.x, p1.y, stageW, stageH);
        ctx.restore();
      }

      // Crisp stage borders
      positions.forEach((pos, idx) => {
        ctx.strokeStyle = idx === 0 ? '#343C42' : '#4E5A62';
        ctx.lineWidth = 1;
        ctx.strokeRect(pos.x - .5, pos.y - .5, stageW + 1, stageH + 1);
      });

      // Footer recipe stack summary (multi-line & group-aware)
      const footTop = sheetH - footH + 10;
      ctx.font = '500 11px ' + mono;
      ctx.textBaseline = 'top';
      footerLines.forEach((line, idx) => {
        ctx.fillStyle = idx === 0 && footerLines.length > 1 ? '#A5ADA8' : '#7E8682';
        let txt = line;
        while (txt.length > 24 && ctx.measureText(txt).width > maxTextW) {
          txt = txt.slice(0, -4) + '…';
        }
        ctx.fillText(txt, pad, footTop + idx * lineH);
      });

      return await new Promise((resolve, reject) => sheet.toBlob(
        blob => blob ? resolve(blob) : reject(Error('对比图 PNG 编码失败')), 'image/png'
      ));
    } finally {
      fullAfter.width = fullAfter.height = 0;
      sheet.width = sheet.height = 0;
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(Error('无法编码内嵌素材'));
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToFile(dataUrl, fallbackName) {
    const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(dataUrl || ''));
    if (!match) throw Error('内嵌素材不是有效的 data URL');
    const mime = match[1] || 'image/png';
    const binary = match[2] ? atob(match[3]) : decodeURIComponent(match[3]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const ext = mime === 'image/jpeg' ? '.jpg' : mime === 'image/webp' ? '.webp' : '.png';
    const clean = fallbackName && /\.[a-z0-9]+$/i.test(fallbackName) ? fallbackName : (fallbackName || 'source') + ext;
    return new File([bytes], clean, { type: mime });
  }

  async function assetToSourceEntry(asset, index) {
    const name = asset.formIndexName || ('source-' + (index + 1) + '.png');
    if (asset.formIndexFile instanceof Blob) {
      return {
        name,
        type: asset.formIndexFile.type || 'image/png',
        width: asset.naturalWidth,
        height: asset.naturalHeight,
        dataUrl: await blobToDataUrl(asset.formIndexFile)
      };
    }
    const surface = makeSurface(asset.naturalWidth, asset.naturalHeight);
    try {
      surface.getContext('2d').drawImage(asset, 0, 0);
      const blob = await new Promise((resolve, reject) => surface.toBlob(
        b => b ? resolve(b) : reject(Error('素材 PNG 编码失败')), 'image/png'
      ));
      return {
        name,
        type: 'image/png',
        width: asset.naturalWidth,
        height: asset.naturalHeight,
        dataUrl: await blobToDataUrl(blob)
      };
    } finally {
      surface.width = surface.height = 0;
    }
  }

  async function exportProject(options = {}) {
    fields(options, ['title'], 'exportProject');
    if (!img) throw Error('请先导入图片');
    const sources = [];
    for (const [i, asset] of images.entries()) {
      sources.push(await assetToSourceEntry(asset, i));
    }
    const fonts = typeof a36ReferencedCustomFonts === 'function' ? a36ReferencedCustomFonts() : [];
    return {
      format: 'form-index-project-v1',
      version: 1,
      studio: 'EDITORIAL A36',
      title: options.title || imgName || 'form-index-project',
      selectedIndex: layers.findIndex(l => l.id === selId),
      ...(fonts.length ? { fonts } : {}),
      sources,
      recipe: exportRecipe()
    };
  }

  async function loadProject(project, options = {}) {
    fields(options, ['resetHistory'], 'loadProject');
    if (!project || typeof project !== 'object' || project.format !== 'form-index-project-v1') {
      throw Error('无效的可编辑工程数据');
    }
    if (!Array.isArray(project.sources) || !project.sources.length || project.sources.length > MAX_IMAGES) {
      throw Error('工程素材数量无效');
    }
    await documentHistory.afterPointer();
    const files = project.sources.map((entry, idx) => dataUrlToFile(entry.dataUrl, entry.name || ('source-' + (idx + 1))));
    FI.closeRange?.();
    for (const url of imageUrls.splice(0)) URL.revokeObjectURL(url);
    images = [];
    img = null;
    DOC = null;
    layers = [];
    selId = null;
    soloId = null;
    BASE = { x: 0, y: 0, w: 1, h: 1 };
    includeBase = true;
    layerCache.clear();
    a28ClearPreview();
    syncDocumentImage();

    await FI.loadFiles(files);
    if (!img) throw Error('恢复内嵌源图失败');
    if (Array.isArray(project.fonts) && typeof a36RegisterCustomFont === 'function') {
      for (const f of project.fonts) {
        if (f?.family && f?.dataUrl) {
          try { await a36RegisterCustomFont(f.family, f.dataUrl, f.fileName || f.family); }
          catch (e) { console.warn('恢复内嵌字体跳过：' + f.family, e); }
        }
      }
      await document.fonts?.ready;
    }
    await apply({ ...project.recipe, mode: 'replace' });
    if (typeof project.title === 'string' && project.title.trim()) {
      imgName = project.title.trim().replace(/\.[^.]+$/, '');
    }
    if (Number.isInteger(project.selectedIndex) && layers[project.selectedIndex]) {
      selId = layers[project.selectedIndex].id;
    }
    refreshAll();
    const toastEl = document.getElementById('effectToast');
    if (toastEl) toastEl.hidden = true;
    fitZoom();
    render();
    if (options.resetHistory !== false) FI.history.resetBaseline?.();
    setHint('已恢复可编辑工程「' + (imgName || '未命名') + '」· ' + layers.length + ' 层就绪，可直接调参、撤销或导出原尺寸 PNG');
    return state();
  }

  async function exportEditableHTML(options = {}) {
    fields(options, ['title', 'project'], 'exportEditableHTML');
    const tpl = window.__FI_CLEAN_TEMPLATE__;
    if (!tpl?.bodyHtml) throw Error('缺少单文件 HTML 干净模板骨架');
    const project = options.project || await exportProject(options.title ? { title: options.title } : {});
    const safeJson = JSON.stringify(project).replace(/</g, '\\u003c');
    const projectTag = '<script id="fi-embedded-project" type="application/json">' + safeJson + '</' + 'script>';
    let refsLiteTag = '';
    if (!document.getElementById('fi-refs-lite')) {
      const srcRefs = a33GetBranchRefs();
      const termPool = [], termIdx = new Map();
      const scopePool = [], scopeIdx = new Map();
      const compactMap = {};
      for (const [k, rec] of Object.entries(srcRefs)) {
        const tid = rec.term?.id || k;
        if (!termIdx.has(tid)) {
          termIdx.set(tid, termPool.length);
          termPool.push(rec.term);
        }
        const sc = rec.scope || '';
        if (!scopeIdx.has(sc)) {
          scopeIdx.set(sc, scopePool.length);
          scopePool.push(sc);
        }
        const liteWorks = (rec.works || []).map(({ inlineImage, ...rest }) => rest);
        compactMap[k] = [termIdx.get(tid), scopeIdx.get(sc), liteWorks];
      }
      const packed = JSON.stringify({ t: termPool, s: scopePool, m: compactMap }).replace(/</g, '\\u003c');
      refsLiteTag = '<script id="fi-refs-lite" data-fi-core>(()=>{const P=' + packed +
        ',R={};for(const[k,[ti,si,w]]of Object.entries(P.m))R[k]={term:P.t[ti],works:w,scope:P.s[si]};window.__FI_BRANCH_REFS__=R;})();</' + 'script>\n';
    }
    const coreScripts = [...document.querySelectorAll('script[data-fi-core]')]
      .map(sc => '<script' +
        (sc.id ? ' id="' + esc(sc.id) + '"' : '') +
        (sc.type ? ' type="' + esc(sc.type) + '"' : '') +
        ' data-fi-core>' + sc.textContent + '</' + 'script>')
      .join('\n');
    const pageTitle = esc((options.title || project.title || 'FORM INDEX') + ' · FORM INDEX STUDIO A36 可编辑工作台');
    let head;
    if (tpl.headHtml) {
      head = tpl.headHtml.replace(/<title>[\s\S]*?<\/title>/, '<title>' + pageTitle + '</title>');
    } else {
      const styles = [...document.head.querySelectorAll('style')].map(st => '<style>' + st.textContent + '</style>').join('\n');
      head = (tpl.headMeta || '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">') +
        '\n<title>' + pageTitle + '</title>\n' + styles;
    }
    const html = '<!doctype html>\n<html lang="zh-CN">\n<head>\n' + head + '\n</head>\n<body>\n' +
      tpl.bodyHtml + '\n' + projectTag + '\n' + refsLiteTag + coreScripts + '\n</body>\n</html>\n';
    return new Blob([html], { type: 'text/html;charset=utf-8' });
  }

  return Object.freeze({
    version,
    guide,
    playbooks,
    catalog,
    describe,
    state,
    apply,
    exportRecipe,
    renderPNG,
    renderComparisonPNG,
    exportProject,
    loadProject,
    exportEditableHTML,
    registerFont: (family, dataUrl, fileName) => a36RegisterCustomFont(family, dataUrl, fileName),
    listFonts: () => a36ListCustomFonts(),
    audit: () => a36ComputeVisualAudit()
  });
})();

/* Auto-restore embedded multi-layer project when double-clicked offline. */
{
  const embeddedNode = document.getElementById('fi-embedded-project');
  if (embeddedNode?.textContent?.trim()) {
    const busy = $('#busy'), busyTxt = $('#busyTxt');
    document.documentElement.dataset.fiProject = 'loading';
    busy.classList.remove('a32-determinate');
    busyTxt.textContent = '正在恢复内嵌源图与多图层工程…';
    busy.hidden = false;
    (async () => {
      try {
        await nextPaint();
        const project = JSON.parse(embeddedNode.textContent);
        await FI.automation.loadProject(project, { resetHistory: true });
        document.documentElement.dataset.fiProject = 'ready';
      } catch (err) {
        document.documentElement.dataset.fiProject = 'error';
        setHint('恢复内嵌工程失败：' + err.message, true);
      } finally {
        busy.hidden = true;
      }
    })();
  }
}
