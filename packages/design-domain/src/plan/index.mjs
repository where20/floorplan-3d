import * as threeBedroom from './three-bedroom.mjs';
import { buildDefaultFurniture } from './default-furniture.mjs';
import { MATS, LIB, NOLABEL, typeColor, findType } from './library.mjs';

export { MATS, LIB, NOLABEL, typeColor, findType, buildDefaultFurniture, threeBedroom };

/* ============================================================
 *  户型注册表
 *
 *  新增一份户型（三条路，都不需要改核心代码）：
 *   1) 在本目录加一个 .mjs 并 registerPlan()        —— 可复用 JS 默认布置
 *   2) 往 apps/studio/data/plans/*.json 放一份      —— 服务端启动时自动注册
 *   3) 运行时调用 registerPlan()                     —— 自定义拓展 / 第三方插件
 *
 *  每份户型需提供：meta / WALLS / WINS / DOORS / SLIDES / ROOMS / DIM_CHAINS / EXTENT
 *  可选 defaultFurniture：[[type,name,cx,cy,w,d,rot,color], ...]（JSON 户型用它）
 * ============================================================ */
export const PLANS = new Map();

export const DEFAULT_PLAN_ID = 'three-bedroom';

export function registerPlan(definition) {
  const { meta } = definition ?? {};
  if (!meta?.id) throw new Error('plan definition requires meta.id');
  if (PLANS.has(meta.id)) throw new Error(`plan "${meta.id}" is already registered`);
  PLANS.set(meta.id, Object.freeze({ ...definition, meta: Object.freeze(meta) }));
  return PLANS.get(meta.id);
}

/** 精确查找。找不到返回 null——绝不静默回落，否则拼错 id 会被当成「用默认户型」。 */
export function getPlan(id = DEFAULT_PLAN_ID) {
  return PLANS.get(id) ?? null;
}

/** 兜底查找：显式 id 找不到时回落默认户型（仅供「必须拿到一个户型」的调用方用） */
export function getPlanOrDefault(id) {
  return getPlan(id) ?? getPlan(DEFAULT_PLAN_ID) ?? PLANS.values().next().value ?? null;
}

export function listPlans() {
  return [...PLANS.values()].map(p => ({
    ...p.meta,
    rooms: p.ROOMS.length,
    walls: p.WALLS.length,
    windows: (p.WINS ?? []).length,
  }));
}

let _seq = 1;
const makeUid = () => `f${Date.now().toString(36)}${_seq++}`;

/* 户型的默认布置，三种写法（优先级从高到低）：
 *   1) defaultFurniture: [[type,name,cx,cy,w,d,rot,color], ...]   —— 静态表，JSON 户型用它
 *   2) buildFurniture: (uid) => [ {id,type,name,cx,cy,w,d,rot,color}, ... ]  —— .mjs 户型用它
 *   3) 都没有 → 空房间
 *
 * ⚠️ 绝不在这里回落到内置三室两厅的家具：那样会把别人的户型摆成这套房子。
 */
function furnitureFor(plan) {
  const uid = makeUid;

  if (Array.isArray(plan.defaultFurniture) && plan.defaultFurniture.length) {
    return plan.defaultFurniture.map(([type, name, cx, cy, w, d, rot = 0, color]) => ({
      id: uid(), type, name, cx, cy, w, d, rot, color: color || typeColor(type),
    }));
  }

  if (typeof plan.buildFurniture === 'function') {
    const list = plan.buildFurniture(uid);
    if (!Array.isArray(list)) {
      throw new Error(`plan "${plan.meta.id}".buildFurniture must return an array`);
    }
    return list.map(f => ({
      rot: 0,
      ...f,
      id: f.id ?? uid(),
      color: f.color || typeColor(f.type),
    }));
  }

  return [];
}

export function defaultState(planId) {
  const plan = getPlanOrDefault(planId);
  if (!plan) throw new Error(`no plan registered (requested: ${planId})`);
  const rooms = {};
  plan.ROOMS.forEach(r => { rooms[r.id] = { name: r.name, mat: r.mat }; });
  return {
    furniture: furnitureFor(plan),
    rooms,
    demolished: [],
    measures: [],
    planId: plan.meta.id,
  };
}

export function fixState(snapshot, planId) {
  const d = defaultState(planId ?? snapshot?.planId);
  /* 必须逐房间合并，不能 Object.assign(d.rooms, snapshot.rooms)：
   * 那样旧快照的 rooms 会整体覆盖默认值——户型 id 不一致的项（如换户型前的
   * 旧房间）会把新户型自己的房间挤掉，导致 state.rooms 里缺 id，
   * 后续 getMetrics() 读 state.rooms[r.id].mat 直接抛错。
   * 这里以「户型的房间集合」为准：保用户的 mat，缺项回落该房间默认材料。 */
  const saved = snapshot?.rooms || {};
  const rooms = {};
  for (const r of d.rooms ? Object.keys(d.rooms) : []) {
    rooms[r] = { ...d.rooms[r], ...(saved[r] ?? {}) };
  }
  snapshot.rooms = rooms;

  snapshot.demolished = snapshot.demolished || [];
  snapshot.measures = snapshot.measures || [];
  snapshot.furniture = Array.isArray(snapshot.furniture) ? snapshot.furniture : d.furniture;
  snapshot.planId = d.planId;
  return snapshot;
}

registerPlan(threeBedroom);
