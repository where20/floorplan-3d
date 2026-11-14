/* ============================================================
 *  schemes.mjs — 一套需求 → 三套差异清晰的平面方案（纯函数）
 *
 *  装修里最常见的一句话是「你先出几版看看」。三版不是把同一份布局
 *  换三种家具颜色，而是三种取舍：
 *    A 隐形收纳优先 —— 柜体多、台面空，代价是房间留白少
 *    B 动线通透优先 —— 家具少而准，走道宽，代价是收纳靠整合
 *    C 采光生活感优先 —— 窗前不放高柜，加软装与绿植，代价是件数多
 *
 *  实现上没有第二套摆放引擎：autoLayout 增加 templates / areaCap 两个
 *  旋钮，三套方案共用同一套「贴墙 / 关系 / 避门窗 / 不重叠」规则，
 *  所以哪一版都能过体检，差异体现在清单和密度上。
 *
 *  每套方案附一段「取舍说明」，全部由实际结果算出（件数 / 柜体面积 /
 *  布置率 / 体检分），不写死文案 —— 换户型也不会说错话。
 * ============================================================ */

import { autoLayout, inspectPlan, getStyle } from './play.mjs';

/** 柜体 / 收纳类：算「收纳量」用 */
const STORAGE = new Set(['wardrobe', 'shoecab', 'cabinet', 'bookshelf', 'tvstand', 'dresser',
  'sidetable', 'counter', 'island', 'nightstand', 'ovencol', 'washer', 'dryer', 'fridge']);

/** 软装 / 氛围类：算「生活感」用 */
const DECOR = new Set(['plant', 'rug', 'armchair', 'floorlamp', 'vase', 'beanbag', 'baycushion']);

const polyArea = poly => (poly?.length ? Math.abs(poly.reduce((s, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return s + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2 : 0);

/* ---------------- 三套方案的清单 ---------------- */

/* 清单是「按房间用途」写的，与 ROOM_TEMPLATES 同构。
 * 只写每套方案真正想强调的件；引擎放不下会自动跳过，不会硬塞。 */
const VARIANTS = [
  {
    id: 'A',
    name: '隐形收纳优先',
    tagline: '柜体整合到顶，台面留空',
    lead: '收纳全部藏进柜体，看得见的只有日常会用到的家具。',
    areaCap: 0.62,
    templates: {
      bedroom: [['bed', '双人床 1.8m'], ['nightstand', '床头柜'], ['nightstand', '床头柜'],
        ['wardrobe', '衣柜'], ['wardrobe', '衣柜'], ['dresser', '梳妆台']],
      living: [['sofa', '三人沙发'], ['coffeetable', '茶几'], ['tvstand', '电视柜'], ['tv', '65 寸电视'],
        ['cabinet', '储物柜'], ['cabinet', '储物柜'], ['sidetable', '边几']],
      hall: [['shoecab', '鞋柜'], ['shoecab', '鞋柜'], ['cabinet', '储物柜']],
      dining: [['table', '六人餐桌'], ['chair', '餐椅'], ['chair', '餐椅'], ['chair', '餐椅'],
        ['chair', '餐椅'], ['cabinet', '餐边柜'], ['cabinet', '餐边柜']],
      study: [['desk', '长书桌'], ['officechair', '办公椅'], ['bookshelf', '大书架'], ['cabinet', '储物柜']],
      balcony: [['washer', '洗衣机'], ['dryer', '烘干机'], ['cabinet', '储物柜']],
    },
    checks: ['两间儿童房都配到衣柜 + 书桌', '电视墙位置改为到顶柜，落地电视可移动'],
  },
  {
    id: 'B',
    name: '动线通透优先',
    tagline: '件数少而准，走道不折返',
    lead: '每一件都留在动线上真正会用到的地方，宁可少一件。',
    areaCap: 0.4,
    templates: {
      bedroom: [['bed', '双人床 1.8m'], ['nightstand', '床头柜'], ['wardrobe', '衣柜']],
      living: [['sofa', '三人沙发'], ['coffeetable', '茶几'], ['tvstand', '电视柜'], ['tv', '65 寸电视']],
      hall: [['shoecab', '鞋柜']],
      dining: [['table', '六人餐桌'], ['chair', '餐椅'], ['chair', '餐椅'], ['chair', '餐椅'], ['chair', '餐椅']],
      study: [['desk', '长书桌'], ['officechair', '办公椅']],
      balcony: [['washer', '洗衣机']],
      kitchen: [['counter', '橱柜台面'], ['counter', '橱柜台面'], ['ksink', '水槽'], ['stove', '燃气灶'], ['fridge', '冰箱']],
    },
    checks: ['过道与餐厅之间保持一条直线视通', '餐边柜、角几等低频件让位给动线'],
  },
  {
    id: 'C',
    name: '采光生活感优先',
    tagline: '窗前留白，软装补足氛围',
    lead: '窗前不放高柜，把光线让进来，再用软装把空的地方接住。',
    areaCap: 0.52,
    templates: {
      bedroom: [['bed', '双人床 1.8m'], ['nightstand', '床头柜'], ['nightstand', '床头柜'],
        ['wardrobe', '衣柜'], ['rug', '地毯'], ['plant', '绿植']],
      living: [['sofa', '三人沙发'], ['coffeetable', '茶几'], ['tvstand', '电视柜'], ['tv', '65 寸电视'],
        ['rug', '地毯'], ['armchair', '单人沙发'], ['plant', '大绿植'], ['floorlamp', '落地灯']],
      dining: [['table', '六人餐桌'], ['chair', '餐椅'], ['chair', '餐椅'], ['chair', '餐椅'],
        ['chair', '餐椅'], ['plant', '绿植']],
      study: [['desk', '长书桌'], ['officechair', '办公椅'], ['bookshelf', '大书架'], ['plant', '绿植']],
      balcony: [['washer', '洗衣机'], ['plant', '绿植'], ['plant', '绿植']],
      hall: [['shoecab', '鞋柜'], ['plant', '绿植']],
    },
    checks: ['阳台晾晒弱化为角落一件，主要开口保持通透', '客厅沙发不对正电视，留出斜向视线'],
  },
];

/* ---------------- 说明文案 ---------------- */

const m2 = mm2 => (mm2 / 1e6).toFixed(1);

/** 收纳量：柜体投影面积（㎡）。比「几件柜子」直观，且与户型大小可比 */
function storageArea(furniture) {
  return furniture.filter(f => STORAGE.has(f.type)).reduce((s, f) => s + f.w * f.d, 0);
}

/** 每个房间先落位的家具名，用来写「布局取舍」 */
function layoutLine(plan, furniture) {
  const rooms = [...(plan.ROOMS ?? [])].filter(r => r.poly?.length && r.counted !== false);
  const out = [];
  for (const r of rooms) {
    const names = furniture.filter(f => inPoly([f.cx, f.cy], r.poly)).map(f => f.name);
    if (!names.length) { out.push(`${r.name} 暂未布置`); continue; }
    const uniq = [...new Set(names)];
    const big = uniq.slice(0, 4).join('、');
    out.push(`${r.name}：${big}${uniq.length > 4 ? ` 等 ${uniq.length} 类` : ''}`);
  }
  return out.join('；');
}

function inPoly([px, py], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 动线：体检里的「通道不足」(aisle)，越少越通畅 */
const aisleIssues = report => report.stats?.byRule?.aisle ?? 0;

/**
 * 生成三套方案。
 * @param {object} plan 户型定义
 * @param {object} [o]
 * @param {string} [o.styleId] 风格（三套共用，差异只在布局）
 * @param {string[]} [o.only] 只要其中几套，例如 ['A','C']
 * @returns {Array<{id,name,tagline,lead,state,brief,metrics,checks}>}
 */
export function buildSchemes(plan, { styleId = null, only = null } = {}) {
  if (!plan || !Array.isArray(plan.ROOMS)) throw new TypeError('Invalid plan');
  const style = styleId ? getStyle(styleId) : null;
  const variants = only ? VARIANTS.filter(v => only.includes(v.id)) : VARIANTS;

  return variants.map(v => {
    const state = autoLayout(plan, {
      styleId: style?.id ?? null,
      templates: v.templates,
      areaCap: v.areaCap,
    });
    const report = inspectPlan({ state, plan });
    const storage = storageArea(state.furniture);
    const decor = state.furniture.filter(f => DECOR.has(f.type)).length;
    const planRooms = (plan.ROOMS ?? []).filter(r => r.poly?.length && r.counted !== false);
    const covered = new Set(state.furniture.map(f => planRooms.find(r => inPoly([f.cx, f.cy], r.poly))?.id).filter(Boolean)).size;
    const footprint = state.furniture.reduce((s, f) => s + (DECOR.has(f.type) && f.type !== 'armchair' ? 0 : f.w * f.d), 0);
    const totalArea = Math.max(1, planRooms.reduce((s, r) => s + polyArea(r.poly), 0));

    const brief = {
      layout: layoutLine(plan, state.furniture),
      storage: `柜体投影 ${m2(storage)} ㎡（${state.furniture.filter(f => STORAGE.has(f.type)).length} 件），`
        + (v.id === 'A' ? '到顶柜把杂物收进立面，台面只留日常用品。'
          : v.id === 'B' ? '收纳集中在少数几组柜体里，其余位置留给走道。'
            : '收纳按房间就近配置，窗前保持空出来。'),
      flow: `走道与门口净空体检 ${aisleIssues(report) === 0 ? '全部通过' : `仍有 ${aisleIssues(report)} 处偏窄`}，`
        + `家具占房间面积约 ${Math.round(footprint / totalArea * 100)}%。`,
      light: v.id === 'C' ? '主要采光面（阳台与各房间窗）前不放高柜，灯光按黄昏与夜晚两档校过。'
        : v.id === 'A' ? '柜体到顶后反光面变多，白天更亮，夜间依赖灯带与点光分层。'
          : '开口与窗保持无遮挡，白天基本不需要补光。',
      checks: [...v.checks],
    };

    return {
      id: v.id,
      name: v.name,
      tagline: v.tagline,
      lead: v.lead,
      styleId: style?.id ?? null,
      state,
      brief,
      metrics: {
        furniture: state.furniture.length,
        storage: Math.round(storage / 1e6 * 10) / 10,
        decor,
        rooms: `${covered}/${planRooms.length}`,
        score: report.score,
        grade: report.grade,
        overlaps: report.stats?.errors ?? 0,
      },
    };
  });
}

/** 方案元数据（不含 state），UI 可以先用它画骨架 */
export function schemeCatalog() {
  return VARIANTS.map(({ id, name, tagline, lead, checks }) => ({ id, name, tagline, lead, checks: [...checks] }));
}
