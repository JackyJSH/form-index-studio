# change-A6 · 导出回归补测 + 八个效果（漫画网点 / 蒙太奇 / 像素拼贴 / 振动色 / 蓝色限量 / 霓虹 / 重复变色 / 正交分割）

```
版本/日期/执行模型：A6 / 2026-11-09 / 主会话执行（未派子代理）
```

## 本批需求与范围

用户原话：「有一些效果可能需要引入模型或者素材图完成，那部分就先跳过，目前先在 html 能完成的范围内继续即可」。

→ 只做纯 Canvas2D、不依赖模型与外部素材的效果。**另外主动先补了连续两批欠着的导出回归**，因为它不需要素材也不需要用户参与，且是最大的一块风险敞口。

- 工作目录：`branches\form-index-editorial-a4`（目录名是历史，当前构建版本 A6）
- 新交付：`tools\form-index-editorial-a6.html`；A5 / A4 / A3 三个入口全部保留
- key 总数 40 → **48**

## 第一部分：导出回归（补 A4、A5 的欠账）

新增 `check-export.mjs`。真 CDP 下载链路：`Browser.setDownloadBehavior` + `Runtime.evaluate({userGesture:true})`，Windows 原生下载路径。

| 检查 | 结果 |
|---|---|
| 源图尺寸 | 1496×2664 |
| `asciiart` 导出 | 1496×2664，8.07 MB |
| `ridgeline` 导出 | 1496×2664，4.28 MB |
| `woodcut` 导出 | 1496×2664，4.86 MB |
| 导出后预览恢复 | `PREVIEW_LONG` 回到 960 ✓ |
| `ascii` 导出图像素 | 暗像素 **56.15%**、颜色数 664100（不是空场） |

**结论：导出路径本身是好的，短边比例参数在导出分辨率下也成立。**

### 测试本身踩的两个坑（下次别重踩）

1. **`a.download` 文件名固定 → 三次导出互相覆盖**。第一轮三个效果读到的字节数完全相同（8463898），因为读的都是最后一个文件。→ 每次导出前清空下载目录。
2. **清空时把留档的 `keep-*.png` 也删了，且 `files.sort().pop()` 永远选中 `keep-woodcut`**。→ 清空要跳过 `keep-` 前缀，选文件也要过滤 `keep-`。

这两个都不是产品问题，是测试写法问题——和 A4 那次 `FI.add` 误判同源：**先怀疑测试，再怀疑产品**。

## 第二部分：八个新效果

全部纯 canvas，全部标 **近似**（approx）。

| key | 中文 | 词典 id | cat | 一次成型？ |
|---|---|---|---|---|
| `comicdot` | 漫画网点 | `comic-dot` | print | ✓ 视觉最强 |
| `photomontage` | 报刊蒙太奇 | `press-photomontage` | print | ✗ 参数语义写反 |
| `pixelcollage` | 像素混合拼贴 | `hybrid-pixel-collage` | digit | ✓ |
| `vibrating` | 邻接振动色 | `vibrating-colors` | color | ✓ |
| `prussian` | 蓝色限量 | `prussian-blue-limited-palette` | color | ✓ |
| `glow` | 霓虹辉光 | `digital-2814-night-city` | color | ✗ 改了三轮 |
| `serial` | 重复变色 | `serial-color-portraits` | color | ✓ |
| `orthogonal` | 正交分割 | `orthogonal-division` | layout | ✓ |

### 算法要点

| key | 算法 |
|---|---|
| `comicdot` | 三块色版各自以 `angle + v*sep` 旋转加网，点径 = `maxR * (1-channel/255)^gamma` |
| `photomontage` | 网格分块，每块按 seed 决定位移/反相/去色，`mix` 与原图插值 |
| `pixelcollage` | 逐块求均值，按 `mode`（对角/亮部/暗部/随机）决定哪块被像素化 |
| `vibrating` | 每通道按 `levels` 量化 + 提饱和 + 按明度推开，压到少档后交界会跳动 |
| `prussian` | 明度分段映射到深蓝/中蓝/暖白三色 |
| `glow` | 高光提取 → 幂曲线收束 → `lighter` 叠模糊层；暗部乘 `dark` |
| `serial` | 整幅分成 cols×rows 份，逐份做色相旋转（`a6rotate` 用亮度保持型矩阵） |
| `orthogonal` | 网格分块，奇偶块交替色相偏移 + 边界压墨线 |

### 调参实录

1. **`photomontage` 参数语义写反**。标签是「反相块占比」，代码却是 `hash(n) > p.invert` → 实际处理 65% 的块，可 UI 上写着 35%。用户调滑块会得到相反的结果。改成 `<` 后语义对齐。
2. **`glow` 改了三轮**：
   - 第一版整幅变粉。原因：阈值 .55 太低 + 模糊半径 `.02×短边=30px` 太大 + 辉光层用**恒定纯色**（`tint[c]` 而非 `tint[c]*t`）。
   - 第二版：阈值 .72、半径 .008、辉光层按 `t` 缩放。仍偏粉——因为高光衰减是**线性**的，亮度 0.85 的地方已经染到 46%。
   - 第三版：加 `curve` 参数（默认 3），`t = ((l-thr)/(1-thr))^curve`，发光才真正压回最亮的高光。

**通用教训：凡是"阈值 + 渐变"的遮罩，线性衰减在中间调会漏一大片。要么抬阈值，要么上幂曲线，通常两个都要。**

## UI 变化与默认值理由

- **零新 UI 组件**，八个效果走既有注册路径。
- 8 个新 THUMBS。
- `totalKeys` 断言 **48**。
- `photomontage` 的 `chaos` 默认 .35 → .45（位移才看得出来）。

## 实际测试命令

```powershell
cd `form-index-editorial-a4`
node --check effects-a6.js
node build.mjs
node check-a6.mjs
node check-export.mjs
```

## 结果与截图路径

`a6-test-results.json`：**33 项，0 失败**，控制台零错误，除 `fil``` 与 `blob:` 外零外部请求。

| 检查组 | 结果 |
|---|---|
| 8 个 key 注册 / FX_ORDER / THUMBS / 词典 id | 全 True |
| `totalKeys` | **48** |
| 8 个 apply 独立画布像素变化 | 全 changed，非空 > 500 |
| 8 个参数响应 | 指纹全部变化 |
| `prussian` / `serial` / `comicdot` 不透明性 | alphaZero **= 0**（铺满，无意外空洞） |
| `photomontage` 确定性 | 同 seed 两次跑像素一致 |
| 8 个真实 UI 启用 | 均 layers=1 且 key 正确 |

截图（单层默认参数，全部人工查看）：`a6-comicdot.png` / `a6-photomontage.png` / `a6-pixelcollage.png` / `a6-vibrating.png` / `a6-prussian.png` / `a6-glow.png` / `a6-serial.png` / `a6-orthogonal.png`

## 未测 / 已知问题

1. `serial` 在导出分辨率下是 O(格数 × 全图像素)，**未测耗时**（预览 3×3 可接受，8×8 在 4MP 上可能几秒）。
2. `comicdot` 的网点在导出分辨率下点距按比例放大，**点形是否还锐利未看 1:1**。
3. `pixelcollage` 的 `mode='noise'` 未截图核对。
4. `vibrating` 的 `lift` 参数在高值区可能把暗部推出范围。
5. `orthogonal` 的 `line` 与图层框缩放同时使用时的观感未看。
6. 效果叠加（双层、混合模式、向下蒙版）仍未测——**这是目前最大的未覆盖面**。
7. 48 个效果的列表滚动与搜索性能未量。
8. 移动端、大量图层、跨浏览器仍未覆盖。
9. `glow` 在深色夜景图上才是主场，人物图只能看个大概。

## 修改前备份路径

- 前版：`_backup\editorial-a5.html` + `tools\form-index-editorial-a5.html`（`F5F6A83D…F45B1BA00`）
- 更早：`_backup\editorial-a4.html` / `editorial-a3.html`，以及 A3 目录本身
- 本版快照：`_backup\editorial-a6.html`

## 生成文件路径及 SHA256

```
`index.html`
`form-index-editorial-a6.html`
size   : 8727.3 KB (8936755 bytes)
sha256 : 6559106AB64AB4DE414BD30318155E13DCC7474B3C4D6899D7DA0EE436C5121F
```

`build.mjs` 输出：`{"terms":44,"pictures":37,"bytes":8936755}` —— 44 条词典关联，37 张内嵌本地作品图。

## 下一批建议（不自动扩张范围）

1. **效果叠加回归**（双层 / 混合模式 / 向下蒙版）—— 48 个效果从来没有两个同时开过，这是最大盲区。
2. `serial` 的导出耗时实测。
3. 继续加效果时的候选（已核对存在、未用、纯 canvas 可做）：
   - `geometric-cultural-portrait` 几何化文化肖像
   - `black-white-silhouette` 黑白剪影（注意与 `silhouette` 区分）
   - `aqua-gel-highlight` 凝胶高光
   - `bokashi-gradation` 拭染渐层
   - `die-cutting` 模切镂空
4. **明确跳过**（需要模型或外部素材）：`historic-image-modern-code`、`soft-image-hard-type`、`headline-inside-photograph`、`calendar-advertising-tableau`、各类 `digital-*` 场景合成。

## 执行说明

- 主会话直接执行。
- 本批两次"疑似 BUG"最终都定位在**测试写法**（导出文件覆盖、`keep-` 干扰选文件），产品本身没问题。这条经验已单独记过：先怀疑测试。
