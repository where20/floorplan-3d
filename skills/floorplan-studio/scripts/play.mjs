#!/usr/bin/env node
/* ============================================================
 *  Floorplan Studio 玩法 CLI（零依赖，Node 20+）
 *
 *  默认直接 import 仓库里的纯函数领域层，不需要启动服务端、不需要 npm install。
 *  加 --url http://127.0.0.1:3000 时改走服务端 POST /api/play（同一套规则）。
 *
 *  所有写出的 --out 方案 JSON 都能被编辑器「更多 → 导入方案」直接打开。
 * ============================================================ */

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  inspectPlan, applyStyle, autoLayout, fixIssues, listStyles, getStyle,
} from '../../../packages/design-domain/src/play.mjs';
import { getPlan, defaultState, listPlans } from '../../../packages/design-domain/src/plan/index.mjs';
import { buildPlanFromSpec, planSummary } from '../../../packages/design-domain/src/photo-plan.mjs';
import { buildSchemes } from '../../../packages/design-domain/src/schemes.mjs';
import { buildSchedule, scheduleToMarkdown, scheduleToCsv } from '../../../packages/design-domain/src/schedule.mjs';
import { buildShareBundle } from '../../../packages/design-domain/src/share.mjs';
import { prompt as shotPrompt } from '../../../packages/design-domain/src/ai-shot.mjs';

const USAGE = `Floorplan Studio 设计玩法 CLI

用法： node play.mjs <command> [options]

命令：
  styles                        列出 9 套风格
  schemes [--style <id>]        三套差异方案（A 收纳 / B 动线 / C 采光）
  schedule [--format md|csv]    方案清单 / 报价（面积 · 地面 · 家具 · 造价）
  share [--format md|json]      分享卡数据（评分 · 面积 · 造价 · 风格 · 房间表）
  prompt --shot <name>          机位 → 写实效果图提示词（需 --eye / --look）
  image --prompt <text|file>    一键生成写实效果图（需 --url，密钥只在服务端）
  from-spec --spec <path>       图片描框 spec → 户型 + 自动布置（给张图就出方案）
  inspect                       体检方案（默认用户型自带布置）
  fix                           一键修复可自动处理的问题
  style --id <id>               整套换风格
  auto  [--style <id>]          按房间功能自动布置
  report                        一次拿到体检 + 风格 + 挑战

选项：
  --spec <path>        图片户型描述 JSON（from-spec 专用，见 SKILL.md）
  --state <path>       方案快照 JSON（编辑器导出的文件）
  --plan <id>          户型 id，默认 three-bedroom 或 --state 里的 planId
  --plan-file <path>   直接读一份户型 JSON（本地模式专用）
  --style / --id <id>  风格 id
  --out <path>         结果写到文件（from-spec 写方案包 bundle，可直接导入编辑器）
  --out-plan <path>    from-spec 额外把户型定义写成 JSON（供 --plan-file / data/plans 用）
  --pick <A|B|C>       schemes 时只把这一套写成 --out（可直接导入编辑器）
  --format <md|csv>    schedule 的输出格式，默认 md（--out 写文本，不是 JSON）
  --format <md|json>   share 的输出格式，默认 md（--out 写文本，不是 JSON）
  --lang <zh|en>       share 的文案语言，默认 zh
  --author <name>      share 的署名（显示在卡片页脚）
  --eye "x,y"          prompt 的眼睛位置（户型 mm 坐标）
  --look "x,y"         prompt 的注视点（户型 mm 坐标）
  --fov <deg>          prompt 的水平视场角，默认 72
  --shot <name>        prompt 的机位名，例如「客厅横幅」
  --room <id>          prompt 的机位所属房间 id（如 living），全屋俯瞰用 whole
  --prompt <text|file> image 的提示词（文本或文件路径）
  --reference <path>   image 的参考图（3D 定格底图，dataURL 或图片路径）
  --ratio <X:Y>        image 的画幅比例，默认 2:1
  --n <count>          image 的出图张数，默认 1
  --mood <id>          dawn / noon / dusk / night，默认 noon
  --hour <n>           光照时刻，默认 10
  --json               只输出 JSON，不打印摘要
  --url <base>         走服务端 /api/play 而不是本地模块
`;

function parseArgs(argv) {
  const opts = { _: argv[0] ?? '' };
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') { opts.json = true; continue; }
    if (arg === '--help' || arg === '-h') { opts.help = true; continue; }
    if (arg.startsWith('--')) opts[arg.slice(2)] = argv[++i] ?? '';
  }
  return opts;
}

/** JSON 户型的 rect → poly 归一化，与服务端 plan-store 保持一致 */
function normalizePlan(raw) {
  if (!raw || !Array.isArray(raw.ROOMS) || !Array.isArray(raw.WALLS)) {
    throw new Error('户型 JSON 需要 ROOMS 与 WALLS 数组');
  }
  const ROOMS = raw.ROOMS.map(r => {
    if (Array.isArray(r.poly) && r.poly.length >= 3) return r;
    if (Array.isArray(r.rect) && r.rect.length === 4) {
      const [x0, y0, x1, y1] = r.rect;
      const { rect: _drop, ...rest } = r;
      return { ...rest, poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], at: r.at ?? [(x0 + x1) / 2, (y0 + y1) / 2] };
    }
    throw new Error(`房间 ${r.id ?? '?'} 需要 poly 或 rect`);
  });
  return {
    ...raw,
    meta: raw.meta ?? { id: raw.id ?? 'custom', name: raw.name ?? '自定义户型' },
    WINS: raw.WINS ?? [], DOORS: raw.DOORS ?? [], SLIDES: raw.SLIDES ?? [],
    DIM_CHAINS: raw.DIM_CHAINS ?? [], ROOMS,
  };
}

function emptyState(plan) {
  return {
    furniture: [],
    rooms: Object.fromEntries(plan.ROOMS.map(r => [r.id, { name: r.name, mat: r.mat }])),
    demolished: [], measures: [],
    planId: plan.meta?.id ?? 'custom',
  };
}

async function loadPlan(opts, state) {
  if (opts['plan-file']) {
    if (opts.url) throw new Error('自定义户型文件只支持本地模式；走 --url 时请把户型放到服务端 data/plans/');
    return normalizePlan(JSON.parse(await readFile(resolve(opts['plan-file']), 'utf8')));
  }
  const id = opts.plan ?? state?.planId ?? 'three-bedroom';
  const plan = getPlan(id);
  if (!plan) throw new Error(`未知户型 "${id}"，可用：${listPlans().map(p => p.id).join(', ')}`);
  return plan;
}

async function loadState(opts, plan, fromFile) {
  if (opts.state) return JSON.parse(await readFile(resolve(opts.state), 'utf8'));
  return fromFile ? emptyState(plan) : defaultState(plan.meta?.id ?? 'three-bedroom');
}

async function viaHttp(base, action, payload) {
  const url = `${base.replace(/\/$/, '')}/api/play`;
  const response = await fetch(url, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, ...payload }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${data.message ?? data.error ?? 'request failed'}`);
  return data;
}

async function emit({ data, outPayload, human, opts }) {
  if (opts.out) {
    const file = resolve(opts.out);
    await writeFile(file, JSON.stringify(outPayload ?? data, null, 2) + '\n', 'utf8');
  }
  if (opts.json) console.log(JSON.stringify(data, null, 2));
  else console.log(human + (opts.out ? `\n📄 已写出 ${resolve(opts.out)}` : ''));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts._) { console.log(USAGE); return; }
  const cmd = opts._;

  if (cmd === 'styles') {
    const styles = opts.url
      ? (await (await fetch(`${opts.url.replace(/\/$/, '')}/api/play/styles`)).json()).styles
      : listStyles();
    return emit({
      opts, data: { styles },
      human: `🎨 ${styles.length} 套风格\n` + styles.map(s => `  ${s.id.padEnd(11)} ${s.name} / ${s.nameEn}`).join('\n'),
    });
  }

  /* 图片玩法：spec 里的坐标是图片像素，buildPlanFromSpec 按 mmPerPx 换算成 mm 户型，
   * 再由 autoLayout 摆家具；产出的 bundle 用编辑器「导入方案」可直接打开。 */
  if (cmd === 'from-spec') {
    if (!opts.spec) throw new Error('from-spec 需要 --spec <path>（图片描框产出的 JSON）');
    const spec = JSON.parse(await readFile(resolve(opts.spec), 'utf8'));
    const styleId = opts.style ?? opts.id ?? null;
    if (styleId && !getStyle(styleId)) throw new Error(`未知风格 "${styleId}"，先跑 styles 看可用 id`);
    const data = opts.url
      ? await viaHttp(opts.url, 'from-spec', { spec, styleId })
      : (() => {
        const plan = buildPlanFromSpec(spec);
        const state = autoLayout(plan, { styleId });
        return {
          plan, summary: planSummary(plan), state,
          report: inspectPlan({ state, plan }),
          bundle: { __plan: spec, snapshot: state, backdrop: null },
        };
      })();
    if (opts['out-plan']) {
      await writeFile(resolve(opts['out-plan']), JSON.stringify(data.plan, null, 2) + '\n', 'utf8');
    }
    return emit({
      opts, data, outPayload: data.bundle ?? { __plan: spec, snapshot: data.state, backdrop: null },
      human: `🖼 「${data.summary.name}」：${data.summary.rooms} 个房间 / ${data.summary.areaM2} m² / ${data.state.furniture.length} 件家具`
        + ` · 墙体 ${data.summary.walls} 段 · 体检 ${data.report.score} 分 / ${data.report.grade} 级`
        + (opts['out-plan'] ? `\n📐 户型定义已写出 ${resolve(opts['out-plan'])}` : ''),
    });
  }

  const state = opts.state ? JSON.parse(await readFile(resolve(opts.state), 'utf8')) : null;
  const plan = await loadPlan(opts, state);
  const snapshot = state ?? await loadState(opts, plan, Boolean(opts['plan-file']));
  const planId = plan.meta?.id ?? 'three-bedroom';

  if (cmd === 'inspect') {
    const report = opts.url
      ? (await viaHttp(opts.url, 'inspect', { state: snapshot, planId })).report
      : inspectPlan({ state: snapshot, plan });
    const { score, grade, stats } = report;
    const rows = report.issues.slice(0, 10).map(i => `  ${i.severity === 'error' ? '❌' : '⚠️ '} ${i.zh} — ${i.detailZh}`).join('\n');
    return emit({
      opts, data: { report }, outPayload: report,
      human: `🔍 体检 ${score} 分 / ${grade} 级 · ❌ ${stats.errors} 处硬伤 · ⚠ ${stats.warnings} 处提醒 · ${stats.furnitureCount} 件家具`
        + (rows ? `\n${rows}${report.issues.length > 10 ? `\n  … 还有 ${report.issues.length - 10} 处` : ''}` : '\n  ✅ 没有发现问题'),
    });
  }

  if (cmd === 'fix') {
    const result = opts.url
      ? await viaHttp(opts.url, 'fix', { state: snapshot, planId })
      : fixIssues(snapshot, plan);
    return emit({
      opts, data: result, outPayload: result.state,
      human: `✨ 体检 ${result.before.score} → ${result.after.score} 分（${result.after.grade} 级），修复 ${result.fixed} 处，剩余 ${result.remaining} 处`,
    });
  }

  if (cmd === 'style') {
    const styleId = opts.style ?? opts.id;
    const style = getStyle(styleId);
    if (!style) throw new Error(`未知风格 "${styleId ?? ''}"，先跑 styles 看可用 id`);
    const next = opts.url
      ? (await viaHttp(opts.url, 'style', { state: snapshot, planId, styleId })).state
      : applyStyle(snapshot, styleId);
    return emit({
      opts, data: { state: next }, outPayload: next,
      human: `🎨 已套用「${style.name}」：${next.furniture.length} 件家具换色 + ${Object.keys(next.rooms).length} 个房间换地面（位置尺寸不变）`,
    });
  }

  if (cmd === 'auto') {
    const styleId = opts.style ?? opts.id ?? null;
    if (styleId && !getStyle(styleId)) throw new Error(`未知风格 "${styleId}"，先跑 styles 看可用 id`);
    const next = opts.url
      ? (await viaHttp(opts.url, 'auto', { state: snapshot, planId, styleId })).state
      : autoLayout(plan, { styleId });
    const report = opts.url
      ? (await viaHttp(opts.url, 'inspect', { state: next, planId })).report
      : inspectPlan({ state: next, plan });
    return emit({
      opts, data: { state: next, report }, outPayload: next,
      human: `🪄 布置 ${next.furniture.length} 件家具 · 体检 ${report.score} 分 / ${report.grade} 级 · ❌ ${report.stats.errors} 处硬伤`,
    });
  }

  /* 方案清单 / 报价：给客户的一页纸。
   * 面积 / 地面材料 / 家具 / 造价，与网页「方案清单」卡片同一份算式。 */
  if (cmd === 'schedule') {
    const format = String(opts.format ?? 'markdown').toLowerCase();
    if (!['markdown', 'md', 'csv'].includes(format)) {
      throw new Error(`--format 只支持 md / csv，收到 "${opts.format}"`);
    }
    const wantCsv = format === 'csv';
    const data = opts.url
      ? await viaHttp(opts.url, 'schedule', { state: snapshot, planId, format: wantCsv ? 'csv' : 'markdown' })
      : (() => {
        const schedule = buildSchedule({ plan, state: snapshot });
        const title = opts.title ?? `${plan.meta?.name ?? planId} · 装修方案清单`;
        return {
          schedule,
          ...(wantCsv ? { csv: scheduleToCsv(schedule) } : { markdown: scheduleToMarkdown(schedule, { title }) }),
        };
      })();
    const text = data.csv ?? data.markdown ?? '';
    if (opts.out) await writeFile(resolve(opts.out), `${text}\n`, 'utf8');
    if (opts.json) console.log(JSON.stringify(data, null, 2));
    else console.log(text + (opts.out ? `\n📄 已写出 ${resolve(opts.out)}` : ''));
    return;
  }

  /* 分享卡：把评分 / 面积 / 造价 / 风格 / 房间表打成一包数据 + 可直接发的文案。
   * 网页端同一份数据会画成竖版 PNG；CLI 只给数据与文案（不画图）。 */
  if (cmd === 'share') {
    const format = String(opts.format ?? 'markdown').toLowerCase();
    if (!['markdown', 'md', 'json'].includes(format)) {
      throw new Error(`--format 只支持 md / json，收到 "${opts.format}"`);
    }
    const lang = opts.lang === 'en' ? 'en' : 'zh';
    const data = opts.url
      ? await viaHttp(opts.url, 'share', { state: snapshot, planId, lang, author: opts.author ?? '' })
      : buildShareBundle({ plan, state: snapshot, lang, author: opts.author ?? '' });
    if (format === 'json') {
      if (opts.out) await writeFile(resolve(opts.out), JSON.stringify(data, null, 2) + '\n', 'utf8');
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    const text = data.markdown ?? '';
    if (opts.out) await writeFile(resolve(opts.out), `${text}\n`, 'utf8');
    console.log(text + (opts.out ? `\n📄 已写出 ${resolve(opts.out)}` : ''));
    return;
  }

  /* 三套差异方案：一次给出「收纳 / 动线 / 采光」三种取舍。
   * --pick 把选中那套写成可导入的快照，客户拍板后直接进编辑器。 */
  if (cmd === 'schemes') {
    const styleId = opts.style ?? opts.id ?? null;
    if (styleId && !getStyle(styleId)) throw new Error(`未知风格 "${styleId}"，先跑 styles 看可用 id`);
    const schemes = opts.url
      ? (await viaHttp(opts.url, 'schemes', { planId, styleId })).schemes
      : buildSchemes(plan, { styleId });
    const pick = opts.pick ? schemes.find(s => s.id === String(opts.pick).toUpperCase()) : null;
    if (opts.pick && !pick) throw new Error(`没有方案 "${opts.pick}"，可选 A / B / C`);
    const rows = schemes.map(s =>
      `  ${s.id}  ${s.name.padEnd(8, '　')} ${String(s.metrics.furniture).padStart(3)} 件 · 柜体 ${String(s.metrics.storage).padStart(4)} ㎡ · 体检 ${s.metrics.score} ${s.metrics.grade}`
      + `\n     ${s.tagline}`).join('\n');
    return emit({
      opts, data: { schemes }, outPayload: pick ? pick.state : { schemes },
      human: `🧭 三套方案（${plan.meta?.name ?? planId}）\n${rows}`
        + (pick ? `\n✅ 已选 ${pick.id}「${pick.name}」` : '\n用 --pick A|B|C --out plan.json 把其中一套写成可导入的快照'),
    });
  }

  /* 机位 → 写实效果图提示词。pose 必须显式给：机位是「拍什么」的唯一依据，
   * 由 3D 场景（或调用方）决定，CLI 不猜。 */
  if (cmd === 'prompt') {
    const parseXY = (raw, flag) => {
      if (!raw) throw new Error(`prompt 需要 ${flag} "x,y"（户型 mm 坐标）`);
      const nums = String(raw).split(/[, ]+/).map(Number);
      if (nums.length < 2 || nums.some(n => !Number.isFinite(n))) throw new Error(`${flag} 需要 "x,y" 两个数字`);
      return [nums[0], nums[1]];
    };
    const pose = {
      eye: parseXY(opts.eye, '--eye'),
      look: parseXY(opts.look, '--look'),
      eyeH: Number(opts.eyeH ?? 1.5),
      fovH: Number(opts.fov ?? 72),
    };
    const text = opts.url
      ? (await viaHttp(opts.url, 'shot-prompt', {
        planId, state: snapshot, pose, shotName: opts.shot ?? '机位',
        shotKind: opts.room ?? 'whole', mood: opts.mood ?? 'noon', hour: Number(opts.hour ?? 10),
      })).prompt
      : shotPrompt({
        plan, state: snapshot, pose,
        shotName: opts.shot ?? '机位', shotKind: opts.room ?? 'whole',
        mood: opts.mood ?? 'noon', hour: Number(opts.hour ?? 10),
        banner: opts.banner !== 'false',
        reference: opts.reference ?? '',
      });
    return emit({ opts, data: { prompt: text }, human: text });
  }

  /* 一键生成写实效果图（走服务端，密钥只在服务端）。
   * ⚠️ 必须 --url：生图要真实调上游 API，密钥只在服务端环境变量里，
   *    CLI 本地直连反而会把密钥带出进程 —— 那是红线，不能绕。
   *    提示词可以直接用 `prompt` 命令的输出。 */
  if (cmd === 'image') {
    if (!opts.url) throw new Error('image 需要 --url http://127.0.0.1:3000（生图密钥只在服务端，CLI 不直连上游）');
    const promptText = opts.prompt ? String(opts.prompt) : await readFile(resolve(opts.prompt), 'utf8');
    if (!promptText.trim()) throw new Error('image 需要 --prompt <提示词文本或文件路径>');
    /* 先探一下服务端配没配 —— 没配就早点说清楚，别让人等 30 秒才报 503 */
    const base = opts.url.replace(/\/$/, '');
    const status = await (await fetch(`${base}/api/image/status`)).json();
    if (!status.configured) {
      throw new Error(`服务端未启用一键生图：${status.hint ?? '需要 FLOORPLAN_IMAGE_API_KEY'}`
        + `\n  线上：加环境变量 FLOORPLAN_IMAGE_API_KEY`
        + `\n  本机：npm run start:local（会读 ~/.zshenv 的 MINIMAX_API_KEY）`);
    }
    const res = await fetch(`${base}/api/image`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        prompt: promptText,
        reference: opts.reference ?? null,
        aspectRatio: opts.ratio ?? '2:1',
        n: Number(opts.n) || 1,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${data.message ?? data.error ?? '生图失败'}`);
    const first = data.images?.[0];
    if (!first?.dataUrl) throw new Error('生图服务没有返回可用图片');
    /* --out 写 PNG（dataURL → 二进制），而不是把 dataURL 塞进 JSON。
     * 不能走 emit()：它会把 out 写成 JSON，把刚存好的 PNG 覆盖掉。 */
    let wrote = '';
    if (opts.out) {
      const file = resolve(opts.out);
      const buf = Buffer.from(first.dataUrl.split(',')[1] ?? '', 'base64');
      await writeFile(file, buf);
      wrote = file;
    }
    const note = data.failures?.length ? `（${data.failures.length} 项失败）` : '';
    const summary = { images: data.images?.length ?? 0, provider: data.provider, model: data.model, failures: data.failures ?? [] };
    if (opts.json) console.log(JSON.stringify(summary, null, 2));
    else {
      console.log(`✨ 已生成 ${summary.images} 张写实效果图${note}（${data.provider} · ${data.model}）`
        + (wrote ? `\n📄 已写出 ${wrote}` : '\n（加 --out <file.png> 把第一张存成 PNG）'));
    }
    return;
  }

  if (cmd === 'report') {    if (opts.url) {
      const data = await viaHttp(opts.url, 'report', { state: snapshot, planId });
      return emit({ opts, data, human: `📋 体检 ${data.report.score} 分 · ${data.styles.length} 套风格 · ${data.challenges.length} 个挑战` });
    }
    const { challenges } = await import('../../../packages/design-domain/src/challenges.mjs');
    const data = { report: inspectPlan({ state: snapshot, plan }), styles: listStyles(), challenges };
    return emit({ opts, data, human: `📋 体检 ${data.report.score} 分 · ${data.styles.length} 套风格 · ${data.challenges.length} 个挑战` });
  }

  throw new Error(`未知命令 "${cmd}"\n\n${USAGE}`);
}

main().catch(error => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
