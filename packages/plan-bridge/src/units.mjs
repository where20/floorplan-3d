/* 单位换算：实时家庭模型用米，设计领域层用毫米。
 *
 * 两边都只在「长度」这一个维度上不一致：坐标、宽深、门宽、墙厚全是长度，
 * 所以换算集中在这里，两个方向的转换函数各自只调一次。 */
export const MM_PER_M = 1000;

/** 米 → 毫米（取整到 1 mm） */
export const toMM = m => Math.round(Number(m) * MM_PER_M);

/** 毫米 → 米（保留 3 位小数，等于 1 mm 精度） */
export const toM = mm => Math.round(Number(mm) / MM_PER_M * 1000) / 1000;

/** 毫米 → 米但保留 4 位小数（墙厚、缝隙这类小量用） */
export const toM4 = mm => Math.round(Number(mm) / MM_PER_M * 10000) / 10000;

/** 角度取整到 1°，并折到 [0, 360) */
export function normDeg(deg) {
  const d = Math.round(Number(deg) || 0) % 360;
  return d < 0 ? d + 360 : d;
}
