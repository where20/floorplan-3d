// 看板认识的每一种家具类型都要画得出模型。
//
// 以前看板只有 21 种家具，设计层有 45 种 —— 「自动布置」摆出来的办公椅、水槽、
// 淋浴房写回实时侧时会被丢掉（没有对照表）。现在对照表补齐了，这里守住这条：
// 实时侧每一种类型都要有 3D 模型，也要有对应的设计品类。
//
//   node --test test/furniture-types.test.mjs          (or: npm test, from apps/dashboard/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerThreeResolver } from '@floorplan/view3d-kit/three-resolver';
import { LIVE_TO_DESIGN, designType } from '@floorplan/plan-bridge/aliases';
import { footprintOf } from '@floorplan/plan-bridge/footprint';

/* Node 端没有 importmap，裸名 'three' 要靠这个解析钩子指到仓库里那一份 */
registerThreeResolver();
const { buildFurniture, FURNITURE_TYPES } = await import('../src/three/furniture.js');

/** 一个类型画出来有没有网格 */
function meshCount(group) {
  let n = 0;
  group.traverse((o) => { if (o.isMesh) n++; });
  return n;
}

test('看板认识的类型 = 实时侧全部类型', () => {
  assert.deepEqual([...FURNITURE_TYPES].sort(), Object.keys(LIVE_TO_DESIGN).sort());
});

test('每一种家具类型都画得出模型', () => {
  for (const type of FURNITURE_TYPES) {
    const { w } = footprintOf(type);
    const group = buildFurniture([{ type, pos: [0, 0], rot: 0, width: w }]);
    assert.ok(meshCount(group) > 0, `${type} 画不出模型`);
  }
});

test('除了楼梯，每种类型都有对应的设计品类', () => {
  for (const type of FURNITURE_TYPES) {
    if (type === 'stairs') continue;          // 设计层没有楼梯品类，这是唯一的例外
    assert.ok(designType(type), `${type} 没有对应的设计品类，写回时会被丢掉`);
  }
});

test('新补齐的品类尺寸取自设计目录', () => {
  assert.deepEqual(footprintOf('officeChair'), { w: 0.62, d: 0.62, fixed: true });
  assert.deepEqual(footprintOf('kitchenSink'), { w: 0.8, d: 0.45 });
  assert.deepEqual(footprintOf('shower'), { w: 0.9, d: 0.9, fixed: true });
  assert.deepEqual(footprintOf('crib'), { w: 1.25, d: 0.7 });
});
