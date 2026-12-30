# Changelog · FORM INDEX STUDIO 演进全史（A04 → A36）

本项目自 `v0.5` 起步，历经 **33 轮完整迭代（A04 → A36）**，从单页 Canvas 2D 滤镜实验一路演进为「人类可双击离线精修 + AI 可毫秒查词/批量跑配方交付轻量化可续改四件套」的零依赖多图层平面后期工作台。

每一轮的详细变更说明与验证记录完整保存于 [`docs/changelogs/`](docs/changelogs/)。

---

## 核心里程碑速览（A31 → A36）

| 版本 | 主题 | 关键突破 | 详细日志 |
| --- | --- | --- | --- |
| **A36** | **200 项效果里程碑：实体物理光线栈 + 双重投影 + Blend-If + 内嵌字体 + 导演遥测** | 效果库跨入 **`200` 项**整百里程碑；新增 `lightbeam` / `relight` / `printseal` / `monohalftone` / `knifetype` / `archline` / `specimentag` / `inkwear` / `acrylicframe` / `guidearrow` 10 项实体合成与先锋平面效果；底层新增 `layer.shadow` 双重物理投影、`layer.blendIf` 亮度穿透、CLI `--font` 离线字体内嵌与 `audit` 四维 QA 遥测；工作台新增画布智能磁吸对齐线、一键对齐与 `Ctrl+D` 复制层；`#fi-ai-guide` 升至 **6 套路数**（新增 `ariiol-blueprint-slice`） | [change-A36.md](docs/changelogs/change-A36.md) |
| **A35** | **零依赖去白底抠图 + 专业排印 + 自动色卡 + 3 项实体质感** | 效果库扩至 **190 项**；新增四边连通域透明去白底 `cutout`（防误挖白衣/白丝/眼白 + 柔羽 + 反混去白晕）；`eltext` 支持东方右→左竖排、`leading` 行距与单层硬边色偏微影；新增 `palettebar` 画内自动吸色色标条与 `papergrain` / `lensblur` / `meshgrad`；自动化回归 `102/102` 全绿 | [change-A35.md](docs/changelogs/change-A35.md) |
| **A34** | **内置 5 套 AI 设计预设路数与自发现规范** | 将 7 组跨风格实战沉淀为 `<script id="fi-ai-guide">`（`<19 KiB`），内置 4 步视觉诊断 + 6 条红线 + 5 套高完成度设计路数（`sandwich-archive`、`asymmetric-contact-proof`、`nocturne-elevation`、`cyber-specimen-hud`、`gallery-vandal-exhibit`），支持纯 Node `<200ms` 毫秒查询 `guide` / `playbooks` | [change-A34.md](docs/changelogs/change-A34.md) |
| **A33** | **34 层高压实战根治与 76.9% 极速瘦身** | `exportEditableHTML()` 剥离演示死重使交付包减重 **76.9%**；左下角标 0 遮挡；左栏全高滚动 + 分组一键收展；128 MP 多检查点前缀缓存将 34 层顶层连拖压至 `45 ms/步`；新增 `canvas.fill: "solid-full"`、`fit: "cover"|"contain"`、11 种混合模式与局部滤镜原生 `border` | [change-A33.md](docs/changelogs/change-A33.md) |
| **A32** | **人类可续改四件套交付链与桌面三栏工作台** | 升级 `1440×900` 暗/亮双主题三栏工作台（WCAG AA 对比度）；松手分片异步合成（阻塞 `-94.5%`）；新增纯 Node 毫秒口语 `catalog`；打通 CLI `deliver` 一次输出 `.png` / `.editable.html` / `.compare.png` / `.recipe.json` 四件套 | [change-A32.md](docs/changelogs/change-A32.md) |
| **A31** | **AI JSON 配方与无头 CLI 入口** | 建立 `FI.automation` 可编程接口与首个无头渲染 CLI（`catalog` / `describe` / `render`），让生图/设计 AI 与人类共用同一渲染引擎 | [change-A31.md](docs/changelogs/change-A31.md) |

---

## 完整 33 代演进明细（A04 → A36）

| 版本 | 重点演进摘要 | 原始迭代日志 |
| --- | --- | --- |
| **A36** | 200 项里程碑：10 项实体光线/先锋平面效果、`layer.shadow` 双重投影、`layer.blendIf`、`--font` 离线字体内嵌、`audit` 遥测、智能磁吸与第 6 套 `ariiol-blueprint-slice` 路数 | [change-A36.md](docs/changelogs/change-A36.md) |
| **A35** | 内置零依赖四边连通去白底 `cutout`、`eltext` 竖排/行距/硬边偏影、`palettebar` 自动吸色条、`papergrain` / `lensblur` / `meshgrad`（共 190 项） | [change-A35.md](docs/changelogs/change-A35.md) |
| **A34** | 内置 `#fi-ai-guide` 自发现施工规范与 5 套多图层设计预设路数，纯 Node 毫秒查 `guide` / `playbooks` | [change-A34.md](docs/changelogs/change-A34.md) |
| **A33** | `.editable.html` 剥离死重瘦身 76.9%、零遮挡舞台、多检查点前缀缓存、`solid-full` / `fit` / 11 混合模式 / 滤镜边框 | [change-A33.md](docs/changelogs/change-A33.md) |
| **A32** | `deliver` 可续改四件套交付链、三栏双主题工作台、非阻塞分片重算与毫秒级纯 Node 查词 | [change-A32.md](docs/changelogs/change-A32.md) |
| **A31** | 首版 `FI.automation` JSON 配方规范与无头渲染命令行入口（186 项效果可编程调用） | [change-A31.md](docs/changelogs/change-A31.md) |
| **A30** | 动态编辑成本估算降采拖动预览 + 7 种局部蒙版区域重算 | [change-A30.md](docs/changelogs/change-A30.md) |
| **A29** | 186 项效果三级优先级评级（A/B/C）与独立「评级」筛选页签 | [change-A29.md](docs/changelogs/change-A29.md) |
| **A28** | 15 层复杂文档预览缓存检查点，改动顶层自动复用下方合成 | [change-A28.md](docs/changelogs/change-A28.md) |
| **A27** | 素材、效果、蒙版三轨独立镜像与羽化变换面板 | [change-A27.md](docs/changelogs/change-A27.md) |
| **A26** | 矩形、多边形、钢笔与画笔多区域并集蒙版与反选 | [change-A26.md](docs/changelogs/change-A26.md) |
| **A25** | 画布交互式拉扩（透明 / 边色延展 / 纯色 / 边色晕染）与图层栏优化 | [change-A25.md](docs/changelogs/change-A25.md) |
| **A24** | 长图切片以当前合成为源一键打包单片 PNG ZIP | [change-A24.md](docs/changelogs/change-A24.md) |
| **A23** | 长图切片、明信片与多图拼版预设系统 | [change-A23.md](docs/changelogs/change-A23.md) |
| **A22** | 基础点、线、面、文字原语扩展与多行文本框支持 | [change-A22.md](docs/changelogs/change-A22.md) |
| **A21** | 效果参数区重组、逐项控件审计与图层分组系统 | [change-A21.md](docs/changelogs/change-A21.md) |
| **A20** | 新增 13 项印刷、图形与数据版面效果（累计 180 独立辞典词条） | [change-A20.md](docs/changelogs/change-A20.md) |
| **A19** | 新增 35 项辞典视觉技法效果（累计 167 独立词条） | [change-A19.md](docs/changelogs/change-A19.md) |
| **A18** | 随机组合方案（轻印刷 / 图形点缀 / 文字海报）、图层分页与字体面板 | [change-A18.md](docs/changelogs/change-A18.md) |
| **A17** | 印刷纹理、连续程序纹样与图文编排效果扩充 | [change-A17.md](docs/changelogs/change-A17.md) |
| **A16** | 画布角度直拖交互与单图效果扩充 + 建立自动化回归检查框架 | [change-A16.md](docs/changelogs/change-A16.md) |
| **A15** | 右侧参数区精简与效果方向统一控杆 | [change-A15.md](docs/changelogs/change-A15.md) |
| **A14** | 默认合成策略收敛与图层/原图自由旋转 | [change-A14.md](docs/changelogs/change-A14.md) |
| **A13** | 桌面工作台框架、框选交互与撤销/重做历史栈 | [change-A13.md](docs/changelogs/change-A13.md) |
| **A12** | 局部剪片采样窗、可编辑拼贴构图与 UI 激活态反馈 | [change-A12.md](docs/changelogs/change-A12.md) |
| **A11** | 工作台状态反馈与矢量作用范围蒙版（Range） | [change-A11.md](docs/changelogs/change-A11.md) |
| **A10** | 首批 45 项 Canvas 2D 效果大扩充（累计 96 项），新增程序纹样与字形分类 | [change-A10.md](docs/changelogs/change-A10.md) |
| **A09** | 拭染渐层（Bokashi）、几何模切、凝胶高光三项纯 Canvas 效果（累计 51 项） | [change-A09.md](docs/changelogs/change-A09.md) |
| **A08** | 移动端响应式抽屉布局（横竖屏自适应） | [change-A08.md](docs/changelogs/change-A08.md) |
| **A07** | 合成调整层模型、画布扩展与多图拼合基础架构 | [change-A07.md](docs/changelogs/change-A07.md) |
| **A06** | 导出回归补测 + 漫画网点 / 蒙太奇 / 像素拼贴 / 振动色 / 霓虹等 8 项效果 | [change-A06.md](docs/changelogs/change-A06.md) |
| **A05** | ASCII / 脊线 / 压凸 / 局部保色 / 柱镜 / 平涂 / 虹彩 / 木版 8 项效果 | [change-A05.md](docs/changelogs/change-A05.md) |
| **A04** | 模块网格 / 接触印样 / 纸撕边三项结构型版面效果（首个独立分支版本） | [change-A04.md](docs/changelogs/change-A04.md) |
