import { resolveArchitecture } from '@floorplan/design-domain/architecture';
import { createServer as createHttpServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ProjectStore } from './project-store.mjs';
import { loadPlansFromDir, listPlans, getPlan } from './plan-store.mjs';
import { readVisionConfig, publicVisionStatus, requestVision } from './vision.mjs';
import { readImageConfig, publicImageStatus, requestImage } from './imagegen.mjs';
import { readLiveHome, writeLiveHome, liveHomePath } from './live-home.mjs';
import {
  challenges, isValidSnapshot, MATS, LIB, NOLABEL, DEFAULT_PLAN_ID,
  listStyles, getStyle, inspectPlan, applyStyle, autoLayout, fixIssues,
  buildPlanFromSpec, planSummary, buildSchemes, shotPrompt,
  buildSchedule, scheduleToMarkdown, scheduleToCsv,
  buildShareBundle,
} from '@floorplan/design-domain';

const APP_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));   // apps/studio
const ROOT = resolve(APP_ROOT, '../../');                                    // workspace 根
const DATA_FILE = resolve(APP_ROOT, 'data/projects.json');
const PLANS_DIR = resolve(APP_ROOT, 'data/plans');
/* 请求体上限。
 * 默认 4MB：普通 JSON（快照、玩法请求）用这个就够。
 * 图片端点（/api/vision 与 /api/image）必须放宽 —— 它们要收 dataURL，
 * 8MB 字符 ≈ 6MB 二进制，卡在 4MB 的话图片永远传不进来，
 * 上限卡在正文而不是图片上。 */
const MAX_BODY_BYTES = 4_000_000;
const MAX_IMAGE_BODY_BYTES = 12_000_000;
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

/**
 * 请求处理器（不绑端口）。
 *
 * 为什么要单独拆出来：「家庭服务」（apps/house）要把工作台、看板、AI 接入层
 * 收进**同一个端口**，于是需要一个能被别人调用的请求处理器 ——
 * createAppServer() 只是它的薄包装。
 */
export async function createAppHandler({ dataFile = DATA_FILE, plansDir = PLANS_DIR, house = false } = {}) {
  const store = await new ProjectStore(dataFile).init();
  /* 启动即注册 data/plans/*.json 户型；单个文件出错只跳过，不影响服务启动 */
  const { loaded, skipped } = await loadPlansFromDir(plansDir);
  if (loaded.length) console.log(`plans: loaded ${loaded.join(', ')} from ${plansDir}`);
  for (const s of skipped) console.warn(`plans: skipped ${s.file} — ${s.error}`);
  return async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return await handleApi(request, response, url, store, { house });
      return await serveStatic(response, url.pathname);
    } catch (error) {
      const status = error.statusCode ?? 500;
      /* 4xx 是调用方入参问题（未知 action / 风格 / 户型），不该刷服务端错误栈。
       * 上游服务（视觉模型）的错误带 exposeMessage：原因对排障有用，但仍不打栈。 */
      const expose = Boolean(error.exposeMessage);
      if (status >= 500 && !expose) console.error(error);
      sendJson(response, status, {
        error: status >= 500 ? (expose ? 'upstream_error' : 'internal_error') : 'invalid_request',
        message: status >= 500 && !expose ? '服务器处理请求失败' : error.message,
      });
    }
  };
}

/** 独立运行工作台时的 http.Server */
export async function createAppServer(options = {}) {
  return createHttpServer(await createAppHandler(options));
}

async function handleApi(request, response, url, store, context = {}) {
  const { method = 'GET' } = request;

  /* house=true 表示「家庭服务」把看板也挂上来了（/house/），
     工作台据此显示「看板」入口 —— 单独跑工作台时那个地址是不存在的。 */
  if (url.pathname === '/api/health' && method === 'GET') {
    return sendJson(response, 200, { ok: true, service: 'floorplan-studio', plans: listPlans().length, house: Boolean(context.house) });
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

  /* ---- 真实家庭：家庭看板那个家（户型 + 设备状态），转成设计层给工作台用 ----
   * 走 plan-bridge 转换，与看板、工作台、Agent 共用同一份换算。 */
  if (url.pathname === '/api/live-home' && method === 'GET') {
    const result = await readLiveHome();
    return sendJson(response, result.ok ? 200 : 404, result);
  }
  if (url.pathname === '/api/live-home/path' && method === 'GET') {
    return sendJson(response, 200, { path: liveHomePath() });
  }
  /* ---- 写回：把工作台里的设计变回真实家庭模型，写进那个文件 ----
   * 看板那边（agent-server）盯着这个文件，内容变了就重新载入并推给页面，
   * 于是打开着的看板会立刻看到新家。 */
  if (url.pathname === '/api/live-home' && method === 'POST') {
    const body = await readJsonBody(request);
    const result = await writeLiveHome({ plan: body?.plan, state: body?.state });
    return sendJson(response, result.ok ? 200 : 400, result);
  }

  /* ---- 可选 AI 精修（默认关闭，密钥只在服务端） ------------------------
   * 前端先问 /api/vision/status：没配 key 就不显示按钮，自动识图仍离线可用。
   * 配了才走 /api/vision，把图片交给 OpenAI 兼容的视觉模型换一份 spec。
   *   GET  /api/vision/status → { configured, provider, label, model, hint }
   *   POST /api/vision {image, width, height, totalWidthM} → { spec, provider, model }
   * -------------------------------------------------------------------- */
  if (url.pathname === '/api/vision/status' && method === 'GET') {
    return sendJson(response, 200, publicVisionStatus(readVisionConfig()));
  }
  if (url.pathname === '/api/vision' && method === 'POST') {
    const config = readVisionConfig();
    if (!config.configured) {
      /* 未配置不是内部错误，把「该设哪个环境变量」如实回给前端 */
      const error = apiError(publicVisionStatus(config).hint, 503);
      error.exposeMessage = true;
      throw error;
    }
    const body = await readJsonBody(request, MAX_IMAGE_BODY_BYTES);
    const spec = await requestVision({
      config,
      image: body.image,
      width: Number(body.width),
      height: Number(body.height),
      totalWidthM: Number(body.totalWidthM) || 8,
    });
    return sendJson(response, 200, { spec, provider: config.provider, model: config.model });
  }

  /* ---- 可选「一键生成写实效果图」（默认关闭，密钥只在服务端） ----------
   * 把「3D 定格 + 逐件家具提示词 → 写实效果图」这最后一公里接上：
   * 不用再复制提示词、切网站、粘贴、等生成、手动传回来。
   *   GET  /api/image/status → { configured, provider, label, model, hint }
   *   POST /api/image {prompt, reference?, aspectRatio?, n?} → { images:[dataURL] }
   * reference 给了就是图生图：3D 定格当参考图，构图能对齐原图。
   * -------------------------------------------------------------------- */
  if (url.pathname === '/api/image/status' && method === 'GET') {
    return sendJson(response, 200, publicImageStatus(readImageConfig()));
  }
  if (url.pathname === '/api/image' && method === 'POST') {
    const config = readImageConfig();
    if (!config.configured) {
      const error = apiError(publicImageStatus(config).hint, 503);
      error.exposeMessage = true;
      throw error;
    }
    const body = await readJsonBody(request, MAX_IMAGE_BODY_BYTES);
    const result = await requestImage({
      config,
      prompt: body.prompt,
      reference: body.reference ?? null,
      aspectRatio: body.aspectRatio ?? '2:1',
      n: Number(body.n) || 1,
    });
    /* 统一成 dataURL 回给浏览器：有的上游给 url（24 小时过期）、有的给 b64_json，
     * 前端不该为两种形态写两套逻辑。 */
    const images = [];
    for (const img of result.images) {
      if (img.base64) {
        images.push({ dataUrl: `data:image/png;base64,${img.base64}`, size: img.size, revisedPrompt: img.revisedPrompt });
      } else if (img.url) {
        const fetched = await fetchImageAsDataUrl(img.url);
        if (fetched) images.push({ dataUrl: fetched, size: img.size, revisedPrompt: img.revisedPrompt });
      }
    }
    if (!images.length) throw apiError('生图服务返回了图片，但都取不回来，请重试', 502);
    return sendJson(response, 200, {
      images,
      failures: result.failures,
      provider: config.provider,
      model: config.model,
    });
  }

  /* ---- 设计玩法 API --------------------------------------------------
   * 与浏览器编辑器共用 packages/design-domain/src/play.mjs 的纯函数。
   * Agent / Skill 不必打开浏览器，POST 一个 state 就能体检、换风格、
   * 自动布置或一键修复；产出的 state 可直接经「导入方案」回到编辑器。
   *   GET  /api/play/styles                    → 9 套风格元数据
   *   POST /api/play  {action, state, planId, styleId, spec, pose}
   *        inspect / style / auto / fix / report / from-spec / schemes / shot-prompt
   *   from-spec 不需要已注册的户型：由图片描框 spec 现算户型 + 自动布置，
   *   返回的 bundle 可被编辑器「导入方案」直接打开（与浏览器工作台同源）。
   * -------------------------------------------------------------------- */
  if (url.pathname === '/api/play/styles' && method === 'GET') {
    return sendJson(response, 200, { styles: listStyles() });
  }
  if (url.pathname === '/api/play' && method === 'POST') {
    const body = await readJsonBody(request);
    if (body.action === 'from-spec') {
      let definition;
      try { definition = buildPlanFromSpec(body.spec); }
      catch (error) { throw apiError(`invalid spec: ${error.message}`); }
      const styleId = body.styleId ?? null;
      if (styleId && !getStyle(styleId)) throw apiError(`unknown style: ${styleId}`, 400);
      const furnished = autoLayout(definition, { styleId });
      return sendJson(response, 200, {
        plan: definition,
        summary: planSummary(definition),
        state: furnished,
        report: inspectPlan({ state: furnished, plan: definition }),
        bundle: { __plan: body.spec, snapshot: furnished, backdrop: body.backdrop ?? null },
      });
    }
    const planId = body.planId ?? body.state?.planId ?? DEFAULT_PLAN_ID;
    const originalPlan = getPlan(planId);
    const plan = originalPlan && resolveArchitecture(originalPlan, body.state);
    if (!plan) throw apiError(`unknown plan: ${planId}`, 404);
    if (['inspect', 'fix', 'style', 'report'].includes(body.action)) validateSnapshot(body.state);
    /* schedule 的 state 可选：不传就按当前户型自动布置一份再出清单。 */
    if (body.action === 'schedule' && body.state !== undefined) validateSnapshot(body.state);
    if (body.styleId && !getStyle(body.styleId)) throw apiError(`unknown style: ${body.styleId}`);

    switch (body.action) {
      case 'inspect':
        return sendJson(response, 200, { report: inspectPlan({ state: body.state, plan }) });
      case 'style':
        return sendJson(response, 200, { state: applyStyle(body.state, body.styleId) });
      case 'auto':
        return sendJson(response, 200, { state: autoLayout(plan, { styleId: body.styleId ?? null }) });
      /* 三套差异方案：A 收纳 / B 动线 / C 采光。
       * 返回完整 state，Agent 可以直接取其中一套落库或继续体检。 */
      case 'schemes':
        return sendJson(response, 200, {
          schemes: buildSchemes(plan, { styleId: body.styleId ?? null, only: body.only ?? null })
            .map(s => ({ id: s.id, name: s.name, tagline: s.tagline, lead: s.lead, brief: s.brief, metrics: s.metrics, state: s.state })),
        });
      /* 机位 → 写实效果图提示词。pose 必须显式给出：
       * 机位选择依赖 3D 相机的净空判定，服务端不复制那套启发式，
       * 免得浏览器与服务端各挑一个「最佳角落」，出图对不上。 */
      case 'shot-prompt': {
        const pose = body.pose;
        if (!pose || !Array.isArray(pose.eye) || !Array.isArray(pose.look)) {
          throw apiError('shot-prompt 需要 pose: {eye:[x,y], look:[x,y], eyeH?, fovH?, aspect?}', 400);
        }
        const state = body.state ?? autoLayout(plan, { styleId: body.styleId ?? null });
        return sendJson(response, 200, {
          prompt: shotPrompt({
            plan, state, pose,
            shotName: body.shotName ?? '机位',
            shotKind: body.shotKind ?? 'whole',
            mood: body.mood ?? 'noon',
            hour: Number.isFinite(body.hour) ? body.hour : 10,
            banner: body.banner !== false,
            reference: body.reference ?? '',
          }),
        });
      }
      case 'fix':
        return sendJson(response, 200, fixIssues(body.state, plan));
      /* 方案清单 / 报价：面积、地面材料、家具与造价。
       * 与网页「方案清单」卡片、Skill CLI 同一份算式（design-domain/schedule.mjs）。
       * format=markdown|csv 时一并给出可直接发客户的文本。 */
      case 'schedule': {
        const state = body.state ?? autoLayout(plan, { styleId: body.styleId ?? null });
        const schedule = buildSchedule({ plan, state });
        const format = String(body.format ?? '').toLowerCase();
        const title = body.title ?? '装修方案清单';
        return sendJson(response, 200, {
          schedule,
          ...(format === 'markdown' ? { markdown: scheduleToMarkdown(schedule, { title }) } : {}),
          ...(format === 'csv' ? { csv: scheduleToCsv(schedule) } : {}),
        });
      }
      /* 分享卡：把评分 / 面积 / 造价 / 风格 / 房间表组合成一张可交付的信息图数据。
       * 网页端画成 PNG，服务端只给数据 + 文案（服务端不画图）。
       * 与网页「分享卡」、Skill CLI 同一份（design-domain/share.mjs）。 */
      case 'share': {
        const state = body.state ?? autoLayout(plan, { styleId: body.styleId ?? null });
        const bundle = buildShareBundle({
          plan, state,
          lang: body.lang === 'en' ? 'en' : 'zh',
          author: body.author ?? '',
        });
        return sendJson(response, 200, bundle);
      }
      case 'report':
        return sendJson(response, 200, {
          report: inspectPlan({ state: body.state, plan }),
          styles: listStyles(),
          challenges,
        });
      default:
        throw apiError(`unknown action: ${body.action ?? '(missing)'}`, 400);
    }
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

async function readJsonBody(request, limit = MAX_BODY_BYTES) {
  /* ⚠️ 超限要在**收之前**就拒掉，不能收到一半才抛：
   *    收到一半抛错会中断连接，客户端还在往上传，
   *    结果是它永远等不到 413 —— 表现成「请求卡住」而不是「被拒绝」。
   *    Content-Length 就在请求头里，直接比它最干脆。 */
  const declared = Number(request.headers['content-length'] ?? 0);
  if (Number.isFinite(declared) && declared > limit) {
    const error = new Error('Payload too large');
    error.statusCode = 413;
    error.exposeMessage = true;
    throw error;
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) {
      /* 没有 Content-Length（分块上传）才会走到这里：
       * 把剩下的请求体读干净再抛，客户端才能正常收到 413。 */
      const error = new Error('Payload too large');
      error.statusCode = 413;
      error.exposeMessage = true;
      try { for await (const _ of request) { /* drain */ } } catch { /* 连接已断，无所谓 */ }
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

/** 客户端错误：外层 catch 会按 statusCode 原样回传 message */
function apiError(message, statusCode = 422) {
  return Object.assign(new Error(message), { statusCode });
}

/** 把上游给的图片 URL 取回来转成 dataURL。
 *  上游返回的 URL 只在 24 小时内有效，浏览器可能跨域取不到，
 *  所以在服务端取一次再回给前端 —— 前端只认 dataURL 一种形态。 */
async function fetchImageAsDataUrl(url, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(url);
    if (!response.ok) return null;
    const type = response.headers.get('content-type') || 'image/png';
    const buffer = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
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
