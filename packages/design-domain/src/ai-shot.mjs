/* ============================================================
 *  ai-shot.mjs — 机位 → 写实效果图提示词（纯函数，零依赖）
 *
 *  为什么需要它：
 *    3D 实时渲染没有真正的一次反射与间接光，最多是「有质感的示意图」。
 *    要出写实图，得把某个机位的截图交给生图模型重绘 —— 而效果好坏几乎
 *    全看提示词有没有把「构图 / 结构 / 家具 / 材质 / 光线」锁死。
 *    手写这套提示词要一二十分钟，且很容易漏掉某一件家具。
 *
 *  这里做的事：
 *    输入机位（眼睛位置 + 注视点 + 视场角）与当前方案，输出两样东西：
 *      · frame()  —— 逐件算出家具在画面中的方位（左/中/右 × 前/中/远）与
 *                     门窗开口位置，这是「构图描述」的事实来源，不靠猜；
 *      · prompt() —— 把上面的事实拼成可以直接粘贴的整段提示词。
 *
 *  刻意不做的：
 *    · 不生成英文版。生图模型对中英描述同样有效，两套模板只会分叉。
 *    · 不臆造「窗外的景色 / 具体品牌」。写进去的每一条都能在 state 里查到。
 * ============================================================ */

import { getStyle, roomKind } from './play.mjs';
import { MATS } from './plan/library.mjs';

/* ---------------- 基础 ---------------- */

/** 风格描述用词：只保留「会改变画面观感」的形容词，不写品牌与网红词 */
const TONE = {
  warm: '原木暖调、朴素克制',
  modern: '清爽现代、黑白灰为主',
  korean: '极简韩系、暖白与浅木',
  japandi: '日式侘寂、低饱和自然材质',
  cream: '奶油微暖、圆润柔和',
  industrial: '轻工业、深色金属与水泥质感',
  luxury: '意式轻奢、石材与金属线条',
  nordic: '北欧、浅色木与灰蓝',
  vintage: '复古中古、胡桃木与黄铜',
};

/** 光线档位（与 scene3d 的 MOODS 同名同义） */
const LIGHT = {
  dawn:  { name: '清晨', feel: '低角度冷白晨光，长而柔的阴影，空气清透' },
  noon:  { name: '正午', feel: '高角度中性白光，亮部通透、接触阴影清晰' },
  dusk:  { name: '黄昏', feel: '暖金色斜射光，墙面泛暖，阴影偏长偏柔' },
  night: { name: '夜晚', feel: '室内灯光为主，暖色点光与灯带形成层次，窗外压暗' },
};

/** 房间用途 → 地面材料说法（优先取 state.rooms 里真实用的 mat） */
const matName = id => MATS[id]?.name ?? id;

/* 色板 → 中文色名。生图模型不认识 #e9e2d5，但认识「暖白」「浅橡木」。
 * 取最近邻即可：色板本身就是设计上的近似值，不需要专业色卡级精度。 */
const PALETTE = [
  ['暖白', '#f4efe6'], ['象牙白', '#faf6ec'], ['米杏', '#e9e2d5'], ['燕麦', '#d9cbb6'],
  ['浅橡木', '#d8b88a'], ['原木', '#c9a47b'], ['胡桃木', '#9b7250'], ['深棕', '#6b4f3a'],
  ['雾灰', '#cfd2ce'], ['浅石灰', '#e2e0d9'], ['水泥灰', '#a8a29a'], ['石墨黑', '#34312d'],
  ['雾绿', '#9fb0a4'], ['苔绿', '#7d8f7a'], ['灰蓝', '#8ea3ad'], ['藏青', '#4f6663'],
  ['焦糖', '#b5653a'], ['陶土', '#c08a6a'], ['奶茶', '#d9c3ae'], ['奶油', '#f0e4d0'],
  ['银灰', '#c4c8cb'], ['香槟金', '#cbb28b'], ['墨绿', '#3f5b4a'], ['赭石', '#a3773f'],
];
const rgbOf = hex => {
  const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export function colorName(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(String(hex))) return String(hex);
  const [r, g, b] = rgbOf(hex);
  let best = PALETTE[0][0], bestD = Infinity;
  for (const [name, code] of PALETTE) {
    const [r2, g2, b2] = rgbOf(code);
    /* 加权欧氏距离：人眼对绿色最敏感、蓝色最不敏感 */
    const d = 2 * (r - r2) ** 2 + 4 * (g - g2) ** 2 + 3 * (b - b2) ** 2;
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

/** 方位：把水平夹角归一到「画面最左 / 偏左 / 中央 / 偏右 / 最右」 */
function sideWord(ratio) {
  if (ratio <= -0.66) return '画面最左侧';
  if (ratio <= -0.22) return '画面偏左';
  if (ratio < 0.22) return '画面中央';
  if (ratio < 0.66) return '画面偏右';
  return '画面最右侧';
}

/** 景深：按与本机位的距离分三段，写「前景 / 中景 / 远景」 */
function depthWord(mm) {
  if (mm < 3000) return '前景';
  if (mm < 6500) return '中景';
  return '远景';
}

/** 家具目录里的「人话名」：state 里存了中文名就直接用 */
const nameOf = f => f.name || f.type;

/** 房间名可能带户型底图里的换行/标记，提示词里必须还原成一整句 */
const clean = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** 点到多边形边界的最短距离（mm）；点在内侧也照样算距离 */
function distToPoly([px, py], poly) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x1, y1] = poly[j], [x2, y2] = poly[i];
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    best = Math.min(best, Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)));
  }
  return best;
}

/** 射线法：点是否落在多边形内 */
function inPoly([px, py], poly) {
  if (!poly?.length) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/* ---------------- 机位几何 ---------------- */

/**
 * 机位坐标系。eye / look 用户型毫米坐标（与 state.furniture 同一套），
 * 这样调用方不必关心 3D 世界的米制与原点偏移。
 */
export function shotBasis({ eye, look }) {
  const dx = look[0] - eye[0], dy = look[1] - eye[1];
  const len = Math.hypot(dx, dy) || 1;
  const fwd = [dx / len, dy / len];
  /* 屏幕右方向：户型坐标系 y 向下，右手边 = 前方向顺时针 90° */
  const right = [-fwd[1], fwd[0]];
  return { fwd, right, eye, len };
}

/**
 * 逐件解析画面构图。
 * 返回 { items, openings, fovH, half, inside }：
 *   items     —— 落在视锥内的家具，按距离从近到远
 *   openings  —— 落在视锥内的门洞 / 窗洞
 *   inside    —— 视锥内的家具件数（用于判断机位是否真的拍到东西）
 *
 * onlyRoom：只统计这一间房里的家具。室内有墙，站在客厅看不见子女房的床，
 * 而视锥是个数学扇形、不认识墙 —— 不按房间裁剪，提示词就会把隔壁的家具
 * 写进画面，生图模型照着摆，出来就是两间房拼在一起。
 */
export function frame({ pose, furniture = [], rooms = [], doors = [], wins = [], fovH = 64, onlyRoom = null }) {
  if (!pose?.eye || !pose?.look) throw new TypeError('frame() needs pose {eye, look}');
  const { fwd, right, eye } = shotBasis(pose);
  const half = fovH / 2;
  const liveRoom = onlyRoom ? rooms.find(r => r.id === onlyRoom) : null;
  const roomOf = ([x, y]) => rooms.find(r => {
    if (!r?.poly?.length) return false;
    let inside = false;
    for (let i = 0, j = r.poly.length - 1; i < r.poly.length; j = i++) {
      const [xi, yi] = r.poly[i], [xj, yj] = r.poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  })?.name ?? '';

  const project = ([x, y]) => {
    const vx = x - eye[0], vy = y - eye[1];
    const depth = vx * fwd[0] + vy * fwd[1];
    const lateral = vx * right[0] + vy * right[1];
    return { depth, lateral, deg: Math.atan2(lateral, Math.max(1, depth)) * 180 / Math.PI, dist: Math.hypot(vx, vy) };
  };

  const items = [];
  for (const f of furniture) {
    if (liveRoom && !inPoly([f.cx, f.cy], liveRoom.poly)) continue;   // 隔壁房间的不算
    const p = project([f.cx, f.cy]);
    if (p.depth <= 200) continue;                       // 在机位背后
    if (Math.abs(p.deg) > half) continue;               // 出画
    items.push({
      id: f.id, type: f.type, name: nameOf(f), w: f.w, d: f.d, rot: f.rot ?? 0,
      room: clean(roomOf([f.cx, f.cy])),
      deg: p.deg, dist: p.dist,
      side: sideWord(p.deg / half), depthBand: depthWord(p.dist),
    });
  }
  items.sort((a, b) => a.dist - b.dist);

  const openings = [];
  const push = (list, kind) => list.forEach(o => {
    const r = o.rect;
    if (!r) return;
    const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
    /* 门窗中心通常压在墙上，不在房间内部；用「离房间边界足够近」判断是否属于这间房，
     * 否则客厅机位会把整层六扇门全写进提示词。 */
    if (liveRoom && distToPoly([cx, cy], liveRoom.poly) > 700) return;
    const p = project([cx, cy]);
    if (p.depth <= 200 || Math.abs(p.deg) > half) return;
    const w = Math.max(r[2] - r[0], r[3] - r[1]);
    openings.push({ kind, name: clean(o.name) || (kind === 'win' ? '窗洞' : '门洞'), side: sideWord(p.deg / half), depthBand: depthWord(p.dist), w: Math.round(w) });
  });
  push(doors, 'door'); push(wins, 'win');

  return { items, openings, fovH, half, inside: items.length };
}

/* ---------------- 提示词 ---------------- */

function materialLine(style, rooms) {
  if (!style) return '墙面暖白哑光、地面浅木与浅灰石材，少量黑色线条';
  const floors = new Map();
  for (const r of rooms) {
    if (!r?.mat) continue;
    const key = matName(r.mat);
    if (!floors.has(key)) floors.set(key, []);
    floors.get(key).push(clean(r.name) || r.id);
  }
  const floorTxt = [...floors].slice(0, 4)
    .map(([mat, list]) => `${list.length > 2 ? `${list.slice(0, 2).join('、')}等 ${list.length} 间` : list.join('、')}为${mat}`)
    .join('；');
  return [
    `整体色调 ${style.swatches.map(colorName).join(' / ')}（${TONE[style.id] ?? style.name}）`,
    floorTxt,
    '墙面与柜门哑光，金属件只用少量拉丝银，布艺保留细织纹',
  ].filter(Boolean).join('；');
}

function furnitureLines(items, limit = 14) {
  if (!items.length) return '  画面内没有可辨认的家具，请以建筑空间本身为主体';
  /* 同房间同类型同方位的重复件合并成「同款 N 件」：
   * 四把餐椅、两个床头柜逐条写，只会把提示词撑长而不增加信息。 */
  const groups = new Map();
  for (const it of items) {
    const key = `${it.room}|${it.type}|${it.side}`;
    const cur = groups.get(key);
    if (cur) { cur.n += 1; if (it.dist < cur.dist) Object.assign(cur, { dist: it.dist, depthBand: it.depthBand }); }
    else groups.set(key, { ...it, n: 1 });
  }
  const out = [...groups.values()].sort((a, b) => a.dist - b.dist).slice(0, limit).map(it =>
    `  - ${it.room ? it.room + '：' : ''}${it.name}（${it.w}×${it.d} mm）在${it.side}${it.depthBand}`
    + (it.n > 1 ? `，同款 ${it.n} 件` : ''));
  if (groups.size > limit) out.push(`  - 另有 ${groups.size - limit} 件小件，保持原图的相对位置即可`);
  return out.join('\n');
}

function openingLine(openings) {
  if (!openings.length) return '';
  const door = openings.filter(o => o.kind === 'door');
  const win = openings.filter(o => o.kind === 'win');
  const fmt = arr => [...new Map(arr.map(o => [o.name + o.w + o.side, o])).values()]
    .map(o => `${o.name}（净宽 ${o.w} mm，位于${o.side}${o.depthBand}）`).join('、');
  return [door.length ? `  - 门洞：${fmt(door)}` : '', win.length ? `  - 窗洞：${fmt(win)}` : ''].filter(Boolean).join('\n');
}

/**
 * 生成整段提示词。
 * @param {object} o
 * @param {object} o.plan     户型定义（ROOMS / DOORS / WINS / SLIDES / meta）
 * @param {object} o.state    { furniture, rooms, styleId }
 * @param {object} o.pose     { eye:[x,y], look:[x,y], eyeH, fovH, aspect }
 * @param {string} o.shotName 机位名，例如「客餐厅横幅」
 * @param {string} o.shotKind 机位 id（whole / 房间 id）
 * @param {string} [o.mood]   dawn / noon / dusk / night
 * @param {number} [o.hour]   0–24
 * @param {string} [o.reference] 主图文件名：写进去就要求软装与之一致
 * @param {boolean} [o.banner] 是否要求 2:1 横幅
 */
export function prompt(o = {}) {
  const { plan = {}, state = {}, pose = {}, shotName = '主图', shotKind = 'total', mood = 'noon', hour = 10, reference = '', banner = true } = o;
  const style = state.styleId ? getStyle(state.styleId) : null;
  const rooms = (plan.ROOMS ?? []).map(r => ({ ...r, mat: state.rooms?.[r.id]?.mat ?? r.mat }));
  const fr = frame({
    pose, furniture: state.furniture ?? [], rooms,
    doors: [...(plan.DOORS ?? []), ...(plan.SLIDES ?? []).map(s => ({ ...s, name: s.name ?? '推拉门' }))],
    wins: plan.WINS ?? [],
    fovH: pose.fovH ?? 64,
    /* 全屋斜视是俯瞰，四面墙都不挡；室内机位只认本房间，否则会写进隔壁的家具 */
    onlyRoom: shotKind !== 'whole' && (plan.ROOMS ?? []).some(r => r.id === shotKind) ? shotKind : null,
  });
  const light = LIGHT[mood] ?? LIGHT.noon;
  const hh = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.round(hour % 1 * 60)).padStart(2, '0')}`;
  const total = rooms.reduce((s, r) => s + polyArea(r.poly), 0) / 1e6;
  const head = shots(plan, state).find(s => s.id === shotKind);
  const eyeH = pose.eyeH ? `${pose.eyeH.toFixed(2)} m` : '约 1.5 m';
  const ratio = banner ? '2:1 横幅' : (pose.aspect ? `${pose.aspect.toFixed(2)}:1` : '原图比例');
  /* 全屋斜视是轴测俯瞰，写「机位高度 12 m」会让模型把它当航拍照片重画，
   * 室内细节全糊。这种机位的正确说法是「轴测 / 剖切沙盘」。 */
  const cameraLine = shotKind === 'whole'
    ? `- 相机：等轴斜视（轴测）俯瞰，不是人眼机位；保持原图的空间关系与各房间相对位置，不要改成航拍视角。`
    : `- 相机：机位高度 ${eyeH}，水平视场约 ${Math.round(pose.fovH ?? 64)}°，${head?.desc ?? '站在室内一角向房间内部看'}。`;

  const lines = [
    `# ${shotName}`,
    '',
    `把附上的 Three.js 样板间截图渲染为写实的室内建筑摄影。画幅沿用原图（${ratio}），相机位置、视线方向、透视和画面边界都不变。`,
    '',
    '## 必须完全沿用（不得增删或移动）',
    cameraLine,
    '- 墙体、门窗与阳台开口的位置和宽度，以及各条通道的净宽；不新增隔墙、不改门洞位置。',
    '- 下列家具的数量、尺寸比例、位置、朝向和互相遮挡关系：',
    furnitureLines(fr.items),
    openingLine(fr.openings),
    '',
    '## 材质与软装',
    materialLine(style, rooms) + '。',
    '',
    '## 光线',
    `${light.name} ${hh}：${light.feel}。日光从画面中已存在的窗与阳台开口进入，亮部保留细节，接触阴影自然，竖线保持垂直。`,
    '',
    '## 画面质感',
    `真实的住宅实景摄影：中性白平衡、克制的对比度、轻微的镜头呼吸感；不要 HDR 过曝、不要广角畸变、不要发光边缘。${total > 0 ? `整套住宅约 ${total.toFixed(1)} ㎡。` : ''}`,
    '',
    '## 不要出现',
    '不要添加原图没有的家具、装饰画、地毯、绿植或文字水印；不要改动家具款式与颜色；不要改变房间的相对位置；不要网红奶油风、不要重滤镜。',
    /* 实测最容易跑偏的一条：模型会把镜头「拉近一点更好看」。
     * 一旦推近，滑动对比时两边就对不上了，只能看氛围，看不了差异。 */
    '不要推近或拉远镜头、不要改变画幅比例、不要重排物体在画面中的位置与占画面比例 —— 逐像素对齐原图是硬要求。',
  ];

  if (reference) {
    lines.splice(3, 0,
      `与图 2《${reference}》视为同一套住宅、同一天拍摄：软装逐件匹配图 2 的款式、颜色和面料，只按本机位呈现它们可见的侧面或背面。`,
      '构图与物体位置听本图（图 1），家具款式和材质听主图（图 2）。',
      '');
  }
  return lines.filter(l => l !== null).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const polyArea = poly => (poly?.length ? Math.abs(poly.reduce((s, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return s + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2 : 0);

/* ---------------- 机位清单 ---------------- */

/**
 * 户型的建议机位：全屋斜视 + 面积前四的房间（人眼视角）。
 * 与 scene3d.js 的场景条同序，但这里不依赖 3D —— CLI / 服务端也能用。
 * fovH 只作提示词的默认值，实际以拍照时的相机为准。
 */
export function shots(plan, state) {
  const rooms = (plan?.ROOMS ?? []).filter(r => r.poly?.length && r.counted !== false);
  const kinds = new Map(rooms.map(r => [r.id, roomKind(r.name, r.id)]));
  const DESC = {
    living: '站在客厅一角、略微侧向，把沙发与对面墙同时收进画面',
    dining: '从餐厅过道一侧斜看，餐桌与相邻空间同框',
    bedroom: '站在卧室门口一侧，床与衣柜同时入画',
    kitchen: '站在厨房门口向内看，台面沿墙连续展开',
    bath: '站在卫生间门口向内看，干区与湿区分明',
    balcony: '从室内朝阳台方向看，晾晒设施弱化',
    study: '站在书房一角，书桌与书架同框',
    hall: '从玄关向内看，鞋柜在一侧',
  };
  const list = [{ id: 'whole', name: '全屋斜视', kind: 'whole', desc: '等轴斜视，四个方向同时可见，用于交代整体结构', fovH: 50, eyeH: 12 }];
  [...rooms].sort((a, b) => polyArea(b.poly) - polyArea(a.poly)).slice(0, 4).forEach(r => {
    const kind = kinds.get(r.id);
    list.push({
      id: r.id, name: (state?.rooms?.[r.id]?.name ?? r.name) || r.id, kind,
      desc: DESC[kind] ?? '站在房间一角向内部看，主要家具都收进画面',
      fovH: 64, eyeH: 1.5,
    });
  });
  return list;
}

/** 供 UI 展示：机位名 + 一段可读的构图摘要 */
export function frameSummary(fr) {
  const byRoom = new Map();
  for (const it of fr.items) {
    if (!it.room) continue;
    const cur = byRoom.get(it.room) ?? [];
    cur.push(it.name);
    byRoom.set(it.room, cur);
  }
  return [...byRoom].map(([room, names]) => `${room}：${[...new Set(names)].slice(0, 6).join('、')}`).join('；');
}
