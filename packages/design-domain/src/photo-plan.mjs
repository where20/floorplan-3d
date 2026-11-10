/* ============================================================
 *  photo-plan.mjs — 一张户型图 → 可编辑户型定义（纯函数，零 DOM）
 *
 *  参考项目「一张户型图，一句话，Agent 还原成设计器」的落地层：
 *  图片本身由人或 Agent 读，量出的房间写进 spec（mm 或 px），
 *  本模块把 spec 变成可直接 registerPlan() 的户型定义
 *  （ROOMS / WALLS / DIM_CHAINS / EXTENT / meta），
 *  再交给 autoLayout() 摆家具，就得到 2D/3D 都能编辑的方案。
 *
 *  不内置 CV 识图：位图识别交给 Agent 多模态或人工描框，
 *  规则层只负责「量到的尺寸 → 精确几何」，避免把识别误差带进模型。
 * ============================================================ */

import { MATS } from './plan/library.mjs';

export const WALL_THICKNESS = 120;         // 由房间边界推导墙时的墙厚（mm）
const DEFAULT_MAT = 'tile600';
const EXTENT_PAD = 900;                    // 给尺寸标注留白
const round = n => Math.round(n);

/** 图上两个像素点 + 实际长度 → 每像素毫米数 */
export function mmPerPixelFromReference(p1, p2, actualMm) {
  const px = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  if (!(px > 0)) throw new Error('参考线段的两个点不能重合');
  if (!(Number(actualMm) > 0)) throw new Error('参考长度必须是正数（mm）');
  return Number(actualMm) / px;
}

/** [x0,y0,x1,y1] → 4 点多边形（自动纠正反向拖拽） */
export function rectToPoly(rect) {
  if (!Array.isArray(rect) || rect.length !== 4 || rect.some(v => typeof v !== 'number' || !Number.isFinite(v))) {
    throw new Error('房间 rect 需要 [x0,y0,x1,y1] 四个数值');
  }
  const [a, b, c, d] = rect;
  const x0 = Math.min(a, c), x1 = Math.max(a, c), y0 = Math.min(b, d), y1 = Math.max(b, d);
  if (x1 - x0 < 100 || y1 - y0 < 100) throw new Error('房间太小（至少 100×100 mm）');
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
}

const bbox = poly => {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

const polygonArea = poly => Math.abs(poly.reduce((sum, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return sum + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2;

function normalizeRoom(raw, index, scale) {
  if (!raw || typeof raw !== 'object') throw new Error(`ROOMS[${index}] 不是对象`);
  let poly;
  if (Array.isArray(raw.poly) && raw.poly.length >= 3) {
    poly = raw.poly.map(p => {
      if (!Array.isArray(p) || p.length !== 2 || p.some(v => typeof v !== 'number' || !Number.isFinite(v))) {
        throw new Error(`ROOMS[${index}].poly 点格式应为 [x,y]`);
      }
      return [round(p[0] * scale), round(p[1] * scale)];
    });
  } else if (Array.isArray(raw.rect)) {
    poly = rectToPoly(raw.rect.map(v => v * scale));
  } else {
    throw new Error(`ROOMS[${index}] 需要 poly 或 rect`);
  }
  if (polygonArea(poly) < 10_000) throw new Error(`ROOMS[${index}] 面积过小`);
  const [x0, y0, x1, y1] = bbox(poly);
  const mat = MATS[raw.mat] ? raw.mat : DEFAULT_MAT;
  return {
    id: String(raw.id ?? `room-${index + 1}`).replace(/[^a-zA-Z0-9_-]/g, '') || `room-${index + 1}`,
    name: String(raw.name ?? `房间 ${index + 1}`).slice(0, 40),
    poly,
    mat,
    at: [round((x0 + x1) / 2), round((y0 + y1) / 2)],
    ...(raw.counted === false ? { counted: false } : {}),
  };
}

/** 由房间边界推导墙体：共享边算内墙(n)，只出现一次的算外墙(e)，完全相同的边去重。
 *  非矩形房间按外接矩形近似——描框工作流产出的都是矩形，兼容手工 poly 只是兜底。 */
export function wallsFromRooms(rooms, thickness = WALL_THICKNESS) {
  const edges = new Map();
  const add = (kind, at, from, to) => {
    const key = `${kind}:${round(at)}:${round(from)}:${round(to)}`;
    const hit = edges.get(key);
    if (hit) hit.count++;
    else edges.set(key, { kind, at, from, to, count: 1 });
  };
  for (const room of rooms) {
    const [x0, y0, x1, y1] = bbox(room.poly);
    add('h', y0, x0, x1); add('h', y1, x0, x1);
    add('v', x0, y0, y1); add('v', x1, y0, y1);
  }
  const half = thickness / 2;
  return [...edges.values()].map(({ kind, at, from, to, count }) => {
    const type = count > 1 ? 'n' : 'e';
    return kind === 'h'
      ? [round(from), round(at - half), round(to), round(at + half), type]
      : [round(at - half), round(from), round(at + half), round(to), type];
  });
}

/** 按所有房间的横/纵边界自动排外围尺寸链，让新户型也有尺寸标注 */
export function dimChainsFromRooms(rooms, extent) {
  const axis = key => [...new Set(rooms.flatMap(r => {
    const [x0, y0, x1, y1] = bbox(r.poly);
    return key === 'x' ? [x0, x1] : [y0, y1];
  }))].sort((a, b) => a - b);
  const xs = axis('x'), ys = axis('y');
  const segs = arr => arr.slice(1).map((v, i) => round(v - arr[i])).filter(v => v > 0);
  const totalX = round(xs.at(-1) - xs[0]), totalY = round(ys.at(-1) - ys[0]);
  return [
    [true, extent.y0 + 320, xs[0], segs(xs)],
    [true, extent.y0 - 180, xs[0], [totalX]],
    [false, extent.x0 + 320, ys[0], segs(ys)],
    [false, extent.x0 - 180, ys[0], [totalY]],
  ];
}

/** 校验 spec，返回 { ok, errors }，给 UI / API 用来提前拦脏数据 */
export function validateSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object') return { ok: false, errors: ['spec 必须是对象'] };
  if (!Array.isArray(spec.rooms) || !spec.rooms.length) errors.push('至少需要一个房间');
  if (spec.rooms?.length > 80) errors.push('房间不能超过 80 个');
  if (spec.unit === 'px' && !(Number(spec.mmPerPx) > 0)) errors.push('坐标用 px 时必须提供 mmPerPx');
  if (spec.unit && !['mm', 'px'].includes(spec.unit)) errors.push('unit 只能是 mm 或 px');
  if (!errors.length) {
    try {
      spec.rooms.forEach((r, i) => normalizeRoom(r, i, spec.unit === 'px' ? spec.mmPerPx : 1));
    } catch (error) { errors.push(error.message); }
  }
  return { ok: errors.length === 0, errors };
}

/** spec → 可直接 registerPlan() 的户型定义。
 *  spec = {
 *    id?, name?, subtitle?, unit?: 'mm'|'px', mmPerPx?,
 *    rooms: [{ name, rect:[x0,y0,x1,y1] | poly:[[x,y]..], mat?, id?, counted? }],
 *    walls?, wins?, doors?, slides?, extent?, backdrop?: {width,height,mmPerPx}
 *  }
 *  坐标默认单位 mm；unit:'px' 时按 mmPerPx 换算（图片描框走这条）。
 */
export function buildPlanFromSpec(spec) {
  const check = validateSpec(spec);
  if (!check.ok) throw new Error(`invalid spec: ${check.errors.join('; ')}`);
  const scale = spec.unit === 'px' ? Number(spec.mmPerPx) : 1;
  const rooms = spec.rooms.map((r, i) => normalizeRoom(r, i, scale));
  const ids = new Set();
  for (const r of rooms) {
    if (ids.has(r.id)) throw new Error(`房间 id 重复: ${r.id}`);
    ids.add(r.id);
  }

  const xs = rooms.flatMap(r => [bbox(r.poly)[0], bbox(r.poly)[2]]);
  const ys = rooms.flatMap(r => [bbox(r.poly)[1], bbox(r.poly)[3]]);
  const extent = spec.extent && [spec.extent.x0, spec.extent.y0, spec.extent.x1, spec.extent.y1]
    .every(v => typeof v === 'number')
    ? { ...spec.extent }
    : {
      x0: round(Math.min(...xs) - EXTENT_PAD), y0: round(Math.min(...ys) - EXTENT_PAD),
      x1: round(Math.max(...xs) + EXTENT_PAD), y1: round(Math.max(...ys) + EXTENT_PAD),
    };

  const id = String(spec.id ?? `photo-${Date.now().toString(36)}`).replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  return {
    meta: {
      id: id || `photo-${Date.now().toString(36)}`,
      name: String(spec.name ?? '图片户型').slice(0, 40),
      subtitle: String(spec.subtitle ?? '由户型图生成'),
      scale: Number(spec.scale) || 60,
    },
    ROOMS: rooms,
    WALLS: Array.isArray(spec.walls) && spec.walls.length ? spec.walls : wallsFromRooms(rooms),
    WINS: spec.wins ?? [],
    DOORS: spec.doors ?? [],
    SLIDES: spec.slides ?? [],
    DIM_CHAINS: spec.dimChains ?? dimChainsFromRooms(rooms, extent),
    ENTRY_MARK: spec.entryMark ?? null,
    EXTENT: extent,
    /* 空房间是刻意设计：新户型绝不继承内置三室两厅的 47 件家具 */
    defaultFurniture: [],
    BACKDROP: spec.backdrop ?? null,
  };
}

/** 给 UI / CLI 的一句话摘要 */
export function planSummary(plan) {
  const areaM2 = plan.ROOMS.filter(r => r.counted !== false)
    .reduce((sum, r) => sum + polygonArea(r.poly), 0) / 1e6;
  return {
    id: plan.meta.id,
    name: plan.meta.name,
    rooms: plan.ROOMS.length,
    walls: plan.WALLS.length,
    areaM2: Math.round(areaM2 * 100) / 100,
    extent: plan.EXTENT,
  };
}
