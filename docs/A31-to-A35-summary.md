# FORM INDEX STUDIO · `A31 → A35` 一页总验收卡

> **一页读懂 5 代演进**：从早期「AI 能跑配方出图」一路打磨到如今 **A35「单张白底原图零外部脚本直出 3D 三明治穿插 + 专业竖排/硬边偏影 + 自动吸色卡 + 轻量化离线可续改四件套」**。`A31`–`A34` 旧版发布文件全部 **0 改动保留随时回退**。

---

## 一、`A31 → A35` 五代核心进化对照表

| 版本 | 解决的核心痛点 | 关键能力升级 | 自动化验收 | 离线双击入口 |
| --- | --- | --- | :---: | --- |
| **A31** | AI 与人工工作台割裂 | 建立 `FI.automation` JSON 配方入口与首版无头渲染 CLI（186 项词典效果可编程调用） | `71 / 71` | [form-index-editorial-a31.html](<local-path-redacted>) |
| **A32** | 单栏拥挤、主线程卡顿、缺可续改交付 | **`1440×900` 三栏工作台** + 暗/亮双主题 WCAG AA 对比度 + 松手分片异步合成（阻塞 `-94.5%`）+ 纯 Node 毫秒级口语 `catalog` + **`deliver` 四件套（`.png` / `.editable.html` / `.compare.png` / `.recipe.json`）** | `81 / 81` | [form-index-editorial-a32.html](<local-path-redacted>) |
| **A33** | 30+ 层复杂工程体积胖、遮挡角标、顶层拖动慢 | **`.editable.html` 剥离演示死重瘦身 `-76.9%`（`23.5 MB → ~5.4 MB`，单图工程仅 `~1.3 MB`）** + 左下角标 `0 px²` 遮挡 + 左栏 `⤢ 全高` 流畅滚动/一键收展组 + 多检查点前缀缓存（34 层顶层连拖 `45 ms/步`）+ `solid-full` 无洞底板 / `fit: "cover"` / 11 种混合模式 / 蒙版原生细边框 | `89 / 89` | [form-index-editorial-a33.html](<local-path-redacted>) |
| **A34** | 新会话 AI 不读外部 SKILL 时易盲堆滤镜 | 内嵌轻量 `#fi-ai-guide`（`< 19 KiB`）自发现规范：**4 步视觉诊断 + 6 条防翻车硬规 + 5 套高完成度设计路数骨架**，支持 `guide` / `playbooks [id]` 纯 Node 毫秒直查，且在导出 `.editable.html` 中无损保留 | `94 / 94` | [form-index-editorial-a34.html](<local-path-redacted>) |
| **A35（现役）** | 白底立绘以前要靠外部 Python 抠图；缺竖排/单层错版偏影/自动吸色卡与纸感散景 | **① 内置零依赖四边连通域去白底/纯色抠图 `cutout`**（带柔羽 + 内邻参考反混去白晕 + 线稿封闭白隙识别，**0 误挖人物白衣/白丝/白冠**）；**② `eltext` 专业排印**（东方从右至左竖排 `vertical: "1"` + `leading` 行距 + 单层硬边色偏微影 `offsetShadow`）+ **`palettebar` 画内自动吸色色标条**；**③ 精选 3 质感效果**（`papergrain` 棉纸/和纸/胶片颗粒、`lensblur` 径向护焦奶油散景、`meshgrad` 4 锚点空气柔光纸底，共 **190 项**） | **`102 / 102`** | **[form-index-editorial-a35.html](<local-path-redacted>)** |

---

## 二、立刻双击试玩与审片入口（纯离线 · 零网络请求）

1. **【首选试玩】A35 零外部脚本单白底原图直出 25 层三明治可编辑工程**：
   - 双击浏览器即开（仅 **`1.54 MB`**）：[a35-native-cutout-demo.editable.html](<local-path-redacted>)
   - 原尺寸成品海报（`1200×1680`）：[a35-native-cutout-demo.png](<local-path-redacted>)
   - 1:1 同尺度前后对比图（含 5 分组完整层序）：[a35-native-cutout-demo.compare.png](<local-path-redacted>)
   - 工作台 `1440×900` 离线恢复实拍：[workbench.png](<local-path-redacted>)
   - 规范化配方 JSON：[a35-native-cutout-demo.recipe.json](<local-path-redacted>)（唯一输入源即为原始白底 JPEG [saintess-blue-pope_src.jpg](<local-path-redacted>)）
2. **【空白主工作台】直接拖入任意白底/纯色底新立绘体验 190 项完整效果库**：
   - 双击打开：[form-index-editorial-a35.html](<local-path-redacted>)
   - 伴生 CLI 与配方手册：[form-index-render-a35.mjs](<local-path-redacted>) · [form-index-recipes-a35.md](<local-path-redacted>)

---

## 三、30 秒亲手验货指南（打开 `a35-native-cutout-demo.editable.html` 点 4 下）

1. **验「一键去白底 0 误挖」**：在左栏点选 `02 中景核心主体` 组内的 **`主体 · 原生四边泛洪去白底银蓝教皇`** → 右栏直接可见 `CUTOUT · 四边泛洪防误挖` 面板，切一下 `原样` 与 `去白底`（或拖 `容差 / 边缘柔羽 / 去白晕`），直观看到纯白底瞬间透明、深钴斜带与巨字 `04` 穿过角色背后，而角色白色教皇冠、白礼服与白丝袜 100% 完好无损。
2. **验「东方竖排 + 单层硬边色偏微影」**：点选 `05` 组内的 **`竖排 · 左上东方画册从右至左双列题签`** 或 **`主标 · 青色 3px 硬边错版微影衬线大标`** → 右栏直接改文字、切 `横排 / 竖排(右→左)`、拖 `行距 (Leading)` 与 `硬边色偏微影`。
3. **验「自动吸色色标条」**：点选 **`色卡 · 画内自动聚类四主色胶囊编码条`** → 切 `圆点 / 色块条 / 胶囊条` 或 `横向 / 纵向`，1 层自动提取画内 4 主色并标出 `#HEX`。
4. **验「分组折叠 + 一步撤销 + 原尺寸导出」**：点左栏顶部 `⤢ 全高` / `全收组`，随便改完参数按 `Ctrl+Z` 一步撤销，或点右上角 `导出 PNG` 直出原尺寸成品。
