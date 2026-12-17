# change-A4 · 三个结构型效果（模块网格 / 接触印样 / 纸撕边）

```
版本/日期/执行模型：A4 / 2026-11-09 / 主会话执行（未派子代理，原因见文末"执行说明"）
```

## 本批需求与范围

用户指令：项目已进入"平稳横向做元素广度扩充"阶段，在最新结果（EDITORIAL A3）复制一份分支，在副本上继续扩充，并留下日志供另外的会话（建新框架的强模型）读懂与安排调试。

- **做法**：新建独立分支目录 `form-index-editorial-a4`，从 A3 源码目录**复制**（不含浏览器 profile / 截图），A3 目录与交付 `tools/form-index-editorial.html` **一个字节未动**。
- **本批范围**：按指引 §5「每批 2–3 个」，做 3 个结构型效果。
- **不越界**：未改渲染管线、未改图层语义、未加依赖、未联网、未动 `l3-targets.html`。

## 改动文件（绝对路径）

新增：

- ``effects-a4.js``（9.2 KB）
- `…\branches\form-index-editorial-a4\check-a4.mjs`（7.6 KB）
- `…\branches\form-index-editorial-a4\a4-test-results.json`
- `…\branches\form-index-editorial-a4\a4-modular-grid.png / a4-contact-sheet.png / a4-torn-edge.png`
- `…\branches\form-index-editorial-a4\change-A4.md`（本文件）

修改：

- `…\branches\form-index-editorial-a4\build.mjs` —— `map` 增 3 条词典关联；`approx` 增 3 项；注入列表加入 `effects-a4.js`；标题与版本字样改 A4；输出改指 `tools\form-index-editorial-a4.html`（**不覆盖 A3 入口**）

复制自 A3、未改动：`baseline-v0.5.html`、`branch.css/js`、`effects-a2.js`、`ui-a2.css/js`、`basics-a3.js`、`check*.mjs`、`A3-使用与调试.md`

## 新增效果 key / 词典id / 对应或近似

| key | 中文 | 词典 id | 对应关系 |
|---|---|---|---|
| `modulargrid` | 模块网格 | `modular-grid` | **近似**（approx） |
| `contactsheet` | 接触印样 | `contact-sheet-layout` | **近似**（approx） |
| `tornedge` | 纸撕边 | `torn-paper-edge` | **近似**（approx） |

三项都归入 `approx`，弹窗里显示「关联技法：此效果借用词条的部分视觉原理，是参数化演示，不等同于原工艺或完整设计方法」。

理由：词典里这三条是**版式/材料层面**的方法论（模块占位规则、选片呈现、纸张撕裂工艺），本工具只能把它们压成单层的图像处理，不可能复现排版决策与真实纸张。诚实标近似，不冒充"词典对应"。

## 算法与参数说明

### modulargrid（cat: layout）

列×行切分画布，逐格从**同一图层画布**取景重绘，格间留间隔。`back='1'` 时先铺纸色。

参数（结构尺寸一律用**短边比例**，不是 px）：

| 参数 | 默认 | 说明 |
|---|---|---|
| `cols` / `rows` | 3 / 3 | 切分 |
| `gutter` | .022 | 间隔 = 短边×0.022 |
| `offset` | 0 | 奇偶行横向错位（按 gutter 的倍数） |
| `zoom` | 1 | 每格取景缩放 |
| `stroke` | .0025 | 描边宽 = 短边×0.0025 |
| `ink` / `paper` | | 描边色 / 纸色 |
| `back` | `1` 纸色 | 间隔填充 |

**默认 `back` 从透明改成纸色的理由**：透明时间隔露出的是下层原图，格线可见性完全取决于原图明暗——深色照片上等于没有网格。改成纸色后结构才立得住（见截图）。

### contactsheet（cat: layout）

整幅缩成 `cols×rows` 个小图并列，等比 letterbox 进每格，带帧号与可选圈选。`frame='seq'` 时逐格推进取景（从整幅到 `seq` 倍放大），模拟连拍序列。

参数：`cols`/`rows`、`gap`（短边比 .006）、`frame`(full/seq)、`seq`(终点缩放 2.2)、`num`(帧号开关)、`mark`(圈选第 N 帧)、`ink`/`paper`/`accent`。

纸底不透明——这是有意的：接触印样本身就是一张纸。

### tornedge（cat: mask）

`getImageData` 逐像素把边缘 alpha 置 0，露出下层；边界内侧 `fiber` 宽度内按 `t` 混入纤维色。

边界 = 4 个偏移函数：`hash` 驱动的 1D value noise（smoothstep 插值）× 4 个八度叠加（`rough` 控制衰减，`f*2.6` 递增），乘 `depth`（短边比）。

参数：`edges`(all/horiz/vert/top/bottom/left/right)、`depth`(.055)、`freq`(16/长边)、`rough`(.55)、`fiber`(.009)、`tint`(.8)、`seed`、`ink`(`#f0e9d8`)。

**两个必须记下的调参教训**：

1. **噪声均值 0 会让约一半位置不撕**。初版 `offset = (v/norm)*depth` 在 0 附近摆动，配 `max(0,·)` 后一半边界被压成 0，底部完全看不出撕边（首张截图 `rimCleared` 只有 6%）。改成 `((v/norm)*.5+.5)*depth` 全正区间后，四边稳定向内吃进，`rimCleared` 升到 **24.5%**。
2. **px 单位的"结构尺寸"在预览里会消失**。初版 `gutter=6px` / `depth=26px` 在 1496×2664 的图上只占 0.4%，预览缩到 539×960 后剩 2px，两张截图看着都像"没生效"。改成短边比例后，任何尺寸的源图表现一致，也不再需要 pxKeys 换算。

## UI 变化与默认值理由

- **没有任何新 UI 组件**。三个效果走既有注册路径：`Object.assign(EFFECTS,…)` + `Object.assign(THUMBS,…)`，印记栏、搜索、参数页签、多实例、词典弹窗全部自动生效。
- 三个 THUMBS 是新画的 52×38 SVG，走印记栏既有引用。
- 总数从 29 个 key 增加到 **32**（`Object.keys(EFFECTS).length === 32`，已断言）。
- 参数标签写明「（短边比）」，避免用户以为是 px。

## 实际测试命令

```powershell
cd `form-index-editorial-a4`
node --check effects-a4.js
node build.mjs
node check-a4.mjs
```

`check-a4.mjs` 自建 profile/downloads 于本分支目录内，**只开 headless Chrome**，不用用户浏览器数据。

## 结果与截图路径

`a4-test-results.json`：**18 项，0 失败**，控制台零错误，除 `fil``` 与一个 `blob:` 外无外部请求。

| 检查 | 结果 |
|---|---|
| 三个 key 注册 / 在 FX_ORDER / THUMBS 存在 / 词典 id 正确 | True ×3 各项 |
| `totalKeys` | 32 |
| 三效果 apply 后独立画布像素变化 | 全部 changed=True，非空像素 >1000 |
| 参数响应（`cols`/`mark`/`depth` 各改一项） | 全部指纹变化 |
| `modulargrid` 间隔透明比例（4×4, gutter .1, back=0） | 0.445 |
| `tornedge` 边缘清除比例（四边, depth .15） | 0.245 |
| `contactsheet` 纸底不透明比例 | 0.000 |
| 三次 `FI.add` 真实 UI 启用 + 图层状态 | 均 layers=1 且 key 正确 |
| 同效果两实例参数隔离 | depths `[0.055, 0.2]` |

**测试设计上的红线遵守**：三个效果都吃源图内容，所以独立画布**先画了已知渐变+红块再 apply**。空画布跑 `apply` 会让坏效果看起来也"有输出"——这正是指引 §7 点名的"底图会骗过你"。

截图（同一输入 `ComfyUI_07167_.png`，每张都是单层、默认参数）：

- ``a4-modular-grid.png``
- ``a4-contact-sheet.png``
- ``a4-torn-edge.png``

三张均已**人工查看**：模块网格九宫格与纸色间隔清楚；接触印样 12 格 + 帧号成立；纸撕边左右上下都有不规则纤维边。

## 未测 / 已知问题

**未测**：

1. **原图尺寸导出回归**（本批只验预览路径与独立画布；导出机制沿用 A2 结论）。✓ 新效果的参数都是短边比例，理论上不参与 pxKeys 换算，但未实测导出图。
2. `contactsheet` 的 `seq`（逐格推进）与 `mark`（圈选）**未截图核对视觉**，只验了参数指纹变化。
3. `modulargrid` 的 `offset`（奇偶行错位）只验参数响应，**未做视觉核对**。
4. 小图（如 800×1200）与超宽图（21:9）下的默认观感——比例参数应自适应，但没实拍。
5. 三个新效果**与其他效果叠加**（双层、混合模式、向下蒙版）未测。
6. 全部 32 个效果的回归未重跑（沿用 A2 的 29 项结论 + 本批新增 3 项）。
7. 移动端、大量图层、跨浏览器 —— 仍未覆盖（与 A2/A3 一致）。

**已知问题**：

1. `modulargrid` 的 `offset` 只按"奇偶行"错位，没有真正的跨模块合并（span）。词典说的是"按模块或模块组合占位"，本实现只做到"单模块占位"。
2. `contactsheet` 的圈选是**椭圆近似**，不是手绘笔触；`mark` 超过 `cols×rows` 时静默不画。
3. `tornedge` 的纤维是**颜色渐变 + 噪声边界**，不是真实纤维几何；放大到 1:1 看会偏"软"，缺少纸张毛边的细小分叉。
4. 三个效果都是"重绘型"，每次参数变动都会重跑一遍全层；大图上连续拖滑块可能掉帧（未量）。

## 修改前备份路径

- **前版源码**：``form-index-editorial``（A3 目录，完整保留，未改动）
- **前版交付**：``form-index-editorial.html``（4836.7 KB，SHA256 `8E3BA67340D04316E08A16FD008410D0EBDD5CF1409849CB522B56BCDCA963DD`，已核对未变）
- **前版快照**：``editorial-a3.html``
- **本版快照**：``editorial-a4.html``

## 生成文件路径及 SHA256

两份交付副本**逐字节相同**：

```
`index.html`
`form-index-editorial-a4.html`
size   : 5220 KB (5345307 bytes)
sha256 : 9CFA86B1FBF13BD28F470BA9A3F471A79F1E4B57813A99BC5D94FB857FC5CCCA
```

`build.mjs` 输出：`{"terms":28,"pictures":24,"bytes":5345307}` —— 28 条词典关联（原 25 + 新 3），24 张内嵌本地作品图。

## 下一批建议（不自动扩张范围）

1. **先补 A3/A4 列出的未验证控制项**（指引 §7 优先建议），特别是原图尺寸导出回归——三个新效果都改了"尺寸语义"，导出没验是个真缺口。
2. 再按每批 2–3 个继续，已核对存在且未用的候选词条：
   - `sequential-panels` 连续分格（叙事结构，和 contactsheet 互补）
   - `rules-as-structure` 线条作为结构（**词典有真实作品参考 3 条**，可嵌本地图）
   - `modular-editorial-grid` 模块化编辑网格（与 modulargrid 同族，注意别做成重复功能）
3. `contactsheet` 的圈选可以升级成手绘笔触（多段弧 + 抖动），这条属于"改得更好"而非"加新效果"。

## 执行说明（诚实记录）

- 本批由**主会话直接执行**，未派子代理。理由：三个效果的实现与调参需要连续看图判断，拆给子代理会多轮返工；而自动检查脚本本身也是我写的，派出去只是搬一遍结果。
- 前一轮（A2/A3）的教训已记：子代理在 `post-art` 写权限受限时无法自行落文件，只能返回代码由主会话跑。
- 首轮 `check-a4.mjs` 报 `multiInstance.isolation` 失败，原因是**测试写法错**：`FI.add(k)` 是 `fxSelect`（选中或创建），不是新增实例，多实例要走 `FI.inc(k)`。定位后改测试，产品逻辑未动。这条要记住，别再误判成产品 BUG。
