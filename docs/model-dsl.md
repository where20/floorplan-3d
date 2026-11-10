# 家具零件程序（Parts DSL）

一件家具可以写成一份 **JSON**，而不是一段 three.js 代码。这份 JSON 叫「零件程序」：
几个有名字的零件，加上它们怎么摆。写完之后 3D 场景、家具库、模型导出全都自动支持。

```js
FloorplanCore.plugins.registerFurnitureType({
  type: 'my-stool', name: '圆凳', w: 380, d: 380, color: '#b98f66', cat: '自定义',
  parts: {
    material: '#b98f66',
    parts: [
      { name: 'seat', shape: 'cyl', r: 190, h: 42, at: [0, 390, 0] },
      { name: 'leg',  shape: 'cyl', r: 16, r2: 22, h: 390, at: [0, 0, 0], repeat: { count: 4, radius: 120 } },
      { name: 'ring', shape: 'ring', R: 130, r: 8, at: [0, 160, 0] },
    ],
  },
});
```

为什么值得这么写（参考 sand3d 的「图形即短程序」）：

| | 写 `build3d` 代码 | 写 `parts` |
|---|---|---|
| 长度 | 几十行 three.js | 十几行 JSON |
| 谁都能改 | 要懂 THREE API | 改数字即可 |
| LLM 能写 | 容易写错 API | 一份 spec 就是提示词 |
| 确定性 | 靠自觉（随机 / 状态） | 同一 spec 永远同一几何 |
| 单测 | 要跑浏览器 | `expandSpec()` 在 Node 里直接测 |

## 坐标与单位

- **单位 mm**，构建层统一换成米（1 单位 = 1 m）
- **原点 = 家具中心底面**，**背面朝 -z**（与内建家具、2D 图例一致）
- `at` 是零件的**底面中心**：`at:[0,720,0]` 就是「底面离地 720」，
  圆盒 / 圆柱 / 旋转体都按包围盒底部对齐，不需要自己算 `h/2`
- `rot` 是角度（度），绕零件自身原点转

## 八个形状

| shape | 必填 | 说明 |
|---|---|---|
| `box` | `size:[w,h,d]` | 方盒 |
| `rbox` | `size:[w,h,d]` | 圆角盒，`radius`（默认 8） |
| `cyl` | `r`, `h` | 圆柱；`r` 是**底**半径，`r2` 是顶半径（默认同 `r`），`seg` 默认 28 |
| `lathe` | `profile:[[r,y],…]` | 旋转体（灯罩、花瓶、盘），从下往上给半径，`seg` 默认 40 |
| `rod` | `a:[x,y,z]`, `b:[x,y,z]`, `r0` | 两点之间的圆杆（斜撑、椅腿），`r1` 是 b 端半径 |
| `blob` | `r`（数或 `[rx,ry,rz]`） | 椭球（靠垫、坐垫） |
| `ring` | `R`, `r` | 水平圆环（脚圈、把手） |
| `shell` | `size:[w,d]`, `h`, `t` | 中空圆角框（浴缸、水槽沿），`t` 壁厚，`radius` 圆角 |

## 摆法与复制

```js
{ name:'leg', shape:'cyl', r:16, h:720, at:[-380,0,-160], mirror:'xz' }
```

- `at`：位置（mm），规则同上
- `rot: [rx, ry, rz]`：角度
- `repeat: { count, step:[dx,dy,dz] }`：线性阵列（层板、抽屉）
- `repeat: { count, radius }`：绕 `at` 圆周均布，第 0 个在 **+x** 方向
- `mirror: 'x' | 'z' | 'xz'`：把位置按轴镜像再复制一份（**不做负缩放**，
  导出时法线不会翻；落在轴上的零件不会重复）
- `parts:[…]`（在零件里再写 `parts`）：组，只继承 `at` / `rot` / `material`，
  本身不产生几何；组名会成为零件名的前缀（`drawer.front`）
- `material`：`'#b98f66'` 或 `{ color, roughness, metalness, side }`；
  零件自己的材质优先于组 / spec 的默认材质

## 校验与指纹

```js
import { validateSpec, expandSpec, fingerprint, specSummary } from '/src/client/core/parts-spec.mjs';

validateSpec(spec);   // [] = 合法；否则给出中文错误，例如 "parts[1] (leg).h 必须 > 0"
expandSpec(spec);     // 展开成扁平零件列表（repeat / mirror / 组都解开）
fingerprint(spec);    // 8 位指纹，用于缓存、去重、断言「同一 spec 同一几何」
specSummary(spec);    // { parts, shapes, names, fingerprint }
```

这些函数**不 import three**，所以在 Node 里直接单测（`apps/studio/test/parts-spec.test.mjs`）。

## 完整示例：书架

```js
const bookShelf = {
  material: '#9a7355',
  parts: [
    { name: 'side',  shape: 'box', size: [26, 1800, 320], at: [-437, 0, 0], mirror: 'x' },
    { name: 'back',  shape: 'box', size: [900, 1800, 10], at: [0, 0, -155], material: { color: '#8a664a', roughness: 0.7 } },
    { name: 'board', shape: 'box', size: [848, 20, 300], at: [0, 12, 0], repeat: { count: 6, step: [0, 340, 0] } },
    { name: 'kick',  shape: 'box', size: [848, 60, 18], at: [0, 0, 140] },
  ],
};
```

仓库里的 `view3d/parts-samples.mjs` 还有边几、落地灯两份，都是可以直接改的模板。

## 什么时候还是得写代码

`parts` 只描述静态几何。这些情况继续用 `build3d(f, ctx)`：

- 需要按家具的实际宽深 `f.w / f.d` 动态变形（例如弧形沙发随宽度调整段数）
- 需要引用贴图、材质动画、发光强度随夜景开关变化
- 需要随机细节（木纹、书脊颜色）且能接受非确定性

`build3d` 与 `parts` **二选一**，同时给会抛错（避免「改了 parts 却没生效」这种排查成本）。

## 相关文件

| 文件 | 职责 |
|---|---|
| `apps/studio/src/client/core/parts-spec.mjs` | 校验 / 展开 / 指纹（纯函数，可单测） |
| `apps/studio/src/client/view3d/parts.mjs` | spec → `THREE.Group`（依赖 kit） |
| `apps/studio/src/client/view3d/parts-samples.mjs` | 三件示例家具（边几 / 落地灯 / 书架） |
| `apps/studio/test/parts-spec.test.mjs` | 展开 / 校验 / 指纹的用例 |
