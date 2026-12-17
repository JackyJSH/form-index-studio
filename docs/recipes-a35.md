# FORM INDEX STUDIO A35 · 内置零依赖去白底抠图、专业排印、精选质感与瘦身四件套交付

> **AI 首次接入必读（零外部 SKILL 自发现入口）**：动刀写配方前，**请第一时间先运行 `guide` 与 `playbooks [id]`**（或浏览器内读取 `script#fi-ai-guide` / 调用 `FI.automation.guide()`），根据当前原图的「主体禁区、明暗负空间与画内吸色锚点」选定匹配的层序架构骨架，**再去查 `catalog` / `describe` 核对具体效果参数**！
>
> **⚠️ 反死板模板铁律**：内置 5 套预设路数仅提供**「结构骨架与审美红线启发，严禁照抄示例文案与死板套壳」**——所有标题文字、编号、色值、标本窗取景与构图比例必须针对当前原图亲眼诊断、画内实吸定制。

本地后处理标准 4 步流：**「① `guide` / `playbooks` 诊断定路数 → ② `catalog` / `describe` 核准参数 → ③ `render --max-edge 960` 亲眼读图审片迭代 2～3 轮 → ④ `deliver` 一键交付瘦身可续改四件套」**。**A35 已原生内置四边连通域透明去白底 `cutout`**，纯白底/纯色底二次元立绘**无需任何外部 Python 脚本**即可直接单图输入完成 3D 三明治穿背合成！

---

## 一、命令行（纯 Node 毫秒直查 + 无头 Chrome 渲染交付）

```powershell
$StudioTools = './cli'

# 0. 【第一步必跑】纯 Node 毫秒直读 AI 施工规范 + 5 套高完成度设计路数（<200ms，零 Chrome 启动）
node cli/form-index-render-a35.mjs guide                         # 输出人机双读 Markdown（加 --json 输出结构化 JSON）
node cli/form-index-render-a35.mjs playbooks                     # 浏览全部 5 套预设路数摘要
node cli/form-index-render-a35.mjs playbooks sandwich-archive    # 查单套路数完整分组层序骨架、推荐手法与避坑要点

# 1. 纯 Node 毫秒检索 190 项效果（支持去白底/色卡/纸纹/散景/柔光渐变等口语词）与单效果精确 Schema
node cli/form-index-render-a35.mjs catalog '去白底'
node cli/form-index-render-a35.mjs catalog '色卡'
node cli/form-index-render-a35.mjs describe eltext palettebar papergrain lensblur meshgrad

# 2. 零外部脚本！单张原始白底立绘直接导出 960px 预览 PNG 供亲眼开图审片迭代
node cli/form-index-render-a35.mjs render './input.jpg' './examples/a35-native-cutout.recipe.json' './out/preview.png' --max-edge 960

# 3. 审片通过后，一次产出人类与后续 AI 均可无缝接力的「瘦身高速四件套」
node cli/form-index-render-a35.mjs deliver './input.jpg' './examples/a35-native-cutout.recipe.json' './out' --name 'case-a35' --overwrite
```

### A35 四大高杠杆新增能力速查

| 能力模块 | 入口 / 属性名 | 核心实战价值与关键参数 |
| --- | --- | --- |
| **零依赖去白底 / 纯色抠图** | `base.cutout` / `layers[i].cutout` | 四边连通域 4 邻域泛洪（**绝不误挖人物白衣/白丝/白冠/眼白**）+ 柔羽 + 反混去白晕：`{ "mode": "flood-white" \| "flood-corner" \| "chroma", "tolerance": 24, "feather": 1.5, "decontaminate": 0.85, "innerHoles": true }` |
| **`eltext` 专业画册排印** | `eltext` | 新增 `vertical: "1"`（从右至左东方画册竖排，自动处理中英混排标点与多列换行）、`leading: 0.85..2.4` 行距，以及单层硬边错版微影 `offsetShadow` + `shadowColor` + `shadowX` / `shadowY` |
| **自动吸色色标条** | `palettebar`（`basic` · `A`） | 1 层顶过去 4 层 `elpoint`！`auto: "1"` 自动避开纯白纯黑底聚类提取 3～6 个和谐主色，支持 `dots` / `swatches` / `pills`、横竖排与 `#HEX` 色值微标 |
| **精选 3 项实体质感效果** | `papergrain` / `lensblur` / `meshgrad` | `papergrain`（纯棉纸压纹 `cotton` / 和纸长纤 `washi` / 胶片细粒 `film`）；`lensblur`（`radial` 径向护焦主角 100% 清晰 + 四周奶油散景 / `tilt` 移轴）；`meshgrad`（4 锚点空气感柔光呼吸纸底） |

---

## 二、配方 v1（A35 向上兼容完整规范）

- **根对象**：`version: 1`，`mode`（`"append"` 或 `"replace"`），`layers` 数组（从底到顶合成），可选 `includeBase`（布尔值，默认 `true`）、`canvas`、`base`。

### 1. 零外部脚本单图 3D 三明治穿插示例（`cutout` + `meshgrad` + `palettebar` + `eltext` 竖排/偏影）

```json
{
  "version": 1,
  "mode": "replace",
  "includeBase": false,
  "canvas": {
    "width": 1440,
    "height": 2048,
    "anchor": { "dx": 236, "dy": 180 },
    "fill": "solid-full",
    "color": "#EDF2F9"
  },
  "base": {
    "frame": { "x": 0.1639, "y": 0.0879, "w": 0.6722, "h": 0.8203 }
  },
  "layers": [
    {
      "key": "meshgrad",
      "label": "底纸 · 四锚点冰钴空气感柔光纸基",
      "opacity": 1,
      "group": { "id": "g01-bg", "name": "01 背景空间构架" },
      "params": { "bg": "paper", "paper": "#EEF3FA", "intensity": 0.68, "radius": 0.85, "c1": "#BDD7F8", "c2": "#D7CFF2", "c3": "#B3E0EE", "c4": "#E8EEF8" }
    },
    {
      "key": "image",
      "label": "主体 · 原生四边连通去白底圣女立绘",
      "sourceIndex": 0,
      "fit": "contain",
      "frame": { "x": 0.1639, "y": 0.0879, "w": 0.6722, "h": 0.8203 },
      "cutout": { "mode": "flood-white", "tolerance": 24, "feather": 1.5, "decontaminate": 0.88, "innerHoles": true },
      "group": { "id": "g02-hero", "name": "02 中景核心主体" }
    },
    {
      "key": "palettebar",
      "label": "色标 · 画内自动聚类四主色编码条",
      "sourceIndex": 0,
      "group": { "id": "g05-type", "name": "05 排印与色标" },
      "params": { "auto": "1", "style": "pills", "axis": "h", "showHex": "1", "count": 4, "x": 0.80, "y": 0.046, "size": 0.020, "gap": 0.45 }
    },
    {
      "key": "eltext",
      "label": "主标 · 青色硬边错版微影刊头",
      "group": { "id": "g05-type", "name": "05 排印与色标" },
      "params": { "text": "Pontifex", "face": "geo", "bold": "1", "italic": "1", "size": 0.072, "x": 0.068, "y": 0.875, "color": "#0F244D", "offsetShadow": 0.92, "shadowColor": "#28B8F2", "shadowX": 3, "shadowY": 3 }
    }
  ]
}
```

- **⚠️ `seg` / `select` 字符串类型防踩坑硬规**：凡 `describe <key>` 返回 `type: "seg"` 或 `"select"` 的分段/枚举参数（如 `eltext` 的 `vertical`、`align`、`bold`、`italic`、`outline`、`fit`，`palettebar` 的 `auto`、`style`、`axis`、`showHex`，`papergrain` 的 `preset`，`lensblur` 的 `focus`），选项值**必须传字符串**（如 `"0"`、`"1"`、`"dots"`、`"cotton"`、`"radial"`），不可传数字。

---

[A35 Studio HTML](../dist/form-index-studio-a35.html) · [A35 CLI](../cli/form-index-render-a35.mjs) · [A35 Catalog JSON](../dist/form-index-catalog-a35.json) · [Full Changelog](../CHANGELOG.md)
