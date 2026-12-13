/* 内建家具模型：每个品类都要能真的建出来。
 *
 * 这条测试守住的是「模型搬走了，依赖没搬全」这类事故：
 * 家具模型曾经住在 scene3d.js 里，能借用场景里的材质；
 * 提升为共享包后那些依赖必须自带 —— 少一个就是白屏。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerThreeResolver } from '../node/three-resolver.mjs';

registerThreeResolver();

const { buildFurnitureBuiltin, BUILTIN_TYPES } = await import('../src/furniture.mjs');

const item = (type, over = {}) => ({
  id: `f-${type}`, type, name: type, cx: 0, cy: 0, w: 1200, d: 600, rot: 0, color: '#b7c4b0', ...over,
});

test('45 个品类都在册', () => {
  assert.equal(BUILTIN_TYPES.length, 45);
  assert.ok(BUILTIN_TYPES.includes('bed'));
  assert.ok(BUILTIN_TYPES.includes('sofa'));
  assert.ok(BUILTIN_TYPES.includes('tv'));
});

test('每个品类都能建出模型（有网格，不抛错）', () => {
  for (const type of BUILTIN_TYPES) {
    const g = buildFurnitureBuiltin(item(type));
    assert.ok(g, `${type} 没建出 group`);
    let meshes = 0;
    g.traverse((o) => { if (o.isMesh) meshes++; });
    assert.ok(meshes > 0, `${type} 建出来没有网格（多半是依赖漏搬了）`);
    /* 局部坐标约定：原点在家具中心底面、背面朝 -z */
    assert.ok(g.children.length > 0, `${type} 是空 group`);
  }
});

test('尺寸按条目走：宽深参与建模', () => {
  const small = buildFurnitureBuiltin(item('sofa', { w: 800, d: 400 }));
  const big = buildFurnitureBuiltin(item('sofa', { w: 2400, d: 900 }));
  const bbox = (g) => {
    let min = Infinity, max = -Infinity;
    g.traverse((o) => {
      if (!o.isMesh || !o.geometry?.boundingBox) o.geometry?.computeBoundingBox?.();
      const bb = o.geometry?.boundingBox;
      if (!bb) return;
      min = Math.min(min, bb.min.x); max = Math.max(max, bb.max.x);
    });
    return max - min;
  };
  assert.ok(bbox(big) > bbox(small) + 0.5, '宽 2400 的沙发应当比宽 800 的宽出不少');
});

test('未覆盖的类型落回一个素盒子，而不是抛错', () => {
  const g = buildFurnitureBuiltin(item('没有这个品类'));
  let meshes = 0;
  g.traverse((o) => { if (o.isMesh) meshes++; });
  assert.equal(meshes, 1);
});
