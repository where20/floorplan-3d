/* 洞口（门 / 窗 / 通道口）在两套 schema 之间换算。
 *
 * 实时侧：{ type:'door'|'window'|'open', from:[x,y], to:[x,y] }，from/to 是墙中线上的两点。
 * 设计侧：窗是 [x0,y0,x1,y1] 矩形，门是 { rect, h(铰点), c(关闭方向), o(开启方向), len }，
 *         推拉门（对应实时侧的通道口）是 { rect, v }。
 *
 * 设计侧的门必须给出「往哪边开」——实时侧没有这个信息，这里按「门开向有房间的那一侧」
 * 推断；两侧都有房间时取 id 较小的一侧，保证同一份户型每次转换结果一致。 */

import { openingLine } from './walls.mjs';

const EPS = 1e-6;

/** 某个点落在哪个房间里 */
export function roomAt(rooms, [x, y]) {
  return rooms.find(r => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.d) || null;
}

/** 门该往哪一侧开：返回 { dir:[dx,dy], room } */
function swingSide(rooms, axis, c, mid) {
  const dirs = axis === 'x' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
  const hits = [];
  for (const [dx, dy] of dirs) {
    const p = axis === 'x' ? [mid, c + dy] : [c + dx, mid];
    const room = roomAt(rooms, p);
    if (room) hits.push({ dir: [dx, dy], room });
  }
  if (!hits.length) return null;
  if (hits.length === 1) return hits[0];
  hits.sort((a, b) => (a.room.id < b.room.id ? -1 : a.room.id > b.room.id ? 1 : 0));
  return hits[0];
}

/**
 * 实时洞口 → 设计侧的三组数据。
 * @param openings    实时洞口（毫米）
 * @param openingWalls wallsFromParts 给出的洞口所在墙线
 * @param rooms       房间块（毫米），用来判断门往哪开
 */
export function openingsToDesign(openings, openingWalls, rooms) {
  const WINS = [], DOORS = [], SLIDES = [], warnings = [];
  (openings || []).forEach((op, i) => {
    const line = openingLine(op);
    const wall = openingWalls?.[i];
    if (!line || !wall) {
      warnings.push(`洞口 #${i + 1} 不在任何墙线上，已跳过`);
      return;
    }
    const half = wall.thickness / 2;
    const rect = wall.axis === 'x'
      ? [line.a, wall.c - half, line.b, wall.c + half]
      : [wall.c - half, line.a, wall.c + half, line.b];
    const type = op.type || 'door';

    if (type === 'window') {
      WINS.push(rect);
      return;
    }
    if (type === 'open') {
      /* v=true 表示推拉门竖向：洞口沿着 y 走（墙是一条竖墙） */
      SLIDES.push({ rect, v: wall.axis === 'z' });
      return;
    }

    /* 平开门：铰点取跨度较小的一端，关闭方向沿墙指向另一端，开启方向垂直指向房间 */
    const hinge = wall.axis === 'x' ? [line.a, wall.c] : [wall.c, line.a];
    const closed = wall.axis === 'x' ? [1, 0] : [0, 1];
    const mid = (line.a + line.b) / 2;
    const swing = swingSide(rooms, wall.axis, wall.c, mid);
    const open = swing ? swing.dir : (wall.axis === 'x' ? [0, 1] : [1, 0]);
    const roomName = swing?.room?.name;
    DOORS.push({
      name: roomName ? `${roomName}门` : '门',
      rect,
      h: hinge,
      c: closed,
      o: open,
      len: Math.round(line.b - line.a),
    });
  });
  return { WINS, DOORS, SLIDES, warnings };
}

/** 矩形洞口 → 墙带（哪一边是厚度、洞口沿哪条线走） */
function bandOf(rect) {
  const [x0, y0, x1, y1] = rect;
  const w = x1 - x0, h = y1 - y0;
  if (w <= 300 && h > 300) return { vertical: true, line: (x0 + x1) / 2, a: y0, b: y1 };
  if (h <= 300 && w > 300) return { vertical: false, line: (y0 + y1) / 2, a: x0, b: x1 };
  return w < h
    ? { vertical: true, line: (x0 + x1) / 2, a: y0, b: y1 }
    : { vertical: false, line: (y0 + y1) / 2, a: x0, b: x1 };
}

/** 设计侧的三组洞口 → 实时洞口数组 */
export function openingsToLive(WINS = [], DOORS = [], SLIDES = []) {
  const out = [];
  const push = (type, rect) => {
    if (!Array.isArray(rect) || rect.length !== 4) return;
    const b = bandOf(rect);
    out.push({
      type,
      from: b.vertical ? [b.line, b.a] : [b.a, b.line],
      to: b.vertical ? [b.line, b.b] : [b.b, b.line],
    });
  };
  for (const r of WINS) push('window', r);
  for (const d of DOORS) push('door', d.rect);
  for (const s of SLIDES) push('open', s.rect);
  return out;
}
