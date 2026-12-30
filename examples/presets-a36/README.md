# A36 精选纯 JSON 配方示例库（Presets Bundle）

本目录收录 **11 套**纯 JSON 可复跑配方（零大图、零私有字体、零本机绝对路径），可直接配合 `cli/form-index-render-a36.mjs` 驱动任意本地原图出图：

```bash
node cli/form-index-render-a36.mjs render ./your-image.jpg ./examples/presets-a36/01_sandwich-cathedral.recipe.json ./out/preview.png --max-edge 960
```

## 风格索引

| 文件 | 图层数 | 风格说明 |
| --- | --- | --- |
| `01_sandwich-cathedral.recipe.json` | 43 | 三明治穿插教堂档案风（巨字穿背 + 双重投影 + 末级封膜） |
| `02_obsidian-prism-monograph.recipe.json` | 29 | 黑曜石棱镜画册专著风（高反差棱镜折射 + 档案排印） |
| `03_velvet-editorial-folio.recipe.json` | 28 | 丝绒画册折页编辑风（柔和留白 + 精细竖排） |
| `04_risograph-vinyl-sleeve.recipe.json` | 46 | 孔版印刷黑胶封套风（专色叠印 + 错版半调网点） |
| `05_nocturne-elevation.recipe.json` | 21 | 夜曲立面建筑风（冷调夜景 + 线稿标尺） |
| `06_cyber-specimen-hud.recipe.json` | 15 | 赛博标本 HUD 风（几何切片 + 坐标信息栏） |
| `07_cinder-port-elevation.recipe.json` | 21 | 烬港立面工业风（低饱和金属 + 档案票签） |
| `01_pocket-watch-locket.recipe.json` | 17 | 怀表挂坠内嵌风（圆形蒙版 + 凹槽实影） |
| `02_botanical-art-postcard.recipe.json` | 41 | 植物艺术明信片风（齿孔邮票 + 波浪消印） |
| `03_arknights-elite2-showcase.recipe.json` | 18 | 角色精英展示 KV 风（动态斜切 + 纯平面造字） |
| `04_polaroid-film-scrapbook.recipe.json` | 33 | 拍立得胶片手账风（旋转拍立得 + 胶带拼贴） |

> 如需加载自定义商用字体，在命令后追加 `--font ./path/to/font.ttf` 即可，无须改动配方。
