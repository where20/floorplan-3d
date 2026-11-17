/* ============================================================
 *  share.mjs — 分享卡数据（纯函数，零 DOM / 零第三方依赖）
 *
 *  解决什么：
 *    仓库里已经有「体检评分 / 面积 / 造价 / 风格 / 图纸」这些能力，
 *    但它们散在属性面板、清单卡片、玩法面板里，客户只能自己拼。
 *    分享卡把它们组合成一张竖版信息图的**数据**，
 *    网页端负责画成 PNG，HTTP / CLI 拿同一份数据去发小红书 / 微信。
 *
 *  设计约束：
 *    · 不重复造算式 —— 面积 / 造价走 schedule.mjs，评分走 play.mjs 的 inspectPlan
 *    · 不依赖 DOM —— CLI 和服务端也能跑
 *    · 文案中英都在数据里带一份，语言由调用方选
 * ============================================================ */

import { buildSchedule } from './schedule.mjs';
import { inspectPlan, getStyle } from './play.mjs';

/** 分享卡默认尺寸（竖版 3:4，适配小红书 / 朋友圈） */
export const SHARE_CARD = Object.freeze({ width: 1080, height: 1440 });

const round = (n, d = 2) => {
  const k = 10 ** d;
  return Math.round(n * k) / k;
};

const yuan = n => `¥${Math.round(n).toLocaleString('zh-CN')}`;

/** 评分对应的档位配色（分享卡用中性色系，不抢图纸的视觉） */
export const GRADE_TONE = Object.freeze({
  A: { zh: '优秀', en: 'Excellent', color: '#3f7d58' },
  B: { zh: '良好', en: 'Good', color: '#5b7f3a' },
  C: { zh: '及格', en: 'Fair', color: '#b58a3a' },
  D: { zh: '待优化', en: 'Needs work', color: '#b06040' },
});

/**
 * 生成一张分享卡的数据。
 *
 * @param {object} o
 * @param {object} o.plan   户型定义（ROOMS / meta / EXTENT）
 * @param {object} o.state  方案快照（furniture / rooms / styleId）
 * @param {string} [o.lang] 'zh' | 'en'，决定文案语言（默认 zh）
 * @param {string} [o.author] 署名（设计师 / 工作室），显示在页脚
 * @returns {object} 分享卡数据
 */
export function buildShareCard({ plan, state, lang = 'zh', author = '' } = {}) {
  const en = lang === 'en';
  const schedule = buildSchedule({ plan, state });
  const report = inspectPlan({ state, plan });
  const style = state?.styleId ? getStyle(state.styleId) : null;
  const tone = GRADE_TONE[report.grade] ?? GRADE_TONE.C;
  const { summary } = schedule;

  const meta = plan?.meta ?? {};
  const planName = meta.name ?? '户型方案';
  const rooms = schedule.rooms.map(r => ({
    name: r.name,
    areaM2: r.areaM2,
    counted: r.counted,
    /* 飘窗标记独立成字段：房间名本身可能已经带「飘窗」二字
     * （内置户型就叫「主卧飘窗」），再拼一次就成了「主卧飘窗（飘窗）」。 */
    bay: !r.counted,
    matName: r.matName,
  }));

  return {
    lang: en ? 'en' : 'zh',
    title: en ? 'Floor Plan Proposal' : '全屋装修方案',
    subtitle: en
      ? `${planName} · ${summary.countedRoomCount} rooms · ${summary.areaM2} m²`
      : `${planName} · ${summary.countedRoomCount} 个使用房间 · ${summary.areaM2} m²`,
    planName,
    author: author || '',
    style: style
      ? { id: style.id, name: en ? style.nameEn : style.name, swatches: [...style.swatches] }
      : null,
    score: report.score,
    grade: report.grade,
    gradeLabel: en ? tone.en : tone.zh,
    gradeColor: tone.color,
    issues: { errors: report.stats.errors, warnings: report.stats.warnings },
    metrics: [
      { key: 'area', label: en ? 'Net area' : '套内面积', value: `${summary.areaM2}`, unit: 'm²' },
      { key: 'rooms', label: en ? 'Rooms' : '房间', value: `${summary.countedRoomCount}`, unit: en ? 'rms' : '间' },
      { key: 'furniture', label: en ? 'Furniture' : '家具', value: `${summary.furnitureCount}`, unit: en ? 'pcs' : '件' },
      { key: 'cost', label: en ? 'Flooring' : '地面造价', value: yuan(summary.flooringCost), unit: '' },
    ],
    rooms,
    styleSwatches: style ? [...style.swatches] : [],
    footer: en
      ? 'Generated with Floorplan Studio'
      : '由 全屋平面图工坊 生成',
  };
}

/** 分享卡文案（贴小红书 / 微信用），只依赖同一份卡片数据 */
export function shareCardToText(card, { lang = card?.lang ?? 'zh' } = {}) {
  const en = lang === 'en';
  const lines = [];
  lines.push(`# ${card.title}`);
  lines.push('');
  lines.push(card.subtitle);
  if (card.style) lines.push(`${en ? 'Style' : '风格'}：${card.style.name}`);
  lines.push(`${en ? 'Score' : '体检评分'}：${card.score} / 100 （${card.grade} · ${card.gradeLabel}）`);
  lines.push(`${en ? 'Net area' : '套内面积'}：${card.metrics[0].value} m²`);
  lines.push(`${en ? 'Furniture' : '家具'}：${card.metrics[2].value} ${en ? 'pcs' : '件'}`);
  lines.push(`${en ? 'Flooring cost' : '地面造价'}：${card.metrics[3].value}`);
  lines.push('');
  lines.push(`| ${en ? 'Room' : '房间'} | ${en ? 'Area(m²)' : '面积(m²)'} | ${en ? 'Flooring' : '地面'} |`);
  lines.push(`| --- | ---: | --- |`);
  for (const r of card.rooms) {
    /* 房间名可能已经自带「飘窗」二字（内置户型就叫「主卧飘窗」），别补两次 */
    const label = (r.bay && !/飘窗|bay/i.test(r.name))
      ? `${r.name}${en ? ' (bay)' : '（飘窗）'}`
      : r.name;
    lines.push(`| ${label} | ${r.areaM2} | ${r.matName} |`);
  }
  return lines.join('\n');
}

/** 分享卡数据 + 文案打包（CLI / HTTP 直接用） */
export function buildShareBundle(options = {}) {
  const card = buildShareCard(options);
  return { card, markdown: shareCardToText(card) };
}
