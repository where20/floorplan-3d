/* ============================================================
 *  photo-vision.mjs — 户型图「自动识图」（纯函数，零 DOM、零依赖）
 *
 *  不是 CV 模型，也不联网：把位图当二值信号处理（多阈值自适应 + 门洞桥接），
 *  找出长直墙线，再按四条边的像素覆盖率反推房间矩形，并用 IoU 去掉重复框。
 *  目的是让「传一张图」立刻有可编辑结果，用户只需核对 / 微调，而不是从零描框。
 *  识别结果永远允许人工改，且不假装 100% 准确。
 *
 *  输入 { width, height, data }（RGBA，与 Canvas ImageData 同形），
 *  输出 { hLines, vLines, rooms, outer, mmPerPx, confidence, coverage, hint }。
 *  可在 Node 里用合成图直接单测。
 * ============================================================ */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const rectArea = rect => (rect[2] - rect[0]) * (rect[3] - rect[1]);

export const VISION_DEFAULTS = Object.freeze({
  gap: 4,                 // 一条墙线允许被噪点 / 抗锯齿打断的像素数
  doorRatio: 0.14,        // 门洞最大宽度占该方向图幅的比例（示例图 70px / 900px）
  doorMinSolid: 0.30,     // 桥接段内实心暗像素占比下限，挡住文字笔画
  doorMaxBreaks: 3,       // 一条墙线最多桥接几处门洞
  band: 3,                // 统计边覆盖率时向两侧扩展的行/列数（容忍粗墙与细墙）
  peakDist: 0,            // 0 = 按图幅自适应（粗墙的双边线会合并成一条）
  hWallRatio: 0.17,       // 水平墙至少占图宽的比例
  vWallRatio: 0.17,       // 垂直墙至少占图高的比例
  sideMin: 0.55,          // 房间某条边的暗像素覆盖率下限
  minSideRatio: 0.06,     // 房间最小边长占图宽/高的比例
  minAreaRatio: 0.006,    // 房间最小面积占整图比例
  speckRatio: 0.06,       // 小连通块阈值：小于最大连通块 6% 的当家具/文字清掉
  totalWidthMm: 8000,     // 估算比例时假设这套房的横向总宽（可在 UI 改）
  dedupeIou: 0.62,        // 两个房间框交并比超过此值视为重复，只留面积大的
  thresholds: null,       // 可选：强制指定候选二值化阈值数组（调试 / 调灵敏度）
  maxLines: 40,
  maxRooms: 24,
});

/** RGBA → 8bit 灰度（整数近似 0.299/0.587/0.114） */
export function toGrayscale(image) {
  if (!image || !(image.width > 0) || !(image.height > 0) || !image.data) {
    throw new TypeError('image needs { width, height, data(RGBA) }');
  }
  const { width: w, height: h, data } = image;
  if (data.length < w * h * 4) throw new TypeError('image.data is too short for RGBA');
  const gray = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
  }
  return gray;
}

/** Otsu 类间方差最大化。白底黑线的户型图两峰分明，比固定阈值抗扫描件泛黄 */
export function otsuThreshold(gray) {
  const hist = new Uint32Array(256);
  for (const v of gray) hist[v]++;
  const total = gray.length;
  if (!total) return 128;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let wB = 0, sumB = 0, best = -1, threshold = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = total - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) { best = between; threshold = t; }
  }
  /* 极端图（几乎全白 / 全黑）时 Otsu 会漂到两端，夹到可用区间 */
  return clamp(threshold, 96, 210);
}

/** 一条扫描线上「最长连续暗段」，允许 gap 个亮像素桥接（门洞、抗锯齿断点） */
export function longestDarkRun(darkAt, n, gap = VISION_DEFAULTS.gap) {
  let bestStart = 0, bestLen = 0, segStart = -1, lastDark = -1;
  for (let i = 0; i < n; i++) {
    if (!darkAt(i)) continue;
    if (segStart < 0 || i - lastDark > gap + 1) segStart = i;
    lastDark = i;
    const len = lastDark - segStart + 1;
    if (len > bestLen) { bestLen = len; bestStart = segStart; }
  }
  return [bestStart, bestLen];
}

/**
 * 门洞会把一整道墙切成两三段，只看「最长连续暗段」会把这类墙判丢
 * （示例图横墙 110 + 200px，中间 70px 门洞，阈值却是 252px）。
 * 但直接把 gap 放大又会把文字的短笔画连成假墙，所以单独做「门洞桥接」：
 * 允许少量、有限长度的断开，并要求桥接后实心暗像素占比足够高。
 * 返回 [起点, 桥接后的最长跨度]，可直接当投影分数用。
 */
export function bridgedDarkRun(darkAt, n, {
  gap = VISION_DEFAULTS.gap,
  maxDoor = 0,
  minSolid = VISION_DEFAULTS.doorMinSolid,
  maxBreaks = VISION_DEFAULTS.doorMaxBreaks,
} = {}) {
  const [start0, len0] = longestDarkRun(darkAt, n, gap);
  let bestStart = start0, best = len0;
  let start = -1, lastDark = -1, solid = 0, breaks = 0, doorGap = 0;
  const flush = () => {
    if (start < 0) return;
    const span = lastDark - start + 1;
    if (span > best && solid / span >= minSolid) { best = span; bestStart = start; }
  };
  for (let i = 0; i < n; i++) {
    if (!darkAt(i)) continue;
    if (start >= 0) {
      const hole = i - lastDark - 1;
      if (hole > gap) {
        if (hole <= maxDoor && breaks < maxBreaks && doorGap + hole <= maxDoor) {
          breaks++; doorGap += hole;             // 门洞：连过去，但不算实心像素
        } else {
          flush();                              // 空白太长 / 断开太多 → 另起一段
          start = i; solid = 0; breaks = 0; doorGap = 0;
        }
      }
    } else {
      start = i; solid = 0; breaks = 0; doorGap = 0;
    }
    solid++;
    lastDark = i;
  }
  flush();
  return [bestStart, best];
}

/** 投影峰值 + 非极大抑制 → 墙线坐标（升序） */
export function linePeaks(scores, minValue, minDist = VISION_DEFAULTS.peakDist, maxLines = VISION_DEFAULTS.maxLines) {
  const cand = [];
  for (let i = 0; i < scores.length; i++) if (scores[i] >= minValue) cand.push([scores[i], i]);
  cand.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const picked = [];
  for (const [, i] of cand) {
    if (picked.every(p => Math.abs(p - i) >= minDist)) picked.push(i);
    if (picked.length >= maxLines) break;
  }
  return picked.sort((a, b) => a - b);
}

/**
 * 一段墙的统计（axis='h' 沿 x 方向、y=fixed；axis='v' 沿 y 方向、x=fixed）。
 *  solid   —— 暗像素占比，判断「这里是不是真有墙」
 *  bridged —— 允许门洞 / 抗锯齿断开后最长跨度占比，判断「这堵墙有没有被门断成两半」
 * 门洞是户型图常态：短墙开一扇 800 的门就吃掉一半长度，只看 solid 会把整间房判丢。
 * band 允许粗墙（8~20px）与细线（2px）都算命中。
 */
export function edgeStats(dark, w, h, fixed, from, to, axis, band = VISION_DEFAULTS.band, maxDoor = 0) {
  const limit = axis === 'h' ? w : h;
  const lo = Math.max(0, Math.round(from)), hi = Math.min(limit - 1, Math.round(to));
  const len = hi - lo + 1;
  if (len <= 0) return { solid: 0, bridged: 0, len: 0 };
  const bits = new Uint8Array(len);
  let hitCount = 0;
  for (let t = lo; t <= hi; t++) {
    let hit = 0;
    if (axis === 'h') {
      for (let yy = Math.max(0, fixed - band); yy <= Math.min(h - 1, fixed + band); yy++) {
        if (dark[yy * w + t]) { hit = 1; break; }
      }
    } else {
      for (let xx = Math.max(0, fixed - band); xx <= Math.min(w - 1, fixed + band); xx++) {
        if (dark[t * w + xx]) { hit = 1; break; }
      }
    }
    bits[t - lo] = hit;
    hitCount += hit;
  }
  const bridged = bridgedDarkRun(i => bits[i], len, {
    gap: 2, maxDoor, minSolid: 0.28, maxBreaks: VISION_DEFAULTS.doorMaxBreaks,
  })[1];
  return { solid: hitCount / len, bridged: bridged / len, len };
}

const contains = (big, small) => big[0] <= small[0] && big[1] <= small[1]
  && big[2] >= small[2] && big[3] >= small[3];

/** 交并比：网格枚举偶尔会给出两个高度重叠、但互不包含的近似房间框 */
export function iou(a, b) {
  const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]);
  const x1 = Math.min(a[2], b[2]), y1 = Math.min(a[3], b[3]);
  if (x1 <= x0 || y1 <= y0) return 0;
  const inter = (x1 - x0) * (y1 - y0);
  const total = rectArea(a) + rectArea(b) - inter;
  return total > 0 ? inter / total : 0;
}

/** 由外轮廓像素宽 + 用户填的「总宽多少 mm」估算每像素毫米数 */
export function estimateScale(outerWidthPx, totalWidthMm = VISION_DEFAULTS.totalWidthMm) {
  if (!(outerWidthPx > 0) || !(Number(totalWidthMm) > 0)) return 0;
  return r2(Number(totalWidthMm) / outerWidthPx * 1000) / 1000;
}

/**
 * 剔除「文字 / 图标类」小连通块。真实户型图里，房间名、尺寸数字、家具图标
 * 都是独立的、接近方块的小块；墙体即使被门切断也是细长的（长宽比很大），
 * 因此按「两个方向都小 + 长宽比接近 1」判定，而不是单纯按像素数，
 * 否则一截 1.1m 的短墙会被当成噪点删掉，整间房跟着消失。
 * 返回被清掉的像素数。
 */
export function pruneSpecks(dark, w, h, {
  maxSpan = 0.2, maxAspect = 3.5, maxShare = 0.02,
} = {}) {
  const n = w * h;
  const label = new Int32Array(n).fill(-1);
  const stack = new Int32Array(n);
  const comps = [];
  for (let start = 0; start < n; start++) {
    if (!dark[start] || label[start] >= 0) continue;
    const id = comps.length;
    let top = 0, count = 0;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    stack[top++] = start;
    label[start] = id;
    while (top) {
      const p = stack[--top];
      count++;
      const x = p % w, y = (p - x) / w;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && dark[p - 1] && label[p - 1] < 0) { label[p - 1] = id; stack[top++] = p - 1; }
      if (x + 1 < w && dark[p + 1] && label[p + 1] < 0) { label[p + 1] = id; stack[top++] = p + 1; }
      if (y > 0 && dark[p - w] && label[p - w] < 0) { label[p - w] = id; stack[top++] = p - w; }
      if (y + 1 < h && dark[p + w] && label[p + w] < 0) { label[p + w] = id; stack[top++] = p + w; }
    }
    comps.push({ count, bw: x1 - x0 + 1, bh: y1 - y0 + 1 });
  }
  if (!comps.length) return { removed: 0, kept: 0 };
  const largestId = comps.reduce((best, c, i) => (c.count > comps[best].count ? i : best), 0);
  let removed = 0, kept = 0;
  const drop = comps.map((c, i) => {
    if (i === largestId) return false;                       // 墙体主连通块永不删
    const aspect = Math.max(c.bw / Math.max(1, c.bh), c.bh / Math.max(1, c.bw));
    const small = c.bw < w * maxSpan && c.bh < h * maxSpan;
    const tiny = (c.bw * c.bh) / (w * h) < maxShare;
    return small && tiny && aspect < maxAspect;
  });
  for (let i = 0; i < n; i++) {
    if (!dark[i]) continue;
    if (drop[label[i]]) { dark[i] = 0; removed++; } else kept++;
  }
  return { removed, kept };
}

/**
 * 对一张二值图做一次完整的墙线 / 房间推断。
 * 抽成独立函数是为了让 detectRooms() 能在多个阈值下复用并择优。
 *
 * 算法：墙线投影 → 双向区间扫描 → 去重。
 * 只在「相邻两条墙线」之间成房间，并且要求候选区间的四条边都能在图上找到墙。
 * 为什么要双向扫两遍（先按竖向区间找横墙，再按横向区间找竖墙）：
 *   · 一间房常跨两行两列（右侧客厅跨两行），单遍扫描会把它切成碎块；
 *     另一遍会给出完整外框，去重时按面积保留大的、丢掉碎块；
 *   · 一堵墙往往只存在于某一列（左侧隔墙只到 x=400），
 *     另一遍扫描能用局部覆盖率把它识别出来，不会因为「整行不全」被丢掉。
 */
/** 门洞去重（同一条墙上粗带的两侧可能各报一次）并按长度取前 40 个 */
function capOpenings(list) {
  const out = [];
  for (const o of list) {
    const dup = out.some(k => k.axis === o.axis && Math.abs(k.at - o.at) <= 20
      && Math.abs(k.from - o.from) <= 20 && Math.abs(k.to - o.to) <= 20);
    if (!dup) out.push(o);
  }
  return out.slice(0, 40);
}

function analyzeDark(dark, w, h, opt) {
  /* 行 / 列的暗段跨度当作「这里有一条墙」的证据：以最长连续段打底
     （文字短笔画不会被误判成墙），再叠加门洞桥接，避免一道内墙被门切断后整条消失。 */
  const rowDoor = Math.max(opt.gap * 2, Math.round(w * opt.doorRatio));
  const colDoor = Math.max(opt.gap * 2, Math.round(h * opt.doorRatio));
  const rowOpt = { gap: opt.gap, maxDoor: rowDoor, minSolid: opt.doorMinSolid, maxBreaks: opt.doorMaxBreaks };
  const colOpt = { gap: opt.gap, maxDoor: colDoor, minSolid: opt.doorMinSolid, maxBreaks: opt.doorMaxBreaks };
  const rowScore = new Float32Array(h);
  const colScore = new Float32Array(w);
  for (let y = 0; y < h; y++) rowScore[y] = bridgedDarkRun(x => dark[y * w + x], w, rowOpt)[1];
  for (let x = 0; x < w; x++) colScore[x] = bridgedDarkRun(y => dark[y * w + x], h, colOpt)[1];

  /* 粗墙在图上是一条 8~20px 的暗带，投影会在带的两侧各出一个峰。
     峰间距按图幅自适应（0.03 × 短边，夹在 14~30px），否则一道墙会被当成两道。 */
  const peakDist = opt.peakDist > 0 ? opt.peakDist : clamp(Math.round(Math.min(w, h) * 0.03), 14, 30);
  const hLines = linePeaks(rowScore, w * opt.hWallRatio, peakDist, opt.maxLines);
  const vLines = linePeaks(colScore, h * opt.vWallRatio, peakDist, opt.maxLines);

  const minSideX = Math.max(24, w * opt.minSideRatio);
  const minSideY = Math.max(24, h * opt.minSideRatio);
  const minArea = w * h * opt.minAreaRatio;
  const rooms = [];

  /** 候选矩形：四条边都要有墙（门洞按 bridged 折算）。open = 缺墙的边数 */
  const measure = (x0, y0, x1, y1) => {
    const edges = [
      edgeStats(dark, w, h, y0, x0, x1, 'h', opt.band, colDoor),
      edgeStats(dark, w, h, y1, x0, x1, 'h', opt.band, colDoor),
      edgeStats(dark, w, h, x0, y0, y1, 'v', opt.band, rowDoor),
      edgeStats(dark, w, h, x1, y0, y1, 'v', opt.band, rowDoor),
    ];
    let open = 0, sum = 0;
    for (const e of edges) {
      const got = Math.max(e.solid, e.bridged * 0.92);
      if (e.solid < opt.sideMin * 0.55 && e.bridged < 0.82) open++;
      sum += got;
    }
    if (open > 1) return null;                       // 两条边都没有墙 → 不是一个封闭空间
    const score = sum / 4;
    return score >= (open ? 0.42 : opt.sideMin * 0.8) ? { score, open } : null;
  };
  const pushRoom = (rect, found) => {
    const area = rectArea(rect);
    if (area < minArea) return;
    rooms.push({ rect, score: r2(found.score), area: r2(area), open: found.open });
  };

  /* 竖向区间：固定两列墙，找这段里确实有墙的横线 */
  for (let i = 0; i < vLines.length - 1; i++) {
    const x0 = vLines[i], x1 = vLines[i + 1];
    if (x1 - x0 < minSideX) continue;
    const hs = hLines.filter(y => {
      const e = edgeStats(dark, w, h, y, x0, x1, 'h', opt.band, colDoor);
      return e.solid >= opt.sideMin * 0.8 || e.bridged >= 0.9;
    });
    for (let k = 0; k < hs.length - 1; k++) {
      const y0 = hs[k], y1 = hs[k + 1];
      if (y1 - y0 < minSideY) continue;
      const found = measure(x0, y0, x1, y1);
      if (found) pushRoom([x0, y0, x1, y1], found);
    }
  }

  /* 横向区间：固定两行墙，找这段里确实有墙的竖线（补上跨列的大房间） */
  for (let j = 0; j < hLines.length - 1; j++) {
    const y0 = hLines[j], y1 = hLines[j + 1];
    if (y1 - y0 < minSideY) continue;
    const vs = vLines.filter(x => {
      const e = edgeStats(dark, w, h, x, y0, y1, 'v', opt.band, rowDoor);
      return e.solid >= opt.sideMin * 0.8 || e.bridged >= 0.9;
    });
    for (let k = 0; k < vs.length - 1; k++) {
      const x0 = vs[k], x1 = vs[k + 1];
      if (x1 - x0 < minSideX) continue;
      const found = measure(x0, y0, x1, y1);
      if (found) pushRoom([x0, y0, x1, y1], found);
    }
  }

  /* 先收「四边都闭合」的，再收「只缺一条边」的：后者只用来补开放式客厅，
     不能盖掉已经成立的房间，否则一个残缺大框会把整排房间吃掉。 */
  rooms.sort((a, b) => a.open - b.open || b.area - a.area);
  const kept = [];
  for (const r of rooms) {
    const clash = kept.some(k => contains(k.rect, r.rect) || contains(r.rect, k.rect)
      || iou(k.rect, r.rect) >= 0.25);
    if (clash) continue;
    kept.push(r);
    if (kept.length >= opt.maxRooms) break;
  }

  /* 相邻且中间确实没有墙的框合成一间：开放式客厅 / 餐厅常被错切成两块 */
  const tol = Math.max(3, Math.round(Math.min(w, h) * 0.012));
  const noWall = (fixed, from, to, axis) => {
    const e = edgeStats(dark, w, h, fixed, from, to, axis, opt.band, axis === 'h' ? colDoor : rowDoor);
    return e.bridged < 0.55 && e.solid < 0.5;
  };
  const tryUnion = (a, b) => {
    const [ax0, ay0, ax1, ay1] = a, [bx0, by0, bx1, by1] = b;
    if (Math.abs(ax0 - bx0) <= tol && Math.abs(ax1 - bx1) <= tol) {
      const seam = Math.abs(ay1 - by0) <= tol ? ay1 : Math.abs(ay0 - by1) <= tol ? ay0 : null;
      if (seam != null && noWall(seam, Math.max(ax0, bx0), Math.min(ax1, bx1), 'h'))
        return [Math.min(ax0, bx0), Math.min(ay0, by0), Math.max(ax1, bx1), Math.max(ay1, by1)];
    }
    if (Math.abs(ay0 - by0) <= tol && Math.abs(ay1 - by1) <= tol) {
      const seam = Math.abs(ax1 - bx0) <= tol ? ax1 : Math.abs(ax0 - bx1) <= tol ? ax0 : null;
      if (seam != null && noWall(seam, Math.max(ay0, by0), Math.min(ay1, by1), 'v'))
        return [Math.min(ax0, bx0), Math.min(ay0, by0), Math.max(ax1, bx1), Math.max(ay1, by1)];
    }
    return null;
  };
  const merged = [];
  for (const r of kept.slice().sort((a, b) => b.area - a.area)) {
    let rect = r.rect, score = r.score, open = r.open;
    for (let guard = 0; guard < 6; guard++) {
      const hit = merged.findIndex(m => tryUnion(rect, m.rect));
      if (hit < 0) break;
      const other = merged.splice(hit, 1)[0];
      rect = tryUnion(rect, other.rect);
      score = (score + other.score) / 2;
      open = Math.min(open, other.open);
    }
    merged.push({ rect, score: r2(score), area: r2(rectArea(rect)), open });
  }
  merged.sort((a, b) => b.area - a.area);
  kept.length = 0;
  kept.push(...merged.slice(0, opt.maxRooms));

  /* ---- 外墙壳：把「贯穿整幅图」的墙线当成房子边界 ----
     尺寸标注线、家具阴影也会被识别成墙，它们围出来的窄条常被当成小房间（卫生间）。
     落在墙壳外面的框一律丢掉；找不到壳（图纸本身残缺）就不做这一步。 */
  const spansAll = (fixed, axis) => {
    const e = edgeStats(dark, w, h, fixed, 0, (axis === 'h' ? w : h) - 1, axis, opt.band,
      axis === 'h' ? colDoor : rowDoor);
    return e.solid >= 0.6 || e.bridged >= 0.85;
  };
  const shellH = hLines.filter(y => spansAll(y, 'h'));
  const shellV = vLines.filter(x => spansAll(x, 'v'));
  if (shellH.length >= 2 && shellV.length >= 2) {
    const shell = [Math.min(...shellV), Math.min(...shellH), Math.max(...shellV), Math.max(...shellH)];
    const inside = kept.filter(r => {
      const x0 = Math.max(r.rect[0], shell[0]), y0 = Math.max(r.rect[1], shell[1]);
      const x1 = Math.min(r.rect[2], shell[2]), y1 = Math.min(r.rect[3], shell[3]);
      if (x1 <= x0 || y1 <= y0) return false;
      return ((x1 - x0) * (y1 - y0)) / r.area >= 0.8;
    });
    if (inside.length) {
      kept.length = 0;
      kept.push(...inside);
    }
  }


  /* ---- 门洞：墙线上「两侧都有墙、中间空一段」的位置就是门 ----
     这不只是额外信息：体检的「挡门」规则、一键修复的禁放区、3D 的门扇都要靠它。
     没有门的图片户型，体检就只能查重叠，用户会觉得「一键修复永远是灰的」。 */
  const openings = [];
  const bitsAt = (fixed, t, axis) => {
    if (axis === 'h') {
      for (let yy = Math.max(0, fixed - opt.band); yy <= Math.min(h - 1, fixed + opt.band); yy++) {
        if (dark[yy * w + t]) return 1;
      }
      return 0;
    }
    for (let xx = Math.max(0, fixed - opt.band); xx <= Math.min(w - 1, fixed + opt.band); xx++) {
      if (dark[t * w + xx]) return 1;
    }
    return 0;
  };
  const scanGaps = (lines, axis) => {
    const limit = axis === 'h' ? w : h;
    const minGap = Math.max(12, Math.round(limit * 0.03));
    const maxGap = Math.max(minGap + 8, Math.round(limit * 0.17));
    for (const fixed of lines) {
      const bits = new Uint8Array(limit);
      for (let t = 0; t < limit; t++) bits[t] = bitsAt(fixed, t, axis);
      let i = 0;
      while (i < limit) {
        if (bits[i]) { i++; continue; }
        let j = i;
        while (j < limit && !bits[j]) j++;
        const len = j - i;
        if (len >= minGap && len <= maxGap) {
          let left = 0, right = 0;
          for (let k = i - 1; k >= Math.max(0, i - 12); k--) left += bits[k];
          for (let k = j; k < Math.min(limit, j + 12); k++) right += bits[k];
          if (left >= 8 && right >= 8) openings.push({ axis, at: fixed, from: i, to: j });
        }
        i = j;
      }
    }
  };
  scanGaps(hLines, 'h');
  scanGaps(vLines, 'v');

  const outer = kept.length ? [
    Math.min(...kept.map(r => r.rect[0])), Math.min(...kept.map(r => r.rect[1])),
    Math.max(...kept.map(r => r.rect[2])), Math.max(...kept.map(r => r.rect[3])),
  ] : null;
  const avgScore = kept.length ? kept.reduce((s, r) => s + r.score, 0) / kept.length : 0;
  return { hLines, vLines, rooms: kept, outer, avgScore, cells: rooms.length, openings: capOpenings(openings) };
}

/**
 * 主入口：位图 → 墙线 / 房间矩形 / 比例估算 / 置信度 / 边覆盖率。
 * options 覆盖 VISION_DEFAULTS 任意项。
 *
 * 白底黑线图纸两峰分明，Otsu 通常一次就够；但扫描件泛黄、浅灰细线、
 * 或图上有大面积深色文字时 Otsu 会漂，导致整道墙消失。所以再试几个阈值，
 * 按「房间数 × 平均边覆盖率」择优。结果足够可信时立即收敛，
 * 常规图纸仍只跑一次，不会把识别拖慢。
 */
export function detectRooms(image, options = {}) {
  const opt = { ...VISION_DEFAULTS, ...options };
  const { width: w, height: h } = image ?? {};
  if (!(w > 0) || !(h > 0)) throw new TypeError('image needs positive width/height');

  const gray = toGrayscale(image);
  const otsu = otsuThreshold(gray);
  const autoThresholds = [otsu, clamp(otsu - 30, 96, 210), clamp(otsu + 60, 96, 210), 200];
  const forced = Array.isArray(opt.thresholds) && opt.thresholds.length
    ? opt.thresholds.map(Number).filter(v => Number.isFinite(v) && v > 0 && v < 256)
    : autoThresholds;
  const thresholds = [...new Set(forced.length ? forced : autoThresholds)];
  let best = null, bestQuality = -1, darkestInk = 0;

  for (const threshold of thresholds) {
    const dark = new Uint8Array(w * h);
    let darkCount = 0;
    for (let i = 0; i < gray.length; i++) {
      if (gray[i] < threshold) { dark[i] = 1; darkCount++; }
    }
    const inkRatio = darkCount / dark.length;
    darkestInk = Math.max(darkestInk, inkRatio);
    /* 该阈值下几乎全黑（照片 / 反色扫描件）：跳过，别硬算出一堆假房间 */
    if (inkRatio > 0.55) continue;
    /* 清掉家具线稿 / 文字 / 噪点这类小连通块，只留下彼此相连的墙体 */
    pruneSpecks(dark, w, h, { minRatio: opt.speckRatio });
    const result = analyzeDark(dark, w, h, opt);
    /* 择优不能只看房间数：碎片化（一道墙裂成两间）会白赚房间数。
       同时看边界扎实程度与「房间覆盖了图纸多少面积」，再把数量收益封顶。 */
    const covered = result.rooms.reduce((sum, r) => sum + r.area, 0) / (w * h);
    const quality = result.rooms.length
      ? (0.4 + result.avgScore) * (0.55 + 0.45 * Math.min(1, covered / 0.45))
        + 0.05 * Math.min(result.rooms.length, 6)
      : 0;
    if (quality > bestQuality) {
      bestQuality = quality;
      best = { ...result, threshold, inkRatio, covered };
    }
    const confidence = result.rooms.length
      ? clamp(0.3 + Math.min(result.rooms.length, 5) * 0.11 + result.avgScore * 0.2, 0, 0.98)
      : 0;
    if (confidence >= 0.8 && result.rooms.length >= 2) break;
  }

  /* 所有阈值都几乎全黑：明确告诉用户换图，而不是给一堆假房间 */
  if (!best) {
    return { hLines: [], vLines: [], rooms: [], outer: null, mmPerPx: 0,
      inkRatio: r2(darkestInk), threshold: otsu, confidence: 0, coverage: 0,
      hint: '这张图深色区域太多，可能不是白底黑白户型图；建议换图或手动描房间' };
  }

  const { hLines, vLines, rooms: kept, outer, avgScore, threshold, inkRatio, covered, openings } = best;
  const mmPerPx = outer ? estimateScale(outer[2] - outer[0], opt.totalWidthMm) : 0;
  const confidence = kept.length
    ? r2(clamp(0.3 + Math.min(kept.length, 5) * 0.11 + avgScore * 0.2, 0, 0.98))
    : 0;
  const coverage = r2(avgScore);

  let hint;
  if (!kept.length) hint = '没识别到闭合房间；可以换更清晰的黑白图纸，或切到手动描框（拖框就能补房间）';
  else if (confidence < 0.6 || coverage < 0.55) hint = `识别到 ${kept.length} 个房间，图纸线条偏淡或有干扰，请对照原图增删房间框再生成`;
  else hint = `自动识别到 ${kept.length} 个房间，比例按总宽 ${(opt.totalWidthMm / 1000).toFixed(1)} m 估算；请核对后再生成`;

  return {
    hLines, vLines, rooms: kept, outer, mmPerPx, confidence, coverage,
    /* 墙线上的门洞（图片像素坐标）：工作台据此生成 DOORS，体检 / 修复 / 3D 门扇才有依据 */
    openings: openings ?? [],
    inkRatio: r2(inkRatio), threshold,
    /* 房间总面积占图纸的比例：用户能据此判断「是不是漏了整块区域」 */
    areaShare: r2(covered ?? 0),
    hint,
  };
}

/** 识别出的矩形 → 可直接塞进 photo-plan spec 的 rooms。
 *  命名按「面积排名 + 长宽比」给建议：最大间当客厅，极小间当卫生间，
 *  狭长小间当过道，其余依次主卧 / 次卧 / 书房。只是建议，第 ② 步仍可逐个改名。 */
export const ROOM_NAME_HINTS = Object.freeze(['客厅', '主卧', '次卧', '厨房', '卫生间', '餐厅', '书房', '阳台', '玄关', '过道']);
/* 面积排名靠前的房间名册：中国两居/三居的常见组合是「客厅 + 主卧 + 次卧 + 厨房 + 卫生间」，
   照这个顺序补位比连出两个「次卧」更接近实际，用户在 ② 步改一个字即可。 */
const NEXT_NAMES = ['主卧', '次卧', '厨房', '卫生间', '书房', '阳台', '儿童房', '多功能房'];

export function roomsToSpec(detected, { mat = 'wood' } = {}) {
  const items = detected.slice(0, VISION_DEFAULTS.maxRooms);
  const areas = items.map(r => r.area ?? rectArea(r.rect));
  const maxArea = Math.max(1, ...areas);
  const totalArea = areas.reduce((sum, a) => sum + a, 0) || 1;
  const named = new Map();
  let nextName = 0;

  /* 面积从大到小依次命名：最大的给客厅，其余按名册补位 */
  const order = areas.map((a, i) => i).sort((a, b) => areas[b] - areas[a]);
  for (const i of order) {
    const [x0, y0, x1, y1] = items[i].rect;
    const spanX = Math.abs(x1 - x0) || 1, spanY = Math.abs(y1 - y0) || 1;
    const aspect = Math.max(spanX / spanY, spanY / spanX);
    const share = areas[i] / totalArea;
    const isFirst = i === order[0];
    if (isFirst && aspect < 2.6) named.set(i, '客厅');
    else if (share < 0.08 && !isFirst) named.set(i, '卫生间');
    else if (aspect >= 2.2 && share < 0.26) named.set(i, '过道');
    else named.set(i, NEXT_NAMES[nextName++] ?? `房间 ${i + 1}`);
  }

  return items.map((r, i) => ({
    id: `room-${i + 1}`,
    name: named.get(i) ?? `房间 ${i + 1}`,
    rect: r.rect.map(v => Math.round(v)),
    mat,
    /* 面积占比留给工作台显示，方便用户一眼看出漏没漏整块区域 */
    share: r2(areas[i] / maxArea),
  }));
}
