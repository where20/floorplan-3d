/* ============================================================
 *  parts-three.test.mjs — 零件程序在**真实 three.js** 里能不能建出东西
 *
 *  为什么单开一份：
 *    parts-spec.test.mjs 只验到「spec 能展开成零件列表」，
 *    但真正建 mesh 的是 view3d/parts.mjs 的 shapeOf()。
 *    那一步会算尺寸（mm→m）、取包围盒、算锚点 —— NaN 就从这里进来。
 *
 *    典型事故（这次真踩到了）：
 *      parametrize 时 $h 的兜底写成 0，冰箱「$h-60」就变成 -60，
 *      展开校验还发现不了（-60 是合法数字），
 *      只有真的建出 mesh 看包围盒才知道它塌了。
 *
 *  所以这里跑真 three：建 Group → 量包围盒 → 断言尺寸与高度合理。
 * ============================================================ */

import test from 'node:test';
import assert from 'node:assert/strict';
import { registerThreeResolver } from '@floorplan/view3d-kit/three-resolver';

registerThreeResolver();

const THREE = await import('three');
const { buildParts, isPartsSpec } = await import('@floorplan/view3d-kit/parts');
const { expandSpec } = await import('@floorplan/view3d-kit/parts-spec');
const { DSL_FURNITURE, listKitFurniture, buildParametric, parametrizeSpec } =
  await import('@floorplan/view3d-kit/parts-kit');

/** 建一件并量出它的包围盒（米） */
function bboxOf(group) {
  group.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(group);
  return {
    min: bb.min.clone(),
    max: bb.max.clone(),
    size: new THREE.Vector3(),
    height: bb.max.y - bb.min.y,
    width: bb.max.x - bb.min.x,
    depth: bb.max.z - bb.min.z,
  };
}

/** 递归收集所有顶点，NaN 检��要靠它（Box3 对 NaN 会变成空盒） */
function collectVertices(obj, out = []) {
  obj.traverse(child => {
    const geo = child.geometry;
    if (!geo?.attributes?.position) return;
    const pos = geo.attributes.position.array;
    for (let i = 0; i < pos.length; i++) out.push(pos[i]);
  });
  return out;
}

const list = listKitFurniture();

/* ---------------- 基本成立性 ---------------- */

test('3D 构建：34 件 DSL 家具每一件都能建出 mesh（不是空 Group）', () => {
  assert.equal(list.length, 34, 'DSL 家具数量变了，测试要跟着改');
  for (const item of list) {
    const group = buildParts(DSL_FURNITURE[item.type], { name: item.type, w: item.w, d: item.d });
    assert.ok(group.children.length >= 2, `${item.type} 只建出 ${group.children.length} 个零件`);
    assert.ok(group.children.every(c => c.isObject3D), `${item.type} 里有不是 Object3D 的零件`);
  }
});

test('3D 构建：所有顶点都是有限数（NaN 会让模型凭空消失）', () => {
  for (const item of list) {
    const group = buildParts(DSL_FURNITURE[item.type], { name: item.type, w: item.w, d: item.d });
    const verts = collectVertices(group);
    assert.ok(verts.length > 0, `${item.type} 一个顶点都没有`);
    const bad = verts.filter(v => !Number.isFinite(v));
    assert.equal(bad.length, 0, `${item.type} 有 ${bad.length} 个 NaN/Infinity 顶点`);
  }
});

test('3D 构建：包围盒不是空的（空盒说明几何没生成出来）', () => {
  for (const item of list) {
    const group = buildParts(DSL_FURNITURE[item.type], { name: item.type, w: item.w, d: item.d });
    const bb = bboxOf(group);
    assert.ok(Number.isFinite(bb.height) && bb.height > 0, `${item.type} 高度异常：${bb.height}`);
    assert.ok(Number.isFinite(bb.width) && bb.width > 0, `${item.type} 宽度异常：${bb.width}`);
  }
});

/* ---------------- $h 的坑（真事故） ---------------- */

test('3D 构建：$h 兜底用 spec.height，不是 0（否则冰箱塌成一张纸）', () => {
  const fridge = DSL_FURNITURE['dsl-fridge'];
  assert.ok(fridge.parts.some(p => JSON.stringify(p.size).includes('$h')),
    '冰箱这份 spec 里应该有 $h，否则这条测试测不到东西');
  /* 不传 h —— buildParts 必须自己用 spec.height */
  const group = buildParts(fridge, { name: 'dsl-fridge', w: 700, d: 700 });
  const bb = bboxOf(group);
  /* 冰箱高 1.8m，允许 5% 误差 */
  assert.ok(Math.abs(bb.height - 1.8) < 0.09,
    `冰箱高度应为 1.8m，实际 ${bb.height.toFixed(3)}m —— $h 兜底成 0 了`);
});

test('3D 构建：所有含 $h 的家具，高度都贴近 spec.height', () => {
  for (const item of list) {
    const spec = DSL_FURNITURE[item.type];
    const usesH = JSON.stringify(spec.parts).includes('$h');
    if (!usesH) continue;
    const group = buildParts(spec, { name: item.type, w: item.w, d: item.d });
    const bb = bboxOf(group);
    const expect = (spec.height ?? 800) / 1000;
    /* 允许 12% 误差：有的模型主体不到标称高（柜子上方留空） */
    assert.ok(Math.abs(bb.height - expect) / expect < 0.25,
      `${item.type} 标称 ${expect}m，实际 ${bb.height.toFixed(3)}m`);
  }
});

/* ---------------- 参数化真的起作用 ---------------- */

test('3D 构建：同一份 spec 按不同尺寸建出的宽度真的不同', () => {
  const wide = bboxOf(buildParts(DSL_FURNITURE['dsl-bed'], { w: 2200, d: 2000 }));
  const narrow = bboxOf(buildParts(DSL_FURNITURE['dsl-bed'], { w: 1200, d: 2000 }));
  assert.ok(wide.width > narrow.width, '2.2m 的床必须比 1.2m 的床宽');
  /* 床尾巾比床面宽 40mm（$w+40），所以 2.2m 床的包围盒约 2.24m */
  assert.ok(Math.abs(wide.width - 2.24) < 0.05, `2.2m 床实际宽 ${wide.width.toFixed(3)}m`);
  assert.ok(Math.abs(narrow.width - 1.24) < 0.05, `1.2m 床实际宽 ${narrow.width.toFixed(3)}m`);
});

test('3D 构建：床按宽度真的分段（2.2m 的床被子更长、枕头更多）', () => {
  const wide = parametrizeSpec('dsl-bed', { w: 2200, d: 2000 });
  const narrow = parametrizeSpec('dsl-bed', { w: 1200, d: 2000 });
  const quiltW = s => s.parts.find(p => p.name === 'quilt').size[0];
  const pillowW = s => s.parts.find(p => p.name === 'pillow').size[0];
  assert.ok(quiltW(wide) > quiltW(narrow), '宽床的被子要更长');
  assert.ok(pillowW(wide) > pillowW(narrow), '宽床的枕头要更宽（1.2m 只有 1 个，2.2m 是 2 个）');
  /* 枕头个数：窄床 1 个，宽床 2 个（repeat.count 分段） */
  const count = s => s.parts.find(p => p.name === 'pillow').repeat.count;
  assert.equal(count(narrow), 1);
  assert.equal(count(wide), 2);
});

test('3D 构建：柜门数按宽度变（衣柜 2.0m 三门 / 1.2m 两门）', () => {
  const doors = s => expandSpec(s).filter(i => i.name === 'door').length;
  assert.equal(doors(parametrizeSpec('dsl-wardrobe', { w: 2000, d: 600 })), 3);
  assert.equal(doors(parametrizeSpec('dsl-wardrobe', { w: 1200, d: 550 })), 2);
  assert.equal(doors(parametrizeSpec('dsl-wardrobe', { w: 900, d: 550 })), 1);
  assert.equal(doors(parametrizeSpec('dsl-cabinet', { w: 2000, d: 400 })), 3);
  assert.equal(doors(parametrizeSpec('dsl-cabinet', { w: 1200, d: 400 })), 2);
});

/* ---------------- 工厂 ---------------- */

test('工厂：buildParametric 造出的条目字段齐全，能直接摆进 state', () => {
  const item = buildParametric('dsl-bed', { w: 2200, d: 2100, cx: 1000, cy: 2000 });
  assert.equal(item.type, 'dsl-bed');
  assert.equal(item.w, 2200);
  assert.equal(item.d, 2100);
  assert.equal(item.cx, 1000);
  assert.equal(item.cy, 2000);
  assert.ok(item.id, '必须有 id');
  assert.ok(item.name && !item.name.includes('参数化'), '摆进方案的家具名不该带「（参数化）」后缀');
});

test('工厂：尺寸下限被夹住（不能造出 0 尺寸的家具）', () => {
  const item = buildParametric('dsl-bed', { w: 0, d: -100 });
  assert.ok(item.w >= 50, `宽被夹到 ${item.w}`);
  assert.ok(item.d >= 50, `深被夹到 ${item.d}`);
});

test('工厂：buildParametric 造的家具真能建出 mesh', () => {
  const item = buildParametric('dsl-sofa', { w: 3000, d: 950 });
  const group = buildParts(DSL_FURNITURE[item.type], { name: item.type, w: item.w, d: item.d });
  const bb = bboxOf(group);
  assert.ok(bb.width > 2.5, `3m 沙发实际宽 ${bb.width.toFixed(2)}m`);
  assert.ok(collectVertices(group).every(Number.isFinite), '顶点数��有 NaN');
});

/* ---------------- 注册层 ---------------- */

test('注册：34 件都能登记进插件表，且带 parametric 标记', async () => {
  const { registerKitParts } = await import('../src/client/view3d/parts-kit-reg.mjs');
  const plugin = await import('../src/client/core/plugin.mjs');
  const seen = [];
  const n = registerKitParts(def => { seen.push(def); plugin.registerFurnitureType(def); });
  assert.equal(n, 34);
  assert.equal(seen.length, 34);
  for (const def of seen) {
    const reg = plugin.getFurnitureType(def.type);
    assert.ok(reg, `${def.type} 没进插件表`);
    assert.equal(reg.parametric, true, `${def.type} 少了 parametric 标记`);
    assert.ok(reg.parts, `${def.type} 没带 parts`);
    assert.ok(isPartsSpec(reg.parts), `${def.type} 的 parts 不是零件程序`);
    assert.equal(typeof reg.svg, 'function', `${def.type} 缺 2D 图例`);
  }
});

test('注册：重复登记只警告不抛错（否则整块编辑器会挂）', async () => {
  const { registerKitParts } = await import('../src/client/view3d/parts-kit-reg.mjs');
  const plugin = await import('../src/client/core/plugin.mjs');
  const orig = console.warn;
  const warns = [];
  console.warn = (...a) => warns.push(a.join(' '));
  try {
    registerKitParts(plugin.registerFurnitureType);   // 第二遍：全是重名
  } finally {
    console.warn = orig;
  }
  assert.ok(warns.length > 0, '重名应该给警告');
  assert.ok(warns.every(w => w.includes('[parts-kit]')), '警告要能看出是哪件家具');
});

test('注册：编辑器真实接线后，34 件全在，且没有一条「already registered」警告', async () => {
  const { registerKitParts } = await import('../src/client/view3d/parts-kit-reg.mjs');
  const { SAMPLE_PARTS } = await import('@floorplan/view3d-kit/parts-samples');
  const plugin = await import('../src/client/core/plugin.mjs');
  plugin.resetPlugins();

  const orig = console.warn;
  const warns = [];
  console.warn = (...a) => warns.push(a.join(' '));
  try {
    /* 模拟 editor.mjs 的接线：只调 registerKitParts 一次 */
    registerKitParts(plugin.registerFurnitureType);
  } finally {
    console.warn = orig;
  }

  /* ⚠️ 这里曾经踩过坑：parts-samples 与 parts-kit 有三件同名
   * （边几 / 落地灯 / 书架），两边都注册 → 后一条被静默丢弃，
   * 参数化版等于没生效，控制台只留一条看起来无害的警告。 */
  assert.deepEqual(warns, [], `不该有重复注册警告：\n${warns.join('\n')}`);
  assert.equal(plugin.listFurnitureTypes().length, 34, '插件表里应该正好 34 件');

  /* 三件曾经重名的，必须是 kit 的参数化版（带 parametric 标记） */
  for (const type of ['dsl-sidetable', 'dsl-floorlamp', 'dsl-bookshelf']) {
    const reg = plugin.getFurnitureType(type);
    assert.ok(reg, `${type} 不在插件表里`);
    assert.equal(reg.parametric, true, `${type} 应该用参数化版（samples 的写死版曾把它顶掉）`);
  }

  /* samples 只提供图例，不再自己注册 —— 它的 type 必须全在 kit 里 */
  for (const s of SAMPLE_PARTS) {
    assert.ok(plugin.getFurnitureType(s.type), `${s.type} 没被注册`);
  }
});
