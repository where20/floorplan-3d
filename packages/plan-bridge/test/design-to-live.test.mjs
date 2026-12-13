import { test } from 'node:test';
import assert from 'node:assert/strict';
import { designToLive } from '../src/design-to-live.mjs';
import { liveToDesign } from '../src/live-to-design.mjs';
import { LIVE } from '../fixtures/live-plan.mjs';

const { plan, state } = liveToDesign(LIVE, { id: 'bridge-test' });
const back = designToLive({ plan, state }, { base: LIVE });

test('房间：多边形拆回矩形，地面材料换回种类', () => {
  assert.equal(back.plan.rooms.length, 3);
  assert.deepEqual(back.plan.rooms[0], { id: 'living', name: '客厅', rect: [0, 0, 6, 4], floor: 'oak' });
  assert.deepEqual(back.plan.rooms[1], { id: 'bed', name: '卧室', rect: [0, 4, 3, 3], floor: 'walnut' });
  assert.deepEqual(back.plan.rooms[2], { id: 'study', name: '书房', rect: [3, 4, 3, 3], floor: 'walnut' });
});

test('洞口：回到墙中线上的两点', () => {
  const byType = t => back.plan.openings.filter(o => o.type === t);
  assert.deepEqual(byType('window'), [{ type: 'window', from: [1.5, 0], to: [3, 0] }]);
  assert.deepEqual(byType('door'), [
    { type: 'door', from: [3, 4], to: [3.9, 4] },
    { type: 'door', from: [0, 4], to: [0.9, 4] },
  ]);
  assert.deepEqual(byType('open'), [{ type: 'open', from: [6, 1], to: [6, 2.5] }]);
});

test('家具：类型换回来、旋转取反、尺寸不变', () => {
  const byType = t => back.plan.furniture.filter(f => f.type === t);
  assert.deepEqual(byType('sofa')[0], {
    type: 'sofa', pos: [3, 2], rot: 0, width: 2.4, color: '#8b93a7',
  });
  assert.deepEqual(byType('bed')[0], {
    type: 'bed', pos: [1.5, 5.5], rot: 0, width: 1.5, color: '#7f8fb5',
  });
  assert.equal(byType('coffeeTable')[0].rot, 90, '设计 270° → 实时 90°');
  assert.equal(byType('plant')[0].width, undefined, '占地与宽度无关的家具不写 width');
});

test('设计层没有的品类按原样保留', () => {
  const stairs = back.plan.furniture.filter(f => f.type === 'stairs');
  assert.equal(stairs.length, 1);
  assert.deepEqual(stairs[0].pos, [5.5, 5.5]);
  assert.ok(back.warnings.some(w => w.includes('stairs')));
});

test('设备层原样带回：灯、空调、场景、朝向', () => {
  assert.equal(back.plan.lights.length, 1);
  assert.equal(back.plan.lights[0].id, 'living.ceiling');
  assert.equal(back.plan.acs.length, 1);
  assert.equal(back.plan.acs[0].id, 'thermostat');
  assert.equal(back.plan.scenes.length, 1);
  assert.equal(back.plan.north, 20);
  assert.equal(back.plan.wallHeight, 2.6);
  assert.deepEqual(back.plan.camera, { azimuth: 34, elevation: 47 });
});

test('附加字段（植物高度之类）跟着原样回来', () => {
  const plant = back.plan.furniture.find(f => f.type === 'plant');
  assert.equal(plant.height, 1.4);
});
