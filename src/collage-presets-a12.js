/* A12 presets use editable source crops and geometric ranges. */
const A12_PRESETS = [
  {key: 'archive', name: '档案版', desc: '纸色留白、主图和两张横向细节。'},
  {key: 'echo', name: '局部回声', desc: '在原画面上叠放放大的局部和两道细框。'},
  {key: 'diagonal', name: '斜向三联', desc: '纸面上的三块斜切图像，使用可编辑的几何路径。'}
];

const A12_PRESET_PAPER = '#f2ecdf';
const A12_PRESET_INK = '#203556';

function a12PresetSize(old, width, height) {
  const w = Math.min(Math.ceil(width), 12000, Math.floor(32e6 / old.h));
  const h = Math.min(Math.ceil(height), 12000, Math.floor(32e6 / w));
  return {w, h};
}

function a12PresetPlace(layer, box, doc) {
  return Object.assign(layer, {
    x: box.x / doc.w, y: box.y / doc.h,
    w: box.w / doc.w, h: box.h / doc.h
  });
}

function a12PresetElement(key, label, box, doc, params) {
  const layer = a12PresetPlace(newLayer(key), box, doc);
  Object.assign(layer, {label, opacity: 1});
  Object.assign(layer.p, params);
  return layer;
}

function a12PresetTitle(text, x, y, width, size, doc) {
  const box = {x, y: y - size * 1.1, w: width, h: size * 2.2};
  return a12PresetElement('eltext', text, box, doc, {
    text, x: 0, y: .5, size: size / box.h, face: 'sans',
    bold: '1', tracking: .035, color: A12_PRESET_INK
  });
}

function a12PresetFrame(label, frame, width, color, doc) {
  const box = {
    x: frame.x - width, y: frame.y - width,
    w: frame.w + width * 2, h: frame.h + width * 2
  };
  return a12PresetElement('elrect', label, box, doc, {
    x: width / box.w, y: width / box.h,
    w: frame.w / box.w, h: frame.h / box.h,
    fill: '0', color, thick: width / Math.min(box.w, box.h)
  });
}

// Fit the destination aspect inside each source window without stretching pixels.
function a12PresetCrop(source, window, box) {
  const ratio = box.w / box.h * source.h / source.w;
  const w = Math.min(window.w, window.h * ratio);
  const h = w / ratio;
  return {
    x: window.x + (window.w - w) / 2,
    y: window.y + (window.h - h) / 2,
    w, h
  };
}

function a12PresetArchive(old, source) {
  const doc = a12PresetSize(old, old.w + Math.min(old.w * .72, old.h * .85), old.h * 1.12);
  const {w, h} = doc;
  const margin = Math.min(w, h) * .052;
  const columnX = w * .645;
  const columnWidth = w - margin - columnX;
  const detailHeight = Math.min(h * .22, columnWidth / 1.75);
  const upper = {x: columnX, y: h * .34, w: columnWidth, h: detailHeight};
  const lower = {...upper, y: upper.y + detailHeight + h * .065};
  const upperCrop = a12PresetCrop(source, {x: .16, y: .27, w: .76, h: .21}, upper);
  const lowerCrop = a12PresetCrop(source, {x: .12, y: .50, w: .78, h: .23}, lower);

  const baseWidth = BASE.w * old.w;
  const baseHeight = BASE.h * old.h;
  const mainWidth = columnX - margin * 2;
  const scale = Math.min(1, mainWidth / baseWidth, (h - margin * 2) / baseHeight);
  const main = {
    x: margin + (mainWidth - baseWidth * scale) / 2,
    y: (h - baseHeight * scale) / 2,
    w: baseWidth * scale, h: baseHeight * scale
  };

  return () => {
    a12ResizeDocument(w, h, 'left');
    DOC.background = A12_PRESET_PAPER;
    includeBase = true;
    a12PresetPlace(BASE, main, doc);
    layers.push(
      a12Image(0, upperCrop, upper, '档案 · 上部细节'),
      a12Image(0, lowerCrop, lower, '档案 · 下部细节'),
      a12PresetTitle('ARCHIVE', columnX, h * .22, columnWidth, Math.min(columnWidth / 5, h * .076), doc)
    );
  };
}

function a12PresetEcho(doc, source) {
  const {w, h} = doc;
  const box = {x: w * .17, y: h * .45, w: w * .72, h: Math.min(h * .28, w * .51)};
  const crop = a12PresetCrop(source, {x: .24, y: .295, w: .55, h: .155}, box);
  const line = Math.max(1, Math.min(w, h) * .002);
  const lightFrame = {
    x: box.x - w * .038, y: box.y - h * .036,
    w: box.w + w * .026, h: box.h + h * .052
  };
  const darkFrame = {
    x: box.x + w * .023, y: box.y + h * .023,
    w: box.w + w * .014, h: box.h + h * .023
  };

  return () => {
    const detail = a12Image(0, crop, box, '回声 · 放大剪片');
    detail.border = {width: line * 2, color: A12_PRESET_PAPER};
    layers.push(
      a12PresetFrame('回声 · 浅色细框', lightFrame, line, A12_PRESET_PAPER, doc),
      a12PresetFrame('回声 · 深蓝细框', darkFrame, line, A12_PRESET_INK, doc),
      detail
    );
  };
}

function a12PresetDiagonal(old, source) {
  const doc = a12PresetSize(old, Math.max(old.w, old.h * .88), old.h);
  const {w, h} = doc;
  const windows = [
    {x: .06, y: .12, w: .54, h: .60},
    {x: .27, y: .20, w: .53, h: .55},
    {x: .41, y: .38, w: .54, h: .55}
  ];
  const panels = windows.map((window, i) => {
    const box = {x: w * (.058 + i * .301), y: h * (.235 + i * .104), w: w * .283, h: h * .42};
    return {box, crop: a12PresetCrop(source, window, box)};
  });

  return () => {
    if (w !== old.w) a12ResizeDocument(w, h, 'center');
    DOC.background = A12_PRESET_PAPER;
    // The full base would cover the paper gaps. Its visibility is part of the layout undo.
    includeBase = false;
    panels.forEach(({box, crop}, i) => {
      const panel = a12Image(0, crop, box, '三联 · 剪片 ' + (i + 1));
      panel.range = {tool: 'poly', inverted: false, nodes: [
        {x: .20, y: 0, hx: 0, hy: 0},
        {x: 1, y: .085, hx: 0, hy: 0},
        {x: .80, y: 1, hx: 0, hy: 0},
        {x: 0, y: .915, hx: 0, hy: 0}
      ]};
      layers.push(panel);
    });
    layers.push(a12PresetTitle('TRIPTYCH', w * .058, h * .125, w * .75, Math.min(w * .075, h * .066), doc));
  };
}

function a12ApplyPreset(key, options={}) {
  const preset = A12_PRESETS.find(item => item.key === key);
  if (!preset) throw Error('未知的构图预设');
  const source = {w: img?.naturalWidth, h: img?.naturalHeight};
  if (!(source.w > 0 && source.h > 0)) throw Error('请先上传图片');
  const doc = docSize();
  if (![doc.w, doc.h].every(value => Number.isInteger(value) && value > 0 && value <= 12000) ||
      doc.w * doc.h > 32e6) {
    throw Error('画布上限：单边 12000 px、总计 3200 万像素');
  }
  const build = {archive: a12PresetArchive, echo: a12PresetEcho, diagonal: a12PresetDiagonal}[key];
  const apply = build ? build(doc,source) : a23Preset(key,doc,options);
  return a12CommitPreset(preset.name,apply);
}
