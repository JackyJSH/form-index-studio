/* A34: Self-discoverable AI design playbooks, visual diagnostics & anti-template engineering rules.
 * Compiled by build.mjs into <script id="fi-ai-guide" type="application/json" data-fi-core> and form-index-catalog-a34.json.
 */
const A34_AI_GUIDE = {
  schema: 'form-index-ai-guide-v1',
  edition: 'A35',
  antiTemplatePledge:
    '【反死板模板铁律】本指引与 5 套路数仅作「结构骨架、层序逻辑、诊断判据与审美红线启发」，严禁照抄任何示例文案、编号或死板套壳盲套色盘！每次施工前必须亲眼诊断当前原图的主体禁区、负空间与画内吸色锚点，按图量身定制。',
  discovery: {
    htmlSelector: 'script#fi-ai-guide[type="application/json"]',
    preservedInEditableHtml: true,
    browserApi: [
      'FI.automation.guide()',
      'FI.automation.playbooks(id?)',
      'FI.automation.catalog(query?)',
      'FI.automation.describe(key)',
      'FI.automation.apply(recipe)',
      'FI.automation.exportEditableHTML(options?)'
    ],
    cli: {
      guide: 'node form-index-render-a35.mjs guide [--json]',
      playbooks: 'node form-index-render-a35.mjs playbooks [id] [--json]',
      catalog: 'node form-index-render-a35.mjs catalog [关键词...]',
      describe: 'node form-index-render-a35.mjs describe <key...>',
      render: 'node form-index-render-a35.mjs render <原图> <配方.json> <预览.png> --max-edge 960 [--source <附加图>]',
      deliver: 'node form-index-render-a35.mjs deliver <原图> <配方.json> <输出目录> --name <前缀> [--source <附加图>] [--overwrite]'
    }
  },
  workflow: [
    {
      step: 1,
      id: 'diagnose',
      title: '诊断原图禁区、负空间与画内吸色',
      action: '圈定人脸/瞳孔/核心高光禁区；判定走「满幅非对称扩边」「原生暗部借位」或「A35 原生 cutout 四边泛洪去白底三明治穿插（零外部脚本）」；用 palettebar(auto:"1") 或实吸锁定主色盘。'
    },
    {
      step: 2,
      id: 'plan',
      title: 'guide / playbooks 选路数 → catalog / describe 锁参数',
      action: '先查 guide 或 playbooks [id] 选层序骨架（可裁剪或混搭模块），再用 catalog（支持口语词）与 describe <key> 核准参数名、范围及 seg 字符串选项。'
    },
    {
      step: 3,
      id: 'iterate',
      title: 'render --max-edge 960 亲眼读图迭代 2～3 轮',
      action: '渲染 960px 预览亲眼核验：主体零污损？标题对比清晰？网格/滤镜未发灰？针对缺陷微调坐标、羽化与不透明度，2～3 轮耐看即停。'
    },
    {
      step: 4,
      id: 'deliver',
      title: 'deliver 输出轻量化人类/AI 可续改四件套',
      action: '终审通过后 deliver 产出原尺寸 .png、剥离冗余图库且保留 #fi-ai-guide 的 .editable.html、分组完整 1:1 .compare.png 与规范化 .recipe.json。'
    }
  ],
  diagnostics: [
    {
      id: 'forbidden-zone',
      title: '1. 主体禁区锁死',
      rule: '标出人脸、瞳孔、核心高光与关键道具坐标；严禁全屏半调网点、变色滤镜或实心色块压脏面庞与高光通透度。'
    },
    {
      id: 'space-strategy',
      title: '2. 空间与画布策略（三选一）',
      rule: '①满幅拥挤图（主体 ≥85% 无落字区）→ 非对称纸色扩边（上窄左右匀底加宽），宁扩纸边绝不贴脸压字；②原生低频暗部充足（宽幅屋顶阴影/夜空/水面）→ 保持原生画幅借暗部大羽化压底排字与开采样窗；③白底/透明抠图立绘 → 背景构架穿背 + 中景透明主体 + 前景标本窗三明治穿插。'
    },
    {
      id: 'color-anchors',
      title: '3. 画内吸色锚点与 palettebar 自动色标',
      rule: '底纸色、框线色、偏影色须从原图实吸（1 层 palettebar 设 auto:"1" 即可自动提取 3～6 个高辨识度主色并附 #HEX 微标，替代叠 4 层 elpoint）；忌硬塞死白 #FFFFFF 或死黑 #000000。'
    },
    {
      id: 'hierarchy-75-15-10',
      title: '4. 75-15-10 三级主次',
      rule: '75%～85% 留给核心主体；10%～15% 留给双字体对撞主标题；5%～10% 留给 1～2px 细框线、裁切标、局部标本窗与等宽技术微注。'
    }
  ],
  hardRules: [
    {
      id: 'seg-string-enum',
      title: '① seg / select 枚举必传字符串',
      rule: '凡 describe 标明 type 为 "seg" 或 "select"（如 eltext 的 align/bold/italic/outline/fit，elrect 的 fill/shape/operation，elpoint/elline 的 mode），必传字符串 "0"/"1"/"2"，传数字会被拒绝。'
    },
    {
      id: 'chinese-label-and-group',
      title: '② 每层必写中文业务 label，≥12 层必用 group 分组',
      rule: '每层须写中文业务 label（如「标本窗 01 · 局部蓝晒切片」）；≥12 层须划入 3～5 个连续 group: { id, name }，保障左栏「⤢ 全高」折叠与 compare.png 底栏分组清晰。'
    },
    {
      id: 'local-specimen-isolation',
      title: '③ 强材质滤镜锁进局部 range + featherPx 或独立标本窗，绝不糊脸',
      rule: 'halftone、isolines、cyanprint、risostencil、channeloffset 等严禁全屏无遮罩乱铺；须用 mode:"filter" + 局部 range(3%～18%)+featherPx:4..32，或 mode:"layer"+crop+fit:"cover"+border 独立标本窗。'
    },
    {
      id: 'subtle-grid-and-bokashi',
      title: '④ 辅助网格 fill: 0 且 opacity <= 0.22，大羽化 bokashi 替代死黑块',
      rule: 'editgrid 须设 params.fill:0 且 opacity 控在 0.12～0.22（超 0.25 发灰）；暗部托字禁垫死黑块，改用 featherPx:48..72 的 bokashi 柔和压暗半档保留底纹。'
    },
    {
      id: 'sandwich-fit-blends-border',
      title: '⑤ 内置 cutout 零脚本去白底三明治 + eltext 竖排/硬边偏影 + 精选质感',
      rule: '白底/纯色底立绘直接设 image(或 base) cutout:{mode:"flood-white",tolerance:24,feather:1.5,decontaminate:0.85} 零误挖白衣去白晕穿插（无需外部 Python）；底板可用 meshgrad 柔光纸底，收尾叠 papergrain 棉纸/和纸纹或 lensblur 径向护焦散景；eltext 支持 vertical:"1" 竖排、leading 行距与单层 offsetShadow 硬边色偏微影。'
    },
    {
      id: 'stopping-and-anti-template',
      title: '⑥ 收手点判据与反照抄模板声明',
      rule: '主体 100% 通透、标题清晰、辅助与主色 ≤2 组呼应且动线明确时立即收手（每加一层须解决具体诊断问题）；结构骨架与审美红线仅作启发，严禁照抄示例文案与死板套壳！'
    }
  ],
  playbooks: [
    {
      id: 'sandwich-archive',
      title: '3D 三明治纵深穿插 × 原生去白底 × 多材质微距标本窗典藏图版',
      whenToUse: '白底/单色底立绘或设定稿（直接用 A35 内置 cutout:{mode:"flood-white"} 单源图直出，或接透明抠图 --source 1），需零伤面部构建 20～34 层精装典藏页。',
      targetLayers: '18～34 层（5 个中文 group 分组）',
      recommendedSources: '单源白底原图（source 0 + 内置 cutout 去白底）或外加高清源',
      canvasStrategy: 'includeBase:false + canvas:{width,height,anchor:{dx,dy},fill:"solid-full",color:"<画内浅纸色>"} + base.frame 原位对齐。',
      groupsSkeleton: [
        {
          group: { id: 'g01-bg', name: '01 背景空间构架（全穿主体背后）' },
          layerBudget: '5～7 层',
          recommendedKeys: ['meshgrad', 'editgrid', 'elrect', 'stencilrepeat', 'diagonalfield', 'orbitmandala', 'eltext'],
          guidance: '底层 meshgrad 4 锚点柔光纸底 + editgrid(fill:0,opacity:0.13,blend:"multiply")；一角深色壁龛 elrect 叠 stencilrepeat(bg:"clear",blend:"screen")；加 diagonalfield 斜带、orbitmandala 星环与穿背巨字 eltext(outline:"2")。'
        },
        {
          group: { id: 'g02-hero', name: '02 中景核心主体（原生去白底三明治穿插）' },
          layerBudget: '1～2 层',
          recommendedKeys: ['image'],
          guidance: '放置单源 image(sourceIndex:0, cutout:{mode:"flood-white",tolerance:24,feather:1.5,decontaminate:0.85,innerHoles:true})，frame 对齐 base.frame，保护白衣白冠零误挖且无白边锯齿。'
        },
        {
          group: { id: 'g03-spec', name: '03 多材质微距标本窗与景深散景带' },
          layerBudget: '4～6 层',
          recommendedKeys: ['cyanprint', 'halftone', 'isolines', 'lensblur', 'image', 'frostpanel'],
          guidance: '两侧纵列 3～5 扇微距窗：mode:"layer"+crop+fit:"cover"+border:{width:2}，配 cyanprint、halftone、isolines 或局部 lensblur 柔焦窗；下腰横跨 frostpanel(mode:"filter",range+border,opacity:0.88)。'
        },
        {
          group: { id: 'g04-frame', name: '04 框线标尺、引线与棉纸肌理' },
          layerBudget: '4～7 层',
          recommendedKeys: ['printmarks', 'elrect', 'borderchain', 'hudreticle', 'surfacecallout', 'brackets', 'microlabel', 'papergrain'],
          guidance: '四角 printmarks + 空心展框 elrect(fill:"0") + brackets 统括标本组 + 1～2 处 surfacecallout 引线；顶层可轻叠 papergrain(preset:"cotton",amount:0.28) 赋予棉纸纤维触感。'
        },
        {
          group: { id: 'g05-type', name: '05 竖排/硬边偏影排印、自动吸色标与印章' },
          layerBudget: '4～8 层',
          recommendedKeys: ['eltext', 'palettebar', 'elrect', 'sealtype'],
          guidance: '顶栏左等宽眉题 + 右 1 层 palettebar(auto:"1",count:4) 自动吸色标；侧栏竖排题签 eltext(vertical:"1")；左下衬条托斜体主标 eltext(offsetShadow:0.9,shadowColor:"#1CC8EE",shadowX:3,shadowY:3) + 右下 sealtype 方印。'
        }
      ],
      stoppingRule: '标本窗严控 3～5 扇退守两侧纵列，主体头肩四周保留 ≥15% 干净呼吸区；引线与刻度环合计 ≤2 处即收手。',
      pitfalls: [
        'includeBase: false 时勿用 canvas.fill: "color"（中央漏空洞，须用 "solid-full"）',
        '标本窗 crop 与 frame 比例不同时必加 fit: "cover" 防拉伸',
        '须按当前角色器物与主题定制文案色盘，严禁照抄旧案例专有名词'
      ]
    },
    {
      id: 'asymmetric-contact-proof',
      title: '非对称棉纸扩边 × 极小负空间羽化网点接触印样',
      whenToUse: '满幅高饱和人物插画、近景特写或密集道具（主体 ≥85% 无落字区，图内硬压大字必挡主体）。',
      targetLayers: '10～16 层（3 个中文 group 分组）',
      recommendedSources: '单源图（source 0）',
      canvasStrategy: 'includeBase:true + canvas.fill:"color" 非对称扩边：吸取画内微暖/微冷棉纸色（忌纯白 #FFFFFF）；左右扩 ~6%～8%、顶 ~6%、底加宽 ~10%～14%（anchor:{dx,dy} 上窄下稳）。',
      groupsSkeleton: [
        {
          group: { id: 'g01-proof-frame', name: '01 极小负空间羽化肌理、棉纸感与内画框' },
          layerBudget: '3～4 层',
          recommendedKeys: ['halftone', 'papergrain', 'lithogrit', 'elrect', 'printmarks'],
          guidance: '原画小负空间点缀局部 halftone，或全幅轻叠 papergrain(preset:"washi",amount:0.26)；沿原图外沿勾 1～2px 空心内框 elrect(fill:"0", thick:0.0012) + 四角 printmarks。'
        },
        {
          group: { id: 'g02-top-strip', name: '02 顶边自动吸色标与等宽技术眉题' },
          layerBudget: '2～4 层',
          recommendedKeys: ['palettebar', 'elpoint', 'eltext'],
          guidance: '顶部扩边带内用 1 层 palettebar(auto:"1",style:"dots",count:4) 自动提取画内 4 主色 + 左对齐等宽刊头眉标 eltext(face:"mono", bold:"1", tracking:0.16) + 右对齐画幅元数据。'
        },
        {
          group: { id: 'g03-bottom-colophon', name: '03 底边沉稳主标、荧光衬条与印签框' },
          layerBudget: '4～6 层',
          recommendedKeys: ['elrect', 'eltext', 'ruleset', 'sealtype'],
          guidance: '底边宽纸带左侧垫低透明点缀色衬条 elrect(fill:"1", opacity:0.22)，叠斜体衬线或几何粗体主标 eltext(bold:"1", italic:"1") 与单行副题；右下用空心细框 elrect(fill:"0") + 居中双行等宽印签 eltext(align:"1") 或 sealtype 平衡重心。'
        }
      ],
      stoppingRule: '原图内部保持 ≥95% 原生画面零遮挡，排印干净收纳于上下外扩纸边内，首尾色标呼应即停。',
      pitfalls: [
        '满幅繁复图内严禁再叠 editgrid 全屏栏格或跨主体磨砂条',
        '扩边纸色须带画内冷暖倾向，忌用刺眼纯白 #FFFFFF',
        '底边高度须留足主副标上下呼吸余量，勿紧贴内框底线'
      ]
    },
    {
      id: 'nocturne-elevation',
      title: '原生宽幅大羽化拭染压底 × 局部等值线测绘窗',
      whenToUse: '21:9 / 16:9 宽幅场景、哥特/古建/山海夜景或明暗不对称构图（一侧为光源高潮，另一侧具大面积低频暗部屋顶、阴影或夜空）。',
      targetLayers: '8～14 层（3 个中文 group 分组）',
      recommendedSources: '单源图（source 0），保持原生画幅不扩边',
      canvasStrategy: '不扩画布（includeBase:true），借原生低频暗部完成柔和压暗托字与局部测绘采样。',
      groupsSkeleton: [
        {
          group: { id: 'g01-shade-contour', name: '01 景深散景、大羽化拭染压底与局部等值线窗' },
          layerBudget: '2～4 层',
          recommendedKeys: ['lensblur', 'bokashi', 'colorveil', 'isolines', 'elrect'],
          guidance: '可选 lensblur(focus:"radial",clearRadius:0.28) 护住高潮主体柔化远景；落字暗部用 bokashi(range+featherPx:64,opacity:0.52) 压暗半档托字；同侧开局部 isolines 测绘窗(blend:"screen",border:{width:1.5})。'
        },
        {
          group: { id: 'g02-grid-elevation', name: '02 去底建筑细栏格与高程微标尺' },
          layerBudget: '3～4 层',
          recommendedKeys: ['editgrid', 'printmarks', 'microlabel'],
          guidance: '全幅极淡 editgrid(params.fill:0,opacity:0.18)；四角 printmarks 吸取远景灯火暖金点缀色跨屏呼应；microlabel 调 frame.y 对齐水平结构线，禁横穿主标题。'
        },
        {
          group: { id: 'g03-cinema-type', name: '03 冷暖对偶主标题、光源细线与志铭' },
          layerBudget: '3～6 层',
          recommendedKeys: ['eltext', 'elline'],
          guidance: '测绘窗内置等宽小眉标 eltext(face:"mono")；压暗区排象牙白双行主标 eltext(face:"geo",bold:"1",lh:1.05) + 光源暖琥珀色分隔线 elline(mode:"0",thick:0.0028) + 暖灰志铭副题。'
        }
      ],
      stoppingRule: '主光源与人物高潮侧（60%～70% 画幅）保持 100% 零遮挡零滤镜；暗部侧测绘窗与主标恰好托住右侧叙事力矩即停。',
      pitfalls: [
        '严禁用不透明死黑 elrect 垫字毁掉夜景空气感，必用大羽化 bokashi',
        'editgrid 必设 fill: 0 且 opacity <= 0.20，防暗夜发灰',
        'microlabel 落位后必开 960px 预览确认未横切大标题'
      ]
    },
    {
      id: 'cyber-specimen-hud',
      title: '暗调拓扑底纹 × 异质光学标本窗 × 跨主体磨砂玻璃带',
      whenToUse: '暗调科幻、机甲、精密机械、实验透明舱或战术角色视觉（明暗对比强、结构精密，追求工业完成度而忌讳廉价全屏故障）。',
      targetLayers: '12～20 层（4 个中文 group 分组）',
      recommendedSources: '单源图（source 0）或多源特写组合均可',
      canvasStrategy: '原生画幅或以深海蓝/炭黑画内暗色微扩边框；将 2～3 种强数字/印刷工艺分别关进带细框的局部窗口。',
      groupsSkeleton: [
        {
          group: { id: 'g01-topo-bloom', name: '01 暗部低对比拓扑与核心微辉光' },
          layerBudget: '2～3 层',
          recommendedKeys: ['isolines', 'phosphorbloom', 'scanlines'],
          guidance: '暗部边缘铺局部 isolines(range+featherPx:24, blend:"screen", opacity:0.20) 低对比拓扑纹；可选对能量核/高光加局部 phosphorbloom(range+featherPx:20, opacity:0.32)。'
        },
        {
          group: { id: 'g02-hetero-windows', name: '02 2～3 扇异质局部工艺标本窗' },
          layerBudget: '3～5 层',
          recommendedKeys: ['cyanprint', 'halftone', 'channeloffset', 'risostencil'],
          guidance: '切 2～3 扇错落带框小窗（mode:"layer"+crop+fit:"cover"+border 或 mode:"filter"+range+border）：如亮蓝机械蓝图窗 cyanprint、粗网点信号块 halftone 配极窄局部 channeloffset 色散条（错位严格锁在窗内不伤五官）。'
        },
        {
          group: { id: 'g03-frost-bridge', name: '03 腰腹平衡区横向磨砂玻璃遮挡带' },
          layerBudget: '2～3 层',
          recommendedKeys: ['frostpanel', 'microlabel', 'eltext'],
          guidance: '下 1/3 平衡区横置局部 frostpanel(mode:"filter", range:{w:0.44, h:0.055}, border:{width:1.5}, opacity:0.88)，内叠 microlabel 刻度与等宽遥测读数 eltext。'
        },
        {
          group: { id: 'g04-hud-badge', name: '04 瞄准刻度仪、引线与反白块工业铭牌' },
          layerBudget: '5～9 层',
          recommendedKeys: ['hudreticle', 'surfacecallout', 'brackets', 'elrect', 'eltext', 'printmarks'],
          guidance: '机械核心点缀 1 处 hudreticle 准星 + 1 条 surfacecallout 引线 + brackets 模块框；角落以衬线斜体对撞「亮色实心块 elrect(fill:"1") + 深色粗无衬线反白字 eltext」构成工业徽标。'
        }
      ],
      stoppingRule: '全图强工艺窗口 ≤3 扇、HUD 准星 ≤1 处；磨砂带避开胸口以上核心区，色彩收敛于「1 主冷色 + 1 点缀色」即停。',
      pitfalls: [
        '严禁将 channeloffset、rowglitch 或重度 scanlines 无蒙版铺满全屏导致画面肮脏',
        '标本窗大小与高低应主次错落，勿排成呆板对称网格',
        '磨砂带内文字与 glass 底色需保持 ≥4.5:1 明度对比'
      ]
    },
    {
      id: 'gallery-vandal-exhibit',
      title: '狂野笔触 × 穿景深双层巨字 × 理性画廊展签对冲',
      whenToUse: '高饱和泼墨涂鸦、街头波普或强动态笔触视觉（原画色彩与肌理已极狂野，再叠滤镜只会混乱，需极简策展秩序对冲）。',
      targetLayers: '10～16 层（3 个中文 group 分组）',
      recommendedSources: '有透明抠图(source 1)做真穿背巨字；单源图(source 0)借留白避让主体',
      canvasStrategy: '有抠图走 includeBase:false + solid-full 巨字穿背；单源图保持原画幅或微扩窄白边，借大留白锚定巨字。',
      groupsSkeleton: [
        {
          group: { id: 'g01-depth-numeral', name: '01 留白区实心+描边错位巨字锚点' },
          layerBudget: '2～3 层',
          recommendedKeys: ['eltext', 'depthheadline'],
          guidance: '大留白区叠超高号低透明实心巨字 eltext(size:0.42,bold:"1",outline:"0",opacity:0.12) + 微偏移 1.2% 亮色细描边巨字 eltext(outline:"1",strokeWidth:0.011,opacity:0.55；或 depthheadline)，镇留白不抢戏。'
        },
        {
          group: { id: 'g02-gallery-wire', name: '02 极简理性画廊细外框与单条引线' },
          layerBudget: '2～4 层',
          recommendedKeys: ['elrect', 'printmarks', 'surfacecallout', 'elline'],
          guidance: '内缩 4.5% 勾 1.5px 细外框 elrect(fill:"0",thick:0.0012,opacity:0.65) + printmarks；仅 1 条 surfacecallout 引线指向核心器物/笔触做批注。'
        },
        {
          group: { id: 'g03-vandal-placard', name: '03 双字体硬边偏影展签、荧光衬条与吸色圆点' },
          layerBudget: '3～7 层',
          recommendedKeys: ['elrect', 'eltext', 'palettebar', 'elpoint', 'typorhythm'],
          guidance: '角落垫泼墨亮色衬条 elrect，叠单层硬边色偏微影 eltext(italic:"1",offsetShadow:0.95,shadowColor:"#1CC8EE",shadowX:3,shadowY:3) 撞重黑无衬线 eltext + 1 层 palettebar(auto:"1") 吸色标或竖排副签 eltext(vertical:"1")。'
        }
      ],
      stoppingRule: '原画已是满级笔触肌理——全图可保持【零图像滤镜】（0 噪点/半调/变色），仅靠「错位巨字 + 1.5px 展框 + 撞色展签」达成狂野×理性张力即停！',
      pitfalls: [
        '高饱和涂鸦/泼墨图上严禁再叠 duotone、gradmap、lithogrit 或全屏 halftone，否则鲜活色彩瞬间浑浊发脏',
        'surfacecallout 引线全图仅点睛 1 条即可，忌拉成杂乱工程网',
        '展签错版阴影色（shadowInk）与色标点须 100% 从原画现有泼墨色块实吸'
      ]
    }
  ]
};
