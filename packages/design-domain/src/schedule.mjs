/* ============================================================
 *  schedule.mjs — 方案清单 / 报价（纯函数，零 DOM / 零第三方依赖）
 *
 *  回答客户最常问的三件事：这套房多大、铺什么地、多少钱。
 *
 *  为什么要从编辑器里抽出来：
 *    之前面积与造价只活在 client/editor.mjs 的属性面板里，
 *    浏览器之外的 Agent（POST /api/play）与 Skill CLI 都拿不到 ——
 *    同一个问题，网页能答、命令行答不了。
 *    现在这份算式放在领域层，网页 / HTTP / CLI 三处共用一份。
 *
 *  单位约定：
 *    plan.ROOMS[].poly   mm 坐标多边形
 *    面积                 m²（poly 面积 ÷ 1e6）
 *    墙面面积             m²（周长 × 层高，未扣门窗）
 *    造价                 ¥（材料单价 × 面积 × 1.05，含 5% 损耗），与编辑器一致
 *
 *  输入 { plan, state }：
 *    plan  = { ROOMS: [{ id, name, poly, mat?, counted? }] }
 *    state = { furniture: [{ id, type, name, cx, cy, w, d, rot }], rooms: { [id]: { name?, mat? } } }
 *
 *  口径与编辑器属性面板保持一致：
 *    · 套内使用面积只算 counted !== false 的房间（飘窗不计入）
 *    · 地面造价算全部房间（飘窗也铺地）
 *    · 家具件数不含地毯 / 飘窗垫（与体检的「已布置房间」同口径）
 * ============================================================ */

import { MATS } from './plan/library.mjs';

export const FLOORING_WASTE = 1.05;   // 地面损耗 5%
export const WALL_HEIGHT_M = 2.8;     // 层高（米），用于墙面面积估算

/** 不算「布置」的软装：地毯、飘窗垫 —— 与 play.mjs 的 UNDERLAY 同一口径 */
export const SOFT_FURNITURE = Object.freeze(['rug', 'baycushion']);

/* ---------------- 基础几何（与 client/core/geometry.mjs 同语义，独立实现以保持 domain 零依赖） ---------------- */

/** 多边形面积，单位 m²（输入 mm 坐标） */
const areaM2 = poly => Math.abs(poly.reduce((a, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return a + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2 / 1e6;

/** 多边形周长，单位 m（输入 mm 坐标） */
const perimeterM = poly => poly.reduce((a, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return a + Math.hypot(q[0] - p[0], q[1] - p[1]);
}, 0) / 1000;

/** 射线法：点是否落在多边形内 */
function pointInPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 旋转后的占地外接面积（m²）：家具占地按外接矩形算，斜放也算实占 */
function footprintM2(f) {
  const a = (f.rot ?? 0) * Math.PI / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return (f.w * c + f.d * s) * (f.w * s + f.d * c) / 1e6;
}

const round = (n, d = 2) => {
  const k = 10 ** d;
  return Math.round(n * k) / k;
};

const DEFAULT_MAT = Object.keys(MATS)[0];

/* ---------------- 房间清单 ---------------- */

/** 每间房：面积 / 地面材质 / 该房间造价 / 家具件数 / 墙面面积 */
export function roomSchedule({ plan, state } = {}) {
  const rooms = plan?.ROOMS ?? [];
  const furniture = state?.furniture ?? [];
  return rooms.map(room => {
    const st = state?.rooms?.[room.id] ?? {};
    const mat = MATS[st.mat] ? st.mat : (MATS[room.mat] ? room.mat : DEFAULT_MAT);
    const matDef = MATS[mat];
    const a = areaM2(room.poly);
    const items = furniture.filter(f => !SOFT_FURNITURE.includes(f.type) && pointInPoly([f.cx, f.cy], room.poly));
    return {
      id: room.id,
      name: st.name || room.name || room.id,
      mat,
      matName: matDef.name,
      price: matDef.price,
      areaM2: round(a),
      /* 累加用原始值：逐项 round 再相加会与「先求和后 round」差几元，
       * 客户对着两处数字对不上会以为算错了。展示一律用 areaM2 / cost。 */
      areaRaw: a,
      counted: room.counted !== false,
      cost: Math.round(a * matDef.price * FLOORING_WASTE),
      wallAreaM2: round(perimeterM(room.poly) * WALL_HEIGHT_M, 1),
      furniture: items.length,
    };
  });
}

/* ---------------- 地面材料清单（按材质合并） ---------------- */

export function materialSchedule({ plan, state } = {}) {
  const byMat = new Map();
  for (const room of roomSchedule({ plan, state })) {
    const cur = byMat.get(room.mat) ?? { mat: room.mat, name: room.matName, price: room.price, areaM2: 0, areaRaw: 0, costRaw: 0 };
    cur.areaRaw += room.areaRaw;
    cur.costRaw += room.areaRaw * room.price * FLOORING_WASTE;
    byMat.set(room.mat, cur);
  }
  return [...byMat.values()]
    .map(m => ({
      mat: m.mat, name: m.name, price: m.price,
      areaM2: round(m.areaRaw),
      cost: Math.round(m.costRaw),
    }))
    .sort((a, b) => b.areaM2 - a.areaM2);
}

/* ---------------- 家具清单（按类型聚合） ---------------- */

export function furnitureSchedule(state = {}) {
  const items = state?.furniture ?? [];
  const map = new Map();
  for (const f of items) {
    const key = `${f.type}|${f.name ?? ''}`;
    const cur = map.get(key) ?? {
      type: f.type, name: f.name || f.type, count: 0,
      w: f.w, d: f.d, areaM2: 0, soft: SOFT_FURNITURE.includes(f.type),
    };
    cur.count += 1;
    cur.areaM2 += footprintM2(f);
    map.set(key, cur);
  }
  return [...map.values()]
    .map(x => ({ ...x, areaM2: round(x.areaM2) }))
    .sort((a, b) => (b.soft - a.soft) || b.count - a.count || a.type.localeCompare(b.type));
}

/* ---------------- 汇总 ---------------- */

export function buildSchedule({ plan, state } = {}) {
  const rooms = roomSchedule({ plan, state });
  const materials = materialSchedule({ plan, state });
  const furniture = furnitureSchedule(state);
  const counted = rooms.filter(r => r.counted);
  return {
    rooms,
    materials,
    furniture,
    summary: {
      roomCount: rooms.length,
      countedRoomCount: counted.length,
      areaM2: round(counted.reduce((s, r) => s + r.areaM2, 0)),
      wallAreaM2: round(rooms.reduce((s, r) => s + r.wallAreaM2, 0), 1),
      furnitureCount: furniture.reduce((s, f) => s + f.count, 0),
      /* 造价：先求和后 round（与编辑器原算法一致），不要逐间 round 后相加 */
      flooringCost: Math.round(rooms.reduce((s, r) => s + r.areaRaw * r.price * FLOORING_WASTE, 0)),
      materialCount: materials.length,
    },
  };
}

/* ---------------- 输出：Markdown / CSV（可直接发给客户） ---------------- */

const yuan = n => `¥${Math.round(n).toLocaleString('zh-CN')}`;

/** 客户版 Markdown 清单 */
export function scheduleToMarkdown(schedule, { title = '装修方案清单' } = {}) {
  const { rooms, materials, furniture, summary } = schedule;
  const lines = [];
  lines.push(`# ${title}`);
  lines.push('');
  lines.push(`- 套内使用面积：**${summary.areaM2} m²**（${summary.countedRoomCount} 个使用房间 / 共 ${summary.roomCount} 间）`);
  lines.push(`- 墙面面积（层高 ${WALL_HEIGHT_M}m，未扣门窗）：约 **${summary.wallAreaM2} m²**`);
  lines.push(`- 家具：**${summary.furnitureCount} 件**（${furniture.length} 类）`);
  lines.push(`- 地面材料：**${yuan(summary.flooringCost)}**（含 ${Math.round((FLOORING_WASTE - 1) * 100)}% 损耗）`);
  lines.push('');
  lines.push('## 房间面积');
  lines.push('');
  lines.push('| 房间 | 面积(m²) | 地面材料 | 造价 | 家具 |');
  lines.push('| --- | ---: | --- | ---: | ---: |');
  for (const r of rooms) {
    lines.push(`| ${r.name}${r.counted ? '' : '（飘窗，不计使用面积）'} | ${r.areaM2} | ${r.matName} | ${yuan(r.cost)} | ${r.furniture} |`);
  }
  lines.push('');
  lines.push('## 地面材料');
  lines.push('');
  lines.push('| 材料 | 单价(¥/m²) | 用量(m²) | 小计 |');
  lines.push('| --- | ---: | ---: | ---: |');
  for (const m of materials) lines.push(`| ${m.name} | ${m.price} | ${m.areaM2} | ${yuan(m.cost)} |`);
  lines.push('');
  lines.push('## 家具清单');
  lines.push('');
  lines.push('| 名称 | 数量 | 单件尺寸(mm) | 占地(m²) |');
  lines.push('| --- | ---: | --- | ---: |');
  for (const f of furniture) {
    lines.push(`| ${f.name} | ${f.count} | ${Math.round(f.w)}×${Math.round(f.d)} | ${f.areaM2} |`);
  }
  lines.push('');
  return lines.join('\n');
}

/** 客户版 CSV（Excel / 报价软件直接打开） */
export function scheduleToCsv(schedule) {
  const { rooms, materials, furniture } = schedule;
  const esc = v => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [];
  lines.push('房间,面积(m²),地面材料,单价(¥/m²),造价(¥),家具件数');
  for (const r of rooms) {
    lines.push([esc(r.name), r.areaM2, esc(r.matName), r.price, r.cost, r.furniture].join(','));
  }
  lines.push('');
  lines.push('地面材料汇总');
  lines.push('材料,单价(¥/m²),用量(m²),小计(¥)');
  for (const m of materials) lines.push([esc(m.name), m.price, m.areaM2, m.cost].join(','));
  lines.push('');
  lines.push('家具清单');
  lines.push('名称,类型,数量,单件宽(mm),单件深(mm),占地(m²)');
  for (const f of furniture) {
    lines.push([esc(f.name), esc(f.type), f.count, Math.round(f.w), Math.round(f.d), f.areaM2].join(','));
  }
  return lines.join('\n');
}
