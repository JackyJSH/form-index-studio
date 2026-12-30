# FORM INDEX STUDIO A36 · 200 项实体合成全典、双重物理投影、Blend-If 咬纹、跨界双极刀切排印与内嵌字体四件套

> **AI 首次接入必读（零外部 SKILL 自发现入口）**：动刀写配方前，**请第一时间先运行 `guide` 与 `playbooks [id]`**（或浏览器内读取 `script#fi-ai-guide` / 调用 `FI.automation.guide()`），根据当前原图的「主体禁区、唯一主光轴、明暗负空间与画内吸色锚点」选定匹配的层序架构骨架（现已扩充至 **6 套实战路数**，新增 `ariiol-blueprint-slice` 先锋线稿信息场 × 1:1 光学切片），**再去查 `catalog` / `describe` 核对具体效果参数**！
>
> **⚠️ 反死板模板铁律**：内置 6 套预设路数仅提供「结构骨架、物理光影逻辑与审美红线启发」，所有标题文案、编号、色值、标本窗取景与构图比例请针对当前原图定制。

本地后处理标准 4 步流：**「① `guide` / `playbooks` 诊断定路数 → ② `catalog` / `describe` 核准参数 → ③ `render --max-edge 960` + `audit` 读图审片迭代 → ④ `deliver` 一键交付瘦身可续改四件套」**。

---

## 一、命令行（纯 Node 毫秒直查 + `--font` 字体内嵌 + `audit` 质检 + `deliver` 四件套）

```bash
# 0. 【第一步】纯 Node 毫秒直读 AI 施工规范 + 6 套高完成度设计路数（零浏览器启动）
node cli/form-index-render-a36.mjs guide                              # 输出人机双读 Markdown（加 --json 输出 JSON）
node cli/form-index-render-a36.mjs playbooks                          # 浏览全部 6 套预设路数摘要
node cli/form-index-render-a36.mjs playbooks ariiol-blueprint-slice   # 查 A36 新增「先锋线稿场×1:1光学切片×双极刀切字」路数

# 1. 纯 Node 毫秒检索 200 项效果（支持中文口语别名）与精确参数 Schema
node cli/form-index-render-a36.mjs catalog 跨界字
node cli/form-index-render-a36.mjs catalog 票据
node cli/form-index-render-a36.mjs describe lightbeam relight printseal monohalftone knifetype archline specimentag inkwear acrylicframe guidearrow

# 2. 导出 960px 预览 PNG + 运行四维明度均衡与图层卫生体检 (audit)，支持 --font 加载本机 .ttf/.otf 字体
node cli/form-index-render-a36.mjs render ./input.jpg ./examples/presets-a36/01_sandwich-cathedral.recipe.json ./out/preview.png --max-edge 960 --overwrite
node cli/form-index-render-a36.mjs audit ./input.jpg ./examples/presets-a36/01_sandwich-cathedral.recipe.json

# 3. 审片通过后，一次产出离线可续改「四件套」（可选 --font <[Family=]path.ttf/.otf/.woff2> 自动随包内嵌）
node cli/form-index-render-a36.mjs deliver ./input.jpg ./examples/presets-a36/01_sandwich-cathedral.recipe.json ./out --name case-a36 --font ./fonts/my-font.ttf --overwrite
```

> 若系统浏览器不在默认安装路径，可通过环境变量 `CHROME_PATH` 指定任意 Chromium/Chrome/Edge 可执行文件。

---

## 二、A36 核心升级能力速查（200 项里程碑）

| 能力模块 | 入口 / 属性名 | 核心实战价值与关键参数 |
| --- | --- | --- |
| **10 项实体合成与先锋平面新效果器** | `lightbeam` / `relight` / `printseal` / `monohalftone` / `knifetype` / `archline` / `specimentag` / `inkwear` / `acrylicframe` / `guidearrow` | 四层丁达尔物理光束栈（`lightbeam`）、抠图主体边缘光+背光 AO 重整（`relight`）、末级 HighPass 印刷封膜（`printseal`）、零彩偏同角渐变半调幕（`monohalftone`）、跨界双极反白刀切字（`knifetype`，含底层亮度自动反白 `mode:"luma"`）、空间呼吸黑白建筑线稿场（`archline`）、三段缓冲档案票签（`specimentag`）、`Blend-If` 斑驳咬纹磨损（`inkwear`）、内部透明厚壁折射亚克力封套（`acrylicframe`）、带共轴遮挡断口的构成导视箭（`guidearrow`） |
| **图层级物理双重投影（Contact AO + Cast）** | `layers[i].shadow`（任意 `mode:"layer"` 图层） | 彻底消灭贴纸与抠图浮空感：同时生成 `1.5px` 近锐接触影 + 顺主光轴远柔投射影：`{ "ao": 0.48, "cast": 0.30, "angle": 128, "distance": 18, "blur": 22, "color": "#0a101d" }` |
| **图层级亮度穿透（Luminance Blend-If）** | `layers[i].blendIf`（支持 `filter` 与 `layer`） | 按底层合成（`"below"`）或本层（`"self"`）亮度 Hermite 平滑剥离亮端/暗端，让字标、印章、网格吃进纸纤维并护住高光：`{ "target": "below", "min": 0.08, "max": 0.78, "feather": 0.14 }` |
| **`--font` 本机商用字体直载与离线内嵌** | CLI `--font <[别名=]path>` & 工作台导入字体 | 支持 `.ttf/.otf/.woff/.woff2`；`eltext` 与 `knifetype` 直接以 `fontCustom: "<字体名>"` 调用，导出 `.editable.html` 时**自动内嵌所引用的字体数据**，跨机器双击离线不丢字 |
| **四维设计总监质检遥测（`audit`）** | `FI.automation.audit()` / CLI `audit` | 自动统计 `lumaBalance`（`darkPct / midPct / lightPct` 与死黑/纯白溶边率）、`thumbnail300` 缩略图微对比度与 `layerHygiene`（未命名层、缺分组、无遮罩重滤镜告警） |
| **工作台画布磁吸对齐线与一键比例工具** | 舞台 `#a36SnapToggle` + `框与取景` 快捷对齐栏 | 拖动未旋转独立图层自动吸附画布中心、`5%` 安全边与相邻图层（按住 `Alt` 临时跳过）；一键 `画布正中 / 水平中 / 垂直中 / 贴安全框 / 等比还原 / 铺满画布` 及 `Ctrl+D` 复制图层 |

---

## 三、A36 先锋线稿场 × 1:1 光学切片 × 跨界双极刀切字配方示例

```json
{
  "version": 1,
  "mode": "replace",
  "includeBase": true,
  "layers": [
    {
      "key": "archline",
      "label": "基底 · 空间呼吸黑白建筑技术线稿场",
      "group": { "id": "g01-line", "name": "01 先锋线稿信息场" },
      "params": { "detail": 0.68, "threshold": 0.14, "minFade": 0.20, "breathRadius": 0.46, "focusX": 0.56, "focusY": 0.44, "bg": "paper", "ticks": "1", "ink": "#182232", "paper": "#F2F4F8" }
    },
    {
      "key": "image",
      "label": "切片 · 1:1 坐标咬合实景全彩光学视窗",
      "sourceIndex": 0,
      "frame": { "x": 0, "y": 0, "w": 1, "h": 1 },
      "range": { "x": 0.42, "y": 0.18, "w": 0.46, "h": 0.48, "featherPx": 0 },
      "border": { "width": 2, "color": "#1434FF" },
      "group": { "id": "g02-slice", "name": "02 1:1 实景光学切片" }
    },
    {
      "key": "knifetype",
      "label": "主标 · 跨界双极刀切正负反白互锁刊头",
      "frame": { "x": 0.05, "y": 0.62, "w": 0.76, "h": 0.18 },
      "shadow": { "ao": 0.28, "cast": 0.16, "angle": 128, "distance": 10, "blur": 14, "color": "#0a101d" },
      "group": { "id": "g03-hero", "name": "03 跨界刀切排印" },
      "params": { "text": "OPTICAL // 36", "mode": "slab", "face": "sans", "fontCustom": "", "size": 0.46, "bold": "1", "splitPos": 0.49, "splitAngle": -81, "inkA": "#101622", "inkB": "#F5F6FA", "slabColor": "#1434FF" }
    },
    {
      "key": "specimentag",
      "label": "票签 · 三段呼吸缓冲热敏档案卡",
      "frame": { "x": 0.05, "y": 0.82, "w": 0.54, "h": 0.13 },
      "shadow": { "ao": 0.46, "cast": 0.28, "angle": 128, "distance": 14, "blur": 18, "color": "#0a101d" },
      "group": { "id": "g04-seal", "name": "04 档案票签与封膜" },
      "params": { "style": "ticket", "axis": "h", "w": 0.96, "h": 0.78, "code": "A-36", "header": "ARCHITECTURAL OPTICAL SLICE", "meta": "FIELD : LINE-1:1 | SLICE : RAW RGB | LIGHT : 128 DEG | SEAL : HIGHPASS", "paper": "#F4F2EA", "ink": "#141923", "accent": "#E23B2E" }
    },
    {
      "key": "printseal",
      "label": "封膜 · 末级 HighPass 矿石纸印刷统一",
      "opacity": 0.65,
      "group": { "id": "g04-seal", "name": "04 档案票签与封膜" },
      "params": { "acutance": 0.48, "radius": 1.5, "grain": 0.20, "inkFloor": 0.14, "whiteClamp": 0.12, "warmth": 0.04 }
    }
  ]
}
```

- **⚠️ `seg` / `select` 字符串类型规则**：凡 `describe <key>` 返回 `type: "seg"` 或 `"select"` 的分段/枚举参数（如 `knifetype` 的 `mode`、`face`、`bold`、`italic`、`align`，`specimentag` 的 `style`、`axis`，`monohalftone` 的 `ramp`、`shape`、`bg`），选项值**必须传字符串**，不可传数字。
