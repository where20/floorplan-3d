#!/usr/bin/env node
/**
 * 家庭服务 —— 一个进程、一个端口，整个家都在里面
 *
 *   node apps/house/server.mjs
 *
 * 三个应用，一个端口：
 *   /            设计工作台（apps/studio）
 *   /house/      家庭看板（apps/dashboard 的独立版）
 *   /mcp         AI 接入层（apps/agent-server，17 个工具）
 *
 * 为什么要合起来：以前要开三个终端、记三个地址（工作台 3000、看板 7420、
 * 接入层又是另一个），改一个东西还要猜该重启谁。现在 `pnpm start` 一条命令，
 * 浏览器开一个地址，整个家都在那儿。
 *
 * 路由怎么分的：
 *   - 接入层的动态端点留在根路径（/plan.json、/events、/mcp、/api/<工具> …），
 *     因为看板页面用的是**绝对路径** fetch('/plan.json') / EventSource('/events')；
 *   - 看板的静态站挂在 /house/ 下，它的资源都是相对路径，挂在哪都认；
 *   - 剩下的全归工作台（/ 与它自己的 /api/*）。
 *   两边的 /api/* 没有重名：接入层只有工具名那一批，工作台的靠路径形状区分。
 *
 * 参数：
 *   --port <n>        端口，默认 3000
 *   --host <addr>     监听地址，默认 127.0.0.1（只给本机用）
 *   --home <file>     家（户型文件），默认 FLOORPLAN_LIVE_HOME 或 ~/.house3d/plan.json
 *   --site <dir>      看板静态站，默认 apps/dashboard/dist-demo
 *   --no-control      不允许 AI 开关设备
 *   --no-edit         不允许 AI 改户型
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createAppHandler } from '@floorplan/studio/src/server/server.mjs';
import { createAgentApp } from '@floorplan/agent-server/server.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');                 // monorepo 根
const STUDIO_ROOT = path.join(REPO, 'apps', 'studio');
const DASHBOARD_SITE = path.join(REPO, 'apps', 'dashboard', 'dist-demo');

/** 看板挂在哪个前缀下 */
export const HOUSE_PREFIX = '/house';

/* ---------- 参数 ---------- */

export function parseArgs(argv) {
  const out = {
    port: 3000,
    host: '127.0.0.1',
    home: defaultHomeFile(),
    site: DASHBOARD_SITE,
    dataFile: path.join(STUDIO_ROOT, 'data', 'projects.json'),
    plansDir: path.join(STUDIO_ROOT, 'data', 'plans'),
    control: true,
    edit: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--port') out.port = Number(next());
    else if (a === '--host') out.host = next();
    else if (a === '--home' || a === '--plan') out.home = path.resolve(next());
    else if (a === '--site') out.site = path.resolve(next());
    else if (a === '--data') out.dataFile = path.resolve(next());
    else if (a === '--plans') out.plansDir = path.resolve(next());
    else if (a === '--no-control') out.control = false;
    else if (a === '--no-edit') out.edit = false;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

/** 家在哪儿：环境变量优先，其次默认位置 */
export function defaultHomeFile(env = process.env) {
  const custom = env.FLOORPLAN_LIVE_HOME;
  if (custom && String(custom).trim()) return path.resolve(String(custom).trim());
  return path.join(os.homedir(), '.house3d', 'plan.json');
}

/* ---------- 组装 ---------- */

/**
 * 起一个「家庭服务」。
 *
 * @returns { server, base, home, close() }
 */
export async function createHouseServer({
  host = '127.0.0.1',
  port = 3000,
  home = defaultHomeFile(),
  site = DASHBOARD_SITE,
  dataFile = path.join(STUDIO_ROOT, 'data', 'projects.json'),
  plansDir = path.join(STUDIO_ROOT, 'data', 'plans'),
  control = true,
  edit = true,
} = {}) {
  if (!fs.existsSync(site)) {
    throw new Error(`看板静态站不存在：${site}\n先跑一次：pnpm --filter @floorplan/dashboard build:demo`);
  }

  /* 工作台与看板必须认的是**同一个家**：工作台通过环境变量找真实户型，
     接入层直接拿文件路径，两边对不上就会出现「工作台改的是 A、看板看的是 B」。 */
  process.env.FLOORPLAN_LIVE_HOME = home;

  /* 处理器要等接入层准备好（户型文件读进来了）才能用。
     端口是 0（让系统挑）时真实端口 listen 之后才知道，接入层拼动作链接要用它 ——
     所以顺序是：先 listen 拿到端口，再建接入层。 */
  let resolveReady;
  const readyPromise = new Promise((resolve) => { resolveReady = resolve; });

  const server = http.createServer(async (req, res) => {
    const ctx = await readyPromise;
    const pathname = new URL(req.url, `http://${req.headers.host || host}`).pathname;
    /* 接入层认领的路径归它，剩下的（工作台页面与它自己的 /api/*）归工作台 */
    if (ctx.agent.owns(pathname)) return ctx.agent.handler(req, res);
    return ctx.studio(req, res);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
  const realPort = server.address().port;

  let agent;
  try {
    const studio = await createAppHandler({ dataFile, plansDir, house: true });
    agent = await createAgentApp({
      plan: home, site, staticPrefix: HOUSE_PREFIX,
      host, port: realPort, control, edit,
    });
    resolveReady({ studio, agent });
  } catch (error) {
    await new Promise((resolve) => server.close(resolve));
    throw error;
  }

  const base = `http://${host}:${realPort}`;
  return {
    server,
    base,
    home,
    agent,
    close: async () => {
      agent.close();
      await new Promise((resolve) => {
        server.close(resolve);
        /* keep-alive 连接还挂着时 close() 会一直等 —— 测试里 fetch 留下的空闲
           连接就会卡住进程收尾，直接把它们断掉。 */
        server.closeAllConnections?.();
      });
    },
  };
}

/* ---------- 独立启动（CLI） ---------- */

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8')
      .replace(/^#!.*\n/, '').split('*/')[0].replace(/^\/\*\*?/, '').replace(/^ \* ?/gm, ''));
    process.exit(0);
  }

  let app;
  try {
    app = await createHouseServer(args);
  } catch (error) {
    console.error(`\n  起不来：${error.message}\n`);
    process.exit(2);
  }

  console.log('');
  console.log('  家庭服务 · 一个端口，整个家');
  console.log('  ─────────────────────────────────────────────');
  console.log(`  工作台   ${app.base}/`);
  console.log(`  看板     ${app.base}${HOUSE_PREFIX}/`);
  console.log(`  家       ${app.home}`);
  console.log('');
  console.log(`  MCP      ${app.base}/mcp        (Claude / ChatGPT / Cursor)`);
  console.log(`  HTTP     POST ${app.base}/api/<tool>`);
  console.log(`  工具清单 GET  ${app.base}/api/tools`);
  console.log(`  说明文档 GET  ${app.base}/guide`);
  console.log('');
  console.log(`  权限：改户型 ${args.edit ? '开' : '关'} · 开关设备 ${args.control ? '开' : '关'}`);
  console.log('  Ctrl+C 停止');
  console.log('');
  console.log(`LISTENING ${app.base}`);   // 给脚本读
}
