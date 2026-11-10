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
 * ============================================================ */

const WOOD = '#b98f66';
const BRASS = { color: '#c9a227', roughness: 0.32, metalness: 0.85 };
const LINEN = { color: '#f2ece1', roughness: 0.92, side: 2 };   // side:2 = DoubleSide，灯罩内壁也要可见

/** 边几：圆形台面 + 下层置物板 + 四条收分腿 */
const sideTable = {
  name: 'dsl-sidetable',
  material: WOOD,
  parts: [
    { name: 'top', shape: 'rbox', size: [420, 26, 420], radius: 12, at: [0, 534, 0], material: { color: WOOD, roughness: 0.5 } },
    { name: 'shelf', shape: 'rbox', size: [340, 16, 340], radius: 8, at: [0, 176, 0], material: { color: '#a97f57', roughness: 0.6 } },
    { name: 'leg', shape: 'cyl', r: 13, r2: 17, h: 534, seg: 16, at: [-165, 0, -165], mirror: 'xz', material: BRASS },
    { name: 'brace', shape: 'box', size: [300, 10, 10], at: [0, 60, 0], rot: [0, 45, 0], material: BRASS },
  ],
};

/** 落地灯：底盘 + 灯杆 + 布罩（旋转体）+ 灯头 */
const floorLamp = {
  name: 'dsl-floorlamp',
  material: BRASS,
  parts: [
    { name: 'base', shape: 'cyl', r: 165, h: 32, seg: 40, at: [0, 0, 0] },
    { name: 'pole', shape: 'cyl', r: 11, h: 1400, seg: 16, at: [0, 32, 0], material: '#3a3a3c' },
    { name: 'shade', shape: 'lathe', at: [0, 1080, 0], seg: 44, material: LINEN,
      profile: [[34, 0], [150, 8], [172, 190], [150, 336], [34, 344]] },
    { name: 'cap', shape: 'cyl', r: 30, h: 14, seg: 24, at: [0, 1424, 0], material: BRASS },
  ],
};

/** 书架：两侧板 + 背板 + 五层隔板（repeat 一行搞定） */
const bookShelf = {
  name: 'dsl-bookshelf',
  material: '#9a7355',
  parts: [
    { name: 'side', shape: 'box', size: [26, 1800, 320], at: [-437, 0, 0], mirror: 'x' },
    { name: 'back', shape: 'box', size: [900, 1800, 10], at: [0, 0, -155], material: { color: '#8a664a', roughness: 0.7 } },
    { name: 'board', shape: 'box', size: [848, 20, 300], at: [0, 12, 0], repeat: { count: 6, step: [0, 340, 0] }, material: { color: '#b08968', roughness: 0.55 } },
    { name: 'kick', shape: 'box', size: [848, 60, 18], at: [0, 0, 140], material: '#7d5b41' },
  ],
};

/* 2D 图例小工具：坐标原点 = 家具中心（与 render/furniture-svg.mjs 的约定一致） */
const STROKE = 'stroke="#3d3a34" stroke-width="1" vector-effect="non-scaling-stroke"';
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${Math.max(0, r)}" fill="${fill}" ${STROKE} ${extra}/>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" ${STROKE} ${extra}/>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${STROKE} ${extra}/>`;

export const SAMPLE_PARTS = Object.freeze([
  {
    type: 'dsl-sidetable', name: '边几（参数化）', w: 420, d: 420, color: WOOD, cat: '参数化 · 零件程序',
    parts: sideTable,
    svg: (w, d, c) => circle(0, 0, Math.min(w, d) / 2, c)
      + circle(0, 0, Math.min(w, d) * 0.14, 'none', 'stroke-dasharray="5 4"')
      + circle(0, 0, Math.min(w, d) * 0.46, 'none', 'opacity=".45"'),
  },
  {
    type: 'dsl-floorlamp', name: '落地灯（参数化）', w: 360, d: 360, color: '#e8d9b5', cat: '参数化 · 零件程序', noLabel: true,
    parts: floorLamp,
    svg: (w, d, c) => circle(0, 0, Math.min(w, d) / 2, '#fff6dd', 'fill-opacity=".85"')
      + circle(0, 0, Math.min(w, d) * 0.34, 'none', 'stroke-dasharray="4 3"')
      + circle(0, 0, Math.min(w, d) * 0.07, c),
  },
  {
    type: 'dsl-bookshelf', name: '书架（参数化）', w: 900, d: 320, color: '#9a7355', cat: '参数化 · 零件程序',
    parts: bookShelf,
    svg: (w, d, c) => rect(-w / 2, -d / 2, w, d, c)
      + [0.18, 0.36, 0.54, 0.72, 0.9].map(k => line(-w / 2 + 20, -d / 2 + d * k, w / 2 - 20, -d / 2 + d * k)).join('')
      + line(-w / 2 + 26, -d / 2, -w / 2 + 26, d / 2, 'opacity=".5"') + line(w / 2 - 26, -d / 2, w / 2 - 26, d / 2, 'opacity=".5"'),
  },
]);

/**
 * 把示例登记进插件表。重复登记（热重载 / 二次 import）只警告不抛错，
 * 否则整块编辑器会因为一条家具重名而挂掉。
 */
export function registerSampleParts(register) {
  for (const def of SAMPLE_PARTS){
    try { register(def); }
    catch (err) { console.warn('[parts-samples]', def.type, err.message); }
  }
  return SAMPLE_PARTS.length;
}
