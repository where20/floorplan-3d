import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createAppServer } from '../src/server/server.mjs';
import { defaultState } from '@floorplan/design-domain/plan';

const snapshot = { furniture: [], rooms: { living: { name: '客厅', mat: 'wood' } }, demolished: [], measures: [] };

async function withServer(t, { dataFile, plans = [] } = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'floorplan-server-'));
  const plansDir = join(directory, 'plans');
  await mkdir(plansDir, { recursive: true });
  for (const plan of plans) await writeFile(join(plansDir, `${plan.meta.id}.json`), JSON.stringify(plan));
  const file = dataFile ?? join(directory, 'projects.json');
  const server = await createAppServer({ dataFile: file, plansDir });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p) => {
    const r = await fetch(`${base}${p}`);
    return { status: r.status, body: await r.json() };
  };
  const post = async (p, body) => {
    const r = await fetch(`${base}${p}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    return { status: r.status, body: await r.json() };
  };
  return { base, get, post };
}

test('HTTP API exposes health, challenges and project persistence', async t => {
  const { base, get } = await withServer(t);

  const health = await get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);
  assert.equal(health.body.service, 'floorplan-studio');
  assert.ok(health.body.plans >= 1, 'health 应报告已注册户型数');

  const challenges = await get('/api/challenges');
  assert.ok(challenges.body.challenges.length >= 6, '挑战应包含原有 3 关 + 玩法扩展关');
  assert.ok(challenges.body.challenges.some(c => c.id === 'flawless'));

  const createdResponse = await fetch(`${base}/api/projects`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'API 测试', snapshot }),
  });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).project;
  const listed = await get('/api/projects');
  assert.equal(listed.body.projects[0].id, created.id);
});

test('GET /api/plans 列出内置户型', async t => {
  const { get } = await withServer(t);
  const { status, body } = await get('/api/plans');
  assert.equal(status, 200);
  assert.ok(body.plans.length >= 1);
  const plan = body.plans[0];
  assert.ok(plan.id && plan.name);
  assert.ok(plan.rooms > 0 && plan.walls > 0);
});

test('GET /api/plans/:id 返回完整几何，未知 id 返回 404', async t => {
  const { get } = await withServer(t);

  const ok = await get('/api/plans/three-bedroom');
  assert.equal(ok.status, 200);
  assert.equal(ok.body.plan.meta.id, 'three-bedroom');
  assert.ok(ok.body.plan.WALLS.length > 0, '几何数据应在响应里');
  assert.ok(ok.body.plan.ROOMS.length > 0);
  assert.ok(ok.body.plan.EXTENT, 'EXTENT 供视图 fit 使用');

  const missing = await get('/api/plans/nope');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error, 'not_found');
});

test('GET /api/library 返回材料 / 家具库 / 不标注类型', async t => {
  const { get } = await withServer(t);
  const { status, body } = await get('/api/library');
  assert.equal(status, 200);
  assert.ok(Object.keys(body.mats).length >= 8, '材料库应至少有 8 种');
  assert.ok(body.library.length >= 5, '家具库应按分组返回');
  assert.ok(body.library[0].cat && body.library[0].items.length);
  assert.ok(Array.isArray(body.nolabel) && body.nolabel.includes('plant'));
});

test('放在 data/plans/*.json 的户型会被自动注册', async t => {
  const custom = {
    meta: { id: 'studio-flat', name: '一室一厅', subtitle: '测试户型', scale: 100 },
    WALLS: [[0, 0, 6000, 0, 'e'], [6000, 0, 6000, 4000, 'e'], [0, 4000, 6000, 4000, 'e'], [0, 0, 0, 4000, 'e']],
    WINS: [[1000, -200, 3000, 0]],
    DOORS: [], SLIDES: [],
    ROOMS: [{ id: 'main', name: '主空间', poly: [[0, 0], [6000, 0], [6000, 4000], [0, 4000]], mat: 'wood', at: [3000, 2000] }],
    DIM_CHAINS: [], ENTRY_MARK: null,
    EXTENT: { x0: -500, y0: -500, x1: 6500, y1: 4500 },
  };
  const { get } = await withServer(t, { plans: [custom] });

  const listed = await get('/api/plans');
  assert.ok(listed.body.plans.some(p => p.id === 'studio-flat'), 'JSON 户型应出现在列表里');
  assert.equal(listed.body.plans.find(p => p.id === 'studio-flat').walls, 4);

  const detail = await get('/api/plans/studio-flat');
  assert.equal(detail.status, 200);
  assert.equal(detail.body.plan.ROOMS[0].name, '主空间');

  const health = await get('/api/health');
  assert.ok(health.body.plans >= 2, 'health 计数应包含 JSON 户型');
});

test('rect 型房间会被归一化成 poly（含已给 at 的情况）', async t => {
  const custom = {
    meta: { id: 'rect-plan', name: 'rect 户型', subtitle: '回归', scale: 100 },
    WALLS: [[0, 0, 6000, 0, 'e'], [6000, 0, 6000, 4000, 'e'], [0, 4000, 6000, 4000, 'e'], [0, 0, 0, 4000, 'e']],
    WINS: [], DOORS: [], SLIDES: [],
    ROOMS: [
      // 给了 at：早期实现会走 `if (r.at) return r` 而漏掉 poly 归一化
      { id: 'a', name: '给了锚点', rect: [0, 0, 6000, 2000], mat: 'wood', at: [1234, 567] },
      // 没给 at：应自动取包围盒中心
      { id: 'b', name: '没给锚点', rect: [0, 2000, 6000, 4000], mat: 'tile800' },
    ],
    DIM_CHAINS: [], ENTRY_MARK: null,
    EXTENT: { x0: -500, y0: -500, x1: 6500, y1: 4500 },
  };
  const { get } = await withServer(t, { plans: [custom] });

  const { status, body } = await get('/api/plans/rect-plan');
  assert.equal(status, 200);
  for (const room of body.plan.ROOMS) {
    assert.ok(Array.isArray(room.poly) && room.poly.length === 4,
      `${room.id} 应输出 poly，实际 ${JSON.stringify(room)}`);
    assert.equal(room.rect, undefined, `${room.id} 不应再带 rect 字段`);
  }
  assert.deepEqual(body.plan.ROOMS[0].at, [1234, 567], '显式 at 应原样保留');
  assert.deepEqual(body.plan.ROOMS[1].at, [3000, 3000], '缺省 at 应取包围盒中心');
});

test('projects CRUD 走完整生命周期', async t => {
  const { base, get } = await withServer(t);

  const create = await fetch(`${base}/api/projects`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'CRUD', snapshot: { ...snapshot, furniture: [{ id: 'f1', type: 'bed', name: '床', cx: 1, cy: 1, w: 100, d: 100, rot: 0 }] } }),
  }).then(r => r.json());
  const id = create.project.id;

  const got = await get(`/api/projects/${id}`);
  assert.equal(got.body.project.snapshot.furniture.length, 1);

  const put = await fetch(`${base}/api/projects/${id}`, {
    method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: '改名了' }),
  }).then(r => r.json());
  assert.equal(put.project.name, '改名了');

  const del = await fetch(`${base}/api/projects/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 204);
  assert.equal((await get(`/api/projects/${id}`)).status, 404);
});

test('非法快照与坏 JSON 返回 4xx 而不是 500', async t => {
  const { base } = await withServer(t);

  const badSnapshot = await fetch(`${base}/api/projects`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ snapshot: { nope: true } }),
  });
  assert.equal(badSnapshot.status, 422);

  const badJson = await fetch(`${base}/api/projects`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops',
  });
  assert.equal(badJson.status, 400);

  assert.equal((await fetch(`${base}/api/nope`)).status, 404);
});

test('静态资源与 /pkg/ 模块暴露', async t => {
  const { base } = await withServer(t);

  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.match(index.headers.get('content-type'), /text\/html/);
  const html = await index.text();
  assert.match(html, /editor\.mjs/, 'index.html 应以 ES module 方式加载编辑器');
  assert.match(html, /@floorplan\/design-domain/, 'importmap 应映射 design-domain');

  const pkg = await fetch(`${base}/pkg/design-domain/src/plan/index.mjs`);
  assert.equal(pkg.status, 200);
  assert.match(pkg.headers.get('content-type'), /javascript/);

  assert.equal((await fetch(`${base}/src/client/editor.mjs`)).status, 200);
});

test('editor.mjs 保留 FloorplanCore 的旧平铺 API 兼容层', async t => {
  const { base } = await withServer(t);
  const src = await (await fetch(`${base}/src/client/editor.mjs`)).text();

  /* 三段结构：新的 .api / .view / .plugins 必须都在 */
  assert.match(src, /api:\s*CORE_API/, '应挂 .api');
  assert.match(src, /view:\s*CORE_VIEW/, '应挂 .view');
  assert.match(src, /plugins:\s*Object\.freeze/, '应挂 .plugins');

  /* 兼容层：把 .api 的方法平铺回顶层 */
  assert.match(src, /\.\.\.CORE_API/, '应保留平铺别名（...CORE_API）');
  assert.match(src, /window\.FloorplanCore = Object\.freeze\(/, '顶层对象仍要冻结');

  /* 兼容层的意义就是「旧调用方式还能跑」，这里锁住注释说明避免被误删 */
  assert.match(src, /兼容层/, '应留注释说明这是兼容层');
});

test('目录穿越 / 敏感文件不外泄', async t => {
  const { base } = await withServer(t);
  // new URL() 会先归一化 ..，再由 root 校验兜底；敏感清单另加 DENY 名单纵深防御
  const attacks = [
    '/..%2fpackage.json',                       // 编码 .. 让 resolve 逃出 root
    '/pkg/../../pnpm-lock.yaml',
    '/pkg/%2e%2e/%2e%2e/pnpm-lock.yaml',
    '/%2e%2e/%2e%2e/.gitignore',
    '/src/client/../../../../../../etc/passwd',
    '/pkg/design-domain/../../../apps/studio/package.json',
    '/../package.json',                         // 归一化后落在 root 内，但属敏感清单
    '/data/projects.json',                      // 用户存档，不该静态暴露
    '/node_modules/@floorplan/design-domain/package.json',
  ];
  const leaks = ['root:x:', 'node_modules', 'pnpm-lock', '@floorplan/studio', 'workbuddy'];
  for (const attack of attacks) {
    const res = await fetch(`${base}${attack}`);
    const text = await res.text();
    assert.ok(res.status === 404 || res.status === 400, `${attack} 应被拒绝，实际 ${res.status}`);
    assert.ok(!leaks.some(k => text.includes(k)), `${attack} 泄漏了内容`);
  }
});

/* ---------------- 设计玩法 API（Agent / Skill 的入口） ---------------- */

test('GET /api/play/styles 返回 9 套风格', async t => {
  const { get } = await withServer(t);
  const res = await get('/api/play/styles');
  assert.equal(res.status, 200);
  assert.equal(res.body.styles.length, 9);
  assert.ok(res.body.styles.every(s => s.id && s.name && s.swatches.length === 3));
});

test('POST /api/play 驱动 inspect / style / auto / fix / report', async t => {
  const { post } = await withServer(t);
  const state = defaultState('three-bedroom');

  const inspected = await post('/api/play', { action: 'inspect', state });
  assert.equal(inspected.status, 200);
  const report = inspected.body.report;
  assert.ok(report.score >= 0 && report.score <= 100);
  assert.ok(Array.isArray(report.issues));

  const styled = await post('/api/play', { action: 'style', state, styleId: 'nordic' });
  assert.equal(styled.status, 200);
  assert.equal(styled.body.state.styleId, 'nordic');
  assert.deepEqual(
    styled.body.state.furniture.map(f => [f.cx, f.cy, f.w, f.d]),
    state.furniture.map(f => [f.cx, f.cy, f.w, f.d]),
    '换风格不能动位置与尺寸');
  assert.notEqual(styled.body.state.furniture[0].color, state.furniture[0].color);

  const auto = await post('/api/play', { action: 'auto', planId: 'three-bedroom', styleId: 'cream' });
  assert.equal(auto.status, 200);
  assert.ok(auto.body.state.furniture.length >= 20);
  assert.equal(auto.body.state.planId, 'three-bedroom');
  const autoReport = await post('/api/play', { action: 'inspect', state: auto.body.state });
  assert.ok(autoReport.body.report.score >= 90, `自动布置应接近零瑕疵，实际 ${autoReport.body.report.score}`);

  const fixed = await post('/api/play', { action: 'fix', state });
  assert.equal(fixed.status, 200);
  assert.ok(fixed.body.after.score >= fixed.body.before.score);

  const combined = await post('/api/play', { action: 'report', state });
  assert.equal(combined.status, 200);
  assert.equal(combined.body.styles.length, 9);
  assert.ok(combined.body.challenges.length >= 6);
});

test('POST /api/play 对非法入参返回明确的 4xx', async t => {
  const { post } = await withServer(t);
  const state = defaultState('three-bedroom');
  assert.equal((await post('/api/play', { action: 'nope', state })).status, 400);
  assert.equal((await post('/api/play', { action: 'style', state, styleId: 'nope' })).status, 422);
  assert.equal((await post('/api/play', { action: 'inspect', state: {} })).status, 422);
  assert.equal((await post('/api/play', { action: 'auto', planId: 'nope' })).status, 404);
});

test('POST /api/play from-spec：图片描述现算户型并产出方案包', async t => {
  const { post } = await withServer(t);
  const spec = {
    id: 'photo-http-demo', name: '图片户型', unit: 'px', mmPerPx: 20,
    rooms: [
      { name: '客厅', rect: [100, 80, 400, 300], mat: 'wood' },
      { name: '主卧', rect: [400, 80, 680, 300], mat: 'wood' },
    ],
    backdrop: { width: 760, height: 540, mmPerPx: 20 },
  };
  const res = await post('/api/play', { action: 'from-spec', spec, styleId: 'cream' });
  assert.equal(res.status, 200);
  assert.equal(res.body.summary.rooms, 2);
  assert.equal(res.body.plan.meta.id, 'photo-http-demo');
  assert.deepEqual(res.body.plan.defaultFurniture, [], '图片户型不能继承三室两厅家具');
  assert.ok(res.body.state.furniture.length > 0);
  assert.equal(res.body.state.styleId, 'cream');
  assert.ok(res.body.report.score >= 90);
  assert.equal(res.body.bundle.__plan.id, 'photo-http-demo');
  assert.equal(res.body.bundle.snapshot.planId, 'photo-http-demo');
});

test('POST /api/play from-spec：坏 spec 返回 4xx 而不是 500', async t => {
  const { post } = await withServer(t);
  const bad = await post('/api/play', { action: 'from-spec', spec: { unit: 'px', rooms: [] } });
  assert.equal(bad.status, 422);
  assert.equal(bad.body.error, 'invalid_request');
  const badStyle = await post('/api/play', {
    action: 'from-spec',
    spec: { unit: 'mm', rooms: [{ name: 'A', rect: [0, 0, 3000, 4000] }] },
    styleId: 'nope',
  });
  assert.equal(badStyle.status, 400);
});

/* ---------------- 三套方案 / 机位提示词（文章流程的服务端入口） ---------------- */

test('POST /api/play schemes：三套差异方案，每套都能过体检', async t => {
  const { post } = await withServer(t);
  const res = await post('/api/play', { action: 'schemes', planId: 'three-bedroom', styleId: 'nordic' });
  assert.equal(res.status, 200);
  const list = res.body.schemes;
  assert.equal(list.length, 3);
  assert.deepEqual(list.map(s => s.id), ['A', 'B', 'C']);
  assert.ok(list[0].metrics.storage > list[1].metrics.storage, '收纳方案柜体应更多');
  assert.ok(list[1].metrics.furniture < list[0].metrics.furniture, '动线方案件数应更少');
  for (const s of list) {
    assert.ok(s.brief.layout && s.brief.storage && s.brief.flow && s.brief.light);
    const inspected = await post('/api/play', { action: 'inspect', state: s.state });
    assert.equal(inspected.body.report.stats.errors, 0, `${s.id} 有错误`);
  }
  /* only 允许只取其中一套：客户已经拍板时不必再算另外两套 */
  const one = await post('/api/play', { action: 'schemes', planId: 'three-bedroom', only: ['C'] });
  assert.deepEqual(one.body.schemes.map(s => s.id), ['C']);
});

test('POST /api/play shot-prompt：缺 pose 返回 400，给了 pose 返回可粘贴的提示词', async t => {
  const { post } = await withServer(t);
  const missing = await post('/api/play', { action: 'shot-prompt', planId: 'three-bedroom' });
  assert.equal(missing.status, 400);
  assert.match(missing.body.message ?? '', /pose/);

  const res = await post('/api/play', {
    action: 'shot-prompt', planId: 'three-bedroom', styleId: 'nordic',
    shotName: '客厅横幅', shotKind: 'living', mood: 'dusk', hour: 17, banner: true,
    pose: { eye: [10010, 10260], look: [6600, 7600], eyeH: 1.5, fovH: 72, aspect: 2 },
  });
  assert.equal(res.status, 200);
  const text = res.body.prompt;
  assert.match(text, /客厅横幅/);
  assert.match(text, /2:1 横幅/);
  assert.match(text, /黄昏 17:00/);
  assert.match(text, /mm）在画面/);
  assert.match(text, /不要出现/);
});
