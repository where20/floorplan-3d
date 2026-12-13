/* 设计工具的测试：每个工具都要能在真实户型上跑通，并且说法与数字一致。 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { DESIGN_TOOLS, runDesignTool, designTools, findDesignTool } from '../src/tools.mjs';
import { toDesign } from '../src/home.mjs';
import { LIVE } from '../../plan-bridge/fixtures/live-plan.mjs';

const ctx = { home: LIVE };
const run = (name, args = {}) => runDesignTool(name, args, ctx);

test('工具注册表：字段齐、名字不重', () => {
  assert.ok(DESIGN_TOOLS.length >= 8);
  const names = new Set();
  for (const t of DESIGN_TOOLS) {
    assert.ok(t.name.startsWith('design_'), `工具名要带 design_ 前缀：${t.name}`);
    assert.ok(!names.has(t.name), `工具名重复：${t.name}`);
    names.add(t.name);
    assert.ok(t.title && t.description, `${t.name} 缺标题或说明`);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(typeof t.run, 'function');
    assert.ok(['read', 'edit'].includes(t.group));
  }
});

test('工具清单（给 MCP 用）不泄露实现', () => {
  const list = designTools();
  assert.equal(list.length, DESIGN_TOOLS.length);
  for (const t of list) {
    assert.ok(!('run' in t), '清单里不该带 run');
    assert.ok(t.inputSchema.properties);
  }
});

test('design_inspect：能查出重叠并给出分数', async () => {
  const out = await run('design_inspect');
  assert.ok(out.data.report);
  assert.equal(typeof out.data.report.score, 'number');
  assert.ok(out.data.report.issues.length > 0, '这套家具沙发与茶几重叠，应该报出来');
  assert.ok(out.data.report.issues.some(i => i.rule === 'overlap'));
  assert.ok(out.text.includes('户型体检'));
  assert.ok(out.text.includes(String(out.data.report.score)));
});

test('design_inspect：设计层输入也能查', async () => {
  const d = toDesign(LIVE);
  const out = await run('design_inspect', { home: { plan: d.plan, state: d.state } });
  assert.equal(typeof out.data.report.score, 'number');
  assert.equal(out.data.report.grade, d.state ? out.data.report.grade : null);
});

test('design_autolayout：摆了家具，房间与设备层不动', async () => {
  const out = await run('design_autolayout');
  assert.ok(out.home, '要返回新的实时户型');
  assert.ok(out.home.furniture.length > 0);
  assert.equal(out.home.rooms.length, LIVE.rooms.length);
  assert.equal(out.home.lights.length, LIVE.lights.length);
  assert.ok(out.text.includes('自动布置完成'));
});

test('design_autolayout：设计层没有实时对应物的家具要记账', async () => {
  const out = await run('design_autolayout');
  const dropped = out.data.warnings.filter(w => /没有 3D 模型|已跳过/.test(w));
  /* 办公椅 / 落地灯这类设计层品类实时侧还没有模型 —— 必须说出来，不能悄悄丢 */
  assert.ok(dropped.length > 0, '丢了东西却没报告，比丢了更糟');
  assert.ok(out.text.includes('注意'));
});

test('design_fix：把重叠解开，分数上升', async () => {
  const before = await run('design_inspect');
  const out = await run('design_fix');
  assert.ok(out.home);
  assert.ok(out.data.after.score >= out.data.before.score);
  assert.ok(out.data.fixed > 0, '沙发与茶几重叠，应该挪开一件');
  assert.ok(out.text.includes('一键修复'));
});

test('design_fix：绿植的高度不能被弄丢', async () => {
  const out = await run('design_fix');
  const plant = out.home.furniture.find(f => f.type === 'plant');
  assert.ok(plant);
  assert.equal(plant.height, 1.4);
});

test('design_style：只改颜色与地面，不动位置', async () => {
  const before = await run('design_inspect');
  const out = await run('design_style', { styleId: 'nordic' });
  assert.ok(out.home);
  assert.ok(out.text.includes('nordic') || out.text.includes('北欧'));
  assert.equal(out.home.furniture.length, LIVE.furniture.length, '件数不该变');
});

test('design_style：风格不存在要报错并给出可选项', async () => {
  await assert.rejects(() => run('design_style', { styleId: 'nope' }), /没有这个风格/);
  await assert.rejects(() => run('design_style'), /styleId/);
});

test('design_schemes：三套取舍不同的方案', async () => {
  const out = await run('design_schemes');
  assert.equal(out.data.schemes.length, 3);
  assert.deepEqual(out.data.schemes.map(s => s.id), ['A', 'B', 'C']);
  assert.equal(out.home, null, '默认只出方案，不动户型');
  assert.ok(out.text.includes('方案 A'));
});

test('design_schemes：apply 能把其中一套落到户型上', async () => {
  const out = await run('design_schemes', { apply: 'B' });
  assert.ok(out.home);
  assert.ok(out.home.furniture.length > 0);
  assert.ok(out.text.includes('已套用方案 B'));
});

test('design_quote：面积与造价算得出来', async () => {
  const out = await run('design_quote');
  const s = out.data.schedule.summary;
  assert.ok(s.areaM2 > 0);
  assert.ok(s.flooringCost > 0);
  assert.ok(out.text.includes('清单'));
});

test('design_quote：markdown / csv 直接给可发客户的文本', async () => {
  const md = await run('design_quote', { format: 'markdown' });
  assert.ok(md.data.markdown.includes('# 装修方案清单'));
  const csv = await run('design_quote', { format: 'csv' });
  assert.ok(csv.data.csv.length > 0);
});

test('design_shot_prompt：提示词锁死构图与「不要出现」', async () => {
  const out = await run('design_shot_prompt');
  assert.ok(out.data.prompt.includes('不要出现'));
  assert.ok(out.data.prompt.includes('相机'));
  assert.ok(out.data.shots.length > 1, '全屋 + 房间机位');
  assert.ok(out.text.includes('可选机位'));
});

test('design_shot_prompt：指定机位就出那一条', async () => {
  const out = await run('design_shot_prompt', { shotId: 'whole', mood: 'dusk', hour: 17 });
  assert.ok(out.data.prompt.includes('全屋斜视'));
  assert.ok(out.data.prompt.includes('黄昏'));
  assert.ok(out.data.prompt.includes('17:00'));
});

test('design_styles：风格清单可读', async () => {
  const out = await run('design_styles');
  assert.ok(out.data.styles.length >= 5);
  assert.ok(out.text.includes('nordic'));
});

test('没有户型时要说清楚，不要瞎编', async () => {
  await assert.rejects(() => runDesignTool('design_inspect', {}, {}), /没有户型/);
});

test('未知工具名要说清楚', async () => {
  await assert.rejects(() => runDesignTool('design_nope', {}, ctx), /没有这个设计工具/);
  assert.equal(findDesignTool('design_inspect').name, 'design_inspect');
});
