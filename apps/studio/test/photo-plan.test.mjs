/* 图片户型工作流单测：纯函数层 + Skill CLI 端到端。
 * 浏览器工作台 / 服务端 /api/play / CLI 共用 photo-plan.mjs，这里只测规则与产物格式。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import {
  WALL_THICKNESS, mmPerPixelFromReference, rectToPoly, wallsFromRooms,
  dimChainsFromRooms, validateSpec, buildPlanFromSpec, planSummary,
} from '@floorplan/design-domain/photo-plan';
import { autoLayout, inspectPlan } from '@floorplan/design-domain/play';
import { MATS } from '@floorplan/design-domain/plan/library';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const CLI = join(ROOT, 'skills/floorplan-studio/scripts/play.mjs');

const spec = () => ({
  id: 'photo-test-2b',
  name: '两室一厅',
  unit: 'px',
  mmPerPx: 20,
  rooms: [
    { id: 'living', name: '客厅', rect: [100, 80, 400, 300], mat: 'wood' },
    { id: 'bed1', name: '主卧', rect: [400, 80, 680, 300], mat: 'wood' },
    { id: 'kit', name: '厨房', rect: [100, 300, 400, 480], mat: 'tile600' },
  ],
  backdrop: { width: 760, height: 540, mmPerPx: 20 },
});

/* ---------------- 定标与几何 ---------------- */

test('两点定标：按像素距离换算 mm/px，非法输入必须抛错', () => {
  assert.equal(mmPerPixelFromReference([0, 0], [180, 0], 3600), 20);
  assert.equal(mmPerPixelFromReference([10, 10], [10, 110], 2000), 20);
  assert.throws(() => mmPerPixelFromReference([1, 1], [1, 1], 3600), /不能重合/);
  assert.throws(() => mmPerPixelFromReference([0, 0], [10, 0], 0), /正数/);
});

test('rectToPoly：反向拖拽自动纠正，太小的房间被拦下', () => {
  assert.deepEqual(rectToPoly([400, 300, 100, 80]), [[100, 80], [400, 80], [400, 300], [100, 300]]);
  assert.throws(() => rectToPoly([0, 0, 50, 50]), /太小/);
  assert.throws(() => rectToPoly([0, 0, 100]), /四个数值/);
  assert.throws(() => rectToPoly([0, 0, 100, NaN]), /四个数值/);
});

test('wallsFromRooms：共享边是内墙 n，只出现一次的是外墙 e', () => {
  const rooms = [
    { poly: rectToPoly([0, 0, 3000, 4000]) },
    { poly: rectToPoly([3000, 0, 6000, 4000]) },
  ];
  const walls = wallsFromRooms(rooms);
  assert.equal(walls.length, 7, '两个相邻矩形共 8 条边，共享的 1 条去重');
  assert.equal(walls.filter(w => w[4] === 'n').length, 1);
  assert.equal(walls.filter(w => w[4] === 'e').length, 6);
  const shared = walls.find(w => w[4] === 'n');
  assert.deepEqual(shared, [3000 - WALL_THICKNESS / 2, 0, 3000 + WALL_THICKNESS / 2, 4000, 'n']);
});

test('dimChainsFromRooms：横纵各两条链，总长对得上', () => {
  const rooms = [{ poly: rectToPoly([0, 0, 3000, 4000]) }, { poly: rectToPoly([3000, 0, 6000, 4000]) }];
  const chains = dimChainsFromRooms(rooms, { x0: -900, y0: -900, x1: 6900, y1: 4900 });
  assert.equal(chains.length, 4);
  assert.deepEqual(chains[1][3], [6000], '横向总长 6000');
  assert.deepEqual(chains[3][3], [4000], '纵向总长 4000');
  assert.deepEqual(chains[0][3], [3000, 3000], '横向分段');
});

/* ---------------- spec 校验与户型定义 ---------------- */

test('validateSpec：拦住缺房间 / px 缺比例 / 坏坐标', () => {
  assert.deepEqual(validateSpec(spec()), { ok: true, errors: [] });
  assert.equal(validateSpec(null).ok, false);
  assert.ok(validateSpec({ rooms: [] }).errors.some(e => e.includes('至少需要一个房间')));
  const noScale = { ...spec(), mmPerPx: undefined };
  assert.ok(validateSpec(noScale).errors.some(e => e.includes('mmPerPx')));
  assert.match(validateSpec({ ...spec(), unit: 'cm' }).errors.join(';'), /unit/);
  const badRoom = { ...spec(), rooms: [{ name: 'X', rect: [0, 0, 3, 3] }] };
  assert.equal(validateSpec(badRoom).ok, false, '3×3 px × 20 mm/px = 60 mm，房间过小');
});

test('buildPlanFromSpec：px → mm 换算、空默认布置、自动墙体与尺寸链', () => {
  const plan = buildPlanFromSpec(spec());
  assert.equal(plan.meta.id, 'photo-test-2b');
  assert.equal(plan.meta.name, '两室一厅');
  assert.deepEqual(plan.ROOMS[0].poly, [[2000, 1600], [8000, 1600], [8000, 6000], [2000, 6000]]);
  assert.deepEqual(plan.ROOMS[0].at, [5000, 3800]);
  assert.equal(plan.ROOMS[2].mat, 'tile600');
  assert.ok(plan.WALLS.length > 0 && plan.WALLS.every(w => w.length === 5));
  assert.equal(plan.DIM_CHAINS.length, 4);
  assert.deepEqual(plan.defaultFurniture, [], '绝不能继承内置三室两厅的家具');
  assert.equal(plan.EXTENT.x0, 2000 - 900);
  assert.equal(plan.EXTENT.y1, 9600 + 900);
  assert.deepEqual(plan.BACKDROP, { width: 760, height: 540, mmPerPx: 20 });
  assert.ok(Object.keys(MATS).every(id => MATS[id].price > 0));
});

test('buildPlanFromSpec：materials 回落、重复 id、非矩形 poly 与面积摘要', () => {
  const raw = spec();
  raw.rooms[0].mat = 'not-a-material';
  const plan = buildPlanFromSpec(raw);
  assert.equal(plan.ROOMS[0].mat, 'tile600', '未知材料回落到安全地砖');

  const dup = spec();
  dup.rooms[1].id = 'living';
  assert.throws(() => buildPlanFromSpec(dup), /房间 id 重复/);

  const polySpec = {
    ...spec(),
    id: 'photo-poly',
    rooms: [{ name: 'L 形', poly: [[0, 0], [4000, 0], [4000, 2000], [2000, 2000], [2000, 4000], [0, 4000]] }],
  };
  polySpec.unit = 'mm';
  delete polySpec.mmPerPx;
  const polyPlan = buildPlanFromSpec(polySpec);
  assert.equal(polyPlan.ROOMS[0].poly.length, 6);
  const summary = planSummary(polyPlan);
  assert.equal(summary.rooms, 1);
  assert.equal(summary.areaM2, 12, 'L 形面积 = 4000×2000 + 2000×2000');

  const counted = spec();
  counted.rooms[2].counted = false;
  assert.ok(planSummary(buildPlanFromSpec(counted)).areaM2 < planSummary(buildPlanFromSpec(spec())).areaM2);
});

test('图片户型 → autoLayout → inspect：新户型能直接得到高分方案', () => {
  const plan = buildPlanFromSpec(spec());
  const state = autoLayout(plan, { styleId: 'cream' });
  assert.ok(state.furniture.length > 0, '自动布置必须摆出家具');
  assert.equal(state.planId, 'photo-test-2b');
  assert.ok(Object.keys(state.rooms).every(id => plan.ROOMS.some(r => r.id === id)), '房间表不能混进别的户型');
  const report = inspectPlan({ state, plan });
  assert.ok(report.score >= 90, `自动布置应接近零瑕疵，实际 ${report.score}`);
  assert.equal(report.stats.byRule.overlap ?? 0, 0);
});

/* ---------------- Skill CLI 端到端 ---------------- */

test('CLI from-spec：产出可直接导入编辑器的方案包', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'floorplan-photo-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const specFile = join(dir, 'spec.json');
  const bundleFile = join(dir, 'bundle.json');
  const planFile = join(dir, 'plan.json');
  await writeFile(specFile, JSON.stringify(spec()), 'utf8');

  const stdout = execFileSync('node', [
    CLI, 'from-spec', '--spec', specFile, '--style', 'nordic',
    '--out', bundleFile, '--out-plan', planFile,
  ], { cwd: ROOT, encoding: 'utf8' });
  assert.match(stdout, /两室一厅/);
  assert.match(stdout, /3 个房间/);

  const bundle = JSON.parse(await readFile(bundleFile, 'utf8'));
  assert.equal(bundle.__plan.id, 'photo-test-2b');
  assert.equal(bundle.snapshot.planId, 'photo-test-2b');
  assert.equal(bundle.snapshot.styleId, 'nordic');
  assert.ok(bundle.snapshot.furniture.length > 0);
  assert.equal(bundle.backdrop, null, 'CLI 不生成 base64 底图');

  const plan = JSON.parse(await readFile(planFile, 'utf8'));
  assert.equal(plan.meta.id, 'photo-test-2b');
  assert.ok(plan.WALLS.length > 0 && plan.DIM_CHAINS.length === 4);
});

test('CLI from-spec：非法 spec 明确报错、退出码非 0', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'floorplan-photo-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const bad = join(dir, 'bad.json');
  await writeFile(bad, JSON.stringify({ unit: 'px', rooms: [] }), 'utf8');
  assert.throws(() => execFileSync('node', [CLI, 'from-spec', '--spec', bad], {
    cwd: ROOT, encoding: 'utf8', stdio: 'pipe',
  }), /invalid spec|至少需要一个房间/);
});
