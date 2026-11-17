/* 插件注册表：运行时扩展户型 / 材料 / 家具类型，无需改核心代码。
 *
 * 设计目标（对应「后续可迭代维护 · 自定义拓展」）：
 *   1. 家具类型：registerFurnitureType({type, name, w, d, color, cat, svg, build3d})
 *      —— 2D 图例给 svg 字符串（或函数），3D 模型给 three 的 builder 函数。
 *   2. 材料：registerMaterial({id, name, price, sw})
 *   3. 户型：registerPlan()（来自 @floorplan/design-domain/plan，本模块只做前端转发）
 *   4. 面板：registerPanelSlot() / registerToolbarButton() —— 往 UI 挂自定义入口
 *
 * 所有注册都是纯内存，刷新即失效；要持久化请在外部把注册逻辑写进自己的模块再 import。
 * 本模块不依赖任何 DOM，便于 Node 端测试。
 */

const listeners = new Set();
const furnitureTypes = new Map();
const materials = new Map();

export function registerFurnitureType(def) {
  const { type } = def ?? {};
  if (!type) throw new TypeError('furniture type requires a `type` id');
  if (furnitureTypes.has(type)) {
    throw new Error(`furniture type "${type}" is already registered`);
  }
  if (def.build3d && def.parts) {
    throw new TypeError(`furniture type "${type}" 只能二选一：build3d（写代码）或 parts（写零件程序）`);
  }
  furnitureTypes.set(type, Object.freeze({
    name: def.name ?? type,
    w: def.w ?? 1000,
    d: def.d ?? 600,
    color: def.color ?? '#eee',
    cat: def.cat ?? '自定义',
    noLabel: def.noLabel === true,        // true = 2D 上不画名称标签（默认要画）
    svg: def.svg ?? null,                 // (w,d,color) => SVG 片段
    build3d: def.build3d ?? null,         // (THREE, mats, item) => Object3D
    /* 零件程序（core/parts-spec.mjs）：声明式写法，比 build3d 短得多，
     * LLM 能整段写出来。有 parts 时 3D 走 view3d/parts.mjs，build3d 不参与。 */
    parts: def.parts ? Object.freeze({ ...def.parts }) : null,
    /* 尺寸可变的零件程序：摆进去时按实际 w/d 求值一次，
     * 一份 spec 就能做出 1.8 m / 1.5 m 两张床。 */
    parametric: def.parametric === true,
  }));
  emit('furniture-type', type);
  return furnitureTypes.get(type);
}

export function registerMaterial(def) {
  const { id } = def ?? {};
  if (!id) throw new TypeError('material requires an `id`');
  materials.set(id, Object.freeze({ name: def.name ?? id, price: def.price ?? 0, sw: def.sw ?? '#eee' }));
  emit('material', id);
  return materials.get(id);
}

export const getFurnitureType = type => furnitureTypes.get(type) ?? null;
export const getMaterial = id => materials.get(id) ?? null;
export const listFurnitureTypes = () => [...furnitureTypes.keys()];
export const listMaterials = () => [...materials.keys()];

export function onPluginEvent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(type, detail) {
  for (const fn of listeners) {
    try { fn({ type, detail }); } catch (error) { console.error('[plugin]', error); }
  }
}

export function resetPlugins() {
  furnitureTypes.clear();
  materials.clear();
}
