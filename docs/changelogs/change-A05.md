# change-A5 · 八个效果（ASCII / 脊线 / 压凸 / 局部保色 / 柱镜 / 平涂 / 虹彩 / 木版）

```
版本/日期/执行模型：A5 / 2026-11-09 / 主会话执行（未派子代理）
```

## 本批需求与范围

用户原话：「尽量一轮多做些吧，遇到问题或者有疑问可以来问我，我先不验收测试了」。

据此把每批 2–3 个的上限放宽到 **8 个**，仍遵守"不重写架构、不加依赖、不联网、不动 A3"，并在 a4 分支上继续迭代（A4 交付入口保留）。

- **工作目录**：`branches\form-index-editorial-a4`（目录名是 A4 建分支时的名字，当前构建版本是 **A5**，别被目录名误导）
- **本批新交付**：`tools\form-index-editorial-a5.html`（A4 的 `-a4.html` 原样保留）
- key 总数 32 → **40**

## 改动文件（绝对路径）

新增：

- `…\branches\form-index-editorial-a4\effects-a5.js`（17.4 KB，8 个效果 + 8 个 THUMBS）
- `…\branches\form-index-editorial-a4\check-a5.mjs`（7.6 KB）
- `…\branches\form-index-editorial-a4\a5-test-results.json`
- `…\branches\form-index-editorial-a4\a5-<key>.png` × 8
- `…\branches\form-index-editorial-a4\change-A5.md`（本文件）

修改：

- `…\branches\form-index-editorial-a4\build.mjs` —— `map` +8、`approx` +8、注入列表 +`effects-a5.js`、版本字样 A5、输出改指 `-a5.html`

## 新增效果 key / 词典id / 对应或近似

全部标 **近似**（approx）。八个都借词典条目的部分原理，不是复现工艺。

| key | 中文 | 词典 id | 所属词典类 | cat |
|---|---|---|---|---|
| `asciiart` | ASCII 字符画 | `ascii-product-double` | 图像处理 | digit |
| `ridgeline` | 数据脊线 | `ridgeline-data-image` | 图像处理 | digit |
| `emboss` | 压凸浮雕 | `embossing` | 色彩印刷 | print |
| `selectivecolor` | 局部保色 | `portrait-chromatic-interior` | 图像处理 | color |
| `lenticular` | 柱镜光栅 | `lenticular-printing` | 色彩印刷 | print |
| `posterize` | 平涂色阶 | `flat-color-photo` | 色彩印刷 | color |
| `iridescence` | 虹彩反射 | `specular-iridescence` | 色彩印刷 | color |
| `woodcut` | 木版轮廓 | `woodcut-keyline` | 图像处理 | print |

新分类分布：digit 2 / print 3 / color 3。

## 算法与参数说明

**所有尺寸参数都是短边比例**（延续 A4 的教训，不写 `u:' px'`）。所有效果确定性（无 `Math.random`，层缓存依赖这点，已断言）。

| key | 算法 | 关键参数 |
|---|---|---|
| `asciiart` | 按格取平均明度 → 映射到字符集索引 → 逐格 `fillText` | `cols`(64) / `aspect`(字符宽高比 .55) / `scale` / `chars`(文本) / `back` |
| `ridgeline` | 每层取一条横向扫描线 → 明度当高度 → 折线填充成山体 | `layers`(4) / `samples`(220) / `smooth`(3) / `amp`(.15) / `stack` / `inkA`/`inkB`/`line` |
| `emboss` | 沿方向取前后两点亮度差分，加中灰基线 | `angle`(135) / `radius` / `depth`(1.4) / `mid`(128) / `keep` |
| `selectivecolor` | 按饱和度/亮度/中心距离算保留权重，其余去色或单色调 | `mode` / `thr`(.28) / `soft` / `cx`/`cy`/`radius` / `mono` / `tintc` |
| `lenticular` | 细条奇偶各取 ±shift 偏移的像素 | `stripe`(.004) / `shift`(.012) / `axis` |
| `posterize` | 色块均值（可选）→ 色阶量化 → 饱和度 | `steps`(5) / `block`(.012) / `sat` |
| `iridescence` | 色相沿明度/位置/径向扫过，HSV→RGB 后**乘法**混合 | `mode` / `hue0`(190) / `spread`(1.4) / `sat` / `val` / `mix`(.55) |
| `woodcut` | 先量化明度 → Sobel 梯度超阈值处压墨线 → 其余色阶量化 | `levels`(4) / `line`(.16) / `sat` / `ink` |

**两个重绘型效果（`asciiart` / `ridgeline`）** 都先 `a5snap()` 把层画布快照成 ImageData，再 `clearRect` 重绘，并且强制 `setTransform(1,0,0,1,0,0)`——避免继承任何残留变换。

## 调参过程（这是本批的实质内容）

按"出图看效果"迭代，不是一次写对：

1. **`ridgeline` 第一版是尖刺带**。`samples=90` 在 1496px 宽上每点 16px，人物头发的亮度是高频噪声，出来一片锯齿。
   → 采样提到 **220**，`amp` 从 .22 降到 **.15**，仍不够。
   → 再加 `smooth` 参数（0–10 次 [1,2,1]/4 滑动平均，默认 3），脊线才圆润。
   **结论：人物图不适合山脊形，风景/建筑图才好看——这是输入依赖，不是缺陷。**
2. **`asciiart` 一次成型**，无需调参。字符密度直接替代影调，人物轮廓清晰。
3. **`woodcut` 一次成型**，量化 + Sobel 墨线，木版质感最像。
4. **`selectivecolor` 一次成型**，饱和度模式在人物图上自动只留彩色头发。
5. `posterize` / `lenticular` / `iridescence` / `emboss` 首版即可用。

## UI 变化与默认值理由

- **零新 UI 组件**。八个效果全走既有注册路径，印记栏 / 搜索 / 参数页签 / 多实例 / 词典弹窗自动生效。
- 8 个新 THUMBS（52×38 SVG），印记栏自动引用。
- `totalKeys` 断言 **40**。

## 实际测试命令

```powershell
cd `form-index-editorial-a4`
node --check effects-a5.js
node build.mjs
node check-a5.mjs
```

## 结果与截图路径

`a5-test-results.json`：**34 项，0 失败**，控制台零错误，除 `fil``` 与 `blob:` 外零外部请求。

| 检查组 | 结果 |
|---|---|
| 8 个 key 注册 / FX_ORDER / THUMBS / 词典 id | 全 True |
| `totalKeys` | **40** |
| 8 个 apply 独立画布像素变化 | 全 changed，非空 > 500 |
| 8 个参数响应 | 指纹全部变化 |
| `asciiart` 透明底 / 纸底 | alphaZero **> 0.1** / **= 0** |
| `ridgeline` 透明底 | alphaZero > 0.05 |
| **确定性**（同参两次跑，像素比对） | 完全一致 |
| 8 个真实 UI 启用 | 均 layers=1 且 key 正确 |
| 多实例参数隔离 | steps `[5, 3]` 独立 |

截图（同输入 `ComfyUI_07167_.png`，单层默认参数，**全部人工查看**）：

```
`a5-asciiart.png`
`a5-ridgeline.png`
`a5-emboss.png`
`a5-selectivecolor.png`
`a5-lenticular.png`
`a5-posterize.png`
`a5-iridescence.png`
`a5-woodcut.png`
```

## 未测 / 已知问题

1. **原图尺寸导出回归仍未跑**（A4 就欠着，A5 又加了 8 个）。`asciiart` / `ridgeline` 是重绘型，导出分辨率下字符密度和层数是否仍成立，**必须实测**。
2. `asciiart` 的 `chars` 是文本框，用户改成中文/全角字符时字符宽度会溢出格子（等宽假设失效）。
3. `ridgeline` 在人物图上像分层带，只有风景/建筑图才好看；`smooth` 过大（>7）会把脊线压平。
4. `emboss` 的 `keep` 参数只在 0 附近测过，中间值观感未看。
5. `selectivecolor` 的 `mono`（单色调）非零时的配色未截图核对。
6. `lenticular` 只用竖条（`axis='v'`）看过，横条未看。
7. 八个新效果与其他效果叠加（双层、混合模式、向下蒙版）全部未测。
8. 40 个效果的列表滚动与搜索性能未量。
9. 移动端、大量图层、跨浏览器仍未覆盖。

**已知妥协**：

- `woodcut` 的墨线是**明度梯度阈值**，不是真正的等值线描摹，细密纹理处会糊成一片。
- `posterize` 的色块均值是**方形网格**，不做边缘感知，色块交界会有阶梯。
- `iridescence` 用乘法混合，暗部几乎不上色（这是刻意的，保住明暗结构）。

## 修改前备份路径

- 前版源码/交付：`branches\form-index-editorial-a4`（A4 状态）+ `tools\form-index-editorial-a4.html`（`9CFA86B1…FC5CCCA`，已核对未变）
- A3 保持更早状态：`tools\form-index-editorial.html`（`8E3BA673…A963DD`）
- 快照：`_backup\editorial-a4.html`、`_backup\editorial-a5.html`

## 生成文件路径及 SHA256

两份副本逐字节相同：

```
`index.html`
`form-index-editorial-a5.html`
size   : 6879.9 KB (7045025 bytes)
sha256 : F5F6A83D1A419343F158AA9725263C4599E5B5284154C2164571C51F45B1BA00
```

`build.mjs` 输出：`{"terms":36,"pictures":30,"bytes":7045025}` —— 36 条词典关联，30 张内嵌本地作品图。

## 下一批建议（不自动扩张范围）

1. **补导出回归**（两次都欠着，优先级最高）。
2. 候选词条（已核对存在、未使用、算法边界清楚）：
   - `comic-dot` 漫画网点（Ben-Day 彩点，与现有 halftone 区别在彩点套印）
   - `press-photomontage` 报刊摄影蒙太奇
   - `hybrid-pixel-collage` 像素与实拍混合拼贴
   - `geometric-figure-assembly` 几何部件组像
   - `vibrating-colors` 邻接振动色
   - `prussian-blue-limited-palette` 蓝色限量
3. **不要**再做 `torn-paper-joins`（与 A4 的 `tornedge` 重复）、`xerox-threshold-texture`（与 `photocopy` 重复）、`layered-halftone-moire`（与 `moire` 重复）。

## 执行说明

- 主会话直接执行。八个效果一次写完、分三轮调参（脊线采样→平滑→定稿），其余五个首版即可用。
- 没有派子代理：调参需要连续看图判断，拆出去只会多轮返工。
- 本批没有出现 A4 那种"测试写法错被误判成产品 BUG"的情况；`FI.add` / `FI.inc` 的语义已在 A4 记过，本批直接用对了。
