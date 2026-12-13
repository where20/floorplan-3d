# @floorplan/plan-bridge

两套户型 schema 之间的桥。

```
实时家庭模型（ha-house3d，米）   ⇅   设计领域层（design-domain，毫米）
rooms: {rect:[x,z,w,d]}              ROOMS: [{poly:[[x,y]…]}]
无墙体（从房间边界切出来）            WALLS: [[x0,y0,x1,y1,类型]]
openings: {type,from,to}            WINS / DOORS / SLIDES
furniture: {type,pos,rot,width}     state.furniture: {type,cx,cy,w,d,rot}
lights / acs / scenes（设备层）        —— 不在设计层，原样留在实时侧
```

## 用法

```js
import { liveToDesign, designToLive } from '@floorplan/plan-bridge';

// 实时家庭 → 设计层
const { plan, state, warnings } = liveToDesign(liveJson, { id: 'my-home' });
registerPlan(plan);                       // 可以直接注册成户型
const s = fixState(state, 'my-home');     // 也可以直接当编辑初值

// 设计层 → 实时家庭（带上一份原始户型，设备层原样带回）
const { plan: back, warnings: w } = designToLive({ plan, state: s }, { base: liveJson });
```

## 三条硬约定

1. **单位**：实时侧用米，设计侧用毫米，换算集中在 `src/units.mjs`。
2. **旋转要取反**：两边的 3D 家具背面都朝 −z，但设计侧是 `rotation.y = −rot`、
   实时侧是 `rotation.y = +rot`。转换时取反，否则每件家具都左右翻转。
   （设计层的 2D 用 SVG `rotate(rot)`，同样是顺时针，两者自洽。）
3. **设备层不动**：灯、空调、场景是真实世界的状态，桥只搬几何。

## 房间：矩形 ↔ 多边形

实时侧的房间是「矩形 + 可选附属块」（`rooms[].partOf`），设计侧是多边形。
桥用网格单元做双向换算：

- 实时 → 设计：矩形的并集轮廓（L 形就是六边形）
- 设计 → 实时：多边形拆成若干矩形，第一块当主房间，其余作为 `partOf` 附属块

正交多边形是精确换算，带斜边的多边形是近似换算。

## 墙与洞口

实时侧没有墙体，墙是从房间边界切出来的。桥按同一套判定推导，但补两件事：

- 外墙 200 / 内墙 100 两种厚度
- 洞口把墙打断（设计层画门时墙要真的断开）

判定规则：被一个房间盖住 → 外墙；被两个房间盖住 → 内墙；被同一个房间的两块盖住
→ 不画墙（L 形房间自己的折角）。

洞口类型对应：`window` → 窗，`door` → 平开门，`open` → 推拉门。
实时侧没有「门往哪边开」的信息，桥按「门开向有房间的那一侧」推断，两侧都有房间时
取 id 较小的一侧 —— 保证同一份户型每次转换结果一致。

## 已知取舍

- **门的开向是推断的**，不是原始数据。实时侧的门洞只有两个端点。
- **通道口（`open`）映射成推拉门**，设计层没有「纯通道」这个概念，
  玻璃推拉门与敞开通道在 3D 里不完全一样。
- **设计层没有对应品类的家具会被跳过并写进 warnings**，绝不静默丢掉；
  反向转换时它们会按原样保留（楼梯就是这样活下来的）。
- **家具附加字段**（植物高度、餐桌椅子数…）设计层记不住，
  回写时靠「同类型同位置」从原始户型里捞回来。

## 跑测试

```bash
pnpm --filter @floorplan/plan-bridge test
```
