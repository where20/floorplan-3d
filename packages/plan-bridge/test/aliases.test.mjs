import { test } from 'node:test';
import assert from 'node:assert/strict';
import { designType, liveType, matOf, floorOf, LIVE_TO_DESIGN, DESIGN_TO_LIVE } from '../src/aliases.mjs';
import { footprintOfItem, footprintFromWidth, liveWidthFor, footprintOf } from '../src/footprint.mjs';
import { LIB } from '@floorplan/design-domain/plan/library';

test('实时类型 ↔ 设计类型一一对应，没有的返回 null', () => {
  assert.equal(designType('tvStand'), 'tvstand');
  assert.equal(designType('coffeeTable'), 'coffeetable');
  assert.equal(designType('sideboard'), 'cabinet');
  assert.equal(designType('diningSet'), 'table');
  assert.equal(designType('kitchen'), 'counter');
  assert.equal(designType('stairs'), null);
  assert.equal(liveType('tvstand'), 'tvStand');
  assert.equal(liveType('counter'), 'kitchen');
  assert.equal(liveType('crib'), 'crib');
});

test('设计层目录里的每个品类，实时侧都有对应（写回时不会被丢掉）', () => {
  const types = new Set(LIB.flatMap(g => g.items).map(i => i[0]));
  assert.ok(types.size >= 45, `设计目录品类太少：${types.size}`);
  for (const t of types) {
    assert.ok(liveType(t), `设计品类 ${t} 在实时侧没有对应类型，写回时会被丢掉`);
  }
});

test('对照表是双射：一个设计品类不能被两个实时类型占用', () => {
  const used = new Map();
  for (const [live, design] of Object.entries(LIVE_TO_DESIGN)) {
    if (design === null) continue;
    assert.equal(DESIGN_TO_LIVE[design], live, `${live} ↔ ${design} 应当能来回`);
    assert.ok(!used.has(design), `设计品类 ${design} 被 ${used.get(design)} 与 ${live} 重复占用`);
    used.set(design, live);
  }
  /* 反向也要唯一：实时类型不能指向同一个设计品类 */
  const live = new Map();
  for (const [design, l] of Object.entries(DESIGN_TO_LIVE)) {
    assert.ok(!live.has(l), `实时类型 ${l} 被 ${live.get(l)} 与 ${design} 重复占用`);
    live.set(l, design);
  }
});

test('新补齐的品类占地对得上设计目录', () => {
  assert.deepEqual(footprintOfItem({ type: 'officeChair' }), [0.62, 0.62]);
  assert.deepEqual(footprintOfItem({ type: 'kitchenSink' }), [0.8, 0.45]);
  assert.deepEqual(footprintOfItem({ type: 'shower' }), [0.9, 0.9]);
  assert.deepEqual(footprintOfItem({ type: 'crib' }), [1.25, 0.7]);
});

test('对照表里没有把 null 当成对应关系', () => {
  for (const [live, design] of Object.entries(LIVE_TO_DESIGN)) {
    if (design === null) continue;
    assert.equal(DESIGN_TO_LIVE[design], live, `${live} ↔ ${design} 应当能来回`);
  }
});

test('地面种类 ↔ 材料', () => {
  assert.equal(matOf('oak'), 'wood');
  assert.equal(matOf('walnut'), 'walnut');
  assert.equal(matOf('tile'), 'tile600');
  assert.equal(matOf('stone'), 'tile800');
  assert.equal(matOf('不认识'), 'tile600');
  assert.equal(floorOf('wood'), 'oak');
  assert.equal(floorOf('tile800'), 'stone');
  assert.equal(floorOf('carpet'), 'tile');
});

test('占地表：宽度参与计算的与不参与的', () => {
  assert.deepEqual(footprintOfItem({ type: 'sofa', width: 2.4 }), [2.4, 0.95]);
  assert.deepEqual(footprintOfItem({ type: 'sofa' }), [2.2, 0.95]);
  assert.deepEqual(footprintOfItem({ type: 'plant', height: 1.4 }), [0.45, 0.45]);
  assert.deepEqual(footprintOfItem({ type: 'rug', size: [2.8, 3] }), [2.8, 3]);
  assert.deepEqual(footprintOfItem({ type: 'rug' }), [2, 1.4]);
  assert.deepEqual(footprintOfItem({ type: 'bed', width: 1.5 }), [1.6, 2.14], '床架 10 cm');
});

test('标称宽度与画出来的占地能互相还原', () => {
  assert.equal(liveWidthFor('bed', 1600), 1.5);
  assert.equal(liveWidthFor('sofa', 2400), 2.4);
  assert.deepEqual(footprintFromWidth('bed', 1.5), [1.6, 2.14]);
  assert.deepEqual(footprintFromWidth('plant', 0.45), [0.45, 0.45]);
});

test('未知类型退回 600×600', () => {
  assert.deepEqual(footprintOf('没见过的'), { w: 0.6, d: 0.6 });
  assert.deepEqual(footprintOfItem({ type: '没见过的' }), [0.6, 0.6]);
});
