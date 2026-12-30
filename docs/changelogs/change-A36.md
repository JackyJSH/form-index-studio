# A36 · 200 项效果里程碑：实体物理光线合成、双重投影与 Blend-If 引擎、本机商用字体内嵌、智能磁吸工作台与 4 维导演遥测

A36 将实体物理光线栈（四层同轴光束、受光窄边光+背光 AO 降饱和、近锐接触 AO + 远柔投射双重影、`Blend-If` 底层亮度穿透、末级 `HighPass` 印刷封膜）与先锋平面体系原生打入 FORM INDEX STUDIO 底层引擎；总效果库由 `190` 项跨越至 **`200` 项整百里程碑**（独立映射词典词条 `181 → 191` 项，`BRANCH_REFS` 共 `195` 项），`#fi-ai-guide` 升至 **6 套预设路数**且保持 **`20,290 B`（`19.81 KiB <= 25 KB`）** 轻量化。

## 核心改动

1. **Pillar 1 · 新增 10 项实体物理合成与先锋平面效果器（`190 → 200`，零凑数独立算法，`src/effects-a36.js`、`src/effect-ratings-a29.js`、`src/controls-a21.js`、`src/aliases-a32.js`）**
   - **`lightbeam`（`color` · `A` 常用 · 滤镜/独立层 · `contrast`）**：按单一主光轴一次性物理合成「L1 丁达尔空气射线 + L2 朦胧光核 + L3 主题氛围染晕 + L4 动线补光光路」四层光线栈，替代单层荧光发光。
   - **`relight`（`color` · `A` 常用 · 滤镜/独立层 · `digital-blade-runner-noir-pyramid`）**：自动识别抠图立绘透明轮廓或整幅明度梯度，在受光侧注入窄高光边缘光，并在背光侧包裹环境 AO 阴影与暗部距离衰减降饱和，根治抠图人物贴纸浮贴感。
   - **`printseal`（`print` · `A` 常用 · 滤镜层 · `digital-image-objects-versioning`）**：末级全局统一封膜——可分离 `HighPass(r)` 高频微锐化拉出纸纤与字缘咬合力 + 矿石防刺眼压白（`#FFFFFF → ~#F3F2EE`）/ 油墨暗底柔抬（`#000000 → ~#0D0E12`）+ 中灰加权单色银盐细粒。
   - **`monohalftone`（`print` · `A` 常用 · 独立/滤镜层 · `topic-risottopia-100`）**：商业级零莫尔彩偏单角锁定（默认 `45°` 错位点阵 / 可切 `90°` 垂直点列）程序渐变半调色幕，支持 `linear` / `radial` / `corner` / `luma` 密度驱动与 `circle` / `diamond` / `pill` / `cross` 几何网点。
   - **`knifetype`（`typefx` · `A` 常用 · 独立层 · `integrated-display-lettering`）**：美术馆级跨界双极反白大字——同一字形横跨几何刀切色块（`slab`）、纯刀锋切线（`knife`）或实时采样底层合成画面明暗（`luma`），在锋线处零像素误差互锁深墨 ↔ 象牙反白，原生支持本机定制字体 `fontCustom`。
   - **`archline`（`layout` · `A` 常用 · 滤镜/独立层 · `black-white-silhouette`）**：先锋技术线稿信息场——双尺度 DoG + Sobel 提取无泥雾结构线，并按焦点坐标与 `breathRadius` 做由密到疏的空间呼吸透明度雕琢及测绘十字标尺。
   - **`specimentag`（`layout` · `A` 常用 · 独立层 · `rudnick-trance-pass`）**：高真实感纯平面三段呼吸缓冲档案票签——「副券撞色编号锚点区 + 高留白细网格 `KEY : VALUE` 档案区 + Code-128 矢量条码打孔区」，支持 `ticket` / `chamfer` / `thermal` 与横/竖向排布。
   - **`inkwear`（`mask` · `A` 常用 · 滤镜层 · `topic-drme-night-land`）**：多八度对比拉伸噪波 × `Blend-If` 亮部保护斑驳磨损，支持 `paper`（露纸白残墨）、`erode`（`carvesAlpha: true` 真实镂穿墨层 Alpha）与 `speckle`（干滚筒飞白碎点）。
   - **`acrylicframe`（`digit` · `B` 进阶 · 滤镜/独立层 · `castro-new-rave-metal`）**：内部窗口 100% 澄澈零糊脸，仅在外围 `chamfer` / `round` / `rect` 厚亚克力斜切壁内产生 R/G/B 微色散像素折射、斜切反光带与焦散亮边线。
   - **`guidearrow`（`basic` · `B` 进阶 · 独立层 · `diagonal-axis`）**：纯哑光构成主义机械刻槽导视箭 / 动能折箭 / 工程共轴测距线，内置数学共轴遮挡断口（`gapStart..gapEnd`），单层直出「穿人背→钻出袖口」物理穿插。

2. **Pillar 2 · 底层合成引擎四大进化（`src/compositing-a36.js`、`src/core-a7.js`、`src/automation-a32.js`、`build.mjs`）**
   - **图层级物理双重投影 `layer.shadow`**：任意 `mode: "layer"` 图层原生支持 `{ ao: 0..1, cast: 0..1, angle: -180..180, distance: 0..160, blur: 0..96, color: "#RRGGBB" }`（近距高锐接触 AO 影 + 沿统一主光轴偏移扩散的柔光投射影）。
   - **图层级底层亮度穿透 `layer.blendIf`**：`filter` 与 `layer` 双模式均支持 `{ target: "below" | "self", min: 0..1, max: 0..1, feather: 0..0.5, invert?: boolean }`，通过 Hermite 平滑阶跃保护底层高光或精准让网点/印泥只咬进暗部与纸纹。
   - **本机商用字体注册与 `.editable.html` 离线内嵌**：新增 `FI.automation.registerFont(family, dataUrl, fileName)` / `listFonts()`，CLI `render` / `deliver` / `audit` 新增可重复 `--font <[Family=]path.ttf/.otf/.woff2>`，自动将字库以离线 `@font-face` DataURL 写入 `.editable.html` 工程并在双击打开时完整恢复。
   - **4 维设计总监视觉 QA 遥测 `FI.automation.audit()` + `.editable.html` 瘦身去重**：内置 `audit()` 与 CLI `audit` 命令（输出 `lumaBalance` 死黑/刺白占比、`thumbnail300` 300px 缩略图边缘对比度、`changeMetrics`、`layerHygiene` 与 `verdictHints` 预警）；重构导出模板去重。

3. **Pillar 3 · 工作台交互手感与人体工学升级（`src/ui-a36.js`、`src/ui-a36.css`、`src/frame-a13.js`）**
   - **画布智能磁吸与实时对齐参考线**：拖拽/缩放未旋转独立图层框时自动吸附画布中心（`50%`）、版心安全边（`5%` / `8%`）与兄弟图层边/中轴，实时浮现对齐参考线；顶栏 `#opbar` 新增 `#a36SnapToggle`（`磁吸`）一键开关，按住 `Alt` 临时无极微调。
   - **一键六向对齐与原生等比还原**：`框与取景` 页顶部新增 `居中` / `水平居中` / `垂直居中` / `贴左` / `贴右` / `等比还原` 快捷栏（单步撤销）。
   - **可视化 `双重物理投影` 与 `亮度穿透 (Blend If)` 面板 + `复制层`（`Ctrl+D`）+ 字体选择器**：`合成` 页新增双重影与 `Blend-If` 预设+滑块卡片；参数头新增 `复制层` 按钮与 `Ctrl+D` 快捷键（完整继承 `shadow`、`blendIf`、`cutout`、`range`、`group`、`border`）；`knifetype` 与 `eltext` 均支持一键导入并内嵌本机 `.ttf/.otf/.woff2` 字体。

4. **Pillar 4 · `#fi-ai-guide` 第 6 套先锋线稿路数与纯 Node 毫秒 CLI（`src/ai-guide-a34.js`、`cli/form-index-render-a36.mjs`、`docs/recipes-a36.md`）**
   - `#fi-ai-guide` 升级至 `A36`，新增第 6 套预设路数 **`ariiol-blueprint-slice`**（`archline` 空间呼吸技术线稿底座 + `1:1` 全彩焦点光学切片 + `knifetype` 跨界反白主标 + `guidearrow` 共轴穿插 + `specimentag` 双重影票签 + `printseal` 末级封膜），总内嵌体积 **`20,290 B`（`19.81 KiB <= 25 KB`）**。
   - `dist/form-index-catalog-a36.json` 同步全部 200 项效果与新增中文口语别名（`丁达尔`、`受光`、`封膜`、`同角网点`、`跨界字`、`建筑线稿`、`票据`、`咬纹`、`亚克力`、`导视箭` 等），零浏览器毫秒直查。

## 核心指标核验

| 核验维度 | 目标 | A36 实测结果 |
| --- | --- | --- |
| 效果器总库 / 词典参考项 | 零水货真增量，旧效果 100% 兼容 | **`200` 项效果**（`190 → 200`），`BRANCH_REFS` **`195` 项**（开源仓纯文本 `pictures: 0`） |
| `#fi-ai-guide` 内嵌体积 | `<= 25 KB` | **`20,290 B`（`19.81 KiB`）**，含 6 套完整路数 |
| 离线单文件工作台构建体积 | 轻量、零外网依赖 | **`1,407,669 B`（`~1.34 MiB`）** |
| 历史版本保留 | 保留历史演进 | Git Tag `v0.35.0` 完整保留 A35 |
