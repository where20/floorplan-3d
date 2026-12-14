/* 真实家庭：服务端读得到、浏览器端拉得进工作台。
 *
 * 这里是「设备层 ↔ 建模层」那根线的两端：
 *   服务端把家庭看板那个家（米）转成设计层（mm），并把灯 / 空调的当前状态带出来；
 *   浏览器端把这份设计层注册进编辑器，工作台里看到的就是那个真的家。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readLiveHome, writeLiveHome, liveHomePath, statePathFor, deviceSnapshot, deviceCounts } from '../src/server/live-home.mjs';
import { fetchLiveHome, importLiveHome, livePlanId, deviceLine, LIVE_PLAN_ID, resolveStartupPlan } from '../src/client/live-home.mjs';

/* ---------- 夹具 ---------- */

const HOME = {
  version: 1,
  name: '测试家',
  rooms: [
    { id: 'living', name: '客厅', rect: [0, 0, 6, 4], floor: 'oak' },
    { id: 'bed', name: '卧室', rect: [0, 4, 3, 3], floor: 'walnut' },
  ],
  openings: [{ type: 'door', from: [0, 4], to: [0.9, 4] }],
  furniture: [
    { type: 'sofa', pos: [3, 2], rot: 0, width: 2.4 },
    { type: 'bed', pos: [1.5, 5.5], rot: 0, width: 1.5 },
  ],
  lights: [{ id: 'living.ceiling', name: '吸顶灯', room: 'living', type: 'ceiling', pos: [3, 2] }],
  acs: [{ id: 'thermostat', name: '温控器', room: 'living', type: 'thermostat' }],
  scenes: [{ id: 'cozy', name: '舒适' }],
};

const STATE = {
  lights: { 'living.ceiling': { on: true, brightness: 67 } },
  acs: { thermostat: { on: true, temperature: 21 } },
  scene: 'cozy',
};

function fixture({ withState = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'studio-live-'));
  const file = join(dir, 'plan.json');
  writeFileSync(file, JSON.stringify(HOME), 'utf8');
  if (withState) writeFileSync(statePathFor(file), JSON.stringify(STATE), 'utf8');
  return { dir, file };
}

/* ---------- 服务端 ---------- */

test('真实户型路径：环境变量优先，其次是 ~/.house3d/plan.json', () => {
  assert.match(liveHomePath({ FLOORPLAN_LIVE_HOME: 'D:/x/plan.json' }), /D:[\\/]x[\\/]plan\.json$/);
  assert.match(liveHomePath({}), /house3d[\\/]plan\.json$/);
});

test('读得到真实家庭：房间、墙、家具都在（已转成设计层）', async () => {
  const { dir, file } = fixture();
  try {
    const out = await readLiveHome({ file });
    assert.equal(out.ok, true);
    assert.equal(out.plan.ROOMS.length, 2);
    assert.ok(out.plan.WALLS.length > 0);
    assert.equal(out.state.furniture.length, 2);
    assert.equal(out.summary.furniture, 2);
    assert.ok(out.summary.areaM2 > 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('设备状态跟着来：亮着的灯、开着的空调、当前场景', async () => {
  const { dir, file } = fixture();
  try {
    const out = await readLiveHome({ file });
    const light = out.devices.lights.find(l => l.id === 'living.ceiling');
    assert.equal(light.on, true);
    assert.equal(light.brightness, 67);
    assert.equal(out.devices.acs[0].temperature, 21);
    assert.equal(out.devices.scene, 'cozy');
    assert.equal(out.summary.lightsOn, 1);
    assert.equal(out.summary.acsOn, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('没有状态文件也能读：只给设备定义', async () => {
  const { dir, file } = fixture({ withState: false });
  try {
    const out = await readLiveHome({ file });
    assert.equal(out.ok, true);
    assert.equal(out.devices.lights.length, 1);
    assert.equal(out.devices.lights[0].on, undefined);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('文件不在 / 不是家庭模型：要报错，不要装作没事', async () => {
  const { dir, file } = fixture();
  try {
    const missing = await readLiveHome({ file: join(dir, 'nope.json') });
    assert.equal(missing.ok, false);
    assert.match(missing.error, /读不到真实户型/);

    const bad = join(dir, 'bad.json');
    writeFileSync(bad, JSON.stringify({ hello: 1 }), 'utf8');
    const out = await readLiveHome({ file: bad });
    assert.equal(out.ok, false);
    assert.match(out.error, /rooms/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('设备快照：定义与状态合成一份', () => {
  const devices = deviceSnapshot(HOME, STATE);
  assert.equal(devices.lights[0].name, '吸顶灯');
  assert.equal(devices.lights[0].on, true);
  assert.equal(devices.scenes.length, 1);
  const counts = deviceCounts(devices);
  assert.equal(counts.lights, 1);
  assert.equal(counts.lightsOn, 1);
});

/* ---------- 浏览器端 ---------- */

test('fetchLiveHome：服务端的错误要原样说出来', async () => {
  await assert.rejects(
    () => fetchLiveHome({ fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({ ok: false, error: '读不到真实户型' }) }) }),
    /读不到真实户型/,
  );
});

test('fetchLiveHome：拿回来的是设计层', async () => {
  const payload = { ok: true, plan: { ROOMS: [{ id: 'a', poly: [] }] }, state: { furniture: [] }, summary: { rooms: 1 } };
  const out = await fetchLiveHome({ fetchImpl: async () => ({ ok: true, status: 200, json: async () => payload }) });
  assert.equal(out.plan.ROOMS.length, 1);
});

test('livePlanId：不和已有户型撞', () => {
  const taken = new Set(['live-home', 'live-home-2']);
  assert.equal(livePlanId(id => taken.has(id)), 'live-home-3');
  assert.equal(livePlanId(() => false), 'live-home');
});

test('importLiveHome：注册、切过去、整份替换', () => {
  const calls = [];
  const payload = {
    plan: { meta: { id: '', name: '' }, ROOMS: [{ id: 'living', name: '客厅', poly: [[0, 0], [1, 0], [1, 1], [0, 1]] }] },
    state: { furniture: [{ id: 'f1', type: 'sofa', name: '沙发', cx: 0, cy: 0, w: 2200, d: 950, rot: 0, color: '#fff' }], rooms: {}, demolished: [], measures: [] },
    summary: { name: '测试家', rooms: 1, furniture: 1 },
  };
  const out = importLiveHome(payload, {
    upsertPlan: (p) => calls.push(['upsert', p.meta.id, p.meta.name]),
    switchPlan: (id, opts) => calls.push(['switch', id, opts.force]),
    replace: (s) => calls.push(['replace', s.furniture.length]),
    isTaken: () => false,
  });
  assert.deepEqual(calls[0], ['upsert', 'live-home', '测试家']);
  assert.deepEqual(calls[1], ['switch', 'live-home', true]);
  assert.deepEqual(calls[2], ['replace', 1]);
  assert.equal(out.id, 'live-home');
});

test('importLiveHome：没有房间就说清楚', () => {
  assert.throws(() => importLiveHome({ plan: { ROOMS: [] } }, {}), /没有房间/);
});

test('deviceLine：一句话说出设备状态', () => {
  const line = deviceLine({ lights: [{ on: true }, { on: false }], acs: [{ on: true }], scene: 'cozy' });
  assert.match(line, /1\/2 盏灯亮着/);
  assert.match(line, /1\/1 台空调开着/);
  assert.match(line, /cozy/);
});

/* ---------- 启动即载入真家 ----------
 * 以前工作台默认开的是示例户型、看板开的是真家，两边看着不是一套。
 * 现在启动就把真家载进来，但**不能覆盖用户自己的改动**。 */

test('resolveStartupPlan：不在真家上就载入，在真家上就别覆盖用户的改动', () => {
  assert.equal(resolveStartupPlan('three-bedroom'), 'import');
  assert.equal(resolveStartupPlan(null), 'import');
  assert.equal(resolveStartupPlan(LIVE_PLAN_ID), 'keep');
  assert.equal(
    resolveStartupPlan('live-home-2', LIVE_PLAN_ID, ['live-home-2']),
    'keep',
    '老版本导入时现算的 id 也得认得出那是真家',
  );
});

test('importLiveHome：可以指定固定 id（自动载入时用，刷新一次不会多攒一份真家）', () => {
  const calls = [];
  const payload = {
    plan: { meta: { id: '', name: '' }, ROOMS: [{ id: 'a', poly: [] }] },
    state: { furniture: [] },
    summary: { name: '样板家' },
  };
  const out = importLiveHome(payload, {
    upsertPlan: (p) => calls.push(['upsert', p.meta.id]),
    switchPlan: (id) => calls.push(['switch', id]),
    replace: () => calls.push(['replace']),
    isTaken: () => true,          // 就算 'live-home' 被占着，指定 id 也要用它
    id: LIVE_PLAN_ID,
  });
  assert.deepEqual(calls, [['upsert', LIVE_PLAN_ID], ['switch', LIVE_PLAN_ID], ['replace']]);
  assert.equal(out.id, LIVE_PLAN_ID);
});

test('importLiveHome：keepState 时不覆盖用户自己在真家上的改动', () => {
  const calls = [];
  const payload = {
    plan: { meta: {}, ROOMS: [{ id: 'a', poly: [] }] },
    state: { furniture: [] },
    summary: {},
  };
  importLiveHome(payload, {
    upsertPlan: () => calls.push('upsert'),
    switchPlan: () => calls.push('switch'),
    replace: () => calls.push('replace'),
    isTaken: () => false,
    id: LIVE_PLAN_ID,
    keepState: true,
  });
  assert.ok(!calls.includes('replace'), '用户的改动不能被服务端的覆盖掉');
});

/* ---------- 写回 ---------- */

test('writeLiveHome：设计层写回真实家庭，设备层原样保留', async () => {
  const { dir, file } = fixture();
  try {
    /* 先读出设计层（等价于工作台里的当前户型与布置） */
    const read = await readLiveHome({ file });
    assert.equal(read.ok, true);

    const out = await writeLiveHome({ plan: read.plan, state: read.state, file });
    assert.equal(out.ok, true);
    assert.equal(out.plan.rooms.length, 2);
    assert.equal(out.plan.furniture.length, 2);
    assert.equal(out.plan.lights.length, 1, '灯必须原样保留');
    assert.equal(out.plan.acs.length, 1, '空调必须原样保留');
    assert.deepEqual(out.plan.scenes, HOME.scenes);
    assert.equal(out.summary.lights, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('writeLiveHome：文件真的变了，而且还能再读回来', async () => {
  const { dir, file } = fixture();
  try {
    const read = await readLiveHome({ file });
    /* 删掉一件家具再写回 */
    const state = { ...read.state, furniture: read.state.furniture.slice(0, 1) };
    await writeLiveHome({ plan: read.plan, state, file });

    const onDisk = JSON.parse(readFileSync(file, 'utf8'));
    assert.equal(onDisk.furniture.length, 1, '写回的文件应当只剩一件家具');
    assert.equal(onDisk.lights.length, 1);

    const again = await readLiveHome({ file });
    assert.equal(again.state.furniture.length, 1, '写回后应当能再读成设计层');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('writeLiveHome：户型与房间还认得出来（房间还是原来的形状）', async () => {
  const { dir, file } = fixture();
  try {
    const read = await readLiveHome({ file });
    await writeLiveHome({ plan: read.plan, state: read.state, file });
    const onDisk = JSON.parse(readFileSync(file, 'utf8'));
    const living = onDisk.rooms.find(r => r.id === 'living');
    assert.deepEqual(living.rect.map(v => Math.round(v * 1000)), [0, 0, 6000, 4000]);
    const bed = onDisk.rooms.find(r => r.id === 'bed');
    assert.deepEqual(bed.rect.map(v => Math.round(v * 1000)), [0, 4000, 3000, 3000]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('writeLiveHome：没有户型就说清楚，不写坏文件', async () => {
  const { dir, file } = fixture();
  try {
    const before = readFileSync(file, 'utf8');
    const out = await writeLiveHome({ plan: { ROOMS: [] }, state: {}, file });
    assert.equal(out.ok, false);
    assert.match(out.error, /没有户型/);
    assert.equal(readFileSync(file, 'utf8'), before, '文件不该被改坏');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
