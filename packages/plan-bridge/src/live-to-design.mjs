/* 实时家庭模型 → 设计领域层。
 *
 * 输入是 ha-house3d 那份「家庭」JSON（米），输出是设计领域层的一对
 * { plan, state }：plan 可以直接 registerPlan()，state 是可编辑的初始布置。
 *
 * 三件必须说清楚的事：
 *
 * 1) 单位：实时侧用米，设计侧用毫米。所有长度 ×1000。
 *
 * 2) 旋转：两边的 3D 家具背面都朝 −z，但旋转方向相反——
 *    实时侧 rotation.y = +rot，设计侧 rotation.y = −rot。
 *    所以两边互为相反数，转换时必须取反，否则每件家具都左右翻转。
 *
 * 3) 设备层原样不动：灯、空调、场景是真实世界的状态，不属于「设计」，
 *    桥只搬几何（房间 / 墙 / 洞口 / 家具），设备留在实时侧那一份里。
 */

import { typeColor, LIB } from '@floorplan/design-domain/plan/library';
import { dimChainsFromRooms } from '@floorplan/design-domain/photo-plan';
import { designType, matOf } from './aliases.mjs';
import { footprintOfItem } from './footprint.mjs';
import { unionOutline, centroidOf, polyArea } from './geometry.mjs';
import { wallsFromParts } from './walls.mjs';
import { openingsToDesign } from './openings.mjs';
import { toMM, normDeg } from './units.mjs';

const EXTENT_PAD = 900;                 // 与设计领域层一致：给尺寸标注留白
const slug = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home';

/** 家具库里的中文名：同一个类型有多条时，取宽度最接近的那条
 *  （1.5 m 的床该叫「双人床 1.5m」，而不是列表里的第一条「双人床 1.8m」）。 */
function libNameFor(type, widthMm) {
  const all = LIB.flatMap(g => g.items).filter(i => i[0] === type);
  if (!all.length) return null;
  if (all.length === 1 || !Number.isFinite(widthMm)) return all[0][1];
  let best = all[0], bestGap = Infinity;
  for (const item of all) {
    const gap = Math.abs(item[2] - widthMm);
    if (gap < bestGap) { bestGap = gap; best = item; }
  }
  return bestGap <= 200 ? best[1] : all[0][1];
}

/** 实时侧的房间（含附属块）→ 按主房间分组 */function groupRooms(liveRooms) {
  const mains = liveRooms.filter(r => !r.partOf);
  const byId = new Map(mains.map(r => [r.id, r]));
  const groups = [];
  for (const main of mains) {
    const parts = liveRooms.filter(r => r.id === main.id || r.partOf === main.id);
    groups.push({ main, parts });
  }
  // partOf 指向不存在的主房间：把它自己当主房间，别整条丢掉
  for (const r of liveRooms) {
    if (!r.partOf || byId.has(r.partOf)) continue;
    groups.push({ main: r, parts: [r] });
  }
  return groups;
}

/**
 * 实时家庭模型 → 设计层户型 + 布置
 * @param live    ha-house3d 的家庭 JSON（米）
 * @param options { id?, name?, scale? }
 * @returns { plan, state, warnings }
 */
export function liveToDesign(live, options = {}) {
  const warnings = [];
  const raw = live && typeof live === 'object' ? live : {};
  const ground = raw.levels?.[0]?.id ?? 'main';
  const onGround = (item, what) => {
    if (item.level != null && item.level !== ground) {
      warnings.push(`${what} 在「${item.level}」层，设计层目前只有一层，已跳过`);
      return false;
    }
    return true;
  };

  /* ---- 房间 ---- */
  const rooms = [];
  const parts = [];
  const usedIds = new Set();
  for (const { main, parts: rawParts } of groupRooms(raw.rooms || [])) {
    const rects = rawParts
      .filter(r => Array.isArray(r.rect) && r.rect.length === 4 && r.rect.every(Number.isFinite))
      .map(r => ({ x: toMM(r.rect[0]), y: toMM(r.rect[1]), w: toMM(r.rect[2]), d: toMM(r.rect[3]) }))
      .filter(r => r.w > 0 && r.d > 0);
    if (!rects.length) {
      warnings.push(`房间「${main.id}」没有有效矩形，已跳过`);
      continue;
    }
    let id = String(main.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `room-${rooms.length + 1}`;
    while (usedIds.has(id)) id = `${id}-x`;
    usedIds.add(id);
    const poly = unionOutline(rects);
    if (!poly.length) continue;
    const mat = matOf(main.floor);
    rooms.push({
      id,
      name: String(main.name || id).slice(0, 40),
      poly,
      mat,
      at: centroidOf(poly).map(v => Math.round(v)),
    });
    for (const r of rects) parts.push({ id, name: String(main.name || id), ...r });
  }

  /* ---- 墙 + 洞口 ---- */
  const openings = (raw.openings || [])
    .filter(o => Array.isArray(o.from) && Array.isArray(o.to) && o.from.length === 2 && o.to.length === 2)
    .filter(o => onGround(o, '洞口'))
    .map(o => ({
      type: o.type || 'door',
      from: [toMM(o.from[0]), toMM(o.from[1])],
      to: [toMM(o.to[0]), toMM(o.to[1])],
    }));
  const { walls, openingWalls, orphans } = wallsFromParts(parts, openings);
  for (const i of orphans) warnings.push(`洞口 #${i + 1} 不在任何墙线上，已跳过`);

  const opened = openingsToDesign(openings, openingWalls, parts);
  warnings.push(...opened.warnings);

  /* ---- 家具 ---- */
  const furniture = [];
  (raw.furniture || []).forEach((item, i) => {
    if (!onGround(item, `家具 #${i + 1}`)) return;
    const type = designType(item.type);
    if (!type) {
      warnings.push(`家具 #${i + 1}（${item.type}）在设计层没有对应品类，已跳过`);
      return;
    }
    if (!Array.isArray(item.pos) || item.pos.length !== 2) {
      warnings.push(`家具 #${i + 1}（${item.type}）没有位置，已跳过`);
      return;
    }
    const [w, d] = footprintOfItem(item);
    furniture.push({
      id: `f${furniture.length + 1}`,
      type,
      name: libNameFor(type, toMM(w)) || item.type,
      cx: toMM(item.pos[0]),
      cy: toMM(item.pos[1]),
      w: toMM(w),
      d: toMM(d),
      rot: normDeg(-(item.rot || 0)),       // 两边旋转方向相反 → 取反
      color: item.color || typeColor(type),
    });
  });

  /* ---- 户型定义 ---- */
  const id = options.id || slug(raw.name || 'home');
  const meta = {
    id,
    name: options.name || String(raw.name || '我的家').slice(0, 40),
    subtitle: '由实时家庭模型导入',
    scale: options.scale || 60,
  };
  const extent = rooms.length
    ? {
      x0: Math.min(...rooms.flatMap(r => r.poly.map(p => p[0]))) - EXTENT_PAD,
      y0: Math.min(...rooms.flatMap(r => r.poly.map(p => p[1]))) - EXTENT_PAD,
      x1: Math.max(...rooms.flatMap(r => r.poly.map(p => p[0]))) + EXTENT_PAD,
      y1: Math.max(...rooms.flatMap(r => r.poly.map(p => p[1]))) + EXTENT_PAD,
    }
    : { x0: 0, y0: 0, x1: 1000, y1: 1000 };

  const plan = {
    meta,
    ROOMS: rooms,
    WALLS: walls,
    WINS: opened.WINS,
    DOORS: opened.DOORS,
    SLIDES: opened.SLIDES,
    DIM_CHAINS: rooms.length ? dimChainsFromRooms(rooms, extent) : [],
    EXTENT: extent,
    defaultFurniture: furniture.map(f => [f.type, f.name, f.cx, f.cy, f.w, f.d, f.rot, f.color]),
  };

  const state = {
    furniture,
    rooms: Object.fromEntries(rooms.map(r => [r.id, { name: r.name, mat: r.mat }])),
    demolished: [],
    measures: [],
    planId: id,
  };

  return { plan, state, warnings };
}

/** 转换结果里的一句话摘要，给日志和 CLI 用 */
export function bridgeSummary(result) {
  const { plan, state, warnings = [] } = result;
  const areaM2 = plan.ROOMS.reduce((sum, r) => sum + polyArea(r.poly), 0) / 1e6;
  return {
    id: plan.meta.id,
    rooms: plan.ROOMS.length,
    walls: plan.WALLS.length,
    doors: plan.DOORS.length,
    windows: plan.WINS.length,
    slides: plan.SLIDES.length,
    furniture: state.furniture.length,
    areaM2: Math.round(areaM2 * 100) / 100,
    warnings: warnings.length,
  };
}
