/* ============================================================
 *  house-link.mjs — 工作台顶部的「看板」入口
 *
 *  「家庭服务」（apps/house）把家庭看板挂在 /house/，工作台一键就能跳过去，
 *  两个页面看的是同一个家。
 *
 *  但单独跑工作台（pnpm start:studio）时那个地址根本不存在 ——
 *  所以这个按钮默认藏着，服务端 /api/health 说 house:true 才显示。
 *  与其让用户点到一个 404，不如一开始就不给。
 * ============================================================ */

/** 看板挂在哪个前缀下（与家庭服务保持一致） */
export const HOUSE_LINK_HREF = '/house/';

/**
 * 按服务端的健康检查结果显示 / 隐藏「看板」入口。
 * @param health  /api/health 的返回值（{ house: boolean }）
 * @param doc     文档对象，便于测试
 * @returns 是否显示了看板入口
 */
export function applyHouseLink(health, doc = globalThis.document) {
  const link = doc?.querySelector?.('#houseLink');
  if (!link) return false;
  const on = Boolean(health?.house);
  if (on) link.removeAttribute('hidden');
  else link.setAttribute('hidden', '');
  return on;
}

/**
 * 问服务端一句「这是家庭服务吗」，然后决定显不显示。
 * 问不到（服务没起 / 老版本）就当作不是 —— 多一个按钮总比坏链接强。
 */
export async function initHouseLink({ fetchImpl = fetch, doc = globalThis.document } = {}) {
  try {
    const res = await fetchImpl('/api/health', { headers: { accept: 'application/json' } });
    if (!res.ok) return false;
    return applyHouseLink(await res.json(), doc);
  } catch {
    return false;
  }
}
