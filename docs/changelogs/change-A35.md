# A35 · 内置零依赖去白底透明抠图、专业画册排印与自动吸色卡、精选 3 项实体质感与零脚本端到端实证

面向二次元立绘与画册排版最核心的实战痛点，彻底打通 **「单张原始白底/纯色底原图 → 零外部 Python 脚本直接 3D 三明治穿插合成 → 东方竖排/单层硬边错版偏影/自动吸色色卡 → 轻量化可续改四件套」** 全链路；总效果库由 `186` 项精进至 **`190` 项**，`#fi-ai-guide` 保持 **`18,746 B`（`18.31 KiB <= 25 KB`）** 轻量化，同时完整保留 `A34` / `A33` / `A32` / `A31` 全部已发布文件 SHA256 零变动回退。

## 核心改动

1. **内置零依赖「一键去白底 / 纯色底透明抠图」（`cutout-a35.js`、`core-a7.js`、`transforms-a27.js`、`automation-a32.js`、`ui-a35.js`、`ui-a35.css`）**
   - **四边连通域 4 邻域泛洪防误挖**：支持 `cutout: { mode: "none" | "flood-white" | "flood-corner" | "chroma", tolerance: 0..80, feather: 0..6, decontaminate: 0..1, innerHoles?: boolean, color?: "#RRGGBB" }`（默认 `"none"` 100% 向上兼容旧配方）。采用严格 4 邻域边界泛洪（绝不斜穿 1px 二次元细线稿），从算法根源确保 **0 误挖人物内部白色教皇冠、白色礼服、白丝袜与眼白**；可选 `innerHoles: true` 仅镂空 `>=68%` 周长被深色轮廓线包围的平坦封闭背景白隙（如手臂与权杖间、发丝间的背景空洞），同时保护衣褶柔光高光与瞳孔反光点。
   - **内邻参考反混去白晕 + 内向安全柔羽 + WeakMap 缓存**：基于相邻非边缘前景像素真实对比度反混（Color Decontamination）半透明边缘白晕并配合内向柔羽，置于 `#0D234D` 深钴背景上零白锯齿；结果按 `(sourceImage, normalizedCutout)` 缓存在有界 `WeakMap`（缓存命中 `< 0.2 ms`），拖动框体或改其他层零重复泛洪。
   - **全链路打通**：同时支持 `base` 原图层（`01 原图层` 工具栏 `#baseRotation`）与 `image` / 独立取源图层（`图片素材` 参数页 + `框与取景` 页），支持一步撤销/重做及 `apply()` ↔ `exportRecipe()` 无损往返。

2. **升级 `eltext` 专业画册排印 + 新增 `palettebar` 自动吸色色标条（`basics-a35.js`、`effects-a35.js`）**
   - **`eltext` 排印增强（未启用新参数时走原路径，100% 像素级向后兼容）**：
     - 新增 **`leading`**（`0.85..2.4`，默认 `1.3`，自动兼容旧配方 `lh`）；
     - 新增 **`vertical`**（`"0"` 横排 / `"1"` 东方画册从右至左多列竖排，自动将 `「」『』（）《》【】〈〉` 映射为居中竖排专有字形 `﹁﹂﹃﹄︵︶︽︾︻︼︿﹀`，句读移位右上象限，内嵌拉丁词组顺时针 90° 等比顺排）；
     - 新增 **单层硬边色偏微影**（`offsetShadow: 0..1` + `shadowColor` + `shadowX` / `shadowY` 文档比例缩放偏移），单层直出青/洋红 3px 硬边错版偏影，无需叠两层文字。
   - **新增基础原语 `palettebar`（`basic` · `A` 常用 · 独立层 · 词条 `colour-coding`）**：
     - `auto: "1"` 采用最近邻无混色网格采样，自动剔除纯白/纯黑与四角平坦底色，按色相×饱和度显著度聚类 + 最远点感知多样性提取 `3～6` 个和谐主色；亦支持 `auto: "0"` 手填色值列表；
     - 支持 `dots`（圆点）/ `swatches`（色块条）/ `pills`（胶囊条）、横/竖排与 `#HEX` 等宽色值微标，1 层替代过去 4 层 `elpoint`。

3. **精选 3 个高频实体质感与光学效果器 + 口语检索与 `#fi-ai-guide` 同步（`effects-a35.js`、`aliases-a32.js`、`ai-guide-a34.js`）**
   - **`papergrain`（`print` · `A` 常用 · 滤镜/独立层 · `texture-mask`）**：`256×256` 双八度无缝微压纹瓦片 + 曲线长纤维，支持 `cotton`（纯棉纸压纹）/ `washi`（和纸长纤）/ `film`（银盐细粒）与 `warmth` 冷暖纸调，中灰加权不盖死原画且严守透明通道。
   - **`lensblur`（`digit` · `A` 常用 · 滤镜层 · `soft-image-hard-type`）**：确定性 O(1) 可分离滑窗柔焦 + Vogel 黄金角圆盘散景高光提亮，支持 `radial`（径向清晰保护圈，主角五官 100% 原生锐利）/ `tilt`（移轴条带）/ `uniform`（配合局部 `range` 蒙版）。
   - **`meshgrad`（`color` · `A` 常用 · 独立层 · `gradient`）**：4 锚点 6 段 Hermite $C^1$ 平滑径向柔光呼吸纸底（支持 `paper` 纸基与 `clear` 透明光云）。
   - 同步更新 [form-index-catalog-a35.json](`form-index-catalog-a35.json`)（`去白底`/`抠图`、`色卡`/`色标`、`纸纹`/`棉纸`/`和纸`、`散景`/`移轴`/`景深`、`柔光渐变`、`竖排` 等口语词毫秒直达首位）与 `#fi-ai-guide`（`edition: "A35"`，`18,746 B <= 25 KB`）。

4. **零外部脚本单白底原图端到端交付实证与一页总验收卡**
   - 仅以未经任何外部 Python 处理的原始白底 JPEG [saintess-blue-pope_src.jpg](`saintess-blue-pope_src.jpg`)（`608×1024`）作为唯一输入源，单命令 `deliver` 输出 25 层 5 分组四件套至 ``a35-showcase``（`.editable.html` 仅 **`1.54 MB / 1.47 MiB <= 5 MB`**），亲眼审片确认白色教皇冠、白礼服、白丝袜 0 误抠、深钴背景前边缘零白锯齿，并附上 `1440×900` 离线实拍 `workbench.png` 与 [A31-to-A35-一页验收卡.md](`A31-to-A35-一页验收卡.md`)。

## 核心指标实测核验

| 核验维度 | 红线 / 目标 | **A35 实测结果** |
| --- | --- | --- |
| `#fi-ai-guide` 内嵌体积 | `<= 25 KB`（`25,600 B`） | **`18,746 B`（`18.31 KiB`）** |
| 单白底原图 25 层 `.editable.html` 体积 | `<= 5 MB` 轻量化 | **`1,539,218 B`（`1.54 MB` / `1.47 MiB`）**，离线恢复 `undo=0` 且完整保留 `#fi-ai-guide` |
| `cutout` 防误挖与缓存命中 | 0 误挖人物白衣白冠，带缓存 | 人物白冠/白袍 `alpha=255`、外白底及线稿封闭白隙 `alpha=0`、`WeakMap` 命中 **`0.1 ms`** |
| 全量桌面自动化验收 `node check-a16.mjs a35` | 原 94 项 + A35 新增断言全绿 | **`102 / 102 全绿通过`**，零 JS 异常、零外网请求、残留无头 Chrome / Node 进程为 **`0`** |

## 验收与回退

- **A35 发布 SHA256**：**`B3038758CD365F19E353CE2D24B69F29D972FA2936D792D61E98492283240F3B`**（[form-index-editorial-a35.html](`form-index-editorial-a35.html`) 与 [branches/form-index-editorial-a4/index.html](`index.html`) 严格一致，`19,634,665 B`）。
- **A35 伴生 CLI、静态目录、配方手册与测试记录**：
  - [form-index-render-a35.mjs](`form-index-render-a35.mjs`)（SHA256 `68DE8495D7538A82EE3C0E4AE7243A818B09397F1945D66DAA337375C803EDEB`）
  - [form-index-catalog-a35.json](`form-index-catalog-a35.json`)（SHA256 `7044AF53F6D20520B9E5B9EED3BF3005521B1DFE7FB3243933FCF1B962851CA9`，190 项效果 + 11 种混合模式 + `aiGuide`）
  - [form-index-recipes-a35.md](`form-index-recipes-a35.md`)（SHA256 `BB3C537992FD6C583C498F7376361F119141256B160BDA3A850C81836D426104`）
  - [a35-test-results.json](`a35-test-results.json`)（`102 / 102 PASS`）
- **回退入口（全线零改动保留）**：
  - [A34 离线入口](`form-index-editorial-a34.html`)（SHA256 `3E26AFE5173A74FB4C04971AAA3886B40303D53DE6C2C642910E1D553C70B943` 零变动）
  - [A33 离线入口](`form-index-editorial-a33.html`)（SHA256 `405AB9313390FB994202A14E2A98727CDB8B595744D55D1DD98B0CF75F267DAC` 零变动）
  - [A32 离线入口](`form-index-editorial-a32.html`)（SHA256 `93938D25F427F251D27C39CE9D3C2A28FF810C95094F68288C55A3413AD9F3A9` 零变动）
  - [A31 离线入口](`form-index-editorial-a31.html`)（SHA256 `BC3049600DDB8B2641AD9EE907A6C2D1B480631C21E59778CFB246B90109EB76` 零变动）
  - [A35 施工前完整源码快照](`before-A35`)（191 个源码、配置与文档文件）
