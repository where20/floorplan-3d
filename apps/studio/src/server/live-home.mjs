/* ============================================================
 *  live-home.mjs — 读真实家庭（服务端）
 *
 *  「真实家庭」指的是家庭看板那边那个家：一份实时家庭模型 JSON（米），
 *  外加一份设备状态（灯 / 空调 / 场景）。
 *
 *  工作台这边是设计层（毫米），两边不是一套 schema —— 换算走
 *  @floorplan/plan-bridge，与看板、工作台、Agent 用的是同一份转换。
 *
 *  为什么在工作台里要能读它：
 *    设计工作台画的图，最后要落回那个真的家。能在工作台里直接打开
 *    真实户型（房间、门窗、家具都是实的），改完再写回去，才叫「同一个家」。
 *
 *  路径：
 *    户型  FLOORPLAN_LIVE_HOME 环境变量，默认 ~/.house3d/plan.json
 *    状态  户型同目录下的 state.json（家庭看板 / Agent 接入层写在那儿）
 * ============================================================ */

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { liveToDesign, designToLive, bridgeSummary } from '@floorplan/plan-bridge';

/** 真实户型文件在哪 */
export function liveHomePath(env = process.env) {
  const custom = env.FLOORPLAN_LIVE_HOME;
  if (custom && String(custom).trim()) return path.resolve(String(custom).trim());
  return path.join(os.homedir(), '.house3d', 'plan.json');
}

/** 设备状态文件：与户型同目录的 state.json */
export function statePathFor(planFile) {
  return path.join(path.dirname(planFile), 'state.json');
}

/**
 * 设备清单：定义（哪几盏灯、哪几台空调） + 当前状态（亮不亮、几度）。
 * 没有状态文件时只给定义 —— 「灯在这儿」也是有用信息。
 */
export function deviceSnapshot(home, state) {
  const lights = (home.lights || []).map(l => ({
    id: l.id, name: l.name, room: l.room, type: l.type,
    ...(state?.lights?.[l.id] ?? {}),
  }));
  const acs = (home.acs || []).map(a => ({
    id: a.id, name: a.name, room: a.room, type: a.type,
    ...(state?.acs?.[a.id] ?? {}),
  }));
  return {
    lights,
    acs,
    scenes: (home.scenes || []).map(s => ({ id: s.id, name: s.name })),
    scene: state?.scene ?? null,
  };
}

/** 设备当前状态的三个数（页面上一句话就能说清） */
export function deviceCounts(devices) {
  const on = devices.lights.filter(l => l.on).length;
  const cooling = devices.acs.filter(a => a.on).length;
  return {
    lights: devices.lights.length,
    lightsOn: on,
    acs: devices.acs.length,
    acsOn: cooling,
    scenes: devices.scenes.length,
  };
}

/**
 * 读真实家庭并转成设计层。
 * @returns { ok, source, plan, state, devices, warnings, summary, error? }
 */
export async function readLiveHome({ file, env = process.env } = {}) {
  const planFile = file || liveHomePath(env);
  let raw;
  try {
    raw = JSON.parse(await fs.readFile(planFile, 'utf8'));
  } catch (error) {
    return {
      ok: false,
      source: planFile,
      error: `读不到真实户型（${planFile}）：${error.message}`,
    };
  }
  if (!raw || !Array.isArray(raw.rooms)) {
    return { ok: false, source: planFile, error: '那不是一份实时家庭模型（没有 rooms 数组）' };
  }

  /* 设备状态：没有就只给定义，不报错 */
  let state = null;
  try {
    state = JSON.parse(await fs.readFile(statePathFor(planFile), 'utf8'));
  } catch { /* 还没有状态文件 */ }

  const { plan, state: designState, warnings } = liveToDesign(raw, { name: raw.name });
  const devices = deviceSnapshot(raw, state);

  return {
    ok: true,
    source: planFile,
    plan,
    state: designState,
    devices,
    warnings,
    summary: {
      ...bridgeSummary({ plan, state: designState, warnings }),
      name: raw.name || plan.meta.name,
      ...deviceCounts(devices),
    },
  };
}

/* ============================================================
 *  写回：把工作台里的设计变回真实家庭模型，写进那个文件
 * ============================================================ */

/** 原子写：先写临时文件再改名 —— 写一半掉电也不会留下半个 JSON */
async function writeJsonAtomic(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, file);
}

/**
 * 把设计层（毫米）写回真实家庭模型（米）。
 *
 * 两个约定：
 *   - base 用**现在这个真实家庭**当底：设备层（灯 / 空调 / 场景）与实时侧独有的
 *     字段原样带回，设计只动房间与家具；
 *   - 房间从多边形拆回矩形（L 形房间拆成主房间 + 附属块），并集与原来一致。
 *
 * @param plan   设计层户型（ROOMS / WALLS / WINS / DOORS / SLIDES）
 * @param state  设计层布置（furniture / rooms …）
 * @returns { ok, source, plan, warnings, summary }
 */
export async function writeLiveHome({ plan, state, file, env = process.env } = {}) {
  const planFile = file || liveHomePath(env);
  if (!plan?.ROOMS?.length) return { ok: false, source: planFile, error: '没有户型可写回' };

  let base = null;
  try {
    base = JSON.parse(await fs.readFile(planFile, 'utf8'));
  } catch (error) {
    return { ok: false, source: planFile, error: `读不到真实户型（${planFile}）：${error.message}` };
  }

  const { plan: livePlan, warnings } = designToLive({ plan, state }, { base });
  await writeJsonAtomic(planFile, livePlan);

  return {
    ok: true,
    source: planFile,
    plan: livePlan,
    warnings,
    summary: {
      ...bridgeSummary({ plan, state: state ?? { furniture: [] }, warnings }),
      furniture: livePlan.furniture.length,
      lights: livePlan.lights?.length ?? 0,
      acs: livePlan.acs?.length ?? 0,
    },
  };
}
