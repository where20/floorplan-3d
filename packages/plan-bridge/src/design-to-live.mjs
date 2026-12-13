/* 设计领域层 → 实时家庭模型。
 *
 * 输入 { plan, state }（毫米），输出 ha-house3d 那份家庭 JSON（米）。
 *
 * 关键约定：
 *   - 房间：设计层的多边形拆成若干矩形，第一块当主房间，其余作为 partOf 附属块
 *     （实时侧的主房间矩形会被它所有附属块的并集外接矩形取代，拆开写即可还原）
 *   - 旋转：设计侧 rotation.y = −rot，实时侧 = +rot → 取反
 *   - 设备层（灯 / 空调 / 场景）原样带回，桥不碰真实世界的状态
 *   - 设计层没有的家具品类（如楼梯）在实时侧原样保留，不会因为来回一趟就消失
 */

import { liveType, floorOf, designType } from './aliases.mjs';
import { footprintOf, footprintFromWidth, liveWidthFor } from './footprint.mjs';
import { decomposePoly, isRectPoly } from './geometry.mjs';
import { openingsToLive } from './openings.mjs';
import { toM, normDeg } from './units.mjs';

const EXTRA_KEYS = new Set(['type', 'pos', 'rot', 'width', 'size', 'color']);

/** 实时家具条目上设计层记不住的附加字段（植物高度、餐桌椅子数…） */
function extrasOf(item) {
  const out = {};
  for (const [k, v] of Object.entries(item || {})) if (!EXTRA_KEYS.has(k)) out[k] = v;
  return out;
}

/** 在原始户型里找同类型同位置的那件，把附加字段捞回来 */
function matchBase(baseFurniture, type, pos) {
  return (baseFurniture || []).find(f => f.type === type && Array.isArray(f.pos)
    && Math.abs(f.pos[0] - pos[0]) < 0.001 && Math.abs(f.pos[1] - pos[1]) < 0.001);
}

/**
 * 设计层户型 + 布置 → 实时家庭模型
 * @param input   { plan, state }（plan 可省，state 可省）
 * @param options { base? }  base = 原来的实时家庭 JSON，用来带过设备层与附加字段
 * @returns { plan, warnings }
 */
export function designToLive(input = {}, options = {}) {
  const plan = input.plan || {};
  const state = input.state || null;
  const base = options.base || null;
  const warnings = [];

  /* ---- 房间 ---- */
  const rooms = [];
  (plan.ROOMS || []).forEach((room, i) => {
    const rects = decomposePoly(room.poly || []);
    if (!rects.length) {
      warnings.push(`房间「${room.id || i + 1}」形状无法拆成矩形，已跳过`);
      return;
    }
    /* 主房间取最大的一块，其余作为附属块：实时侧主房间的矩形会被所有块的并集取代 */
    const sorted = [...rects].sort((a, b) => b.w * b.d - a.w * a.d);
    const main = sorted[0];
    const id = String(room.id || `room-${i + 1}`);
    const mat = state?.rooms?.[id]?.mat || room.mat;
    const floor = floorOf(mat);
    rooms.push({
      id,
      name: state?.rooms?.[id]?.name || room.name || id,
      rect: [toM(main.x), toM(main.y), toM(main.w), toM(main.d)],
      floor,
    });
    sorted.slice(1).forEach((r, n) => {
      rooms.push({
        id: `${id}-${n + 1}`,
        partOf: id,
        rect: [toM(r.x), toM(r.y), toM(r.w), toM(r.d)],
        floor,
      });
    });
  });

  /* ---- 洞口 ---- */
  const openings = openingsToLive(plan.WINS || [], plan.DOORS || [], plan.SLIDES || [])
    .map(o => ({
      type: o.type,
      from: [toM(o.from[0]), toM(o.from[1])],
      to: [toM(o.to[0]), toM(o.to[1])],
    }));

  /* ---- 家具 ---- */
  const src = state?.furniture?.length
    ? state.furniture
    : (plan.defaultFurniture || []).map(([type, name, cx, cy, w, d, rot = 0, color]) => ({ type, name, cx, cy, w, d, rot, color }));

  const furniture = [];
  const usedBase = new Set();
  src.forEach((item, i) => {
    const type = liveType(item.type);
    if (!type) {
      warnings.push(`家具 #${i + 1}（${item.type}）在实时侧没有 3D 模型，已跳过`);
      return;
    }
    const def = footprintOf(type);
    const width = liveWidthFor(type, item.w);
    const nominal = footprintFromWidth(type, width);
    const changed = Math.abs(nominal[0] * 1000 - item.w) > 1 || Math.abs(nominal[1] * 1000 - item.d) > 1;
    const out = {
      type,
      pos: [toM(item.cx), toM(item.cy)],
      rot: normDeg(-(item.rot || 0)),          // 两边旋转方向相反 → 取反
    };
    /* 占地与标称宽度无关的家具（地毯、绿植、马桶…）实时侧根本不读 width，别写进去 */
    if (!def.sizeOnly && !def.fixed) out.width = width;   // liveWidthFor 给的已经是米
    if (changed) out.size = [toM(item.w), toM(item.d)];
    if (item.color) out.color = item.color;

    const baseItem = matchBase(base?.furniture, type, out.pos);
    if (baseItem) {
      usedBase.add(baseItem);
      Object.assign(out, extrasOf(baseItem));
      out.color = baseItem.color || out.color;   // 原始配色优先
    }
    furniture.push(out);
  });

  /* 设计层没有的品类（楼梯等）在实时侧原样保留 */
  if (base?.furniture) {
    for (const f of base.furniture) {
      if (usedBase.has(f)) continue;
      if (designType(f.type)) continue;    // 有对应品类的已经被重写
      furniture.push({ ...f });
      warnings.push(`家具「${f.type}」在设计层没有对应品类，按原样保留`);
    }
  }

  /* ---- 设备层原样带回 ---- */
  const out = {
    version: base?.version ?? 1,
    name: base?.name ?? plan.meta?.name ?? '我的家',
    wallHeight: base?.wallHeight ?? 2.6,
    interiorWallHeight: base?.interiorWallHeight ?? 1.25,
    camera: base?.camera ?? { azimuth: 34, elevation: 47 },
    outdoorTemp: base?.outdoorTemp ?? 24,
    north: base?.north ?? 0,
    rooms,
    openings,
    furniture,
    lights: base?.lights ?? [],
    acs: base?.acs ?? [],
    scenes: base?.scenes ?? [],
  };
  if (base?.levels) out.levels = base.levels;
  if (base?.outdoorTemp !== undefined) out.outdoorTemp = base.outdoorTemp;

  return { plan: out, warnings };
}

/** 实时类型在设计层有没有对应品类 */
function liveTypeOfDesignType(liveTypeName) {
  return designType(liveTypeName);
}

/** 便捷版：只做往返对比用 */
export function liveFurnitureSummary(live) {
  const types = new Map();
  for (const f of live.furniture || []) types.set(f.type, (types.get(f.type) || 0) + 1);
  return [...types].map(([type, count]) => ({ type, count }));
}
