/* ============================================================
 *  家庭服务：三个应用一个端口，路由各归各家
 *
 *  这个服务最重要的性质就是「**一个进程一个端口**」：
 *  工作台、看板、AI 接入层全在里面，靠路径前缀分流。
 *  分流错了不会报错，只会「看板打不开」「工作台读到看板的接口」这种怪事，
 *  所以这里把每条路由都钉一遍。
 * ============================================================ */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHouseServer, HOUSE_PREFIX } from '../server.mjs';

const REPO = resolve(fileURLToPath(new URL('../../..', import.meta.url)));   // monorepo 根
const DEMO_PLAN = join(REPO, 'apps', 'dashboard', 'public', 'plans', 'demo.json');

/** 起一个家庭服务（临时家 + 临时看板站 + 临时项目库） */
async function withHouse(t) {
  const dir = await mkdtemp(join(tmpdir(), 'floorplan-house-'));
  const home = join(dir, 'plan.json');
  await copyFile(DEMO_PLAN, home);

  /* 看板静态站：index.html 是看板首页，plans/demo.json 是它的样例户型 */
  const site = join(dir, 'site');
  await mkdir(join(site, 'plans'), { recursive: true });
  await writeFile(join(site, 'index.html'), '<!doctype html><title>看板</title><p id="marker">house-dashboard</p>', 'utf8');
  await writeFile(join(site, 'app.html'), '<!doctype html><title>看板应用</title>', 'utf8');
  await copyFile(DEMO_PLAN, join(site, 'plans', 'demo.json'));

  const dataFile = join(dir, 'projects.json');
  const plansDir = join(dir, 'plans');
  await mkdir(plansDir, { recursive: true });

  const previousEnv = process.env.FLOORPLAN_LIVE_HOME;
  const app = await createHouseServer({
    host: '127.0.0.1', port: 0, home, site, dataFile, plansDir,
  });

  t.after(async () => {
    await app.close();
    if (previousEnv === undefined) delete process.env.FLOORPLAN_LIVE_HOME;
    else process.env.FLOORPLAN_LIVE_HOME = previousEnv;
    await rm(dir, { recursive: true, force: true });
  });

  const get = async (p) => {
    const r = await fetch(app.base + p);
    const text = await r.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* 不是 JSON */ }
    return { status: r.status, text, body };
  };
  const post = async (p, payload) => {
    const r = await fetch(app.base + p, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const text = await r.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* 不是 JSON */ }
    return { status: r.status, text, body };
  };
  const mcp = async (method, params) => (await post('/mcp', { jsonrpc: '2.0', id: 1, method, params })).body;

  return { ...app, get, post, mcp, home, dir };
}

/* ---------- 工作台那半 ---------- */

test('根路径给的是设计工作台', async (t) => {
  const house = await withHouse(t);
  const res = await house.get('/');
  assert.equal(res.status, 200);
  assert.match(res.text, /FloorplanCore|editor\.mjs|平面/i);
});

test('工作台的接口归工作台：/api/health、/api/plans、/api/play/styles', async (t) => {
  const house = await withHouse(t);
  const health = await house.get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.service, 'floorplan-studio');
  assert.equal(health.body.house, true);              // 家庭服务：看板挂上来了

  assert.equal((await house.get('/api/plans')).status, 200);
  assert.equal((await house.get('/api/play/styles')).status, 200);
});

test('工作台读到的真实家庭就是这一个家', async (t) => {
  const house = await withHouse(t);
  const res = await house.get('/api/live-home');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.source, house.home);
});

/* ---------- 看板那半 ---------- */

test('看板挂在 /house/ 下，静态资源取得到', async (t) => {
  const house = await withHouse(t);
  const page = await house.get(`${HOUSE_PREFIX}/`);
  assert.equal(page.status, 200);
  assert.match(page.text, /house-dashboard/);

  assert.equal((await house.get(`${HOUSE_PREFIX}/app.html`)).status, 200);
  assert.equal((await house.get(`${HOUSE_PREFIX}/plans/demo.json`)).status, 200);
});

/* ---------- AI 接入层那半 ---------- */

test('接入层的动态端点留在根路径（看板页面用的是绝对路径）', async (t) => {
  const house = await withHouse(t);
  const plan = await house.get('/plan.json');
  assert.equal(plan.status, 200);
  assert.ok(plan.body.rooms?.length, 'plan.json 应该是这个家的户型');

  assert.equal((await house.get('/state')).status, 200);
  assert.equal((await house.get('/guide')).status, 200);
  assert.equal((await house.get('/openapi.json')).status, 200);
});

test('MCP 握手并列出全部 17 个工具（9 设备 + 8 设计）', async (t) => {
  const house = await withHouse(t);
  const init = await house.mcp('initialize', { protocolVersion: '2025-06-18' });
  assert.equal(init.result.serverInfo.name, 'house3d');

  const list = await house.mcp('tools/list', {});
  const names = list.result.tools.map((x) => x.name);
  assert.equal(names.length, 17);
  assert.ok(names.includes('get_home'));
  assert.ok(names.includes('design_inspect'));
});

test('设计工具能作用于这个家（不是空壳）', async (t) => {
  const house = await withHouse(t);
  const call = await house.mcp('tools/call', { name: 'design_inspect', arguments: {} });
  assert.equal(call.result.isError, false);
  assert.match(call.result.content[0].text, /户型体检/);
});

test('HTTP 工具接口也通', async (t) => {
  const house = await withHouse(t);
  const tools = await house.get('/api/tools');
  assert.equal(tools.status, 200);
  assert.equal(tools.body.tools.length, 17);

  const call = await house.post('/api/design_inspect', {});
  assert.equal(call.status, 200);
  assert.match(call.body.content[0].text, /户型体检/);
});

/* ---------- 两个半真的打通 ---------- */

test('工作台写回真实家庭 → 接入层重新载入 → 看板看到的是新家', async (t) => {
  const house = await withHouse(t);

  const live = await house.get('/api/live-home');
  const designPlan = live.body.plan;
  const designState = live.body.state;
  const before = designState.furniture.length;
  assert.ok(before > 0);

  /* 删两件家具再写回（模拟工作台里动了一下） */
  const state = { ...designState, furniture: designState.furniture.slice(0, before - 2) };
  const write = await house.post('/api/live-home', { plan: designPlan, state });
  assert.equal(write.status, 200);
  assert.equal(write.body.ok, true);

  /* 接入层盯着那个文件：变了就重新载入（监听目录 + 200ms 防抖） */
  let plan = null;
  for (let i = 0; i < 40; i++) {
    plan = (await house.get('/plan.json')).body;
    if (plan.furniture.length === before - 2) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.equal(plan.furniture.length, before - 2, '看板（接入层）应该读到写回后的家');
});
