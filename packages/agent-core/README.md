# @floorplan/agent-core —— 设计规则工具层

把 `design-domain` 里的设计规则包成 **AI 能直接调用的工具**，并且能作用于
**真实户型**（ha-house3d 那种家庭 JSON），不只是工作台里那套示例户型。

```
实时家庭模型（米） ──plan-bridge──▶ 设计层 {plan,state}（mm）──design-domain──▶ 规则结果
        ▲                                    │
        └──────────── plan-bridge ───────────┘
```

这一层**不实现任何设计规则**。体检、布置、修复、风格、方案、报价、提示词的算法
全在 `@floorplan/design-domain` 里；这里只负责三件事：

1. **认形态** —— 手上这份东西是实时户型还是设计层，统一成 `{ plan, state }`；
2. **跑规则** —— 调 design-domain 的纯函数；
3. **说人话 + 按原形写回** —— 返回一段中文说明和一份结构化数据，户型按进来的形态还回去。

## 工具清单

| 工具 | 组 | 干什么 | 会不会改户型 |
|---|---|---|---|
| `design_inspect` | read | 体检：重叠 / 挡门 / 挡窗 / 越界 / 通道过满，给评分与逐条问题 | 不会 |
| `design_autolayout` | edit | 按房间用途重摆家具（床贴墙、床头柜挨床、餐椅围桌、水槽落台面） | 会（替换布置） |
| `design_fix` | edit | 自动挪开冲突的家具，只挪位置，不改尺寸朝向 | 会 |
| `design_style` | edit | 整套换风格：只改配色与地面材料 | 会 |
| `design_schemes` | edit | 三套取舍不同的方案（A 收纳 / B 动线 / C 采光），`apply` 可落一套 | 默认不会 |
| `design_quote` | read | 清单与造价：面积、地面材料、家具件数、地面造价 | 不会 |
| `design_shot_prompt` | read | 机位 → 写实效果图提示词（锁构图 / 结构 / 家具 / 材质 / 光线） | 不会 |
| `design_styles` | read | 可选风格清单 | 不会 |

## 用法

```js
import { runDesignTool, designTools } from '@floorplan/agent-core';

const ctx = { home };                       // 当前这套户型（实时家庭模型）
const out = await runDesignTool('design_inspect', {}, ctx);
out.text;                                   // 给人 / 给 AI 看的一段话
out.data.report;                            // 给程序看的结构化结果
```

改了户型时，工具会返回新户型，**写不写回由调用方决定**：

```js
const out = await runDesignTool('design_fix', {}, ctx);
if (out.home) save(out.home);               // 实时户型写回
if (out.design) saveDesign(out.design);     // 设计层写回
```

也可以直接传户型进去，不走 ctx：

```js
await runDesignTool('design_inspect', { home: someHome }, {});
await runDesignTool('design_style', { styleId: 'nordic' }, ctx);
```

## 两种输入形态

| 形态 | 长什么样 | 写回时 |
|---|---|---|
| 实时家庭模型 | `{ rooms:[{id,rect,…}], openings, furniture, lights, acs, scenes }`（米） | 写回家庭模型 |
| 设计层 | `{ plan:{ROOMS,WALLS,…}, state:{furniture,…} }`（mm） | 写回 `{ plan, state }` |

认不出来就报错，不猜。

## 三条约定

1. **纯函数** —— 工具不改调用方给的对象，返回新的户型。
2. **设备层不参与设计** —— 灯 / 空调 / 场景是真实世界的状态，写回时原样带回，
   桥不碰它们。
3. **实时侧独有的字段要捞回来** —— 绿植的高度、楼梯的进深这类设计层记不住的字段，
   按「类型 + 同类型序号」对齐写回（不能按总下标：设计层没有实时对应物的家具
   写回时会被跳过，下标会错位）。

## 已知缺口

实时家庭模型的家具类型比设计层少：**设计层有 45 个品类，实时侧只有 21 个有 3D 模型**
（办公椅、落地灯、水槽、灶台、淋浴房、洗衣机……）。设计层独有的品类写回实时侧时
会被跳过，工具会**明确报出来**（「N 件家具实时侧没有对应模型」），不悄悄丢。

补齐这条路在 `@floorplan/plan-bridge` 的类型对照表里 —— 共享建模层
（`@floorplan/view3d-kit`）本来就能建这 45 个品类。

## 测试

```powershell
cmd /c "cd /d <repo>\packages\agent-core && node --test"
```

29 个用例：形态归一化、往返保真、每个工具在真实户型上的行为、以及「人话里的数字
必须和结构化结果对得上」。

真户型手工跑一遍（用看板的 demo 户型）：

```powershell
cd packages/agent-core && node tools/agent-core-demo.mjs
```
