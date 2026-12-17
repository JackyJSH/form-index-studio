# A33 · 34 层复杂多图层高压实战根治：离线包瘦身 76.9%、零遮挡舞台、128 MP 多检查点极速缓存与精装排版原语

针对 34 层 / 5 分组 / 3 源图真实三明治穿插工程 `saintess-blue-pope`（`1920×2560`）在 A32 高压体检（`a32-stress-audit.md`）中暴露的 **4 项 P0 级 + 5 项 P1 级硬短板** 完成根因级治理与自动化实测闭环，同时保持与 A32 原尺寸导出 **100% 逐字节 / SHA256 完全一致**，并完整保留 A32 与 A31 发布件可随时零成本回退。

## 核心改动

1. **`[P0-1]` 根治 `#stack.stackbadge` 在 20–50+ 层时侵入并遮挡画布左下角（`ui-a33.js`、`ui-a33.css`）**
   - 将原纵向无限堆叠横条（34 层膨胀至 `243×201 px`，侵入中央画布遮挡左下角主标题 `19,668 px²`）重构为停靠舞台左下状态栏余白区的**定高水平微型热力徽章**（`147×20 px`，最大高度锁死 `20 px`、最大宽度 `184 px`，支持一键收起为 `50×20 px` 层数胶囊）。
   - `1440×900` 视口 34 层实测：画布下沿 `y = 808 px`，徽章顶沿 `y = 846 px`（净留白 `38 px`），**遮挡画布面积由 `19,668 px²` 降至严格 `0 px²`**。

2. **`[P0-2]` `exportEditableHTML()` 解耦并剥离 18.14 MB 无关内置辞典示例缩略图（`build.mjs`、`branch.js`、`automation-a32.js`、`form-index-render-a33.mjs`）**
   - 构建期将 117 张辞典内嵌 `data:image/*;base64,...` 作品缩略图拆入独立的 `<script data-fi-demo-assets>`（不标 `data-fi-core`）：直接打开空工作台 `form-index-editorial-a33.html` 时 117 张词典作品缩略图 100% 照常离线显示。
   - `exportEditableHTML()` 导出具体交付工程时仅打包核心运行引擎、纯文字词条/作品引用元数据（`#fi-refs-lite`）与当前工程实际 `sources`；离线打开精简 `.editable.html` 点击「技法 ↗」仍完整展示词条释义与作品出处，优雅提示已省略示例大图且零报错、支持无限次复存。
   - 34 层 3 源图 `saintess-blue-pope` 实测：`.editable.html` 体积由 **`23,564,696 B`（`23.56 MB`）直降至 `5,452,551 B`（`5.45 MB`，减重 `-76.86%`）**。

3. **`[P0-3]` 128 MP 动态 `layerCache` + 突破 4 MiP 阈值的多检查点前缀缓存 + 20+ 层拖拽降采（`core-a7.js`、`preview-cache-a28.js`、`performance-a30.js`、`ui-a2.js`）**
   - **根因消除**：
     1. A32 `cacheLayer()` 硬上限仅 `16e6`（16 MP），4 MP 预览下 4 张全幅层即触发 34 层循环 LRU 驱逐重建 → A33 按设备内存动态扩容至 **`128e6`（128 MP，低配回退 `96e6 / 64e6`）** 并补齐缓存命中时的真 LRU 续期；
     2. A32 `a28Plan()` 硬编码 `W * H > 4194304`（`2^22`）且要求必须含 `filter` 层，导致 `1920×2560` 的 4 MP 预览（`1774×2365 = 4,195,510 px`，仅超 `1,206 px`！）每次直接使前缀快照失效归零 → A33 将快照上限提至 `16.8 MP`、放开纯独立层工程限制，并升级为**分组边界 + 滤镜出口 + 当前选中层切点多检查点快照池**；
     3. 修正 `a30PreviewCost()` 在 `start > 0` 命中前缀快照时误用整栈冷启动 `lastFullMs` 导致无谓降采样重绘整栈的问题；当底层/滤镜层确需重算且总层数 `>= 20` 时，`fastMode` 强制降采至 `<= 0.5×`（~1 MP），并在 `OVERVIEW` 折叠期间跳过每帧 4.2 MP 导航缩略图重绘。
   - 34 层 `saintess-blue-pope` 实测：顶层 `#30`（`主标 01 · Saintess`）参数滑块 5 步连拖 + 落定耗时由报告基线 **`2,732 ms`（`~546 ms/步`，同机无头 CDP 实测 A32 `957 ms`）压低至 `227 ms`（`45 ms/步`，较报告基线提速 `-91.7%`）**，且与无缓存全量渲染 **100% 逐像素一致**。

4. **`[P0-4]` `canvas.fill: "solid-full"` 无空洞全幅纯色底板（`canvas-a25.js`、`canvas-ui-a25.js`、`automation-a32.js`）**
   - 新增 `canvas.fill: "solid-full"`（同步接入顶部「扩边填充」下拉框与配方校验/导出往返）：在文档最底层直接铺满整幅 `w × h` 纯色底纸，彻底解决 `includeBase: false` 做 3D 三明治穿插时原图锚点中央漏出透明棋盘格空洞的问题，无需额外浪费一层 `elrect` 垫底纸。

5. **`[P1-1]` 左栏图层栈「`⤢ 全高` 切换 + 去硬分页流畅滚动 + 一键收展组 + 中文 `label` 零挤压」（`groups-a21.js`、`ui-a13.js`、`ui-a32.js`、`ui-a33.js`、`ui-a33.css`）**
   - 取消 `< 2 / 3 >` 硬分页截断，`.a21-stack` 升级为保持滚动位置与跨组拖拽归属的连续流畅滚动容器，新增组工具栏一键 **`全收组 / 全展组`** 与左栏顶栏 **`⤢ 全高 / ⤡ 展开库`** 切换键（`1440×900` 全高模式下 `#layersPane` 高度达 **`784 px`**，同屏直显 16+ 层及分组头；按 `/` 搜索自动展开效果库）。
   - 选中行 `.lrow.sel` 改为上下双层紧凑布局（首行 100% 留给中文 `label`，类型角标下移副行，操作按钮独立停靠次行工具条；悬停态浮层不挤占标题宽度），右侧检查器 `.a32-ph-label` 升级为全宽副标题条：`1440×900` 实测左栏选中行标题可用宽度由 `80 px`（6 字截断）提升至 **`190 px`（完整显示 17 字 `标本窗 01 · 权杖蓝晶蓝晒显微切片` 零省略号）**，右栏顶栏标签宽度由 `130 px` 提升至 **`297 px`**。

6. **`[P1-2 ~ P1-5]` 比例适配 `fit`、11 种混合模式、范围滤镜细边框、`brackets` 防顶裁、`compare.png` 分组全量底栏与 `recipes-a33.md` 文档补全**
   - **`fit: "stretch" | "cover" | "contain"`**（`transforms-a27.js`、`build.mjs`、`automation-a32.js`）：所有独立取源图层（`image` 及局部切片效果层）支持等比居中裁切 `cover` 与等比完整适配 `contain`（默认 `"stretch"` 100% 兼容旧配方），UI「框与取景」页同步提供分段开关。
   - **补齐 5 种 Canvas 2D 原生混合模式**：新增 `soft-light`（柔光）、`color-dodge`（颜色减淡）、`difference`（差值）、`color`（颜色）、`luminosity`（明度），共 11 种混合模式（UI 三列网格排布、静态目录 `form-index-catalog-a33.json` 与 CLI 同步生效）。
   - **`filter` + `range` 原生细边框 `border`**（`core-a7.js`、`ui-a33.js`）：局部滤镜层（如 `frostpanel` 磨砂玻璃带）带 `range` 时可直接配置 `border: { width, color }` 沿蒙版内侧绘制精细描边，省去叠加 `elrect` 描边层。
   - **`brackets` 顶部安全留白**（`effects-a16-overlay.js`）：动态测量标签字形 `actualBoundingBoxAscent`，当 `params.y` 紧贴顶边（如 `0.015–0.02`）时自动内收防越界裁切（实测顶边 `y = 0..1` 行裁切像素为 `0`），常规 `params.y` 保持像素零变化。
   - **`compare.png` 多行分组完整底栏**（`automation-a32.js`）：底部 `STACK` 超过单行时自动按业务分组 `▸ 组名 (k): ...` 多行折行排版并动态增高底栏，34 层 / 5 分组 100% 完整列出不再截断后 24 层。
   - **完整配方手册**：新建 [form-index-recipes-a33.md](`form-index-recipes-a33.md`)，完整补录 `group: { id, name }`、`canvas.fill: "solid-full"` 三明治穿插范式、`fit`、11 种混合模式与范围滤镜 `border`。

## 34 层 `saintess-blue-pope`（`1920×2560` · 3 源图 · 5 分组）实测对比

| 实测指标 | A32（体检报告 / 同机基线） | **A33（实测）** | 提升幅度 / 结论 |
| --- | ---: | ---: | --- |
| `.editable.html` 离线单文件体积 | `23,564,696 B` (**23.56 MB**) | **`5,452,551 B` (5.45 MB)** | **-76.86%**（剥离 18.14 MB 冗余图库，远优于 `<= 7.0 MB` 红线） |
| 空工作台内置辞典作品缩略图 | 117 张正常 | **117 张完整正常** | `<script data-fi-demo-assets>` 无损保留 |
| `.editable.html` 离线冷开至 34 层就绪 | `3,247 ms`（同机复测 `3,182 ms`） | **`2,677 ms`** | 解析负载骤降，初始撤销栈 `undo=0` 且零闪屏提示遮挡 |
| 舞台左下 `#stack.stackbadge` 遮挡画布 | `243×201 px`（侵入画布 **`19,668 px²`**） | **`147×20 px`（遮挡 `0 px²`）** | 净留白 `38 px`，支持一键折叠为 `50×20 px` |
| 顶层 `#30`（`主标 01`）滑块 5 步连拖 + 落定 | 报告 `2,732 ms`（`~546 ms/步`） / 同机 CDP `957 ms` | **`227 ms`（`45 ms/步`）** | **较报告基线 `-91.7%`**（远优于 `< 120 ms/步` 红线） |
| 左栏选中行中文 `label` 可视宽度 / 右栏标签宽 | `80 px`（6 字截断） / `130 px` | **`190 px`（17 字全显） / `297 px`** | 无硬分页流畅滚动 + `⤢ 全高`（`784 px` 同屏 16+ 层） |
| `1920×2560` 原尺寸成品 PNG 像素与 SHA256 | `5,735,820 B` · `FB035584...82E3` | **`5,735,820 B` · `FB035584...82E3`** | **100% 逐字节 / SHA256 完全一致** |

## 验收与回退

- 运行 `node build.mjs` 与 `node check-a16.mjs a33`：**89 / 89 全绿通过**（完整覆盖原有 81 项回归 + 新增 8 大组 A33 专项高压断言，零 JS 异常、零外部网络请求、完工无头 Chrome / Node 残留进程为 `0`）。[测试记录](`a33-test-results.json`) · [34 层零遮挡工作台实拍](`a33-saintess-34-workbench.png`) · [34 层全高图层栈实拍](`a33-saintess-workbench-fullstack.png`) · [34 层分组完整对比图](`saintess-blue-pope-a33.compare.png`)
- **A33 发布 SHA256**：`405AB9313390FB994202A14E2A98727CDB8B595744D55D1DD98B0CF75F267DAC`（[A33 离线入口](`form-index-editorial-a33.html`) 与 [分支 index.html](`index.html`) 严格一致）。
- **伴生 CLI、目录与文档**：[form-index-render-a33.mjs](`form-index-render-a33.mjs`) · [form-index-catalog-a33.json](`form-index-catalog-a33.json`) · [form-index-recipes-a33.md](`form-index-recipes-a33.md`)
- **回退入口（零改动保留）**：[A32 离线入口](`form-index-editorial-a32.html`)（SHA256 保持 `93938D25F427F251D27C39CE9D3C2A28FF810C95094F68288C55A3413AD9F3A9` 未变） · [A31 离线入口](`form-index-editorial-a31.html`)（SHA256 保持 `BC3049600DDB8B2641AD9EE907A6C2D1B480631C21E59778CFB246B90109EB76` 未变） · [A33 施工前源码快照](`before-A33`)
