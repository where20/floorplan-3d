/* 家具占地表（米）——实时家庭模型的唯一权威副本。
 *
 * 原件在 ha-house3d 的 web/src/three/furniture.js 里（footprint()），
 * 那份只服务于 2D 编辑器；搬进 monorepo 后两边共用这一张表，
 * 免得「编辑器里看到的占地」和「3D 里画出来的占地」对不上。
 *
 * 字段：
 *   w / d   默认宽深（米）
 *   adjust  3D 模型在标称宽度之外额外加出的部分（床架 10 cm）
 *   fixed   占地与标称宽度无关（这类家具实时侧根本不读 width）
 *   sizeOnly 只有 size 有效、width 不参与计算（地毯）
 *   depthFrom 深度从条目的另一个字段取（楼梯的进深写在 depth 上）
 */
export const FOOTPRINTS = {
  rug:        { w: 2,    d: 1.4,  sizeOnly: true },
  sofa:       { w: 2.2,  d: 0.95 },
  armchair:   { w: 0.92, d: 0.88, fixed: true },
  coffeeTable:{ w: 1.1,  d: 0.58 },
  tv:         { w: 1.7,  d: 0.4 },
  tvStand:    { w: 1.5,  d: 0.4 },
  sideboard:  { w: 1.6,  d: 0.42 },
  diningSet:  { w: 1.8,  d: 1.9 },
  island:     { w: 2,    d: 1.1 },
  kitchen:    { w: 3,    d: 0.62 },
  fridge:     { w: 0.7,  d: 0.68, fixed: true },
  bed:        { w: 1.6,  d: 2.14, adjust: 0.1 },
  nightstand: { w: 0.46, d: 0.4, fixed: true },
  dresser:    { w: 1.3,  d: 0.45 },
  plant:      { w: 0.45, d: 0.45, fixed: true },
  vanity:     { w: 1,    d: 0.5 },
  bathtub:    { w: 1.7,  d: 0.78, fixed: true },
  toilet:     { w: 0.4,  d: 0.66, fixed: true },
  desk:       { w: 1.4,  d: 0.65 },
  wardrobe:   { w: 1.6,  d: 0.6 },
  bookshelf:  { w: 1,    d: 0.32 },
  stairs:     { w: 1,    d: 2.8, depthFrom: 'depth' },
};

export const DEFAULT_FOOTPRINT = { w: 0.6, d: 0.6 };

/** 取某个实时家具类型的占地默认值 */
export function footprintOf(type) {
  return FOOTPRINTS[type] ?? DEFAULT_FOOTPRINT;
}

/** 实时家具条目 → 占地 [宽, 深]（米）。
 *  size 优先于 width：实时模型里地毯只认 size。 */
export function footprintOfItem(item) {
  const def = footprintOf(item?.type);
  if (Array.isArray(item?.size) && item.size.length === 2 && item.size.every(Number.isFinite)) {
    return [item.size[0], item.size[1]];
  }
  if (def.sizeOnly || def.fixed) return [def.w, def.d];
  const w = Number.isFinite(item?.width) && item.width > 0 ? item.width : def.w;
  const depth = def.depthFrom && Number.isFinite(item?.[def.depthFrom]) && item[def.depthFrom] > 0
    ? item[def.depthFrom] : def.d;
  return [w + (def.adjust ?? 0), depth];
}

/** 由标称宽度算出占地（不含 size）——回写实时侧时用来判断「尺寸有没有被改过」 */
export function footprintFromWidth(type, width) {
  const def = footprintOf(type);
  if (def.sizeOnly || def.fixed) return [def.w, def.d];
  const w = Number.isFinite(width) && width > 0 ? width : def.w;
  return [w + (def.adjust ?? 0), def.d];
}

/** 设计侧画出来的占地（毫米）→ 实时侧该写的标称宽度（米）。
 *  床的 10 cm 是 3D 模型自己加的，回写时要减掉，否则每来回一次床就宽 10 cm。 */
export function liveWidthFor(type, widthMm) {
  const def = footprintOf(type);
  const nominal = widthMm / 1000 - (def.adjust ?? 0);
  return Math.max(0.1, Math.round(nominal * 1000) / 1000);
}
