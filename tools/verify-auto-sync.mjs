/* ============================================================
 *  verify-auto-sync.mjs — 验证「工作台改动 → 自动写回 → 看板跟着动」
 *
 *  与 verify-live-sync.mjs 的区别：那次要点「写回真实家庭」，
 *  这次**什么都不点**，只把「改动自动同步到看板」打开，看板自己就该跟上。
 *
 *  两段都验：
 *    关着 → 改了也不推（不能偷偷改真家）；
 *    开着 → 改了自动推，看板跟着变。
 *
 *   node tools/verify-auto-sync.mjs --base http://127.0.0.1:3000
 * ============================================================ */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const BASE = arg('base', 'http://127.0.0.1:3000');
const STUDIO = `${BASE}/`;
const DASH = `${BASE}/house/`;
const PORT = Number(arg('port', 9354));
const SHOT = arg('shot', null);
const DEADLINE = Number(arg('timeout', 20));   // 等看板刷新的秒数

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
const profile = join(tmpdir(), `fp-autosync-${Date.now()}`);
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

const errorsOf = (c) => c.events
  .filter((ev) => ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error')
  .map((ev) => (ev.params.args || []).map((a) => a.description || a.value).join(' '));

/* ---------- 看板侧 ---------- */

const DASH_STATE = `(() => {
  const f = document.querySelector('iframe');
  const w = f && f.contentWindow;
  const c = w && w.__house;
  const cfg = c && c.store && c.store.config;
  return JSON.stringify({
    n: cfg && Array.isArray(cfg.furniture) ? cfg.furniture.length : -1,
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

/* ---------- 工作台侧：导入 → 改 N 件 → 看开关状态 ---------- */

/** drop：删几件家具；enable：把自动同步开关打开（或关掉） */
const STUDIO_RUN = (drop, enable) => `(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const menu = document.querySelector('#moreMenu');
  if (menu) menu.open = true;

  const imp = document.querySelector('#importLiveHome');
  if (!imp) return JSON.stringify({ error: '没有「导入真实家庭」按钮' });
  imp.click();
  await sleep(2500);

  const box = document.querySelector('#autoSyncLive');
  if (!box) return JSON.stringify({ error: '没有「改动自动同步到看板」开关' });
  if (box.checked !== ${enable ? 'true' : 'false'}) {
    box.checked = ${enable ? 'true' : 'false'};
    box.dispatchEvent(new Event('change'));
    await sleep(300);
  }

  const core = window.FloorplanCore;
  const snap = core.api.getSnapshot();
  const before = snap.furniture.length;
  snap.furniture = snap.furniture.slice(0, Math.max(0, before - ${drop}));
  core.api.applySnapshot(snap);
  await sleep(400);
  const status = document.querySelector('#autoSyncStatus');
  return JSON.stringify({
    planId: core.api.getPlanId(),
    before,
    after: core.api.getSnapshot().furniture.length,
    switchOn: document.querySelector('#autoSyncLive').checked,
    status: status ? status.textContent : '',
  });
})()`;

/** 等看板变成期望的件数 */
async function waitDash(c, want, seconds) {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < seconds * 1000) {
    await sleep(300);
    try { last = await dashState(c); } catch { continue; }
    if (last.n === want) return { ok: true, state: last, ms: Date.now() - started };
  }
  return { ok: false, state: last, ms: Date.now() - started };
}

try {
  await waitCdp();
  console.log('工作台 ', STUDIO);
  console.log('看板   ', DASH);

  const dash = await openTab(DASH);
  const studio = await openTab(STUDIO);
  await sleep(3500);

  const start = await dashState(dash);
  console.log(`\n起点：看板 ${start.n} 件家具 · ${start.lights} 盏灯`);

  /* ---- 第一段：开关关着，改了也不该推 ---- */
  const off = JSON.parse(await evaluate(studio, STUDIO_RUN(2, false)));
  if (off.error) throw new Error(`工作台那边：${off.error}`);
  console.log(`开关关着：工作台 ${off.before} → ${off.after} 件（状态：${off.status}）`);
  await sleep(2500);
  const afterOff = await dashState(dash);
  console.log(`  看板仍是 ${afterOff.n} 件 —— ${afterOff.n === start.n ? '没有被偷偷改' : '★ 不该推却推了'}`);

  /* ---- 第二段：开关开着，改了就该自动推 ---- */
  const on = JSON.parse(await evaluate(studio, STUDIO_RUN(2, true)));
  if (on.error) throw new Error(`工作台那边：${on.error}`);
  console.log(`开关打开：工作台 ${on.before} → ${on.after} 件（状态：${on.status}）`);
  const synced = await waitDash(dash, on.after, DEADLINE);
  console.log(`  看板 ${synced.state?.n} 件（${Math.round(synced.ms / 100) / 10}s 后）`);

  if (SHOT) {
    mkdirSync(dirname(SHOT), { recursive: true });
    const shot = await dash.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(SHOT, Buffer.from(shot.data, 'base64'));
    console.log('看板截图:', SHOT);
  }

  const errors = [...errorsOf(dash), ...errorsOf(studio)];
  const passed = afterOff.n === start.n && synced.ok && synced.state.n === on.after && !errors.length;
  console.log(`\n结果：${passed ? '通过' : '不通过'}`);
  console.log(`  关着不推：${afterOff.n === start.n ? '是' : '否'}`);
  console.log(`  开着自动推：${synced.ok ? '是' : '否'}`);
  console.log(`  控制台错误 ${errors.length} 条`);
  for (const e of errors) console.log('   -', e);
  process.exit(passed ? 0 : 1);
} catch (e) {
  console.error('验证失败:', e.message);
  process.exit(2);
} finally {
  cleanup();
}
