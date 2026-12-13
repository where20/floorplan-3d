/* 几何计算（纯函数）：面积 / 周长 / 包围盒 / 旋转后 AABB / 数值格式化 / 角度归一化
 * 服务端可复用（评估接口、指标计算），因此不触碰任何浏览器 API。 */

/** 多边形面积，单位 m²（输入 mm） */
export const area = poly => Math.abs(poly.reduce((a, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return a + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2 / 1e6;

/** 多边形周长，单位 m（输入 mm） */
export const perim = poly => poly.reduce((a, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return a + Math.hypot(q[0] - p[0], q[1] - p[1]);
}, 0) / 1000;

/** 包围盒 [x0, y0, x1, y1] */
export const bbox = poly => {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/** 家具按 rot 旋转后的外接半宽 / 半高 */
export function aabb(f) {
  const a = f.rot * Math.PI / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return { hw: f.w / 2 * c + f.d / 2 * s, hh: f.w / 2 * s + f.d / 2 * c };
}

export const fmt = (n, d = 2) => n.toFixed(d);

/** 角度归一到 [0, 360) */
export const norm = a => ((Math.round(a) % 360) + 360) % 360;

export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** 点是否落在多边形内（射线法），用于「家具属于哪个房间」 */
export function pointInPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 点到线段最近点，用于贴墙吸附 */
export function closestOnSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
  return [ax + dx * t, ay + dy * t];
}
