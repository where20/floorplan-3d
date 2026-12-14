# 户型装修设计

中文 | [English](README.en.md)

可持续迭代的全栈户型装修设计工作台：在 2D 平面图上摆放家具、拆改墙体、测量尺寸，一键切换到 Three.js 3D 场景；服务端可保存多套方案，设计挑战系统会按预算、完整度和结构改造程度实时评分。

**▶ 在线体验：<https://where20.github.io/floorplan-3d/>** —— 浏览器里直接玩这个家：灯、空调、场景都能点，不用装任何东西（推代码上去，网站自动更新）。
本仓库还包含**设计工作台**（2D/3D 装修设计），它要跑服务端，在线跑不了 —— 本地 `pnpm start` 一个端口就能用。

## 功能

**2D 平面布置**
- 按原始户型 1:60 / 1:100 比例显示，尺寸单位 mm
- 从左侧家具库拖入 60 余种家具家电（卧室、客厅、餐厨、卫浴、家电、书房休闲）
- 拖动移动、旋转（Shift 自由角度）、调整尺寸，贴墙自动吸附
- 选中家具后右侧「家具属性」置顶显示，改尺寸 / 坐标 / 角度 / 颜色；颜色下方还有一排快捷色板，点一下就换面料（与 3D 浮动条同一份色值）
- 测量工具（靠近墙面自动吸附，Shift 锁定水平 / 垂直）
- 拆改非承重墙，承重墙单独标示
- 图层开关：尺寸标注、房间名、家具、网格、承重墙
- **施工标注**（图层里的「标注」）：给每件家具标完成面 w×d、门窗标净宽、沙发 / 床 / 餐桌 / 电视柜还标「离墙净距」。图纸能直接拿去做设计交底，导出 PNG 时一并带上 —— 「新加的柜子多深」不用再问

**3D 场景**
- **一键出片**：顶栏 `📷 出片` 直接从 2D 跳到 3D 并收起全部界面，只留画面 + 角标，按 2 倍分辨率存 PNG（截图即分享图）
- **场景条**（3D 画布底部）：`全屋 / 客厅 / 主卧 / …` 人眼机位（1.5 m 高、广角，按面积取前四间房）、`晨 / 午 / 黄昏 / 夜` 四档光线、出片按钮。换机位、换光线都是一键，不用再去「更多」里翻
- 四档氛围不只改太阳角度：天空渐变、雾色、半球光天地色、补光强度、曝光同步切换；夜景室内灯全亮
- 鸟瞰、斜视、俯视多种视角，点击房间列表可飞到对应房间；宽屏和窄屏都在画布右上角保留了「鸟瞰 / 漫游 / 斜视 / 俯视」切换
- 漫游模式：桌面端 WASD + 鼠标，触屏设备用虚拟摇杆，可以点门开关
- 全高墙 / 剖切墙切换，日照时间滑块
- 精细家具模型：柜门分缝与拉手、软包床头、带环境反射的金属与陶瓷材质等
- **3D 里点选家具**会浮出操作条：旋转、**换色（9 个软装色板）**、复制、删除；家具是家电 / 灯具 / 柜子时还多一个 **⏻ 开关** 按钮
- **双击电器即开即关**（触屏双击同样有效）：电视亮屏、落地灯亮起并照亮周围、冰箱 / 衣柜 / 橱柜门微开、洗衣机滚筒旋转、空调导风板下摆、灶台点火、水槽放水；状态只是「看房体验」，不进撤销栈、不写进方案。内置户型客厅默认就有一台壁挂电视，进去就能点
- 在 3D 中也能拖动家具，与 2D 方案实时同步
- **模型导出**：墙体 + 门窗 + 家具一键导出 `.glb` / `.obj` / `.stl`（1 单位 = 1 米、Y 轴朝上，Blender / SketchUp / 切片软件直接打开；OBJ 带法线，GLB 保留材质）
- **材质现调**（场景条 `🎨 材质`）：墙面漆 6 色（暖白 / 燕麦 / 奶油 / 微水泥 / 浅灰 / 陶土）即时换；地板可换浅橡木 / 深胡桃 / 800 地砖 / 水磨石 / 大理石，只改干区、卫生间阳台保持原砖，改动写进方案可撤销

**AI 效果图对比台（3D 定格 → 生图 → 左右对照）**
- 输入输出是一条闭环：真实感渲染器做不到真正的反射与间接光，所以把「某个机位的 3D 定格」交给生图模型重绘，再传回来做对照
- **定格**：按 2:1 横幅 + 水平 72° 定格当前机位（默认按面积取客厅 / 主卧 / 子女房 / 小孩房 + 全屋斜视，也能用「自由机位」定格你转到的任意角度），底图与机位元数据（眼高、注视点、视场角、光线、时刻）一起保存
- **提示词**：按机位自动生成可直接粘贴的整段提示词 —— 构图锁定 / 墙体门窗宽度 / **逐件家具在画面中的方位与尺寸**（左中右 × 前中远景都是算出来的，不是形容词堆砌）/ 材质色名 / 光线 / 「不要出现」清单。多个机位共用一套软装时，勾「作为主图参照」会追加「同一套住宅、同一天拍摄」
- **对照**：上传 AI 效果图后与 3D 定格左右拖动分割线对比，材质、光影、布局差在哪一眼可见；「导出对比图」把左右合成一张带角标的 PNG，可直接发客户
- **一键生成**（新）：点「✨ 一键生成写实效果图」→ 服务端把当前机位的 3D 定格当**参考图**送去图生图（构图对齐原图），生成结果自动落到右半边、分割线归到 50%，拖动即可对照。**默认关闭**：密钥只在服务端，前端永远拿不到；未配置时面板直接给可照抄的环境变量示例 —— 线上加 `FLOORPLAN_IMAGE_API_KEY`，本机跑 `npm run start:local`（只在那个进程里读 `~/.zshenv` 的 `MINIMAX_API_KEY`，不外传）
- 也能走 CLI：`node skills/floorplan-studio/scripts/play.mjs image --url http://127.0.0.1:3000 --prompt prompt.md --out render.png`（必须带 `--url`，生图密钥不下发到 CLI 进程）
- 底图与 AI 图按「户型 + 机位」存入 IndexedDB（不占 localStorage 方案存档），刷新后还在

**方案与统计**
- 房间面积与套内使用面积自动统计
- 为每个房间更换地面材料（木地板、地砖、大理石、水磨石、地毯等），按面积加 5% 损耗估算造价
- 撤销 / 重做，方案自动保存在浏览器本地
- 中文 / English 界面切换（顶栏右侧按钮，默认中文，选择会记住）
- 导出 PNG 图片，导出 / 导入方案 JSON，导出 3D 模型（GLB / OBJ / STL）

**设计玩法（编辑器与 Agent 共用一套规则）**
- **三套方案对比**：一键出 A 隐形收纳 / B 动线通透 / C 采光生活感 三版布局，各带缩略图、件数 / 柜体面积 / 体检分与「布局取舍 / 收纳 / 动线 / 灯光」说明；点「用这套」整包替换，一次撤销可回退。三套共用同一套贴墙 / 关系 / 避门窗 / 不重叠规则，差异体现在清单与密度，不是换三种颜色
- 方案体检：按施工图标准查「家具重叠 / 挡门 / 高柜挡窗 / 越界 / 通道不足」，给出 0–100 分与 A–D 分级，点问题直接定位到家具
- 一键修复：从冲突位置向外螺旋搜索最近的合法落点（在房间内、不压门窗、不撞别的家具），优先挪体积小的那件；不会把家具推出户型，一次撤销即可回退。房间真的塞满时会明说「需要手动删减」，不会点了没反应
- 9 套风格一键整套换：原木暖居 / 清爽现代 / 柔和奶油 / 北欧燕麦 / 日式侘寂 / 轻奢雅致 / 新中式 / 工业灰调 / 森系绿意，家具色与地面材料同步更换
- 一键智能布置：按房间功能摆家具，并且讲家具之间的**关系**——床与床头柜贴墙成组、沙发对着电视柜、**电视壁挂到电视柜上方**、茶几在沙发前、餐椅围着餐桌、水槽灶台落在橱柜台面上、绿植落地灯靠角落；避开门窗、不重叠、不越界，实测体检 100 分 A 级
- 全部操作走统一状态入口，Ctrl/⌘ + Z 可撤销；换风格只改颜色与地面，不动位置尺寸

**户型图 → 可编辑方案（引导式三步，零门槛）**
- 右侧「🖼 户型图 → 方案」或「更多 → 户型图转方案」打开工作台；想直接看效果就点「⚡ 一键看成品」，示例图一次走完 识图 → 生成 → 自动布置
- ① 放一张图：上传 / 拖入 / 粘贴（PNG/JPG/WebP/GIF），或点「试试示例图」。只需填一个数字「房子总宽约几米」，比例自动估算，不用懂 `mm/px`
- ② 核对房间：内置**离线自动识图**，自动给出可编辑房间框并猜好房间名；可改名、换地面、增删，也能在图上拖框补房间。识别流程：灰度 → 多档 Otsu 阈值自适应择优（按边界扎实度 + 房间覆盖率打分，不奖励碎片）→ 剔除文字 / 家具图标这类小连通块 → 长直墙线（门洞按桥接折算，短墙上的门不会让整条墙消失）→ **横向 + 纵向双向区间扫描**（跨列的大房间不会被切成两块，只存在于一列的局部墙也不会丢）→ 落在墙壳外的框（尺寸标注线围出的窄条）丢掉 → 相邻且中间确实没墙的框合回一间。**顺带识别门洞宽度、位置**，生成方案时会写成门（3D 门扇、体检的「挡门」、一键修复的禁放区都靠它）
- ③ 生成方案：选名称 / 风格，一键由房间共享边推导墙体与尺寸链、自动布置家具，立刻可在 2D/3D 继续编辑
- 原图半透明叠在 2D 图纸上做对照，透明度 / 显隐随时调；导出的 JSON 会带上户型定义 + 底图，别人导入即完整还原
- 识图是纯前端位图信号处理、零依赖、不联网、不上传图片；复杂图纸仍可在高级区用两点定标手动校正
- 可选 AI 精修：视觉模型默认 MiniMax-M3.1-Flash。**默认完全关闭**，只有 `npm run start:local`（读本机 `~/.zshenv` 的 `MINIMAX_API_KEY`，只在那个进程里生效）或显式配 `FLOORPLAN_VLM_API_KEY` 才启用；`npm start` / 线上部署永远不读本机凭据，按钮显示「仅本地」。配置见 [ARCHITECTURE.md](ARCHITECTURE.md)，密钥只留在服务端环境变量

**全栈与玩法增强**
- **方案清单 / 报价**：右侧「方案清单」卡给出使用面积、墙面面积、家具件数与地面造价，点「复制客户版清单」直接得到可发微信的 Markdown，点「下载 CSV」得到 Excel 可开的报价表；同一份算式也走 `POST /api/play` 与 Skill CLI 的 `schedule` 命令
- **分享卡**：把图纸 + 体检评分 + 面积 + 家具 + 造价 + 风格色卡 + 房间面积表做成一张 1080×1440 竖版信息图，右键即可发给客户或发朋友圈；文案一键复制。数据来自同一份 `inspectPlan` / `buildSchedule`，不会和面板对不上
- 服务端方案库：创建、自动保存、读取和删除多套装修方案
- 六种设计挑战：舒展的家、轻盈留白、全家入住、零瑕疵交付、好客之家、结构改造家
- 实时目标评分与三星评价，修改布局后立即刷新
- `POST /api/play` 让 Agent / Skill 无需浏览器即可体检、换风格、自动布置、一键修复、出三套方案（`schemes`）、生成机位提示词（`shot-prompt`）、出清单报价（`schedule`）或生成分享卡数据（`share`），或用 `from-spec` 从图片描述直接出方案
- 项目内 Skill `skills/floorplan-studio/`：一句话跑完玩法流水线，产出可直接导入编辑器的方案 JSON；「给张图就出方案」见 `from-spec`
- 本地 JSON 数据库采用原子写入，后续可无缝替换为 SQLite / PostgreSQL

**移动端**
- 顶栏收敛为一行，常驻操作下沉到画布底部的操作坞，低频设置收进「更多」底部浮层
- 抽屉式家具库 / 属性面板，点遮罩即关闭
- 触摸命中区 ≥ 38px，支持单指平移、双指缩放、拖拽家具、触屏摇杆漫游
- 竖屏 / 横屏 / 平板各一套紧凑布局，横屏自动切换紧凑模式

## 快速开始

```bash
git clone <仓库地址>
cd <仓库目录>
```

使用 Node.js 20+ 启动完整应用：

```bash
pnpm start
# 工作台 http://127.0.0.1:3000
# 看板   http://127.0.0.1:3000/house/
# MCP    http://127.0.0.1:3000/mcp
```

一条命令，三个应用，一个端口。不用再开三个终端、记三个地址。

### 用 Docker 跑完整版（推荐上服务器的方式）

GitHub Pages 只能托管静态的看板演示站，**跑不了工作台 + MCP + 实时联动那套完整服务**（那需要 Node 服务端）。要完整版就用容器：

```bash
docker compose up -d --build
# 工作台 http://127.0.0.1:8080/
# 看板   http://127.0.0.1:8080/house/
# MCP    http://127.0.0.1:8080/mcp
```

- 家放在仓库里的 `data/` 目录（已 gitignore）：肉眼可见、能直接备份
- 端口默认映射成 **8080**（避开本机 node 服务的 3000），要改就改 `docker-compose.yml` 的 `ports`
- 容器以非 root 用户运行，带健康检查；`docker logs house3d` 看日志
- 镜像基于 `node:22-bookworm-slim`，自带依赖与看板演示站构建
- 本机 node 版也指同一个家文件，就是同一个家：`node apps/house/server.mjs --port 3000 --home ./data/plan.json`

不用 compose 也可以：

```bash
docker build -t house3d/house:local .
docker run -d --name house3d -p 8080:3000 -v house-data:/data house3d/house:local
```

### 同步到 GitHub 与在线演示

```bash
git push github master:main   # 同步代码；GitHub Actions 会顺手重建并发布在线演示站
```

`master` 是自建 Gitea 的主线，`github` 是 GitHub 上的公开仓库（`master:main` 是因为 GitHub 的默认分支叫 `main`）。推上去 → CI 跑全仓库单测 → 重建演示站 → Pages 发布，**网站跟着代码一起更新**，不用手动。

在线演示站：<https://where20.github.io/floorplan-3d/>

开发模式使用 `pnpm dev`，语法检查使用 `pnpm check`，测试使用 `pnpm test`。直接打开 `apps/studio/index.html` 仍可使用核心编辑器和离线挑战，但云端方案库需要服务端。

> Three.js（r160）已随仓库放在 `packages/view3d-kit/vendor/three/`，由服务端直接提供，**打开 3D 不需要联网**；此前走 jsDelivr CDN 时实测首包要 16s。

## 一个端口 · 一个家

这个仓库里是三个应用 + 一个统一入口，共享同一套领域层与建模层：

| 应用 | 是什么 | 在统一服务里的地址 |
|---|---|---|
| `apps/house` | 家庭服务：一个进程一个端口，把下面三个收在一起 | http://127.0.0.1:3000 |
| `apps/studio` | 设计工作台：在 2D 平面图上摆家具、拆改墙体，一键切 3D | `/` |
| `apps/dashboard` | 家庭看板：这个家现在什么样 —— 真实的灯、空调、场景与 3D 舞台 | `/house/` |
| `apps/agent-server` | AI 接入层：MCP / HTTP / 动作链接，让任何 AI 读写这个家 | `/mcp` `/api/<tool>` |

它们靠三个共享包连成一体：

- `packages/view3d-kit` —— 一份 three.js、一套 45 品类的家具模型：看板和工作台画的是同一批家具
- `packages/plan-bridge` —— 实时家庭模型（米）↔ 设计层户型（毫米）的双向桥，来回一趟一模一样
- `packages/agent-core` —— 把体检 / 布置 / 修复 / 风格 / 方案 / 报价 / 提示词包成 AI 能调用的工具

三条打通的链路：

1. **AI → 家**：MCP 里调 `design_autolayout`，户型文件被改写、打开着的看板页面通过 SSE 立刻更新，`undo_floor_plan_edit` 还能撤回去
2. **家 → 工作台**：`GET /api/live-home` 读看板那个家（连同灯与空调的当前状态）。**工作台启动就会自动载入它** —— 2D 平面、3D 场景、看板默认就是同一个家；顶栏的徽标写着「真实家庭」，打开着示例户型时写「示例户型」，一眼看得出是不是同一个家
3. **工作台 → 家**：在工作台里改一下，**默认就自动写回真实家庭**（防抖 0.6 秒），看板那边盯着文件，**实测 0.4 秒刷新**。也可以在「更多 ▾ → 文件」里关掉自动同步，或者点「写回真实家庭」手动推一次

> 以前工作台默认开的是示例户型（三室两厅两卫）、看板开的是真家（样板家），两边看着根本不是一套 —— 这就是「没联动」的来源。现在默认就是同一个家。

```bash
pnpm start                                     # 家庭服务：一个端口，三个应用
curl http://127.0.0.1:3000/api/tools          # 17 个工具：9 个设备 + 8 个设计
curl http://127.0.0.1:3000/guide               # 给 AI 看的说明文档

pnpm start:studio                             # 只跑工作台（3000）
pnpm start:agent                              # 只跑 AI 接入层（7419）
```

**家只有一个**：`--home <文件>`（或环境变量 `FLOORPLAN_LIVE_HOME`）指定家在哪。默认是 `~/.house3d/plan.json`。同时开着两个服务就是**两个家**（默认各用各的）—— 想让它们是同一个家，就让它们指向同一个文件：

```bash
node apps/house/server.mjs --port 3000 --home ./data/plan.json
```

## 可选：开启 AI 精修（不配也能用）

离线自动识图是默认主路径，**不配任何密钥就能完整体验**。AI 精修只是让视觉模型再认一次房间名与尺寸，默认关闭 —— 需要自己配置：

**线上部署（推荐）**：在发布平台的环境变量设置里加这三行，只有第一行必填：

```bash
FLOORPLAN_VLM_API_KEY=<你的视觉模型密钥>
FLOORPLAN_VLM_BASE_URL=https://api.minimaxi.com/v1
FLOORPLAN_VLM_MODEL=MiniMax-M3.1-Flash
```

Docker 用 `-e`、systemd 用 `Environment=`、WorkBuddy Sites 在发布设置的「环境变量」里逐条填，效果相同。重启后访问 `/api/vision/status`，看到 `"configured": true` 即生效，工作台第 ① 步就会出现「🤖 让 AI 再认一次」。

**本机开发**：`pnpm start:local` —— 只在那一个进程里读你 `~/.zshenv` 的 `MINIMAX_API_KEY`，不打印、不落盘，按钮会标「仅本地」。

**想用 `.env` 文件**：`cp apps/studio/.env.example apps/studio/.env` 填好后 `pnpm start:env`。

⚠️ 线上只认 `FLOORPLAN_VLM_*`。本机的 `MINIMAX_API_KEY` 在 `pnpm start` 下被刻意忽略，**不要搬到服务器**；密钥只留在服务端进程内存，不进浏览器、不进仓库。

换成别的 OpenAI 兼容视觉服务只需改 `FLOORPLAN_VLM_BASE_URL` / `_MODEL` / `_PATH`，不用改代码。

## 快捷键

| 按键 | 作用 |
| --- | --- |
| `T` | 切换 2D / 3D |
| `C` | 进入 / 退出沉浸出片（3D） |
| `V` / `M` / `X` | 选择 / 测量 / 拆改墙体 |
| `R` / `Shift+R` | 选中家具顺时针 / 逆时针旋转 90° |
| `Delete` / `Backspace` | 删除选中家具 |
| `Ctrl/⌘ + D` | 复制选中家具 |
| `Ctrl/⌘ + Z`，`Ctrl/⌘ + Shift + Z` | 撤销，重做 |
| `F` | 适应窗口 |
| `+` / `-` | 放大 / 缩小 |
| `[` / `]` | 展开 / 收起左侧家具库、右侧面板 |
| `Shift + F` | 全屏 |
| `Esc` | 取消当前操作 / 退出沉浸出片 |
| 漫游：`WASD` / 方向键，`Shift`，`E` | 移动，快走，开关门 |
| 3D 里双击电器 / 柜门 | 开灯、开电视、开柜门、启动洗衣机、点火、放水 |

## 技术栈与架构

- 浏览器端：模块化原生 JavaScript、SVG 2D 编辑器、Three.js r160 3D 场景
- 统一服务：`apps/house` 一个进程一个端口，按路径把请求分给工作台（`/`）、看板（`/house/`）与 AI 接入层（`/mcp` `/api/<tool>`）；三边认的是**同一个家**（`FLOORPLAN_LIVE_HOME`）
- 玩法领域层：`packages/design-domain/src/play.mjs`（体检/风格/布置/修复）、`src/photo-plan.mjs`（图片 spec → 户型几何）、`src/photo-vision.mjs`（离线自动识图），都是纯函数，编辑器、服务端 `/api/play`、Skill CLI 三处共用
- 服务端：Node.js 原生 HTTP API，无运行时依赖；`src/server/vision.mjs` 是可插拔视觉模型代理（MiniMax 预设，本机有凭据自动启用 / 线上默认关闭）
- REST 新增：`GET /api/vision/status`（公开状态，不含密钥）、`POST /api/vision`（服务端转发图片并解析出 spec）
- 3D 建模两层：`packages/view3d-kit/src/kit.mjs`（几何与材质构件）+ `src/parts.mjs`（把零件程序 spec 变成 Object3D）；
  `src/parts-spec.mjs`（校验/展开/指纹）与 `src/mesh-export.mjs`（OBJ / STL 序列化）都是纯函数，可在 Node 单测
- 户型桥：`packages/plan-bridge` 把实时家庭模型（米、房间是矩形）翻译成设计层户型（毫米、房间是多边形），反方向也能回写；设备层（灯 / 空调 / 场景）原样不动
- 设计工具层：`packages/agent-core` 把 `design-domain` 的规则包成 AI 工具（`design_inspect` / `design_autolayout` / `design_fix` / `design_style` / `design_schemes` / `design_quote` / `design_shot_prompt`），能直接作用于真实户型
- AI 接入层：`apps/agent-server` 把看板的设备工具与设计工具并成一份 MCP / HTTP 工具清单（17 个），改动会写回户型文件并推给打开着的页面
- 数据层：带 schema 版本、串行写队列和原子替换的 JSON 项目仓库
- 离线兜底：编辑状态仍会保存在 `localStorage`

Agent 玩法速览（仓库根目录执行，零依赖、无需启动服务）：

```bash
S=skills/floorplan-studio/scripts/play.mjs
node "$S" styles                                              # 9 套风格
node "$S" from-spec --spec photo-spec.json --style cream --out bundle.json --out-plan plan.json
node "$S" inspect --plan three-bedroom                         # 方案体检
node "$S" auto --plan three-bedroom --style cream --out plan.json   # 生成方案
node "$S" style --id nordic --state plan.json --out nordic.json
node "$S" fix --state plan.json --out fixed.json
```

`from-spec` 接收「从户型图量出的 spec」（房间用图片像素坐标 + `mmPerPx`），产出 `{__plan, snapshot, backdrop}` 方案包；
`--out` 写出的 JSON 用编辑器「更多 → 导入方案」打开。spec 格式与 Agent 读图流程见 `skills/floorplan-studio/SKILL.md`。

仓库采用 `apps/*` + `packages/*` 的 pnpm workspace 布局。详细模块边界和扩展约定见 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 自定义家具

最省事的方式是写一份**零件程序**（JSON），不写 three.js：

```js
FloorplanCore.plugins.registerFurnitureType({
  type: 'my-stool', name: '圆凳', w: 380, d: 380, color: '#b98f66', cat: '自定义',
  parts: {
    material: '#b98f66',
    parts: [
      { name: 'seat', shape: 'cyl', r: 190, h: 42, at: [0, 390, 0] },
      { name: 'leg',  shape: 'cyl', r: 16, r2: 22, h: 390, at: [0, 0, 0], repeat: { count: 4, radius: 120 } },
    ],
  },
});
```

注册后立刻出现在家具抽屉，2D 图例、3D 模型、模型导出全部自动支持。
八个基本形状（`box` / `rbox` / `cyl` / `lathe` / `rod` / `blob` / `ring` / `shell`）、
阵列、镜像、材质写法和常见报错见 [`docs/model-dsl.md`](docs/model-dsl.md)。
家具库里「参数化 · 零件程序」分组的边几 / 落地灯 / 书架就是三份可以直接改的样例。

### 参数化零件程序（一份母版 → 多种实际尺寸）

规格里可以写**表达式**而不是死数字，家具按实际摆放的宽 / 深 / 高实时求值 —— 一份母版派生出 1.2m 床和 2.2m 床，而不是两份文件：

```js
parts: {
  height: 800,
  vars: { boardH: 1000, doors: '$w>1200 ? 3 : 2' },
  parts: [
    { name: 'board', shape: 'rbox', size: ['$w', '$boardH', 30], at: [0, '$boardH/2', 0] },
    { name: 'door',  shape: 'rbox', size: ['($w-60)/$doors-14', '$h-230', 20],
      at: ['-$w/2+30+($w-60)/$doors/2', 100, '$d/2-8'],
      repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] } },
  ],
}
```

- 变量：`$w` `$d` 来自家具实际摆放尺寸，`$h` 缺省取 `spec.height`（三个都不能被 `spec.vars` 覆盖）
- 语法：`+ - * / %`、括号、比较（`< <= > >= == !=`）、逻辑（`&& || !`）、三元（`cond ? a : b`）；自定义变量写在 `spec.vars`（值也可以是表达式）
- **白名单函数**：`min` `max` `abs` `floor` `ceil` `round` `clamp` —— 用来写「尺寸不能小于某值」（`max(60, $w-90)`）；刻意不提供 `Math.max` 这种带命名空间的形式
- 可用在标量（`r/r2/h/t/radius/R/seg/count`）、向量（`size/at/rot/a/b`）、`profile` 与 `repeat.{count,radius,step}`
- 求值器是自研词法 + 递归下降解析器，**不用 `eval` / `new Function`** —— spec 可能来自 LLM 或用户输入
- 件数随尺寸变的零件用 `repeat.count`，不要靠「把尺寸写成 0 来隐藏」——展开校验会直接拒绝 0 尺寸零件
- 仓库自带 **34 件参数化套件**（`packages/view3d-kit/src/parts-kit.mjs`）：床 / 衣柜 / 沙发 / 餐桌 / 冰箱 / 洗衣机… 另有**工厂** `buildParametric(type, {w,d,h})` 可按尺寸现造一件

需要按家具实际宽深动态变形、或用贴图与发光材质时，再写 `build3d(f, ctx)`（完整签名见
[ARCHITECTURE.md](ARCHITECTURE.md)）。两者二选一。

## 自定义户型

户型数据在 `packages/design-domain/src/plan/`，另外两条路不需要碰核心代码：
把 JSON 丢进 `apps/studio/data/plans/`（服务端启动自动注册），或运行时调 `registerPlan()`。

每个户型包含：

- `ROOMS`：房间多边形、名称、默认地面材料
- `WALLS` / `WINS`：墙体与窗洞
- `MATS`：地面材料名称与单价
- `LIB`：家具库（类型、名称、默认尺寸、颜色）
- `buildFurniture()`：各类家具的 3D 模型

> ⚠️ 墙体坐标是房间内皮线，墙本身零厚度。房间矩形直接用净尺寸坐标；要表达墙厚，另外画一条外皮线。
> 默认布置有三级回落：`defaultFurniture` → `buildFurniture` 工厂 → 空房间，不会回落到内置三室的家具。

改这些数据就能换成自己的户型。

## 社交媒体

- X（Twitter）：[@akokoi1](https://x.com/akokoi1)

## 许可协议

[MIT](LICENSE)
