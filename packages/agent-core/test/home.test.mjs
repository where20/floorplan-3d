/* 形态归一化的测试：认户型、转设计层、写回原形、捞附加字段。 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { toDesign, fromDesign, isLiveHome, isDesignHome, defaultState, carryExtras } from '../src/home.mjs';
import { LIVE, LIVE_L } from '../../plan-bridge/fixtures/live-plan.mjs';

test('认得出两种户型形态', () => {
  assert.equal(isLiveHome(LIVE), true);
  assert.equal(isDesignHome(LIVE), false);
  const design = toDesign(LIVE);
  assert.equal(isDesignHome({ plan: design.plan }), true);
  assert.equal(isLiveHome(design.plan), false);
});

test('实时户型 → 设计层：房间与家具都搬过去了', () => {
  const d = toDesign(LIVE);
  assert.equal(d.kind, 'live');
  assert.equal(d.plan.ROOMS.length, 3);
  assert.ok(d.plan.WALLS.length > 0);
  assert.ok(d.plan.DOORS.length > 0);
  /* 楼梯在设计层没有品类 → 跳过并记账，绝不悄悄丢 */
  assert.ok(d.warnings.some(w => /stairs/.test(w)));
  assert.equal(d.state.furniture.length, 5);
});

test('设计层 → 实时户型：设备层原样带回', () => {
  const d = toDesign(LIVE);
  const out = fromDesign(d);
  assert.equal(out.kind, 'live');
  assert.equal(out.home.lights.length, LIVE.lights.length);
  assert.equal(out.home.acs.length, LIVE.acs.length);
  assert.deepEqual(out.home.scenes, LIVE.scenes);
  assert.equal(out.home.name, LIVE.name);
});

test('设计层没有的品类（楼梯）在实时侧原样保留', () => {
  const out = fromDesign(toDesign(LIVE));
  assert.ok(out.home.furniture.some(f => f.type === 'stairs'));
});

test('L 形房间（主房间 + 附属块）也认得出来', () => {
  const d = toDesign(LIVE_L);
  assert.equal(d.plan.ROOMS.length, 2);
});

test('设计层输入：直接用，没有 state 就补一份默认布置', () => {
  const d = toDesign(LIVE);
  const withState = toDesign({ plan: d.plan, state: d.state });
  assert.equal(withState.kind, 'design');
  assert.equal(withState.state.furniture.length, d.state.furniture.length);

  const bare = toDesign({ plan: d.plan });
  assert.ok(Array.isArray(bare.state.furniture));
  assert.equal(bare.state.furniture.length, d.plan.defaultFurniture.length);
});

test('认不出的输入要报错，不要瞎猜', () => {
  assert.throws(() => toDesign(null), /不认识/);
  assert.throws(() => toDesign({ foo: 1 }), /不认识/);
});

test('defaultState：只有户型没有布置时，也能体检', () => {
  const d = toDesign(LIVE);
  const state = defaultState(d.plan);
  assert.equal(state.furniture.length, d.plan.defaultFurniture.length);
  assert.ok(state.rooms.living);
});

test('carryExtras：实时侧独有的字段（绿植高度）在写回后还在', () => {
  const out = fromDesign(toDesign(LIVE));
  const plant = out.home.furniture.find(f => f.type === 'plant');
  assert.ok(plant, '绿植应该在');
  assert.equal(plant.height, 1.4);
});

test('carryExtras：按类型对齐，不是按总下标', () => {
  const base = [
    { type: 'plant', pos: [1, 1], height: 2 },
    { type: 'plant', pos: [2, 2], height: 3 },
  ];
  const home = { furniture: [{ type: 'plant', pos: [9, 9] }, { type: 'plant', pos: [8, 8] }] };
  carryExtras(base, home);
  assert.equal(home.furniture[0].height, 2);
  assert.equal(home.furniture[1].height, 3);
});
