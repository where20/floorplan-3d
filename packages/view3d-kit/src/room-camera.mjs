/* 房间机位：站在房间一角向对角看的机位挑选（纯函数，可 Node 单测）。
 *
 * 为什么单独抽出来：这段逻辑原来写在 scene3d.js 里，依赖 three.js 与全局状态，
 * 没法单测 —— 结果「相机钻进床里」这类问题只能靠肉眼看截图发现。
 *
 * 两条硬规则：
 *  ① 机位必须站得开：到最近家具的净空 ≥ MIN_EYE_GAP，否则相机在家具内部或贴面，
 *     画面会是一块背光的内壁（实测子女房机位直接落在双人床里，gap = 0）。
 *  ② 净空只是及格线：最空的角往往在电视墙那侧，拍出来是一张背面照。
 *     所以还要奖励「朝这个方向看过去有多少家具」——效果图卖的是家具，不是墙。
 *
 * 坐标一律是平面毫米（x 向右、y 向下），与 2D 平面图同一套。 */

/** 四个候选角：站位 px/py 与注视点 tx/ty，都是房间包围盒的比例坐标。 */
export const ROOM_CORNERS = Object.freeze([
  { px: .16, py: .18, tx: .80, ty: .76 },
  { px: .84, py: .18, tx: .20, ty: .76 },
  { px: .84, py: .82, tx: .20, ty: .24 },
  { px: .16, py: .82, tx: .80, ty: .24 },
]);

/** 房间机位的视场角。56° 只够拍一面墙：沙发和电视在对面两面墙上，
 *  站一边必然甩掉另一边。室内效果图常用 24mm 左右（水平 ≈ 74°），所以给到 64°。 */
export const ROOM_FOV = 64;

/** 相机与最近家具的最小净空（mm）。低于这个值相机就在家具里或紧贴表面。 */
export const MIN_EYE_GAP = 180;

/** 决定「这张图拍的是什么」的家具：机位必须把它们收进画面。
 *  只按面积算的话，沙发/床之外的东西（尤其是薄薄的壁挂电视）会被忽略。 */
const FEATURE = new Set(['tv', 'sofa', 'cornersofa', 'bed', 'table', 'desk', 'stove', 'ksink']);

/** 这些东西踩上去 / 站旁边都没关系，不该算作「挡相机」的障碍。 */
const SOFT = new Set(['rug', 'baycushion', 'plant']);

/** 点是否落在多边形内（射线法）。机位要在 L 形房间里挑到真正的空角落。 */
export function pointInPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 家具到某点的「净空」距离（mm）。旋转家具按外接半宽算，宁可保守。 */
export function clearanceAt(x, y, furniture) {
  let best = 9999;
  for (const f of furniture) {
    if (SOFT.has(f.type)) continue;
    const a = (f.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const hw = (f.w / 2) * c + (f.d / 2) * s, hh = (f.w / 2) * s + (f.d / 2) * c;
    const dx = Math.max(0, Math.abs(x - f.cx) - hw), dy = Math.max(0, Math.abs(y - f.cy) - hh);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}

/** 从 (px,py) 朝 (tx,ty) 看，真正落在画面里的家具有多少：越多越值得拍。
 *  用与出片一致的水平视场角判定，而不是「差不多朝那边」——
 *  差一点点，站在电视墙那侧就会把电视甩到画外，只剩一面白墙。 */
export function facingScore(px, py, tx, ty, poly, furniture, { aspect = 1.6 } = {}) {
  const dx = tx - px, dy = ty - py, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const vfov = ROOM_FOV * Math.PI / 180;
  const half = Math.atan(Math.tan(vfov / 2) * Math.max(1, aspect)) * .92;
  let n = 0;
  for (const f of furniture) {
    if (!pointInPoly([f.cx, f.cy], poly)) continue;              // 隔壁房间的不算数
    const vx = f.cx - px, vy = f.cy - py, d = Math.hypot(vx, vy);
    if (!d) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (vx * ux + vy * uy) / d)));
    if (ang > half) continue;
    /* 大件权重高，但每件至少 0.3：电视只有 1450×80，纯按面积算几乎是零，
     * 机位就会挑一个「看不见电视」的墙角，把客厅拍成沙发特写。
     * 「在不在画面里」比「在不在正中间」重要，所以只留 45% 给居中度。 */
    const w = (.3 + Math.min(1, (f.w * f.d) / 1.2e6)) + (FEATURE.has(f.type) ? 1 : 0);
    n += w * (.45 + .55 * (1 - ang / half));
  }
  return Math.min(n, 9) * 120;
}

/**
 * 挑一个房间机位。
 *
 * @param {{poly:number[][]}} room   房间多边形（平面 mm）
 * @param {Array} furniture           当前所有家具
 * @param {{aspect?:number}} opts     画面宽高比（横屏 / 竖屏会选到不同机位）
 * @returns {null | {eye:number[], look:number[], eyeH:number, gap:number, score:number}}
 */
export function pickRoomEye(room, furniture, { aspect = 1.6 } = {}) {
  const poly = room?.poly;
  if (!poly?.length) return null;
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = x1 - x0, h = y1 - y0;
  const eyeH = Math.min(w, h) > 3600 ? 1.52 : 1.44;   // 小房间压低视点，广角下装得下更多

  const cands = [];
  for (const c of ROOM_CORNERS) {
    const px = x0 + w * c.px, py = y0 + h * c.py;
    if (!pointInPoly([px, py], poly)) continue;          // 凸出部分不算角落
    const gap = clearanceAt(px, py, furniture);
    const tx = x0 + w * c.tx, ty = y0 + h * c.ty;
    /* ① 净空（别站进柜子里）② 目标点得在房间里 ③ 这条视线里能装下多少家具（权重最高） */
    const score = Math.min(gap, 600) * .15
      + (pointInPoly([tx, ty], poly) ? 150 : 0)
      + facingScore(px, py, tx, ty, poly, furniture, { aspect });
    cands.push({ px, py, tx, ty, gap, score });
  }
  if (!cands.length) return null;

  /* 硬规则：站得太挤的角落直接淘汰 —— 相机在家具内部时，
   * 无论朝哪看都只能拍到内壁。之前这一条缺失，子女房的机位
   * 直接落在双人床中央（gap = 0），画面是一整块床板。 */
  const roomy = cands.filter(c => c.gap >= MIN_EYE_GAP);
  if (roomy.length) {
    const best = roomy.reduce((a, b) => (b.score > a.score ? b : a));
    return { eye: [best.px, best.py], look: [best.tx, best.ty], eyeH, gap: best.gap, score: best.score };
  }
  /* 全都很挤：退而求其次，选净空最大的那个（总比正对着家具内部强）。 */
  const best = cands.reduce((a, b) => (b.gap > a.gap ? b : a));
  return { eye: [best.px, best.py], look: [best.tx, best.ty], eyeH, gap: best.gap, score: best.score };
}

/* ======================= 「看看自己」的第三人称相机 =======================
 *
 * 这一台相机最容易跑偏：它要拍到人，所以自然地退到人的**前方**；
 * 但人一坐下往往就贴着墙（小孩房的椅子距西墙只有 880mm，还正对着书桌），
 * 退 2m 直接退到墙外 —— 于是画面被剖切墙的深色顶面糊成一大块黑板。
 *
 * 所以这里的原则是：**相机必须留在房间里**。
 * 依次试「正前方 → 前左 → 前右 → 更近的正前方 → 背后」，
 * 第一个既在房间里、又不扎进家具的位置就是答案；
 * 都放不下就退到人正上方（一定在房间里）。
 */

/** 相机候选位：相对 residents 朝向的偏移（沿前方 fwd / 侧向 side，比例 1 = 全长）。
 *  顺序有讲究：先试正前方（构图最正），再试斜前方，最后才是背后。 */
const CAMERA_TRIES = [
  { fwd: 1.00, side: 0.00 },
  { fwd: 0.72, side: 0.69 },
  { fwd: 0.72, side: -0.69 },
  { fwd: -1.00, side: 0.00 },
];

/** 相机拉远距离的档位（mm）。房间越小越先用近的：
 *  小孩房净宽 2760mm，退 1600mm 直接退到墙外。 */
const CAMERA_DISTANCES = [1600, 1150, 800];

/**
 * @param {[number,number]} resident  人的平面坐标（mm）
 * @param {number} angle               朝向（弧度，与 three 的 rotation.y 同约定）
 * @param {number[][]|null} roomPoly   所在房间多边形（mm）；没有就只查家具
 * @param {{distance?:number, height?:number, furniture?:Array}} opts
 * @returns {{eye:[number,number], height:number}}
 */
export function pickResidentCamera(resident, angle, roomPoly, { distance = 1600, height = 1.85, furniture = [] } = {}) {
  const [rx, ry] = resident;
  /* 朝向：模型正面是局部 +Z，绕 Y 转 angle 后落在 (sin, cos) */
  const fx = Math.sin(angle), fy = Math.cos(angle);
  const sx = -fy, sy = fx;                        // 侧向
  const ok = ([x, y]) => {
    if (roomPoly?.length && !pointInPoly([x, y], roomPoly)) return false;
    return clearanceAt(x, y, furniture) >= MIN_EYE_GAP;
  };
  /* 方向优先、距离其次：构图方向比远近重要，所以外层循环方向、内层循环距离。 */
  for (const t of CAMERA_TRIES) {
    for (const d of CAMERA_DISTANCES) {
      const dist = Math.min(d, distance);
      const x = rx + (fx * t.fwd + sx * t.side) * dist;
      const y = ry + (fy * t.fwd + sy * t.side) * dist;
      if (ok([x, y])) return { eye: [x, y], height };
    }
  }
  /* 房间实在塞不下：退到人正上方，俯拍总归看得见人。
   * 高度抬到天花之上（层高 2.8m），此时天花已剖掉，不会挡住视线。 */
  return { eye: [rx, ry], height: height + 1.2 };
}
