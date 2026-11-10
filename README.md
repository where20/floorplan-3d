# 户型装修设计

中文 | [English](README.en.md)

可持续迭代的全栈户型装修设计工作台：在 2D 平面图上摆放家具、拆改墙体、测量尺寸，一键切换到 Three.js 3D 场景；服务端可保存多套方案，设计挑战系统会按预算、完整度和结构改造程度实时评分。

## 功能

**2D 平面布置**
- 按原始户型 1:60 / 1:100 比例显示，尺寸单位 mm
- 从左侧家具库拖入 60 余种家具家电（卧室、客厅、餐厨、卫浴、家电、书房休闲）
- 拖动移动、旋转（Shift 自由角度）、调整尺寸，贴墙自动吸附
- 选中家具后右侧「家具属性」置顶显示，改尺寸 / 坐标 / 角度 / 颜色；颜色下方还有一排快捷色板，点一下就换面料（与 3D 浮动条同一份色值）
- 测量工具（靠近墙面自动吸附，Shift 锁定水平 / 垂直）
- 拆改非承重墙，承重墙单独标示
- 图层开关：尺寸标注、房间名、家具、网格、承重墙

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

**方案与统计**
- 房间面积与套内使用面积自动统计
- 为每个房间更换地面材料（木地板、地砖、大理石、水磨石、地毯等），按面积加 5% 损耗估算造价
- 撤销 / 重做，方案自动保存在浏览器本地
- 中文 / English 界面切换（顶栏右侧按钮，默认中文，选择会记住）
- 导出 PNG 图片，导出 / 导入方案 JSON，导出 3D 模型（GLB / OBJ / STL）

**设计玩法（编辑器与 Agent 共用一套规则）**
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
- 服务端方案库：创建、自动保存、读取和删除多套装修方案
- 六种设计挑战：舒展的家、轻盈留白、全家入住、零瑕疵交付、好客之家、结构改造家
- 实时目标评分与三星评价，修改布局后立即刷新
- `POST /api/play` 让 Agent / Skill 无需浏览器即可体检、换风格、自动布置、一键修复，或用 `from-spec` 从图片描述直接出方案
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
# 访问 http://127.0.0.1:3000
```

开发模式使用 `pnpm dev`，语法检查使用 `pnpm check`，测试使用 `pnpm test`。直接打开 `apps/studio/index.html` 仍可使用核心编辑器和离线挑战，但云端方案库需要服务端。

> Three.js（r160）已随仓库放在 `apps/studio/vendor/three/`，由服务端直接提供，**打开 3D 不需要联网**；此前走 jsDelivr CDN 时实测首包要 16s。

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
- 玩法领域层：`packages/design-domain/src/play.mjs`（体检/风格/布置/修复）、`src/photo-plan.mjs`（图片 spec → 户型几何）、`src/photo-vision.mjs`（离线自动识图），都是纯函数，编辑器、服务端 `/api/play`、Skill CLI 三处共用
- 服务端：Node.js 原生 HTTP API，无运行时依赖；`src/server/vision.mjs` 是可插拔视觉模型代理（MiniMax 预设，本机有凭据自动启用 / 线上默认关闭）
- REST 新增：`GET /api/vision/status`（公开状态，不含密钥）、`POST /api/vision`（服务端转发图片并解析出 spec）
- 3D 建模两层：`view3d/kit.mjs`（几何与材质构件）+ `view3d/parts.mjs`（把零件程序 spec 变成 Object3D）；
  `core/parts-spec.mjs`（校验/展开/指纹）与 `core/mesh-export.mjs`（OBJ / STL 序列化）都是纯函数，可在 Node 单测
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
