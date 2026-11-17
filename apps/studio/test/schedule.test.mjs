/* schedule.mjs —— 方案清单 / 报价单测
 *
 * 关注三件事：
 *  1) 面积口径（飘窗不计入使用面积，但铺地造价要算）
 *  2) 造价口径（单价 × 面积 × 1.05，与编辑器属性面板同算式）
 *  3) 家具聚合（地毯不计入「已布置」，按 type+name 合并计数）
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSchedule, roomSchedule, materialSchedule, furnitureSchedule,
  scheduleToMarkdown, scheduleToCsv, FLOORING_WASTE,
} from '@floorplan/design-domain/schedule';
import { getPlan } from '@floorplan/design-domain';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const tinyPlan = {
  ROOMS: [
    { id: 'living', name: '客厅', poly: R(0, 0, 4000, 3000), mat: 'wood' },      // 12 m²
    { id: 'bay', name: '飘窗', poly: R(4000, 0, 5000, 1000), mat: 'marble', counted: false }, // 1 m²
  ],
};

const tinyState = {
  furniture: [
    { id: 'f1', type: 'sofa', name: '三人沙发', cx: 1000, cy: 1500, w: 2200, d: 900, rot: 0 },
    { id: 'f2', type: 'sofa', name: '三人沙发', cx: 1000, cy: 2500, w: 2200, d: 900, rot: 0 },
    { id: 'f3', type: 'rug', name: '地毯', cx: 2000, cy: 1500, w: 2000, d: 1400, rot: 0 },
  ],
  rooms: { living: { name: '起居室', mat: 'wood' }, bay: { mat: 'marble' } },
};

test('roomSchedule：面积按 m²，飘窗不计入使用面积但造价照算', () => {
  const rows = roomSchedule({ plan: tinyPlan, state: tinyState });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].areaM2, 12);
  assert.equal(rows[0].counted, true);
  assert.equal(rows[0].name, '起居室', 'state 里的改名要优先');
  assert.equal(rows[1].counted, false);
  assert.equal(rows[1].areaM2, 1);

  const wood = rows[0];
  assert.equal(wood.price, 320, '橡木地板单价');
  assert.equal(wood.cost, Math.round(12 * 320 * FLOORING_WASTE));
  assert.equal(wood.wallAreaM2, 39.2, '周长 (4+3)×2 = 14m × 2.8m');
});

test('roomSchedule：家具按落点归房，地毯不算「布置」', () => {
  const rows = roomSchedule({ plan: tinyPlan, state: tinyState });
  assert.equal(rows[0].furniture, 2, '两张沙发');
  assert.equal(rows[1].furniture, 0);
});

test('materialSchedule：同材质合并，面积与造价一起加', () => {
  const rows = materialSchedule({ plan: tinyPlan, state: tinyState });
  assert.equal(rows.length, 2);
  const marble = rows.find(r => r.mat === 'marble');
  assert.equal(marble.areaM2, 1);
  assert.equal(marble.cost, Math.round(1 * 650 * FLOORING_WASTE));
});

test('furnitureSchedule：按 type+name 聚合，地毯单独归类', () => {
  const rows = furnitureSchedule(tinyState);
  const sofa = rows.find(r => r.type === 'sofa');
  assert.equal(sofa.count, 2);
  assert.equal(sofa.areaM2, 3.96, '2200×900 = 1.98 m² × 2');
  const rug = rows.find(r => r.type === 'rug');
  assert.equal(rug.soft, true);
});

test('buildSchedule：汇总里使用面积只算 counted 房间，造价算全部', () => {
  const s = buildSchedule({ plan: tinyPlan, state: tinyState });
  assert.equal(s.summary.areaM2, 12, '飘窗 1 m² 不进使用面积');
  assert.equal(s.summary.countedRoomCount, 1);
  assert.equal(s.summary.roomCount, 2);
  assert.equal(s.summary.furnitureCount, 3);
  assert.equal(s.summary.flooringCost, Math.round(12 * 320 * FLOORING_WASTE + 1 * 650 * FLOORING_WASTE),
    '造价先求和后 round，不逐间 round 再相加');
});

test('scheduleToMarkdown：给出面积、造价、家具三块，客户能直接看', () => {
  const md = scheduleToMarkdown(buildSchedule({ plan: tinyPlan, state: tinyState }), { title: '测试方案' });
  assert.match(md, /# 测试方案/);
  assert.match(md, /套内使用面积：\*\*12 m²\*\*/);
  assert.match(md, /地面材料：\*\*¥/);
  assert.match(md, /\| 起居室 \| 12 \| 橡木地板 \|/);
  assert.match(md, /\| 三人沙发 \| 2 \|/);
  assert.match(md, /飘窗，不计使用面积/);
});

test('scheduleToCsv：逗号与引号要转义，否则 Excel 会串列', () => {
  const csv = scheduleToCsv(buildSchedule({
    plan: { ROOMS: [{ id: 'a', name: '客,厅', poly: R(0, 0, 1000, 1000), mat: 'wood' }] },
    state: { furniture: [], rooms: {} },
  }));
  assert.match(csv, /"客,厅"/);
  assert.match(csv, /^房间,面积\(m²\),地面材料/);
  assert.match(csv, /地面材料汇总/);
  assert.match(csv, /家具清单/);
});

test('集成：内置三室的清单能跑出 13 间房与合理造价', () => {
  const { ROOMS } = getPlan('three-bedroom');
  const s = buildSchedule({ plan: { ROOMS }, state: { furniture: [], rooms: {} } });
  assert.equal(s.summary.roomCount, ROOMS.length);
  assert.ok(s.summary.areaM2 > 50 && s.summary.areaM2 < 200, `使用面积看起来不对：${s.summary.areaM2}`);
  assert.ok(s.summary.flooringCost > 10000, '造价不该是 0');
  assert.equal(s.materials.length, new Set(ROOMS.map(r => r.mat)).size);
});
