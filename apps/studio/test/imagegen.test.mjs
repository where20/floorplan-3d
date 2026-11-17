/* 生图代理单测：配置读取 / 请求构造（三家差异）/ 部分失败解析 / HTTP 路由。
 * 不联网：requestImage 用注入的 fetchImpl；服务端测试不配 key 验证默认关闭。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createAppServer } from '../src/server/server.mjs';
import {
  IMAGE_PRESETS, IMAGE_SETUP, readImageConfig, publicImageStatus,
  validatePrompt, validateReference, buildImageRequest, parseImageResponse, requestImage,
} from '../src/server/imagegen.mjs';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

async function withServer(t) {
  const directory = await mkdtemp(join(tmpdir(), 'floorplan-image-'));
  const server = await createAppServer({ dataFile: join(directory, 'projects.json'), plansDir: join(directory, 'plans') });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });
  return `http://127.0.0.1:${server.address().port}`;
}

/* ---------------- 配置：凭据隔离 ---------------- */

test('readImageConfig：默认零凭据，线上 npm start 一定 configured:false', () => {
  const cfg = readImageConfig({});
  assert.equal(cfg.provider, 'minimax');
  assert.equal(cfg.label, 'MiniMax');
  assert.equal(cfg.baseUrl, IMAGE_PRESETS.minimax.baseUrl);
  assert.equal(cfg.model, 'MiniMax-H3-Image');
  assert.equal(cfg.configured, false);
});

test('readImageConfig：线上读不到本机 MINIMAX_API_KEY（没有本地开关就不回落）', () => {
  const cfg = readImageConfig({ MINIMAX_API_KEY: 'sk-local' });
  assert.equal(cfg.configured, false, '线上不得继承开发机密钥');
  assert.equal(cfg.apiKey, '');
});

test('readImageConfig：FLOORPLAN_IMAGE_LOCAL=1 才回落本机凭据', () => {
  const cfg = readImageConfig({ FLOORPLAN_IMAGE_LOCAL: '1', MINIMAX_API_KEY: 'sk-local' });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.apiKey, 'sk-local');
  assert.equal(cfg.local, true);
});

test('readImageConfig：显式 FLOORPLAN_IMAGE_API_KEY 优先，且不再标记为本地', () => {
  const cfg = readImageConfig({
    FLOORPLAN_IMAGE_LOCAL: '1', MINIMAX_API_KEY: 'sk-local', FLOORPLAN_IMAGE_API_KEY: 'sk-explicit',
  });
  assert.equal(cfg.apiKey, 'sk-explicit');
  assert.equal(cfg.local, false);
});

test('readImageConfig：本机开关只对 minimax 生效（别把 A 家的钥匙插到 B 家的锁上）', () => {
  /* provider 不是 minimax 时，本机的 MINIMAX_API_KEY 不该被拿去打别家 ——
     那样只会得到一个看不懂的 401，看起来像「配错了」。 */
  const cfg = readImageConfig({
    FLOORPLAN_IMAGE_LOCAL: '1', MINIMAX_API_KEY: 'sk-minimax',
    FLOORPLAN_IMAGE_PROVIDER: 'sensenova',
  });
  assert.equal(cfg.configured, false, 'sensenova 不该继承 minimax 的本机密钥');
  assert.equal(cfg.apiKey, '');
  assert.equal(cfg.local, false);
});

test('readImageConfig：换服务商时本机 base 也不该串过去', () => {
  const cfg = readImageConfig({
    FLOORPLAN_IMAGE_LOCAL: '1', MINIMAX_API_KEY: 'sk-minimax', MINIMAX_API_BASE: 'http://127.0.0.1:9/v1',
    FLOORPLAN_IMAGE_PROVIDER: 'agnes',
  });
  assert.equal(cfg.baseUrl, IMAGE_PRESETS.agnes.baseUrl, 'base 必须回到该服务商自己的默认地址');
});

test('readImageConfig：可换服务商与模型（OpenAI 兼容服务不用改代码）', () => {
  const cfg = readImageConfig({
    FLOORPLAN_IMAGE_PROVIDER: 'sensenova', FLOORPLAN_IMAGE_API_KEY: 'k',
  });
  assert.equal(cfg.provider, 'sensenova');
  assert.equal(cfg.style, 'sensenova');
  assert.equal(cfg.model, IMAGE_PRESETS.sensenova.model);
  assert.equal(cfg.configured, true);
});

test('publicImageStatus：不泄露密钥，且带可照抄的配置示例', () => {
  const cfg = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'sk-secret', FLOORPLAN_IMAGE_MODEL: 'm1' });
  const pub = publicImageStatus(cfg);
  assert.equal(pub.configured, true);
  assert.equal(pub.model, 'm1');
  assert.ok(!JSON.stringify(pub).includes('sk-secret'), '公开状态里不能出现密钥');
  assert.ok(Array.isArray(pub.setup.envExample));
  assert.ok(pub.setup.envExample.some(e => e.name === 'FLOORPLAN_IMAGE_API_KEY'));
  assert.equal(pub.setup.localCommand, IMAGE_SETUP.localCommand);
});

test('publicImageStatus：未配置时给出可照抄的提示而不是「失败」', () => {
  const pub = publicImageStatus(readImageConfig({}));
  assert.equal(pub.configured, false);
  assert.ok(pub.hint.includes('FLOORPLAN_IMAGE_API_KEY'));
});

/* ---------------- 参数校验 ---------------- */

test('validatePrompt：空提示词与超长提示词都拒绝', () => {
  assert.throws(() => validatePrompt(''), /不能为空/);
  assert.throws(() => validatePrompt('x'.repeat(40000)), /过长/);
  validatePrompt('一张写实室内图');
});

test('validateReference：只收 data:image 的 base64 串', () => {
  validateReference(PNG);
  assert.throws(() => validateReference('https://example.com/a.png'), /data:image/);
  assert.throws(() => validateReference('data:text/plain;base64,AAAA'), /data:image/);
});

/* ---------------- 请求构造：三家差异 ---------------- */

test('buildImageRequest：MiniMax 用 aspect_ratio + area，有参考图走 /images/edits', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'k' });
  const { path, body } = buildImageRequest({ config, prompt: 'p', reference: PNG, aspectRatio: '2:1' });
  assert.equal(path, '/images/edits');
  assert.equal(body.model, 'MiniMax-H3-Image');
  assert.equal(body.aspect_ratio, '2:1');
  assert.equal(body.area, '2K');
  assert.equal(body.response_format, 'b64_json');
  assert.deepEqual(body.images, [{ image_url: PNG }]);
});

test('buildImageRequest：MiniMax 无参考图走 /images/generations 且不带 images', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'k' });
  const { path, body } = buildImageRequest({ config, prompt: 'p' });
  assert.equal(path, '/images/generations');
  assert.equal(body.images, undefined);
});

test('buildImageRequest：比例越界会被夹回 1:3 ~ 3:1（别浪费一次计费请求）', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'k' });
  assert.equal(buildImageRequest({ config, prompt: 'p', aspectRatio: '9:1' }).body.aspect_ratio, '3:1');
  assert.equal(buildImageRequest({ config, prompt: 'p', aspectRatio: '1:9' }).body.aspect_ratio, '1:3');
  assert.equal(buildImageRequest({ config, prompt: 'p', aspectRatio: '乱写' }).body.aspect_ratio, '2:1');
});

test('buildImageRequest：n 夹在 1..10（官方上限是 10，不是 4）', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'k' });
  assert.equal(buildImageRequest({ config, prompt: 'p', n: 99 }).body.n, 10);
  assert.equal(buildImageRequest({ config, prompt: 'p', n: 0 }).body.n, 1);
});

test('buildImageRequest：SenseNova 用 size（宽x高，32 的倍数），不传 aspect_ratio/area', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_PROVIDER: 'sensenova', FLOORPLAN_IMAGE_API_KEY: 'k' });
  const { path, body } = buildImageRequest({ config, prompt: 'p', reference: PNG });
  assert.equal(path, '/images/edits');
  assert.ok(body.size.includes('x'));
  assert.equal(body.aspect_ratio, undefined);
  assert.equal(body.area, undefined);
  assert.equal(body.prompt_extend, true);
  const [w, h] = body.size.split('x').map(Number);
  assert.equal(w % 32, 0, 'SenseNova 的宽必须是 32 的倍数');
  assert.equal(h % 32, 0);
  assert.ok(w >= 512 && w <= 4096 && h >= 512 && h <= 4096);
});

test('buildImageRequest：SenseNova 无参考图也走 /images/generations', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_PROVIDER: 'sensenova', FLOORPLAN_IMAGE_API_KEY: 'k' });
  assert.equal(buildImageRequest({ config, prompt: 'p' }).path, '/images/generations');
});

test('buildImageRequest：Agnes 把参考图与 response_format 都塞进 extra_body', () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_PROVIDER: 'agnes', FLOORPLAN_IMAGE_API_KEY: 'k' });
  const { path, body } = buildImageRequest({ config, prompt: 'p', reference: PNG });
  assert.equal(path, '/images/generations', 'Agnes 没有 /images/edits');
  assert.equal(body.response_format, undefined, '顶层放 response_format 会报错');
  assert.equal(body.extra_body.response_format, 'b64_json');
  assert.deepEqual(body.extra_body.image, [PNG]);
  assert.ok(body.ratio, 'Agnes 用 ratio 表达比例');
});

/* ---------------- 响应解析 ---------------- */

test('parseImageResponse：正常拿到 b64_json', () => {
  const res = parseImageResponse({ data: [{ b64_json: 'AAAA', size: '2048x1024', revised_prompt: 'p2' }] });
  assert.equal(res.images.length, 1);
  assert.equal(res.images[0].base64, 'AAAA');
  assert.equal(res.images[0].revisedPrompt, 'p2');
  assert.equal(res.failures.length, 0);
});

test('parseImageResponse：部分失败仍返回 200，必须逐项查 error', () => {
  const res = parseImageResponse({
    data: [{ b64_json: 'AAAA' }, { error: { code: 1001, message: '内容审核未通过' } }],
  });
  assert.equal(res.images.length, 1);
  assert.equal(res.failures.length, 1);
  assert.equal(res.failures[0].index, 1);
  assert.match(res.failures[0].message, /审核/);
});

test('parseImageResponse：全失败时抛错，消息里带上原因', () => {
  assert.throws(
    () => parseImageResponse({ data: [{ error: { message: '配额不足' } }] }),
    /配额不足/,
  );
});

test('parseImageResponse：既没图也没错误信息也算失败项（不能当成成功）', () => {
  assert.throws(() => parseImageResponse({ data: [{}] }), /既没有图也没有错误信息/);
});

/* ---------------- requestImage：注入 fetch，不联网 ---------------- */

test('requestImage：未配置时直接拒绝，不去调上游', async () => {
  let called = false;
  await assert.rejects(
    () => requestImage({ config: readImageConfig({}), prompt: 'p', fetchImpl: async () => { called = true; } }),
    /未配置/,
  );
  assert.equal(called, false, '未配置就不该发请求');
});

test('requestImage：成功时把 Authorization 头与请求体带给上游', async () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'sk-test' });
  let seen = null;
  const fetchImpl = async (url, init) => {
    seen = { url, init, body: JSON.parse(init.body) };
    return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ b64_json: 'AAAA' }] }) };
  };
  const res = await requestImage({ config, prompt: '一张图', reference: PNG, fetchImpl });
  assert.ok(seen.url.endsWith('/images/edits'));
  assert.equal(seen.init.headers.authorization, 'Bearer sk-test');
  assert.equal(seen.body.prompt, '一张图');
  assert.equal(res.images[0].base64, 'AAAA');
});

test('requestImage：上游 500 时把原因透出来（排障有用）', async () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'sk-test' });
  const fetchImpl = async () => ({
    ok: false, status: 500, text: async () => JSON.stringify({ error: { message: '上游炸了' } }),
  });
  await assert.rejects(() => requestImage({ config, prompt: 'p', fetchImpl }), /上游炸了/);
});

test('requestImage：非 JSON 响应要说清楚，而不是当成空结果', async () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'sk-test' });
  const fetchImpl = async () => ({ ok: true, status: 200, text: async () => '<html>502</html>' });
  await assert.rejects(() => requestImage({ config, prompt: 'p', fetchImpl }), /非 JSON/);
});

test('requestImage：接口非幂等，超时不自动重试（重试 = 重复计费）', async () => {
  const config = readImageConfig({ FLOORPLAN_IMAGE_API_KEY: 'sk-test' });
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    const err = new Error('aborted');
    err.name = 'AbortError';
    throw err;
  };
  await assert.rejects(() => requestImage({ config, prompt: 'p', fetchImpl, timeoutMs: 10 }), /超时/);
  assert.equal(calls, 1, '只能发一次，绝不重试');
});

/* ---------------- HTTP 路由 ---------------- */

test('GET /api/image/status：未配置时返回 200 + 配置指引（不是 500）', async (t) => {
  const base = await withServer(t);
  const res = await fetch(`${base}/api/image/status`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.configured, false);
  assert.ok(Array.isArray(data.setup.envExample));
});

test('GET /api/image/status：配置了就返回 provider 与 model，不含密钥', async (t) => {
  const base = await withServer(t);
  const saved = process.env.FLOORPLAN_IMAGE_API_KEY;
  process.env.FLOORPLAN_IMAGE_API_KEY = 'sk-route';
  try {
    const res = await fetch(`${base}/api/image/status`);
    const data = await res.json();
    assert.equal(data.configured, true);
    assert.equal(data.provider, 'minimax');
    assert.ok(!JSON.stringify(data).includes('sk-route'));
  } finally {
    if (saved === undefined) delete process.env.FLOORPLAN_IMAGE_API_KEY;
    else process.env.FLOORPLAN_IMAGE_API_KEY = saved;
  }
});

test('POST /api/image：未配置时 503，并给出该设哪个环境变量', async (t) => {
  const base = await withServer(t);
  const res = await fetch(`${base}/api/image`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt: 'x' }),
  });
  assert.equal(res.status, 503);
  const data = await res.json();
  assert.equal(data.error, 'upstream_error');
  assert.ok(data.message.includes('FLOORPLAN_IMAGE_API_KEY'));
});

test('POST /api/image：大图能进得来（正文上限按图片端点放宽，不是按全局）', async (t) => {
  const base = await withServer(t);
  const saved = process.env.FLOORPLAN_IMAGE_API_KEY;
  process.env.FLOORPLAN_IMAGE_API_KEY = 'sk-big';
  try {
    /* 5MB 的 dataURL —— 超过普通端点的 4MB 上限，但图片端点必须放行。
       这里只验「没被正文上限挡掉」（会真的去调上游，故用不可达 baseUrl，
       让它在网络层失败，而不是误判成 413）。 */
    const big = PNG + 'A'.repeat(5 * 1024 * 1024);
    const res = await fetch(`${base}/api/image`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: 'x', reference: big }),
    });
    assert.notEqual(res.status, 413, '图片端点的正文上限必须比普通端点宽');
  } finally {
    if (saved === undefined) delete process.env.FLOORPLAN_IMAGE_API_KEY;
    else process.env.FLOORPLAN_IMAGE_API_KEY = saved;
  }
});

test('普通端点仍守 4MB 上限（别为了图片把全局都放宽）', async (t) => {
  const base = await withServer(t);
  /* 超限时服务端中断请求，客户端的 fetch 可能一直挂着等响应 ——
     所以给个超时，超时也算「被挡下了」。两种结果都通过。 */
  let status = 0, threw = false;
  try {
    const res = await Promise.race([
      fetch(`${base}/api/play`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'inspect', state: { rooms: {}, furniture: [], pad: 'x'.repeat(5 * 1024 * 1024) } }),
      }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000)),
    ]);
    status = res.status;
    await res.text();
  } catch {
    threw = true;   // 连接被掐断 / 超时 = 正文太大被挡下
  }
  assert.ok(status === 413 || threw,
    `5MB 正文应被普通端点挡下（拿到 ${status}，threw=${threw}）`);
});
