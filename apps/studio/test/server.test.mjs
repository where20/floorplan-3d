import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createAppServer } from '../src/server/server.mjs';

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
  return { base, get };
}

test('HTTP API exposes health, challenges and project persistence', async t => {
  const { base, get } = await withServer(t);

  const health = await get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);
  assert.equal(health.body.service, 'floorplan-studio');
  assert.ok(health.body.plans >= 1, 'health 应报告已注册户型数');

  const challenges = await get('/api/challenges');
  assert.equal(challenges.body.challenges.length, 3);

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
