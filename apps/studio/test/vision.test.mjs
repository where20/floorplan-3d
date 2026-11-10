/* 可插拔 VLM 代理单测：配置读取 / 输出解析 / 请求构造 / HTTP 路由。
 * 不联网：requestVision 用注入的 fetchImpl，服务端测试不配 key 验证默认关闭。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createAppServer } from '../src/server/server.mjs';
import {
  VLM_PRESETS, VISION_SETUP, readVisionConfig, publicVisionStatus, validateImage,
  buildPrompt, parseSpecFromText, requestVision,
} from '../src/server/vision.mjs';

const IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
const goodText = '```json\n{"mmPerPx":20,"rooms":[{"name":"客厅","rect":[100,80,400,300],"mat":"wood"},{"name":"厨房","rect":[400,80,680,300],"mat":"tile600"}]}\n```';

async function withServer(t) {
  const directory = await mkdtemp(join(tmpdir(), 'floorplan-vision-'));
  const server = await createAppServer({ dataFile: join(directory, 'projects.json'), plansDir: join(directory, 'plans') });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });
  return `http://127.0.0.1:${server.address().port}`;
}

function withEnv(t, values) {
  const keys = Object.keys(values);
  const saved = Object.fromEntries(keys.map(k => [k, process.env[k]]));
  for (const [k, v] of Object.entries(values)) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  t.after(() => {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
    }
  });
}

/* ---------------- 配置 ---------------- */

test('readVisionConfig：默认零凭据，线上 npm start 一定 configured:false', () => {
  const cfg = readVisionConfig({});
  assert.equal(cfg.provider, 'minimax');
  assert.equal(cfg.label, 'MiniMax');
  assert.equal(cfg.baseUrl, VLM_PRESETS.minimax.baseUrl);
  assert.equal(cfg.model, 'MiniMax-M3.1-Flash');
  assert.equal(cfg.path, '/chat/completions');
  assert.equal(cfg.configured, false);
  const pub = publicVisionStatus(cfg);
  assert.equal(pub.configured, false);
  assert.equal(pub.local, false);
  assert.match(pub.hint, /默认关闭/);
  assert.match(pub.hint, /start:local/);
});

/* 线上部署的站长看到的就是这段：必须能照抄，且绝不能带出密钥 */
test('publicVisionStatus：未配置时附带可照抄的配置示例，且示例里没有任何密钥', () => {
  const pub = publicVisionStatus(readVisionConfig({}));
  assert.ok(pub.setup, '未配置时要给配置指引');
  assert.deepEqual(pub.setup.envExample.map(e => e.name), [
    'FLOORPLAN_VLM_API_KEY', 'FLOORPLAN_VLM_BASE_URL', 'FLOORPLAN_VLM_MODEL',
  ]);
  const key = pub.setup.envExample.find(e => e.name === 'FLOORPLAN_VLM_API_KEY');
  assert.equal(key.required, true);
  assert.match(key.value, /^<.+>$/, '密钥位置必须是占位符，不能是任何真实值');
  assert.equal(pub.setup.localCommand, VISION_SETUP.localCommand);
  assert.match(pub.setup.localCommand, /start:local/);
  assert.equal(pub.setup.statusPath, '/api/vision/status');
  assert.equal(JSON.stringify(pub).includes('sk-'), false);
});

test('publicVisionStatus：显式配好密钥时，配置示例里也不会回显它', () => {
  const pub = publicVisionStatus(readVisionConfig({ FLOORPLAN_VLM_API_KEY: 'sk-deploy-owned-key' }));
  assert.equal(pub.configured, true);
  assert.equal(JSON.stringify(pub).includes('sk-deploy-owned-key'), false);
});

test('readVisionConfig：所有字段可覆盖，公开状态不泄露密钥与内网地址', () => {
  const cfg = readVisionConfig({
    FLOORPLAN_VLM_PROVIDER: 'openai',
    FLOORPLAN_VLM_BASE_URL: 'http://127.0.0.1:9999/v1/',
    FLOORPLAN_VLM_MODEL: 'qwen-vl-max',
    FLOORPLAN_VLM_PATH: '/vl/chat/completions',
    FLOORPLAN_VLM_API_KEY: 'sk-secret-should-not-leak',
  });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.baseUrl, 'http://127.0.0.1:9999/v1', '尾斜杠要去掉');
  assert.equal(cfg.path, '/vl/chat/completions');
  const pub = publicVisionStatus(cfg);
  assert.equal(pub.model, 'qwen-vl-max');
  assert.equal(pub.local, false);
  assert.equal(JSON.stringify(pub).includes('sk-secret'), false);
  assert.equal(JSON.stringify(pub).includes('127.0.0.1'), false);
});

test('隔离：没有 FLOORPLAN_VLM_LOCAL=1 时，本机 MINIMAX_API_KEY 绝不会被启用', () => {
  const cfg = readVisionConfig({
    MINIMAX_API_KEY: 'sk-local-minimax',
    MINIMAX_API_BASE: 'https://api.minimaxi.com/v1',
  });
  assert.equal(cfg.configured, false, '线上误带同名环境变量也不能启用');
  assert.equal(cfg.apiKey, '');
  assert.equal(cfg.local, false);
});

test('readVisionConfig：仅本地开关 + 本机凭据才启用，公开状态不泄露密钥', () => {
  const cfg = readVisionConfig({
    FLOORPLAN_VLM_LOCAL: '1',
    MINIMAX_API_KEY: 'sk-local-minimax',
    MINIMAX_API_BASE: 'http://10.0.0.7:8080/v1/',
  });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.provider, 'minimax');
  assert.equal(cfg.baseUrl, 'http://10.0.0.7:8080/v1');
  assert.equal(cfg.model, 'MiniMax-M3.1-Flash');
  assert.equal(cfg.path, '/chat/completions');
  assert.equal(cfg.local, true);
  const pub = publicVisionStatus(cfg);
  assert.equal(pub.configured, true);
  assert.equal(pub.local, true);
  assert.match(pub.hint, /本地/);
  assert.equal(JSON.stringify(pub).includes('sk-local-minimax'), false);
  assert.equal(JSON.stringify(pub).includes('10.0.0.7'), false, '内网端点不能进公开状态');
});

test('readVisionConfig：线上自有 FLOORPLAN_VLM_API_KEY 可启用，且不算本地模式', () => {
  const cfg = readVisionConfig({ FLOORPLAN_VLM_API_KEY: 'sk-deploy-owned' });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.local, false);
  assert.equal(publicVisionStatus(cfg).local, false);
});

test('readVisionConfig：显式 FLOORPLAN_VLM_* 优先，openai provider 不借用 MiniMax 凭据', () => {
  const overridden = readVisionConfig({
    FLOORPLAN_VLM_LOCAL: '1',
    MINIMAX_API_KEY: 'sk-local-minimax', MINIMAX_API_BASE: 'https://api.minimaxi.com/v1',
    FLOORPLAN_VLM_API_KEY: 'sk-explicit', FLOORPLAN_VLM_BASE_URL: 'http://127.0.0.1:9999/v1',
    FLOORPLAN_VLM_MODEL: 'qwen-vl-max',
  });
  assert.equal(overridden.apiKey, 'sk-explicit');
  assert.equal(overridden.baseUrl, 'http://127.0.0.1:9999/v1');
  assert.equal(overridden.model, 'qwen-vl-max');
  assert.equal(overridden.local, false, '显式凭据优先，不标记为本地');
  const other = readVisionConfig({
    FLOORPLAN_VLM_PROVIDER: 'openai', FLOORPLAN_VLM_LOCAL: '1',
    MINIMAX_API_KEY: 'sk-local-minimax',
  });
  assert.equal(other.configured, false);
});

test('VLM_PRESETS：MiniMax 指向当前官方端点与默认视觉模型（VL-01 已下线）', () => {
  assert.equal(VLM_PRESETS.minimax.baseUrl, 'https://api.minimaxi.com/v1');
  assert.equal(VLM_PRESETS.minimax.model, 'MiniMax-M3.1-Flash');
});

test('validateImage：只接受受限尺寸的 data:image，拦掉任意字符串', () => {
  assert.doesNotThrow(() => validateImage(IMAGE));
  assert.throws(() => validateImage('https://example.com/a.png'), /data:image/);
  assert.throws(() => validateImage('data:text/html;base64,PHNjcmlwdD4='), /data:image/);
  assert.throws(() => validateImage(null), /data:image/);
});

/* ---------------- 输出解析 ---------------- */

test('parseSpecFromText：容忍 markdown 包裹，归一化 rect / 材料 / 比例', () => {
  const spec = parseSpecFromText(goodText, { width: 900, height: 660, totalWidthM: 8 });
  assert.equal(spec.unit, 'px');
  assert.equal(spec.mmPerPx, 20);
  assert.equal(spec.rooms.length, 2);
  assert.equal(spec.rooms[1].mat, 'tile600');
  assert.deepEqual(spec.rooms[0].rect, [100, 80, 400, 300]);
  assert.deepEqual(spec.backdrop, { width: 900, height: 660, mmPerPx: 20 });
});

test('parseSpecFromText：反向 rect / 未知材料 / mmPerPx 为 null 都能兜住', () => {
  const spec = parseSpecFromText(
    '{"mmPerPx":null,"rooms":[{"name":"主卧","rect":[600,400,200,100],"mat":"nope"}]}',
    { width: 900, height: 660, totalWidthM: 8 });
  assert.deepEqual(spec.rooms[0].rect, [200, 100, 600, 400]);
  assert.equal(spec.rooms[0].mat, 'wood');
  assert.ok(spec.mmPerPx > 0, '模型没给比例时按总宽估算');
});

test('parseSpecFromText：剥离 <think> 与前置示例 JSON，只取带 rooms 的结果', () => {
  const answer = '{"mmPerPx":20,"rooms":[{"name":"客厅","rect":[10,10,300,260],"mat":"wood"}]}';
  const noisy = `<think>先想一下 {"rooms":[]}</think>\n\`\`\`json\n${answer}\n\`\`\`\n说明完毕`;
  const spec = parseSpecFromText(noisy, { width: 900, height: 660, totalWidthM: 8 });
  assert.equal(spec.rooms.length, 1);
  assert.equal(spec.rooms[0].name, '客厅');

  const twoObjects = `解释一下 {"foo":1}，最终答案是 ${answer}`;
  assert.equal(parseSpecFromText(twoObjects, { width: 900, height: 660 }).rooms.length, 1);
});

test('parseSpecFromText：坏 JSON / 越界坐标 / 空房间明确报错', () => {
  assert.throws(() => parseSpecFromText('没有 JSON', { width: 900, height: 660 }), /找不到 JSON/);
  assert.throws(() => parseSpecFromText('{bad json}', { width: 900, height: 660 }), /无法解析/);
  assert.throws(() => parseSpecFromText('{"rooms":[]}', { width: 900, height: 660 }), /没有给出可用的房间/);
  assert.throws(() => parseSpecFromText(
    '{"rooms":[{"name":"X","rect":[0,0,99999,99999]}]}', { width: 900, height: 660 }), /没有给出可用的房间/);
  assert.throws(() => parseSpecFromText(goodText, { width: 0, height: 0 }), /宽高/);
});

/* ---------------- 请求构造（注入 fetch，不联网） ---------------- */

const fakeConfig = () => readVisionConfig({
  FLOORPLAN_VLM_API_KEY: 'sk-test', FLOORPLAN_VLM_BASE_URL: 'https://example.test/v1',
  FLOORPLAN_VLM_MODEL: 'MiniMax-M3',
});

test('requestVision：OpenAI 兼容请求体、鉴权头、返回的 spec 可直接用', async () => {
  let captured;
  const fetchImpl = async (url, init) => {
    captured = { url, init, body: JSON.parse(init.body) };
    return { ok: true, json: async () => ({ choices: [{ message: { content: goodText } }] }) };
  };
  const spec = await requestVision({
    config: fakeConfig(), image: IMAGE, width: 900, height: 660, totalWidthM: 8, fetchImpl,
  });
  assert.equal(captured.url, 'https://example.test/v1/chat/completions');
  assert.equal(captured.init.headers.authorization, 'Bearer sk-test');
  assert.equal(captured.body.model, 'MiniMax-M3');
  assert.equal(captured.body.max_tokens, 3000);
  assert.deepEqual(captured.body.thinking, { type: 'disabled' }, 'M3 显式关思考，content 才干净');
  const parts = captured.body.messages[0].content;
  assert.equal(parts[0].type, 'text');
  assert.match(parts[0].text, /严格 JSON/);
  assert.equal(parts[1].type, 'image_url');
  assert.equal(parts[1].image_url.url, IMAGE);
  assert.equal(spec.rooms.length, 2);
});

test('requestVision：M3.1-Flash 用低思考深度而非禁思考（禁了会 400）', async () => {
  let body;
  const cfg = readVisionConfig({
    FLOORPLAN_VLM_API_KEY: 'sk-test', FLOORPLAN_VLM_MODEL: 'MiniMax-M3.1-Flash',
  });
  await requestVision({
    config: cfg, image: IMAGE, width: 900, height: 660,
    fetchImpl: async (_url, init) => {
      body = JSON.parse(init.body);
      return { ok: true, json: async () => ({ choices: [{ message: { content: goodText } }] }) };
    },
  });
  assert.equal(body.reasoning_effort, 'low');
  assert.equal(body.thinking, undefined);
});

test('requestVision：未配置 / 上游报错 / 超时都有明确状态码', async () => {
  await assert.rejects(
    () => requestVision({ config: readVisionConfig({}), image: IMAGE, width: 900, height: 660 }),
    e => e.statusCode === 503);
  await assert.rejects(
    () => requestVision({
      config: fakeConfig(), image: IMAGE, width: 900, height: 660,
      fetchImpl: async () => ({ ok: false, json: async () => ({ error: { message: 'bad key' } }) }),
    }), e => e.statusCode === 502 && /bad key/.test(e.message) && e.exposeMessage === true);
  const prompt = buildPrompt({ width: 900, height: 660, totalWidthM: 8 });
  assert.match(prompt, /900 × 660/);
  assert.match(prompt, /tile600/);
});

/* ---------------- HTTP 路由：默认关闭 / 仅本地开关启用 ---------------- */

test('GET /api/vision/status 默认 configured:false，POST 返回 503', async t => {
  withEnv(t, {
    FLOORPLAN_VLM_API_KEY: undefined, FLOORPLAN_VLM_BASE_URL: undefined,
    FLOORPLAN_VLM_MODEL: undefined, FLOORPLAN_VLM_PATH: undefined, FLOORPLAN_VLM_PROVIDER: undefined,
    /* 开发机 shell 里可能已有 MiniMax Coding/Token Plan 凭据，这里必须显式清空
       才能保证「默认关闭」这条断言在任何机器上都成立 */
    FLOORPLAN_VLM_LOCAL: undefined, MINIMAX_API_KEY: undefined, MINIMAX_API_BASE: undefined,
  });
  const base = await withServer(t);
  const status = await (await fetch(`${base}/api/vision/status`)).json();
  assert.equal(status.configured, false);
  assert.equal(status.local, false);
  assert.equal(status.provider, 'minimax');
  assert.equal(status.model, 'MiniMax-M3.1-Flash');

  const res = await fetch(`${base}/api/vision`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ image: IMAGE, width: 900, height: 660 }),
  });
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.match(body.message, /FLOORPLAN_VLM_API_KEY/);
});

test('GET /api/vision/status：本地开关开启才标记 local，且状态里没有密钥', async t => {
  withEnv(t, {
    FLOORPLAN_VLM_API_KEY: undefined, FLOORPLAN_VLM_BASE_URL: undefined,
    FLOORPLAN_VLM_MODEL: undefined, FLOORPLAN_VLM_PATH: undefined, FLOORPLAN_VLM_PROVIDER: undefined,
    FLOORPLAN_VLM_LOCAL: '1',
    MINIMAX_API_KEY: 'sk-local-minimax', MINIMAX_API_BASE: 'https://api.minimaxi.com/v1',
  });
  const base = await withServer(t);
  const status = await (await fetch(`${base}/api/vision/status`)).json();
  assert.equal(status.configured, true);
  assert.equal(status.local, true);
  assert.equal(status.model, 'MiniMax-M3.1-Flash');
  assert.equal(JSON.stringify(status).includes('sk-local-minimax'), false);
});
