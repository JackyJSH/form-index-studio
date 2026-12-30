/* A32: colloquial Chinese/English synonym index shared by UI search, FI.automation.catalog, and Node CLI. */
const A32_SYNONYM_GROUPS = [
  [
    ['去白底', '抠图', '去底', '去纯色底', '透明抠图', '自动抠图', '去背景', '抠人物', '绿幕', 'remove-bg', 'chroma'],
    ['image', 'cutout', 'diecut', 'negativespace']
  ],
  [
    ['色卡', '色标', '色标条', '吸色', '自动吸色', '取色', '配色卡', '色板', '主色', 'palette', 'swatch', 'swatches'],
    ['palettebar']
  ],
  [
    ['纸纹', '棉纸', '和纸', '宣纸', '水彩纸', '纤维纹', '纸感', '肌理', 'paper-grain', 'washi', 'cotton'],
    ['papergrain', 'fibermask']
  ],
  [
    ['噪点', '颗粒', '胶片', '胶片颗粒', '砂砾', '杂色', '麻点', '纸噪', 'grain', 'noise', 'grit'],
    ['papergrain', 'lithogrit', 'photocopy', 'copieredge', 'dithering', 'dissolve', 'screenink', 'risostencil']
  ],
  [
    ['暗角', '晕影', '渐晕', '四周压暗', '压暗边缘', '边缘压暗', '边缘染色', 'vignette'],
    ['bokashi', 'colorveil', 'creviceshade']
  ],
  [
    ['柔光渐变', '弥散渐变', '流体渐变', '空气渐变', '氛围底纸', '呼吸底板', '多点渐变', '网格渐变', 'mesh', 'aurora'],
    ['meshgrad']
  ],
  [
    ['渐变', '渐变色', '调色', '滤镜调色', '双色渐变', 'gradient'],
    ['meshgrad', 'gradmap', 'colorveil', 'bokashi', 'duotone', 'splitink', 'valueplanes', 'elrect', 'elpoint']
  ],
  [
    ['描边', '勾线', '线稿', '轮廓', '轮廓线', '外框', '边框', '线框', 'outline', 'stroke', 'border'],
    ['contour', 'woodcut', 'isolines', 'hudframe', 'pageornament', 'borderchain', 'printmarks', 'brackets', 'elrect', 'eltext']
  ],
  [
    ['发光', '辉光', '霓虹', '泛光', '高光', '光晕', '流光', 'bloom', 'glow', 'neon'],
    ['glow', 'phosphorbloom', 'aquagel', 'iridescence', 'chromemetal']
  ],
  [
    ['散景', '移轴', '景深', '背景虚化', '焦外', '光斑', '大光圈', 'bokeh', 'dof', 'tilt-shift', 'lensblur'],
    ['lensblur']
  ],
  [
    ['玻璃', '毛玻璃', '磨砂', '磨砂玻璃', '模糊', '柔焦', '虚化', '折射', '光栅', '倒影', 'glass', 'frosted', 'blur'],
    ['lensblur', 'frostpanel', 'softenedtitle', 'lenticular', 'aquagel', 'watermirror']
  ],
  [
    ['网格', '栏格', '栅格', '参考线', '排版格', '九宫格', '分格', '马赛克', '像素化', 'grid', 'mosaic'],
    ['editgrid', 'modulargrid', 'gridfracture', 'orthogonal', 'pixel', 'photohex', 'contactsheet', 'smallmultiples', 'navquadrants']
  ],
  [
    ['扫描线', '条纹', '横纹', '电视线', '排线', '波纹', 'crt', 'stripe'],
    ['scanlines', 'ridgeline', 'linegraph', 'moire', 'elline', 'opwave']
  ],
  [
    ['复古', '做旧', '旧纸', '报纸', '印刷', '胶印', '孔版', '丝网', '版画', '蓝晒', '撕纸', '磨损', '网点', 'vintage', 'retro', 'riso', 'risograph'],
    ['papergrain', 'photocopy', 'copieredge', 'risostencil', 'overprint', 'halftone', 'comicdot', 'lithogrit', 'screenink', 'woodblockwash', 'pochoir', 'cyanprint', 'tornedge', 'fibermask']
  ],
  [
    ['故障', '故障风', '错位', '色散', '红蓝偏移', '拉丝', '电磁干扰', 'glitch', 'chromatic'],
    ['channeloffset', 'rowglitch', 'pixelsort', 'digitfracture', 'codecblocks', 'waveshift', 'slitscan']
  ],
  [
    ['竖排', '直排', '竖版字', '行距', '偏影', '错版阴影', '色偏阴影', 'vertical', 'leading'],
    ['eltext', 'copyflow', 'sealtype']
  ],
  [
    ['标题', '大字', '排版字', '文字排版', '印章', '角标', '微标', '图例', '标注', '读数框', '准星', 'hud', 'typography', 'badge'],
    ['eltext', 'palettebar', 'sanslevels', 'stretchhead', 'depthheadline', 'softenedtitle', 'typefield', 'typorhythm', 'sealtype', 'microlabel', 'hudframe', 'hudreticle', 'legend', 'surfacecallout']
  ],
  [
    ['挖空', '裁切', '镂空', '遮罩', '蒙版', '剪纸', '拼贴', '切片', 'cutout', 'mask', 'collage'],
    ['image', 'elrect', 'diecut', 'negativespace', 'cutout', 'tornedge', 'photomontage', 'phototypo', 'forecrop']
  ],
  [
    ['丁达尔', '光束', '光线栈', '体积光', '空气射线', '主光轴', '射线光', '耶稣光', 'tyndall', 'godrays', 'lightbeam', 'volumetric'],
    ['lightbeam']
  ],
  [
    ['受光', '边缘光', '轮廓光', '环境光', '背光', '去贴纸感', '立绘打光', '重打光', '白灯笼脸', 'relight', 'rimlight', 'ao'],
    ['relight']
  ],
  [
    ['封膜', '印刷封膜', '高反差保留', '微锐化', '末级统一', '矿石白', '抬黑', '胶片封膜', 'highpass', 'printseal', 'acutance'],
    ['printseal']
  ],
  [
    ['同角网点', '单角网点', '渐变网点', '半调幕', '零彩偏网点', '舟味网点', '波点渐变', 'monohalftone', 'halftone-curtain'],
    ['monohalftone']
  ],
  [
    ['跨界字', '双极字', '刀切字', '双色切字', '正负反白', '阴阳字', 'knifetype', 'dual-polarity', 'split-type'],
    ['knifetype']
  ],
  [
    ['建筑线稿', '先锋线稿', '白盒线稿', '线稿场', '信息场', '技术线稿', '空间呼吸线稿', 'ariiol', 'archline', 'blueprint-line'],
    ['archline']
  ],
  [
    ['票据', '车票', '档案签', '标本签', '热敏贴', '工业铭牌', '三段票', '副券', '条形码', 'ticket', 'specimentag', 'thermal-tag', 'barcode'],
    ['specimentag']
  ],
  [
    ['斑驳', '印章磨损', '咬纹', '飞白', '干墨', '残墨', '剥落墨迹', 'distress', 'inkwear', 'grunge', 'blendif'],
    ['inkwear']
  ],
  [
    ['亚克力', '塑封袋', '标本袋', '折射框', '玻璃厚边', '焦散边', '透明封套', 'acrylic', 'sleeve', 'refraction', 'caustic'],
    ['acrylicframe']
  ],
  [
    ['导视箭', '箭头', '穿插箭头', '共轴箭', '构成箭头', '测距线', '动线箭头', 'guidearrow', 'chevron', 'arrow'],
    ['guidearrow']
  ]
];

const A32_EFFECT_ALIASES = (() => {
  const table = Object.create(null);
  for (const [terms, keys] of A32_SYNONYM_GROUPS) {
    for (const key of keys) {
      const bucket = table[key] || (table[key] = []);
      for (const term of terms) {
        if (!bucket.includes(term)) bucket.push(term);
      }
    }
  }
  return table;
})();

function a32ScoreCatalogEntry(entry, description, aliases, tokens) {
  if (!tokens.length) return 1;
  const key = String(entry.key || '').toLowerCase();
  const name = String(entry.name || '').toLowerCase();
  const english = String(entry.english || '').toLowerCase();
  const category = String(entry.category || '').toLowerCase();
  const rating = String(entry.rating || '').toLowerCase();
  const defaultMode = String(entry.defaultMode || '').toLowerCase();
  const dict = String(entry.dict || '').toLowerCase();
  const desc = String(description || '').toLowerCase();
  const aliasList = (aliases || []).map(a => String(a).toLowerCase());
  const aliasJoined = aliasList.join(' ');
  const full = [key, name, english, category, rating, defaultMode, dict, aliasJoined, desc].join(' ');

  let score = 0;
  for (const token of tokens) {
    if (!full.includes(token)) return 0;
    if (key === token || name === token || aliasList.includes(token)) score += 30;
    else if (key.includes(token) || name.includes(token) || english.includes(token)) score += 18;
    else if (aliasJoined.includes(token) || dict.includes(token)) score += 12;
    else if (category === token || rating === token || defaultMode === token) score += 8;
    else score += 4;
  }
  return score;
}
