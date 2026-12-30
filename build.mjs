import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(repoRoot, 'src');
const distDir = path.join(repoRoot, 'dist');
const docsDir = path.join(repoRoot, 'docs');
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(docsDir, { recursive: true });

const a10Files = ['common','image','print','pattern','type','layout','finish'];
const effectFiles = [
  ...a10Files.map(group => 'effects-a10-' + group + '.js'),
  ...['image','overlay','layout'].map(group => 'effects-a16-' + group + '.js'),
  ...['print','pattern','layout'].map(group => 'effects-a17-' + group + '.js'),
  ...['image','form','layout','finish'].map(group => 'effects-a19-' + group + '.js'),
  ...['image','form'].map(group => 'effects-a20-' + group + '.js'),
  'effects-a35.js',
  'effects-a36.js'
];
const a10Sources = effectFiles.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const refs = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/technique-refs.json'), 'utf8'));
const pictures = 0;
let s=fs.readFileSync(path.join(root,'baseline-v0.5.html'),'utf8');
const marker='  /* ============ 效果器联动外观（随激活的效果叠加） ============ */';
const a=s.indexOf(marker),b=s.indexOf('</style>',a);if(a<0||b<0)throw Error('Missing CSS marker');
s=s.slice(0,a)+fs.readFileSync(path.join(root,'branch.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a2.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a8.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a11.css'),'utf8')+String.fromCharCode(10)+fs.readFileSync(path.join(root,'ui-a12.css'),'utf8')+String.fromCharCode(10)+fs.readFileSync(path.join(root,'collage-a12.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a13.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a15.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a16.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a18.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a21.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a22.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'presets-a23.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a25.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a26.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a27.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a29.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a32.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a33.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a34.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a35.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a36.css'),'utf8')+'\n'+s.slice(b);
s=s.replace("mode: 'layer',                       // 'layer' = 独立图层框 / 'filter' = 整幅滤镜（跟随原图）", "mode: defaultLayerMode(k),");
s=s.replace("L.mask = false; L.mode = 'layer';", "L.mask = false; setLayerMode(L,defaultLayerMode(L.key));");
s=s.replace("t === 'layer' ? LAYER_DEFAULTS[k] : (E.params.find", "t === 'layer' ? (k === 'mode' ? defaultLayerMode(L.key) : LAYER_DEFAULTS[k]) : (E.params.find");
s=s.replace("d: 'layer', lb: '作为'", "d: defaultLayerMode(L.key), lb: '作为'");
s=s.replace("const wave = new Int32Array(w);\n  for (let x=0;x<w;x++) wave[x] = ((x/p.wav|0) + ((x/11|0)%2)) % 3;",
 "const axis = rotateVector(1, 0, fx.angle || 0);\n  const wave = new Int32Array(w);\n  for (let x=0;x<w;x++) wave[x] = ((x/p.wav|0) + ((x/11|0)%2)) % 3;\n  const mod = (value, size) => ((value % size) + size) % size;");
s=s.replace("if (((y + wave[(x + offX + w) % w] + offY) % period) >= lineW) continue;",
 "const u = Math.floor((x-w/2)*axis.x + (y-h/2)*axis.y + w/2 + 1e-8);\n    const v = Math.floor(-(x-w/2)*axis.y + (y-h/2)*axis.x + h/2 + 1e-8);\n    if (mod(v + wave[mod(u + offX, w)] + offY, period) >= lineW) continue;");
s=s.replace("{k:'ink', t:'color', d:'#1A1A1A', lb:'第一组'},",
 "{k:'curve', t:'range', d:0, min:-1, max:1, st:.01, lb:'栅线弯曲'},\n      {k:'chirp', t:'range', d:0, min:-1, max:1, st:.01, lb:'疏密渐变'},\n      {k:'fadeEdge', t:'range', d:0, min:0, max:.45, st:.005, lb:'边缘淡出'},\n      {k:'ink', t:'color', d:'#1A1A1A', lb:'第一组'},");
s=s.replace('const keep = p.bg === \'paper\', base = p.base, amt = p.amt;',
 'const keep = p.bg === \'paper\', base = p.base, amt = p.amt;\n  const periodScale = Math.min(w,h);');
s=s.replace('const u1 = dx*c1 + dy*s1, u2 = dx*c2 + dy*s2;',
 'let u1 = dx*c1 + dy*s1, u2 = dx*c2 + dy*s2;\n      if(p.curve||p.chirp){\n        const tangent=(-dx*Math.sin(a2)+dy*Math.cos(a2))/periodScale;\n        const normal=(dx*Math.cos(a2)+dy*Math.sin(a2))/periodScale;\n        u2 += (p.curve*tangent*tangent+p.chirp*normal*Math.abs(normal))*(periodScale/P2)*.30;\n      }');
s=s.replace('const k1 = clamp((t - f1)*P1 + .5, 0, 1), k2 = clamp((t - f2)*P2 + .5, 0, 1);',
 'const edge=p.fadeEdge?clamp(Math.min(x,w-1-x,y,h-1-y)/(periodScale*p.fadeEdge),0,1):1;\n      const fade=edge*edge*(3-2*edge);\n      const k1 = clamp((t - f1)*P1 + .5, 0, 1)*fade, k2 = clamp((t - f2)*P2 + .5, 0, 1)*fade;');
const inject=['effects-a2.js','basics-a3.js','effects-a4.js','effects-a5.js','effects-a6.js','image-a7.js','effects-a9.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+'\n'+a10Sources+'\n'+fs.readFileSync(path.join(root,'controls-a21.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'basics-a22.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'basics-a35.js'),'utf8');
s=s.replace('const '+String.fromCharCode(36)+' = s => document.querySelector(s);',inject+'\nconst '+String.fromCharCode(36)+' = s => document.querySelector(s);');
s=s.replace('<title>FORM INDEX STUDIO v0.5 · 形态索引工作台</title>','<title>FORM INDEX STUDIO · EDITORIAL A36</title>');
s=s.replace('<span class="ver">V0.5</span>','<span class="ver">EDITORIAL A36</span><span id="branchStatus"></span>');
s=s.replace(
  "  srcZoom: 1, srcX: .5, srcY: .5, fxZoom: 1, fxX: 0, fxY: 0,",
  "  srcZoom: 1, srcX: .5, srcY: .5, fit: 'stretch', fxZoom: 1, fxX: 0, fxY: 0,"
);
s=s.replace(
  "const BLENDS = [['source-over','正常'],['multiply','正片叠底'],['screen','滤色'],['overlay','叠加'],['lighten','变亮'],['darken','变暗']];",
  "const BLENDS = [['source-over','正常'],['multiply','正片叠底'],['screen','滤色'],['overlay','叠加'],['soft-light','柔光'],['color-dodge','颜色减淡'],['lighten','变亮'],['darken','变暗'],['difference','差值'],['color','颜色'],['luminosity','明度']];"
);
s=s.replace(
  "    srcZoom: 1, srcX: .5, srcY: .5,       // 原图取景",
  "    srcZoom: 1, srcX: .5, srcY: .5, fit: 'stretch', // 原图取景与比例适配"
);
s=s.replace(
  "    f += subHtml('SRC', '原图取景', 'src');",
  "    f += subHtml('SRC', '原图取景', 'src') +\n      ctlHtml({ fit: L.fit || 'stretch' }, { k: 'fit', t: 'seg', d: 'stretch', lb: '比例适配', opts: [['stretch', '拉伸'], ['cover', '等比裁切'], ['contain', '等比完整']] }, 'layer');"
);
s=s.replace(
  "    if (g === 'src' || g === 'frame') { L.srcZoom = 1; L.srcX = .5; L.srcY = .5; }",
  "    if (g === 'src' || g === 'frame') { L.srcZoom = 1; L.srcX = .5; L.srcY = .5; L.fit = 'stretch'; }"
);
// A7 modifies generated output only. The historical baseline is immutable.
function replaceBlock(start,end,text){
 const a=s.indexOf(start),b=s.indexOf(end,a);if(a<0||b<0)throw Error('Missing A7 block '+start);
 s=s.slice(0,a)+text+'\n\n'+s.slice(b);
}
replaceBlock('function renderTo(ctx, W, H, tag) {','function render() {',['geometry-a13.js','range-a11.js','mask-a26.js','rotation-a14.js','cutout-a35.js','transforms-a27.js','preview-cache-a28.js','performance-a30.js','compositing-a36.js','core-a7.js'].map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n'));
replaceBlock('function loadFile(filesIn) {','function loadUrl(u)', '');
s=s.replace('const W0 = img.naturalWidth, H0 = img.naturalHeight;','const W0 = docSize().w, H0 = docSize().h;');
s=s.replace('const W = img.naturalWidth, H = img.naturalHeight;','const W = docSize().w, H = docSize().h;');
s=s.replace("layers = []; selId = null; BASE =", "DOC = img ? {w:img.naturalWidth,h:img.naturalHeight} : null; layers = []; selId = null; BASE =");
s=s.replace("img.naturalWidth + '×' + img.naturalHeight + '<b>'","docSize().w + '×' + docSize().h + '<b>'");
s=s.split('\n').filter(line=>!line.trimStart().startsWith("ctlHtml(L, { k: 'mode', t: 'seg'") && !line.trimStart().startsWith("ctlHtml({ mask: L.mask ? '1' : '0' }")).join('\n');
s=s.replace('想单独摆放，到「合成」页改成独立图层。','想单独摆放，可切换顶部的作用方式开关。');
s=s.replace('p.cell * fx.zoom), ang = p.ang*Math.PI/180', 'p.cell * fx.zoom), ang = (p.ang+(fx.angle||0))*Math.PI/180');
s=s.replace('const a1 = p.ang*Math.PI/180, a2 = (p.ang + p.delta)*Math.PI/180;', 'const direction = p.ang+(fx.angle||0);\n  const a1 = direction*Math.PI/180, a2 = (direction+p.delta)*Math.PI/180;');
s=s.replace('整幅滤镜：不吃图层框，铺在原图所在的位置上，原图移动缩放它就跟着动。','调整滤镜：处理下方所有可见内容，不复制源图片；不透明度控制强度，保留透明空白。');
s=s.replace('这一层是<b>整幅滤镜</b>，位置大小跟随原图——要动它就动原图（画布右上角切到「01 原图层」）。','这一层是<b>下方合成滤镜</b>，覆盖当前画布，无独立图片框。图案型效果仍可调图案大小。');
s=s.replace('title="整幅滤镜：跟随原图"','title="处理下方合成结果"');

s=s.replace("img.naturalWidth + ' × ' + img.naturalHeight + ' PX'","docSize().w + ' × ' + docSize().h + ' PX'");
s=s.replace("是整幅滤镜，跟随原图 → 按 V 切到原图层","是调整滤镜，处理下方合成 → 上下移动图层改变作用范围");
s=s.replace("当前层没有独立框，一并 = 只动原图（整幅滤镜跟随）","调整层没有独立框；一并操作仅移动原图");
s=s.replace("已隐藏原图：只输出效果层（透明底）；整幅滤镜仍按原图位置铺放","已隐藏原图：仅合成可见图层；调整层处理下方内容");
s=s.replace("title=\"换一组图片（最多 8 张）\">换图","title=\"追加图片到画布（最多 8 张）\">加图");
s=s.replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content');
replaceBlock('function syncChips() {','function loadUrl(u)', 'function syncChips() {}');
s=s.replace('const put = (k, v, t) => { if (t === \'layer\') L[k] = v; else L.p[k] = v; };',
  'const put = (k, v, t) => { if (t !== \'layer\') L.p[k] = v; else if (k === \'mode\') setLayerMode(L,v); else L[k] = v; };');
s=s.replace('L.p = JSON.parse(JSON.stringify(src.p));','L.p = JSON.parse(JSON.stringify(src.p)); L.range = copyRange(src.range); L.crop = src.crop ? {...src.crop} : null; L.cutout = src.cutout ? {...src.cutout} : null; L.shadow = src.shadow ? {...src.shadow} : null; L.blendIf = src.blendIf ? {...src.blendIf} : null; L.border = src.border ? {...src.border} : null; L.label = src.label; L.materialTransform = src.materialTransform ? {...src.materialTransform} : undefined; L.effectTransform = src.effectTransform ? {...src.effectTransform} : undefined;');
s=s.replace('if (doBase) BASE = { x: 0, y: 0, w: 1, h: 1 };','if (doBase) BASE = { x: 0, y: 0, w: 1, h: 1, range: BASE.range, cutout: BASE.cutout };');
s=s.replace('覆盖当前画布，无独立图片框。','默认覆盖整幅画布，可用「作用范围」绘制局部区域。');
s=s.replace("L.mask = false; L.mode = 'layer';", "L.mask = false; setLayerMode(L,'layer');");
// Keep the 960px effect reference while sizing the preview and viewport independently.
s=s.replace('let PREVIEW_LONG = 960;            // 标准预览长边；参数里的 px 都以它为基准',
 'const EFFECT_REFERENCE_LONG = 960;\nlet previewQuality = "auto";');
s=s.replace('const full = sizeFor(PREVIEW_LONG);\n  const draft = fastMode && lastFullMs > 45;\n  const sz = draft ? sizeFor(PREVIEW_LONG * .5) : full;',
 'const sz = a30PreviewSize();\n  const draft = sz.draft;');
s=s.replace("' · PREVIEW ' + full.W + '×' + full.H", "' · PREVIEW ' + sz.W + '×' + sz.H");
s=s.replace("const full = sizeFor(PREVIEW_LONG), cv = $('#cv');", "const {w:W,h:H} = docSize(), cv = $('#cv');");
s=s.replace('full.W * zoom','W * zoom').replace('full.H * zoom','H * zoom');
s=s.replace("const wrap = $('#cvwrap'), full = sizeFor(PREVIEW_LONG);", "const wrap = $('#cvwrap'), {w:W,h:H} = docSize();");
s=s.replace('aw / full.W, ah / full.H','aw / W, ah / H').replaceAll('clamp(z, .1, 6)','clamp(z, .01, 6)').replaceAll('ah / H), .1, 2','ah / H), .01, 2');
s=s.replace('<button class="btn" id="dl"', '<button class="btn ghost" id="undoDocument" type="button" title="撤销 · Ctrl+Z" disabled>撤销</button><button class="btn ghost" id="redoDocument" type="button" title="重做 · Ctrl+Shift+Z / Ctrl+Y" disabled>重做</button><select class="preview-quality" id="previewQuality" aria-label="预览质量" title="预览质量"><option value="fast">流畅 · 960</option><option value="auto" selected>清晰 · 4 MP</option><option value="native">原尺寸</option></select><button class="btn" id="dl"');
s=s.replace("const im = new Image();\n  im.onload = () => {\n    img = im; images = [im]; imgName = 'url';",
 "if (!/^(file:|blob:|data:image\\/)/i.test(u)) return;\n  const im = new Image();\n  im.onload = () => {\n    if (img) return;\n    img = im; images = [im]; imgName = 'url'; DOC={w:im.naturalWidth,h:im.naturalHeight}; syncDocumentImage();");
s=s.replace("'fxY', 'w', 'h'].forEach", "'fxY', 'w', 'h', 'rotation', 'fxRotation', 'fit'].forEach");
s=s.replace('    p,\n  };\n}\n\n/* ---------- 图层栈', '    rotation: E.noSrc ? 0 : frameAngle(BASE),\n    p,\n  };\n}\n\n/* ---------- 图层栈');
s=s.replace("if (doLayer) { L.x = 0; L.y = 0; L.w = 1; L.h = 1; }", "if (doLayer) { L.x = 0; L.y = 0; L.w = 1; L.h = 1; L.rotation = 0; }");
s=s.replace("if (g === 'box' || g === 'frame') { L.x = 0; L.y = 0; L.w = 1; L.h = 1; }",
 "if (g === 'box' || g === 'frame') { L.x = 0; L.y = 0; L.w = 1; L.h = 1; L.rotation = 0; }");
s=s.replace('  const x1 = Math.min(b.x, l.x), y1 = Math.min(b.y, l.y);\n  const x2 = Math.max(b.x + b.w, l.x + l.w), y2 = Math.max(b.y + b.h, l.y + l.h);',
 '  const {w,h} = docSize();\n  const bb=placedBounds(b,frameAngle(BASE),w,h), ll=placedBounds(l,frameAngle(L),w,h);\n  const x1=Math.min(bb.x,ll.x), y1=Math.min(bb.y,ll.y);\n  const x2=Math.max(bb.x+bb.w,ll.x+ll.w), y2=Math.max(bb.y+bb.h,ll.y+ll.h);');
s=s.replace("fb.className = 'k-' + t.kind;", "fb.className = 'k-' + t.kind;\n  const angle = t.kind === 'base' ? frameAngle(BASE) : t.kind === 'layer' ? frameAngle(L) : 0;\n  fb.style.transform = 'rotate('+angle+'deg)';\n  fb.querySelector('.tag2').style.transform = 'rotate('+(-angle)+'deg)';");
s=s.replace("put(fb.querySelector('.gb'), t.b);\n    put(fb.querySelector('.gl'), t.l);",
 "const gb=fb.querySelector('.gb'), gl=fb.querySelector('.gl');\n    put(gb,t.b);put(gl,t.l);\n    gb.style.transform='rotate('+frameAngle(BASE)+'deg)';gl.style.transform='rotate('+frameAngle(L)+'deg)';");
s=s.replace('Math.max(8, t.box.w * R.w)','t.box.w * R.w').replace('Math.max(8, t.box.h * R.h)','t.box.h * R.h');
replaceBlock('function initFramebox() {','function nudge(',fs.readFileSync(path.join(root,'frame-a13.js'),'utf8'));
s=s.replace("paramsHtml(E.params, L.p, 'param')","a21ParamHtml(L.key, E.params, L.p)");
s=s.replace("const PATTERN_FX = ['halftone', 'linegraph', 'hazard', 'pointlineplane', 'moire', 'pixel'];", '');
replaceBlock('  if (PATTERN_FX.indexOf(L.key) >= 0) {','  if (!isFilter) f +=', '  f += a21TransformHtml(L);');
s=s.replace("L.p = JSON.parse(JSON.stringify(src.p));", "a21InheritGroup(L,src); L.p = JSON.parse(JSON.stringify(src.p));");
replaceBlock('    if (i < 0 || j < 0 || j >= layers.length) return;', "    refreshAll();\n  };\n  box.querySelectorAll('[data-up]')",
'    if (i < 0 || j < 0 || j >= layers.length || !a21MoveLayer(id,j)) return;');
const textareaStart="  if (it.t === 'text') {";
s=s.replace(textareaStart,"  if (it.t === 'textarea') {\n    const content = esc(v == null ? it.d : v);\n    return '<div class=\"ctl tall\">'+lb+'<textarea class=\"txt wide a22-copy\" data-p=\"'+it.k+'\"'+T+' rows=\"3\">'+String.fromCharCode(10)+content+'</textarea>'+rst+'</div>';\n  }\n"+textareaStart);
s=s.replace("input[type=text][data-p]","input[type=text][data-p],textarea[data-p]");
s=s.replace("    if (k === 'mode' && t === 'layer') { buildParams(); buildLayers(); }",
  "    if (k === 'mode' && t === 'layer') { buildParams(); buildLayers(); }\n    if (t === 'param' && E.cat === 'basic' && ['mode','operation','gradient','fit','outline','auto','vertical'].includes(k)) buildParams();");
const ratingSource=fs.readFileSync(path.join(root,'effect-ratings-a29.js'),'utf8');
const ratingKeyGroups=vm.runInNewContext(ratingSource+'\n[...A29_COMMON,...A29_CONDITIONAL]');
const catalogStart=s.indexOf('const CATS =');
const catalogEnd=s.indexOf('const fxNo =',catalogStart);
const ratedCatalog=new Set(vm.runInNewContext(s.slice(catalogStart,catalogEnd)+'\nFX_ORDER;'));
if(new Set(ratingKeyGroups).size!==ratingKeyGroups.length)throw Error('Duplicate A29 rating override');
const unknownRatings=ratingKeyGroups.filter(key=>!ratedCatalog.has(key));
if(unknownRatings.length)throw Error('Unknown A29 rated effects '+unknownRatings.join(', '));
const ratingAnchor='/* ---------- 分类页签 ---------- */';
if(!s.includes(ratingAnchor))throw Error('Missing effect category anchor');
s=s.replace(ratingAnchor,ratingSource+'\n'+ratingAnchor);
s=s.replace("[{ id: 'all', cn: '全部', en: 'ALL' }].concat(CATS)","[{ id: 'all', cn: '全部', en: 'ALL' }, A29_TAB].concat(CATS)");
s=s.replace("const keys = (c.id === 'all' ? FX_ORDER : FX_ORDER.filter(k => EFFECTS[k].cat === c.id)).filter(fxMatches);",
  "const rated = c.id === A29_TAB.id;\n    const keys = (c.id === 'all' || rated ? FX_ORDER : FX_ORDER.filter(k => EFFECTS[k].cat === c.id)).filter(fxMatches);");
s=s.replace("const live = layers.some(l => l.on && keys.indexOf(l.key) >= 0);",
  "const live = !rated && layers.some(l => l.on && keys.indexOf(l.key) >= 0);");
s=s.replace("b.innerHTML = (CAT_SHORT[c.id] || c.cn) + '<sup>' + keys.length + '</sup>';",
  "b.dataset.category = c.id;\n    b.setAttribute('aria-pressed', String(curCat.v === c.id));\n    b.innerHTML = rated ? c.cn : (CAT_SHORT[c.id] || c.cn) + '<sup>' + keys.length + '</sup>';");
s=s.replace("b.onclick = () => { curCat.v = c.id; buildCats(); buildCards(); };",
  "b.onclick = () => {\n      const changed = curCat.v !== c.id;\n      curCat.v = c.id;\n      if (changed) $('#cards').scrollTop = 0;\n      const focused = document.activeElement === b;\n      buildCats(); buildCards();\n      if (focused) box.querySelector('[data-category='+c.id+']').focus({preventScroll:true});\n    };");
s=s.replace("  const nOn = new Set(layers.filter(l => l.on).map(l => l.key)).size;",
  "  a29RatingNav();\n  const nOn = new Set(layers.filter(l => l.on).map(l => l.key)).size;");
s=s.replace("  d.addEventListener('click', ev => {\n    const a = ev.target.closest('[data-a]');",
  "  a29Mark(d,k);\n  d.addEventListener('click', ev => {\n    const a = ev.target.closest('[data-a]');");
s=s.replace("  const sec = t => { const s = document.createElement('div'); s.className = 'sec'; s.textContent = t; box.appendChild(s); };",
  "  const sec = (text, hint) => {\n    const section = document.createElement('div');\n    section.className = hint ? 'sec a29-rating-section' : 'sec'; section.textContent = text;\n    if (hint) section.title = hint;\n    box.appendChild(section);\n  };");
s=s.replace("  if (curCat.v === 'all') {\n    const pk =", "  if (curCat.v === A29_TAB.id) {\n    a29RatingCards(add, sec);\n  } else if (curCat.v === 'all') {\n    const pk =");
s=s.replace("(CAT_SHORT[curCat.v] || '')", "(curCat.v === A29_TAB.id ? '评级' : CAT_SHORT[curCat.v] || CATS.find(c => c.id === curCat.v)?.cn || '')");
s=s.replace('function beginFast() { fastMode = true; }',
  'function beginFast() { if(!fastMode)a30DragPreview=null; fastMode = true; }');
s=s.replace('if (!fastMode) return; fastMode = false; requestRender();',
  'if (!fastMode) return; fastMode = false; a30DragPreview=null; if (typeof a32EndFast === "function") a32EndFast(); else requestRender();');
s=s.replace("$('#dl').addEventListener('click', exportFull);",
  "$('#dl').addEventListener('click', () => exportFull());");
if(!s.includes('() => exportFull()'))throw Error('Missing exportFull delegate');
s=s.replace("window.addEventListener('pointercancel', endFast);",
  "window.addEventListener('pointercancel', endFast);\nwindow.addEventListener('blur', endFast);");
if(s.includes('PREVIEW_LONG'))throw Error('Stale preview reference');

const headMatch=s.match(/<head>\r?\n?([\s\S]*?)\r?\n?<\/head>/);
const bodyScriptIdx=s.indexOf('<script>\nwindow.onerror')>=0?s.indexOf('<script>\nwindow.onerror'):s.indexOf('<script>\r\nwindow.onerror');
const bodyOpenIdx=s.indexOf('<body>');
if(!headMatch||bodyOpenIdx<0||bodyScriptIdx<0)throw Error('Cannot extract clean template skeleton');
const cleanTemplate={
  headMeta:'<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">',
  bodyHtml:s.slice(bodyOpenIdx+'<body>'.length,bodyScriptIdx).trim()
};
s=s.slice(0,bodyScriptIdx)+'<script data-fi-core>\nwindow.__FI_CLEAN_TEMPLATE__='+JSON.stringify(cleanTemplate).replaceAll('<','\\u003c')+';\n</script>\n<script data-fi-core>'+s.slice(bodyScriptIdx+'<script>'.length);

const aiGuide=vm.runInNewContext(fs.readFileSync(path.join(root,'ai-guide-a34.js'),'utf8')+'\nA34_AI_GUIDE;');
const expectedPlaybooks=['sandwich-archive','ariiol-blueprint-slice','asymmetric-contact-proof','nocturne-elevation','cyber-specimen-hud','gallery-vandal-exhibit'];
if(!aiGuide||aiGuide.edition!=='A36'||JSON.stringify((aiGuide.playbooks||[]).map(p=>p.id))!==JSON.stringify(expectedPlaybooks)){
  throw Error('Invalid A36 AI guide playbooks list');
}
for(const pb of aiGuide.playbooks){
  for(const grp of pb.groupsSkeleton||[]){
    for(const ek of grp.recommendedKeys||[]){
      if(!ratedCatalog.has(ek))throw Error('Unknown effect key '+ek+' in playbook '+pb.id);
    }
  }
}
const aiGuideJson=JSON.stringify(aiGuide).replaceAll('<','\\u003c');
const aiGuideTag='\n<script id="fi-ai-guide" type="application/json" data-fi-core>\n'+aiGuideJson+'\n</script>';
const aiGuideBytes=Buffer.byteLength(aiGuideTag,'utf8');
if(aiGuideBytes>25*1024)throw Error('A36 #fi-ai-guide exceeds 25 KB hard budget: '+aiGuideBytes+' bytes');

const demoAssets='\n<script data-fi-demo-assets>\nconst BRANCH_REFS='+JSON.stringify(refs).replaceAll('<','\\u003c')+';\nwindow.__FI_BRANCH_REFS__=BRANCH_REFS;\n</script>';
const addon='\n<script data-fi-core>\nwindow.__FI_BRANCH_REFS__=window.__FI_BRANCH_REFS__||{};\n'+fs.readFileSync(path.join(root,'branch.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a2.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a7.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a8.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'ui-a11.js'),'utf8')+String.fromCharCode(10)+fs.readFileSync(path.join(root,'ui-a12.js'),'utf8')+String.fromCharCode(10)+fs.readFileSync(path.join(root,'collage-core-a12.js'),'utf8')+String.fromCharCode(10)+fs.readFileSync(path.join(root,'collage-presets-a12.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'presets-a23.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'strip-export-a24.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'collage-ui-a12.js'),'utf8')+'\n'+['history-a13.js','transforms-ui-a27.js','rotation-ui-a14.js','ui-a13.js','ui-a15.js','ui-a18.js','groups-a21.js','ui-a22.js','canvas-a25.js','canvas-ui-a25.js','aliases-a32.js','performance-a32.js','ui-a32.js','automation-a32.js','ui-a33.js','ui-a34.js','ui-a35.js','ui-a36.js'].map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n')+'\n</script>\n';
s=s.replace('</body>',aiGuideTag+demoAssets+addon+'</body>');
for(const m of s.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)){
  if(/\btype=["']application\/json["']/i.test(m[1]||''))JSON.parse(m[2]);
  else new vm.Script(m[2]);
}

// Build static catalog & schema JSON for sub-100ms Node-native CLI catalog/describe queries
const aliasesSource=fs.readFileSync(path.join(root,'aliases-a32.js'),'utf8');
const catIdx=s.indexOf('const CATS =');
const blendsEnd=s.indexOf('const LS_THEME =',catIdx);
if(catIdx<0||blendsEnd<0)throw Error('Missing catalog markers for static catalog');
const staticCatalog=vm.runInNewContext(
  s.slice(catIdx,blendsEnd)+'\n'+ratingSource+'\n'+aliasesSource+'\n'+`
  (() => {
    const unknownAliases = Object.keys(A32_EFFECT_ALIASES).filter(k => !Object.hasOwn(EFFECTS, k));
    if (unknownAliases.length) throw Error('Unknown A32 alias keys: ' + unknownAliases.join(', '));
    const copy = v => JSON.parse(JSON.stringify(v));
    const defaultLayerMode = k => (EFFECTS[k].noSrc || EFFECTS[k].layerOnly || k === 'image' ? 'layer' : 'filter');
    const modes = k => (defaultLayerMode(k) === 'filter' ? ['filter', 'layer'] : ['layer']);
    const blends = BLENDS.map(([value, label]) => ({ value, label }));
    const effects = FX_ORDER.map(key => {
      const effect = EFFECTS[key];
      const aliases = A32_EFFECT_ALIASES[key] || [];
      return {
        key,
        name: effect.name,
        english: effect.en,
        category: effect.cat,
        rating: a29Grade(key).id,
        defaultMode: defaultLayerMode(key),
        dict: BRANCH_REFS[key]?.term?.id || effect.dict || null,
        ...(aliases.length ? { aliases: [...aliases] } : {}),
        description: effect.desc,
        modes: modes(key),
        input: effect.noSrc ? 'procedural' : 'image',
        params: effect.params.map(({ k, lb, t, d, min, max, st, u, opts }) => ({
          key: k,
          label: lb,
          type: t,
          default: copy(d ?? null),
          ...(min == null ? {} : { min, max, step: st }),
          ...(u ? { unit: u.trim() } : {}),
          ...(opts ? { options: opts.map(([value, label]) => ({ value: String(value), label })) } : {})
        }))
      };
    });
    return { edition: 'A36', count: effects.length, blends, aiGuide, effects };
  })();
  `,
  { localStorage: { getItem: () => null }, BRANCH_REFS: refs, aiGuide }
);

fs.writeFileSync(path.join(distDir, 'form-index-studio-a36.html'), s);
fs.writeFileSync(path.join(distDir, 'form-index-catalog-a36.json'), JSON.stringify(staticCatalog) + '\n');
fs.writeFileSync(path.join(docsDir, 'index.html'), s);
console.log(JSON.stringify({
  edition: 'A36',
  terms: Object.keys(refs).length,
  catalog: staticCatalog.count,
  blends: staticCatalog.blends.length,
  playbooks: aiGuide.playbooks.length,
  aiGuideBytes,
  pictures,
  bytes: Buffer.byteLength(s)
}));
