# A34 · 内置 5 套跨风格多图层设计预设路数、AI 自发现施工规范与纯 Node 毫秒直查

将经 7 组跨风格实战（含 34 层银蓝小教皇三明治典藏页、非对称棉纸接触印样、21:9 哥特雨夜测绘、赛博透明舱多材质标本窗、涂鸦雕塑画廊展签）收敛出的 **「5 套高完成度多图层设计预设路数（Design Playbooks）+ 动刀前 4 步诊断 + 6 条防踩坑与审美收手硬规」** 直接内嵌至离线单文件 HTML（`#fi-ai-guide`）与伴生纯 Node CLI（`guide` / `playbooks`），让任何打开本工具或后续 `.editable.html` 交付包的 AI 即便脱离外部 SKILL 也能秒级自发现并按图定制高完成度可续改工程；同时完整保留 `A33` / `A32` / `A31` 全部已发布文件零变动，随时零成本回退。

## 核心改动

1. **内置机器可读 AI 设计指引与 5 套预设路数（`ai-guide-a34.js`、`build.mjs`、`automation-a32.js`）**
   - 构建期对全部路数引用的效果 `key` 与结构做静态强校验，并编译注入 `<script id="fi-ai-guide" type="application/json" data-fi-core>`（区块体积仅 **`18,589 B` / `18.15 KiB`**，含新增 UI/API 在内的整包 HTML 总增量仅 **`23,612 B` / `23.06 KiB`**，严格满足 **`<= 25 KB`** 硬红线）。
   - 内置 `form-index-ai-guide-v1` 完整规范：
     - **`antiTemplatePledge`（反死板模板铁律）**：显式声明路数仅提供结构骨架与审美红线启发，严禁照抄示例文案、编号或死板套壳盲套色盘，必须按当前原图诊断与画内吸色定制；
     - **`workflow`（标准 4 步流）**：亲眼诊断禁区与负空间 → `guide`/`playbooks` 定路数与 `catalog`/`describe` 锁参数 → `render --max-edge 960` 亲眼审片迭代 2～3 轮 → `deliver` 输出瘦身四件套；
     - **`diagnostics`（4 步动刀前诊断）**：主体禁区锁死、满幅扩边 vs 暗部借位 vs 三明治穿插三选一、画内吸色锚点、75-15-10 三级视觉主次；
     - **`hardRules`（6 条防踩坑硬规）**：`seg`/`select` 必传字符串 `"0"`/`"1"`、中文语义 `label` 与 `≥12 层` 必用 `group`、强工艺锁进局部 `range + featherPx` 或独立标本窗、`editgrid` `fill: 0` 且 `opacity <= 0.22` 与大羽化 `bokashi` 替代死黑块、三明治 `includeBase: false` + `canvas.fill: "solid-full"` + `fit: "cover"` + 11 种混合与原生 `border`、果断收手判据；
     - **`playbooks`（5 套跨风格多图层架构骨架）**：
       1. `sandwich-archive`（白底/抠图立绘 → 20～34 层 3D 三明治穿插 × 多材质微距标本窗典藏图版）
       2. `asymmetric-contact-proof`（满幅高饱和插画 → 10～16 层非对称棉纸扩边接触印样）
       3. `nocturne-elevation`（深色宽银幕/夜景 → 8～14 层原生画幅大羽化压底 × 局部等值线测绘窗）
       4. `cyber-specimen-hud`（暗调科幻/机甲 → 12～20 层暗部拓扑 × 异质标本窗 × 跨主体磨砂玻璃带）
       5. `gallery-vandal-exhibit`（高饱和泼墨涂鸦 → 10～16 层零图像滤镜 × 留白区错位巨字 × 理性画廊展签）
   - `exportEditableHTML()` 导出瘦身 `.editable.html` 时完整保留 `<script id="fi-ai-guide" type="application/json" data-fi-core>` 的 `type` 属性与全部 JSON 内容：实测 34 层 3 源图 `saintess-blue-pope` 导出 `.editable.html` 体积维持 **`5,476,143 B`（`5.476 MB` / `5.22 MiB`）** 轻量化水准，且离线打开后 `FI.automation.guide()` / `playbooks(id)` 100% 可用。

2. **浏览器自发现 API 与纯 Node 毫秒级 CLI（`automation-a32.js`、`form-index-render-a34.mjs`、`form-index-recipes-a34.md`）**
   - 浏览器运行时新增深拷贝只读 API：`FI.automation.guide()`（返回完整规范与 5 套路数概览）与 `FI.automation.playbooks(id?)`（无参返回 5 套路数摘要数组，传 `id` 返回单套完整分组层序骨架、推荐 `key`/参数/混合模式、收手红线与避坑提示）。
   - 新建 [form-index-render-a34.mjs](`form-index-render-a34.mjs`)：`guide [--json]` 与 `playbooks [id] [--json]` 直接静态读取 [form-index-catalog-a34.json](`form-index-catalog-a34.json`)（缺失时自动回退静态解析 `a34.html` 内 `#fi-ai-guide`），默认输出清晰人机双读 Markdown，`--json` 输出与浏览器 API 逐字节一致的结构化 JSON；纯 Node 内存实测耗时 **`7.37 ms`**（**零 Chrome 启动**，远优于 `< 200 ms` 红线）。
   - 新建 [form-index-recipes-a34.md](`form-index-recipes-a34.md`)，置顶指引 AI 先跑 `guide` / `playbooks` 诊断定架构，再查 `catalog` / `describe`。

3. **工作台「使用说明 `?`」极简 AI 自发现提示（`ui-a34.js`、`ui-a34.css`）**
   - 在 `#quickManual > .manual-body` 底部新增紧凑「AI 接入与 5 套预设路数（自发现）」卡片（`#manualAiGuide`），不占用主舞台、不挤高顶栏、完整保留平滑滚动与原有 8 条步骤结构。
   - 双主题实测 WCAG 相对亮度对比度全面远超 `4.5:1` AA 标准：暗主题标题 `14.84:1` / 正文 `11.09:1` / 代码胶囊 `15.62:1`；亮主题标题 `15.39:1` / 正文 `11.00:1` / 代码胶囊 `14.22:1`。

## 核心指标实测核验

| 核验维度 | 红线 / 目标 | **A34 实测结果** |
| --- | --- | --- |
| `#fi-ai-guide` 内嵌体积增量 | `<= 25 KB`（`25,600 B`） | **`18,589 B`（`18.15 KiB`）**；整包 HTML 较 A33 总增量仅 **`23,612 B`（`23.06 KiB`）** |
| 34 层 `saintess-blue-pope` `.editable.html` | 维持 `~5.47 MB` 轻量化且保留 `#fi-ai-guide` | **`5,476,143 B`（`5.476 MB` / `5.22 MiB`）**，完整保留 `#fi-ai-guide` 且离线 API 可直读 |
| 纯 Node `guide` / `playbooks [id]` 耗时 | `< 200 ms`，零 Chrome 启动 | **`7.37 ms`**（`CHROME_PATH=__NO_CHROME_BINARY__` 实测零 Chrome 启动，JSON 与浏览器 API 逐字节一致） |
| `?` 面板 AI 提示双主题对比度 | WCAG AA `>= 4.5:1`，不破滚动 | 暗主题 **`11.09:1 ~ 15.62:1`** · 亮主题 **`11.00:1 ~ 15.39:1`**，视口内平滑滚动零裁切 |
| 全量桌面自动化回归 `node check-a16.mjs a34` | 原 89 项 + A34 新增断言全绿 | **`94 / 94 全绿通过`**，零 JS 异常、零外网请求、残留无头 Chrome / Node 进程为 `0` |

## 验收与回退

- **A34 发布 SHA256**：**`3E26AFE5173A74FB4C04971AAA3886B40303D53DE6C2C642910E1D553C70B943`**（[form-index-editorial-a34.html](`form-index-editorial-a34.html`) 与 [branches/form-index-editorial-a4/index.html](`index.html`) 严格一致）。
- **伴生 CLI、静态目录、配方文档与测试证据**：
  - [form-index-render-a34.mjs](`form-index-render-a34.mjs`)（SHA256 `D74F9D2113861D4ABCD1C7F0C7ED793DDE212C7A19E371F1097A968CA63DB8C7`）
  - [form-index-catalog-a34.json](`form-index-catalog-a34.json`)（SHA256 `341E03C513089F9E014499FD291D32DEEBC4C24E48FBD1AD2B07D9D68294A638`）
  - [form-index-recipes-a34.md](`form-index-recipes-a34.md`)（SHA256 `7B921A200ECF03AA781626FD050C4A06AFBBB397DC966A8E13EE3741F91BD81C`）
  - [a34-test-results.json](`a34-test-results.json`) · [? 说明栏 AI 提示实拍](`a34-manual-ai-guide.png`) · [A34 34 层零遮挡工作台实拍](`a34-saintess-34-workbench.png`)
- **回退入口（零改动保留）**：
  - [A33 离线入口](`form-index-editorial-a33.html`)（SHA256 保持 `405AB9313390FB994202A14E2A98727CDB8B595744D55D1DD98B0CF75F267DAC` 未变）
  - [A32 离线入口](`form-index-editorial-a32.html`)（SHA256 保持 `93938D25F427F251D27C39CE9D3C2A28FF810C95094F68288C55A3413AD9F3A9` 未变）
  - [A31 离线入口](`form-index-editorial-a31.html`)（SHA256 保持 `BC3049600DDB8B2641AD9EE907A6C2D1B480631C21E59778CFB246B90109EB76` 未变）
  - [A34 施工前完整源码快照](`before-A34`)（186 个文件）
