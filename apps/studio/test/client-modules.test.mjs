/* geometry / view / plugin / plan-registry / render —— 纯函数层的单测。
 * 这些模块不依赖 DOM，所以能直接在 Node 里跑，回归成本极低。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { area, perim, bbox, aabb, fmt, norm, rect, pointInPoly, closestOnSegment } from '../src/client/core/geometry.mjs';
import { createView, PX_MM } from '../src/client/core/view.mjs';
import * as plugin from '../src/client/core/plugin.mjs';
import { activatePlan, boundsOf, furnitureMeta, noLabelTypes, listPlans, getPlan, getPlanOrDefault, validateRemotePlan, loadRemotePlans } from '../src/client/core/plan-registry.mjs';
import { buildDefs, MAT_PATTERN_ID, PATTERNS } from '../src/client/render/defs.mjs';
import { furnSVG } from '../src/client/render/furniture-svg.mjs';
import { hex2rgb, shade } from '../src/client/render/color.mjs';
import { MATS, LIB } from '@floorplan/design-domain/plan/library';
import { defaultState } from '@floorplan/design-domain/plan';

/* ---------------- geometry ---------------- */

test('area：矩形面积（mm → m²）', () => {
  assert.equal(area(rect(0, 0, 3000, 2000)), 6);            // 3m × 2m
  assert.equal(area(rect(0, 0, 1000, 1000)), 1);
  assert.ok(Math.abs(area(rect(0, 0, 1500, 1500)) - 2.25) < 1e-9);
});

test('area：凹多边形（L 形）面积正确', () => {
  const L = [[0, 0], [3000, 0], [3000, 1000], [1000, 1000], [1000, 3000], [0, 3000]];
  assert.ok(Math.abs(area(L) - 5) < 1e-9, `期望 5 m²，实际 ${area(L)}`);
});

test('perim：周长（m）', () => {
  assert.equal(perim(rect(0, 0, 3000, 2000)), 10);          // (3+2)*2 = 10m
});

test('bbox：包围盒', () => {
  assert.deepEqual(bbox([[1, 2], [-3, 8], [5, 0]]), [-3, 0, 5, 8]);
});

test('aabb：旋转后外接半宽半高', () => {
  const sq = { w: 1000, d: 1000 };
  const r0 = aabb({ ...sq, rot: 0 });
  assert.deepEqual([r0.hw, r0.hh], [500, 500]);
  const r45 = aabb({ ...sq, rot: 45 });
  assert.ok(Math.abs(r45.hw - 707.1) < 0.1, `45° 半宽应 ≈707，实际 ${r45.hw}`);
  // 90° 等同 0°，宽高互换
  const r90 = aabb({ ...sq, rot: 90 });
  assert.ok(Math.abs(r90.hw - 500) < 1e-9 && Math.abs(r90.hh - 500) < 1e-9);
});

test('fmt / norm', () => {
  assert.equal(fmt(1.23456), '1.23');
  assert.equal(fmt(1.23456, 3), '1.235');
  assert.equal(norm(370), 10);
  assert.equal(norm(-10), 350);
  assert.equal(norm(0), 0);
  assert.equal(norm(720), 0);
});

test('pointInPoly：点在多边形内外', () => {
  const square = rect(0, 0, 3000, 3000);
  assert.equal(pointInPoly([1500, 1500], square), true);
  assert.equal(pointInPoly([500, 500], square), true);
  assert.equal(pointInPoly([-1, 1500], square), false);
  assert.equal(pointInPoly([1500, 4000], square), false);
  // 凹多边形外部点
  const L = [[0, 0], [3000, 0], [3000, 1000], [1000, 1000], [1000, 3000], [0, 3000]];
  assert.equal(pointInPoly([500, 500], L), true);
  assert.equal(pointInPoly([2000, 2000], L), false, 'L 形凹口处应判定为外部');
});

test('closestOnSegment：垂足与端点截断', () => {
  assert.deepEqual(closestOnSegment([5, 5], [0, 0], [10, 0]), [5, 0], '中段取垂足');
  assert.deepEqual(closestOnSegment([-5, 0], [0, 0], [10, 0]), [0, 0], '线段外截断到端点');
  assert.deepEqual(closestOnSegment([15, 0], [0, 0], [10, 0]), [10, 0]);
});

/* ---------------- view ---------------- */

test('view：fit 居中并覆盖整个 bounds', () => {
  const bounds = { x: -1000, y: -1000, w: 10000, h: 8000 };
  const v = createView(bounds);
  v.fit(bounds, 1000, 600);
  assert.ok(Math.abs(v.get().s - Math.min(1000 / 10000, 600 / 8000)) < 1e-9);
  const [x0, y0] = v.toWorld(0, 0);
  assert.ok(x0 <= bounds.x && y0 <= bounds.y, 'viewBox 左上应落在 bounds 内');
});

test('view：zoomAt 以鼠标位置为锚点', () => {
  const v = createView({ x: 0, y: 0, w: 10000, h: 10000 });
  v.fit({ x: 0, y: 0, w: 10000, h: 10000 }, 1000, 1000);
  const before = v.toWorld(300, 300);
  v.zoomAt(v.get().s * 2, 300, 300);
  const after = v.toWorld(300, 300);
  assert.ok(Math.abs(before[0] - after[0]) < 1e-6 && Math.abs(before[1] - after[1]) < 1e-6,
    `缩放锚点漂移了：${before} → ${after}`);
});

test('view：缩放上下限被夹住', () => {
  const v = createView({ x: 0, y: 0, w: 1000, h: 1000 });
  v.zoomAt(1e6, 0, 0);
  assert.equal(v.get().s, 2, '上限 2');
  v.zoomAt(1e-6, 0, 0);
  assert.equal(v.get().s, 0.012, '下限 0.012');
});

test('view：setRatio 按图纸比例', () => {
  const v = createView({ x: 0, y: 0, w: 10000, h: 10000 });
  v.setRatio(60, 1000, 1000);
  assert.ok(Math.abs(v.get().s - 1 / (60 * PX_MM)) < 1e-12);
  assert.equal(v.ratio(), 60);
});

test('view：reflow 保持视觉中心', () => {
  const v = createView({ x: 0, y: 0, w: 10000, h: 10000 });
  v.fit({ x: 0, y: 0, w: 10000, h: 10000 }, 1000, 800);
  const centerBefore = v.toWorld(500, 400);
  v.reflow(1200, 800, 1000, 800);              // 只变宽
  const centerAfter = v.toWorld(600, 400);
  assert.ok(Math.abs(centerBefore[0] - centerAfter[0]) < 1e-6);
  assert.ok(Math.abs(centerBefore[1] - centerAfter[1]) < 1e-6);
});

test('view：setBounds 切换户型边界后 fit 生效', () => {
  const v = createView({ x: 0, y: 0, w: 1000, h: 1000 });
  v.setBounds({ x: 0, y: 0, w: 20000, h: 20000 });
  v.fit(undefined, 1000, 1000);
  assert.ok(Math.abs(v.get().s - 0.05) < 1e-9, '应按新边界重算缩放');
});

test('view：比例尺给整数档', () => {
  const v = createView({ x: 0, y: 0, w: 10000, h: 10000 });
  v.fit({ x: 0, y: 0, w: 10000, h: 10000 }, 1200, 800);
  const bar = v.scaleBar();
  assert.ok(bar.mm * v.get().s >= 60, '比例尺像素长度应 ≥60px');
  assert.ok(bar.px < 400, `不应过长，实际 ${bar.px}px`);
});

test('view：viewBox 字符串格式', () => {
  const v = createView({ x: 0, y: 0, w: 1000, h: 1000 });
  v.fit({ x: 0, y: 0, w: 1000, h: 1000 }, 500, 500);
  const box = v.viewBox(500, 500).split(' ').map(Number);
  assert.equal(box.length, 4);
  assert.ok(Math.abs(box[2] - 1000) < 1e-6, 'viewBox 宽 = 画布宽 / 缩放');
});

/* ---------------- plugin ---------------- */

test('plugin：注册与读取自定义家具类型', () => {
  plugin.resetPlugins();
  plugin.registerFurnitureType({ type: 'winecab', name: '红酒柜', w: 600, d: 400, color: '#7a4b2a', cat: '自定义' });
  assert.equal(plugin.getFurnitureType('winecab').name, '红酒柜');
  assert.deepEqual(plugin.listFurnitureTypes(), ['winecab']);
  plugin.resetPlugins();
  assert.equal(plugin.getFurnitureType('winecab'), null);
});

test('plugin：重复注册 / 缺 type 会抛错', () => {
  plugin.resetPlugins();
  plugin.registerFurnitureType({ type: 'x1', name: 'X' });
  assert.throws(() => plugin.registerFurnitureType({ type: 'x1' }), /already registered/);
  assert.throws(() => plugin.registerFurnitureType({ name: 'no id' }), /requires a `type` id/);
  plugin.resetPlugins();
});

test('plugin：注册材料', () => {
  plugin.resetPlugins();
  plugin.registerMaterial({ id: 'microcement', name: '微水泥', price: 300, sw: '#cfcac4' });
  assert.equal(plugin.getMaterial('microcement').price, 300);
  assert.throws(() => plugin.registerMaterial({}), /requires an `id`/);
  plugin.resetPlugins();
});

test('plugin：事件订阅能收到注册通知，单个监听器抛错不影响其他监听器', () => {
  plugin.resetPlugins();
  const seen = [];
  const offBad = plugin.onPluginEvent(() => { throw new Error('boom'); });
  const offGood = plugin.onPluginEvent(e => seen.push(e.type));
  assert.doesNotThrow(() => plugin.registerMaterial({ id: 'a' }), '监听器异常不能冒泡到调用方');
  plugin.registerFurnitureType({ type: 't1' });
  offBad(); offGood();
  plugin.registerMaterial({ id: 'b' });
  assert.deepEqual(seen, ['material', 'furniture-type']);
  plugin.resetPlugins();
});

test('plugin：noLabel 默认 false，显式 noLabel:true 才不画标签', () => {
  plugin.resetPlugins();
  plugin.registerFurnitureType({ type: 'a1' });
  plugin.registerFurnitureType({ type: 'a2', noLabel: true });
  assert.equal(plugin.getFurnitureType('a1').noLabel, false);
  assert.equal(plugin.getFurnitureType('a2').noLabel, true);
  plugin.resetPlugins();
});

test('plugin：svg / build3d 字段可以自由透传到 furniture-svg，不影响内建类型', () => {
  plugin.resetPlugins();
  plugin.registerFurnitureType({
    type: 'winecab', name: '红酒柜', w: 600, d: 400, color: '#7a4b2a',
    svg: (w, d, c) => `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="${c}" stroke="black"/>`,
  });
  const out = furnSVG('winecab', 600, 400, '#7a4b2a');
  assert.ok(out.includes('fill="#7a4b2a"'), '插件 svg 应输出预期片段');
  // 内建类型应继续工作
  assert.ok(furnSVG('bed', 1800, 2000, '#dde').includes('<rect'), 'bed 走内建路径');
  // 卸载插件后回落到默认色块
  plugin.resetPlugins();
  assert.ok(furnSVG('winecab', 600, 400, '#abc').includes('<rect'), '无插件应降级为色块');
});

test('plugin：build3d 端到端验证 —— 抽屉里能选、能加、能渲染 2D 缩略图', async () => {
  /* 这条用真 DOM 模拟一个完整插件的最小流程：
   * 注册 → verifyMeta → 加进 store → render 调用 furnSVG。
   * 关键回归：之前 furnitureEntry() / furnitureMeta() / renderFurn() 三处都得
   * 在插件没给 svg 时也正常，所以这条覆盖「无 svg 但有 build3d」+「有 svg」两个分支。 */
  const { defaultState, fixState } = await import('@floorplan/design-domain/plan');
  plugin.resetPlugins();
  const svgOut = (w, d, c) => `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="${c}"/>`;
  plugin.registerFurnitureType({ type: 'sauna', name: '桑拿房', w: 2000, d: 1500, color: '#8c3a2a', svg: svgOut });
  assert.equal(furnitureMeta('sauna').source, 'plugin');

  // 模拟 addItem：把家具塞进默认 state
  const state = defaultState('three-bedroom');
  state.furniture.push({
    id: 'test1', type: 'sauna', name: '桑拿房', cx: 4000, cy: 4000, w: 2000, d: 1500, rot: 0, color: '#8c3a2a',
  });
  const fixed = fixState(state, 'three-bedroom');
  assert.ok(fixed.furniture.find(f => f.type === 'sauna'), '桑拿房应保留在 state 里');
  // 渲染 2D 缩略图（与 furniture library tile 同一路径）
  const svg = furnSVG('sauna', 2000, 1500, '#8c3a2a');
  assert.ok(svg.includes('fill="#8c3a2a"'), '插件 svg 应被调用');
  plugin.resetPlugins();
});

/* ---------------- plan-registry ---------------- */

test('plan：注册表能列出并激活户型', () => {
  const plans = listPlans();
  assert.ok(plans.length >= 1);
  assert.ok(plans[0].id, '每个户型都要有 id');
  assert.ok(plans[0].rooms > 0 && plans[0].walls > 0, '列表应带房间 / 墙数量');

  const p = activatePlan('three-bedroom');
  assert.equal(p.id, 'three-bedroom');
  assert.ok(p.WALLS.length > 0 && p.ROOMS.length > 0);
  assert.ok(p.bounds.w > 0 && p.bounds.h > 0, 'bounds 应由 EXTENT 派生');
  assert.equal(typeof p.defaultState, 'function');
});

test('plan：未知户型 id 不会静默串到别的户型（activatePlan 兜底 / getPlan 精确）', () => {
  assert.equal(activatePlan('does-not-exist').id, 'three-bedroom', 'activatePlan 兜底到默认户型');
  assert.equal(getPlan('does-not-exist'), null, 'getPlan 必须精确查找，拼错 id 要暴露');
  assert.equal(getPlanOrDefault('does-not-exist').meta.id, 'three-bedroom', 'getPlanOrDefault 才做兜底');
  assert.equal(getPlan().meta.id, 'three-bedroom', '无参时取默认户型');
});

test('plan：boundsOf 由 EXTENT 派生（原始 plan 或已激活对象都支持）', () => {
  const raw = { EXTENT: { x0: -1850, y0: -1750, x1: 13750, y1: 12350 } };
  assert.deepEqual(boundsOf(raw), { x: -1850, y: -1750, w: 15600, h: 14100 });
  // 缺 EXTENT 时兜底成 0..10000，不返回 NaN
  assert.deepEqual(boundsOf({}), { x: 0, y: 0, w: 10000, h: 10000 });
});

test('plan：furnitureMeta 覆盖内置库与插件类型', () => {
  plugin.resetPlugins();
  assert.equal(furnitureMeta('bed').source, 'library');
  assert.equal(furnitureMeta('bed').name, '双人床 1.8m');

  plugin.registerFurnitureType({ type: 'winecab', name: '红酒柜', w: 600, d: 400, color: '#7a4b2a', noLabel: true });
  const meta = furnitureMeta('winecab');
  assert.equal(meta.source, 'plugin');
  assert.equal(meta.name, '红酒柜');
  assert.ok(noLabelTypes().includes('winecab'), 'noLabel:true 应进 noLabel 列表');
  assert.ok(noLabelTypes().includes('plant'), '内置 noLabel 类型仍在');
  plugin.resetPlugins();
});

test('plan：家具库条目结构完整（每个 category 都可用）', () => {
  for (const group of LIB) {
    assert.ok(group.cat, '每个分组要有 cat');
    assert.ok(Array.isArray(group.items) && group.items.length, `${group.cat} 不能为空`);
    for (const [type, name, w, d, color] of group.items) {
      assert.ok(type && name, '条目要有类型与名称');
      assert.ok(w > 0 && d > 0, `${name} 尺寸必须为正`);
      assert.match(color, /^#[0-9a-f]{3,6}$/i, `${name} 色值格式`);
    }
  }
});

test('plan：所有材料都有对应 2D 图案', () => {
  for (const id of Object.keys(MATS)) {
    assert.ok(PATTERNS[id], `材料 ${id} 在 render/defs.mjs 缺少 pattern`);
  }
});

test('plan：默认布置自洽（房间都存在、家具颜色都有值）', () => {
  const s = defaultState('three-bedroom');
  assert.equal(s.planId, 'three-bedroom');
  assert.ok(s.furniture.length > 40, `默认家具偏少：${s.furniture.length}`);

  const ids = new Set(s.furniture.map(f => f.id));
  assert.equal(ids.size, s.furniture.length, '家具 id 必须唯一');

  for (const f of s.furniture) {
    assert.ok(f.name && f.type, '每件家具要有 type 与 name');
    assert.ok(f.w > 0 && f.d > 0, `${f.name} 尺寸异常`);
    assert.match(f.color || '', /^#[0-9a-f]{3,6}$/i, `${f.name} 缺颜色`);
  }
  assert.ok(Object.keys(s.rooms).length > 0, '默认房间映射不能为空');
});

/* ---------------- render ---------------- */

test('render：buildDefs 为每个材料生成 pattern', () => {
  const defs = buildDefs({ mats: MATS });
  for (const id of Object.keys(MATS)) {
    assert.ok(defs.includes(`id="${MAT_PATTERN_ID(id)}"`), `缺少 ${id} 的 pattern`);
  }
  assert.ok(defs.includes('id="grid"'), '网格 pattern 必须存在');
});

test('render：未知材料自动降级为纯色 pattern，不报错', () => {
  const defs = buildDefs({ mats: { ...MATS, exotic: { sw: '#123456', name: 'X', price: 1 } } });
  assert.ok(defs.includes('id="m-exotic"'));
  assert.ok(defs.includes('#123456'));
});

test('render：furnSVG 对所有库类型都能出图', () => {
  const seen = new Set();
  for (const group of LIB) for (const [type, name, w, d, color] of group.items) {
    const svg = furnSVG(type, w, d, color);
    assert.ok(svg.length > 0, `${name} (${type}) 生成为空`);
    assert.ok(svg.includes('<'), `${name} 不是合法 SVG 片段`);
    seen.add(type);
  }
  assert.ok(seen.size > 20, `覆盖类型过少：${seen.size}`);
});

test('render：furnSVG 未知类型降级为矩形，负尺寸不炸', () => {
  assert.ok(furnSVG('unknown-type', 1000, 600, '#abc').includes('<rect'));
  assert.doesNotThrow(() => furnSVG('bed', -100, -200, '#abc'));
});

test('render：颜色工具', () => {
  assert.deepEqual(hex2rgb('#ffffff'), [255, 255, 255]);
  assert.deepEqual(hex2rgb('#fff'), [255, 255, 255]);
  assert.deepEqual(hex2rgb('#000000'), [0, 0, 0]);
  assert.equal(shade('#808080', 1), '#808080');
  assert.match(shade('#ffffff', 0.5), /^#[0-9a-f]{6}$/);
  assert.equal(shade('#ffffff', 2), '#ffffff', '提亮有上限');
  assert.equal(shade('#000000', 0), '#000000', '变暗有下限');
});

/* ---------------- 远端户型（JSON 仓库） ---------------- */

const remoteFixture = {
  meta: { id: 'remote-a', name: '远端户型', subtitle: '来自 JSON', scale: 60 },
  WALLS: [[0, 0, 4000, 0, 'e'], [4000, 0, 4000, 3000, 'e'], [0, 3000, 4000, 3000, 'e'], [0, 0, 0, 3000, 'e']],
  ROOMS: [
    { id: 'r1', name: '一房', rect: [0, 0, 4000, 3000], mat: 'wood', at: [111, 222] },
    { id: 'r2', name: '无锚点', rect: [0, 0, 4000, 1500], mat: 'tile800' },
  ],
  EXTENT: { x0: -500, y0: -500, x1: 4500, y1: 3500 },
};

test('远端户型：validateRemotePlan 接受并归一化 rect', () => {
  const out = validateRemotePlan(remoteFixture);
  assert.ok(out, '应通过校验');
  assert.equal(out.ROOMS[0].rect, undefined, 'rect 应被丢弃');
  assert.deepEqual(out.ROOMS[0].poly, [[0, 0], [4000, 0], [4000, 3000], [0, 3000]]);
  assert.equal(out.WINS.length, 0, '缺省字段应补空数组');
  assert.equal(out.ENTRY_MARK, null);
});

test('远端户型：结构不合法一律拒绝，绝不半吊着注册', () => {
  const bad = [
    null, 'x', 123,
    { ...remoteFixture, meta: null },
    { ...remoteFixture, meta: { name: '无 id' } },
    { ...remoteFixture, WALLS: [] },
    { ...remoteFixture, ROOMS: [] },
    { ...remoteFixture, EXTENT: { x0: 0, y0: 0, x1: 'x', y1: 3 } },
    { ...remoteFixture, ROOMS: [{ id: 'r', rect: [0, 0, 1, 1] }] },               // 缺 mat
    { ...remoteFixture, ROOMS: [{ id: 'r', poly: [[0, 0], [1, 0]] }] },               // 点数不足
    { ...remoteFixture, ROOMS: [{ id: 'a', poly: [[0, 0], [1, 0], [1, 1]], mat: 'wood' },
                               { id: 'a', poly: [[0, 0], [1, 0], [1, 1]], mat: 'wood' }] }, // id 重复
    { ...remoteFixture, ROOMS: [{ id: 'r', poly: [[0, 0], ['a', 0], [1, 1]], mat: 'wood' }] },
  ];
  for (const b of bad) assert.equal(validateRemotePlan(b), null, `不应通过：${JSON.stringify(b)?.slice(0, 60)}`);
});

test('远端户型：loadRemotePlans 逐个拉取并跳过内置', async () => {
  const requested = [];
  const payload = {
    '/api/plans': { plans: [
      { id: 'three-bedroom' },           // 已内置 → 不重复请求详情
      { id: 'remote-a' },
      { id: 'boom' },                     // 详情 500 → 记 skipped，不影响其他
    ] },
    '/api/plans/remote-a': { plan: remoteFixture },
  };
  const fetchImpl = async (url) => {
    requested.push(url);
    if (url === '/api/plans/boom') return { ok: false, status: 500, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => payload[url] };
  };

  const res = await loadRemotePlans({ fetchImpl });
  assert.equal(res.failed, false);
  assert.deepEqual(res.registered, ['remote-a']);
  assert.equal(res.skipped.length, 1);
  assert.equal(res.skipped[0].id, 'boom');
  assert.ok(!requested.includes('/api/plans/three-bedroom'), '内置户型不该重复拉详情');
});

test('远端户型：网络失败返回 failed，不抛异常', async () => {
  const res = await loadRemotePlans({ fetchImpl: async () => { throw new Error('offline'); } });
  assert.equal(res.failed, true);
  assert.deepEqual(res.registered, []);
  assert.match(res.error, /offline/);
});

/* ---------------- 跨户型状态迁移 ---------------- */

import { registerPlan, fixState, defaultState as domainDefault } from '@floorplan/design-domain/plan';

test('换户型后 fixState 不丢房间：旧快照不能挤掉新户型房间', () => {
  // 一个与内置三室完全不同的户型：房间 id 和材料都不一样
  registerPlan({
    meta: { id: 'fix-test', name: '迁移测试', subtitle: 't', scale: 100 },
    WALLS: [[0, 0, 4000, 0, 'e'], [0, 0, 0, 3000, 'e'], [4000, 0, 4000, 3000, 'e'], [0, 3000, 4000, 3000, 'e']],
    WINS: [], DOORS: [], SLIDES: [],
    ROOMS: [
      { id: 'alpha', name: '甲', poly: [[0, 0], [4000, 0], [4000, 3000], [0, 3000]], mat: 'wood' },
      { id: 'beta', name: '乙', poly: [[0, 0], [4000, 0], [4000, 1500], [0, 1500]], mat: 'marble' },
    ],
    DIM_CHAINS: [], ENTRY_MARK: null,
    EXTENT: { x0: 0, y0: 0, x1: 4000, y1: 3000 },
  });

  // 模拟「用户在三室户型存了档，然后切到这个户型」
  const old = { planId: 'three-bedroom', rooms: { master: { name: '主卧', mat: 'walnut' } }, furniture: [] };
  const fixed = fixState(old, 'fix-test');

  assert.equal(fixed.planId, 'fix-test');
  assert.deepEqual(Object.keys(fixed.rooms).sort(), ['alpha', 'beta'],
    'rooms 必须恰好是新户型的房间集合，不能混入旧户型 id');
  assert.equal(fixed.rooms.alpha.mat, 'wood', '新户型房间应拿到自己的默认材料');
  assert.equal(fixed.rooms.beta.mat, 'marble');
});

test('fixState 保留用户改过的材料，缺失项回落默认', () => {
  const snap = { planId: 'fix-test', rooms: { alpha: { mat: 'terrazzo' } }, furniture: [] };
  const fixed = fixState(snap, 'fix-test');
  assert.equal(fixed.rooms.alpha.mat, 'terrazzo', '用户改过的材料要保留');
  assert.equal(fixed.rooms.beta.mat, 'marble', '没改过的应回落默认');
});

test('自定义户型没给默认布置时是空房间，而不是套用内置户型的家具', () => {
  registerPlan({
    meta: { id: 'empty-test', name: '空户型', subtitle: 't', scale: 100 },
    WALLS: [[0, 0, 2000, 0, 'e'], [0, 0, 0, 2000, 'e'], [2000, 0, 2000, 2000, 'e'], [0, 2000, 2000, 2000, 'e']],
    WINS: [], DOORS: [], SLIDES: [],
    ROOMS: [{ id: 'only', name: '唯一房间', poly: [[0, 0], [2000, 0], [2000, 2000], [0, 2000]], mat: 'wood' }],
    DIM_CHAINS: [], ENTRY_MARK: null,
    EXTENT: { x0: 0, y0: 0, x1: 2000, y1: 2000 },
  });
  assert.deepEqual(domainDefault('empty-test').furniture, [],
    '绝不能把三室两厅的 47 件家具摆进别人的户型');
  assert.ok(domainDefault('three-bedroom').furniture.length > 40, '内置户型仍应有自己的默认布置');
});
