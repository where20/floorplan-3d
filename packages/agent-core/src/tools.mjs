/* ============================================================
 *  tools.mjs — 设计规则工具层
 *
 *  design-domain 里的规则（体检 / 自动布置 / 一键修复 / 换风格 / 三套方案 /
 *  清单报价 / 机位提示词）本来是给网页和 CLI 用的。这一层把它们包成
 *  「AI 能直接调用的工具」：统一入参、统一返回，而且**能作用于真实户型** ——
 *  实时家庭模型（米）先经 plan-bridge 转成设计层（mm），算完再转回去。
 *
 *  约定：
 *   1. 纯函数。工具不改调用方给的对象，返回新的户型；要不要写回由调用方决定
 *      （返回里带 home / design，写回动作在服务端做）。
 *   2. 设备层不参与设计。灯 / 空调 / 场景是真实世界的状态，原样带回。
 *   3. 每个工具都返回 { text, data }：text 是给人（和 AI）看的一段话，
 *      data 是给程序看的结构化结果。两者的数字必须一致。
 *
 *  工具描述与 inputSchema 直接给 MCP 用：schema 里不塞当前户型，
 *  户型默认取运行时的 ctx.home。
 * ============================================================ */

import { inspectPlan, fixIssues, autoLayout, applyStyle, listStyles, getStyle } from '@floorplan/design-domain/play';
import { buildSchemes } from '@floorplan/design-domain/schemes';
import { buildSchedule, scheduleToMarkdown, scheduleToCsv } from '@floorplan/design-domain/schedule';
import { shots, prompt } from '@floorplan/design-domain/ai-shot';
import { bboxOf } from '@floorplan/plan-bridge/geometry';
import { toDesign, fromDesign, carryExtras } from './home.mjs';
import {
  inspectText, fixText, layoutText, styleText, schemeText, quoteText, shotsText,
} from './summary.mjs';

/** 取当前户型：参数里带了 home 就用它，否则用运行时的 ctx.home */
function currentDesign(args, ctx) {
  const input = args?.home ?? ctx?.home;
  if (!input) throw new Error('手上没有户型：先读一次户型，或在参数里带上 home。');
  return toDesign(input);
}

/** 房间多边形的并集外接矩形（mm） */
function roomsBox(plan) {
  const pts = (plan?.ROOMS ?? []).flatMap(r => r.poly ?? []);
  if (!pts.length) return [0, 0, 10000, 10000];
  return bboxOf(pts);
}

/**
 * 缺省机位。
 *
 * studio 的 shot-prompt 要求显式给 pose，理由是「机位选择依赖 3D 相机的净空判定，
 * 服务端不复制那套启发式」—— 这条对浏览器成立：页面里有真正的相机与碰撞判定。
 * 但 AI 从命令行 / MCP 进来时手上只有一张户型图，没有任何相机，
 * 于是这里给一个**明确标注为近似**的角落视角：能出图，但不代表最优机位。
 * 调用方只要给了 pose，就一律用调用方的。
 */
function defaultPose(plan, shot) {
  if (shot.id === 'whole') {
    const [x0, y0, x1, y1] = roomsBox(plan);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { eye: [cx, y1 + 6000], look: [cx, cy], eyeH: 12, fovH: 50, approximate: true };
  }
  const room = (plan?.ROOMS ?? []).find(r => r.id === shot.id);
  if (!room) return { eye: [0, 0], look: [0, 0], eyeH: 1.5, fovH: 64, approximate: true };
  const [x0, y0, x1, y1] = bboxOf(room.poly);
  return {
    eye: [x1 - 260, y1 - 300],
    look: [(x0 + x1) / 2, y0 + 900],
    eyeH: 1.5, fovH: 64, approximate: true,
  };
}

const HOME_SCHEMA = { type: 'object', description: '可选：直接传一套户型。省略时用当前这套。' };

/** 工具注册表：形状与看板的 Agent 工具一致，可直接并进同一份 MCP 工具列表 */
export const DESIGN_TOOLS = [
  {
    name: 'design_inspect',
    group: 'read',
    title: '户型体检',
    description: '给这套户型做一次设计体检：家具互相重叠、挡住门、挡住窗、跑到户型外、通道过满。'
      + '返回评分、等级与逐条问题（每条都能定位到家具或房间）。',
    inputSchema: { type: 'object', properties: { home: HOME_SCHEMA } },
    annotations: { readOnlyHint: true, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const report = inspectPlan({ state: design.state, plan: design.plan });
      return { text: inspectText(report), data: { report, warnings: design.warnings } };
    },
  },

  {
    name: 'design_autolayout',
    group: 'edit',
    title: '自动布置',
    description: '按房间用途重新摆一套家具：床贴墙、床头柜挨床、茶几对着沙发、电视柜在沙发对面、'
      + '餐椅围着餐桌、水槽落在台面上。会替换现有布置，房间与门窗不动。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        styleId: { type: 'string', description: '风格 id，决定配色与地面材料；省略则用设计层默认色' },
        areaCap: { type: 'number', minimum: 0.1, maximum: 0.9, description: '单间房家具占地上限，默认 0.55；调低更留白' },
      },
    },
    annotations: { readOnlyHint: false, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const next = autoLayout(design.plan, { styleId: args.styleId ?? null, areaCap: args.areaCap });
      const out = fromDesign({ ...design, state: next });
      const report = inspectPlan({ state: next, plan: design.plan });
      return {
        text: layoutText({ plan: design.plan, next, report, warnings: out.warnings }),
        data: { report, warnings: out.warnings },
        home: out.home ?? null,
        design: out.design ?? null,
      };
    },
  },

  {
    name: 'design_fix',
    group: 'edit',
    title: '一键修复',
    description: '自动挪开互相重叠、挡住门、挡住窗或跑到户型外的家具。只挪位置，不改尺寸与朝向；'
      + '通道过满这类问题仍要人工删件。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        passes: { type: 'number', minimum: 1, maximum: 10, description: '修复轮数，默认 4' },
      },
    },
    annotations: { readOnlyHint: false, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const result = fixIssues(design.state, design.plan, { passes: args.passes ?? 4 });
      const out = fromDesign({ ...design, state: result.state });
      if (out.home) carryExtras(design.base, out.home);
      return {
        text: fixText(result),
        data: {
          before: result.before, after: result.after,
          fixed: result.fixed, remaining: result.remaining,
          warnings: out.warnings,
        },
        home: out.home ?? null,
        design: out.design ?? null,
      };
    },
  },

  {
    name: 'design_style',
    group: 'edit',
    title: '换风格',
    description: '一键整套换风格：只改家具配色与各房间的地面材料，不动位置、尺寸与数量。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        styleId: { type: 'string', description: `风格 id：${listStyles().map(s => s.id).join(' / ')}` },
      },
    },
    annotations: { readOnlyHint: false, openWorldHint: false },
    async run(args, ctx) {
      const styleId = args.styleId;
      if (!styleId) throw new Error('要指定风格 styleId。');
      if (!getStyle(styleId)) {
        throw new Error(`没有这个风格。可选：${listStyles().map(s => `${s.id}（${s.name}）`).join('、')}`);
      }
      const design = currentDesign(args, ctx);
      const next = applyStyle(design.state, styleId);
      const out = fromDesign({ ...design, state: next });
      if (out.home) carryExtras(design.base, out.home);
      return {
        text: styleText(styleId, next),
        data: { styleId, warnings: out.warnings },
        home: out.home ?? null,
        design: out.design ?? null,
      };
    },
  },

  {
    name: 'design_schemes',
    group: 'edit',
    title: '三套方案',
    description: '同一套户型出三套取舍不同的方案：A 收纳优先 / B 动线优先 / C 采光优先。'
      + '默认只出方案不动户型；带 apply 参数则把其中一套直接落到户型上。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        styleId: { type: 'string', description: '三套方案共用的风格 id' },
        only: { type: 'array', items: { type: 'string', enum: ['A', 'B', 'C'] }, description: '只要其中几套' },
        apply: { type: 'string', enum: ['A', 'B', 'C'], description: '把哪一套落到户型上（会替换现有布置）' },
      },
    },
    annotations: { readOnlyHint: false, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const list = buildSchemes(design.plan, { styleId: args.styleId ?? null, only: args.only ?? null });
      const data = list.map(s => ({
        id: s.id, name: s.name, tagline: s.tagline, lead: s.lead, brief: s.brief, metrics: s.metrics,
      }));
      let home = null;
      let out = null;
      let text = list.map(schemeText).join('\n\n');
      if (args.apply) {
        const picked = list.find(s => s.id === args.apply);
        if (!picked) throw new Error(`没有方案 ${args.apply}（可选 A / B / C）。`);
        out = fromDesign({ ...design, state: picked.state });
        home = out.home ?? null;
        text += `\n\n已套用方案 ${picked.id}（${picked.name}）。`;
      }
      return {
        text,
        data: { schemes: data, warnings: out?.warnings ?? design.warnings },
        home,
        design: out?.design ?? null,
      };
    },
  },

  {
    name: 'design_quote',
    group: 'read',
    title: '清单与报价',
    description: '出装修清单与造价：每间房的面积、地面材料、家具件数，以及地面造价合计。'
      + '要 markdown / csv 可以直接拿去发客户。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        format: { type: 'string', enum: ['json', 'markdown', 'csv'], description: '默认 json（结构化结果）' },
        title: { type: 'string', description: 'Markdown 标题，默认「装修方案清单」' },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const schedule = buildSchedule({ plan: design.plan, state: design.state });
      const format = String(args.format ?? 'json').toLowerCase();
      const text = format === 'csv' ? scheduleToCsv(schedule)
        : format === 'markdown' ? scheduleToMarkdown(schedule, { title: args.title ?? '装修方案清单' })
          : quoteText(schedule);
      return {
        text,
        data: {
          schedule,
          format,
          ...(format === 'markdown' ? { markdown: text } : {}),
          ...(format === 'csv' ? { csv: text } : {}),
        },
      };
    },
  },

  {
    name: 'design_shot_prompt',
    group: 'read',
    title: '机位提示词',
    description: '把某个机位的 3D 截图交给生图模型重绘成写实效果图时用的提示词：'
      + '锁死构图、结构、家具、材质与光线，并明确不要出现什么。',
    inputSchema: {
      type: 'object',
      properties: {
        home: HOME_SCHEMA,
        shotId: { type: 'string', description: '机位 id：whole（全屋斜视）或房间 id；省略则出全屋斜视' },
        pose: {
          type: 'object',
          description: '机位 {eye:[x,y], look:[x,y], eyeH?, fovH?}，毫米坐标。'
            + '省略则按机位自动取一个近似角落视角（未经净空判定，不保证是最好看的角度）。',
        },
        mood: { type: 'string', enum: ['dawn', 'noon', 'dusk', 'night'], description: '光线档位，默认 noon' },
        hour: { type: 'number', description: '小时（0–24），默认 10' },
        reference: { type: 'string', description: '主图文件名；写上就要求软装与主图一致' },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
    async run(args, ctx) {
      const design = currentDesign(args, ctx);
      const list = shots(design.plan, design.state);
      const shot = list.find(s => s.id === args.shotId) ?? list[0];
      if (!shot) throw new Error('这套户型还没有可用机位（房间里得先有形状）。');
      const pose = args.pose ?? defaultPose(design.plan, shot);
      const text = prompt({
        plan: design.plan,
        state: design.state,
        pose,
        shotName: shot.id === 'whole' ? shot.name : `${shot.name}机位`,
        shotKind: shot.id,
        mood: args.mood ?? 'noon',
        hour: Number.isFinite(args.hour) ? args.hour : 10,
        reference: args.reference ?? '',
        banner: true,
      });
      const head = `${shotsText(list)}\n\n${text}`;
      return {
        text: head,
        data: { shots: list, shot, pose, prompt: text },
      };
    },
  },

  {
    name: 'design_styles',
    group: 'read',
    title: '风格清单',
    description: '可选的装修风格：id、名称、色板与地面材料搭配。',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
    async run() {
      const list = listStyles();
      return {
        text: list.map(s => `${s.id}：${s.name}（${s.nameEn}）`).join('\n'),
        data: { styles: list },
      };
    },
  },
];

/** 按名字找工具 */
export const findDesignTool = name => DESIGN_TOOLS.find(t => t.name === name) ?? null;

/** 工具清单（给 MCP / HTTP 列表用），与看板的工具描述同形 */
export function designTools() {
  return DESIGN_TOOLS.map(({ name, title, description, inputSchema, annotations, group }) => ({
    name, title, description, inputSchema, annotations, group,
  }));
}

/**
 * 调一个设计工具。
 * @returns { text, data, home?, design? } —— home / design 有值才需要写回
 */
export async function runDesignTool(name, args = {}, ctx = {}) {
  const tool = findDesignTool(name);
  if (!tool) throw new Error(`没有这个设计工具：${name}`);
  return tool.run(args || {}, ctx);
}
