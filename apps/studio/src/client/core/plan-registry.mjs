/* 户型适配器：把 @floorplan/design-domain 的户型注册表包装成编辑器可直接用的对象。
 *
 * 编辑器内部只认这个接口（meta / WALLS / WINS / DOORS / SLIDES / ROOMS / DIM_CHAINS / EXTENT），
 * 因此新增户型有三条路，都不需要改编辑器：
 *   1) 在 packages/design-domain/src/plan/ 加一个 .mjs 并 registerPlan()（推荐，可复用 defaultState）
 *   2) 往 apps/studio/data/plans/*.json 放一份（服务端会注册进 /api/plans）
 *   3) 运行时调用本模块的 registerPlan()（自定义拓展 / 第三方插件）
 */

import { PLANS, getPlan, getPlanOrDefault, listPlans, DEFAULT_PLAN_ID, registerPlan as registerDomainPlan, defaultState as domainDefaultState, fixState as domainFixState } from '@floorplan/design-domain/plan';
import { MATS, LIB, NOLABEL, typeColor, findType } from '@floorplan/design-domain/plan/library';
import { listFurnitureTypes, getFurnitureType } from './plugin.mjs';

export { MATS, LIB, NOLABEL, typeColor, findType, PLANS, getPlan, getPlanOrDefault, listPlans, DEFAULT_PLAN_ID };
export { registerDomainPlan };

/** 覆盖式注册：图片工作台对同一个 spec 反复「重新生成」时用。
 *  领域层 registerPlan() 遇到重复 id 会抛错，而这里必须让新描的房间生效，
 *  因此直接写 PLANS（与 loadRemotePlans 的写法一致），不绕过校验。 */
export function upsertPlan(definition) {
  if (!definition?.meta?.id) throw new Error('plan definition requires meta.id');
  if (!Array.isArray(definition.ROOMS) || !Array.isArray(definition.WALLS)) {
    throw new Error('plan definition requires ROOMS and WALLS');
  }
  PLANS.set(definition.meta.id, Object.freeze({ ...definition, meta: Object.freeze(definition.meta) }));
  return PLANS.get(definition.meta.id);
}

/** 把 plan 对象转成编辑器用的 getter（含 bounds 与默认状态工厂） */
export function activatePlan(id = DEFAULT_PLAN_ID) {
  const plan = getPlanOrDefault(id);
  if (!plan) throw new Error(`unknown plan: ${id}`);
  return Object.freeze({
    id: plan.meta.id,
    meta: plan.meta,
    WALLS: plan.WALLS,
    WINS: plan.WINS,
    DOORS: plan.DOORS,
    SLIDES: plan.SLIDES,
    ROOMS: plan.ROOMS,
    DIM_CHAINS: plan.DIM_CHAINS,
    ENTRY_MARK: plan.ENTRY_MARK,
    /** 视图边界：EXTENT 已给出内容范围，直接派生出 {x,y,w,h} 供 createView 使用 */
    bounds: boundsOf(plan),
    defaultState: () => domainDefaultState(plan.meta.id),
    fixState: snapshot => domainFixState(snapshot, plan.meta.id),
  });
}

export function boundsOf(plan) {
  const { x0, y0, x1, y1 } = plan.EXTENT ?? { x0: 0, y0: 0, x1: 10000, y1: 10000 };
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** 家具条目渲染元数据：内置库优先，找不到时回落到插件注册的运行时类型 */
export function furnitureMeta(type) {
  const item = findType(type);
  if (item) return { type, name: item[1], w: item[2], d: item[3], color: item[4], source: 'library' };
  const custom = getFurnitureType(type);
  if (custom) return { type, name: custom.name, w: custom.w, d: custom.d, color: custom.color, source: 'plugin' };
  return null;
}

/** 有效家具类型全集（内置 + 插件），用于家具库面板 */
export function allFurnitureTypes() {
  return [...listFurnitureTypes()].map(type => furnitureMeta(type)).filter(Boolean);
}

/** 有效「不画标签」类型集合（内置 + 插件注册），返回数组，调用方直接 .includes() */
export function noLabelTypes() {
  return [...NOLABEL, ...listFurnitureTypes().filter(t => getFurnitureType(t)?.noLabel === true)];
}

/* ============================================================
 *  远端户型（apps/studio/data/plans/*.json）
 *
 *  服务端启动时已把 JSON 户型注册进自己的 PLANS，并开放 /api/plans/:id。
 *  浏览器需要自己再注册一次——那份 Map 在服务端内存里，不会自动同步过来。
 *  拉取失败（离线 / 老服务端）不算错误：内置户型照常可用。
 * ============================================================ */
const REMOTE_CACHE_KEY = 'huxing-remote-plans-v1';

/** 客户端侧的最小校验：拦掉结构不对的响应，避免脏数据把编辑器打挂。
 *  同时做与服务端一致的 rect → poly 归一化，保证下游只面对 poly。 */
export function validateRemotePlan(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.meta?.id || !raw.meta?.name) return null;
  if (!Array.isArray(raw.WALLS) || !raw.WALLS.length) return null;
  if (!Array.isArray(raw.ROOMS) || !raw.ROOMS.length) return null;
  if (!raw.EXTENT || [raw.EXTENT.x0, raw.EXTENT.y0, raw.EXTENT.x1, raw.EXTENT.y1].some(v => typeof v !== 'number')) return null;

  const toPoly = r => {
    if (Array.isArray(r.poly) && r.poly.length >= 3) return r.poly;
    if (Array.isArray(r.rect) && r.rect.length === 4) {
      const [x0, y0, x1, y1] = r.rect;
      return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    }
    return null;
  };

  const seen = new Set();
  const rooms = [];
  for (const r of raw.ROOMS) {
    const poly = toPoly(r);
    if (typeof r.id !== 'string' || !r.id || seen.has(r.id)) return null;
    if (!poly || !r.mat) return null;
    if (poly.some(p => !Array.isArray(p) || p.length !== 2 || p.some(v => typeof v !== 'number'))) return null;
    seen.add(r.id);
    const { rect: _drop, ...rest } = r;
    rooms.push({ ...rest, poly });
  }

  return {
    ...raw,
    WINS: raw.WINS ?? [],
    DOORS: raw.DOORS ?? [],
    SLIDES: raw.SLIDES ?? [],
    DIM_CHAINS: raw.DIM_CHAINS ?? [],
    ENTRY_MARK: raw.ENTRY_MARK ?? null,
    ROOMS: rooms,
  };
}

async function fetchJson(url, { timeout = 6000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 从服务端拉取所有 JSON 户型并注册进本地 PLANS。
 * 返回 { registered:[id], skipped:[{id,reason}] }；网络失败时返回 { registered:[], failed:true }。
 * 不会重复注册（已被内置 / 本地注册过的 id 直接跳过）。
 */
export async function loadRemotePlans({ fetchImpl = fetch, baseUrl = '' } = {}) {
  const doFetch = (u, o) => (fetchImpl === fetch ? fetchJson(u, o) : Promise.resolve(fetchImpl(u, o)).then(async r => {
    if (!r.ok) throw new Error(`${u} -> HTTP ${r.status}`);
    return r.json();
  }));

  let listing;
  try {
    const data = await doFetch(`${baseUrl}/api/plans`);
    listing = data?.plans ?? [];
  } catch (error) {
    return { registered: [], skipped: [], failed: true, error: error.message };
  }

  const registered = [];
  const skipped = [];

  for (const entry of listing) {
    const id = entry?.id;
    if (!id) { skipped.push({ id: null, reason: 'missing id' }); continue; }
    if (PLANS.has(id)) continue;                       // 内置户型已在本地
    try {
      const { plan } = await doFetch(`${baseUrl}/api/plans/${encodeURIComponent(id)}`);
      const valid = validateRemotePlan(plan);
      if (!valid) { skipped.push({ id, reason: 'invalid payload' }); continue; }
      PLANS.set(id, Object.freeze({ ...valid, meta: Object.freeze(valid.meta) }));
      registered.push(id);
    } catch (error) {
      skipped.push({ id, reason: error.message });
    }
  }

  if (registered.length) {
    try { localStorage.setItem(REMOTE_CACHE_KEY, JSON.stringify(registered)); } catch { /* 隐私模式忽略 */ }
  }
  return { registered, skipped, failed: false };
}

/** 上次成功拉取到的远端户型 id（仅用于诊断 / UI 提示） */
export function remotePlanCache() {
  try {
    const raw = localStorage.getItem(REMOTE_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return [] }
}
