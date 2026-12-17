# FORM INDEX STUDIO · 形态索引工作台（Editorial A35）

[![Edition](https://img.shields.io/badge/Edition-A35-1a4b99?style=flat-square)](CHANGELOG.md)
[![Effects](https://img.shields.io/badge/Effects-190%20Built--in-2b7a78?style=flat-square)](docs/recipes-a35.md)
[![Dependencies](https://img.shields.io/badge/Runtime%20Dependencies-0%20(Pure%20HTML%20%2B%20Canvas%202D)-3a3a3a?style=flat-square)](#快速开始--quick-start)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-e09f3e?style=flat-square)](LICENSE)

> **零依赖、纯离线单文件 HTML 多图层平面后期与排版工作台** —— 内置 **190 项**视觉与印刷技法效果、零脚本原生去白底透明抠图、东方竖排/硬边错版排印、画内自动吸色色标条、多区域蒙版与分组，同时提供 **AI Agent 可毫秒自发现的 JSON 配方系统与无头 CLI**，一键交付「原尺寸成品 PNG + 双击即可离线继续改参的可编辑单文件 HTML」。
>
> **Zero-dependency, offline-first single-file HTML multi-layer graphic design & post-processing studio.** Built purely on HTML5 Canvas 2D with **190 effects**, native border-connected flood-white cutout, CJK right-to-left vertical typesetting, auto-clustered palette bars, non-destructive layer groups & masks, plus a **Node.js headless CLI & machine-readable AI design playbooks** that output full-res PNGs alongside self-contained `.editable.html` project files.

- **在线直接打开试玩（GitHub Pages）**：[https://jackyjsh.github.io/form-index-studio/](https://jackyjsh.github.io/form-index-studio/)
- **离线单文件下载（Releases）**：[Latest Release `v0.35.0` (A35)](https://github.com/JackyJSH/form-index-studio/releases/latest)
- **32 代演进全记录（A04 → A35）**：[CHANGELOG.md](CHANGELOG.md) · [A31 → A35 一页演进总览](docs/A31-to-A35-summary.md)

---

## 实机预览 · Showcase

### 三栏多图层离线工作台（A35 Dark Theme）
![FORM INDEX STUDIO A35 Workbench](docs/assets/workbench-a35.jpg)

### 单张白底原图 → 零外部脚本原生去白底 3D 三明治穿插成片示例
<p align="center">
  <img src="docs/assets/demo-a35-cutout.jpg" alt="FORM INDEX STUDIO A35 Native Flood-White Cutout & Vertical Typography Demo" width="560" />
</p>

> 上图仅输入单张纯白底 JPEG 原画，全程在浏览器 Canvas 2D 内完成 **四边连通域透明去白底**（人物白色礼服/白丝/白冠零误挖）、**3D 三明治穿插**（深钴斜带与巨字穿背）、**东方从右至左竖排**、**青色硬边错版偏影主标**、**自动吸色四主色胶囊条**、**局部蓝晒/景深散景/等值线标本窗** 与 **棉纸纤维压纹**，且导出为 `~1.5 MB` 双击离线可续改单文件 HTML。

---

## 核心特性 · Key Features

- **真正零依赖单文件离线运行**：整套工作台打包为单个 [`dist/form-index-studio-a35.html`](dist/form-index-studio-a35.html)（仅 `~1.2 MB`），无需安装环境、零外部 CDN/网络请求，双击即可在 Chrome / Edge / Firefox 中使用。
- **190 项分级艺术与平面技法库**：覆盖基础点线面文字/色标、色彩分级、印刷网点/孔版/木刻/蓝晒/棉纸肌理、数字像素/故障/散景/等值线、版面分栏/接触印样/标本窗、程序纹样与字形效果，支持 A/B/C 实用优先级筛选与中英口语检索。
- **零外部脚本「四边连通域去白底 / 纯色透明抠图」（`cutout`）**：仅清理与画布四边连通的背景并做边缘柔羽与颜色反混去白晕，完美保护角色内部的白衣、眼白与高光；单图即可做前景/中景/背景三明治穿插。
- **专业画册排印与画内自动色卡**：
  - `eltext` 原生支持 **东方从右至左竖排**（`vertical: "1"`）、精细行距（`leading`）与 **单层硬边色偏微影**（`offsetShadow`）；
  - `palettebar` 一键避开纯白纯黑底自动聚类提取 3–6 个画内和谐主色，支持圆点 / 色块 / 胶囊条与 `#HEX` 标码。
- **完整非破坏性多图层引擎**：支持任意层数与分组折叠、11 种 Canvas 混合模式、矩形/多边形/钢笔/画笔并集蒙版、独立旋转/镜像/羽化、画布交互式扩边（`solid-full` / 延展边色 / 晕染）、`fit: "cover"|"contain"` 比例适配、撤销重做与 128 MP 多检查点缓存。
- **AI Agent 友好 · 人机双端接力**：
  - 内置 `<script id="fi-ai-guide">` 自发现施工规范与 **5 套高完成度多图层设计路数**（`sandwich-archive`、`asymmetric-contact-proof`、`nocturne-elevation`、`cyber-specimen-hud`、`gallery-vandal-exhibit`）；
  - 伴生纯 Node CLI [`cli/form-index-render-a35.mjs`](cli/form-index-render-a35.mjs) 支持 `<200ms` 毫秒查规范/路数/参数，并可驱动本地无头 Chrome/Edge 一键输出 **四件套**（原尺寸 `.png` + 双击可续改 `.editable.html` + 同尺度前后对比 `.compare.png` + 可复跑 `.recipe.json`）。

---

## 快速开始 · Quick Start

### 1. 人类直接使用（无需安装任何依赖）
- **在线体验**：直接打开 [https://jackyjsh.github.io/form-index-studio/](https://jackyjsh.github.io/form-index-studio/)
- **本地离线**：下载仓库或 [Release 包](https://github.com/JackyJSH/form-index-studio/releases/latest)，双击 [`dist/form-index-studio-a35.html`](dist/form-index-studio-a35.html) 拖入图片即可开做。

### 2. CLI 与 AI Agent 自动化调用（Node.js >= 18 + 本机 Chrome / Edge）

```bash
# ① 纯 Node 毫秒直读 AI 施工规范与 5 套预设设计路数（零浏览器启动）
node cli/form-index-render-a35.mjs guide
node cli/form-index-render-a35.mjs playbooks
node cli/form-index-render-a35.mjs playbooks sandwich-archive

# ② 检索 190 项效果（支持中文口语别名）并查精确参数 Schema
node cli/form-index-render-a35.mjs catalog 去白底
node cli/form-index-render-a35.mjs describe eltext palettebar papergrain lensblur meshgrad

# ③ 快速导出 960px 预览 PNG 供审片迭代
node cli/form-index-render-a35.mjs render ./input.jpg ./examples/a35-native-cutout.recipe.json ./out/preview.png --max-edge 960

# ④ 一键交付可续改四件套（.png / .editable.html / .compare.png / .recipe.json）
node cli/form-index-render-a35.mjs deliver ./input.jpg ./examples/a35-native-cutout.recipe.json ./out --name my-poster --overwrite
```

> 若系统浏览器不在默认安装路径，可通过环境变量 `CHROME_PATH` 指定任意 Chromium/Chrome/Edge 可执行文件。详细配方语法见 [`docs/recipes-a35.md`](docs/recipes-a35.md)。

### 3. 从源码自行构建（零 `npm install`）

```bash
node build.mjs
```

执行后自动将 `src/`（92 个模块化源码文件）与 `data/technique-refs.json` 编译为：
- `dist/form-index-studio-a35.html`（离线单文件工作台）
- `dist/form-index-catalog-a35.json`（供 CLI 毫秒查询的 190 项静态目录与 AI 路数 JSON）
- `docs/index.html`（同步更新在线演示入口）

---

## 仓库结构 · Repository Layout

```text
form-index-studio/
├── build.mjs                           # 零依赖构建脚本（编译 src/ + data/ -> dist/ & docs/）
├── src/                                # 92 个模块化 HTML/CSS/JS 源码（baseline-v0.5 + A2..A35 演进模块）
├── data/technique-refs.json            # 185 项视觉技法辞典说明文本（已剥离外部参考图，轻量无版权顾虑）
├── cli/form-index-render-a35.mjs       # 跨平台纯 Node 查词 + 无头浏览器渲染交付 CLI
├── dist/
│   ├── form-index-studio-a35.html      # 可直接双击运行的离线单文件工作台（~1.2 MB）
│   └── form-index-catalog-a35.json     # 190 项效果 + 5 套路数静态索引 JSON
├── docs/
│   ├── index.html                      # GitHub Pages 在线体验版
│   ├── recipes-a35.md                  # A35 配方 v1 与 CLI 完整手册
│   ├── A31-to-A35-summary.md           # A31 → A35 五代核心进化速查
│   ├── changelogs/                     # A04 → A35 全部 32 份历史迭代原始日志
│   └── assets/                         # README 展示截图
├── examples/
│   └── a35-native-cutout.recipe.json   # 25 层零脚本去白底三明治实战配方示例
├── CHANGELOG.md                        # A04 → A35 完整版本演进总表
├── NOTICE                              # 原项目出处与署名保留声明
└── LICENSE                             # Apache License 2.0
```

---

## 维护与二创说明 · Maintenance & Forking

- 本仓库为个人开源工具分享，**不保证定期维护，原则上不处理外部 Pull Request / 功能许愿**。
- 如果想定制功能或二次开发，请直接 **Fork** 自用或独立发布，按协议保留 [`NOTICE`](NOTICE) 出处声明与改动说明即可。

---

## 开源许可 · License

本项目采用 **[Apache License 2.0](LICENSE)** 开源——可自由免费使用、修改、二次分发与商用；再分发或二创时请保留 [`LICENSE`](LICENSE) 与 [`NOTICE`](NOTICE) 中的原项目出处署名（`JackyJSH / form-index-studio`）并注明显著改动。
