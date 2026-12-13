/* 房间几何：矩形的并集轮廓 ↔ 多边形的矩形分解。
 *
 * 这是两套 schema 之间最硬的一道缝：
 *   实时家庭模型的房间是「矩形 + 可选附属块」（rooms[].rect / partOf）
 *   设计领域层的房间是「一个多边形」（ROOMS[].poly）
 * 矩形是多边形的子集，所以两个方向都能算出来，不用改任何一边的数据结构。
 *
 * 全部用「网格单元」实现：先按所有边界坐标切成网格，标出被覆盖的格子，
 * 再从格子上取轮廓 / 合并矩形。对正交多边形是精确的，对带斜边的多边形是近似
 * （斜边会被格子吃掉一点），设计层的房间基本都是正交的。 */

const EPS = 1e-6;

const uniqueSorted = arr => [...new Set(arr.map(v => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);

/** 多边形外接矩形 [x0,y0,x1,y1] */
export function bboxOf(poly) {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** 多边形面积（mm²） */
export function polyArea(poly) {
  return Math.abs(poly.reduce((sum, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0)) / 2;
}

/** 点是否在多边形内（射线法，边界算在内） */
export function pointInPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 矩形 {x,y,w,d} → 四点多边形（顺时针，y 向下） */
export function rectPoly(r) {
  return [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.d], [r.x, r.y + r.d]];
}

/** 多边形是否就是一个轴对齐的矩形 */
export function isRectPoly(poly) {
  if (!Array.isArray(poly) || poly.length !== 4) return false;
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (x1 - x0 < EPS || y1 - y0 < EPS) return false;
  const corners = new Set(poly.map(p => `${Math.round(p[0])},${Math.round(p[1])}`));
  return corners.size === 4
    && corners.has(`${x0},${y0}`) && corners.has(`${x1},${y0}`)
    && corners.has(`${x1},${y1}`) && corners.has(`${x0},${y1}`);
}

/** 去掉轮廓上多余的共线点 */
function simplify(points) {
  const out = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[0] - p[0]) < EPS && Math.abs(last[1] - p[1]) < EPS) continue;
    out.push(p);
  }
  /* 一条直边可能被切成好几段（相邻格子各出一段），要合并成一条：
     反复删掉与前后两点共线的中间点，直到没有为止。 */
  let changed = true;
  while (changed && out.length > 3) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i - 1 + out.length) % out.length];
      const b = out[i];
      const c = out[(i + 1) % out.length];
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(cross) < EPS) { out.splice(i, 1); changed = true; break; }
    }
  }
  return out;
}

/** 矩形并集的外轮廓（多边形）。
 *  矩形可以是任意多个、允许部分重叠；重叠部分会被并掉。 */
export function unionOutline(rects) {
  const rs = (rects || []).filter(r => r && r.w > EPS && r.d > EPS);
  if (!rs.length) return [];
  if (rs.length === 1) return rectPoly(rs[0]);

  const xs = uniqueSorted(rs.flatMap(r => [r.x, r.x + r.w]));
  const ys = uniqueSorted(rs.flatMap(r => [r.y, r.y + r.d]));
  const nx = xs.length - 1, ny = ys.length - 1;
  const covered = Array.from({ length: nx }, () => new Array(ny).fill(false));
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2;
      covered[i][j] = rs.some(r => cx > r.x && cx < r.x + r.w && cy > r.y && cy < r.y + r.d);
    }
  }

  /* 边界有向边：从外侧看一律逆时针（y 向下时是顺时针绕行）。
   * 顶边左→右、右边上→下、底边右→左、左边下→上，首尾自然接上。 */
  const next = new Map();
  const addEdge = (x1, y1, x2, y2) => { next.set(`${x1},${y1}`, [x2, y2]); };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      if (!covered[i][j]) continue;
      const x0 = xs[i], x1 = xs[i + 1], y0 = ys[j], y1 = ys[j + 1];
      if (j === 0 || !covered[i][j - 1]) addEdge(x0, y0, x1, y0);
      if (j === ny - 1 || !covered[i][j + 1]) addEdge(x1, y1, x0, y1);
      if (i === 0 || !covered[i - 1][j]) addEdge(x0, y1, x0, y0);
      if (i === nx - 1 || !covered[i + 1][j]) addEdge(x1, y0, x1, y1);
    }
  }
  if (!next.size) return [];

  const start = next.keys().next().value;
  const out = [];
  let cur = start;
  for (let guard = 0; guard <= next.size; guard++) {
    const [x, y] = cur.split(',').map(Number);
    out.push([x, y]);
    const step = next.get(cur);
    if (!step) break;
    cur = `${step[0]},${step[1]}`;
    if (cur === start) break;
  }
  return simplify(out);
}

/** 多边形 → 若干矩形（并起来正好等于原多边形）。
 *  正交多边形是精确分解；带斜边的多边形是近似分解。 */
export function decomposePoly(poly) {
  if (!Array.isArray(poly) || poly.length < 3) return [];
  if (isRectPoly(poly)) {
    const [x0, y0, x1, y1] = bboxOf(poly);
    return [{ x: x0, y: y0, w: x1 - x0, d: y1 - y0 }];
  }

  const xs = uniqueSorted(poly.map(p => p[0]));
  const ys = uniqueSorted(poly.map(p => p[1]));
  const nx = xs.length - 1, ny = ys.length - 1;
  if (nx <= 0 || ny <= 0) return [];

  const covered = Array.from({ length: nx }, () => new Array(ny).fill(false));
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2;
      covered[i][j] = pointInPoly([cx, cy], poly);
    }
  }

  const out = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      if (!covered[i][j]) continue;
      let w = 1;
      while (i + w < nx && covered[i + w][j]) w++;
      let h = 1;
      growing: while (j + h < ny) {
        for (let k = 0; k < w; k++) if (!covered[i + k][j + h]) break growing;
        h++;
      }
      for (let dj = 0; dj < h; dj++) for (let di = 0; di < w; di++) covered[i + di][j + dj] = false;
      out.push({ x: xs[i], y: ys[j], w: xs[i + w] - xs[i], d: ys[j + h] - ys[j] });
    }
  }
  return out;
}

/** 面积重心（多边形顶点的平均，够用作房间标注点） */
export function centroidOf(poly) {
  const [x0, y0, x1, y1] = bboxOf(poly);
  if (isRectPoly(poly)) return [(x0 + x1) / 2, (y0 + y1) / 2];
  const n = poly.length;
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n];
    const f = p[0] * q[1] - q[0] * p[1];
    a += f; cx += (p[0] + q[0]) * f; cy += (p[1] + q[1]) * f;
  }
  if (Math.abs(a) < EPS) return [(x0 + x1) / 2, (y0 + y1) / 2];
  return [cx / (3 * a), cy / (3 * a)];
}
