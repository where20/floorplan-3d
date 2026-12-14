/* ============================================================
 *  live-home.mjs — 把真实家庭拉进工作台（浏览器侧）
 *
 *  服务端 /api/live-home 已经把家庭看板那个家转成设计层了（米 → mm，
 *  房间 / 墙 / 门窗 / 家具全在），这里只负责把它注册进编辑器并切过去。
 *
 *  为什么值得做：
 *    家庭看板那边是这个家「现在什么样」，工作台这边是「它该是什么样」。
 *    两边是同一套家具模型、同一套换算（plan-bridge），所以在工作台里改完，
 *    导出的就是那个家能直接用的方案 —— 不是两套东西。
 * ============================================================ */

/**
 * 拉真实家庭。
 * @returns { ok, source, plan, state, devices, warnings, summary }
 */
export async function fetchLiveHome({ fetchImpl = fetch, baseUrl = '' } = {}) {
  const res = await fetchImpl(`${baseUrl}/api/live-home`, {
    headers: { accept: 'application/json' },
  });
  let data = null;
  try { data = await res.json(); } catch { /* 服务端没回 JSON */ }
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  if (!data?.ok) throw new Error(data?.error || '读不到真实家庭');
  return data;
}

/**
 * 真实户型在注册表里的 id。
 * 户型的 meta.id 是从名字推的，中文名推出来可能是空的（「家」→ 空），
 * 所以这里自己起一个，并保证不和已有户型撞。
 */
export function livePlanId(isTaken = () => false, base = 'live-home') {
  let id = base;
  let n = 2;
  while (isTaken(id)) id = `${base}-${n++}`;
  return id;
}

/** 自动载入时真家用的固定 id。
 *
 * 手动导入用现算的 id（live-home / live-home-2…），因为同一个页面里可能
 * 同时留着好几份导入记录；启动时自动载入则要一个**稳定**的 id ——
 * 否则每刷新一次就多注册一份「真家」，户型切换器越滚越长。 */
export const LIVE_PLAN_ID = 'live-home';

/**
 * 启动时该怎么处理真家。
 *
 * 'import'：现在不在真家上 → 载入真家（几何 + 布置全换成服务端那份）
 * 'keep'  ：用户上次就是在真家上做的 → **别覆盖他的改动**，只把标识同步过来
 *
 * @param currentPlanId 现在打开的户型 id
 * @param liveId        真家的 id
 * @param knownLiveIds  还记得的真家 id（老版本导入时用的是现算的 id，
 *                      比如 live-home-2，也要认得出那是真家）
 */
export function resolveStartupPlan(currentPlanId, liveId = LIVE_PLAN_ID, knownLiveIds = []) {
  if (!currentPlanId) return 'import';
  if (currentPlanId === liveId) return 'keep';
  if (knownLiveIds.includes(currentPlanId)) return 'keep';
  return 'import';
}

/**
 * 把服务端给的那份注册进编辑器并切过去。
 * @param payload  fetchLiveHome() 的返回值
 * @param hooks    { upsertPlan, switchPlan, replace, isTaken, id, keepState }
 * @returns { id, summary }
 */
export function importLiveHome(payload, hooks = {}) {
  const { upsertPlan, switchPlan, replace, isTaken, id: fixedId, keepState = false } = hooks;
  const plan = payload?.plan;
  if (!plan?.ROOMS?.length) throw new Error('真实户型里没有房间');
  if (!upsertPlan || !switchPlan) throw new Error('缺少注册器');

  const id = fixedId || livePlanId(isTaken);
  const name = payload.summary?.name || plan.meta?.name || '真实家庭';
  upsertPlan({ ...plan, meta: { ...plan.meta, id, name } });
  switchPlan(id, { force: true });
  /* 服务端给的 state 才是这个家真正的布置（地面材料、房间名），
     只切户型会退回默认布置，所以再整份替换一次。
     keepState：用户自己在这个家上改过，别用服务端的覆盖他的。 */
  if (payload.state && replace && !keepState) replace(payload.state);
  return { id, summary: payload.summary ?? null, name };
}

/** 设备状态一句话（页面上的提示用） */
export function deviceLine(devices) {
  if (!devices) return '';
  const { lights = [], acs = [], scene = null } = devices;
  const lit = lights.filter(l => l.on).length;
  const cold = acs.filter(a => a.on).length;
  const parts = [];
  if (lights.length) parts.push(`${lit}/${lights.length} 盏灯亮着`);
  if (acs.length) parts.push(`${cold}/${acs.length} 台空调开着`);
  if (scene) parts.push(`场景「${scene}」`);
  return parts.join(' · ');
}

/**
 * 把当前设计写回真实家庭。
 *
 * 写回的是**设计层**（毫米），服务端用 plan-bridge 转回实时家庭模型（米），
 * 设备层（灯 / 空调 / 场景）原样带回。看板那边盯着那个文件，会自动刷新。
 *
 * @param plan   当前户型（设计层几何）
 * @param state  当前布置
 */
export async function pushLiveHome({ plan, state, fetchImpl = fetch, baseUrl = '' } = {}) {
  if (!plan?.ROOMS?.length) throw new Error('当前没有可写回的户型');
  const body = {
    plan: {
      meta: plan.meta ?? { id: 'live-home', name: '真实家庭' },
      ROOMS: plan.ROOMS,
      WALLS: plan.WALLS ?? [],
      WINS: plan.WINS ?? [],
      DOORS: plan.DOORS ?? [],
      SLIDES: plan.SLIDES ?? [],
    },
    state: state ?? null,
  };
  const res = await fetchImpl(`${baseUrl}/api/live-home`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch { /* 服务端没回 JSON */ }
  if (!res.ok || !data?.ok) throw new Error(data?.error || `写回失败：HTTP ${res.status}`);
  return data;
}
