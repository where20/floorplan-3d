import { createServer as createHttpServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ProjectStore } from './project-store.mjs';
import { loadPlansFromDir, listPlans, getPlan } from './plan-store.mjs';
import { challenges, isValidSnapshot, MATS, LIB, NOLABEL } from '@floorplan/design-domain';

const APP_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));   // apps/studio
const ROOT = resolve(APP_ROOT, '../../');                                    // workspace 根
const DATA_FILE = resolve(APP_ROOT, 'data/projects.json');
const PLANS_DIR = resolve(APP_ROOT, 'data/plans');
const MAX_BODY_BYTES = 4_000_000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};

// 静态资源根：/ → apps/studio，/pkg/ → packages/（让浏览器能直接 import design-domain 的 ES 模块）
const STATIC_ROOTS = [
  { prefix: '/pkg/', dir: resolve(ROOT, 'packages') },
  { prefix: '/', dir: APP_ROOT },
];

export async function createAppServer({ dataFile = DATA_FILE, plansDir = PLANS_DIR } = {}) {
  const store = await new ProjectStore(dataFile).init();
  /* 启动即注册 data/plans/*.json 户型；单个文件出错只跳过，不影响服务启动 */
  const { loaded, skipped } = await loadPlansFromDir(plansDir);
  if (loaded.length) console.log(`plans: loaded ${loaded.join(', ')} from ${plansDir}`);
  for (const s of skipped) console.warn(`plans: skipped ${s.file} — ${s.error}`);
  return createHttpServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return await handleApi(request, response, url, store);
      return await serveStatic(response, url.pathname);
    } catch (error) {
      console.error(error);
      const status = error.statusCode ?? 500;
      sendJson(response, status, {
        error: status >= 500 ? 'internal_error' : 'invalid_request',
        message: status >= 500 ? '服务器处理请求失败' : error.message,
      });
    }
  });
}

async function handleApi(request, response, url, store) {
  const { method = 'GET' } = request;

  if (url.pathname === '/api/health' && method === 'GET') {
    return sendJson(response, 200, { ok: true, service: 'floorplan-studio', plans: listPlans().length });
  }
  if (url.pathname === '/api/challenges' && method === 'GET') return sendJson(response, 200, { challenges });

  // ---- 户型 / 家具库：让「新增户型」「新增家具」不需要改客户端代码 ----
  if (url.pathname === '/api/plans' && method === 'GET') return sendJson(response, 200, { plans: listPlans(), source: { builtin: 'packages/design-domain', json: 'apps/studio/data/plans' } });
  const planMatch = url.pathname.match(/^\/api\/plans\/([a-z0-9-]+)$/i);
  if (planMatch && method === 'GET') {
    const plan = getPlan(planMatch[1]);
    if (!plan) return sendJson(response, 404, { error: 'not_found' });
    const { meta, ...geometry } = plan;
    return sendJson(response, 200, { plan: { meta, ...geometry } });
  }
  if (url.pathname === '/api/library' && method === 'GET') {
    return sendJson(response, 200, { mats: MATS, library: LIB, nolabel: NOLABEL });
  }

  // ---- 方案 CRUD ----
  if (url.pathname === '/api/projects' && method === 'GET') return sendJson(response, 200, { projects: await store.list() });
  if (url.pathname === '/api/projects' && method === 'POST') {
    const body = await readJsonBody(request);
    validateSnapshot(body.snapshot);
    return sendJson(response, 201, { project: await store.create(body) });
  }

  const match = url.pathname.match(/^\/api\/projects\/([0-9a-f-]+)$/i);
  if (match) {
    const id = match[1];
    if (method === 'GET') {
      const project = await store.get(id);
      return project ? sendJson(response, 200, { project }) : sendJson(response, 404, { error: 'not_found' });
    }
    if (method === 'PUT') {
      const body = await readJsonBody(request);
      if (body.snapshot !== undefined) validateSnapshot(body.snapshot);
      const project = await store.update(id, body);
      return project ? sendJson(response, 200, { project }) : sendJson(response, 404, { error: 'not_found' });
    }
    if (method === 'DELETE') {
      return (await store.remove(id)) ? sendJson(response, 204) : sendJson(response, 404, { error: 'not_found' });
    }
  }
  return sendJson(response, 404, { error: 'not_found' });
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error('Payload too large');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    const error = new Error('Invalid JSON');
    error.statusCode = 400;
    throw error;
  }
}

function validateSnapshot(snapshot) {
  if (!isValidSnapshot(snapshot)) {
    const error = new Error('Invalid floor-plan snapshot');
    error.statusCode = 422;
    throw error;
  }
}

/* 即使路径落在静态根内，这些文件也不该对外暴露（包清单、锁文件、存档数据、点文件）。
 * new URL() 会把 .. 归一化掉，穿越本身已被下面的 root 校验挡住；这里是纵深防御。 */
const DENY_BASENAMES = new Set(['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'yarn.lock', 'package-lock.json', 'projects.json']);
const DENY_DIRS = new Set(['node_modules', '.git', '.workbuddy', '.env']);

async function serveStatic(response, pathname) {
  const requested = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  for (const { prefix, dir } of STATIC_ROOTS) {
    if (!requested.startsWith(prefix)) continue;
    const rel = requested.slice(prefix.length) || 'index.html';
    const filePath = resolve(dir, rel);
    // 目录穿越防护：必须落在该 root 内
    if (filePath !== dir && !filePath.startsWith(`${dir}${sep}`)) continue;

    const relPath = filePath.slice(dir.length + 1);
    const segments = relPath.split(sep);
    if (segments.some(s => DENY_DIRS.has(s)) || DENY_BASENAMES.has(segments.at(-1))) {
      response.writeHead(404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      response.end(JSON.stringify({ error: 'not_found' }));
      return;
    }

    try {
      if (!(await stat(filePath)).isFile()) throw Object.assign(new Error('Not found'), { code: 'ENOENT' });
      const body = await readFile(filePath);
      response.writeHead(200, { 'content-type': MIME[extname(filePath)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
      response.end(body);
      return;
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
  }
  return sendJson(response, 404, { error: 'not_found' });
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000);
  const server = await createAppServer();
  server.listen(port, '0.0.0.0', () => console.log(`Floorplan Studio → http://0.0.0.0:${port}`));
}
