# A31 · AI 后处理配方

为生图会话提供离线配方接口和本地命令行。catalog 查询 186 个效果，describe 查看参数，render 应用 JSON 并导出 PNG。使用同一个工作台渲染器。预览可以限制长边，交付默认使用文档原尺寸。[配方接入说明](`form-index-recipes-a31.md`)

浏览器接口 FI.automation 可一次应用多层并撤销，可查询结果图层和源素材，也可输出 PNG Blob。重复效果独立创建并按配方顺序叠放。配方字段预检失败时保留当前文档。页面中的配方应用沿用可编辑图层，人工界面继续使用原来的布局和绘制流程。

## 验收

node build.mjs 构建，node check-a16.mjs a31 通过 71/71 项。覆盖 A30 的实际拖动和局部蒙版回归、全目录、批量应用与撤销、预设覆盖、原尺寸 PNG 像素一致性。独立命令还分别写出 539×960 预览及 1496×2664 原尺寸 PNG。[测试记录](`a31-test-results.json`) · [示例预览](`a31-agent-preview.png`)

发布 SHA256 为 BC3049600DDB8B2641AD9EE907A6C2D1B480631C21E59778CFB246B90109EB76。[A31 离线入口](`form-index-editorial-a31.html`) · [A30 回退版](`form-index-editorial-a30.html`) · [改动前源码快照](`before-A31`)
