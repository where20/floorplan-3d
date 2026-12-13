// 运行时 DOM 审计：把界面真的跑起来，扫所有文本节点和
// title/aria-label/placeholder/alt 属性，列出仍含 ASCII 字母且不含中文的残留。
//
// 为什么要运行时扫：界面文案有 800 多处，且大量是运行时拼出来的
// （`${n} connected`、`Remove ${type}`），静态看源码会漏。跑一遍真实页面
// 才知道哪些还没翻。
//
//   node tools/dom_audit.mjs                       # 审默认地址
//   node tools/dom_audit.mjs --url http://127.0.0.1:7419/
//   node tools/dom_audit.mjs --shot out/            # 顺便给每个界面截张图
//
// 零依赖：只用 Node 内置的 fetch / WebSocket，跟本机装的 Chrome 或 Edge 说话。
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const URL_ = arg('url', 'http://127.0.0.1:7419/');
const PORT = Number(arg('port', 9333));
const SHOT = arg('shot', null);
const MODES = ['dashboard', 'editor', 'agent', 'scan', 'island'];

const BROWSERS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error('本机没找到 Chrome 或 Edge，DOM 审计跑不了。');
  process.exit(2);
}

// 允许保持原样的：品牌名、缩写，以及键盘按键名（它们旁边都有中文说明）
const OK = new Set([
  'GitHub', 'House 3D', 'AI', 'Claude', 'ChatGPT',
  'Ctrl+Z · Ctrl+Y', 'Ctrl+D · R · Shift+R', 'Arrows · Shift+arrows',
  'Page Up · Page Down', 'Ctrl+0 · Ctrl++ / Ctrl+−', 'Esc · Delete', 'Ctrl+S',
]);

/* ---------- 扫页面的脚本，跑在主页面里（同源 iframe 也能看到） ---------- */
const AUDIT = String.raw`(() => {
  const roots = [];
  const push = (d, label) => { if (d) roots.push([d, label]); };
  push(document, 'main');
  document.querySelectorAll('iframe').forEach((f, i) => {
    try { push(f.contentDocument, 'iframe#' + i); } catch (e) { roots.push([null, 'iframe#' + i + ' (读不到)']); }
  });

  const hasAscii = (s) => /[A-Za-z]/.test(s);
  const hasCjk = (s) => /[\u4e00-\u9fff]/.test(s);
  const OK = ${JSON.stringify([...OK])};
  const out = [];
  const seen = new Set();
  let textNodes = 0, cjkTextNodes = 0;

  for (const [doc, label] of roots) {
    if (!doc) { out.push({ where: label, value: '(读不到)' }); continue; }
    const win = doc.defaultView;
    const walker = doc.createTreeWalker(doc.body || doc.documentElement, win.NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const txt = (n.nodeValue || '').trim();
      if (!txt) continue;
      textNodes++;
      if (hasCjk(txt)) { cjkTextNodes++; continue; }
      if (!hasAscii(txt)) continue;
      if (OK.includes(txt)) continue;
      const key = 'T|' + label + '|' + txt;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ where: label + ' 文本', value: txt });
    }
    for (const el of doc.querySelectorAll('*')) {
      for (const attr of ['title', 'aria-label', 'placeholder', 'alt']) {
        const v = el.getAttribute && el.getAttribute(attr);
        if (!v || !hasAscii(v) || hasCjk(v)) continue;
        if (OK.includes(v)) continue;
        const key = 'A|' + label + '|' + attr + '|' + v;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ where: label + ' ' + attr, value: v });
      }
    }
  }
  return { textNodes, cjkTextNodes, out };
})()`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'h3d-audit-'));
const proc = spawn(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--window-size=1600,1000',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

const cleanup = () => {
  try { proc.kill(); } catch { /* 已经退了 */ }
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* 临时目录 */ }
};
process.on('exit', cleanup);

async function waitCdp() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return await r.json();
    } catch { /* 还没起来 */ }
    await sleep(200);
  }
  throw new Error('浏览器调试端口没起来');
}

function client(ws) {
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
  });
  return (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}

try {
  await waitCdp();
  // 新版 Chrome 建 target 要用 PUT
  const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(URL_)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const send = client(ws);

  const evalIn = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result && r.result.value;
  };

  // 等 iframe 真的换到目标页面（不然会读到上一页的旧文档），再等界面稳定
  const settle = async (mode) => {
    const want = mode === 'dashboard' ? 'app.html' : `mode=${mode}`;
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      const href = await evalIn(`(() => {
        const f = document.querySelector('iframe');
        try { return f && f.contentWindow ? f.contentWindow.location.href : ''; } catch (e) { return ''; }
      })()`);
      if (typeof href === 'string' && href.includes(want)) break;
      if (i === 59) return false;
    }
    let last = -1, same = 0;
    for (let i = 0; i < 80; i++) {
      await sleep(400);
      const len = await evalIn(`(() => {
        const f = document.querySelector('iframe');
        const d = f && f.contentDocument;
        return d && d.body ? d.body.textContent.trim().length : 0;
      })()`);
      if (typeof len === 'number' && len > 20 && len === last) { if (++same >= 2) return true; }
      else same = 0;
      last = len;
    }
    return false;
  };

  const switchMode = async (mode) => {
    await evalIn(`(() => {
      const f = document.querySelector('iframe');
      f.src = ${JSON.stringify(mode === 'dashboard' ? 'app.html' : 'app.html?mode=' + mode)};
      return true;
    })()`);
  };

  if (SHOT) mkdirSync(SHOT, { recursive: true });

  let total = 0, bad = 0;
  for (const mode of MODES) {
    await switchMode(mode);
    const ok = await settle(mode);
    const val = await evalIn(AUDIT);
    if (!val) { console.log(`[${mode}] 审计失败`); bad++; continue; }
    total += val.out.length;
    console.log(`\n===== ${mode}${ok ? '' : ' (界面未稳定)'} ===== 文本节点 ${val.textNodes}，含中文 ${val.cjkTextNodes}，残留 ${val.out.length}`);
    for (const o of val.out) console.log(`  [${o.where}] ${o.value}`);
    if (SHOT) {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(SHOT, `${mode}.png`), Buffer.from(shot.data, 'base64'));
    }
  }
  console.log(`\n合计残留 ${total} 处`);
  ws.close();
  process.exit(total ? 1 : 0);
} catch (e) {
  console.error('审计异常:', e.message);
  process.exit(2);
} finally {
  cleanup();
}
