/* 由房间边界推墙。
 *
 * 实时家庭模型没有「墙体」这个实体：它的墙是从房间矩形的边界切出来的
 * （web/src/three/house.js 的 wallSegments），设计领域层则把墙当成显式数据
 * （WALLS: [x0,y0,x1,y1,类型]）。
 *
 * 这里按实时侧的同一套判定推导，但输出设计侧的矩形格式，并补上实时侧没有的
 * 两件事：
 *   1) 外墙 200 / 内墙 100 两种厚度（实时侧是分开的两个常量）
 *   2) 洞口（门 / 窗 / 通道口）把墙打断 —— 设计层画门时墙要真的断开
 *
 * 判定规则与实时侧一致：
 *   一段墙线上只被一个房间盖住 → 外墙（e）
 *   被两个（或更多）房间盖住   → 内墙（n）
 *   被同一个房间的两块盖住     → 不画墙（L 形房间自己的内部折角）
 *
 * 坐标：毫米，x 向右、y 向下（与设计领域层一致；实时侧的 z 在转换时映射到 y）。 */

export const EXTERIOR_THICKNESS = 200;
export const INTERIOR_THICKNESS = 100;

const EPS = 1e-6;
const key = v => Math.round(v * 1000) / 1000;
const uniqueSorted = arr => [...new Set(arr.map(key))].sort((a, b) => a - b);

/** 洞口 → 所在墙线（轴 + 线上坐标 + 跨度） */
export function openingLine(opening) {
  const [x1, y1] = opening.from, [x2, y2] = opening.to;
  if (Math.abs(y1 - y2) < EPS) return { axis: 'x', c: key(y1), a: key(Math.min(x1, x2)), b: key(Math.max(x1, x2)) };
  if (Math.abs(x1 - x2) < EPS) return { axis: 'z', c: key(x1), a: key(Math.min(y1, y2)), b: key(Math.max(y1, y2)) };
  return null;                                   // 斜的洞口：实时侧本来就不允许
}

/** 房间块 → 墙线分组。rooms: [{id, x, y, w, d}]（毫米） */
export function wallLines(rooms) {
  const groups = new Map();
  const add = (axis, c, a, b, room) => {
    const k = `${axis}:${key(c)}`;
    if (!groups.has(k)) groups.set(k, { axis, c: key(c), edges: [] });
    groups.get(k).edges.push({ a: key(a), b: key(b), room });
  };
  for (const r of rooms) {
    add('x', r.y, r.x, r.x + r.w, r.id);          // 上边（房间在下方）
    add('x', r.y + r.d, r.x, r.x + r.w, r.id);    // 下边
    add('z', r.x, r.y, r.y + r.d, r.id);          // 左边（房间在右方）
    add('z', r.x + r.w, r.y, r.y + r.d, r.id);    // 右边
  }
  return groups;
}

function subtract(pieces, gap) {
  const out = [];
  for (const [a, b] of pieces) {
    if (gap.b <= a + EPS || gap.a >= b - EPS) { out.push([a, b]); continue; }
    if (gap.a > a + EPS) out.push([a, gap.a]);
    if (gap.b < b - EPS) out.push([gap.b, b]);
  }
  return out;
}

/** 一段墙 → 设计层的墙矩形 [x0,y0,x1,y1,类型] */
function wallRect(axis, c, a, b, thickness, kind) {
  const half = thickness / 2;
  return axis === 'x'
    ? [key(a), key(c - half), key(b), key(c + half), kind]
    : [key(c - half), key(a), key(c + half), key(b), kind];
}

/**
 * 房间块 + 洞口 → 墙。
 *
 * @param rooms   [{id, x, y, w, d}]（毫米）
 * @param openings [{type, from:[x,y], to:[x,y]}]（毫米）
 * @returns { walls, openingWalls, orphans }
 *   walls       设计层的墙矩形数组
 *   openingWalls 与 openings 一一对应：洞口所在墙线（axis/c/kind/thickness），落不到墙上是 null
 *   orphans     不在任何墙线上的洞口（多半是画错了位置）
 */
export function wallsFromParts(rooms, openings = []) {
  const groups = wallLines(rooms);
  const lines = (openings || []).map(openingLine);
  const walls = [];
  const openingWalls = new Array((openings || []).length).fill(null);
  const orphans = [];

  for (const g of groups.values()) {
    const onLine = [];
    lines.forEach((ln, i) => {
      if (!ln || ln.axis !== g.axis || Math.abs(ln.c - g.c) > EPS) return;
      onLine.push({ ...ln, index: i });
    });

    const pts = uniqueSorted([...g.edges.flatMap(e => [e.a, e.b]), ...onLine.flatMap(o => [o.a, o.b])]);
    const intervals = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], b2 = (a + b) / 2;
      const covering = g.edges.filter(e => e.a < b2 && b2 < e.b);
      if (!covering.length) continue;
      // 同一个房间的两块挨着：那是 L 形房间自己的折角，中间不画墙
      if (covering.length > 1 && covering.every(e => e.room === covering[0].room)) continue;
      const kind = covering.length > 1 ? 'n' : 'e';
      intervals.push({ a, b, kind, thickness: kind === 'e' ? EXTERIOR_THICKNESS : INTERIOR_THICKNESS });
    }

    for (const o of onLine) {
      const mid = (o.a + o.b) / 2;
      const hit = intervals.find(iv => iv.a < mid && mid < iv.b);
      if (hit) openingWalls[o.index] = { axis: g.axis, c: g.c, kind: hit.kind, thickness: hit.thickness };
    }

    for (const iv of intervals) {
      let pieces = [[iv.a, iv.b]];
      for (const o of onLine) {
        if (o.b <= iv.a || o.a >= iv.b) continue;
        pieces = subtract(pieces, { a: o.a, b: o.b });
      }
      for (const [a, b] of pieces) {
        if (b - a < EPS) continue;
        walls.push(wallRect(g.axis, g.c, a, b, iv.thickness, iv.kind));
      }
    }
  }

  (openings || []).forEach((_, i) => { if (!openingWalls[i]) orphans.push(i); });
  walls.sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]) || (p[2] - q[2]) || (p[3] - q[3]));
  return { walls, openingWalls, orphans };
}
