/* 2D SVG <defs>：地面材质图案 + 网格（纯函数，返回字符串，无 DOM 依赖）
 *
 * 约定：材料 id → pattern id 为 `m-<matId>`，render 层直接用 `url(#m-<matId>)` 引用。
 * 新增材料需两处配合：
 *   1) packages/design-domain/src/plan/library.mjs 登记条目（名字 / 单价 / 色板）
 *   2) 本文件 PATTERNS 加一条同 id 的图案
 */

export const MAT_PATTERN_ID = matId => `m-${matId}`;
export const GRID_PATTERN_ID = 'grid';

const plank = (id, base, line) => `<pattern id="m-${id}" patternUnits="userSpaceOnUse" width="1800" height="360">
    <rect width="1800" height="360" fill="${base}"/>
    <path d="M0 0H1800M0 180H1800M1200 0V180M600 180V360" stroke="${line}" stroke-width="10"/>
    <path d="M100 70Q500 60 900 85T1700 75M200 260Q700 250 1100 275T1750 262" stroke="${line}" stroke-width="5" fill="none" opacity=".45"/></pattern>`;

const tile = (id, size, base, line) => `<pattern id="m-${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="${base}"/><path d="M0 0H${size}M0 0V${size}" stroke="${line}" stroke-width="10"/></pattern>`;

/* 材料图案表：键 = library.mjs 的材料 id。新增材料只改这里 + library.mjs。 */
export const PATTERNS = {
  wood: plank('wood', '#dcc09a', '#bf9d70'),
  walnut: plank('walnut', '#a57c56', '#80593a'),
  tile800: tile('tile800', 800, '#ece7de', '#d3cabb'),
  tile600: tile('tile600', 600, '#e2e6e3', '#c4cbc6'),
  antislip: tile('antislip', 300, '#d6dbd7', '#b3bab4'),
  marble: `<pattern id="m-marble" patternUnits="userSpaceOnUse" width="1200" height="1200">
    <rect width="1200" height="1200" fill="#f3f0ea"/><path d="M0 0H1200M0 0V1200" stroke="#dcd5c8" stroke-width="10"/>
    <path d="M-50 300C250 260 380 520 700 470S1100 640 1260 600M200 1200C300 950 520 980 640 820" stroke="#d6cfc2" stroke-width="12" fill="none"/></pattern>`,
  terrazzo: `<pattern id="m-terrazzo" patternUnits="userSpaceOnUse" width="500" height="500">
    <rect width="500" height="500" fill="#e8e1d5"/>
    <circle cx="60" cy="80" r="22" fill="#b9a58c"/><circle cx="310" cy="140" r="16" fill="#8fa3a0"/><circle cx="190" cy="330" r="26" fill="#c9b7a2"/>
    <circle cx="420" cy="400" r="18" fill="#a88f76"/><circle cx="90" cy="440" r="12" fill="#8fa3a0"/><circle cx="440" cy="40" r="10" fill="#b9a58c"/></pattern>`,
  carpet: `<pattern id="m-carpet" patternUnits="userSpaceOnUse" width="120" height="120">
    <rect width="120" height="120" fill="#c9c3d3"/><circle cx="30" cy="30" r="8" fill="#bab3c6"/><circle cx="90" cy="90" r="8" fill="#bab3c6"/></pattern>`,
};

export const GRID_PATTERN = `<pattern id="grid" patternUnits="userSpaceOnUse" width="1000" height="1000">
    <path d="M500 0V1000M0 500H1000" stroke="#e5dfd3" stroke-width="8"/><path d="M0 0V1000M0 0H1000" stroke="#d8d0c1" stroke-width="14"/></pattern>`;

/** 全部 <defs> 内容。未知材料自动降级为纯色色板，不渲染纹理。 */
export function buildDefs({ mats = {} } = {}) {
  const parts = Object.entries(PATTERNS).map(([id, svg]) => svg);
  const missing = Object.keys(mats).filter(id => !PATTERNS[id]);
  if (missing.length) {
    const fallbacks = missing.map(id => {
      const sw = mats[id]?.sw ?? '#eee';
      return `<pattern id="${MAT_PATTERN_ID(id)}" patternUnits="userSpaceOnUse" width="400" height="400">
        <rect width="400" height="400" fill="${sw}"/></pattern>`;
    });
    parts.push(fallbacks.join('\n'));
  }
  return parts.join('\n') + GRID_PATTERN;
}
