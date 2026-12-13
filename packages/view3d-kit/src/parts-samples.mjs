/* ============================================================
 *  view3d/parts-samples.mjs — 用零件程序写的家具（DSL 的活样例）
 *
 *  这三件家具不写一行 three.js：全部是 core/parts-spec.mjs 的 spec，
 *  经 view3d/parts.mjs 构建。作用是
 *    1. 让「参数化家具」这条路真的出现在家具库里（点一下就能摆）；
 *    2. 给写新家具的人（或 LLM）一份能直接改的模板。
 *
 *  改法：复制一段 spec，改尺寸 / 名称 / points 即可，不需要碰任何渲染代码。
 *  单位 mm，原点 = 家具中心底面，背面朝 -z。
 *
 *  ⚠️ 为什么 spec 直接从 parts-kit.mjs 取，而不是在这里另写一份：
 *    早期这里独立写了边几 / 落地灯 / 书架三份 spec，后来 parts-kit.mjs
 *    又写了同名三件 —— 两份同名 type 抢同一个注册位，谁先注册谁生效。
 *    结果是：kit 的**参数化版**被 samples 的**写死版**顶掉，
 *    控制台只留下一条「already registered」警告，看起来像无害的重复，
 *    实际上是「参数化家具在这三件上根本没生效」。
 *
 *    现在这里只保留**自己的 2D 图例**（三件更细致的画法），
 *    spec 与注册统一由 parts-kit.mjs / parts-kit-reg.mjs 负责 ——
 *    一份源，永不漂移；每个 type 只注册一次。
 * ============================================================ */

import { DSL_FURNITURE } from './parts-kit.mjs';

const WOOD = '#b98f66';

/* 2D 图例小工具：坐标原点 = 家具中心（与 render/furniture-svg.mjs 的约定一致） */
const STROKE = 'stroke="#3d3a34" stroke-width="1" vector-effect="non-scaling-stroke"';
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${Math.max(0, r)}" fill="${fill}" ${STROKE} ${extra}/>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" ${STROKE} ${extra}/>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;

/**
 * 三件样例的精细 2D 图例。
 * 键是 DSL type；值是 (w,d,color) => SVG 片段。
 * parts-kit-reg.mjs 在登记时优先用这里的图例 —— 它们比内建图例更细
 * （书架画了层板、落地灯画了灯罩边），值得单独保留。
 */
export const SAMPLE_SVG = Object.freeze({
  'dsl-sidetable': (w, d, c) => circle(0, 0, Math.min(w, d) / 2, c)
    + circle(0, 0, Math.min(w, d) * 0.14, 'none', 'stroke-dasharray="5 4"')
    + circle(0, 0, Math.min(w, d) * 0.46, 'none', 'opacity=".45"'),
  'dsl-floorlamp': (w, d, c) => circle(0, 0, Math.min(w, d) / 2, '#fff6dd', 'fill-opacity=".85"')
    + circle(0, 0, Math.min(w, d) * 0.34, 'none', 'stroke-dasharray="4 3"')
    + circle(0, 0, Math.min(w, d) * 0.07, c),
  'dsl-bookshelf': (w, d, c) => rect(-w / 2, -d / 2, w, d, c)
    + [0.18, 0.36, 0.54, 0.72, 0.9].map(k => line(-w / 2 + 20, -d / 2 + d * k, w / 2 - 20, -d / 2 + d * k)).join('')
    + line(-w / 2 + 26, -d / 2, -w / 2 + 26, d / 2, 'opacity=".5"') + line(w / 2 - 26, -d / 2, w / 2 - 26, d / 2, 'opacity=".5"'),
});

/**
 * 三件样例（给人看的「DSL 长这样」示例，也用于文档与测试）。
 * 这里**不注册** —— 注册统一走 parts-kit-reg.mjs，保证每个 type 只注册一次。
 */
export const SAMPLE_PARTS = Object.freeze([
  {
    type: 'dsl-sidetable', name: '边几（参数化）', w: 500, d: 500, color: WOOD, cat: '参数化 · 零件程序',
    parts: DSL_FURNITURE['dsl-sidetable'],
    svg: SAMPLE_SVG['dsl-sidetable'],
  },
  {
    type: 'dsl-floorlamp', name: '落地灯（参数化）', w: 450, d: 450, color: '#e8d9b5', cat: '参数化 · 零件程序', noLabel: true,
    parts: DSL_FURNITURE['dsl-floorlamp'],
    svg: SAMPLE_SVG['dsl-floorlamp'],
  },
  {
    type: 'dsl-bookshelf', name: '书架（参数化）', w: 900, d: 320, color: '#9a7355', cat: '参数化 · 零件程序',
    parts: DSL_FURNITURE['dsl-bookshelf'],
    svg: SAMPLE_SVG['dsl-bookshelf'],
  },
]);

