/* 三套方案单测：差异必须体现在「取舍」上，而不是换颜色。
 * 这里只测规则本身 —— 浏览器面板只是把这些结果画出来。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSchemes, schemeCatalog, getPlan } from '@floorplan/design-domain';
import { autoLayout, inspectPlan, getStyle } from '@floorplan/design-domain/play';

const plan = getPlan('three-bedroom');

test('三套方案：结构完整、id 唯一、都带取舍说明', () => {
  const list = buildSchemes(plan, { styleId: 'nordic' });
  assert.equal(list.length, 3);
  assert.deepEqual(list.map(s => s.id), ['A', 'B', 'C']);
  assert.equal(schemeCatalog().length, 3);

  for (const s of list) {
    assert.ok(s.name && s.tagline && s.lead);
    assert.ok(Array.isArray(s.state.furniture) && s.state.furniture.length > 0);
    assert.equal(s.state.planId, plan.meta.id);
    for (const key of ['layout', 'storage', 'flow', 'light']) {
      assert.ok(s.brief[key] && s.brief[key].length > 4, `${s.id}.brief.${key}`);
    }
    assert.ok(s.brief.checks.length >= 1);
    assert.ok(s.metrics.furniture > 0 && s.metrics.score >= 0);
  }
});

test('三套方案：取舍真的不同（收纳 / 件数 / 软装）', () => {
  const [A, B, C] = buildSchemes(plan, { styleId: 'nordic' });

  assert.ok(A.metrics.storage > B.metrics.storage, `收纳 A(${A.metrics.storage}) 应多于 B(${B.metrics.storage})`);
  assert.ok(B.metrics.furniture < A.metrics.furniture, '动线优先方案件数应更少');
  assert.ok(C.metrics.decor > A.metrics.decor, '采光生活感方案软装应更多');

  const keys = new Set([A, B, C].map(s => s.state.furniture.map(f => `${f.type}@${Math.round(f.cx)},${Math.round(f.cy)}`).join('|')));
  assert.equal(keys.size, 3, '三套布局不能是同一份');
});

test('三套方案：都能过体检、不重叠、不越界', () => {
  for (const s of buildSchemes(plan, { styleId: 'warm' })) {
    const report = inspectPlan({ state: s.state, plan });
    assert.equal(report.stats.errors, 0, `${s.id} 有 ${report.stats.errors} 个错误`);
    assert.equal(s.metrics.overlaps, 0);
    assert.ok(report.score >= 85, `${s.id} 体检分 ${report.score}`);
  }
});

test('三套方案：不修改入参、可重复生成', () => {
  const before = JSON.stringify(plan);
  const a = buildSchemes(plan, { styleId: 'modern' });
  const b = buildSchemes(plan, { styleId: 'modern' });
  assert.equal(JSON.stringify(plan), before, 'plan 必须保持不变');
  assert.deepEqual(a.map(s => s.state.furniture.length), b.map(s => s.state.furniture.length));
  assert.deepEqual(a[0].state.furniture[0], b[0].state.furniture[0]);
});

test('autoLayout 变体旋钮：缺省行为不变，areaCap 生效', () => {
  const plain = autoLayout(plan, { styleId: 'nordic' });
  const explicit = autoLayout(plan, { styleId: 'nordic', areaCap: 0.55 });
  assert.deepEqual(plain.furniture.map(f => f.id), explicit.furniture.map(f => f.id));

  const tight = autoLayout(plan, { styleId: 'nordic', areaCap: 0.2 });
  assert.ok(tight.furniture.length < plain.furniture.length, 'areaCap 调低应减少件数');
});

test('风格不影响三套方案的相对差异', () => {
  const list = buildSchemes(plan, { styleId: 'luxury' });
  assert.ok(list[0].metrics.storage > list[1].metrics.storage);
  assert.equal(getStyle('luxury')?.id, 'luxury');
  assert.ok(list.every(s => s.styleId === 'luxury'));
});
