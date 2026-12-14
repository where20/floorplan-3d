/* ============================================================
 *  static-host.mjs — 这是不是一个「纯静态托管」的站点？
 *
 *  看板演示页会去问本机的 AI 接入层要户型（fetch('/plan.json')），
 *  那是**绝对路径**：
 *    - 本机跑家庭服务（http://127.0.0.1:3000/house/）→ 问得到 ✓
 *    - GitHub Pages 那种子路径静态站 → 必然 404，还会在控制台留一条红字
 *  所以静态托管上就别问了，直接用打包进来的演示户型。
 *
 *  纯函数，方便单测。
 * ============================================================ */

/** 认得出的静态托管主机名后缀 */
export const STATIC_HOSTS = ['github.io', 'gitlab.io', 'netlify.app', 'vercel.app'];

/**
 * 这个主机名是不是静态托管？
 * @param {string} hostname  形如 where20.github.io
 */
export function isStaticHost(hostname = '') {
  const host = String(hostname).toLowerCase();
  if (!host) return false;
  return STATIC_HOSTS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}
