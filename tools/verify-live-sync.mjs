/* ============================================================
 *  verify-live-sync.mjs — 验证「工作台写回真实家庭 → 看板实时刷新」
 *
 *  这条链路跨两个页面（同一个家庭服务里）：
 *    工作台改设计 → 写回文件 → 接入层监听到文件变了
 *    → 广播 plan 事件 → 看板页面收到后 reload → 重新拉 /plan.json → 3D 重建
 *
 *  单测只能证明「文件变了」「服务端读到了」，证不了「看板页面真的刷新了」。
 *  所以这里开两个真实页面，一个改一个看。
 *
 *   node tools/verify-live-sync.mjs                       # 家庭服务 :3000
 *   node tools/verify-live-sync.mjs --base http://127.0.0.1:3100
 *   node tools/verify-live-sync.mjs --studio http://127.0.0.1:3000/ --dash http://127.0.0.1:7420/
 * ============================================================ */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

/* 家庭服务里工作台在根、看板在 /house/；分开跑的老服务还能用 --studio/--dash 单独指 */
const BASE = arg('base', 'http://127.0.0.1:3000');
const STUDIO = arg('studio', `${BASE}/`);
const DASH = arg('dash', `${BASE}/house/`);
const PORT = Number(arg('port', 9347));
const SHOT = arg('shot', null);
const DROP = Number(arg('drop', 3));        // 删几件家具：删得够多才看得出差别
const DEADLINE = Number(arg('timeout', 25)); // 等看板刷新的秒数

const BROWSERS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error('本机没找到 Chrome 或 Edge，这个脚本跑不了。');
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = join(tmpdir(), `fp-sync-${Date.now()}`);
const proc = spawn(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--window-size=1600,1000',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

const cleanup = () => { try { proc.kill(); } catch { /* 已经退了 */ } };
process.on('exit', cleanup);

async function waitCdp() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return;
    } catch { /* 还没起来 */ }
    await sleep(200);
  }
  throw new Error('浏览器调试端口没起来');
}

/** 极简 CDP 客户端 */
function client(ws) {
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
      return;
    }
    if (msg.method) events.push(msg);
  });
  return {
    send: (method, params = {}) => new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params }));
    }),
    events,
  };
}

async function openTab(url) {
  const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const c = client(ws);
  await c.send('Runtime.enable');
  await c.send('Log.enable');
  await c.send('Page.enable');
  return c;
}

async function evaluate(c, expression) {
  const r = await c.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || '表达式出错');
  }
  return r.result.value;
}

/** 这个标签页的控制台错误 */
function errorsOf(c) {
  return c.events
    .filter((ev) => ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error')
    .map((ev) => (ev.params.args || []).map((a) => a.description || a.value).join(' '));
}

/* ---------- 看板侧：读当前这套家有几件家具 ---------- */

const DASH_STATE = `(() => {
  const f = document.querySelector('iframe');
  const w = f && f.contentWindow;
  const c = w && w.__house;
  const cfg = c && c.store && c.store.config;
  return JSON.stringify({
    n: cfg && Array.isArray(cfg.furniture) ? cfg.furniture.length : -1,
    name: cfg ? cfg.name : '',
    rooms: cfg && Array.isArray(cfg.rooms) ? cfg.rooms.length : -1,
    lights: cfg && Array.isArray(cfg.lights) ? cfg.lights.length : -1,
  });
})()`;

async function dashState(c) {
  for (let i = 0; i < 60; i++) {
    const raw = await evaluate(c, DASH_STATE);
    const s = JSON.parse(raw);
    if (s.n >= 0) return s;
    await sleep(250);
  }
  throw new Error('看板页面一直没起来（iframe 里的 app 没就绪）');
}

/* ---------- 工作台侧：导入 → 改 → 写回 ---------- */

const STUDIO_RUN = `(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const menu = document.querySelector('#moreMenu');
  if (menu) menu.open = true;
  const imp = document.querySelector('#importLiveHome');
  if (!imp) return JSON.stringify({ error: '没有「导入真实家庭」按钮' });
  imp.click();
  await sleep(3000);
  const core = window.FloorplanCore;
  const planId = core.api.getPlanId();
  const before = core.api.getSnapshot().furniture.length;

  /* 删掉几件家具：这样看板那边一眼就能看出变了 */
  const snap = core.api.getSnapshot();
  snap.furniture = snap.furniture.slice(0, Math.max(0, snap.furniture.length - ${DROP}));
  core.api.applySnapshot(snap);
  await sleep(500);
  const after = core.api.getSnapshot().furniture.length;

  const btn = document.querySelector('#pushLiveHome');
  if (!btn) return JSON.stringify({ error: '没有「写回真实家庭」按钮' });
  if (btn.disabled) return JSON.stringify({ error: '「写回真实家庭」按钮是灰的', planId });
  btn.click();
  await sleep(3000);
  return JSON.stringify({ planId, before, after, wrote: true });
})()`;

try {
  await waitCdp();

  console.log('看板   ', DASH);
  console.log('工作台 ', STUDIO);
  const dash = await openTab(DASH);
  const studio = await openTab(STUDIO);

  await sleep(3500);
  const before = await dashState(dash);
  console.log(`\n写回前看板：${before.name} · ${before.rooms} 房 · ${before.n} 件家具 · ${before.lights} 盏灯`);

  const run = JSON.parse(await evaluate(studio, STUDIO_RUN));
  if (run.error) throw new Error(`工作台那边：${run.error}`);
  console.log(`工作台已导入「${run.planId}」：${run.before} 件家具 → 删到 ${run.after} 件 → 已点写回`);

  /* 等看板自己刷新（收到 SSE 的 plan 事件会 reload 页面） */
  const started = Date.now();
  let after = before;
  while (Date.now() - started < DEADLINE * 1000) {
    await sleep(400);
    try { after = await dashState(dash); } catch { continue; }
    if (after.n !== before.n) break;
  }

  const dt = Math.round((Date.now() - started) / 100) / 10;
  console.log(`\n写回后看板：${after.name} · ${after.rooms} 房 · ${after.n} 件家具 · ${after.lights} 盏灯（${dt}s 后）`);

  const dashErrors = errorsOf(dash);
  const studioErrors = errorsOf(studio);

  if (SHOT) {
    mkdirSync(dirname(SHOT), { recursive: true });
    const shot = await dash.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(SHOT, Buffer.from(shot.data, 'base64'));
    console.log('看板截图:', SHOT);
  }

  const synced = after.n === run.after && after.n !== before.n;
  console.log(`\n同步结果：${synced ? '成功' : '失败'}（看板 ${before.n} → ${after.n}，工作台写回的是 ${run.after}）`);
  console.log(`控制台错误：看板 ${dashErrors.length} 条 · 工作台 ${studioErrors.length} 条`);
  for (const e of [...dashErrors, ...studioErrors]) console.log('  -', e);

  process.exit(synced && !dashErrors.length && !studioErrors.length ? 0 : 1);
} catch (e) {
  console.error('验证失败:', e.message);
  process.exit(2);
} finally {
  cleanup();
}
