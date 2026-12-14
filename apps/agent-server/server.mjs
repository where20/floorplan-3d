#!/usr/bin/env node
/**
 * House 3D — 独立版 AI 接入层服务
 *
 * 让 AI（Claude / ChatGPT / Cursor / 任何能发 HTTP 请求的脚本）在**没有 Home Assistant**
 * 的情况下直接读改这个家的 3D 户型。
 *
 *   node apps/agent-server/server.mjs
 *
 * 它做三件事：
 *   1. 把 demo 静态站（apps/dashboard/dist-demo）当本地站点发出来，浏览器打开就能看 3D 家；
 *   2. 持有"户型"这个文件（默认 ~/.house3d/plan.json）——AI 的改动落在这里，页面读同一份；
 *   3. 对外暴露 AI 接口：MCP（POST /mcp）、HTTP（POST /api/<tool>）、动作链接（/do/...）。
 *
 * 工具本身**复用看板自己的实现**：apps/dashboard/src/agent/tools.js 的 createAgent。
 * 上游 House Control 的原生 Mac App 里还有另一半（AgentController.swift / AgentGateway.swift），
 * 这里用 Node 补上，行为与它一致。
 *
 * 参数：
 *   --port <n>        端口，默认 7419
 *   --host <addr>     监听地址，默认 127.0.0.1（只给本机用，别改成 0.0.0.0）
 *   --site <dir>      静态站目录，默认 apps/dashboard/dist-demo
 *   --plan <file>     户型文件，默认 ~/.house3d/plan.json
 *   --no-control      不允许 AI 开关设备（只读 + 改户型）
 *   --no-edit         不允许 AI 改户型
 */

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');           // monorepo 根
const APP = path.join(REPO, 'apps', 'dashboard');      // 看板应用

/* ---------- 参数 ---------- */

function parseArgs(argv) {
  const out = { port: 7419, host: '127.0.0.1', site: path.join(APP, 'dist-demo'),
    plan: path.join(os.homedir(), '.house3d', 'plan.json'), control: true, edit: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--port') out.port = Number(next());
    else if (a === '--host') out.host = next();
    else if (a === '--site') out.site = path.resolve(next());
    else if (a === '--plan') out.plan = path.resolve(next());
    else if (a === '--no-control') out.control = false;
    else if (a === '--no-edit') out.edit = false;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}
/* 这些在「家庭服务」里会被 createAgentApp() 覆盖（同一个进程里跑工作台 + 看板 + AI 接入层） */
let args = parseArgs(process.argv.slice(2));
if (args.help) {
  const header = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8')
    .replace(/^#!.*\n/, '')
    .split('*/')[0]
    .replace(/^\/\*\*?/, '')
    .replace(/^ \* ?/gm, '');
  console.log(header);
  process.exit(0);
}
let PERMISSIONS = { control: args.control, edit: args.edit };

// 端口可能是 0（让系统挑一个空闲的），真实地址在 listen 之后才知道
let BASE = `http://${args.host}:${args.port}`;

/* ---------- 浏览器垫片 ----------
 *
 * web/src 下的模块是为浏览器写的，但作者刻意把 plan-edit.js 写成"不碰页面，在 Node 下也能跑"。
 * 这里补上它们真正用到的那几个全局：location / window / localStorage / innerWidth。
 * 只补到能 import，不模拟 DOM。
 */

const memory = new Map();
const shimStorage = {
  getItem: (k) => (memory.has(String(k)) ? memory.get(String(k)) : null),
  setItem: (k, v) => { memory.set(String(k), String(v)); },
  removeItem: (k) => { memory.delete(String(k)); },
  clear: () => memory.clear(),
};
function installBrowserShim() {
  // Node 24 自带只读的 navigator / location 之类的全局，直接赋值会抛，
  // 所以统一用 defineProperty，并且失败就算了——用不到那个全局而已。
  const put = (name, value) => {
    try { Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }); }
    catch { /* 这个全局已经是只读的了，模块没用到它 */ }
  };
  put('localStorage', shimStorage);
  put('location', { search: '', href: 'http://127.0.0.1/', origin: 'http://127.0.0.1', pathname: '/' });
  put('innerWidth', 1440);
  put('innerHeight', 900);
  put('navigator', { userAgent: 'house3d-agent-server' });
  put('document', {
    documentElement: { classList: { add() {}, remove() {}, toggle() {} } },
    body: { classList: { add() {}, remove() {} } },
    querySelector: () => null,
    createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {} }),
    addEventListener() {},
  });
  put('window', globalThis);
  put('parent', globalThis);   // 不在 iframe 里，getHass() 会直接返回 null
}
installBrowserShim();

/* ---------- 作者自己的模块 ---------- */

/* 看板的源码在 Node 里也要能 import（工具层复用了它的户型编辑引擎），
   而那些模块 import 裸名 'three' —— Node 端没有 importmap，
   用共享建模层自带的解析钩子把它指到仓库里那一份 three（和浏览器同一个实例）。 */
const { registerThreeResolver } = await import('@floorplan/view3d-kit/three-resolver');
registerThreeResolver();

const { normalize } = await import(pathToFileURL(path.join(APP, 'src', 'config.js')));
const { createStore } = await import(pathToFileURL(path.join(APP, 'src', 'store.js')));
const { createAgent } = await import(pathToFileURL(path.join(APP, 'src', 'agent', 'tools.js')));

/* 设计工具层（@floorplan/agent-core）：把 design-domain 的规则包成工具，
 * 能直接作用于当前这套户型。设备工具归看板，设计工具归这里，两边并成一份工具清单。 */
const { DESIGN_TOOLS, runDesignTool } = await import('@floorplan/agent-core');

const DESIGN_TOOL_NAMES = new Set(DESIGN_TOOLS.map(t => t.name));

/* MCP 握手时给 AI 的补充说明：设计工具这一族怎么用 */
const DESIGN_INSTRUCTIONS = [
  '',
  'There are also design tools (design_*). They work on the floor plan itself, not on the devices:',
  'design_inspect checks the layout (overlaps, blocked doors, blocked windows, tight circulation) and scores it;',
  'design_autolayout furnishes the home from scratch by room type; design_fix moves the pieces that clash;',
  'design_style repaints everything in one style; design_schemes gives three different takes (storage / circulation / daylight);',
  'design_quote lists areas, materials and cost; design_shot_prompt writes the prompt for turning a 3D view into a realistic photo.',
  'The ones that change the plan (design_autolayout, design_fix, design_style, design_schemes with apply) rewrite the plan the page shows.',
].join('\n');

const STATE_KEY = 'house-control:state:v1';   // store.js 用的 localStorage 键

/* ---------- 户型文件 ---------- */

/* ⚠️ 这里**不要**用「自己写了几次」那种计数器来区分自己写的改动。
 *
 * 原来有个 selfWrites 计数：自己写完就记一笔，监听器看到事件就跳过。
 * 问题在不同平台上事件数不一样：
 *   Windows：写 tmp 再 rename → 'plan.json' 的事件来两次（多一次才没出事）
 *   Linux  ：写 tmp 再 rename → 'plan.json' 的事件只有一次
 * 于是 Linux 上（容器里）那唯一的一次被当成「自己写的」吞掉，
 * 工作台明明写回了、看板却不动。
 *
 * 现在不需要它了：自己写完立刻就把内存里的户型换掉并广播过了，
 * 监听器稍后触发时 reloadFromDisk() 会发现「文件内容跟内存里的一样」，
 * 直接返回 —— 内容比对既准又跟平台无关。 */

async function readPlanFile(file) {
  const text = await fsp.readFile(file, 'utf8');
  try {
    return JSON.parse(text);
  } catch (e) {
    // 跟 check_plan.py 一样：坏文件要说清楚是什么问题，不要甩一堆堆栈
    throw new Error(`户型文件不是合法 JSON：${file}\n  ${e.message}`);
  }
}
async function writePlanFile(file, plan) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  // 先写临时文件再改名：AI 写一半掉电也不会留下半个 JSON
  const tmp = `${file}.tmp`;
  await fsp.writeFile(tmp, `${JSON.stringify(plan, null, 2)}\n`, 'utf8');
  await fsp.rename(tmp, file);
  /* 自己写的这一次不用再走监听器：写完下面已经广播过了；
     监听器稍后触发时 reloadFromDisk() 会发现内容没变，直接返回。 */
}

async function seedPlan() {
  try { await fsp.access(args.plan); return; } catch { /* 没有就拿 demo 户型做底 */ }
  const src = path.join(args.site, 'plans', 'demo.json');
  try {
    await writePlanFile(args.plan, await readPlanFile(src));
    console.log(`户型文件不存在，已用 demo 户型初始化：${args.plan}`);
  } catch (e) {
    throw new Error(`找不到 demo 户型（${src}）。先跑一次：cd web && npm run build:demo\n${e.message}`);
  }
}

/* ---------- 设备状态（落在 localStorage 垫片里，定期存盘） ----------
 *
 * 状态文件跟着户型文件走：同一个目录下的 state.json。
 * ⚠️ 路径不能在模块顶层算 —— 顶层只知道默认路径，等「家庭服务」把真实路径
 * 传进来时已经晚了，状态会读错文件。所以改成函数，用的时候现算。 */

function stateFilePath() {
  return path.join(path.dirname(args.plan), 'state.json');
}

/** 把上次存下来的设备状态读回垫片（没有就从头开始） */
async function loadStateFile() {
  try {
    const saved = await fsp.readFile(stateFilePath(), 'utf8');
    memory.set(STATE_KEY, saved);
  } catch { /* 没有就从头开始 */ }
}

/** 状态文件被别的实例改了 → 读回来。
 *
 *  两个实例共用一个家目录时（Docker + 本机 node），一个改了灯，
 *  另一个也得看到 —— 否则两个看板上的灯不一样，又变成「不是同一个家」。
 *  读回来之后用 store.adopt() 套到活的状态上（adopt 不往设备发命令：
 *  改的那一边已经发过了）。 */
async function reloadStateFromDisk() {
  const before = memory.get(STATE_KEY);
  await loadStateFile();
  const after = memory.get(STATE_KEY);
  if (!after || after === before) return;
  console.log('  · 设备状态被外部修改，已重新载入');
  try {
    const s = JSON.parse(after);
    home?.store?.adopt?.({ lights: s.lights, acs: s.acs, scene: s.scene });
  } catch { /* 状态文件坏了就先用默认 */ }
}

/* ---------- Agent 宿主 ---------- */

let home = null;          // { raw, config, store, agent }
let previousPlan = null;  // 撤销用

function buildHome(raw) {
  const config = normalize(raw);
  const store = createStore(config);
  const agent = createAgent({
    store, config, raw,
    // 渲染是浏览器的事：页面开着时，服务端通过 SSE 请它画一张，再把 data URL 收回来。
    render: async (room) => {
      const r = await askPageToRender(room);
      return r?.data ? `data:${r.mimeType || 'image/png'};base64,${r.data}` : null;
    },
    onAction: ({ summary }) => { if (summary) console.log(`  · ${summary}`); },
  });
  return { raw, config, store, agent };
}

async function loadHome() {
  const raw = await readPlanFile(args.plan);
  home = buildHome(raw);
}

/* ---------- SSE：把改动推给打开着的页面 ---------- */

const sseClients = new Set();
function broadcast(event) {
  const line = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of sseClients) { try { res.write(line); } catch { sseClients.delete(res); } }
}

const pendingRenders = new Map();   // id -> { resolve, timer }
let renderSeq = 0;
function askPageToRender(room) {
  return new Promise((resolve) => {
    const id = `r${++renderSeq}`;
    const timer = setTimeout(() => { pendingRenders.delete(id); resolve(null); }, 15000);
    pendingRenders.set(id, { resolve, timer });
    broadcast({ type: 'render', id, room: room || null });
  });
}

/* 户型文件准备好之后才建 agent：render 用到的 pendingRenders 必须已经就位。
 * 放在 createAgentApp() 里：直接 `node server.mjs` 时它会调一次，
 * 被「家庭服务」import 时则由那边决定什么时候起。
 * 失败就往上抛：独立运行时由 CLI 兜住（打印人话 + 退出码），
 * 被内嵌时不能 process.exit —— 那会把整个家庭服务一起带走。 */
async function startAgent() {
  await seedPlan();
  await loadHome();
  await loadStateFile();
  watchPlanFile();
}

/* ---------- 户型文件被外部改了 → 重新载入并广播 ----------
 *
 * 谁会从外面改这个文件？设计工作台的「写回真实家庭」—— 人在工作台里改完方案，
 * 一键写回这个 JSON。这里盯着文件，内容真的变了就重新载入并广播，
 * 打开着的看板页面（demo 页收到 plan 事件会 reload）于是立刻看到新家。
 *
 * 两个坑：
 *   - 监听**目录**而不是文件：写文件是「临时文件 + rename」，文件被替换后
 *     盯着文件本身的监听器就失效了。
 *   - 自己写的算一次（selfWrites）：AI 自己改户型时已经广播过一次，
 *     不跳过就会让页面收到两遍同样的户型。
 */
let reloadTimer = null;
let planWatcher = null;

async function reloadFromDisk() {
  try {
    const raw = await readPlanFile(args.plan);
    if (JSON.stringify(raw) === JSON.stringify(home.raw)) return;   // 没实质变化，不折腾页面
    home = buildHome(raw);
    broadcast({ type: 'plan', plan: raw });
    console.log('  · 户型文件被外部修改，已重新载入并推给页面');
  } catch (e) {
    console.error('  · 重新载入户型失败：', e.message);
  }
}

function watchPlanFile() {
  const dir = path.dirname(args.plan);
  const name = path.basename(args.plan);
  const stateName = path.basename(stateFilePath());
  try {
    const watcher = fs.watch(dir, (event, filename) => {
      if (!filename) return;
      /* 设备状态文件：别的实例改了灯，这里读回来 */
      if (filename === stateName) {
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => { reloadTimer = null; reloadStateFromDisk(); }, 200);
        return;
      }
      if (filename !== name) return;          // 临时文件、别的文件：不管
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => { reloadTimer = null; reloadFromDisk(); }, 200);
    });
    watcher.unref?.();
    watcher.on('error', () => { /* 目录没了就算了，服务本身还能用 */ });
    planWatcher = watcher;
  } catch (e) {
    console.log('  · 监听户型文件失败（外部改动不会自动同步）：', e.message);
  }
  startPlanPoll();
}

/* ---------- 轮询兜底 ----------
 *
 * fs.watch 靠的是 inotify（Linux）/ ReadDirectoryChangesW（Windows）。
 * 「家文件放在宿主机目录、再挂进容器」这种用法下，Docker Desktop 的文件共享层
 * **不给容器里的 inotify 发通知** —— 宿主机那边改了，容器里的看板纹丝不动。
 *
 * 所以额外每 1 秒 stat 一次：mtime 或大小变了就重新载入。
 * 一次 stat 的代价可以忽略，换来「两个实例共用一个家文件」也不会漏更新。 */
let planPollTimer = null;
let lastPlanStamp = '';
let lastStateStamp = '';

function planStamp() {
  try {
    const st = fs.statSync(args.plan);
    return `${st.mtimeMs}:${st.size}`;
  } catch { return ''; }        // 文件还没生成
}

function stateStamp() {
  try {
    const st = fs.statSync(stateFilePath());
    return `${st.mtimeMs}:${st.size}`;
  } catch { return ''; }
}

function startPlanPoll() {
  if (planPollTimer) return;
  lastPlanStamp = planStamp();
  lastStateStamp = stateStamp();
  planPollTimer = setInterval(() => {
    const now = planStamp();
    if (now && now !== lastPlanStamp) {
      lastPlanStamp = now;
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => { reloadTimer = null; reloadFromDisk(); }, 150);
    }
    const s = stateStamp();
    if (s && s !== lastStateStamp) {
      lastStateStamp = s;
      reloadStateFromDisk();
    }
  }, 1000);
  planPollTimer.unref?.();
}

function deviceState() {
  const s = home.store.state;
  return { lights: s.lights, acs: s.acs, scene: s.scene };
}

let lastStateJson = '';
let lastWrittenStateJson = '';
let stateTimer = null;
function startStateTimer() {
  if (stateTimer) return;
  stateTimer = setInterval(() => {
    // 设备状态存盘 + 推给页面
    let json = memory.get(STATE_KEY);
    if (json === undefined) {
      /* 还没有状态文件：先把当前状态写出来。
         两个实例共用一个家目录时（Docker + 本机 node），状态文件从一开始就在，
         才有得共享 —— 不然谁先动手谁说了算。 */
      json = JSON.stringify({ home: home?.config?.name ?? '', ...deviceState() });
      memory.set(STATE_KEY, json);
    }
    /* 存盘只在内容真的变了时写：
       两个实例共用一个家目录时（Docker + 本机 node），无条件写会互相覆盖
       对方刚写进去的状态 —— 变成「谁后写谁赢」。 */
    if (json !== undefined && json !== lastWrittenStateJson) {
      lastWrittenStateJson = json;
      try { fs.writeFileSync(stateFilePath(), json, 'utf8'); } catch { /* 忽略 */ }
    }
    const now = JSON.stringify(deviceState());
    if (now !== lastStateJson) { lastStateJson = now; broadcast({ type: 'state', state: deviceState() }); }
  }, 2000);
  stateTimer.unref?.();
}

/* ---------- 工具清单（设备工具 + 设计工具） ---------- */

/** 设计工具里的「改动户型」那几件，受 --no-edit 权限约束 */
function designTools(permissions = PERMISSIONS) {
  return DESIGN_TOOLS
    .filter((t) => t.group === 'read' || permissions?.edit !== false)
    .map(({ name, title, description, inputSchema, annotations }) => ({
      name, title, description, inputSchema, annotations,
    }));
}

async function listTools(permissions = PERMISSIONS) {
  const { tools } = await home.agent.handle({ op: 'tools', permissions });
  return [...tools, ...designTools(permissions)];
}

/* ---------- 调用工具 ---------- */

/** 设计工具：作用于当前这套户型；改了户型就写回文件并推给页面 */
async function callDesignTool(name, argsObj) {
  try {
    const out = await runDesignTool(name, argsObj || {}, { home: home.raw });
    if (out.home) {
      previousPlan = home.raw;
      await writePlanFile(args.plan, out.home);
      home = buildHome(out.home);              // 之后的调用看到新户型
      broadcast({ type: 'plan', plan: out.home });
      console.log('  · 户型已写入', args.plan);
    }
    const result = {
      content: [{ type: 'text', text: out.text }],
      isError: false,
      summary: `设计工具 ${name}`,
    };
    if (out.data) result.structuredContent = out.data;
    return result;
  } catch (error) {
    console.error(error);
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
      summary: `设计工具 ${name} 失败`,
    };
  }
}

async function callTool(tool, argsObj, client) {
  const base = BASE;
  if (DESIGN_TOOL_NAMES.has(tool)) {
    if (PERMISSIONS.edit === false) {
      const t = DESIGN_TOOLS.find(x => x.name === tool);
      if (t && t.group === 'edit') {
        return {
          content: [{ type: 'text', text: 'Error: 房主没有允许通过这个链接改户型。' }],
          isError: true,
        };
      }
    }
    return callDesignTool(tool, argsObj);
  }
  const result = await home.agent.handle({
    op: 'call', tool, arguments: argsObj || {}, permissions: PERMISSIONS, base, client: client || null,
  });
  if (result.savePlan) {
    previousPlan = home.raw;
    await writePlanFile(args.plan, result.savePlan);
    home = buildHome(result.savePlan);       // 之后的调用看到新户型
    broadcast({ type: 'plan', plan: result.savePlan });
    console.log('  · 户型已写入', args.plan);
  }
  if (result.undo) {
    if (!previousPlan) return { content: [{ type: 'text', text: 'Error: 没有可撤销的改动。' }], isError: true };
    await writePlanFile(args.plan, previousPlan);
    home = buildHome(previousPlan);
    broadcast({ type: 'plan', plan: previousPlan });
    console.log('  · 已撤销上一次改动');
  }
  return result;
}

/* ---------- HTTP ---------- */

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.map': 'application/json', '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, code, obj, sessionId) {
  const body = JSON.stringify(obj);
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  };
  if (sessionId) headers['Mcp-Session-Id'] = sessionId;
  res.writeHead(code, headers);
  res.end(body);
}
function sendText(res, code, text, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(text), 'Cache-Control': 'no-store' });
  res.end(text);
}
async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  if (!chunks.length) return null;
  const text = Buffer.concat(chunks).toString('utf8');
  try { return JSON.parse(text); } catch { throw new Error('请求体不是合法 JSON'); }
}

async function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0]);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.join(args.site, path.normalize(rel).replace(/^([/\\])+/, ''));
  if (!file.startsWith(args.site)) { sendText(res, 403, 'Forbidden'); return; }
  try {
    const stat = await fsp.stat(file);
    if (stat.isDirectory()) return serveStatic(req, res, path.posix.join(rel, 'index.html'));
    const body = await fsp.readFile(file);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    sendText(res, 404, 'Not found');
  }
}

/* ---------- MCP（Streamable HTTP，JSON-RPC 2.0） ---------- */

const MCP_VERSION = '2025-06-18';

// 部分 MCP 客户端在 initialize 之后会带上 Mcp-Session-Id，这个服务本身是无状态的，
// 但照着回一个，兼容性更好。
const sessions = new Set();
function newSessionId() {
  const id = (globalThis.crypto?.randomUUID?.() || `s${Date.now()}${Math.random().toString(16).slice(2)}`);
  sessions.add(id);
  return id;
}

function toMcpTool(t) {
  return { name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema, annotations: t.annotations };
}

async function mcpDispatch(body) {
  const { id, method, params } = body || {};
  const reply = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

  switch (method) {
    case 'initialize': {
      const version = params?.protocolVersion && typeof params.protocolVersion === 'string' ? params.protocolVersion : MCP_VERSION;
      return reply({
        protocolVersion: version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'house3d', version: '1.0.0', title: 'House 3D' },
        instructions: (await home.agent.handle({ op: 'instructions', permissions: PERMISSIONS })).text + DESIGN_INSTRUCTIONS,
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list': {
      const tools = await listTools();
      return reply({ tools: tools.map(toMcpTool) });
    }
    case 'tools/call': {
      const result = await callTool(params?.name, params?.arguments, params?._meta?.client);
      return reply({
        content: result.content,
        isError: Boolean(result.isError),
        ...(result.structuredContent ? { structuredContent: result.structuredContent } : {}),
      });
    }
    default:
      if (typeof method === 'string' && method.startsWith('notifications/')) return null; // 通知：没有 id
      return fail(-32601, `Unknown method ${method}`);
  }
}

/* ---------- 主处理 ---------- */

/** 看板的静态站在「家庭服务」里挂在 /house/ 下（动态端点仍在根，因为看板页面
 *  用的是绝对路径 fetch('/plan.json') / EventSource('/events')）。 */
let staticPrefix = '';

const handler = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const p = url.pathname;
  const base = BASE;

  try {
    /* --- SSE --- */
    if (p === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ type: 'hello', plan: home.raw })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    /* --- 页面回传渲染结果 --- */
    if (p === '/render-result' && req.method === 'POST') {
      const body = await readBody(req);
      const pending = pendingRenders.get(body?.id);
      if (pending) { clearTimeout(pending.timer); pendingRenders.delete(body.id); pending.resolve(body); }
      return sendJson(res, 200, { ok: true });
    }

    /* --- 户型：页面读它、AI 写它 --- */
    if (p === '/plan/reset' && req.method === 'POST') {
      const demo = await readPlanFile(path.join(args.site, 'plans', 'demo.json'));
      previousPlan = home.raw;
      await writePlanFile(args.plan, demo);
      home = buildHome(demo);
      broadcast({ type: 'plan', plan: demo });
      return sendJson(res, 200, { ok: true });
    }
    if (p === '/plan.json') {
      if (req.method === 'POST') {
        const body = await readBody(req);
        const plan = body?.plan || body;
        previousPlan = home.raw;
        await writePlanFile(args.plan, plan);
        home = buildHome(plan);
        broadcast({ type: 'plan', plan });
        return sendJson(res, 200, { ok: true });
      }
      return sendJson(res, 200, home.raw);
    }

    /* --- 设备状态快照 --- */
    if (p === '/state') return sendJson(res, 200, deviceState());

    /* --- HTTP 工具接口 --- */
    if (p === '/api/tools' && req.method === 'GET') {
      return sendJson(res, 200, { tools: await listTools() });
    }
    if (p.startsWith('/api/') && req.method === 'POST') {
      const tool = p.slice('/api/'.length);
      const body = await readBody(req);
      const result = await callTool(tool, body, url.searchParams.get('client'));
      return sendJson(res, 200, result);
    }

    /* --- MCP --- */
    if (p === '/mcp' && req.method === 'POST') {
      const body = await readBody(req);
      const out = await mcpDispatch(body);
      const sid = body?.method === 'initialize' ? newSessionId() : req.headers['mcp-session-id'];
      if (!out) {   // 通知：没有 id，答 202
        res.writeHead(202, sid ? { 'Mcp-Session-Id': sid } : {});
        return res.end();
      }
      if (out.error) return sendJson(res, 200, out, sid);
      return sendJson(res, 200, out, sid);
    }
    if (p === '/mcp' && req.method === 'DELETE') {
      const sid = req.headers['mcp-session-id'];
      if (sid) sessions.delete(sid);
      res.writeHead(204);
      return res.end();
    }
    if (p === '/mcp' && req.method === 'GET') {
      // 只读端点：本服务不通过 SSE 推事件，告知客户端用 POST
      return sendJson(res, 405, { error: 'Use POST for this server (no server-initiated stream).' });
    }

    /* --- 说明文档 --- */
    if (p === '/guide' || p === '/guide.md') {
      const { text } = await home.agent.handle({ op: 'guide', base, permissions: PERMISSIONS });
      const design = designTools();
      const section = [
        '', '## 设计工具（改户型）', '',
        '这一族工具动的是户型本身 —— 房间、墙、门窗与家具的布置，不是设备。',
        '体检、布置、修复、换风格、三套方案、清单报价、机位提示词。',
        '',
        ...design.map(t => `- \`${t.name}\` —— ${t.description}`),
        '',
        `全部工具：${(await listTools()).map(t => t.name).join(', ')}。`,
      ].join('\n');
      return sendText(res, 200, text + section, 'text/markdown; charset=utf-8');
    }
    if (p === '/instructions') {
      const { text } = await home.agent.handle({ op: 'instructions', permissions: PERMISSIONS });
      return sendText(res, 200, text);
    }
    if (p === '/openapi.json') {
      const tools = await listTools();
      const paths = {};
      for (const t of tools) {
        paths[`/api/${t.name}`] = { post: { summary: t.title, description: t.description, requestBody: { required: true, content: { 'application/json': { schema: t.inputSchema } } }, responses: { 200: { description: t.description } } } };
      }
      paths['/api/tools'] = { get: { summary: 'All tools with their JSON schemas', responses: { 200: { description: 'ok' } } } };
      paths['/plan.json'] = { get: { summary: 'The floor plan as JSON', responses: { 200: { description: 'ok' } } } };
      return sendJson(res, 200, {
        openapi: '3.1.0', info: { title: 'House 3D', version: '1.0.0', description: 'Read and change the 3D floor plan of this home.' },
        paths,
      });
    }

    /* --- 动作链接：只能打开链接的聊天助手也能用 --- */
    if (p.startsWith('/do/')) {
      const parts = p.slice('/do/'.length).split('/').filter(Boolean).map(decodeURIComponent);
      const result = await home.agent.handle({ op: 'link', path: parts, base, permissions: PERMISSIONS, client: url.searchParams.get('client') });
      const code = result.ok === false ? (result.status || 400) : 200;
      return sendText(res, code, result.text || '', 'text/plain; charset=utf-8');
    }

    /* --- 静态站 --- */
    if (staticPrefix && (p === staticPrefix || p.startsWith(`${staticPrefix}/`))) {
      const rest = p.slice(staticPrefix.length) || '/';
      return serveStatic(req, res, rest);
    }
    return serveStatic(req, res, p);
  } catch (e) {
    console.error(e);
    return sendJson(res, 500, { error: e.message });
  }
};

/* ---------- 组装成一个可复用的应用 ---------- */

/**
 * 造出「AI 接入层 + 看板静态站」这一半。
 *
 * 为什么拆出来：工作台（apps/studio）要把看板和这 17 个工具**收进同一个端口**，
 * 让整个家只跑一个服务。拆成函数，两个应用就能在同一个进程里各管一段路由。
 *
 * @param plan  户型文件（写回与读取都以它为准）
 * @param site  看板静态站目录（dist-demo）
 * @param staticPrefix  看板挂在哪个前缀下（'' = 根，独立运行时用它）
 */
export async function createAgentApp({ plan, site, staticPrefix: prefix = '', host, port, control, edit } = {}) {
  /* 只覆盖给了值的字段：命令行解析出来的 --port 0（让系统挑端口）不能被默认值顶掉 */
  args = { ...args, plan: plan ?? args.plan, site: site ?? args.site };
  if (host !== undefined) args.host = host;
  if (port !== undefined) args.port = port;
  if (control !== undefined) args.control = control;
  if (edit !== undefined) args.edit = edit;
  PERMISSIONS = { control: args.control, edit: args.edit };
  BASE = `http://${args.host}:${args.port}`;
  staticPrefix = prefix;

  if (!fs.existsSync(args.site)) {
    throw new Error(`静态站不存在：${args.site}\n先跑一次：pnpm --filter @floorplan/dashboard build:demo`);
  }

  await startAgent();
  startStateTimer();

  const server = http.createServer(handler);
  return {
    server,
    handler,
    /** 供「家庭服务」判断某个请求归不归这一半管 */
    owns: (pathname) => pathname === '/plan.json' || pathname === '/plan/reset'
      || pathname === '/events' || pathname === '/render-result' || pathname === '/state'
      || pathname === '/mcp' || pathname === '/guide' || pathname === '/guide.md'
      || pathname === '/instructions' || pathname === '/openapi.json'
      || pathname.startsWith('/do/')
      || pathname === '/api/tools'
      || (pathname.startsWith('/api/') && TOOL_NAMES.has(pathname.slice('/api/'.length)))
      || (prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))),
    close: () => {
      clearInterval(stateTimer); stateTimer = null;
      /* 监听器也要关：Windows 上盯着一个被删掉的目录，那个读请求永远不返回，
         进程就再也退不出去了（测试里表现为「跑完不结束」）。 */
      try { planWatcher?.close(); } catch { /* 已经关了 */ }
      planWatcher = null;
    },
  };
}

/** 工具名清单：给「家庭服务」分流用（studio 也有 /api/*，靠名单区分） */
const TOOL_NAMES = new Set([
  'get_home', 'set_lights', 'set_air_conditioners', 'activate_scene',
  'get_floor_plan', 'edit_floor_plan', 'replace_floor_plan', 'undo_floor_plan_edit', 'render_home',
  'design_inspect', 'design_autolayout', 'design_fix', 'design_style',
  'design_schemes', 'design_quote', 'design_shot_prompt', 'design_styles',
]);

/* ---------- 独立启动（CLI） ---------- */

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let app;
  try {
    app = await createAgentApp({});
  } catch (e) {
    console.error(`\n  起不来：${e.message}\n`);
    process.exit(2);
  }
  app.server.listen(args.port, args.host, () => {
    BASE = `http://${args.host}:${app.server.address().port}`;
    const base = BASE;
    console.log('');
    console.log('  House 3D · 独立版 AI 接入层');
    console.log('  ─────────────────────────────────────────────');
    console.log(`  站点     ${base}/`);
    console.log(`  户型文件 ${args.plan}`);
    console.log('');
    console.log(`  MCP      ${base}/mcp        (Claude / ChatGPT / Cursor)`);
    console.log(`  HTTP     POST ${base}/api/<tool>`);
    console.log(`  工具清单 GET  ${base}/api/tools`);
    console.log(`  说明文档 GET  ${base}/guide`);
    console.log('');
    console.log(`  权限：改户型 ${PERMISSIONS.edit ? '开' : '关'} · 开关设备 ${PERMISSIONS.control ? '开' : '关'}`);
    console.log('  Ctrl+C 停止');
    console.log('');
    console.log(`LISTENING ${base}`);   // 给脚本读：端口可能是 0（系统挑的）
  });
}
