/* 自动识图纯函数单测：用程序合成的 RGBA 图验证墙线检测 / 房间推断 / 比例估算。
 * 零 DOM，可直接在 Node 跑；浏览器工作台通过 importmap 引用同一份实现。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VISION_DEFAULTS, toGrayscale, otsuThreshold, longestDarkRun, bridgedDarkRun, linePeaks,
  iou, estimateScale, detectRooms, roomsToSpec, ROOM_NAME_HINTS, pruneSpecks,
} from '@floorplan/design-domain/photo-vision';

/** 造一张白底黑线的户型图：外框 + 一道竖墙 + 半道横墙 = 3 个房间 */
function makePlan({ w = 900, h = 660, ink = true, hDoor = false } = {}) {
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  const px = (x, y, v = 0) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = (y * w + x) * 4;
    data[p] = data[p + 1] = data[p + 2] = v;
    data[p + 3] = 255;
  };
  const hline = (x0, x1, y, t = 4) => { for (let yy = y - t; yy <= y + t; yy++) for (let x = x0; x <= x1; x++) px(x, yy); };
  const vline = (y0, y1, x, t = 4) => { for (let xx = x - t; xx <= x + t; xx++) for (let y = y0; y <= y1; y++) px(xx, y); };
  if (ink) {
    hline(80, 820, 80); hline(80, 820, 560);
    vline(80, 560, 80); vline(80, 560, 820);
    vline(80, 560, 460, 3); hline(80, 460, 340, 3);
    /* 门洞：内墙上挖一段白，边覆盖率必须容忍 */
    for (let y = 400; y <= 470; y++) for (let x = 456; x <= 464; x++) px(x, y, 255);
    /* 横墙也挖门洞（示例图的真实形态）：110px + 70px 洞 + 200px */
    if (hDoor) for (let y = 335; y <= 345; y++) for (let x = 190; x <= 260; x++) px(x, y, 255);
    /* 文字噪点：短笔画不能被当成墙 */
    for (let x = 200; x < 260; x++) for (let y = 200; y < 212; y++) if ((x + y) % 3) px(x, y, 60);
  }
  return { width: w, height: h, data };
}

/** 浅灰细线（灰度 175）+ 少量纯黑文字：模拟 Otsu 漂移的泛黄扫描件 */
function makeFaintPlan() {
  const w = 900, h = 660;
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  const px = (x, y, v) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = (y * w + x) * 4;
    data[p] = data[p + 1] = data[p + 2] = v;
    data[p + 3] = 255;
  };
  const hline = (x0, x1, y, t = 4) => { for (let yy = y - t; yy <= y + t; yy++) for (let x = x0; x <= x1; x++) px(x, yy, 175); };
  const vline = (y0, y1, x, t = 4) => { for (let xx = x - t; xx <= x + t; xx++) for (let y = y0; y <= y1; y++) px(xx, y, 175); };
  hline(80, 820, 80); hline(80, 820, 560);
  vline(80, 560, 80); vline(80, 560, 820);
  vline(80, 560, 460, 3); hline(80, 460, 340, 3);
  for (let x = 200; x < 260; x++) for (let y = 200; y < 212; y++) if ((x + y) % 3) px(x, y, 0);
  return { width: w, height: h, data };
}

test('toGrayscale / otsuThreshold：白底黑线能被分开', () => {
  const img = makePlan();
  const gray = toGrayscale(img);
  assert.equal(gray.length, img.width * img.height);
  assert.equal(gray[0], 255, '左上空白是白');
  assert.ok(gray[80 * img.width + 300] < 30, '墙线是黑');
  const threshold = otsuThreshold(gray);
  assert.ok(threshold >= 96 && threshold <= 210);
  assert.throws(() => toGrayscale({ width: 2, height: 2, data: new Uint8Array(4) }), /too short/);
});

test('longestDarkRun：允许门洞打断，且只数最长的一段', () => {
  const bits = [0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1];
  const at = i => bits[i];
  assert.deepEqual(longestDarkRun(at, bits.length, 1), [1, 7], '中间 1 个亮像素被桥接');
  assert.deepEqual(longestDarkRun(at, bits.length, 0), [1, 3], 'gap=0 时取第一段');
  assert.deepEqual(longestDarkRun(() => 0, 20, 3), [0, 0]);
});

test('bridgedDarkRun：门洞可桥接，但文字碎笔画不会被连成假墙', () => {
  const bits = new Array(380).fill(0);
  for (let x = 0; x < 110; x++) bits[x] = 1;          // 110px 墙
  for (let x = 180; x < 380; x++) bits[x] = 1;        // 70px 门洞 + 200px 墙
  const at = i => bits[i];
  assert.deepEqual(longestDarkRun(at, 380, 4), [180, 200], '只看最长段会漏掉半道墙');
  assert.deepEqual(bridgedDarkRun(at, 380, { gap: 4, maxDoor: 90 }), [0, 380]);
  assert.equal(bridgedDarkRun(at, 380, { gap: 4, maxDoor: 20 })[1], 200, '门洞过宽不桥接');
  const sparse = new Array(600).fill(0);
  for (let i = 0; i < 600; i += 12) sparse[i] = sparse[i + 1] = 1;
  const len = bridgedDarkRun(i => sparse[i], 600, { gap: 4, maxDoor: 60 })[1];
  assert.ok(len < 100, `稀疏笔画不能连成长墙：${len}`);
});

test('linePeaks：粗墙只保留一个峰值，按坐标升序返回', () => {
  const scores = [0, 4, 9, 8, 2, 0, 0, 7, 9, 6, 0];
  assert.deepEqual(linePeaks(scores, 5, 3), [2, 8], '2/3/4 与 7/8/9 各聚成一条');
  assert.deepEqual(linePeaks([0, 0, 0], 5, 3), []);
});

test('iou：交并比用于剔除高度重叠、但互不包含的近似房间框', () => {
  assert.equal(iou([0, 0, 100, 100], [0, 0, 100, 100]), 1);
  assert.equal(iou([0, 0, 100, 100], [200, 200, 300, 300]), 0);
  assert.ok(iou([0, 0, 100, 100], [10, 10, 110, 110]) > VISION_DEFAULTS.dedupeIou);
  assert.ok(iou([0, 0, 100, 100], [80, 80, 180, 180]) < VISION_DEFAULTS.dedupeIou);
});

test('estimateScale：总宽换算 mm/px，非法输入返回 0', () => {
  assert.equal(estimateScale(800, 8000), 10);
  assert.equal(estimateScale(740, 7400), 10);
  assert.equal(estimateScale(0, 8000), 0);
  assert.equal(estimateScale(800, 0), 0);
});

test('detectRooms：合成三室图识别出 3 个闭合房间并给出比例估算', () => {
  const result = detectRooms(makePlan());
  assert.equal(result.rooms.length, 3, `实际 ${JSON.stringify(result.rooms.map(r => r.rect))}`);
  assert.ok(result.hLines.length >= 3 && result.vLines.length >= 3);
  const near = (a, b, tol = 8) => Math.abs(a - b) <= tol;
  const rects = result.rooms.map(r => r.rect).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  assert.ok(near(rects[0][0], 80) && near(rects[0][1], 80), '左上房间左上角');
  assert.ok(near(rects[0][2], 460) && near(rects[0][3], 340), '客厅右下角');
  assert.ok(near(rects[2][0], 460) && near(rects[2][2], 820), '右侧大房间跨两行');
  assert.deepEqual(result.outer.length, 4);
  assert.ok(result.mmPerPx > 0);
  assert.equal(result.mmPerPx, estimateScale(result.outer[2] - result.outer[0], VISION_DEFAULTS.totalWidthMm));
  assert.ok(result.confidence > 0.6, `置信度 ${result.confidence}`);
  assert.ok(result.coverage > 0.5, `边覆盖率 ${result.coverage}`);
  assert.equal(typeof result.threshold, 'number');
  assert.match(result.hint, /自动识别到 3 个房间/);
});

test('detectRooms：浅灰扫描件靠多阈值择优仍能识别 3 个房间', () => {
  const img = makeFaintPlan();
  const low = detectRooms(img, { thresholds: [100] });
  const high = detectRooms(img, { thresholds: [200] });
  const auto = detectRooms(img);
  assert.equal(low.rooms.length, 0, '低阈值把浅灰线全丢了，说明单一 Otsu 会失败');
  assert.equal(high.rooms.length, 3, `高阈值应识别 3 间：${JSON.stringify(high.rooms.map(r => r.rect))}`);
  assert.equal(auto.rooms.length, 3, '自动多阈值择优应挑到能识别的阈值');
  assert.ok(auto.threshold >= 175, `实际选中阈值 ${auto.threshold}`);
  assert.ok(auto.coverage > 0.5, `边覆盖率 ${auto.coverage}`);
});

test('detectRooms：门洞不会让内墙消失，文字噪点不会变成墙', () => {
  const result = detectRooms(makePlan());
  /* 内墙 x≈460 必须被检出，否则左侧两个房间会合并成一个 */
  assert.ok(result.vLines.some(x => Math.abs(x - 460) <= 8), `vLines=${result.vLines}`);
  /* 文字在 y=200 附近，不应出现一条贯穿全图的水平墙 */
  assert.ok(!result.hLines.some(y => Math.abs(y - 205) <= 6), `hLines=${result.hLines}`);
});

test('detectRooms：横墙被门洞打断仍识别 3 个房间（示例图真实形态）', () => {
  const result = detectRooms(makePlan({ hDoor: true }));
  assert.equal(result.rooms.length, 3, `实际 ${JSON.stringify(result.rooms.map(r => r.rect))}`);
  assert.ok(result.hLines.some(y => Math.abs(y - 340) <= 8), `横墙线丢失：${result.hLines}`);
  assert.ok(!result.hLines.some(y => Math.abs(y - 205) <= 6), `文字行不能成墙：${result.hLines}`);
  assert.ok(result.vLines.some(x => Math.abs(x - 460) <= 8), `竖墙线丢失：${result.vLines}`);
});

test('detectRooms：纯白 / 全黑 / 空图都不硬凑房间', () => {
  const white = detectRooms(makePlan({ ink: false }));
  assert.equal(white.rooms.length, 0);
  assert.equal(white.confidence, 0);
  assert.match(white.hint, /没识别到闭合房间/);

  const black = makePlan({ ink: false });
  black.data.fill(0);
  for (let i = 3; i < black.data.length; i += 4) black.data[i] = 255;
  const dark = detectRooms(black);
  assert.equal(dark.rooms.length, 0);
  assert.match(dark.hint, /深色区域太多/);

  assert.throws(() => detectRooms({ width: 0, height: 0, data: [] }), /positive width/);
});

test('roomsToSpec：顺序命名、rect 取整、材料可覆盖', () => {
  const result = detectRooms(makePlan());
  const spec = roomsToSpec(result.rooms, { mat: 'tile600' });
  assert.equal(spec.length, 3);
  assert.equal(spec[0].name, ROOM_NAME_HINTS[0]);
  assert.equal(spec[0].mat, 'tile600');
  assert.ok(spec.every(r => r.rect.length === 4 && r.rect.every(Number.isInteger)));
  assert.deepEqual([...new Set(spec.map(r => r.id))].length, 3, '房间 id 不能重复');
  assert.deepEqual(roomsToSpec([]), []);
});

test('roomsToSpec：狭长小房间建议叫过道、极小房间建议叫卫生间', () => {
  const detected = [
    { rect: [0, 0, 400, 300], area: 120000 },
    { rect: [400, 0, 900, 80], area: 40000 },
    { rect: [0, 300, 80, 340], area: 3200 },
  ];
  assert.deepEqual(roomsToSpec(detected).map(r => r.name), ['客厅', '过道', '卫生间']);
});

/* ---------------------------------------------------------------
 * 真实户型图形态的回归用例
 * 合成图来自实际图纸的常见特征：粗墙（8px）+ 门洞 + 门弧 + 房间文字 +
 * 尺寸标注线 + 家具线稿 + 外墙。旧实现把这些干扰一并当墙，
 * 会把一间房切成几块、或者把厨卫隔墙丢掉只认出 2 间。
 * --------------------------------------------------------------- */

function makeRealPlan({ w = 900, h = 700, wall = 8, wallInk = 0, label = true, furniture = true, dims = true } = {}) {
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  const px = (x, y, v = wallInk) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = (Math.round(y) * w + Math.round(x)) * 4;
    data[p] = data[p + 1] = data[p + 2] = v; data[p + 3] = 255;
  };
  const hline = (x0, x1, y, t = wall, v) => {
    for (let yy = y - t; yy <= y + t; yy++) for (let x = x0; x <= x1; x++) px(x, yy, v);
  };
  const vline = (y0, y1, x, t = wall, v) => {
    for (let xx = x - t; xx <= x + t; xx++) for (let y = y0; y <= y1; y++) px(xx, y, v);
  };
  const clearH = (x0, x1, y, t = wall + 1) => { for (let yy = y - t; yy <= y + t; yy++) for (let x = x0; x <= x1; x++) px(x, yy, 255); };
  const clearV = (y0, y1, x, t = wall + 1) => { for (let xx = x - t; xx <= x + t; xx++) for (let y = y0; y <= y1; y++) px(xx, y, 255); };

  hline(90, 810, 80); hline(90, 810, 600); vline(80, 600, 90); vline(80, 600, 810);
  vline(80, 600, 400); hline(90, 400, 360); hline(400, 810, 420); vline(420, 600, 610);
  clearV(250, 330, 400); clearH(150, 230, 360); clearH(500, 580, 420); clearV(480, 550, 610);
  for (let a = 0; a <= 90; a += 2) for (let rr = 0; rr < 80; rr += 2) {
    const rad = a * Math.PI / 180;
    px(150 + rr * Math.cos(rad), 360 - rr * Math.sin(rad), 150);
  }
  if (dims) {
    hline(90, 810, 40, 1, 120); vline(40, 640, 40, 1, 120);
    for (const x of [90, 400, 610, 810]) vline(28, 52, x, 1, 120);
    for (const y of [80, 360, 420, 600]) hline(28, 52, y, 1, 120);
  }
  if (label) {
    for (const [tx, ty] of [[180, 200], [180, 470], [560, 240], [480, 520], [690, 520]]) {
      for (let i = 0; i < 4; i++) {
        hline(tx + i * 26, tx + i * 26 + 18, ty, 5, 60);
        vline(ty - 22, ty + 22, tx + i * 26, 2, 60);
      }
    }
  }
  if (furniture) {
    const box = (x0, y0, x1, y1, v = 170) => {
      hline(x0, x1, y0, 1, v); hline(x0, x1, y1, 1, v); vline(y0, y1, x0, 1, v); vline(y0, y1, x1, 1, v);
    };
    box(120, 110, 300, 260); box(110, 380, 260, 470); box(430, 120, 560, 220);
    box(470, 260, 560, 330); box(680, 120, 780, 300); box(430, 450, 520, 560); box(650, 450, 730, 540);
  }
  return { width: w, height: h, data };
}

const EXPECTED = [
  [90, 80, 400, 360],    // 主卧
  [90, 360, 400, 600],   // 次卧
  [400, 80, 810, 420],   // 客厅（跨两列，故意没有一道通到底的竖墙）
  [400, 420, 610, 600],  // 厨房
  [610, 420, 810, 600],  // 卫生间（短墙 + 门洞）
];

const nearRect = (got, want, tol = 26) => got.length === 4
  && want.every((v, i) => Math.abs(got[i] - v) <= tol);

test('detectRooms：带尺寸线 / 文字 / 家具线稿的真实图纸仍识别出 5 个房间', () => {
  const result = detectRooms(makeRealPlan());
  assert.equal(result.rooms.length, 5, `实际 ${JSON.stringify(result.rooms.map(r => r.rect))}`);
  for (const want of EXPECTED) {
    assert.ok(result.rooms.some(r => nearRect(r.rect, want)),
      `缺少房间 ${want.join(',')}，实际 ${JSON.stringify(result.rooms.map(r => r.rect))}`);
  }
  /* 厨房 / 卫生间之间的短隔墙必须被找到，否则两间并一间 */
  assert.ok(result.vLines.some(x => Math.abs(x - 610) <= 10), `vLines=${result.vLines}`);
  assert.ok(result.confidence > 0.8, `置信度 ${result.confidence}`);
});

test('detectRooms：干扰项全开也不比素图多出假房间', () => {
  const clean = detectRooms(makeRealPlan({ label: false, furniture: false, dims: false }));
  const noisy = detectRooms(makeRealPlan());
  assert.equal(clean.rooms.length, 5, `素图 ${JSON.stringify(clean.rooms.map(r => r.rect))}`);
  assert.equal(noisy.rooms.length, clean.rooms.length,
    `噪声图多出房间：${JSON.stringify(noisy.rooms.map(r => r.rect))}`);
});

test('detectRooms：深色墙 / 反色图纸同样识别 5 间', () => {
  const result = detectRooms(makeRealPlan({ wallInk: 60 }));
  assert.equal(result.rooms.length, 5, `实际 ${JSON.stringify(result.rooms.map(r => r.rect))}`);
});

test('pruneSpecks：清掉房间文字，但保留短墙（短墙长宽比大）', () => {
  const w = 200, h = 120;
  const dark = new Uint8Array(w * h);
  const put = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) dark[y * w + x] = 1; };
  put(10, 10, 90, 16);     // 一段短墙：81 × 7，长宽比 ~11
  put(120, 40, 140, 60);   // 一个文字大小的方块
  pruneSpecks(dark, w, h);
  assert.equal(dark[12 * w + 40], 1, '短墙不能被删');
  assert.equal(dark[50 * w + 130], 0, '文字方块必须被删');
});

test('detectRooms：1200px 大图仍在 1 秒内出结果（工作台会用这个尺寸）', () => {
  const img = makeRealPlan({ w: 1200, h: 900 });
  const started = Date.now();
  const result = detectRooms(img);
  const ms = Date.now() - started;
  assert.ok(result.rooms.length >= 4, `实际 ${result.rooms.length}`);
  assert.ok(ms < 2500, `耗时 ${ms}ms`);
});
