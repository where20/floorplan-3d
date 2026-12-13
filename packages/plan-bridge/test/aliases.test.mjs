import { test } from 'node:test';
import assert from 'node:assert/strict';
import { designType, liveType, matOf, floorOf, LIVE_TO_DESIGN, DESIGN_TO_LIVE } from '../src/aliases.mjs';
import { footprintOfItem, footprintFromWidth, liveWidthFor, footprintOf } from '../src/footprint.mjs';

test('实时类型 ↔ 设计类型一一对应，没有的返回 null', () => {
  assert.equal(designType('tvStand'), 'tvstand');
  assert.equal(designType('coffeeTable'), 'coffeetable');
  assert.equal(designType('sideboard'), 'cabinet');
  assert.equal(designType('diningSet'), 'table');
  assert.equal(designType('kitchen'), 'counter');
  assert.equal(designType('stairs'), null);
  assert.equal(liveType('tvstand'), 'tvStand');
  assert.equal(liveType('counter'), 'kitchen');
  assert.equal(liveType('crib'), null);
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
