/* ============================================================
 *  imagegen.mjs — 生图代理（服务端，密钥绝不进浏览器）
 *
 *  仓库里早就有「3D 定格 + 逐件家具提示词」这套东西（ai-shot.mjs），
 *  但最后一公里是断的：用户要自己复制提示词、切到别的网站、粘贴、
 *  等生成、再把图传回来。中间任何一步走神，这套提示词就白写了。
 *
 *  这里把最后一公里接上：定格底图 + 提示词 → 一次 POST → 写实效果图
 *  自动回到对比台右半边。
 *
 *  ⚠️ 凭据隔离（与 vision.mjs 同一套规矩，绝不破例）：
 *    默认一律关闭。线上要显式注入 FLOORPLAN_IMAGE_API_KEY；
 *    本机开发只有 scripts/start-local-ai.mjs 设了 FLOORPLAN_IMAGE_LOCAL=1
 *    才会回落本机的 MINIMAX_API_KEY —— 线上 npm start 永远读不到开发机密钥。
 *
 *  协议（已按 2026-11 官方文档核对，见 ARCHITECTURE.md）：
 *    POST {base}/images/generations   文生图
 *    POST {base}/images/edits         图生图（带参考图，构图能对齐底图）
 *    请求体 { model, prompt, n, aspect_ratio|size|area, response_format, output_format }
 *    响应   { data: [{ url | b64_json, size, revised_prompt } | { error }] }
 *
 *  关键事实（踩过的坑）：
 *    · 部分失败仍返回 HTTP 200，data 里逐项检查 error，不能只看 HTTP 状态
 *    · 接口非幂等：客户端超时后服务端仍会生成并计费，绝不自动重试
 *    · response_format=b64_json 不支持 stream
 *    · aspect_ratio 比例必须在 1:3 ~ 3:1 之间
 * ============================================================ */

export const MAX_PROMPT_CHARS = 32000;
export const MAX_IMAGE_CHARS = 8 * 1024 * 1024;
const DATA_IMAGE = /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i;

/** 上游故障：状态仍是 5xx，但把原因回给前端（排障有用），同时不刷服务端错误栈 */
function upstreamError(message, statusCode = 502) {
  return Object.assign(new Error(message), { statusCode, exposeMessage: true });
}

/**
 * 生图服务商预设。
 * 三家都是 OpenAI 的 /images/generations 兼容格式，只有细节差异。
 */
export const IMAGE_PRESETS = Object.freeze({
  minimax: Object.freeze({
    label: 'MiniMax',
    baseUrl: 'https://api.minimaxi.com/v1',
    model: 'MiniMax-H3-Image',
    /* MiniMax 的 aspect_ratio 与 area 是三选一体系 */
    style: 'minimax',
  }),
  sensenova: Object.freeze({
    label: 'SenseNova',
    baseUrl: 'https://token.sensenova.cn/v1',
    model: 'sensenova-u1.5-lite',
    /* SenseNova 用 size（2K/4K 档位或 宽x高），没有 aspect_ratio/area 双字段；
     * 多一个 prompt_extend 开关（≈ MiniMax 的 disable_prompt_enhanced 反向） */
    style: 'sensenova',
  }),
  agnes: Object.freeze({
    label: 'Agnes AI',
    baseUrl: 'https://apihub.agnes-ai.com/v1',
    model: 'agnes-image-2.1-flash',
    /* Agnes 没有 /images/edits，参考图走 extra_body.image；
     * response_format 也必须放 extra_body 里（顶层会报错） */
    style: 'agnes',
  }),
});

/** 给「还没配」的人看的配置示例。只含变量名与可公开的默认值，不含任何密钥。 */
export const IMAGE_SETUP = Object.freeze({
  envExample: Object.freeze([
    Object.freeze({ name: 'FLOORPLAN_IMAGE_API_KEY', value: '<你的生图密钥>', required: true }),
    Object.freeze({ name: 'FLOORPLAN_IMAGE_PROVIDER', value: 'minimax', required: false }),
    Object.freeze({ name: 'FLOORPLAN_IMAGE_BASE_URL', value: IMAGE_PRESETS.minimax.baseUrl, required: false }),
    Object.freeze({ name: 'FLOORPLAN_IMAGE_MODEL', value: IMAGE_PRESETS.minimax.model, required: false }),
  ]),
  localCommand: 'npm run start:local',
  statusPath: '/api/image/status',
  cautions: Object.freeze(['never-upload-local-key', 'offline-works-without-key', 'key-stays-on-server']),
});

/**
 * 只读环境变量。本机凭据必须同时满足「显式本地开关」才被使用，
 * 避免线上 npm start 意外继承开发机的 MINIMAX_API_KEY。
 */
export function readImageConfig(env = process.env) {
  const provider = String(env.FLOORPLAN_IMAGE_PROVIDER || 'minimax').toLowerCase();
  const preset = IMAGE_PRESETS[provider] ?? IMAGE_PRESETS.minimax;
  const localOptIn = String(env.FLOORPLAN_IMAGE_LOCAL || '') === '1';
  /* ⚠️ 本机凭据只认 minimax 一家（vision.mjs 同一条规矩）：
   *    本机的 MINIMAX_API_KEY 是 MiniMax 的密钥，
   *    拿去打 SenseNova / Agnes 只会得到 401 —— 看着像「配错了」，
   *    其实是「把 A 家的钥匙插到 B 家的锁上」。
   *    所以 provider 不是 minimax 时，本机开关一律不生效。 */
  const localMini = provider === 'minimax' && localOptIn
    ? { key: env.MINIMAX_API_KEY, base: env.MINIMAX_API_BASE }
    : { key: '', base: '' };
  const explicitKey = String(env.FLOORPLAN_IMAGE_API_KEY || '').trim();
  const apiKey = explicitKey || String(localMini.key || '').trim();
  const baseUrl = String(env.FLOORPLAN_IMAGE_BASE_URL || localMini.base || preset.baseUrl).trim().replace(/\/+$/, '');
  const model = String(env.FLOORPLAN_IMAGE_MODEL || preset.model).trim();
  return {
    configured: Boolean(apiKey && baseUrl && model),
    provider, label: preset.label, apiKey, baseUrl, model,
    style: preset.style,
    local: localOptIn && !explicitKey && Boolean(localMini.key),
  };
}

/** 给浏览器的公开状态：不含密钥、不含内网 baseUrl */
export function publicImageStatus(config) {
  return {
    configured: config.configured,
    provider: config.provider,
    label: config.label,
    model: config.model || null,
    local: Boolean(config.local),
    hint: config.configured
      ? `生图服务已配置（${config.model}${config.local ? ' · 本地' : ''}），可一键生成写实效果图`
      : '一键生成未启用（线上默认关闭，需要你自己配置）；本地用 npm run start:local，线上加 FLOORPLAN_IMAGE_API_KEY',
    setup: IMAGE_SETUP,
  };
}

/* ---------------- 参数校验 ---------------- */

export function validatePrompt(prompt) {
  if (typeof prompt !== 'string' || !prompt.trim()) {
    const error = new Error('prompt 不能为空');
    error.statusCode = 422;
    throw error;
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    const error = new Error(`prompt 过长（${prompt.length} > ${MAX_PROMPT_CHARS} 字符）`);
    error.statusCode = 422;
    throw error;
  }
}

export function validateReference(image) {
  if (typeof image !== 'string' || image.length > MAX_IMAGE_CHARS || !DATA_IMAGE.test(image)) {
    const error = new Error('底图必须是 ≤8MB 的 data:image/(png|jpeg|webp|gif);base64 字符串');
    error.statusCode = 422;
    throw error;
  }
}

/** 比例字符串 → X:Y。默认 2:1（底图就是 2:1 横幅）。 */
function normalizeAspect(ratio) {
  const raw = String(ratio ?? '').trim();
  const m = raw.match(/^(\d{1,3})\s*[:x/]\s*(\d{1,3})$/);
  if (!m) return '2:1';
  const w = Number(m[1]), h = Number(m[2]);
  if (!(w > 0) || !(h > 0)) return '2:1';
  /* 比例必须在 1:3 ~ 3:1，否则上游直接 400 —— 在这里先夹住，别浪费一次计费请求 */
  const r = w / h;
  if (r > 3) return '3:1';
  if (r < 1 / 3) return '1:3';
  return `${w}:${h}`;
}

/* ---------------- 请求构造 ---------------- */

/**
 * 按服务商风格拼请求体。
 * 三家共用 model / prompt / n / response_format / output_format，
 * 差异只在尺寸字段和参考图的传法。
 */
export function buildImageRequest({ config, prompt, reference = null, aspectRatio = '2:1', n = 1, outputFormat = 'png' }) {
  const ratio = normalizeAspect(aspectRatio);
  const base = {
    model: config.model,
    prompt,
    n: Math.max(1, Math.min(10, Number(n) || 1)),
    response_format: 'b64_json',
    output_format: outputFormat,
  };

  if (config.style === 'sensenova') {
    /* SenseNova：size 支持 2K/4K 档位或 宽x高，宽高须为 32 的倍数、512–4096 */
    const [rw, rh] = ratio.split(':').map(Number);
    const snap = v => Math.min(4096, Math.max(512, Math.round(v / 32) * 32));
    const height = snap(1024);
    const width = snap((rw / rh) * 1024);
    const body = { ...base, size: `${width}x${height}`, prompt_extend: true };
    if (reference) { body.images = [{ image_url: reference }]; return { path: '/images/edits', body }; }
    return { path: '/images/generations', body };
  }

  if (config.style === 'agnes') {
    /* Agnes：没有 /images/edits，参考图走 extra_body.image；
     * response_format 也必须塞进 extra_body（顶层会报错） */
    const extra = { response_format: 'b64_json' };
    if (reference) extra.image = [reference];
    return {
      path: '/images/generations',
      body: { model: base.model, prompt: base.prompt, n: base.n, size: '2K', ratio, extra_body: extra },
    };
  }

  /* MiniMax：size / aspect_ratio / area 三选一 */
  const body = { ...base, aspect_ratio: ratio, area: '2K' };
  if (reference) {
    body.images = [{ image_url: reference }];
    return { path: '/images/edits', body };
  }
  return { path: '/images/generations', body };
}

/**
 * 解析上游响应。
 * ⚠️ 部分失败仍返回 HTTP 200：data 里逐项检查 error，不能只看 HTTP 状态码。
 */
export function parseImageResponse(json) {
  const items = Array.isArray(json?.data) ? json.data : [];
  if (!items.length) {
    const message = json?.error?.message ?? json?.message ?? '上游没有返回图片数据';
    throw upstreamError(`生图服务返回异常：${message}`);
  }
  const images = [];
  const failures = [];
  items.forEach((item, i) => {
    if (item?.error) {
      failures.push({ index: i, code: item.error.code ?? null, message: item.error.message ?? '生成失败' });
      return;
    }
    if (item?.b64_json) {
      images.push({ index: i, base64: item.b64_json, size: item.size ?? null, revisedPrompt: item.revised_prompt ?? null });
    } else if (item?.url) {
      images.push({ index: i, url: item.url, size: item.size ?? null, revisedPrompt: item.revised_prompt ?? null });
    } else {
      failures.push({ index: i, code: null, message: '这一项既没有图也没有错误信息' });
    }
  });
  if (!images.length) {
    throw upstreamError(`生图服务没有产出可用图片：${failures.map(f => f.message).join('；')}`);
  }
  return { images, failures, usage: json?.usage ?? null, requestId: json?.request_id ?? null };
}

/**
 * 调生图服务。
 * @param {object} o
 * @param {object} o.config    readImageConfig() 的结果
 * @param {string} o.prompt    生图提示词（ai-shot.mjs 产出）
 * @param {string} [o.reference] 3D 定格底图（data URL）。给了就是图生图，构图能对齐
 * @param {string} [o.aspectRatio] 比例，默认 2:1
 * @param {function} [o.fetchImpl] 注入 fetch，方便单测不联网
 * @param {number} [o.timeoutMs] 上游最长要 600s，默认给足
 */
export async function requestImage({
  config, prompt, reference = null, aspectRatio = '2:1', n = 1,
  fetchImpl = fetch, timeoutMs = 600000,
}) {
  if (!config?.configured) {
    throw upstreamError('生图服务未配置：线上默认关闭；本地用 npm run start:local，或显式设置 FLOORPLAN_IMAGE_API_KEY（以及 BASE_URL / MODEL）', 503);
  }
  validatePrompt(prompt);
  if (reference) validateReference(reference);

  const { path, body } = buildImageRequest({ config, prompt, reference, aspectRatio, n });
  const url = `${config.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    let json;
    try { json = JSON.parse(text); }
    catch { throw upstreamError(`生图服务返回了非 JSON 响应（HTTP ${response.status}）：${text.slice(0, 300)}`); }
    if (!response.ok) {
      const message = json?.error?.message ?? json?.message ?? `HTTP ${response.status}`;
      throw upstreamError(`生图服务调用失败：${message}`, response.status === 402 ? 402 : 502);
    }
    return parseImageResponse(json);
  } catch (error) {
    if (error.name === 'AbortError') throw upstreamError('生图服务响应超时（生图本身可能要几分钟）', 504);
    if (error.statusCode) throw error;
    throw upstreamError(`生图服务返回异常：${error.message}`);
  } finally {
    clearTimeout(timer);
  }
}
