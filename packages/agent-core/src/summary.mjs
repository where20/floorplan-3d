/* ============================================================
 *  summary.mjs — 把规则层的结构化结果说成人话
 *
 *  工具返回两样东西：一份人话（给聊天里的 AI 与用户看），一份结构化数据
 *  （给程序看）。这里只管人话那一半 —— 数字必须跟结构化结果对得上，
 *  不许出现「另一套算式」，否则 AI 读到的话和 JSON 对不上就会自己编。
 * ============================================================ */

import { getStyle } from '@floorplan/design-domain/play';

const GRADE_TONE = {
  A: '布局基本没问题',
  B: '有几处小毛病',
  C: '需要调整',
  D: '建议重排',
};

/** 射线法：点是否落在多边形内（mm 坐标） */
export function inPoly([px, py], poly) {
  if (!poly?.length) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const yuan = n => `¥${Math.round(n).toLocaleString('zh-CN')}`;

/** 体检结果 → 一段话 */
export function inspectText(report) {
  const tone = GRADE_TONE[report.grade] ?? '';
  const lines = [`户型体检：${report.score} 分（${report.grade} 级）—— ${tone}`];
  if (!report.issues.length) {
    lines.push('没发现家具重叠、挡门、挡窗、越界或通道过满的问题。');
    return lines.join('\n');
  }
  for (const i of report.issues.filter(x => x.severity === 'error')) lines.push(`· 要改：${i.detailZh}`);
  for (const i of report.issues.filter(x => x.severity !== 'error')) lines.push(`· 留意：${i.detailZh}`);
  lines.push(`合计 ${report.stats.errors} 处要改、${report.stats.warnings} 处留意。`);
  return lines.join('\n');
}

/** 一键修复结果 → 一段话 */
export function fixText(result) {
  const lines = [
    `一键修复：${result.before.score} 分 → ${result.after.score} 分（${result.after.grade} 级）`,
    `修掉 ${result.fixed} 处，还剩 ${result.remaining} 处。`,
  ];
  for (const i of result.after.issues.slice(0, 8)) {
    lines.push(`· ${i.severity === 'error' ? '要改' : '留意'}：${i.detailZh}`);
  }
  if (result.after.issues.length > 8) lines.push(`· 还有 ${result.after.issues.length - 8} 处没列出来。`);
  return lines.join('\n');
}

/** 自动布置结果 → 一段话 */
export function layoutText({ plan, next, report, warnings = [] }) {
  const rooms = (plan?.ROOMS ?? []).filter(r => r.counted !== false);
  const covered = rooms.filter(r => next.furniture.some(f => inPoly([f.cx, f.cy], r.poly))).length;
  const lines = [
    `自动布置完成：${next.furniture.length} 件家具，覆盖 ${covered}/${rooms.length} 间房，`
    + `体检 ${report.score} 分（${report.grade} 级）。`,
  ];
  const dropped = warnings.filter(w => /已跳过/.test(w));
  if (dropped.length) {
    lines.push(`注意：${dropped.length} 件家具实时侧没有对应模型，写回时会丢掉（${dropped.slice(0, 3).join('；')}）。`);
  }
  return lines.join('\n');
}

/** 换风格结果 → 一段话 */
export function styleText(styleId, state) {
  const style = getStyle(styleId);
  const rooms = Object.keys(state?.rooms ?? {}).length;
  return `已换成「${style?.name ?? styleId}」风格：${state?.furniture?.length ?? 0} 件家具重新配色，`
    + `${rooms} 间房的地面材料一并换了；位置、尺寸与数量都没动。`;
}

/** 一套方案 → 一段话 */
export function schemeText(scheme) {
  const m = scheme.metrics;
  return [
    `方案 ${scheme.id}：${scheme.name}（${scheme.tagline}）`,
    scheme.lead,
    `· 家具 ${m.furniture} 件，覆盖 ${m.rooms} 间房，体检 ${m.score} 分（${m.grade}）`,
    `· 柜体投影 ${m.storage} ㎡，软装 ${m.decor} 件`,
    `· 收纳：${scheme.brief.storage}`,
    `· 动线：${scheme.brief.flow}`,
  ].join('\n');
}

/** 清单与造价 → 一段话 */
export function quoteText(schedule) {
  const s = schedule.summary;
  const lines = [
    `清单：${s.countedRoomCount} 间房套内 ${s.areaM2} ㎡，墙面 ${s.wallAreaM2} ㎡，家具 ${s.furnitureCount} 件。`,
    `地面造价约 ${yuan(s.flooringCost)}（含 5% 损耗）。`,
  ];
  for (const m of schedule.materials) {
    lines.push(`· ${m.name}：${m.areaM2} ㎡ × ${yuan(m.price)}/㎡ ≈ ${yuan(m.cost)}`);
  }
  const rooms = schedule.rooms.filter(r => r.furniture > 0);
  if (rooms.length) {
    lines.push(`已配家具的房间：${rooms.map(r => `${r.name}（${r.furniture} 件）`).join('、')}。`);
  }
  return lines.join('\n');
}

/** 机位清单 → 一段话 */
export function shotsText(list) {
  return ['可选机位：', ...list.map(s => `· ${s.id}：${s.name} —— ${s.desc}`)].join('\n');
}
