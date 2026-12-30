/* A34 -> A36: Self-discoverable AI design playbooks (6 master playbooks), physical synthesis rules & 4-view QA diagnostics.
 * Compiled by build.mjs into <script id="fi-ai-guide" type="application/json" data-fi-core> and form-index-catalog-a36.json.
 */
const A34_AI_GUIDE = {
  schema: 'form-index-ai-guide-v1',
  edition: 'A36',
  antiTemplatePledge:
    '【反死板模板铁律】本指引与 6 套路数仅作「结构骨架、物理光影逻辑、诊断判据与审美红线启发」，严禁照抄任何示例文案、编号或死板套壳盲套色盘！每次施工前必须亲眼诊断原图禁区、唯一主光轴与画内吸色锚点，按图量身定制。',
  discovery: {
    htmlSelector: 'script#fi-ai-guide[type="application/json"]',
    preservedInEditableHtml: true,
    browserApi: [
      'FI.automation.guide()',
      'FI.automation.playbooks(id?)',
      'FI.automation.catalog(query?)',
      'FI.automation.describe(key)',
      'FI.automation.apply(recipe)',
      'FI.automation.audit()',
      'FI.automation.registerFont(family, dataUrl)',
      'FI.automation.exportEditableHTML(options?)'
    ],
    cli: {
      guide: 'node form-index-render-a36.mjs guide [--json]',
      playbooks: 'node form-index-render-a36.mjs playbooks [id] [--json]',
      catalog: 'node form-index-render-a36.mjs catalog [关键词...]',
      describe: 'node form-index-render-a36.mjs describe <key...>',
      render: 'node form-index-render-a36.mjs render <原图> <配方.json> <预览.png> --max-edge 960 [--source <图>] [--font <字.ttf>]',
      audit: 'node form-index-render-a36.mjs audit <原图> <配方.json> [--source <图>] [--font <字.ttf>]',
      deliver: 'node form-index-render-a36.mjs deliver <原图> <配方.json> <输出目录> --name <前缀> [--source <图>] [--font <字.ttf>] [--overwrite]'
    }
  },
  workflow: [
    {
      step: 1,
      id: 'diagnose',
      title: '诊断原图禁区、唯一主光轴与画内吸色',
      action: '圈定人脸/瞳孔禁区与唯一主光轴角度；判定走「非对称扩边」「暗部借位」「cutout 去白底三明治穿插」或「A36 archline 黑白线稿场 + 1:1 光学切片」；用 palettebar(auto:"1") 锁定主色盘。'
    },
    {
      step: 2,
      id: 'plan',
      title: 'guide / playbooks 选路数 → catalog / describe 锁参数',
      action: '先查 guide 或 playbooks [id] 选 6 套骨架之一（鼓励做减法与跨路数混搭），再用 catalog（支持 200 项效果口语词）与 describe <key> 核准参数及 seg 字符串枚举。'
    },
    {
      step: 3,
      id: 'iterate',
      title: 'render --max-edge 960 + audit 四视图迭代 2～3 轮',
      action: '渲染 960px 预览亲眼审片并结合 audit 明度三阶（Dark/Mid/Light）与 300px 缩略图对比度核验：主体零污损？贴片挂齐 shadow 双重投影？末级叠 printseal 统一印刷质感？'
    },
    {
      step: 4,
      id: 'deliver',
      title: 'deliver 输出轻量化内嵌字体可续改四件套',
      action: '终审通过后 deliver 产出原尺寸 .png、自动内嵌自定义字体且剥离冗余图库的 .editable.html、完整分组 1:1 .compare.png 与规范化 .recipe.json（含 audit 体检摘要）。'
    }
  ],
  diagnostics: [
    {
      id: 'forbidden-zone',
      title: '1. 主体禁区与唯一主光轴锁死',
      rule: '锁死人脸、瞳孔与核心高光禁区；确立全图唯一主光轴角度，使 lightbeam 光束、relight 受光重整与图层 shadow 双重投影保持同一物理光源方向。'
    },
    {
      id: 'space-strategy',
      title: '2. 空间与画布策略（四选一）',
      rule: '①满幅拥挤图 → 非对称矿石棉纸扩边；②宽幅低频暗部充足 → 原画幅 bokashi 羽化压底；③白底/单色立绘 → 内置 cutout 三明治穿背 + relight 受光重整；④高密场景想夺回版面主权 → archline 线稿场 + 12%～24% 实景光学切片。'
    },
    {
      id: 'color-anchors',
      title: '3. 矿石棉纸非纯白纪律与画内吸色',
      rule: '浅底忌刺眼纯白 #FFFFFF（改用 #F2F3F7 或 #F3EFE6 矿石棉纸色防缩略图溶边），暗底忌死黑 #000000；主色与点睛撞色由 palettebar(auto:"1") 从画内实吸。'
    },
    {
      id: 'hierarchy-75-15-10',
      title: '4. 单一殿堂级大动作与三级主次',
      rule: '全图靠 1 个果断主空间手势（如 knifetype 跨界刀切反白字、巨字穿背或 1:1 光学切片）定乾坤，严禁四角填坑堆满假 UI；保持主体、主标与微标三级呼吸平衡。'
    }
  ],
  hardRules: [
    {
      id: 'seg-string-enum',
      title: '① seg / select 枚举必传字符串',
      rule: '凡 describe 标明 type 为 "seg" 或 "select"（如 eltext/knifetype 的 bold/italic/align/mode，specimentag 的 style，monohalftone 的 ramp/shape），必传字符串。'
    },
    {
      id: 'chinese-label-and-group',
      title: '② 每层必写中文业务 label，≥12 层必用 group 分组',
      rule: '每层须写中文业务 label；≥12 层须划入 3～5 个连续 group:{id,name}，保障左栏「⤢ 全高」折叠与 compare.png 底栏分组清晰。'
    },
    {
      id: 'local-specimen-isolation',
      title: '③ 强材质锁进局部窗口或 blendIf，绝不糊脸',
      rule: 'halftone、isolines、cyanprint、channeloffset 等禁全屏糊脸；须用局部 range+featherPx、独立标本窗(crop+fit:"cover"+border)，或 A36 blendIf:{target:"below",min,max,feather} 亮度保护。'
    },
    {
      id: 'physical-shadow-and-seal',
      title: '④ 实体贴片挂双重投影 shadow，收尾叠 printseal 印刷封膜',
      rule: '独立票据(specimentag)、标本窗与抠图主体可设 shadow:{ao:0.48,cast:0.30,angle:128,distance:18,blur:22} 钉死接触影+投射影消灭浮贴感；顶层推荐轻叠 printseal(opacity:0.45..0.75) 焊合矢量与像素肌理。'
    },
    {
      id: 'cutout-relight-typography',
      title: '⑤ 原生 cutout + relight 融光 + knifetype / --font 定制排印',
      rule: '白底立绘用 cutout:{mode:"flood-white"} 零误挖去白底，暗底/彩底叠 relight 补边缘光与环境 AO 防白灯笼脸；主标可用 knifetype 跨界双极反白或通过 CLI --font 加载本机商用字体（自动内嵌进 .editable.html）。'
    },
    {
      id: 'stopping-and-anti-template',
      title: '⑥ 收手判据与反照抄模板铁律',
      rule: 'audit 明度均衡、主体通透、主标 0.3s 可读且动线明确时立即收手（宁砍勿堆）；路数仅作结构启发，严禁照抄示例文案与死板套壳！'
    }
  ],
  playbooks: [
    {
      id: 'sandwich-archive',
      title: '3D 三明治纵深穿插 × 物理受光双影 × 微距标本窗典藏图版',
      whenToUse: '白底/单色底立绘或设定稿（内置 cutout 单图直出或接 --source 抠图），需零伤面部构建 18～32 层精装商业典藏页。',
      targetLayers: '18～32 层（5 个中文 group 分组）',
      recommendedSources: '单源白底原图（source 0 + cutout 去白底）或双源高清图',
      canvasStrategy: 'includeBase:false + canvas:{width,height,anchor:{dx,dy},fill:"solid-full",color:"<矿石棉纸色>"} + base.frame 对齐。',
      groupsSkeleton: [
        {
          group: { id: 'g01-bg', name: '01 背景空间构架与同角半调幕' },
          layerBudget: '4～6 层',
          recommendedKeys: ['meshgrad', 'editgrid', 'elrect', 'monohalftone', 'stencilrepeat', 'guidearrow', 'eltext'],
          guidance: '底层 meshgrad 柔光纸底 + editgrid(fill:0,opacity:0.13)；深色几何壁龛 elrect 叠 monohalftone(bg:"clear") 单角渐变网点幕与穿背大字；可选 guidearrow(gapStart,gapEnd) 共轴穿插导视箭。'
        },
        {
          group: { id: 'g02-hero', name: '02 中景核心主体（去白底 + 双重投影 + 受光重整）' },
          layerBudget: '1～2 层',
          recommendedKeys: ['image', 'relight'],
          guidance: '放置 image(cutout:{mode:"flood-white",tolerance:24,feather:1.5,decontaminate:0.85,innerHoles:true}, shadow:{ao:0.42,cast:0.26,angle:128,distance:22,blur:28})；若背景偏深，加局部或向下蒙版 relight 注入同光轴窄边缘光与背光 AO。'
        },
        {
          group: { id: 'g03-spec', name: '03 多材质微距标本窗与档案票签' },
          layerBudget: '3～5 层',
          recommendedKeys: ['specimentag', 'cyanprint', 'isolines', 'acrylicframe', 'frostpanel'],
          guidance: '侧翼纵列 2～3 扇带 shadow 的微距标本窗(crop+fit:"cover"+border)或 acrylicframe 亚克力折射封套；配 1 枚 specimentag 三段缓冲档案票签。'
        },
        {
          group: { id: 'g04-frame', name: '04 物理光束、标尺与末级印刷封膜' },
          layerBudget: '3～5 层',
          recommendedKeys: ['lightbeam', 'printmarks', 'brackets', 'surfacecallout', 'papergrain', 'printseal'],
          guidance: '顺主光轴轻扫 lightbeam(opacity:0.35)；四角 printmarks + 1 处 surfacecallout 引线；收尾叠 papergrain 或 printseal(acutance:0.48,grain:0.20) 焊合全局印刷肌理。'
        },
        {
          group: { id: 'g05-type', name: '05 跨界/竖排定制排印、斑驳印章与吸色卡' },
          layerBudget: '4～7 层',
          recommendedKeys: ['knifetype', 'eltext', 'palettebar', 'sealtype', 'inkwear'],
          guidance: '顶栏左眉题 + 右 palettebar(auto:"1")；侧栏竖排 eltext(vertical:"1")；左下主标用 knifetype 跨界反白或 --font 定制字体 eltext(offsetShadow:0.9) + sealtype 方印配局部 inkwear 斑驳咬纹。'
        }
      ],
      stoppingRule: '标本窗与票签合计 ≤4 处退守侧翼，主体头肩保留 ≥18% 呼吸净空，全图锁死唯一主光轴即停。',
      pitfalls: [
        'includeBase:false 时必用 canvas.fill:"solid-full" 防中心空洞',
        '标本窗 crop 比例不同时必加 fit:"cover" 防形变，挂薄 shadow 忌夸张黑影',
        '严禁照抄旧案例专有名词，文案与色盘须 100% 按当前题材定制'
      ]
    },
    {
      id: 'ariiol-blueprint-slice',
      title: '先锋黑白线稿信息场 × 1:1 实景光学切片 × 跨界双极刀切主标',
      whenToUse: '高密全彩建筑/街景/机甲/带景插画，直接全屏铺彩图会挤死排版空间，欲以 85% 冷瓷白线稿场 + 18% 锋利全彩切片夺回绝对平面主权。',
      targetLayers: '10～16 层（4 个中文 group 分组）',
      recommendedSources: '单源高密全彩原图（source 0）',
      canvasStrategy: '保持原画幅或微扩矿石冷瓷白边（includeBase:true），底层直接将原图化为空间呼吸黑白技术线稿场。',
      groupsSkeleton: [
        {
          group: { id: 'g01-linefield', name: '01 空间呼吸黑白建筑线稿信息场' },
          layerBudget: '2～3 层',
          recommendedKeys: ['archline', 'editgrid', 'monohalftone'],
          guidance: '首层全幅 archline(bg:"paper",paper:"#F3F5F8",ink:"#182232",minFade:0.20,ticks:"1") 将全彩图提纯为焦点清晰、留白区退至 20% 冷银灰的技术线稿场；叠极淡 editgrid(fill:0,opacity:0.14) 或角落 monohalftone 单角网点带。'
        },
        {
          group: { id: 'g02-slice', name: '02 1:1 坐标严丝合缝实景光学切片窗' },
          layerBudget: '2～3 层',
          recommendedKeys: ['image', 'acrylicframe', 'elrect'],
          guidance: '放置 image(sourceIndex:0, frame:{x:0,y:0,w:1,h:1}) 配锋利几何 range(占画幅 14%～24% 核心光影区, featherPx:0) + border:{width:2,color:"#1434FF"}，使全彩实景与底层黑白线稿 1:1 像素咬合！可选叠局部 acrylicframe 折射厚边。'
        },
        {
          group: { id: 'g03-knife-hero', name: '03 高电压单色爆破与跨界双极刀切主标' },
          layerBudget: '3～5 层',
          recommendedKeys: ['knifetype', 'eltext', 'guidearrow'],
          guidance: '用 knifetype(mode:"slab",slabColor:"#1434FF",inkA:"#0F1522",inkB:"#F5F6FA") 一笔横跨冷瓷纸底与电光钴蓝斜切块完成正负反白互锁；配 1 道共轴 guidearrow 指引切片焦点。'
        },
        {
          group: { id: 'g04-spec-seal', name: '04 三段热敏档案签与末级印刷封膜' },
          layerBudget: '3～5 层',
          recommendedKeys: ['specimentag', 'palettebar', 'printmarks', 'printseal'],
          guidance: '留白角放置 1 枚带微接触影 shadow:{ao:0.38,cast:0.20,distance:10,blur:14} 的 specimentag(style:"thermal") 与 palettebar；顶层叠 printseal(acutance:0.50,grain:0.22) 焊成先锋展册印张。'
        }
      ],
      stoppingRule: '全图 85%+ 守死黑白冷银灰，仅放 1 组高电压主色（如电光钴蓝或朱砂红）+ 1 扇 1:1 实景切片即停，绝不填塞多余贴纸！',
      pitfalls: [
        '1:1 光学切片层 frame 须保持全幅 {x:0,y:0,w:1,h:1} 并用 range 裁切（勿乱缩放导致彩图与底线稿错位）',
        '切片边界 featherPx 须为 0（无羽化锋利刀切才具先锋张力）',
        '全图视觉构件收拢 ≤6 处，留足冷瓷白呼吸场'
      ]
    },
    {
      id: 'asymmetric-contact-proof',
      title: '非对称矿石棉纸扩边 × 跨界反白刊头接触印样',
      whenToUse: '满幅高饱和人物插画、近景特写或密集道具（主体 ≥85% 无落字区，图内硬压大字必挡主体）。',
      targetLayers: '10～16 层（3 个中文 group 分组）',
      recommendedSources: '单源图（source 0）',
      canvasStrategy: 'includeBase:true + canvas.fill:"color" 非对称矿石棉纸扩边（忌 #FFFFFF 纯白；左右扩 6%～8%、顶 6%、底加宽 11%～15%）。',
      groupsSkeleton: [
        {
          group: { id: 'g01-proof-frame', name: '01 极小负空间肌理、画框与末级封膜' },
          layerBudget: '3～4 层',
          recommendedKeys: ['papergrain', 'printseal', 'elrect', 'printmarks'],
          guidance: '全幅轻叠 papergrain(preset:"cotton",amount:0.26) 或 printseal(acutance:0.42,whiteClamp:0.16)；沿原图外沿勾 1.5px 空心内框 elrect(fill:"0") + 四角 printmarks。'
        },
        {
          group: { id: 'g02-top-strip', name: '02 顶边自动吸色标与等宽技术眉题' },
          layerBudget: '2～4 层',
          recommendedKeys: ['palettebar', 'eltext'],
          guidance: '顶边扩边带用 palettebar(auto:"1",style:"dots",count:4) 提取画内 4 主色 + 左等宽刊头眉标 eltext(face:"mono",bold:"1")。'
        },
        {
          group: { id: 'g03-bottom-colophon', name: '03 底边跨界主标、热敏副签与方印' },
          layerBudget: '4～7 层',
          recommendedKeys: ['knifetype', 'eltext', 'specimentag', 'sealtype', 'inkwear'],
          guidance: '底边宽纸带左侧排 knifetype(mode:"knife" 或 "luma") 或定制字体 eltext 主副标；右侧配紧凑 specimentag(style:"thermal") 或带 blendIf 咬纹的 sealtype 方印平衡重心。'
        }
      ],
      stoppingRule: '原图内部保持 ≥95% 画面零遮挡，排印干净收纳于外扩矿石棉纸带内即停。',
      pitfalls: [
        '满幅繁复图内严禁再叠全屏 editgrid 或跨脸磨砂条',
        '扩边纸色必带画内冷暖倾向，严禁用刺眼 #FFFFFF 纯白'
      ]
    },
    {
      id: 'nocturne-elevation',
      title: '原生宽幅物理光束 × 大羽化拭染压底 × 局部等值线测绘窗',
      whenToUse: '21:9 / 16:9 宽幅场景、古建/哥特/山海夜景或明暗不对称构图（一侧光源高潮，另一侧具大面积低频暗部）。',
      targetLayers: '9～15 层（3 个中文 group 分组）',
      recommendedSources: '单源图（source 0），保持原生画幅不扩边',
      canvasStrategy: '不扩画布（includeBase:true），顺原图光源叠物理光束，借低频暗部羽化压底排字与开测绘窗。',
      groupsSkeleton: [
        {
          group: { id: 'g01-light-shade', name: '01 唯一主光轴光束、护焦散景与大羽化压底' },
          layerBudget: '3～5 层',
          recommendedKeys: ['lightbeam', 'lensblur', 'bokashi', 'isolines'],
          guidance: '从原图主光源锚点发出一道克制 lightbeam(rays:0.42,wash:0.28,opacity:0.55)；可选 lensblur(focus:"radial") 护住主体柔化远景；暗部落字区用 bokashi(range+featherPx:64) 压暗半档并开局部 isolines 测绘窗(blend:"screen",border:{width:1.5})。'
        },
        {
          group: { id: 'g02-grid-elevation', name: '02 极淡建筑栏格与高程微标尺' },
          layerBudget: '3～4 层',
          recommendedKeys: ['editgrid', 'printmarks', 'microlabel', 'printseal'],
          guidance: '全幅极淡 editgrid(fill:0,opacity:0.16,blendIf:{target:"below",min:0.08,max:0.78,feather:0.15}) 护住高光不发灰；四角暖金 printmarks + microlabel + 末级轻 printseal。'
        },
        {
          group: { id: 'g03-cinema-type', name: '03 冷暖对偶主标题、光源细线与志铭' },
          layerBudget: '3～6 层',
          recommendedKeys: ['eltext', 'knifetype', 'elline'],
          guidance: '压暗区排象牙白双行主标 eltext(bold:"1") 或 knifetype(mode:"luma") + 暖琥珀分隔线 elline + 暖灰志铭副题。'
        }
      ],
      stoppingRule: '主光源与人物高潮侧（65% 画幅）保持通透零遮挡；暗部侧测绘窗与主标恰好托住右侧力矩即停。',
      pitfalls: [
        '严禁用不透明死黑 elrect 垫字毁掉夜景空气感，必用大羽化 bokashi',
        'editgrid 必设 fill:0 且 opacity<=0.18，配合 blendIf 护住亮部灯火'
      ]
    },
    {
      id: 'cyber-specimen-hud',
      title: '暗调拓扑底纹 × 亚克力折射标本窗 × 工业档案铭牌',
      whenToUse: '暗调科幻、机甲、精密机械或战术角色视觉（明暗对比强、结构精密，追求工业实体感而忌讳廉价全屏故障）。',
      targetLayers: '12～20 层（4 个中文 group 分组）',
      recommendedSources: '单源图（source 0）或多源特写组合',
      canvasStrategy: '原生画幅或深炭黑微扩边；将强数字/光学工艺严格锁入带折射厚边或细框的局部窗口。',
      groupsSkeleton: [
        {
          group: { id: 'g01-topo-bloom', name: '01 暗部低对比拓扑与受光边缘强化' },
          layerBudget: '2～3 层',
          recommendedKeys: ['isolines', 'relight', 'phosphorbloom'],
          guidance: '暗部铺局部 isolines(range+featherPx:24,blend:"screen",opacity:0.20)；对战术主体轻叠 relight 强化冷青/暖橙窄轮廓边缘光。'
        },
        {
          group: { id: 'g02-hetero-windows', name: '02 亚克力折射封套与异质工艺标本窗' },
          layerBudget: '3～5 层',
          recommendedKeys: ['acrylicframe', 'cyanprint', 'monohalftone', 'channeloffset'],
          guidance: '切 2～3 扇错落局部窗：1 扇 acrylicframe 亚克力折射厚壁窗（中心 100% 清晰、切角边折射焦散）+ 局部 cyanprint 蓝图窗 + monohalftone 信号点阵块。'
        },
        {
          group: { id: 'g03-frost-bridge', name: '03 下腰磨砂遥测带与共轴导视箭' },
          layerBudget: '2～4 层',
          recommendedKeys: ['frostpanel', 'guidearrow', 'microlabel'],
          guidance: '下 1/3 平衡区横置局部 frostpanel(range+border,opacity:0.86) 叠 microlabel；配 1 道 guidearrow(style:"chevron" 或 "measure") 贯通机械轴线。'
        },
        {
          group: { id: 'g04-hud-badge', name: '04 切角工业票签、准星与反白主标' },
          layerBudget: '4～8 层',
          recommendedKeys: ['specimentag', 'knifetype', 'hudreticle', 'surfacecallout', 'eltext', 'printseal'],
          guidance: '角落放置带 shadow 的切角工业铭牌 specimentag(style:"chamfer") + knifetype 反白主标；机械核心点缀 1 处 hudreticle + 1 条 surfacecallout，顶层轻叠 printseal。'
        }
      ],
      stoppingRule: '强工艺窗口 ≤3 扇、准星 ≤1 处；磨砂带避开胸口以上禁区，色彩收敛于「1 主冷色 + 1 高纯警示色」即停。',
      pitfalls: [
        '严禁将 channeloffset、rowglitch 无蒙版铺满全屏导致画面肮脏',
        '各标本窗大小高低须错落有致，忌排成死板均分网格'
      ]
    },
    {
      id: 'gallery-vandal-exhibit',
      title: '狂野笔触 × 跨界刀切巨字 × 斑驳咬纹策展签对冲',
      whenToUse: '高饱和泼墨涂鸦、街头波普或强动态笔触插画（原画肌理已极狂野，靠极简策展几何秩序与刀切排印对冲）。',
      targetLayers: '10～16 层（3 个中文 group 分组）',
      recommendedSources: '单源图（source 0）或配合 cutout 去底做穿背巨字',
      canvasStrategy: '有纯色底用 cutout + solid-full 穿背；满幅画保持原画幅或微扩矿石纸边借留白落巨字。',
      groupsSkeleton: [
        {
          group: { id: 'g01-depth-numeral', name: '01 跨界双极巨字或穿景深描边锚点' },
          layerBudget: '2～3 层',
          recommendedKeys: ['knifetype', 'eltext', 'depthheadline'],
          guidance: '用 knifetype(mode:"luma" 或 "slab") 横跨亮暗边界形成锋利正负互锁主标，或大留白叠低透明实心+亮色细描边错位巨字 eltext。'
        },
        {
          group: { id: 'g02-gallery-wire', name: '02 极简画廊细外框与单条引线' },
          layerBudget: '2～4 层',
          recommendedKeys: ['elrect', 'printmarks', 'surfacecallout', 'guidearrow'],
          guidance: '内缩 4.5% 勾 1.5px 细外框 elrect(fill:"0",opacity:0.65) + printmarks；仅 1 条 surfacecallout 引线或 guidearrow(style:"measure") 做理性策展批注。'
        },
        {
          group: { id: 'g03-vandal-placard', name: '03 斑驳咬纹展签、自动吸色卡与印鉴' },
          layerBudget: '3～7 层',
          recommendedKeys: ['specimentag', 'eltext', 'palettebar', 'sealtype', 'inkwear', 'printseal'],
          guidance: '角落配带 shadow 的 specimentag 或硬边色偏微影 eltext(offsetShadow:0.95) + palettebar(auto:"1")；印鉴/色块可加局部 inkwear 干墨飞白破除塑料感，收尾轻叠 printseal。'
        }
      ],
      stoppingRule: '原画已是满级笔触色彩——禁止叠变色/重半调滤镜，仅靠「刀切主标 + 1.5px 展框 + 实体展签」达成狂野×理性对冲即停！',
      pitfalls: [
        '高饱和泼墨图上严禁叠 duotone、gradmap 或全屏 halftone 防色彩浑浊',
        '引线全图仅点睛 1 条，阴影色与点睛色 100% 从原画泼墨色块实吸'
      ]
    }
  ]
};
