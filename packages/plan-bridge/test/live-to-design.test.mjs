import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveToDesign, bridgeSummary } from '../src/live-to-design.mjs';
import { LIVE, LIVE_L } from '../fixtures/live-plan.mjs';

const built = liveToDesign(LIVE, { id: 'bridge-test' });

test('房间：矩形变多边形，地面种类变材料', () => {
  assert.equal(built.plan.ROOMS.length, 3);
  assert.deepEqual(built.plan.ROOMS[0].poly, [[0, 0], [6000, 0], [6000, 4000], [0, 4000]]);
  assert.deepEqual(built.plan.ROOMS[0].at, [3000, 2000]);
  assert.equal(built.plan.ROOMS[0].mat, 'wood');       // oak → 橡木地板
  assert.equal(built.plan.ROOMS[1].mat, 'walnut');
  assert.deepEqual(built.state.rooms.living, { name: '客厅', mat: 'wood' });
});

test('墙：12 段，外墙 200 / 内墙 100，洞口处断开', () => {
  assert.equal(built.plan.WALLS.length, 12);
  assert.equal(built.plan.WALLS.filter(w => w[4] === 'e').length, 9);
  assert.equal(built.plan.WALLS.filter(w => w[4] === 'n').length, 3);
});

test('窗：矩形带上墙厚', () => {
  assert.deepEqual(built.plan.WINS, [[1500, -100, 3000, 100]]);
});

test('门：铰点、关闭方向、开启方向都对，名字取开向那一侧的房间', () => {
  assert.equal(built.plan.DOORS.length, 2);
  const [first, second] = built.plan.DOORS;
  assert.deepEqual(first.rect, [3000, 3950, 3900, 4050]);
  assert.deepEqual(first.h, [3000, 4000]);           // 铰点在跨度小的一端
  assert.deepEqual(first.c, [1, 0]);                 // 关闭方向沿墙
  assert.deepEqual(first.o, [0, -1]);                // 开启方向指向客厅
  assert.equal(first.len, 900);
  assert.equal(first.name, '客厅门');
  assert.deepEqual(second.o, [0, 1]);                // 卧室那侧：id 更小，优先
  assert.equal(second.name, '卧室门');
});

test('通道口：映射成推拉门，竖向', () => {
  assert.deepEqual(built.plan.SLIDES, [{ rect: [5900, 1000, 6100, 2500], v: true }]);
});

test('家具：类型换名、尺寸换算、旋转取反', () => {
  assert.equal(built.state.furniture.length, 5, '楼梯在设计层没有对应品类，应被跳过');
  const [sofa, tvStand, bed, coffeeTable, plant] = built.state.furniture;
  assert.equal(sofa.type, 'sofa');
  assert.equal(sofa.name, '三人沙发');
  assert.deepEqual([sofa.cx, sofa.cy, sofa.w, sofa.d], [3000, 2000, 2400, 950]);
  assert.equal(tvStand.type, 'tvstand');
  assert.deepEqual([tvStand.w, tvStand.d], [1600, 400]);
  assert.equal(bed.type, 'bed');
  assert.equal(bed.name, '双人床 1.5m');
  assert.deepEqual([bed.w, bed.d], [1600, 2140], '床的 10 cm 床架算进占地');
  assert.equal(coffeeTable.rot, 270, '实时 90° → 设计 270°（两边旋转方向相反）');
  assert.equal(plant.type, 'plant');
});

test('设计层没有对应品类的家具会写进警告，不会静默丢掉', () => {
  assert.ok(built.warnings.some(w => w.includes('stairs')));
});

test('摘要', () => {
  const s = bridgeSummary(built);
  assert.equal(s.rooms, 3);
  assert.equal(s.walls, 12);
  assert.equal(s.doors, 2);
  assert.equal(s.windows, 1);
  assert.equal(s.slides, 1);
  assert.equal(s.furniture, 5);
  assert.equal(s.areaM2, 42);
});

test('L 形房间：附属块并成一个房间，轮廓是 L', () => {
  const l = liveToDesign(LIVE_L, { id: 'bridge-l' });
  assert.equal(l.plan.ROOMS.length, 2);
  const living = l.plan.ROOMS[0];
  assert.equal(living.id, 'living');
  assert.equal(living.poly.length, 6, 'L 形是六边形');
  assert.deepEqual(living.poly, [[0, 0], [8000, 0], [8000, 2000], [6000, 2000], [6000, 4000], [0, 4000]]);
});
