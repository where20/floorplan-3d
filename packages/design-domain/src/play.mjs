/* ============================================================
 *  play.mjs — 设计玩法领域层（纯函数，零 DOM / 零第三方依赖）
 *
 *  一套规则同时服务三处，避免逻辑分叉：
 *    1) 浏览器编辑器：FloorplanCore.api.inspect / applyStyle / autoLayout / fixIssues
 *    2) 服务端：POST /api/play（Agent / Skill 无需浏览器即可驱动方案）
 *    3) CLI：skills/floorplan-studio/scripts/play.mjs 直接 import 本模块
 *
 *  输入统一为 { state, plan }：
 *    state = { furniture:[{id,type,name,cx,cy,w,d,rot,color}], rooms, demolished, measures, planId }
 *    plan  = { WALLS, WINS, DOORS, SLIDES, ROOMS, meta? }（只需这几项几何）
 *  所有函数都不修改入参，返回新对象 —— 编辑器侧因此天然可撤销。
 * ============================================================ */

import { LIB, MATS } from './plan/library.mjs';

/* ---------------- 基础几何（与 apps/studio/core/geometry.mjs 同语义，独立实现以保持零耦合） ---------------- */

const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

/** 旋转后的外接半宽 / 半高（mm） */
function halfOf(f) {
  const a = (f.rot ?? 0) * Math.PI / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return [(f.w / 2) * c + (f.d / 2) * s, (f.w / 2) * s + (f.d / 2) * c];
}

const boxOf = f => {
  const [hw, hh] = halfOf(f);
  return [f.cx - hw, f.cy - hh, f.cx + hw, f.cy + hh];
};

const expand = (r, n) => [r[0] - n, r[1] - n, r[2] + n, r[3] + n];
const centerOf = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
const areaOf = r => (r[2] - r[0]) * (r[3] - r[1]);

function overlapRect(a, b) {
  const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]);
  const x1 = Math.min(a[2], b[2]), y1 = Math.min(a[3], b[3]);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
}

function bboxOf(poly) {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** 射线法：点是否落在多边形内 */
function pointInPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function polygonArea(poly) {
  return Math.abs(poly.reduce((sum, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0)) / 2;
}

/* ---------------- 家具目录索引 ---------------- */

const CATALOG = new Map();
for (const group of LIB) {
  for (const [type, name, w, d, color] of group.items) {
    const entry = { type, name, w, d, color };
    CATALOG.set(`${type}|${name}`, entry);
    if (!CATALOG.has(`${type}|*`)) CATALOG.set(`${type}|*`, entry);   // 同名缺省取第一条
  }
}

/** 精确按 [type, name] 取尺寸，找不到再按 type 回落；完全未知返回 null */
export function catalogItem(type, name) {
  return (name && CATALOG.get(`${type}|${name}`)) || CATALOG.get(`${type}|*`) || null;
}

/* ---------------- 房间 / 家具分类 ---------------- */

/** 房间归类：只看名字与 id，新增户型无需注册即可被自动布置与换风格识别 */
export function roomKind(name = '', id = '') {
  const s = `${id} ${name}`;
  if (/厨|kitchen/i.test(s)) return 'kitchen';
  if (/卫|浴|bath|toilet|shower|wash/i.test(s)) return 'bath';
  if (/阳台|洗衣|露台|balcony|laundry|terrace/i.test(s)) return 'balcony';
  if (/卧|睡|master|kid|child|bedroom|sleep/i.test(s)) return 'bedroom';
  if (/书|办公|study|office/i.test(s)) return 'study';
  if (/客厅|起居|living|lounge/i.test(s)) return 'living';
  if (/餐|dining/i.test(s)) return 'dining';
  if (/过道|玄关|走廊|hall|entry|foyer/i.test(s)) return 'hall';
  return 'generic';
}

const GROUPS = {
  soft: new Set(['sofa', 'cornersofa', 'armchair', 'beanbag', 'rug', 'baycushion', 'crib', 'barstool']),
  wood: new Set(['bed', 'nightstand', 'wardrobe', 'dresser', 'desk', 'bookshelf', 'table', 'roundtable',
    'coffeetable', 'sidetable', 'tvstand', 'shoecab', 'cabinet', 'counter', 'island', 'chair', 'officechair',
    'piano', 'stove', 'ksink']),
  tech: new Set(['tv', 'fridge', 'aircon', 'acwall', 'dishwasher', 'ovencol', 'dryer', 'purifier',
    'washer', 'waterheater', 'floorlamp', 'treadmill']),
  ceramic: new Set(['toilet', 'vanity', 'shower', 'bathtub', 'plant']),
};

function groupOf(type) {
  for (const [group, set] of Object.entries(GROUPS)) if (set.has(type)) return group;
  return 'wood';
}

/** 可叠放到底层、不参与重叠判定的家具 */
export const UNDERLAY = new Set(['rug', 'baycushion']);

/* 嵌入式组合：水槽 / 灶台本来就是橱柜台面的一部分，不是「两件家具撞在一起」。
 * 参考真实橱柜的做法，只在 overlap 规则里豁免，挡门 / 挡窗依然照查。 */
const BUILTIN_PAIRS = new Set(['counter|ksink', 'counter|stove', 'counter|dishwasher', 'tvstand|tv']);
const isBuiltInPair = (a, b) => BUILTIN_PAIRS.has(`${a.type}|${b.type}`) || BUILTIN_PAIRS.has(`${b.type}|${a.type}`);

/** 高过窗台的柜体 / 家电：压到窗前要提醒 */
export const TALL_TYPES = new Set(['wardrobe', 'fridge', 'bookshelf', 'ovencol', 'shoecab',
  'cabinet', 'dresser', 'aircon', 'counter']);

/* ---------------- 风格 ---------------- */

/* 9 套风格：色板按家具材质分组，地面按房间用途分组。
 * 所有 mat 必须存在于 MATS，所有颜色都是普通 hex —— 2D / 3D 直接可用。 */
export const STYLES = Object.freeze([
  {
    id: 'warm', name: '原木暖居', nameEn: 'Warm Oak', swatches: ['#d8b88a', '#b88a62', '#e7dccd'],
    soft: ['#c9a98a', '#d8b88a', '#e7dccd', '#b88a62'],
    wood: ['#d8b88a', '#c9a47b', '#e2cfb4', '#b88a62'],
    tech: ['#f4f2ee', '#dfe4e8', '#c9ced3'],
    ceramic: ['#fbfaf7', '#eef1f3', '#e9e5de'],
    floors: { sleeping: 'wood', living: 'wood', wet: 'antislip', service: 'tile600' },
  },
  {
    id: 'modern', name: '清爽现代', nameEn: 'Clean Modern', swatches: ['#dfe3e1', '#4f6663', '#c9ced3'],
    soft: ['#4f6663', '#8c9b98', '#c9ced3', '#dfe3e1'],
    wood: ['#e9ece9', '#cfd8d4', '#a9b7b3', '#7d8f8a'],
    tech: ['#3d4448', '#c9ced3', '#f6f7f8'],
    ceramic: ['#ffffff', '#eef1f3', '#dfe3e1'],
    floors: { sleeping: 'tile600', living: 'tile800', wet: 'tile600', service: 'tile600' },
  },
  {
    id: 'cream', name: '柔和奶油', nameEn: 'Soft Cream', swatches: ['#ebe6dc', '#d9c3a3', '#ead8c5'],
    soft: ['#ead8c5', '#e7dccd', '#d9c3a3', '#cdbca8'],
    wood: ['#ead8c5', '#e2cfb4', '#efe6d8', '#d9c3a3'],
    tech: ['#f7f4ef', '#e9e5de', '#d9d4cb'],
    ceramic: ['#fffdfa', '#f3efe8', '#eae3d8'],
    floors: { sleeping: 'wood', living: 'marble', wet: 'tile600', service: 'tile800' },
  },
  {
    id: 'nordic', name: '北欧燕麦', nameEn: 'Nordic Oat', swatches: ['#e9e2d5', '#9fb0a4', '#c8b9a4'],
    soft: ['#d9ded7', '#9fb0a4', '#c8b9a4', '#eef0ea'],
    wood: ['#e6ddcb', '#d3c6b0', '#b9c5b9', '#efe9dd'],
    tech: ['#faf9f5', '#dfe4e0', '#b9c2bd'],
    ceramic: ['#ffffff', '#f2f4f1', '#e6e6df'],
    floors: { sleeping: 'wood', living: 'wood', wet: 'tile600', service: 'terrazzo' },
  },
  {
    id: 'japandi', name: '日式侘寂', nameEn: 'Japandi', swatches: ['#c8b9a4', '#6f6a5e', '#e4ddd0'],
    soft: ['#c8b9a4', '#a89e8d', '#e4ddd0', '#8f887a'],
    wood: ['#a8916f', '#8d7a5e', '#c4b096', '#6f6350'],
    tech: ['#3f3d38', '#8b877d', '#d8d3c8'],
    ceramic: ['#f5f1e8', '#e2dccd', '#cfc7b6'],
    floors: { sleeping: 'walnut', living: 'walnut', wet: 'antislip', service: 'terrazzo' },
  },
  {
    id: 'luxury', name: '轻奢雅致', nameEn: 'Quiet Luxury', swatches: ['#3b3a38', '#c6a875', '#efe9df'],
    soft: ['#6f6a63', '#c6a875', '#efe9df', '#9a8f7d'],
    wood: ['#4a443d', '#7b6b56', '#c6a875', '#2f2c28'],
    tech: ['#2b2a28', '#c6a875', '#e8e2d6'],
    ceramic: ['#fffdf8', '#f1ece2', '#e2d8c6'],
    floors: { sleeping: 'walnut', living: 'marble', wet: 'marble', service: 'marble' },
  },
  {
    id: 'chinese', name: '新中式', nameEn: 'New Chinese', swatches: ['#7b3f32', '#c9a875', '#efe7d8'],
    soft: ['#9c6b55', '#c9a875', '#e4dccb', '#6f5144'],
    wood: ['#7b3f32', '#8c5a42', '#b98a5c', '#4f332a'],
    tech: ['#3a322c', '#a68a68', '#e8e0d0'],
    ceramic: ['#fbf7ee', '#eee6d6', '#ddd1bb'],
    floors: { sleeping: 'walnut', living: 'tile800', wet: 'antislip', service: 'tile600' },
  },
  {
    id: 'industrial', name: '工业灰调', nameEn: 'Industrial Loft', swatches: ['#4a4f55', '#8c8177', '#c9c4bb'],
    soft: ['#4a4f55', '#6f6a63', '#8c8177', '#c9c4bb'],
    wood: ['#6b5d4c', '#8c7360', '#4a443d', '#a08b70'],
    tech: ['#22262a', '#6b7075', '#b9bdc0'],
    ceramic: ['#f4f4f2', '#dcdcdc', '#c4c4c2'],
    floors: { sleeping: 'terrazzo', living: 'terrazzo', wet: 'tile600', service: 'terrazzo' },
  },
  {
    id: 'sage', name: '森系绿意', nameEn: 'Sage Green', swatches: ['#a9c39b', '#e6dfd3', '#6f8a72'],
    soft: ['#a9c39b', '#6f8a72', '#dfe7d6', '#c9d6c0'],
    wood: ['#d8c7a9', '#b7c4b0', '#9dbb8c', '#e6dfd3'],
    tech: ['#f4f6f1', '#cdd8c8', '#8ea28e'],
    ceramic: ['#fbfcf9', '#edf2ea', '#dce6d8'],
    floors: { sleeping: 'wood', living: 'terrazzo', wet: 'tile600', service: 'tile600' },
  },
].map(Object.freeze));

const STYLE_BY_ID = new Map(STYLES.map(s => [s.id, s]));

export const getStyle = id => STYLE_BY_ID.get(id) ?? null;

/** 给 UI / API 的轻量列表（不含完整色板） */
export function listStyles() {
  return STYLES.map(({ id, name, nameEn, swatches, floors }) => ({ id, name, nameEn, swatches, floors }));
}

function colorFor(type, style, index) {
  const palette = style[groupOf(type)] ?? style.wood;
  return palette[index % palette.length];
}

function floorFor(style, kind, fallback) {
  const group = (kind === 'bath' || kind === 'kitchen' || kind === 'balcony') ? 'wet'
    : (kind === 'bedroom' || kind === 'study') ? 'sleeping'
      : (kind === 'living' || kind === 'dining') ? 'living' : 'service';
  const mat = style.floors[group] ?? style.floors.service;
  return MATS[mat] ? mat : (MATS[fallback] ? fallback : Object.keys(MATS)[0]);
}

/** 一键整套换风格：只改颜色与地面材料，绝不动位置 / 尺寸 / 数量。
 *  返回新 state，编辑器走 applySnapshot → 一次撤销即可还原。 */
export function applyStyle(state, styleId) {
  const style = getStyle(styleId);
  if (!style) throw new Error(`unknown style: ${styleId}`);
  if (!state || !Array.isArray(state.furniture)) throw new TypeError('Invalid floor-plan snapshot');
  const next = clone(state);
  next.furniture = next.furniture.map((f, i) => ({ ...f, color: colorFor(f.type, style, i) }));
  for (const [id, room] of Object.entries(next.rooms ?? {})) {
    room.mat = floorFor(style, roomKind(room.name ?? id, id), room.mat);
  }
  next.styleId = style.id;
  return next;
}

/* ---------------- 门窗禁放区 ---------------- */

/** 平开门按开启方向扩出门扇扫过带；推拉门沿洞口外扩通行带 */
export function openingZones(plan) {
  const zones = [];
  for (const d of plan?.DOORS ?? []) {
    if (!Array.isArray(d.rect)) continue;
    const [x0, y0, x1, y1] = d.rect;
    const len = d.len || Math.max(x1 - x0, y1 - y0);
    const o = Array.isArray(d.o) ? d.o : [0, 0];
    const dx = o[0] * len * 0.72, dy = o[1] * len * 0.72;
    const r = [Math.min(x0, x0 + dx), Math.min(y0, y0 + dy), Math.max(x1, x1 + dx), Math.max(y1, y1 + dy)];
    zones.push({ kind: 'door', name: d.name ?? '门', rect: expand(r, 40) });
  }
  for (const s of plan?.SLIDES ?? []) {
    if (!Array.isArray(s.rect)) continue;
    zones.push({ kind: 'slide', name: '推拉门', rect: expand(s.rect, 220) });
  }
  return zones;
}

/* ---------------- 方案体检 ---------------- */

const ISSUE_META = {
  overlap: {
    severity: 'error',
    zh: '家具互相重叠', en: 'Furniture overlaps',
    detail: (a, b) => ({ zh: `「${a}」与「${b}」轮廓相交，摆不下也走不过去。`, en: `"${a}" and "${b}" overlap.` }),
  },
  door: {
    severity: 'error',
    zh: '挡住门的开启', en: 'Blocks a door swing',
    detail: (a, zone) => ({ zh: `「${a}」压在${zone}的开启区，门打不开。`, en: `"${a}" blocks the ${zone} swing area.` }),
  },
  window: {
    severity: 'warn',
    zh: '高柜挡住采光', en: 'Tall unit blocks a window',
    detail: a => ({ zh: `「${a}」高于窗台又贴着窗，会挡光。`, en: `"${a}" is tall and sits in front of a window.` }),
  },
  outside: {
    severity: 'warn',
    zh: '家具不在房间内', en: 'Furniture outside any room',
    detail: a => ({ zh: `「${a}」落在墙体或户型之外，检查是否拖错了位置。`, en: `"${a}" is outside the floor plan.` }),
  },
  aisle: {
    severity: 'warn',
    zh: '房间过满，通道不足', en: 'Room is too crowded',
    detail: (room, pct) => ({ zh: `${room} 的家具占了 ${pct}% 面积，走动空间偏紧。`, en: `${room} is ${pct}% occupied; circulation is tight.` }),
  },
};

const WEIGHT = { error: 9, warn: 3 };

/** 设计体检：返回评分、分级、可点击定位的问题清单。
 *  规则参照装修施工图自查：重叠 / 挡门 / 挡窗 / 越界 / 通道。 */
export function inspectPlan({ state, plan } = {}) {
  if (!state || !Array.isArray(state.furniture)) throw new TypeError('Invalid floor-plan snapshot');
  const furniture = state.furniture;
  const rooms = plan?.ROOMS ?? [];
  const wins = plan?.WINS ?? [];
  const zones = openingZones(plan);
  const issues = [];
  let seq = 0;
  const push = (rule, at, ids, detail, roomId) => {
    const meta = ISSUE_META[rule];
    issues.push({
      id: `${rule}-${seq++}`,
      rule,
      severity: meta.severity,
      zh: meta.zh, en: meta.en,
      detailZh: detail.zh, detailEn: detail.en,
      at: at.map(Math.round),
      furnitureIds: ids,
      roomId: roomId ?? null,
    });
  };

  const boxes = new Map(furniture.map(f => [f.id, boxOf(f)]));

  // 1) 家具重叠：底层地毯 / 飘窗垫允许被压；忽略 < 0.02 m² 的擦边
  for (let i = 0; i < furniture.length; i++) {
    for (let j = i + 1; j < furniture.length; j++) {
      const a = furniture[i], b = furniture[j];
      if (UNDERLAY.has(a.type) || UNDERLAY.has(b.type) || isBuiltInPair(a, b)) continue;
      const hit = overlapRect(boxes.get(a.id), boxes.get(b.id));
      if (!hit || areaOf(hit) < 20_000) continue;            // 20_000 mm² = 0.02 m²
      const smaller = Math.min(areaOf(boxes.get(a.id)), areaOf(boxes.get(b.id)));
      if (areaOf(hit) / smaller < 0.03) continue;            // 小于 3% 视为贴边误差
      push('overlap', centerOf(hit), [a.id, b.id], ISSUE_META.overlap.detail(a.name ?? a.type, b.name ?? b.type));
    }
  }

  // 2) 门窗禁放区
  for (const f of furniture) {
    if (UNDERLAY.has(f.type)) continue;
    const b = boxes.get(f.id);
    for (const zone of zones) {
      const hit = overlapRect(b, zone.rect);
      if (!hit || areaOf(hit) < 40_000) continue;            // 0.04 m²
      push('door', centerOf(hit), [f.id], ISSUE_META.door.detail(f.name ?? f.type, zone.name), null);
      break;                                                  // 同一件只报最要紧的一处
    }
  }

  // 3) 高柜挡窗
  for (const f of furniture) {
    if (!TALL_TYPES.has(f.type)) continue;
    const b = boxes.get(f.id);
    for (const w of wins) {
      const hit = overlapRect(b, expand(w, 60));
      if (!hit || areaOf(hit) < 30_000) continue;
      push('window', centerOf(hit), [f.id], ISSUE_META.window.detail(f.name ?? f.type));
      break;
    }
  }

  // 4) 家具中心不在任何房间内
  const roomOf = f => rooms.find(r => pointInPoly([f.cx, f.cy], r.poly));
  for (const f of furniture) {
    if (!rooms.length) break;
    if (!roomOf(f)) push('outside', [f.cx, f.cy], [f.id], ISSUE_META.outside.detail(f.name ?? f.type));
  }

  // 5) 房间家具占用率（地毯不算占地）
  for (const room of rooms) {
    if (room.counted === false) continue;
    const inside = furniture.filter(f => pointInPoly([f.cx, f.cy], room.poly) && !UNDERLAY.has(f.type));
    if (inside.length < 3) continue;
    const used = inside.reduce((sum, f) => sum + areaOf(boxes.get(f.id)), 0);
    const total = polygonArea(room.poly);
    const pct = total ? Math.round(used / total * 100) : 0;
    /* 小房间（卫浴 / 厨房）三件套本来就很满，用更宽的阈值，避免把正常布置判成通道不足 */
    const threshold = total / 1e6 < 6 ? 82 : 62;
    if (pct > threshold) {
      const [x, y] = room.at ?? centerOf(bboxOf(room.poly));
      push('aisle', [x, y], inside.slice(0, 6).map(f => f.id), ISSUE_META.aisle.detail(room.name, pct), room.id);
    }
  }

  const errors = issues.filter(i => i.severity === 'error').length;
  const warnings = issues.length - errors;
  const score = clamp(100 - errors * WEIGHT.error - warnings * WEIGHT.warn, 0, 100);
  const byRule = {};
  for (const i of issues) byRule[i.rule] = (byRule[i.rule] ?? 0) + 1;
  return {
    score,
    grade: score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D',
    issues,
    stats: { errors, warnings, byRule, furnitureCount: furniture.length, roomCount: rooms.length },
  };
}

/* ---------------- 一键修复 ---------------- */

const FIXABLE = new Set(['overlap', 'door', 'window', 'outside']);

/** 一件家具能不能完整落在某一间房里（四角 + 中心都在房间多边形内） */
function insideRoom(item, cx, cy, rooms) {
  if (!rooms.length) return true;
  const box = boxOf({ ...item, cx, cy });
  const corners = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
  return rooms.some(r => pointInPoly([cx, cy], r.poly) && corners.every(p => pointInPoly(p, r.poly)));
}

/**
 * 给一件冲突的家具找「最近的合法位置」。只改 cx / cy，不动尺寸与朝向。
 * 旧版是按冲突方向硬推一步，被墙挡住就原地不动 —— 房间角落卡住的家具永远修不好。
 * 现在改成螺旋搜索：从原位向外一圈圈找，第一个既在房间内、又不压门窗 / 不撞家具的点就是答案。
 */
function findFreeSpot(item, state, plan) {
  const rooms = plan?.ROOMS ?? [];
  const zones = openingZones(plan);
  const wins = plan?.WINS ?? [];
  const others = state.furniture.filter(f => f.id !== item.id);
  const solidOthers = others.filter(f => !UNDERLAY.has(f.type) && !UNDERLAY.has(item.type));
  const tall = TALL_TYPES.has(item.type);

  const ok = (cx, cy) => {
    if (!insideRoom(item, cx, cy, rooms)) return false;
    const box = boxOf({ ...item, cx, cy });
    for (const o of solidOthers) if (overlapRect(expand(box, 60), boxOf(o))) return false;
    for (const zone of zones) if (overlapRect(box, zone.rect)) return false;
    if (tall) for (const w of wins) if (overlapRect(box, expand(w, 40))) return false;
    return true;
  };

  const step = 80;
  const rounds = 48;
  for (let r = step; r <= step * rounds; r += step) {
    const samples = Math.max(8, Math.min(64, Math.round(r / 40)));
    for (let k = 0; k < samples; k++) {
      const angle = (k / samples) * Math.PI * 2;
      const cx = item.cx + Math.cos(angle) * r;
      const cy = item.cy + Math.sin(angle) * r;
      if (ok(cx, cy)) return [Math.round(cx), Math.round(cy)];
    }
  }
  /* 原位附近完全没空间（小房间塞大件）：退到房间中心再试一次，让用户看到「挤在一起」而不是「没反应」 */
  for (const room of rooms) {
    const [tx, ty] = room.at ?? centerOf(bboxOf(room.poly));
    if (ok(tx, ty)) return [Math.round(tx), Math.round(ty)];
  }
  return null;
}

/** 迭代修复：每轮重新体检，把冲突里较小的那件挪到最近的空位。
 *  返回 { state, before, after, fixed, remaining }；通道过满这类问题仍需人工删减。 */
export function fixIssues(state, plan, { passes = 4 } = {}) {
  if (!state || !Array.isArray(state.furniture)) throw new TypeError('Invalid floor-plan snapshot');
  const before = inspectPlan({ state, plan });
  const next = clone(state);
  const tried = new Set();

  for (let pass = 0; pass < passes; pass++) {
    const report = inspectPlan({ state: next, plan });
    const actionable = report.issues.filter(i => FIXABLE.has(i.rule));
    if (!actionable.length) break;
    let moved = 0;

    for (const issue of actionable) {
      const items = issue.furnitureIds
        .map(id => next.furniture.find(f => f.id === id))
        .filter(Boolean)
        /* 先挪体积小的：它更可能是「多放的那件」，挪它破坏最小 */
        .sort((a, b) => areaOf(boxOf(a)) - areaOf(boxOf(b)));
      for (const item of items) {
        const key = `${pass}:${item.id}`;
        if (tried.has(key)) continue;
        const spot = findFreeSpot(item, next, plan);
        tried.add(key);
        if (!spot) continue;
        item.cx = spot[0];
        item.cy = spot[1];
        moved++;
        break;
      }
    }
    if (!moved) break;
  }

  const after = inspectPlan({ state: next, plan });
  return {
    state: next,
    before,
    after,
    fixed: Math.max(0, before.issues.length - after.issues.length),
    remaining: after.issues.length,
    improved: after.score - before.score,
  };
}

/* ---------------- 一键智能布置 ---------------- */

/* 房间类型 → 家具清单。名字必须存在于 LIB（catalogItem 会按 type 兜底）。
 * 顺序 = 摆放优先级：大件先落位，小件再找它旁边。 */
export const ROOM_TEMPLATES = Object.freeze({
  bedroom: [['bed', '双人床 1.8m'], ['nightstand', '床头柜'], ['nightstand', '床头柜'],
    ['wardrobe', '衣柜'], ['dresser', '梳妆台'], ['rug', '地毯']],
  living: [['sofa', '三人沙发'], ['coffeetable', '茶几'], ['tvstand', '电视柜'], ['tv', '65 寸电视'],
    ['rug', '地毯'], ['armchair', '单人沙发'], ['plant', '大绿植'], ['floorlamp', '落地灯']],
  dining: [['table', '六人餐桌'], ['chair', '餐椅'], ['chair', '餐椅'], ['chair', '餐椅'],
    ['chair', '餐椅'], ['cabinet', '餐边柜']],
  kitchen: [['counter', '橱柜台面'], ['counter', '橱柜台面'], ['ksink', '水槽'],
    ['stove', '燃气灶'], ['fridge', '冰箱']],
  bath: [['toilet', '马桶'], ['vanity', '浴室柜'], ['shower', '淋浴房']],
  balcony: [['washer', '洗衣机'], ['plant', '绿植']],
  hall: [['shoecab', '鞋柜'], ['plant', '绿植']],
  study: [['desk', '长书桌'], ['officechair', '办公椅'], ['bookshelf', '大书架']],
  generic: [['cabinet', '储物柜'], ['plant', '绿植']],
});

/** 单个房间的家具占地上限：超过这个比例，体检会报「通道不足」 */
export const DEFAULT_AREA_CAP = 0.55;

/** 应该贴墙摆的类型（床 / 沙发 / 柜类 / 台面 / 洁具） */
const WALL_TYPES = new Set(['bed', 'wardrobe', 'dresser', 'sofa', 'cornersofa', 'tvstand', 'bookshelf',
  'desk', 'counter', 'fridge', 'shoecab', 'cabinet', 'toilet', 'vanity', 'shower', 'bathtub',
  'washer', 'dryer', 'ovencol', 'aircon', 'piano', 'treadmill', 'sidetable', 'nightstand']);

/** 必须贴着另一件家具的关系：ideal=理想中心距，tol=容差，weight=权重 */
const RELATIONS = {
  nightstand: { with: 'bed', ideal: 1150, tol: 900, weight: 6 },
  coffeetable: { with: 'sofa', ideal: 950, tol: 600, weight: 6 },
  tvstand: { with: 'sofa', ideal: 2600, tol: 1500, weight: 5 },
  /* 椅子用「中心距」判关系：餐桌本身就有 1.6m 长，理想值要按桌面尺寸给够余量 */
  chair: { with: 'table', ideal: 780, tol: 720, weight: 7 },
  officechair: { with: 'desk', ideal: 700, tol: 520, weight: 7 },
  armchair: { with: 'coffeetable', ideal: 1100, tol: 700, weight: 4 },
  rug: { with: 'coffeetable', ideal: 200, tol: 900, weight: 3 },
  plant: { corner: true, weight: 3 },
  floorlamp: { corner: true, weight: 2 },
  ksink: { with: 'counter', ideal: 0, tol: 260, weight: 9 },
  stove: { with: 'counter', ideal: 0, tol: 260, weight: 9 },
  dishwasher: { with: 'counter', ideal: 0, tol: 260, weight: 6 },
  shower: { corner: true, weight: 2 },
};

/** 落点合法性：整个人在房间里、不与已放家具相撞、不压门窗。
 *  水槽 / 灶台嵌在橱柜台面里属于正常（BUILTIN_PAIRS），不按碰撞处理。 */
function fits(item, x, y, rot, room, placed, zones, wins) {
  const candidate = { ...item, cx: x, cy: y, rot };
  const b = boxOf(candidate);
  const corners = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [x, y]];
  if (!corners.every(p => pointInPoly(p, room.poly))) return false;
  const padded = expand(b, 60);
  for (const p of placed) {
    if (UNDERLAY.has(p.type) || UNDERLAY.has(item.type) || isBuiltInPair(p, item)) continue;
    if (overlapRect(padded, boxOf(p))) return false;
  }
  for (const zone of zones) if (overlapRect(b, zone.rect)) return false;
  if (TALL_TYPES.has(item.type)) {
    for (const w of wins) if (overlapRect(b, expand(w, 40))) return false;
  }
  return true;
}

/** 候选落点：贴墙件按「沿四面墙滑动」采样，自由件按室内网格采样 */
/* 挂装类家具：电视挂在电视柜上方，不占地面。
 * 这类件不能走房间网格取点 —— 网格步长 240，电视中心离柜中心永远差几百毫米，
 * 看上去就是「电视飘在柜子旁边」。直接取宿主家具的中心，再沿它的背向贴墙偏移。 */
const MOUNT_ON = Object.freeze({ tv: 'tvstand' });

/** 宿主家具背面朝向（rot 为顺时针角度；rot 0 时背面朝 -y） */
function backVector(rot){
  const a = (rot || 0) * Math.PI / 180;
  return [-Math.sin(a), -Math.cos(a)];
}

function mountSpots(hostType, item, placed){
  return placed.filter(p => p.type === hostType).map(p => {
    const [bx, by] = backVector(p.rot);
    /* 贴墙偏移：让电视背面贴住柜背，而不是悬在柜子正中 */
    const off = Math.max(0, p.d / 2 - item.d / 2 - 20);
    return { x: p.cx + bx * off, y: p.cy + by * off, rot: p.rot };
  });
}

function placementsFor(room, item) {
  const [x0, y0, x1, y1] = bboxOf(room.poly);
  const out = [];
  if (WALL_TYPES.has(item.type)) {
    const step = 200;
    for (const rot of [0, 90]) {
      const [hw, hh] = halfOf({ ...item, rot });
      const gx = hw + 50, gy = hh + 50;
      if (x1 - x0 >= gx * 2) {
        for (let x = x0 + gx; x <= x1 - gx + 1; x += step) {
          out.push({ x, y: y0 + gy, rot }, { x, y: y1 - gy, rot });
        }
      }
      if (y1 - y0 >= gy * 2) {
        for (let y = y0 + gy; y <= y1 - gy + 1; y += step) {
          out.push({ x: x0 + gx, y, rot }, { x: x1 - gx, y, rot });
        }
      }
    }
    return out;
  }
  const step = 240;
  for (const rot of [0, 90]) {
    const [hw, hh] = halfOf({ ...item, rot });
    for (let x = x0 + hw + 80; x <= x1 - hw - 80 + 1; x += step) {
      for (let y = y0 + hh + 80; y <= y1 - hh - 80 + 1; y += step) out.push({ x, y, rot });
    }
    out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, rot });
  }
  return out;
}

/** 到房间四边的最小距离：判断「贴不贴墙」 */
function wallGapOf(box, roomBox) {
  return Math.min(box[0] - roomBox[0], box[1] - roomBox[1], roomBox[2] - box[2], roomBox[3] - box[3]);
}

/** 摆放打分：贴墙与否 + 与已有家具的关系 + 角落偏好 */
function scorePlacement(item, spot, room, roomBox, placed) {
  const candidate = { ...item, cx: spot.x, cy: spot.y, rot: spot.rot };
  const box = boxOf(candidate);
  const gap = wallGapOf(box, roomBox);
  let score = WALL_TYPES.has(item.type)
    ? (gap <= 120 ? 4 : -Math.min(4, gap / 200))
    : Math.max(0, 2 - gap / 400);            // 桌 / 椅 / 地毯宜居中
  score -= Math.abs(spot.x - (roomBox[0] + roomBox[2]) / 2) / roomBox[2] * 0.3;

  const relation = RELATIONS[item.type];
  if (relation?.with) {
    const partners = placed.filter(p => p.type === relation.with);
    if (partners.length) {
      const dist = Math.min(...partners.map(p => Math.hypot(p.cx - spot.x, p.cy - spot.y)));
      const fit = 1 - Math.abs(dist - relation.ideal) / relation.tol;
      score += relation.weight * Math.max(0, Math.min(1, fit));
    }
  }
  if (relation?.corner) {
    const nearCorner = Math.min(
      Math.hypot(box[0] - roomBox[0], box[1] - roomBox[1]),
      Math.hypot(roomBox[2] - box[2], box[1] - roomBox[1]),
      Math.hypot(box[0] - roomBox[0], roomBox[3] - box[3]),
      Math.hypot(roomBox[2] - box[2], roomBox[3] - box[3]),
    );
    score += relation.weight * (1 - Math.min(1, nearCorner / 1500));
  }
  return score;
}

/** 按房间功能自动摆家具：避开门窗、不重叠、不越界，并套用指定风格配色。
 *  不是「沿着墙往空位里塞」：床 / 沙发贴墙，床头柜挨着床，茶几对着沙发，
 *  电视柜在沙发对面，餐椅围着餐桌，水槽灶台落在台面上 —— 这些关系都在 RELATIONS 里。
 *  返回完整的新 state（可直接导入编辑器）。 */
export function autoLayout(plan, { style = null, styleId = null, templates = null, areaCap = DEFAULT_AREA_CAP } = {}) {
  if (!plan || !Array.isArray(plan.ROOMS)) throw new TypeError('Invalid plan');
  const theme = style ?? getStyle(styleId);
  /* templates / areaCap 是「多方案」的旋钮（见 schemes.mjs）：
   * 同一套摆放引擎，换清单与密度上限就能得到差异清晰的布局，
   * 不必复制一份 700 行的摆放逻辑。缺省值等于旧行为。 */
  const tpl = (kind, id) => templates?.[kind] ?? templates?.[id] ?? ROOM_TEMPLATES[kind] ?? ROOM_TEMPLATES.generic;
  const zones = openingZones(plan);
  const wins = plan?.WINS ?? [];
  const rooms = {};
  for (const r of plan.ROOMS) {
    rooms[r.id] = {
      name: r.name,
      mat: theme ? floorFor(theme, roomKind(r.name, r.id), r.mat) : r.mat,
    };
  }

  const placed = [];
  let seq = 0;
  for (const room of plan.ROOMS) {
    if (room.counted === false) continue;                    // 飘窗台不摆家具
    const kind = roomKind(room.name, room.id);
    const template = tpl(kind, room.id);
    const roomBox = bboxOf(room.poly);
    const roomArea = polygonArea(room.poly);
    let used = 0;

    for (const [type, name] of template) {
      const item = catalogItem(type, name);
      if (!item) continue;
      /* 房间塞到 areaCap 就停手：再摆下去体检会判「通道不足」，真人也不会这么放。
       * 「动线优先」方案把这个上限调低，房间自然留白更多。 */
      if (roomArea > 0 && used / roomArea > areaCap) break;

      let best = null, bestScore = -Infinity;
      const mount = MOUNT_ON[type];
      const spots = mount ? mountSpots(mount, item, placed) : placementsFor(room, item);
      for (const spot of spots) {
        if (!fits(item, spot.x, spot.y, spot.rot, room, placed, zones, wins)) continue;
        const score = scorePlacement(item, spot, room, roomBox, placed);
        if (score > bestScore) { bestScore = score; best = spot; }
      }
      if (!best) continue;                                   // 放不下就不硬塞

      placed.push({
        id: `auto-${room.id}-${seq++}`,
        type, name: item.name,
        cx: Math.round(best.x), cy: Math.round(best.y),
        w: item.w, d: item.d, rot: best.rot,
        color: theme ? colorFor(type, theme, placed.length) : item.color,
      });
      if (!UNDERLAY.has(type)) used += item.w * item.d;
    }
  }

  return {
    furniture: placed,
    rooms,
    demolished: [],
    measures: [],
    planId: plan.meta?.id ?? 'three-bedroom',
    ...(plan.architecture ? { architecture: structuredClone(plan.architecture) } : {}),
    ...(theme ? { styleId: theme.id } : {}),
  };
}
