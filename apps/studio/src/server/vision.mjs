/* ============================================================
 *  vision.mjs — 可插拔视觉模型代理（服务端，密钥绝不进浏览器）
 *
 *  预设 MiniMax（用户指定）。2026-11 官方文档：国内 OpenAI 兼容端点
 *  https://api.minimaxi.com/v1/chat/completions，视觉能力在 MiniMax-M3 /
 *  MiniMax-M3.1-Flash（image_url 内容块）；旧 MiniMax-VL-01 / *.chat 域名已不可用。
 *
 *  ⚠️ 默认一律关闭（线上部署零凭据）。只有显式设 FLOORPLAN_VLM_LOCAL=1 时，
 *  minimax provider 才会回落到本机 shell 的 MINIMAX_API_KEY / MINIMAX_API_BASE；
 *  这个开关由本地专用启动脚本设置，线上 npm start 永远不会带，
 *  因此开发机凭据不会被带到部署环境。线上要启用请显式注入自己的 FLOORPLAN_VLM_API_KEY。
 *  密钥只在服务端进程内存中，绝不写入仓库或返回给浏览器。
 *
 *  所有字段都能用环境变量覆盖，因此任何 OpenAI 兼容的视觉端点都能接，不必改代码：
 *    FLOORPLAN_VLM_PROVIDER   minimax | openai（仅影响默认 baseUrl/model 与展示名）
 *    FLOORPLAN_VLM_BASE_URL   例 https://api.minimaxi.com/v1
 *    FLOORPLAN_VLM_MODEL      例 MiniMax-M3 / MiniMax-M3.1-Flash
 *    FLOORPLAN_VLM_PATH      默认 /chat/completions；专用端点可覆盖
 *    FLOORPLAN_VLM_API_KEY    服务端专用密钥（优先于 MINIMAX_API_KEY）
 *
 *  返回统一 spec（unit:'px' + mmPerPx + rooms），与工作台 / CLI from-spec 同形，
 *  用同一个 validateSpec() 校验，脏数据不会进编辑器。
 * ============================================================ */

import { validateSpec } from '@floorplan/design-domain/photo-plan';
import { estimateScale, VISION_DEFAULTS } from '@floorplan/design-domain/photo-vision';

export const MAX_IMAGE_CHARS = 8 * 1024 * 1024;   // dataURL 字符数上限，防止超大请求
const DATA_IMAGE = /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i;

/** 上游故障：状态仍是 5xx，但把原因回给前端（排障有用），同时不刷服务端错误栈 */
function upstreamError(message, statusCode = 502) {
  return Object.assign(new Error(message), { statusCode, exposeMessage: true });
}

export const VLM_PRESETS = Object.freeze({
  minimax: Object.freeze({
    label: 'MiniMax', baseUrl: 'https://api.minimaxi.com/v1', model: 'MiniMax-M3.1-Flash',
  }),
  openai: Object.freeze({
    label: 'OpenAI-compatible', baseUrl: '', model: '',
  }),
});

/** 给「还没配」的人看的配置示例。只含变量名与可公开的默认值，不含任何密钥。
 *  文案由前端按语言渲染，服务端只提供机器可读的事实，避免两处文案漂移。 */
export const VISION_SETUP = Object.freeze({
  /** 线上部署：只认 FLOORPLAN_VLM_*，显式注入自己的密钥 */
  envExample: Object.freeze([
    Object.freeze({ name: 'FLOORPLAN_VLM_API_KEY', value: '<你的视觉模型密钥>', required: true }),
    Object.freeze({ name: 'FLOORPLAN_VLM_BASE_URL', value: VLM_PRESETS.minimax.baseUrl, required: false }),
    Object.freeze({ name: 'FLOORPLAN_VLM_MODEL', value: VLM_PRESETS.minimax.model, required: false }),
  ]),
  /** 本机开发：唯一允许读本机 MiniMax 凭据的入口 */
  localCommand: 'npm run start:local',
  /** 让用户自己验证是否生效 */
  statusPath: '/api/vision/status',
  /** 前端要强调的安全边界（键名，文案在前端） */
  cautions: Object.freeze(['never-upload-local-key', 'offline-works-without-key', 'key-stays-on-server']),
});

/** 只读环境变量。本机凭据必须同时满足「显式本地开关」才被使用，
 *  避免线上 npm start 意外继承开发机的 MINIMAX_API_KEY。 */
export function readVisionConfig(env = process.env) {
  const provider = String(env.FLOORPLAN_VLM_PROVIDER || 'minimax').toLowerCase();
  const preset = VLM_PRESETS[provider] ?? VLM_PRESETS.minimax;
  const localOptIn = String(env.FLOORPLAN_VLM_LOCAL || '') === '1';
  const localMini = provider === 'minimax' && localOptIn
    ? { key: env.MINIMAX_API_KEY, base: env.MINIMAX_API_BASE }
    : { key: '', base: '' };
  const explicitKey = String(env.FLOORPLAN_VLM_API_KEY || '').trim();
  const apiKey = explicitKey || String(localMini.key || '').trim();
  const baseUrl = String(env.FLOORPLAN_VLM_BASE_URL || localMini.base || preset.baseUrl).trim().replace(/\/+$/, '');
  const model = String(env.FLOORPLAN_VLM_MODEL || preset.model).trim();
  const path = String(env.FLOORPLAN_VLM_PATH || '/chat/completions').trim();
  return {
    configured: Boolean(apiKey && baseUrl && model),
    provider, label: preset.label, apiKey, baseUrl, model, path,
    local: localOptIn && !explicitKey && Boolean(localMini.key),
  };
}

/** 给浏览器的公开状态：不含密钥、不含内网 baseUrl */
export function publicVisionStatus(config) {
  return {
    configured: config.configured,
    provider: config.provider,
    label: config.label,
    model: config.model || null,
    local: Boolean(config.local),
    hint: config.configured
      ? `视觉模型已配置（${config.model}${config.local ? ' · 本地' : ''}），可选用 AI 精修房间名与尺寸`
      : 'AI 精修未启用（线上默认关闭，需要你自己配置）；本地用 npm run start:local，线上加 FLOORPLAN_VLM_API_KEY；离线自动识图照常可用',
    /* 未配置时前端要直接展示「怎么配」；已配置也返回，方便排查是哪种方式生效的 */
    setup: VISION_SETUP,
  };
}

export function validateImage(image) {
  if (typeof image !== 'string' || image.length > MAX_IMAGE_CHARS || !DATA_IMAGE.test(image)) {
    const error = new Error('image 必须是 ≤8MB 的 data:image/(png|jpeg|webp|gif);base64 字符串');
    error.statusCode = 422;
    throw error;
  }
}

const MAT_IDS = ['wood', 'walnut', 'tile800', 'tile600', 'marble', 'antislip', 'terrazzo', 'carpet'];

export function buildPrompt({ width, height, totalWidthM }) {
  return `你是户型图识图助手。请仔细看这张住宅户型平面图，输出**严格 JSON**，不要 markdown 代码块、不要任何解释文字。

图片尺寸 ${width} × ${height} 像素。请识别每个房间的内净空矩形，坐标单位就是原图像素。

输出格式：
{"mmPerPx": 数字或 null, "rooms": [{"name":"客厅","rect":[x0,y0,x1,y1],"mat":"wood"}]}

要求：
- rect 为 [左上角x, 左上角y, 右下角x, 右下角y]，必须是正数且 x1>x0、y1>y0。
- name 用中文房间名（客厅/主卧/次卧/厨房/卫生间/餐厅/书房/阳台/玄关/过道等）。
- mat 只能取：${MAT_IDS.join(' / ')}。按房间用途选：卧室用 wood，厨卫用 tile600 或 antislip，客餐厅用 wood 或 tile800。
- 如果图上有明确的标注尺寸（如 3600、4200 mm），用「实际毫米数 ÷ 该线段像素长度」算出 mmPerPx；算不出就填 null。
- 忽略家具、文字标注、尺寸线，只框房间本身。阳台 / 过道也可作为房间列出。
- 最多 24 个房间。`;
}

/** 思考模型可能先吐一段解释 / <think> 内容 / 示例 JSON，
 *  逐个扫顶层 JSON 对象，取第一个能解析且带 rooms 的，别把前后废话拼进去。 */
function jsonCandidates(source) {
  const found = [];
  let depth = 0, start = -1, inString = false, escaped = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') { inString = true; continue; }
    if (ch === '{') { if (depth === 0) start = i; depth++; }
    else if (ch === '}' && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) { found.push(source.slice(start, i + 1)); start = -1; }
    }
  }
  return found;
}

/** 把模型输出（可能带 markdown 包裹 / think 标签 / 前后废话）解析并归一化成合法 spec */
export function parseSpecFromText(text, { width, height, totalWidthM = 8 } = {}) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('模型没有返回内容');
  const source = text
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '')
    .replace(/<\/?think(?:ing)?>/gi, '');
  const candidates = jsonCandidates(source);
  if (!candidates.length) throw new Error('模型输出里找不到 JSON 对象');
  let parsed = null, parseError = null;
  for (const raw of candidates) {
    try {
      const value = JSON.parse(raw);
      if (value && typeof value === 'object' && Array.isArray(value.rooms)) { parsed = value; break; }
    } catch (error) { parseError = error; }
  }
  if (!parsed) {
    if (parseError) throw new Error(`模型返回的 JSON 无法解析：${parseError.message}`);
    throw new Error('模型输出里找不到 JSON 对象');
  }

  const W = Number(width), H = Number(height);
  if (!(W > 0) || !(H > 0)) throw new Error('缺少有效的图片宽高');
  const rooms = (Array.isArray(parsed.rooms) ? parsed.rooms : []).slice(0, 24).map((r, i) => {
    const rect = Array.isArray(r?.rect) ? r.rect.map(Number) : [];
    if (rect.length !== 4 || rect.some(v => !Number.isFinite(v) || v < 0)) return null;
    const x0 = Math.min(rect[0], rect[2]), x1 = Math.max(rect[0], rect[2]);
    const y0 = Math.min(rect[1], rect[3]), y1 = Math.max(rect[1], rect[3]);
    if (x1 > W * 1.05 || y1 > H * 1.05 || x1 - x0 < 8 || y1 - y0 < 8) return null;
    return {
      id: `room-${i + 1}`,
      name: String(r.name ?? `房间 ${i + 1}`).slice(0, 40),
      rect: [x0, y0, x1, y1].map(v => Math.round(v * 10) / 10),
      mat: MAT_IDS.includes(r.mat) ? r.mat : 'wood',
    };
  }).filter(Boolean);
  if (!rooms.length) throw new Error('模型没有给出可用的房间矩形');

  const fromModel = Number(parsed.mmPerPx);
  const mmPerPx = Number.isFinite(fromModel) && fromModel > 0
    ? fromModel
    : estimateScale(W, Number(totalWidthM) * 1000 || VISION_DEFAULTS.totalWidthMm);
  const spec = {
    unit: 'px', mmPerPx, rooms,
    backdrop: { width: W, height: H, mmPerPx },
  };
  const check = validateSpec(spec);
  if (!check.ok) throw new Error(`模型输出的 spec 不合法：${check.errors.join('；')}`);
  return spec;
}

/** 调 OpenAI 兼容 chat/completions。fetchImpl 可注入，方便单测不联网 */
export async function requestVision({
  config, image, width, height, totalWidthM = 8,
  fetchImpl = fetch, timeoutMs = 60000,
}) {
  if (!config?.configured) {
    throw upstreamError('视觉模型未配置：线上默认关闭；本地用 npm run start:local，或显式设置 FLOORPLAN_VLM_API_KEY（以及 BASE_URL / MODEL）', 503);
  }
  validateImage(image);
  const W = Number(width), H = Number(height);
  if (!(W > 0) || !(H > 0)) {
    throw Object.assign(new Error('width / height 必须是正数'), { statusCode: 422 });
  }
  const url = `${config.baseUrl}${config.path.startsWith('/') ? '' : '/'}${config.path}`;
  /* MiniMax M3 默认会思考：M3 可显式关闭，M3.1-Flash 强制思考但把思考拆到
     reasoning_content，这里调低思考深度，避免 content 为空 / 响应过慢。 */
  const modelName = String(config.model ?? '');
  const miniExtras = config.provider === 'minimax' && /MiniMax-M3/i.test(modelName)
    ? (/M3\.1-Flash/i.test(modelName) ? { reasoning_effort: 'low' } : { thinking: { type: 'disabled' } })
    : {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.1,
        max_tokens: 3000,
        ...miniExtras,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: buildPrompt({ width: W, height: H, totalWidthM }) },
            { type: 'image_url', image_url: { url: image } },
          ],
        }],
      }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message ?? data?.message ?? `HTTP ${response.status}`;
      throw upstreamError(`视觉模型调用失败：${message}`);
    }
    const message = data?.choices?.[0]?.message ?? {};
    const text = message.content ?? data?.output ?? data?.reply ?? '';
    return parseSpecFromText(typeof text === 'string' ? text : JSON.stringify(text),
      { width: W, height: H, totalWidthM });
  } catch (error) {
    if (error.name === 'AbortError') throw upstreamError('视觉模型响应超时', 504);
    if (error.statusCode) throw error;   // parseSpecFromText 的脏数据错误原样回传
    throw upstreamError(`视觉模型返回异常：${error.message}`);
  } finally {
    clearTimeout(timer);
  }
}
