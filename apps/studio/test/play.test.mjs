/* 设计玩法领域层单测：风格 / 自动布置 / 体检 / 一键修复。
 * 与服务端 /api/play、浏览器 play-panel.js 共用同一份纯函数，这里只测规则本身。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STYLES, listStyles, getStyle, applyStyle, inspectPlan, fixIssues, autoLayout,
  openingZones, ROOM_TEMPLATES, roomKind, catalogItem, UNDERLAY,
} from '@floorplan/design-domain/play';
import { MATS, isValidSnapshot, challenges, getPlan, defaultState } from '@floorplan/design-domain';

const plan = getPlan('three-bedroom');
const base = () => defaultState('three-bedroom');
const item = (id, type, cx, cy, extra = {}) => ({
  id, type, name: type, cx, cy, w: 1600, d: 800, rot: 0, color: '#cccccc', ...extra,
});
const minimal = furniture => ({ furniture, rooms: {}, demolished: [], measures: [], planId: 'three-bedroom' });

/* ---------------- 风格 ---------------- */

test('9 套风格：元数据完整、地面材料都存在于 MATS', () => {
  assert.equal(STYLES.length, 9);
  assert.equal(listStyles().length, 9);
  const ids = new Set();
  for (const style of STYLES) {
    assert.ok(style.id && style.name && style.nameEn);
    assert.equal(style.swatches.length, 3);
    assert.ok(!ids.has(style.id), `风格 id 重复: ${style.id}`);
    ids.add(style.id);
    for (const group of ['soft', 'wood', 'tech', 'ceramic']) {
      assert.ok(Array.isArray(style[group]) && style[group].length >= 3, `${style.id}.${group}`);
      assert.ok(style[group].every(c => /^#[0-9a-f]{6}$/i.test(c)), `${style.id}.${group} 颜色格式`);
    }
    for (const mat of Object.values(style.floors)) assert.ok(MATS[mat], `${style.id} 用了未知材料 ${mat}`);
  }
  assert.equal(getStyle('nope'), null);
});

test('applyStyle：只换颜色与地面，不动位置尺寸，也不改入参', () => {
  const state = base();
  const before = JSON.stringify(state);
  const next = applyStyle(state, 'nordic');

  assert.equal(JSON.stringify(state), before, '入参必须保持不变');
  assert.equal(next.styleId, 'nordic');
  assert.equal(next.furniture.length, state.furniture.length);
  assert.deepEqual(
    next.furniture.map(f => [f.cx, f.cy, f.w, f.d, f.rot, f.name]),
    state.furniture.map(f => [f.cx, f.cy, f.w, f.d, f.rot, f.name]));
  assert.ok(next.furniture.some((f, i) => f.color !== state.furniture[i].color));
  const palette = getStyle('nordic');
  assert.ok(next.furniture.every(f => Object.values(palette).some(v => Array.isArray(v) && v.includes(f.color))));
  for (const room of Object.values(next.rooms)) assert.ok(MATS[room.mat]);
  assert.throws(() => applyStyle(state, 'nope'), /unknown style/);
  assert.throws(() => applyStyle(null, 'warm'), /Invalid floor-plan snapshot/);
});

test('roomKind / catalogItem：新房型无需注册即可识别', () => {
  assert.equal(roomKind('主卧室', 'master'), 'bedroom');
  assert.equal(roomKind('厨房', 'kitchen'), 'kitchen');
  assert.equal(roomKind('客卫浴', 'gbath'), 'bath');
  assert.equal(roomKind('洗衣阳台', 'laundry'), 'balcony');
  assert.equal(roomKind('客厅', 'living'), 'living');
  assert.equal(roomKind('过道', 'hall'), 'hall');
  assert.equal(roomKind('未知房间', 'x'), 'generic');

  assert.equal(catalogItem('bed', '双人床 1.8m').w, 1800);
  assert.equal(catalogItem('bed', '不存在的名字').type, 'bed');
  assert.equal(catalogItem('nope'), null);
  for (const [kind, template] of Object.entries(ROOM_TEMPLATES)) {
    for (const [type, name] of template) {
      assert.ok(catalogItem(type, name), `${kind} 模板里的 ${type}/${name} 不在家具库中`);
    }
  }
});

/* ---------------- 体检 ---------------- */

test('inspectPlan：默认方案零假阳性（嵌入式水槽灶台不算相撞）', () => {
  const report = inspectPlan({ state: base(), plan });
  assert.equal(report.score, 100);
  assert.equal(report.grade, 'A');
  assert.deepEqual(report.issues, []);
  assert.equal(report.stats.errors, 0);
  assert.equal(report.stats.warnings, 0);
  /* 47 件 = 内置三室两厅默认布置；客厅那台壁挂电视叠在电视柜上方，算嵌入式配对 */
  assert.equal(report.stats.furnitureCount, 47);
  // 默认方案确实存在 counter × ksink/stove 的嵌入式叠放
  const types = new Set(base().furniture.map(f => f.type));
  assert.ok(types.has('counter') && types.has('ksink') && types.has('stove'));
  assert.ok(types.has('tv') && types.has('tvstand'));
});

test('inspectPlan：重叠 / 越界 / 挡门 / 挡窗都能检出并定位', () => {
  const overlap = inspectPlan({ state: minimal([
    item('a', 'bed', 7500, 8500), item('b', 'bed', 7500, 8500),
  ]), plan });
  assert.equal(overlap.stats.byRule.overlap, 1);
  assert.equal(overlap.issues[0].severity, 'error');
  assert.deepEqual(overlap.issues[0].furnitureIds.sort(), ['a', 'b']);
  assert.equal(overlap.issues[0].at.length, 2);
  assert.ok(overlap.score < 100);

  const outside = inspectPlan({ state: minimal([item('a', 'bed', 50000, 50000)]), plan });
  assert.equal(outside.stats.byRule.outside, 1);
  assert.equal(outside.issues[0].severity, 'warn');

  // 衣柜压在休闲阳台上沿的窗前，中心仍在房间内
  const window = inspectPlan({ state: minimal([
    item('a', 'wardrobe', 11000, 6700, { w: 2000, d: 600 }),
  ]), plan });
  assert.equal(window.stats.byRule.window, 1);

  // 沙发压在入户门开启区（门在 x 4580~4820、y 8310~9200，向 +x 开）
  const door = inspectPlan({ state: minimal([
    item('a', 'sofa', 5000, 8750, { w: 2400, d: 900 }),
  ]), plan });
  assert.equal(door.stats.byRule.door, 1);
  assert.equal(door.issues.find(i => i.rule === 'door').severity, 'error');
});

test('inspectPlan：地毯与嵌入式组合不误报重叠', () => {
  assert.ok(UNDERLAY.has('rug'));
  const rug = inspectPlan({ state: minimal([
    item('a', 'rug', 7500, 8500), item('b', 'bed', 7500, 8500),
  ]), plan });
  assert.equal(rug.stats.byRule.overlap ?? 0, 0);

  // 真实橱柜：水槽与灶台分处台面两端，两者互不重叠，但都嵌在台面里
  const builtin = inspectPlan({ state: minimal([
    item('a', 'counter', 1200, 6500, { w: 1600, d: 600 }),
    item('b', 'ksink', 700, 6500, { w: 800, d: 450 }),
    item('c', 'stove', 1700, 6500, { w: 750, d: 450 }),
  ]), plan });
  assert.equal(builtin.stats.byRule.overlap ?? 0, 0);
});

test('openingZones：平开门与推拉门都生成禁放区', () => {
  const zones = openingZones(plan);
  assert.equal(zones.filter(z => z.kind === 'door').length, plan.DOORS.length);
  assert.equal(zones.filter(z => z.kind === 'slide').length, plan.SLIDES.length);
  assert.ok(zones.every(z => z.rect[2] > z.rect[0] && z.rect[3] > z.rect[1]));
});

/* ---------------- 一键修复 ---------------- */

test('fixIssues：修完分数不降、问题减少、入参不变、不把家具推出户型', () => {
  const broken = minimal([
    item('a', 'bed', 7500, 8500), item('b', 'bed', 7500, 8500),
    item('c', 'chair', 50000, 50000),
  ]);
  const before = JSON.stringify(broken);
  const result = fixIssues(broken, plan);

  assert.equal(JSON.stringify(broken), before, '入参必须保持不变');
  assert.ok(result.after.score > result.before.score, `${result.before.score} → ${result.after.score}`);
  assert.ok(result.after.issues.length < result.before.issues.length);
  assert.equal(result.improved, result.after.score - result.before.score);
  for (const f of result.state.furniture) {
    assert.ok(plan.ROOMS.some(r => inside([f.cx, f.cy], r.poly)), `${f.id} 被推出了户型`);
  }
});

function inside([px, py], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/* ---------------- 自动布置 ---------------- */

test('autoLayout：按房间布置、避开门窗、体检 A 级、快照可直接导入', () => {
  const state = autoLayout(plan, { styleId: 'cream' });
  assert.ok(isValidSnapshot(state), '产出的快照必须通过 schema 校验');
  assert.equal(state.planId, 'three-bedroom');
  assert.equal(state.styleId, 'cream');
  assert.ok(state.furniture.length >= 20, `实际 ${state.furniture.length} 件`);
  assert.equal(new Set(state.furniture.map(f => f.id)).size, state.furniture.length, 'id 不能重复');
  assert.ok(state.furniture.every(f => f.w > 0 && f.d > 0 && Number.isFinite(f.cx) && Number.isFinite(f.cy)));
  assert.ok(state.furniture.every(f => plan.ROOMS.some(r => inside([f.cx, f.cy], r.poly))), '不能有家具落在户型外');

  const report = inspectPlan({ state, plan });
  assert.equal(report.stats.errors, 0, `自动布置不该有硬伤: ${JSON.stringify(report.stats.byRule)}`);
  assert.ok(report.score >= 90, `实际 ${report.score} 分`);
  assert.equal(report.stats.byRule.overlap ?? 0, 0);
  assert.equal(report.stats.byRule.door ?? 0, 0);
  assert.equal(report.stats.byRule.outside ?? 0, 0);

  const covered = new Set(state.furniture.map(f => plan.ROOMS.find(r => inside([f.cx, f.cy], r.poly))?.id));
  assert.ok(covered.size >= 8, `只覆盖了 ${covered.size} 个房间`);
});

test('autoLayout：不套风格时用家具库原色，且不修改 plan', () => {
  const before = JSON.stringify(plan);
  const state = autoLayout(plan);
  assert.equal(state.styleId, undefined);
  assert.ok(state.furniture.every(f => /^#[0-9a-f]{6}$/i.test(f.color)));
  assert.equal(JSON.stringify(plan), before, '户型定义是只读输入');
});

/* ---------------- 挑战 ---------------- */

test('挑战扩展到 6 关，新增关卡用的指标都已在 getMetrics 里提供', () => {
  assert.equal(challenges.length, 6);
  const known = new Set(['furnitureCount', 'roomCoverage', 'flooringCost', 'overlapCount', 'bedroomsReady',
    'inspectScore', 'criticalIssues', 'demolishedMeters']);
  for (const challenge of challenges) {
    for (const goal of challenge.goals) {
      assert.ok(known.has(goal.metric), `${challenge.id} 用了未知指标 ${goal.metric}`);
      assert.ok(['gte', 'lte', 'between', 'eq'].includes(goal.op));
    }
  }
  const flawless = challenges.find(c => c.id === 'flawless');
  assert.ok(flawless.goals.some(g => g.metric === 'inspectScore'));
  assert.ok(flawless.goals.some(g => g.metric === 'criticalIssues'));
});

/* ---------------- 智能布置的「关系」与修复的有效性 ---------------- */

const dist = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);

test('autoLayout：床头柜贴着床、餐椅围着餐桌、电视柜在沙发对面', () => {
  const state = autoLayout(plan, { styleId: 'warm' });
  const byType = type => state.furniture.filter(f => f.type === type);

  const beds = byType('bed');
  const stands = byType('nightstand');
  assert.ok(beds.length >= 2 && stands.length >= 2);
  for (const stand of stands) {
    const near = Math.min(...beds.map(b => dist(b, stand)));
    assert.ok(near < 2400, `床头柜离最近的床 ${Math.round(near)}mm，太远了`);
  }

  const tables = byType('table');
  const chairs = byType('chair');
  assert.ok(chairs.length >= 2);
  /* 六人餐桌本身 1600×900：中心距 ≤ 半对角线(918) + 椅深(450) ≈ 1370 才算「围着桌子」 */
  for (const chair of chairs) {
    const near = Math.min(...tables.map(t => dist(t, chair)));
    assert.ok(near < 1500, `餐椅离餐桌 ${Math.round(near)}mm，等于没围着桌子`);
  }

  const sofas = byType('sofa');
  const tvs = byType('tvstand');
  assert.equal(sofas.length, 1);
  assert.equal(tvs.length, 1);
  const gap = dist(sofas[0], tvs[0]);
  assert.ok(gap > 1500 && gap < 5200, `沙发到电视柜 ${Math.round(gap)}mm`);
  /* 面对面：电视柜应该落在沙发的正前方（坐标差主轴与朝向一致） */
  const dx = Math.abs(tvs[0].cx - sofas[0].cx), dy = Math.abs(tvs[0].cy - sofas[0].cy);
  assert.ok(Math.min(dx, dy) > 300, `电视柜几乎压在沙发正上方: dx=${Math.round(dx)} dy=${Math.round(dy)}`);
});

test('autoLayout：电视壁挂在电视柜上方，而不是飘在柜子旁边', () => {
  const state = autoLayout(plan);
  const tv = state.furniture.find(f => f.type === 'tv');
  const stand = state.furniture.find(f => f.type === 'tvstand');
  assert.ok(tv && stand, '客厅里应该有电视和电视柜');
  /* 挂装件走 MOUNT_ON 取点：中心对齐、朝向一致，而不是网格搜索出来的「附近」 */
  assert.equal(tv.rot, stand.rot, `电视朝向 ${tv.rot}° 与电视柜 ${stand.rot}° 不一致`);
  assert.ok(Math.abs(tv.cx - stand.cx) < 200 && Math.abs(tv.cy - stand.cy) < 200,
    `电视离电视柜中心 ${Math.round(Math.hypot(tv.cx - stand.cx, tv.cy - stand.cy))}mm，已经飘出柜体`);
  assert.ok(tv.w <= stand.w && tv.d <= stand.d, '电视不该比电视柜还大');
});

test('autoLayout：水槽与灶台落在橱柜台面上，而不是飘在厨房中间', () => {
  const state = autoLayout(plan);
  const counters = state.furniture.filter(f => f.type === 'counter');
  assert.ok(counters.length >= 2);
  const onCounter = f => counters.some(c => Math.abs(c.cx - f.cx) < c.w / 2 + 100
    && Math.abs(c.cy - f.cy) < c.d / 2 + 100);
  for (const type of ['ksink', 'stove']) {
    const unit = state.furniture.find(f => f.type === type);
    assert.ok(unit, `没有放 ${type}`);
    assert.ok(onCounter(unit), `${type} 没落在台面上`);
  }
});

test('fixIssues：挡住门的家具会被挪开，而不是原地不动', () => {
  /* 造一个「柜子正压在门洞开启区」的现场 */
  const door = plan.DOORS[0];
  const [hx, hy] = door.h;
  const cx = hx + door.o[0] * 500;
  const cy = hy + door.o[1] * 500;
  const state = minimal([item('blocker', 'cabinet', cx, cy, { w: 900, d: 400, rot: 0 })]);
  const before = inspectPlan({ state, plan });
  assert.ok(before.issues.some(i => i.rule === 'door'), '现场没造出挡门问题');

  const result = fixIssues(state, plan);
  const after = result.state.furniture[0];
  assert.ok(after.cx !== cx || after.cy !== cy, '家具没有被挪动');
  assert.equal(result.after.stats.byRule.door ?? 0, 0, '挡门问题没解决');
  assert.ok(result.after.score >= before.score);
});

test('fixIssues：四张床叠在一起时至少能挪开其中一部分（房间放不下就如实保留）', () => {
  const room = plan.ROOMS[0];
  const cx = room.at[0], cy = room.at[1];
  const beds = [0, 1, 2, 3].map(i => item(`b${i}`, 'bed', cx + i * 60, cy + i * 40,
    { w: 1800, d: 2000, name: '双人床 1.8m' }));
  const before = inspectPlan({ state: minimal(beds), plan });
  const result = fixIssues(minimal(beds), plan);
  assert.ok(result.fixed > 0, '一处都没修好');
  assert.ok(result.after.score > before.score);
  /* 修完不能有任何家具被推到户型外面 */
  for (const f of result.state.furniture) {
    assert.ok(plan.ROOMS.some(r => f.cx >= Math.min(...r.poly.map(p => p[0]))
      && f.cx <= Math.max(...r.poly.map(p => p[0]))
      && f.cy >= Math.min(...r.poly.map(p => p[1]))
      && f.cy <= Math.max(...r.poly.map(p => p[1]))), `${f.id} 被推出户型`);
  }
});
