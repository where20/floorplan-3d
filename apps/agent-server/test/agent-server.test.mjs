// The standalone AI access layer (tools/agent_server.mjs): the server half that this repo does
// not ship — upstream it lives in House Control's native Mac app (AgentController.swift).
//
// What is checked here:
//   - the tools are the author's own (createAgent), exposed with their JSON schemas;
//   - an AI edit reaches the plan file and the next read sees it;
//   - undo puts the previous plan back;
//   - MCP (initialize / tools/list / tools/call) speaks JSON-RPC like a real MCP client;
//   - the action links work for assistants that can only open a URL;
//   - the plan survives a restart of the server.
//
// The server is started as a child process on a free port, with a throwaway site and plan
// directory, so nothing here touches ~/.house3d or the built site.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, rmSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..', '..');          // monorepo 根
const SERVER = join(REPO, 'apps', 'agent-server', 'server.mjs');
const DEMO_PLAN = join(REPO, 'apps', 'dashboard', 'public', 'plans', 'demo.json');

let child = null;
let base = '';
let tmp = '';
let planFile = '';

function startServer(extraArgs = []) {
  return new Promise((resolveReady, rejectReady) => {
    const proc = spawn(process.execPath, [SERVER, '--port', '0', '--site', join(tmp, 'site'),
      '--plan', planFile, ...extraArgs], { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const timer = setTimeout(() => rejectReady(new Error(`服务 30 秒内没起来。stderr:\n${err}`)), 30000);
    proc.stdout.on('data', (d) => {
      out += d.toString();
      const m = out.match(/LISTENING (\S+)/);
      if (m) { clearTimeout(timer); resolveReady(m[1]); }
    });
    proc.stderr.on('data', (d) => { err += d.toString(); });
    proc.on('exit', (code) => { clearTimeout(timer); rejectReady(new Error(`服务退出了（${code}）。stderr:\n${err}`)); });
    child = proc;
  });
}

const get = async (p) => {
  const r = await fetch(base + p);
  return { status: r.status, text: await r.text() };
};
const getJson = async (p) => JSON.parse((await get(p)).text);
const postJson = async (p, body) => {
  const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, json: await r.json() };
};
const mcp = async (method, params, id = 1) => {
  const r = await postJson('/mcp', { jsonrpc: '2.0', id, method, params: params || {} });
  return r.json;
};

/** The furniture inside a room, found by geometry: the plan has no "room" field on furniture. */
function furnitureIn(plan, roomId) {
  const room = plan.rooms.find((r) => r.id === roomId);
  const [x, z, w, d] = room.rect;
  return plan.furniture.filter((f) => f.pos && f.pos[0] >= x && f.pos[0] <= x + w && f.pos[1] >= z && f.pos[1] <= z + d);
}

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'h3d-agent-'));
  mkdirSync(join(tmp, 'site', 'plans'), { recursive: true });
  copyFileSync(DEMO_PLAN, join(tmp, 'site', 'plans', 'demo.json'));
  planFile = join(tmp, 'plan.json');
  base = await startServer();
});

after(() => {
  child?.kill();
  try { rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
});

test('工具清单是作者自己的那套，带 JSON schema', async () => {
  const { tools } = await getJson('/api/tools');
  const names = tools.map((t) => t.name).sort();
  assert.deepEqual(names, [
    'activate_scene',
    /* 设计工具（@floorplan/agent-core）：体检 / 布置 / 修复 / 风格 / 方案 / 报价 / 提示词 */
    'design_autolayout', 'design_fix', 'design_inspect', 'design_quote',
    'design_schemes', 'design_shot_prompt', 'design_style', 'design_styles',
    'edit_floor_plan', 'get_floor_plan', 'get_home',
    'render_home', 'replace_floor_plan', 'set_air_conditioners', 'set_lights', 'undo_floor_plan_edit',
  ]);
  for (const t of tools) {
    assert.equal(typeof t.description, 'string', `${t.name} 少了 description`);
    assert.ok(t.description.length > 10, `${t.name} 的 description 太短`);
    assert.equal(t.inputSchema.type, 'object', `${t.name} 的 inputSchema 不是 object`);
  }
});

test('户型文件是权威：第一次启动用 demo 户型做底', async () => {
  const plan = await getJson('/plan.json');
  assert.ok(Array.isArray(plan.rooms) && plan.rooms.length > 0);
  assert.equal(plan.rooms.length, 6);
  const onDisk = JSON.parse(readFileSync(planFile, 'utf8'));
  assert.equal(onDisk.rooms.length, plan.rooms.length);
});

test('AI 改户型 → 写进户型文件 → 下一次读得到', async () => {
  const before = await getJson('/plan.json');
  const beforeCount = furnitureIn(before, 'living').length;

  const { json } = await postJson('/api/edit_floor_plan', {
    operations: [{
      op: 'furnish_room', room: 'living', items: [
        { type: 'sofa', pos: [3.9, 6.0], rot: -90, width: 2.4, color: '#8b93a7' },
        { type: 'rug', pos: [2.4, 6.0], size: [2.4, 3.0], color: '#3b4a66' },
      ],
    }],
    note: 'Rebuilt the living room from your photos',
  });
  assert.equal(json.isError, false);
  assert.match(json.content[0].text, /Saved/);

  const after = await getJson('/plan.json');
  const afterFurniture = furnitureIn(after, 'living');
  assert.equal(afterFurniture.length, 2, 'furnish_room 应当把客厅的家具换掉');
  assert.ok(afterFurniture.some((f) => f.color === '#3b4a66'), '新地毯的颜色没有落盘');
  assert.notEqual(beforeCount, afterFurniture.length, '改之前和改之后的家具数应当不同');

  const onDisk = JSON.parse(readFileSync(planFile, 'utf8'));
  assert.equal(furnitureIn(onDisk, 'living').length, 2, '户型文件本身没有被改写');
});

test('撤销把上一次改动放回去', async () => {
  const { json } = await postJson('/api/undo_floor_plan_edit', {});
  assert.equal(json.isError, false);
  assert.match(json.content[0].text, /Undone/);
  const plan = await getJson('/plan.json');
  assert.equal(furnitureIn(plan, 'living').length, 6, '撤销后应当回到 demo 客厅的 6 件家具');
});

test('MCP：initialize / tools/list / tools/call', async () => {
  const init = await mcp('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  assert.equal(init.result.protocolVersion, '2025-06-18');
  assert.equal(init.result.serverInfo.name, 'house3d');
  assert.ok(init.result.instructions.length > 20, 'initialize 应当带回给 AI 的说明');

  const list = await mcp('tools/list', {}, 2);
  assert.equal(list.result.tools.length, 17);   // 9 个设备工具 + 8 个设计工具
  assert.ok(list.result.tools.every((t) => t.inputSchema && t.inputSchema.type === 'object'));

  const call = await mcp('tools/call', {
    name: 'edit_floor_plan',
    arguments: { operations: [{ op: 'furnish_room', room: 'living', items: [{ type: 'diningSet', pos: [2.4, 5.75], width: 1.8 }] }] },
  }, 3);
  assert.equal(call.result.isError, false);
  assert.match(call.result.content[0].text, /Saved/);
  assert.equal(furnitureIn(await getJson('/plan.json'), 'living').length, 1);

  await postJson('/api/undo_floor_plan_edit', {});
});

test('MCP：initialize 会给出会话 id，后续请求带着它也行', async () => {
  const body = { jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } };
  const r = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, 200);
  const sid = r.headers.get('mcp-session-id');
  assert.ok(sid, 'initialize 应当回一个 Mcp-Session-Id');
  const init = await r.json();
  assert.equal(init.result.protocolVersion, '2025-06-18');

  // 带会话再要一次工具清单
  const list = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Session-Id': sid },
    body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
  });
  assert.equal(list.status, 200);
  assert.equal((await list.json()).result.tools.length, 17);   // 9 个设备工具 + 8 个设计工具

  // 通知没有 id，回 202
  const note = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Mcp-Session-Id': sid },
    body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
  });
  assert.equal(note.status, 202);
});

test('MCP：未知的方法和未知的工具都好好地报错', async () => {
  const bad = await mcp('nope/nope', {}, 4);
  assert.equal(bad.error.code, -32601);

  const unknown = await mcp('tools/call', { name: 'no_such_tool', arguments: {} }, 5);
  assert.equal(unknown.result.isError, true);
  assert.match(unknown.result.content[0].text, /Unknown tool/);
});

test('动作链接：只会打开网址的聊天助手也能用', async () => {
  const plan = await getJson('/plan.json');
  const lamp = plan.lights.find((l) => l.type === 'table' && l.link?.id);
  assert.ok(lamp, 'demo 户型里应该有一盏连着实体的台灯');

  const on = await get(`/do/light/${encodeURIComponent(lamp.id)}/on`);
  assert.equal(on.status, 200);
  assert.match(on.text, /Done/);

  const state = await getJson('/state');
  assert.equal(state.lights[lamp.id].on, true, '动作链接没有把灯打开');

  const off = await get(`/do/light/${encodeURIComponent(lamp.id)}/off`);
  assert.equal(off.status, 200);
  assert.equal((await getJson('/state')).lights[lamp.id].on, false);
});

test('说明文档和 OpenAPI 都在', async () => {
  const guide = await get('/guide');
  assert.equal(guide.status, 200);
  assert.match(guide.text, /House Control/);
  assert.match(guide.text, /\/mcp/);

  const api = await getJson('/openapi.json');
  assert.equal(api.openapi, '3.1.0');
  assert.ok(api.paths['/api/edit_floor_plan'], 'OpenAPI 里缺 edit_floor_plan');
  assert.ok(api.paths['/api/tools']);
});

test('户型在服务器重启后还在', async () => {
  await postJson('/api/edit_floor_plan', {
    operations: [{ op: 'furnish_room', room: 'living', items: [{ type: 'rug', pos: [2.4, 5.75], size: [3, 3], color: '#ff0000' }] }],
  });
  const written = furnitureIn(await getJson('/plan.json'), 'living');

  child.kill();
  await new Promise((r) => child.on('exit', r));
  base = await startServer();

  const reloaded = furnitureIn(await getJson('/plan.json'), 'living');
  assert.equal(reloaded.length, written.length);
  assert.deepEqual(reloaded.map((f) => f.type), written.map((f) => f.type));
});

test('--no-edit 时 AI 改不了户型', async () => {
  child.kill();
  await new Promise((r) => child.on('exit', r));
  base = await startServer(['--no-edit']);

  const { json } = await postJson('/api/edit_floor_plan', {
    operations: [{ op: 'furnish_room', room: 'living', items: [{ type: 'rug', pos: [2.4, 5.75] }] }],
  });
  assert.equal(json.isError, true);
  assert.match(json.content[0].text, /not allowed|Refused/i);
});

test('户型文件坏了就好好地报错，不要吐堆栈', async () => {
  child.kill();
  await new Promise((r) => child.on('exit', r));
  writeFileSync(planFile, '{ this is not json', 'utf8');

  await assert.rejects(() => startServer(), (e) => {
    assert.ok(!/at .*\.mjs:\d+/.test(e.message), `不该把堆栈抛出来：${e.message}`);
    return true;
  });
});

/* ---------- 设计工具（@floorplan/agent-core） ----------
 * 放在最后：这几件会改户型，放在前面会把别的用例的预期打乱。
 * 上一个用例把服务停掉、户型文件写坏了 —— 这里复原再来。 */

test('设计工具：体检能读当前这套户型', async () => {
  /* 上一个用例已经把服务停了 —— 这里只在上一个还活着时才等它退出，
     否则等一个已经退出的进程再发一次 'exit'，永远等不到。 */
  if (child.exitCode === null && child.signalCode === null) {
    child.kill();
    await new Promise((r) => child.on('exit', r));
  }
  copyFileSync(DEMO_PLAN, planFile);
  base = await startServer();

  const { json } = await postJson('/mcp', {
    jsonrpc: '2.0', id: 90, method: 'tools/call',
    params: { name: 'design_inspect', arguments: {} },
  });
  assert.equal(json.result.isError, false);
  assert.match(json.result.content[0].text, /户型体检/);
  assert.ok(json.result.structuredContent.report.score >= 0);
});

test('设计工具：自动布置改的是户型文件，设备层不动', async () => {
  const before = await getJson('/plan.json');
  const { json } = await postJson('/api/design_autolayout', {});
  assert.equal(json.isError, false);
  assert.match(json.content[0].text, /自动布置完成/);

  const after = await getJson('/plan.json');
  assert.notEqual(after.furniture.length, before.furniture.length, '布置应该换了家具');
  assert.equal(after.lights.length, before.lights.length, '灯不该被动');
  assert.equal(after.acs.length, before.acs.length, '空调不该被动');
  assert.equal(after.rooms.length, before.rooms.length, '房间不该被动');
});

test('设计工具：换风格只改颜色与地面，房间与设备不动', async () => {
  const before = await getJson('/plan.json');
  const { json } = await postJson('/api/design_style', { styleId: 'nordic' });
  assert.equal(json.isError, false);
  const after = await getJson('/plan.json');
  assert.equal(after.rooms.length, before.rooms.length);
  assert.equal(after.lights.length, before.lights.length);
  assert.equal(after.furniture.length, before.furniture.length);
});

test('户型文件被外部改了 → 服务端重新载入（看板靠这个刷新）', async () => {
  const changed = JSON.parse(readFileSync(planFile, 'utf8'));
  changed.name = '外部改过的家';
  changed.furniture = changed.furniture.slice(0, 3);
  writeFileSync(planFile, `${JSON.stringify(changed, null, 2)}\n`, 'utf8');

  /* 监听器有 200ms 防抖，这里轮询等它生效 */
  let after = null;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 100));
    after = await getJson('/plan.json');
    if (after.name === '外部改过的家') break;
  }
  assert.equal(after.name, '外部改过的家', '外部改了户型文件，服务端应当重新载入');
  assert.equal(after.furniture.length, 3);
});

test('状态文件被外部改了 → 设备状态跟着变（两个实例共用一个家目录时）', async () => {
  /* 两个实例（Docker + 本机 node）共用一个家目录时，一个改了灯，
     另一个也得看到 —— 否则两个看板上的灯不一样，又变成「不是同一个家」。 */
  const plan = await getJson('/plan.json');
  const lamp = plan.lights.find((l) => l.type === 'table');
  assert.ok(lamp, 'demo 户型里应该有一盏台灯');
  const stateFile = join(dirname(planFile), 'state.json');

  let saved = null;
  for (let i = 0; i < 40; i++) {           // 状态文件是服务跑起来后才写出来的
    await new Promise((r) => setTimeout(r, 100));
    try { saved = JSON.parse(readFileSync(stateFile, 'utf8')); break; } catch { /* 还没写 */ }
  }
  assert.ok(saved, '状态文件应当被写出来');

  const before = await getJson('/state');
  const was = Boolean(before.lights[lamp.id]?.on);
  saved.lights = { ...saved.lights, [lamp.id]: { ...(saved.lights?.[lamp.id] || {}), on: !was } };
  writeFileSync(stateFile, JSON.stringify(saved), 'utf8');

  let after = null;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 100));
    after = await getJson('/state');
    if (Boolean(after.lights[lamp.id]?.on) !== was) break;
  }
  assert.equal(Boolean(after.lights[lamp.id]?.on), !was, '外部改了状态文件，服务端应当跟着变');
});

test('刚启动（户型文件是现初始化的）后，第一次外部改动也必须被看见', async () => {
  /* 这是容器里踩过的坑：启动时「文件不存在 → 用 demo 初始化」那一次写入
     被记成了「自己写的」，于是监听器把**第一次外部改动**当成自己写的吞掉 ——
     症状是工作台写回了、看板却不动。
     所以这里起一个全新的服务（户型文件还不存在），改第一次就要有反应。 */
  const dir = mkdtempSync(join(tmpdir(), 'h3d-agent-fresh-'));
  mkdirSync(join(dir, 'site', 'plans'), { recursive: true });
  copyFileSync(DEMO_PLAN, join(dir, 'site', 'plans', 'demo.json'));
  const freshPlan = join(dir, 'plan.json');       // 故意不存在 → 走初始化那条路

  const proc = spawn(process.execPath, [SERVER, '--port', '0', '--site', join(dir, 'site'),
    '--plan', freshPlan], { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  const freshBase = await new Promise((resolveReady, rejectReady) => {
    const timer = setTimeout(() => rejectReady(new Error('新服务 30 秒内没起来')), 30000);
    proc.stdout.on('data', (d) => {
      out += d.toString();
      const m = out.match(/LISTENING (\S+)/);
      if (m) { clearTimeout(timer); resolveReady(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(timer); rejectReady(new Error(`新服务退出了（${code}）`)); });
  });

  try {
    const readPlan = async () => JSON.parse(await (await fetch(`${freshBase}/plan.json`)).text());
    assert.ok((await readPlan()).rooms.length, '初始化的户型应该读得到');

    /* 第一次外部改动：写临时文件再改名（工作台「写回真实家庭」就是这个写法） */
    const changed = JSON.parse(readFileSync(freshPlan, 'utf8'));
    changed.name = '改过的家';
    writeFileSync(`${freshPlan}.tmp`, `${JSON.stringify(changed, null, 2)}\n`, 'utf8');
    renameSync(`${freshPlan}.tmp`, freshPlan);

    let after = null;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      after = await readPlan();
      if (after.name === '改过的家') break;
    }
    assert.equal(after.name, '改过的家', '第一次外部改动就必须被看见');
  } finally {
    proc.kill();
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
});
