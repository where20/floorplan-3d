/* ============================================================
 *  view3d/parts-kit-reg.mjs — 把参数化家具套件登记进插件表
 *
 *  parts-kit.mjs 里那 34 份 spec 不是「再画一遍家具」：
 *  内建 switch 已经覆盖了这些品类。它们的真正价值是**按尺寸实例化** ——
 *  拖到 2200 宽的床，被子会分段、枕头会多一个，而不是把 1.8m 的床拉长。
 *
 *  所以这里登记进插件表时，带上 parametric 标记，让 UI 知道：
 *  这件家具的 3D 形状取决于它的实际尺寸。
 *
 *  2D 图例：DSL 家具没有单独的 2D 图例，直接复用内建同名类型的画法
 *  （床还是床、沙发还是沙发），避免两套图例越走越偏。
 * ============================================================ */

import { DSL_FURNITURE, listKitFurniture } from '@floorplan/view3d-kit/parts-kit';
/* 2D 图例复用内建同名类型。
 * 直接 import 不会造成循环：furniture-svg.mjs → core/plugin.mjs，没有回头。 */
import { furnSVG } from '../render/furniture-svg.mjs';
/* 三件样例有更细致的 2D 图例（层板 / 灯罩），优先用它们。
 * 注意：这里**只借图例**，不借注册 —— 每个 type 只能注册一次，
 * 两条注册路径抢同一个 type 会让后一条被静默丢弃（只留一条警告）。 */
import { SAMPLE_SVG } from '@floorplan/view3d-kit/parts-samples';

/** DSL 类型 → 内建同名类型（2D 图例复用；没有同名就不给 svg，走兜底色块） */
const TWIN = Object.freeze({
  'dsl-bed': 'bed', 'dsl-nightstand': 'nightstand', 'dsl-wardrobe': 'wardrobe',
  'dsl-dresser': 'dresser', 'dsl-desk': 'desk', 'dsl-bookshelf': 'bookshelf',
  'dsl-chair': 'chair', 'dsl-baycushion': 'baycushion', 'dsl-crib': 'crib',
  'dsl-sofa': 'sofa', 'dsl-armchair': 'armchair', 'dsl-coffeetable': 'coffeetable',
  'dsl-tvstand': 'tvstand', 'dsl-sidetable': 'sidetable', 'dsl-rug': 'rug',
  'dsl-plant': 'plant', 'dsl-floorlamp': 'floorlamp', 'dsl-shoecab': 'shoecab',
  'dsl-table': 'table', 'dsl-roundtable': 'roundtable', 'dsl-barstool': 'barstool',
  'dsl-island': 'island', 'dsl-counter': 'counter', 'dsl-cabinet': 'cabinet',
  'dsl-toilet': 'toilet', 'dsl-vanity': 'vanity', 'dsl-shower': 'shower',
  'dsl-bathtub': 'bathtub', 'dsl-washer': 'washer', 'dsl-fridge': 'fridge',
  'dsl-stove': 'stove', 'dsl-ksink': 'ksink', 'dsl-officechair': 'officechair',
  'dsl-piano': 'piano',
});

/**
 * 把 34 件参数化家具登记进插件表。
 *
 * ⚠️ 这里是**唯一**的注册路径。早期 parts-samples.mjs 也注册过同名三件
 * （边几 / 落地灯 / 书架），两边抢同一个 type：谁先注册谁生效，
 * 后一条被 catch 吞成「already registered」警告 —— 看着无害，
 * 实际是「参数化版被写死版顶掉了」。现在 samples 只提供图例。
 *
 * 重复登记（热重载 / 二次 import）只警告不抛错 —— 否则整块编辑器会因为
 * 一条家具重名而挂掉。
 *
 * @param {Function} register core/plugin.mjs 的 registerFurnitureType
 * @returns {number} 实际登记条数
 */
export function registerKitParts(register) {
  const list = listKitFurniture();
  let ok = 0;
  for (const item of list) {
    const spec = DSL_FURNITURE[item.type];
    if (!spec) continue;
    try {
      register({
        type: item.type,
        name: item.name,
        w: item.w,
        d: item.d,
        color: item.color,
        cat: item.cat,
        noLabel: item.noLabel,
        /* 零件程序：3D 走 view3d/parts.mjs，不写一行 three.js */
        parts: spec,
        /* 参数化：摆进去时按实际 w/d 求值一次 */
        parametric: true,
        /* 2D 图例：样例三件有更细的画法，其余复用内建同名类型
           （床还是床、沙发还是沙发，避免两套图例越走越偏） */
        svg: (w, d, c) => twinSvg(item.type, w, d, c),
      });
      ok++;
    } catch (err) {
      console.warn('[parts-kit]', item.type, err.message);
    }
  }
  return ok;
}

/** 取 2D 图例：样例精细版优先，其次内建同名类型，都没有就返回空串（走兜底色块） */
function twinSvg(type, w, d, c) {
  const fine = SAMPLE_SVG[type];
  if (fine) return fine(w, d, c);
  const twin = TWIN[type];
  if (!twin) return '';
  return furnSVG(twin, w, d, c);
}

export { TWIN };
