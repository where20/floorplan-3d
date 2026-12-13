/* ============================================================
 *  home.mjs — 户型输入归一化
 *
 *  这一层只做三件事：
 *   1. 认出手上这份东西是哪种户型；
 *   2. 统一转成设计层 { plan, state }（毫米），让 design-domain 的规则能吃；
 *   3. 算完按原样写回去 —— 实时侧写回家庭模型，设计侧写回 { plan, state }。
 *
 *  换算本身在 @floorplan/plan-bridge 里（米 ↔ mm、类型对照、旋转取反），
 *  这里不重复实现几何，只负责「形态」这一层。
 *
 *  两条不能破的约定：
 *   - 设备层（灯 / 空调 / 场景）是真实世界的状态，不参与设计，写回时原样带回；
 *   - 实时侧的家具条目还带一些设计层记不住的字段（绿植高度、楼梯进深…），
 *     写回时按类型与序号对齐捞回来，别让一次修复把绿植的高度弄丢了。
 * ============================================================ */

import { liveToDesign, designToLive } from '@floorplan/plan-bridge';

export const LIVE = 'live';
export const DESIGN = 'design';

/** 实时家庭模型（ha-house3d 的 home JSON，米） */
export const isLiveHome = input => Boolean(input && Array.isArray(input.rooms));

/** 设计层 { plan, state }（毫米） */
export const isDesignHome = input => Boolean(input && input.plan && Array.isArray(input.plan.ROOMS));

/** 设计层的默认布置：只有户型没有布置时，用户型自带的初始家具 */
export function defaultState(plan) {
  const furniture = (plan.defaultFurniture || []).map(([type, name, cx, cy, w, d, rot = 0, color], i) => ({
    id: `f${i + 1}`, type, name, cx, cy, w, d, rot, color,
  }));
  return {
    furniture,
    rooms: Object.fromEntries((plan.ROOMS || []).map(r => [r.id, { name: r.name, mat: r.mat }])),
    demolished: [],
    measures: [],
    planId: plan.meta?.id ?? 'home',
  };
}

/**
 * 任意形态 → 设计层。
 * @returns { kind, plan, state, base, warnings }
 *   base = 原来的实时家庭模型，写回时用来带过设备层与附加字段
 */
export function toDesign(input) {
  if (isDesignHome(input)) {
    const plan = input.plan;
    const state = input.state && Array.isArray(input.state.furniture) ? input.state : defaultState(plan);
    return { kind: DESIGN, plan, state, base: null, warnings: [] };
  }
  if (isLiveHome(input)) {
    const r = liveToDesign(input);
    return { kind: LIVE, plan: r.plan, state: r.state, base: input, warnings: [...r.warnings] };
  }
  throw new TypeError('户型格式不认识：需要实时家庭模型（rooms 数组）或设计层 { plan, state }');
}

/**
 * 设计层 → 原形态。
 * @returns { kind, home?, design?, warnings }
 */
export function fromDesign(design) {
  if (design.kind === LIVE) {
    const r = designToLive({ plan: design.plan, state: design.state }, { base: design.base });
    return { kind: LIVE, home: r.plan, warnings: [...design.warnings, ...r.warnings] };
  }
  return {
    kind: DESIGN,
    design: { plan: design.plan, state: design.state },
    warnings: [...design.warnings],
  };
}

/** 实时侧家具条目的标准字段：这些由桥负责写，不算「额外字段」 */
const STANDARD_KEYS = new Set(['type', 'pos', 'rot', 'width', 'size', 'color']);

/**
 * 把实时侧独有的字段捞回来（绿植高度、楼梯进深、颜色…）。
 * 按「类型 + 同类型内的序号」对齐：修复与换风格都不改家具顺序，
 * 但设计层里没有实时对应物的家具会在写回时被跳过，所以不能按总下标对齐。
 */
export function carryExtras(baseFurniture, home) {
  if (!Array.isArray(baseFurniture) || !Array.isArray(home?.furniture)) return home;
  const seen = new Map();
  for (const item of home.furniture) {
    const nth = seen.get(item.type) ?? 0;
    seen.set(item.type, nth + 1);
    const src = baseFurniture.filter(b => b.type === item.type)[nth];
    if (!src) continue;
    for (const [key, value] of Object.entries(src)) {
      if (!STANDARD_KEYS.has(key) && item[key] === undefined) item[key] = value;
    }
  }
  return home;
}

/** 户型的一行摘要，给日志与工具回执用 */
export function homeSummary(home) {
  if (!home) return null;
  if (isDesignHome(home)) {
    return {
      rooms: home.plan.ROOMS?.length ?? 0,
      furniture: home.state?.furniture?.length ?? 0,
    };
  }
  return {
    rooms: home.rooms?.length ?? 0,
    openings: home.openings?.length ?? 0,
    furniture: home.furniture?.length ?? 0,
    lights: home.lights?.length ?? 0,
    acs: home.acs?.length ?? 0,
  };
}
