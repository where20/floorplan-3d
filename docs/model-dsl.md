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

- 需要按家具的实际宽深 `f.w / f.d` 动态变形（例如弧形沙发随宽度调整段数）—— 不过**参数化表达式已经能覆盖大部分**，见下一节
- 需要引用贴图、材质动画、发光强度随夜景开关变化
- 需要随机细节（木纹、书脊颜色）且能接受非确定性

`build3d` 与 `parts` **二选一**，同时给会抛错（避免「改了 parts 却没生效」这种排查成本）。

## 参数化表达式（一份母版 → 多种实际尺寸）

规格里可以写**表达式**而不是死数字，家具按实际摆放的宽 / 深 / 高实时求值。
一份床母版同时派生出 1.2m 单人床和 2.2m 双人床，而不是两份文件。

### 变量

| 变量 | 含义 |
|---|---|
| `$w` | 家具实际摆放宽度（毫米），来自 `f.w` |
| `$d` | 家具实际摆放深度（毫米），来自 `f.d` |
| `$h` | 高度；缺省取 `spec.height`，也可由外部显式传入 |
| `spec.vars` | 自定义变量，值可以是数字或另一个表达式 |

⚠️ `$w` / `$d` / `$h` **不能被 `spec.vars` 覆盖** —— 它们的含义是「这件家具真实的尺寸」，
被覆盖就会出现「改了 spec 但尺寸没变」的幻觉。

### 语法

自研词法 + 递归下降解析器，**不用 `eval` / `new Function`**（spec 可能来自 LLM 或用户输入）。

```
优先级（低 → 高）：三元 cond ? a : b
                → 逻辑或 ||
                → 逻辑与 &&
                → 比较 < <= > >= == !=
                → 加减 + -
                → 乘除模 * / %
                → 一元 - !
                → 函数调用 max(…)
                → 括号 / 数字 / 变量
```

支持的运算：`+ - * / %`、括号、`&& || !`、比较、**三元表达式**。
除法是普通浮点除法；`%` 是取余。变量名必须以 `$` 开头。

**白名单函数**：`min(a,b)` `max(a,b)` `abs(a)` `floor(a)` `ceil(a)` `round(a)` `clamp(v,lo,hi)`。

- 刻意**不提供** `Math.max` 这种带命名空间的形式 —— 带点号的调用一律拒绝
- 白名单外的函数名（`eval` / `Function` / `require` / `constructor` …）直接报错
- 逗号只在**函数实参里**合法（`max(60, $w-90)` 可以，`$w,1` 会报「分隔符」）

### 为什么需要函数

光靠算术写不出「尺寸不能小于某值」。
沙发坐垫 `($w-2*$armW-40)/$seats-20` 在窄沙发（`$w=500`）下算出负数，
而展开校验只认「必须 > 0」—— 要么报一个难以定位的错，要么模型变成负尺寸的鬼影。
`max(60, …)` 一行就解决了。

```js
{ name: 'seat', shape: 'rbox', size: ['max(60, ($w-2*$armW-40)/$seats-20)', 140, 'max(60, $d-260)'], … }
```

### 可用位置

- 标量字段：`r` / `r2` / `h` / `t` / `radius` / `R` / `seg` / `count`
- 向量字段：`size` / `at` / `rot` / `a` / `b`（整个向量都可以是表达式，如 `size: ['$w', 200, 30]`）
- `profile`
- `repeat.{count, radius, step}`

### 示例

```js
const wardrobe = {
  height: 2200,
  vars: {
    boardH: 2000,
    doors: '$w>1600 ? 4 : ($w>1000 ? 3 : 2)',   // 值本身也可以是表达式
    doorW: '($w-60)/$doors-14',
  },
  parts: [
    { name: 'case',  shape: 'rbox', size: ['$w', '$boardH', 560], at: [0, '$boardH/2', 0] },
    { name: 'door',  shape: 'rbox', size: ['$doorW', '$h-230', 20],
      at: ['-$w/2+30+$doorW/2', 100, 285],
      repeat: { count: '$doors', step: ['$doorW+14', 0, 0] } },
  ],
};
```

### 三条硬规矩

1. **件数随尺寸变的零件用 `repeat.count`**，不要靠「把第二个零件的尺寸写成 0 来隐藏」——
   `expandSpec` 会直接拒绝 0 尺寸零件（`size 必须都 > 0`），而且 -60 这种合法负数
   展开校验也发现不了，模型会塌成一张纸。
2. **求值顺序**：`parametrize(spec, {w,d,h})` → `expandSpec(spec)`。跳掉第一步会得到
   「还有没求值的表达式：…（先跑 parametrize()）」的明确报错。
3. **只在真有表达式时才求值**（`usesParams(spec)`），避免无谓地改写 `spec.vars` 造成副作用。

### 件数写死是最容易漏的坑

「声明了一个会变的件数变量，却把零件写成固定的几条」—— 变量就成了摆设。

```js
/* ❌ 变量写了，零件却写死成三条 */
vars: { drawers: '$w>2000 ? 3 : 2' },
parts: [
  { name: 'front',  … },
  { name: 'front2', … },   // 2 抽屉的柜子会多出一个悬空抽屉面
  { name: 'front3', … },
]

/* ✅ 用 repeat.count 让件数真的跟着 count 变 */
vars: { drawers: '$w>2000 ? 3 : 2' },
parts: [
  { name: 'front', size: ['max(40, ($w-60)/$drawers-16)', 300, 16],
    at: ['-$w/2+30+($w-60)/$drawers/2', 140, '$d/2-6'],
    repeat: { count: '$drawers', step: ['($w-60)/$drawers', 0, 0] } },
]
```

⚠️ 展开校验**发现不了**这个问题 —— 多出来的抽屉面都是合法零件，只是数量不对。
所以仓库里有一条专门的回归测试 `test/parts-count.test.mjs`：
在 36 档尺寸（9 宽 × 4 深）网格上展开全部 34 件家具，
既查「条件变量有没有真的控制 repeat.count」，也查「有没有负尺寸零件」。

### 注册路径只能有一条

同一个 `type` 只能注册一次（`registerFurnitureType` 遇到重名会抛错，
被 catch 住就只剩一条 `already registered` 警告）。

仓库里曾经踩过这个坑：`parts-samples.mjs` 与 `parts-kit.mjs` 各写了
边几 / 落地灯 / 书架三份同名 spec，两边都注册 →
**kit 的参数化版被 samples 的写死版顶掉**，控制台只留一条看起来无害的警告，
实际上是「参数化家具在这三件上根本没生效」。

现在：`parts-kit-reg.mjs` 是**唯一**的注册路径，
`parts-samples.mjs` 只提供更细致的 2D 图例（书架的层板、落地灯的灯罩）。
回归测试锁住这一点（`test/parts-three.test.mjs`：接线后插件表正好 34 件、零警告）。

### 仓库自带的参数化套件

`apps/studio/src/client/view3d/parts-kit.mjs` 收了 **34 件** 参数化家具：
床 / 衣柜 / 餐边柜 / 鞋柜 / 沙发 / 餐桌 / 餐椅 / 冰箱 / 洗衣机 / 马桶 / 洗手台…，
每件都有默认尺寸、颜色与分类。

它是**工厂**而不是**目录** —— 内建家具已经覆盖这些品类，塞进家具库会变成纯重复。
所以它提供两个入口：

```js
import { listKitFurniture, buildParametric, parametrizeSpec } from './view3d/parts-kit.mjs';

listKitFurniture();                       // 34 条元信息（名字 / 默认尺寸 / 分类）
parametrizeSpec('dsl-bed', { w: 2200 }); // 求值后的 spec，可直接 buildParts
buildParametric('dsl-bed', { w: 2200 }); // 造一件可直接摆放的家具对象
```

同时 `view3d/parts-kit-reg.mjs` 会把它们登记进插件表（带 `parametric: true` 标记），
所以在家具抽屉里能直接看到、摆放、导出。

## 相关文件

| 文件 | 职责 |
|---|---|
| `apps/studio/src/client/core/parts-spec.mjs` | 校验 / 展开 / 指纹（纯函数，可单测） |
| `apps/studio/src/client/core/parts-param.mjs` | 安全表达式求值（无 eval，可单测） |
| `apps/studio/src/client/view3d/parts.mjs` | spec → `THREE.Group`（依赖 kit） |
| `apps/studio/src/client/view3d/parts-samples.mjs` | 三件示例家具（边几 / 落地灯 / 书架） |
| `apps/studio/src/client/view3d/parts-kit.mjs` | 34 件参数化套件 + 工厂层 |
| `apps/studio/src/client/view3d/parts-kit-reg.mjs` | 把套件登记进插件表（唯一注册路径） |
| `apps/studio/src/client/view3d/parts-samples.mjs` | 三件样例的精细 2D 图例（不再自己注册） |
| `apps/studio/test/parts-three.test.mjs` | 在**真实 three.js** 里验证 34 件（Node loader hook 解析裸名 `three`） |
| `apps/studio/test/parts-count.test.mjs` | 件数扫描：36 档尺寸网格 × 34 件，查写死件数与负尺寸 |

| `apps/studio/test/parts-spec.test.mjs` | 展开 / 校验 / 指纹的用例 |
