---
name: floorplan-studio
description: 驱动「全屋平面图工坊 / Floorplan Studio」的设计玩法——把一张户型图/图纸变成可编辑方案（离线自动识图 / 描框 spec → 户型 → 自动布置），以及方案体检（重叠、挡门、挡窗、越界、通道）、一键修复、9 套风格整套换、按房间自动布置、三套差异化方案（收纳/动线/采光）、机位写实效果图提示词，产出可直接导入编辑器的方案 JSON。当用户给了一张户型图、提到户型识图/描图/图纸转方案/图片工作台、户型体检、装修方案自查、一键布置、换风格、出三套方案、出效果图/写实图提示词，或提到装修设计玩法时使用。
---

# Floorplan Studio 设计玩法

把装修方案当成数据来玩：**给一张户型图 → 自动识图 / 描框 spec → 户型 → 自动布置 → 可编辑 2D/3D 方案**；已有方案则走 体检 → 修复 / 换风格 / 自动布置 → 导出 JSON → 导入编辑器。
规则只存在三处纯函数（`play.mjs` 玩法、`photo-plan.mjs` 图片户型几何、`photo-vision.mjs` 离线自动识图），编辑器、服务端 `/api/play`、本 Skill 的 CLI 共用，不会出现「面板说没问题、Agent 说有问题」。

## 何时用

- 用户给了一张户型图 / PDF 截图 / 手绘草图，想变成可编辑方案 → **`from-spec`**（见下）
- 用户说「图片工作台不会用 / 太抽象」→ 引导他走三步向导或直接点「⚡ 一键看成品」，不必手写 spec
- 用户问「这个方案有没有问题 / 帮我检查一下摆放」→ `inspect`
- 用户说「修一下 / 把挡门的挪开」→ `fix`
- 用户说「换成奶油风 / 换个风格看看」→ `style`
- 用户说「一键布置 / 从空房间开始摆家具」→ `auto`
- 用户说「先出几版看看 / 三套方案 / 收纳多一点还是动线宽一点」→ **`schemes`**
- 用户要「写实效果图 / 把 3D 截图变成照片」→ **`prompt`**（配 3D 定格截图一起交给生图模型）

## 前置

- Node.js 20+，仓库根目录可执行；CLI 零依赖、不需要安装 npm 包、不需要启动服务。
- CLI 路径：`<仓库根>/skills/floorplan-studio/scripts/play.mjs`
- 户型来源：内置 `three-bedroom`，或 `apps/studio/data/plans/*.json`，或 `--plan-file`。

## 命令

在仓库根目录执行（`ROOT` 是仓库绝对路径）：

```bash
S="skills/floorplan-studio/scripts/play.mjs"

node "$S" styles                                             # 列出 9 套风格 id
node "$S" from-spec --spec photo-spec.json --style cream --out bundle.json --out-plan plan.json
node "$S" inspect --plan three-bedroom                        # 体检默认方案（不传 --state 时用默认布置）
node "$S" inspect --state plan.json --json                    # 体检已有方案，纯 JSON 输出给程序解析
node "$S" fix --state plan.json --out fixed.json              # 一键修复并写出新方案
node "$S" style --id cream --state plan.json --out cream.json # 整套换风格（只改颜色与地面，不动位置）
node "$S" auto --plan three-bedroom --style nordic --out auto.json
node "$S" report --state plan.json --out report.json          # 一次拿到体检 + 风格 + 挑战

# 三套差异方案：A 隐形收纳 / B 动线通透 / C 采光生活感
node "$S" schemes --style nordic                              # 三套并排看取舍
node "$S" schemes --style nordic --pick B --out schemeB.json  # 客户拍板后写成可导入快照

# 机位 → 写实效果图提示词（配合 3D 定格截图一起交给生图模型）
node "$S" prompt --shot "客厅横幅" --room living \
  --eye "10010,10260" --look "6600,7600" --mood dusk --hour 17 > prompt.md

# 方案清单 / 报价（给客户的一页纸：面积 · 地面 · 家具 · 造价）
node "$S" schedule --state plan.json                          # Markdown，直接贴微信
node "$S" schedule --state plan.json --format csv --out 报价.csv

# 分享卡数据（评分 · 面积 · 造价 · 风格 · 房间表；网页端同一份会画成竖版 PNG）
node "$S" share --state plan.json                             # Markdown 文案
node "$S" share --state plan.json --format json --author "某某工作室"

# 一键生成写实效果图（需服务端已配置生图密钥；CLI 不直连上游）
node "$S" image --url http://127.0.0.1:3000 \
  --prompt prompt.md --out render.png                         # 提示词可以是文件
```

### 一键生图需要服务端配好密钥

`image` 走服务端代理，**密钥只在服务端**，CLI 本地直连反而会把密钥带出进程。

| 场景 | 怎么配 |
| --- | --- |
| 线上部署 | 在平台环境变量里加 `FLOORPLAN_IMAGE_API_KEY`（可选 `FLOORPLAN_IMAGE_PROVIDER` / `_BASE_URL` / `_MODEL`） |
| 本机开发 | `npm run start:local` —— 会读 `~/.zshenv` 里的 `MINIMAX_API_KEY`，只在那一个进程里生效 |

没配时 CLI 会直接告诉你缺哪个变量，不会白等一次请求。查当前状态：

```bash
curl -s http://127.0.0.1:3000/api/image/status   # {configured, provider, model, local, hint}
```

可选参数：

| 参数 | 作用 |
| --- | --- |
| `--spec <path>` | 图片户型描述 JSON，`from-spec` 专用（格式见「图片户型工作流」） |
| `--plan <id>` | 户型 id，默认取 `--state` 里的 `planId`，否则 `three-bedroom` |
| `--plan-file <path>` | 直接读一份户型 JSON（支持 `ROOMS[].rect` 或 `poly`） |
| `--state <path>` | 方案快照 JSON（编辑器「更多 → 导出方案 JSON」的文件） |
| `--style <id>` / `--id <id>` | 风格 id，见 `styles` |
| `--out <path>` | 把结果写到文件；`from-spec` 写的是**方案包 bundle**，可直接导入编辑器 |
| `--out-plan <path>` | `from-spec` 额外写出户型定义 JSON（供 `--plan-file` / `data/plans/*.json` 用） |
| `--pick <A\|B\|C>` | `schemes` 时只把选中那套写进 `--out`（可直接导入编辑器） |
| `--format <md\|csv>` | `schedule` 的输出格式，默认 `md`；此时 `--out` 写的是**文本**不是 JSON |
| `--format <md\|json>` | `share` 的输出格式，默认 `md`（`--out` 写文本）；`json` 给结构化卡片数据 |
| `--lang <zh\|en>` | `share` 的文案语言，默认 `zh` |
| `--author <name>` | `share` 的署名，显示在卡片页脚 |
| `--eye "x,y"` / `--look "x,y"` | `prompt` 的眼睛位置与注视点，户型 mm 坐标（浏览器里由机位给出） |
| `--room <id>` / `--shot <name>` | `prompt` 的机位所属房间与机位名 |
| `--fov <deg>` / `--mood <id>` / `--hour <n>` | `prompt` 的视场角（默认 72）、光线档位（dawn/noon/dusk/night）、时刻 |
| `--prompt <text\|file>` | `image` 的提示词（文本或文件路径）；文件内容整体作为提示词 |
| `--reference <dataURL>` | `image` 的参考图（3D 定格底图）。给了就是图生图，构图能对齐原图 |
| `--ratio <X:Y>` / `--n <count>` | `image` 的画幅比例（默认 2:1）与出图张数（默认 1） |
| `--json` | 只输出 JSON，不打印人类可读摘要（给 Agent / 管道用） |
| `--url <base>` | 走服务端 `POST /api/play`（默认直接 import 本地纯函数，无需启动服务） |

服务已启动时也可以完全用 HTTP：

```bash
curl -s http://127.0.0.1:3000/api/play/styles
curl -s -X POST http://127.0.0.1:3000/api/play \
  -H 'content-type: application/json' \
  -d '{"action":"inspect","state":{...},"planId":"three-bedroom"}'
```

`action` 可选：`inspect` / `style` / `auto` / `fix` / `report` / `from-spec` / `schemes` / `shot-prompt`。
`from-spec` 不需要已注册的 `planId`，入参是 `{action:'from-spec', spec, styleId?}`，
返回 `{plan, summary, state, report, bundle}`。
`schemes` 返回 `{schemes:[{id,name,tagline,brief,metrics,state}]}`；
`shot-prompt` 需要显式 `pose:{eye:[x,y],look:[x,y],eyeH?,fovH?,aspect?}`
（机位选择依赖 3D 相机的净空判定，服务端不复制那套启发式），返回 `{prompt}`。
另有视觉模型通道 `GET /api/vision/status` / `POST /api/vision`（本机有 MiniMax 凭据时自动启用，线上无凭据自动关闭），见「浏览器工作台」。

## 图片户型工作流（给张图就出方案）

浏览器工作台已内置**离线自动识图**（`photo-vision.mjs`：灰度 → 多档 Otsu 阈值自适应择优 → 长直墙线 → 边覆盖率推断房间，支持门洞桥接、按 IoU 去重重叠框），
传图即得到可编辑房间框，不需要先懂 `mm/px` 或手动描框，也不需要联网或 API key。
本 CLI 的 `from-spec` 仍接收 spec：Agent 可用自己的多模态能力读图，或让用户在浏览器工作台里核对后导出
（工作台第 ② 步的房间框就是 spec，导出方案包里的 `__plan` 字段也是）。
规则层只把「量到的尺寸」变成精确几何——识别误差不会被悄悄带进模型。

### 1. 产出 spec

可以从浏览器工作台自动识别结果导出，也可以自己从图片里量出参考线段的像素长度与真实长度，
算出 `mmPerPx`；再按图片像素坐标框出每个房间：

```json
{
  "id": "photo-sunlight-2b",
  "name": "阳光两居",
  "subtitle": "由户型图生成",
  "unit": "px",
  "mmPerPx": 20,
  "rooms": [
    { "id": "living", "name": "客厅", "rect": [100, 80, 400, 300], "mat": "wood" },
    { "id": "bed1",   "name": "主卧", "rect": [400, 80, 680, 300], "mat": "wood" },
    { "id": "kit",    "name": "厨房", "rect": [100, 300, 400, 480], "mat": "tile600" }
  ],
  "backdrop": { "width": 760, "height": 540, "mmPerPx": 20 }
}
```

| 字段 | 说明 |
| --- | --- |
| `unit` | `'px'` = 坐标是图片像素，按 `mmPerPx` 换算；`'mm'` = 已经是毫米（可省略 `mmPerPx`） |
| `mmPerPx` | 1 图片像素对应多少 mm。**必须来自图上已知长度**（如标着 3600 的尺寸线），不要凭感觉估 |
| `rooms[].rect` | `[x0,y0,x1,y1]`，允许反向拖拽；也可用 `poly: [[x,y],…]` 描述非矩形房间 |
| `rooms[].mat` | 地面材料 id，须存在于 `MATS`（`wood/walnut/tile800/tile600/marble/antislip/terrazzo/carpet`） |
| `rooms[].counted` | 可选 `false`：阳台、飘窗等不计入套内面积 |
| `walls` / `wins` / `doors` / `slides` / `dimChains` / `entryMark` | 可选。不传时墙体由房间共享边自动推导、尺寸链自动生成 |
| `backdrop` | 只存 `width/height/mmPerPx`，**不要塞 base64 图片**（底图由编辑器单独放在方案包里） |

`mmPerPx = 实际长度(mm) ÷ 两点像素距离`。若图上有一段标注 3600 的墙，量得 180 px，则 `mmPerPx = 20`。
纯函数 `mmPerPixelFromReference(p1, p2, actualMm)` 与编辑器工作台用的是同一个。

### 2. 一句话出方案

```bash
node "$S" from-spec --spec photo-spec.json --style nordic --out bundle.json --out-plan plan.json
```

输出：`bundle.json` 是 `{__plan, snapshot, backdrop}` 方案包，用编辑器「更多 → 导入方案」打开即可；
`plan.json` 是可复用的户型定义（`--plan-file` 或放进 `apps/studio/data/plans/`）。

### 3. 交付前体检

`from-spec` 已顺带返回 `report`（分数 / 等级 / 问题清单）。把结果用中文复述给用户，
不要只丢 JSON；若分数不是 A，接着 `fix --state bundle.json` 里的 `snapshot` 再 `inspect` 对比。

### 4. 浏览器工作台（推荐给非技术用户）

编辑器右侧「🖼 户型图 → 方案」→ 引导式三步：

1. **放一张图**：上传 / 拖入 / 粘贴，或点「试试示例图」；只填「房子总宽约几米」，比例自动估算。
   懒人入口「⚡ 一键看成品」用示例图一次走完 识图 → 生成 → 自动布置。
2. **核对房间**：自动识别出的房间框可改名 / 换地面 / 删除 / 在图上拖框补房间，也能「重新识别」。
3. **生成方案**：选名称与风格 → 自动推导墙体与尺寸链 → 自动布置 → 2D/3D 继续编辑。
   高级区仍保留两点定标（在图上点已知尺寸线两端）。

底图半透明叠在 2D 图纸上，透明度 / 显隐在右侧卡片调；导出的 JSON 自带 spec + 底图，导入即完整还原。
识图是纯前端位图信号处理，不联网、不上传图片。

**可选 AI 精修（MiniMax 已接入，默认关闭）**：工作台第 ① 步会出现「🤖 让 AI 再认一次」按钮，
让模型补房间名 / 修正边界。默认模型 `MiniMax-M3.1-Flash`，密钥只留在服务端。

本机凭据**不会**被自动读取。要用本机的 `MINIMAX_API_KEY` / `MINIMAX_API_BASE`
（Coding / Token Plan 凭据），只有这一条命令会读（只在那个进程里生效，不打印密钥、不落盘）：

```bash
npm run start:local
```

`npm start` 与线上部署明确忽略本机同名变量，状态里 `configured:false`、`POST /api/vision` 返回 503，
按钮显示「仅本地」只在本机模式下出现。离线识图在任何情况下都可用。

要显式指定或换兼容端点（线上唯一推荐做法）：

```bash
export FLOORPLAN_VLM_API_KEY=...                       # 显式密钥，优先级最高，不标记为「仅本地」
export FLOORPLAN_VLM_PROVIDER=minimax                  # 或 openai
export FLOORPLAN_VLM_BASE_URL=https://api.minimaxi.com/v1
export FLOORPLAN_VLM_MODEL=MiniMax-M3.1-Flash          # 或 MiniMax-M3
export FLOORPLAN_VLM_PATH=/chat/completions            # 代理端点可覆盖
npm start
```

线上没有 shell 可用时，就把这几条填进部署平台的环境变量面板（Docker `-e` / systemd `Environment=` / 托管平台的 env 一栏）；
本地也可以 `cp apps/studio/.env.example apps/studio/.env` 填好后 `npm run start:env`。
配完访问 `/api/vision/status` 看到 `"configured": true` 即生效。
没配时工作台第 ① 步会直接显示同一份配置示例（`setup` 字段驱动），不会只剩一个灰按钮。

⚠️ 2026-11 官方现状：`MiniMax-VL-01` 与 `*.chat` 域名已不在模型清单；图像输入走
`MiniMax-M3` / `MiniMax-M3.1-Flash` 的 `image_url` 内容块。M3 关思考、
M3.1-Flash 用低思考深度（禁思考会 400），解析时会剥掉 `<think>`。
`GET /api/vision/status` 只返回公开状态（不含密钥 / baseUrl）；`POST /api/vision` 由服务端转发并解析，
模型输出仍要过 `validateSpec()`。任何 OpenAI 兼容视觉端点都能接，不必改代码。
Agnes / SenseNova 本机 Skill 是生图 / 改图，不是读图出坐标，别拿它们当默认 VLM。

## 数据形状

方案快照（`--state`，与编辑器导出/导入完全兼容）：

```json
{
  "furniture": [{"id":"f1","type":"bed","name":"双人床 1.8m","cx":8000,"cy":1500,"w":1800,"d":2000,"rot":0,"color":"#c9d6df"}],
  "rooms": {"master": {"name":"主卧室","mat":"wood"}},
  "demolished": [],
  "measures": [],
  "planId": "three-bedroom",
  "styleId": "cream"
}
```

坐标单位是 **mm**，原点为户型左上外墙内皮；`cx/cy` 是家具中心，`w/d` 是宽深，`rot` 是角度。
`styleId` 由 `style` / `auto` 写入，可省略。

体检结果：

```json
{
  "score": 79,
  "grade": "B",
  "issues": [{"id":"overlap-0","rule":"overlap","severity":"error","zh":"家具互相重叠","detailZh":"…","at":[8420,1500],"furnitureIds":["f1","f2"]}],
  "stats": {"errors":2,"warnings":1,"byRule":{"overlap":2,"aisle":1},"furnitureCount":46,"roomCount":13}
}
```

规则与扣分：`error` −9 分，`warn` −3 分，下限 0。

| rule | severity | 含义 |
| --- | --- | --- |
| `overlap` | error | 两件家具轮廓相交（地毯 / 飘窗垫可被压，忽略擦边） |
| `door` | error | 压住平开门开启区或推拉门通行带 |
| `window` | warn | 高柜 / 冰箱挡窗 |
| `outside` | warn | 家具中心不在任何房间内 |
| `aisle` | warn | 单房间家具占用率 > 62%，通道不足 |

`fix` 只推开 `overlap / door / window / outside` 四类，`aisle` 需要人工删减家具；它保证不把家具推出户型，且**不会降低评分**。

## 工作流

1. **拿方案**：用户给图 → 引导走浏览器工作台三步（或「⚡ 一键看成品」），Agent 自己读图则 `from-spec --spec`；给了 JSON 就用 `--state`；都没有就用 `inspect --plan <id>` 看默认布置，或 `auto` 从空房间生成。
2. **体检**：先跑 `inspect`，把 `score / grade / stats` 和问题用中文复述给用户，不要只丢 JSON。
3. **按意图改**：
   - 想更干净 → `fix`，再 `inspect` 对比前后分数。
   - 想换风格 → `style --id <id>`（9 套：`warm` / `modern` / `cream` / `nordic` / `japandi` / `luxury` / `chinese` / `industrial` / `sage`）。
   - 想要一套新布置 → `auto --style <id>`，结果通常直接 A 级。
4. **交付**：`--out` 写出的 JSON 用编辑器「更多 → 导入方案」打开；也可以直接落到 `apps/studio/data/plans/*.json` 作为新户型。
   要给客户看的**清单 / 报价**用 `schedule`（Markdown 直接贴微信，`--format csv` 给 Excel）——
   它给的是使用面积、墙面面积、家具件数与地面造价，和网页「方案清单」卡完全一致。
   要**一张能发出去的图**用 `share`（返回卡片数据 + 文案；网页端同一份数据会画成 1080×1440 竖版 PNG）。
5. **提醒可撤销**：所有改动在编辑器里都能 Ctrl/⌘ + Z 撤销。

## 注意

- 不要手写家具坐标去「猜」一套方案，用 `auto`：它会避开门窗、不重叠、不越界。
- 换风格只改 `color` 与 `rooms[].mat`，绝不动 `cx/cy/w/d/rot`；报告里要说明这一点。
- 新户型的 `ROOMS` 必须给出 `poly` 或 `rect`，`mat` 要用 `MATS` 里存在的 id。
- **图片玩法只交付 spec，不要手写一堆 mm 坐标**：房间用图片像素描述，`mmPerPx` 交给 `buildPlanFromSpec()` 统一换算，墙体与尺寸链自动生成。
- `defaultFurniture` 刻意是空的——图片户型绝不能继承内置三室两厅的 47 件家具；摆家具一律走 `autoLayout()`。
- 浏览器工作台能**离线自动识图**（位图 → 房间框），但结果只是建议、必须让用户核对；CLI `from-spec` 本身不读位图，不要声称 CLI 能自动识图。
- CLI 与服务端返回的对象里，`style` / `auto` / `fix` 的结果在 `state` 字段，体检在 `report` 字段，`from-spec` 还会给 `plan` / `summary` / `bundle`，`schedule` 给 `schedule`（结构化）+ `markdown` / `csv`（按 `--format`），`share` 给 `card`（结构化）+ `markdown`。
- **造价口径**：使用面积只算 `counted !== false` 的房间（飘窗不算），但地面造价覆盖全部房间（飘窗也铺地）；造价 = 面积 × 单价 × 1.05（含 5% 损耗），**先求和后取整**。报数时别自己重算，直接用 `schedule` 的输出。
- 方案包 `{__plan, snapshot, backdrop}` 必须整包导入：只导入 `snapshot` 会让 `fixState` 把房间回落成内置三室两厅。

## 安装到 Agent

把整个 `skills/floorplan-studio/` 目录复制（或软链）到 Agent 的 skills 目录即可，例如
`~/.workbuddy/skills/floorplan-studio/` 或 `~/.claude/skills/floorplan-studio/`。
CLI 使用相对路径引用仓库的 `packages/design-domain`，因此**仓库必须保持原位**；若把仓库搬走，用 `--url` 指向已启动的服务端。
