// 浏览器冒烟检查：把页面真的跑起来，收控制台报错、跑一段表达式、顺便截张图。
//
// 为什么要它：单测跑的是纯函数，页面真正的失败往往在「模块加载」和
// 「three 实例化」这一步 —— importmap 少写一条路径、vendor 里少拷一个文件，
// 单测全绿，浏览器里整块 3D 是黑的。这个脚本就是替人肉点开页面看一眼。
//
//   node tools/page_check.mjs --url http://127.0.0.1:3000/
//   node tools/page_check.mjs --url http://127.0.0.1:3000/ --expr "typeof window.View3D"
//   node tools/page_check.mjs --url http://127.0.0.1:3000/ --shot out/studio.png
//
// 零依赖：只用 Node 内置的 fetch / WebSocket，跟本机装的 Chrome 或 Edge 说话。
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const URL_ = arg('url', 'http://127.0.0.1:3000/');
const EXPR = arg('expr', '');
const SHOT = arg('shot', null);
const WAIT = Number(arg('wait', 2500));
const PORT = Number(arg('port', 9345));
/** --strict：警告也算失败（看板「跳过没认识的家具类型」就靠这个抓住） */
const STRICT = has('strict');

const BROWSERS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error('本机没找到 Chrome 或 Edge，页面检查跑不了。');
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = join(tmpdir(), `fp-page-${Date.now()}`);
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

/** 极简 CDP 客户端：只处理发出去等回复的命令 */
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

try {
  await waitCdp();
  const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(URL_)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const { send, events } = client(ws);
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await sleep(WAIT);

  const errors = [];
  const warns = [];
  for (const ev of events) {
    if (ev.method === 'Runtime.exceptionThrown') {
      const d = ev.params.exceptionDetails || {};
      errors.push(`未捕获异常: ${d.exception?.description || d.text || '未知'}`);
    } else if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') {
      errors.push(`console.error: ${(ev.params.args || []).map((a) => a.description || a.value).join(' ')}`);
    } else if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'warning') {
      /* 警告也要看：看板用 console.warn 报「跳过没认识的家具类型」，
         这种话不是错误，但藏起来就等于把 bug 藏起来。 */
      warns.push(`console.warn: ${(ev.params.args || []).map((a) => a.description || a.value).join(' ')}`);
    } else if (ev.method === 'Log.entryAdded' && ev.params.entry?.level === 'error') {
      errors.push(`日志错误: ${ev.params.entry.text} ${ev.params.entry.url || ''}`);
    }
  }

  if (EXPR) {
    const r = await send('Runtime.evaluate', { expression: EXPR, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) errors.push(`表达式报错: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    else console.log('表达式结果:', typeof r.result.value === 'string' ? r.result.value : JSON.stringify(r.result.value));
  }

  if (SHOT) {
    mkdirSync(dirname(SHOT), { recursive: true });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(SHOT, Buffer.from(shot.data, 'base64'));
    console.log('截图:', SHOT);
  }

  console.log(`\n控制台错误 ${errors.length} 条`);
  for (const e of errors) console.log('  -', e);
  console.log(`控制台警告 ${warns.length} 条`);
  for (const w of warns) console.log('  -', w);
  ws.close();
  process.exit(errors.length || (STRICT && warns.length) ? 1 : 0);
} catch (e) {
  console.error('页面检查异常:', e.message);
  process.exit(2);
} finally {
  cleanup();
}
