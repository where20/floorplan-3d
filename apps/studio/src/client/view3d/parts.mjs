/* ============================================================
 *  view3d/parts.mjs — 零件程序 → three.js 物体（构建层）
 *
 *  与 core/parts-spec.mjs 分工：
 *    parts-spec 只做「校验 + 展开」，不碰 three，能在 Node 里单测；
 *    本文件把展开后的零件列表变成真正的 mesh，只依赖 view3d/kit.mjs。
 *
 *  统一锚点：所有实体零件都以**包围盒底面中心**为锚点（`at` 说的是这个点），
 *  这样「台面在 720 高」就是 at:[0,720,0]，不必自己算 h/2。
 *  例外是 rod：它由 a→b 两个端点定义，`at` 只当额外偏移。
 *
 *  用法：
 *    buildParts(spec)                      → THREE.Group
 *    registerFurnitureType({ parts: spec }) → 3D 直接用这份 spec，不写代码
 * ============================================================ */
import * as THREE from 'three';
import { box, rbox, cyl, lathe, rod, blob, ring, shell, mat } from './kit.mjs';
import { expandSpec } from '../core/parts-spec.mjs';
import { parametrize, usesParams } from '../core/parts-param.mjs';

const m = v => v / 1000;
const rad = d => (d * Math.PI) / 180;

/** 材质：颜色字符串直接走 kit 缓存，对象则带上粗糙度 / 金属度 */
function materialOf(def) {
  if (!def) return '#cfcac2';
  if (typeof def === 'string') return def;
  const { color = '#cfcac2', ...rest } = def;
  return mat(color, rest);
}

/** 按形状造一个零件（局部坐标，未平移） */
function shapeOf(it) {
  const M = materialOf(it.material);
  switch (it.shape) {
    case 'box':
      return box(m(it.size[0]), m(it.size[1]), m(it.size[2]), M);
    case 'rbox':
      return rbox(m(it.size[0]), m(it.size[1]), m(it.size[2]), M, 0, 0, 0, m(it.radius || 8));
    case 'cyl':
      // kit 的签名是 (顶半径, 底半径, 高)：spec 的 r 是底、r2 是顶
      return cyl(m(it.r2), m(it.r), m(it.h), M, 0, 0, 0, it.seg);
    case 'lathe':
      return lathe(it.profile.map(([r, y]) => [m(r), m(y)]), M, 0, 0, 0, it.seg);
    case 'rod':
      return rod(it.a.map(m), it.b.map(m), m(it.r0), M, m(it.r1), it.seg);
    case 'blob':
      return blob(m(it.r[0]), m(it.r[1]), m(it.r[2]), M, 0, 0, 0, it.seg);
    case 'ring':
      return ring(m(it.R), m(it.r), M, 0, 0, 0);
    case 'shell': {
      const t = m(it.t);
      // 圆角半径必须大于壁厚，否则内外轮廓会自交
      const r = Math.max(m(it.radius), t * 2);
      return shell(m(it.size[0]), m(it.size[1]), m(it.h), t, r, M, 0, 0, 0);
    }
    default:
      return null;
  }
}

/** 把原点挪到包围盒底面中心（rod 除外：它的端点已是绝对坐标） */
function anchorBottom(o) {
  o.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(o);
  if (!Number.isFinite(bb.min.y)) return;
  o.position.y -= bb.min.y;
  o.position.x -= (bb.min.x + bb.max.x) / 2;
  o.position.z -= (bb.min.z + bb.max.z) / 2;
}

/**
 * 构建一件家具。
 * @param {object} spec 零件程序（见 core/parts-spec.mjs）
 * @param {object} [opts]
 * @param {string} [opts.name] 覆盖 Group.name（默认取 spec.name）
 * @param {number} [opts.w]  实际摆放宽度（mm）—— spec 里有 '$w' 表达式时按它求值
 * @param {number} [opts.d]  实际摆放深度（mm）
 * @param {number} [opts.h]  实际高度（mm），缺省用 spec.height
 * @returns {THREE.Group} 局部坐标：原点在家具中心底面，背面朝 -z
 */
export function buildParts(spec, opts = {}) {
  /* 参数化求值：一份 spec 按真实尺寸实例化。
   * 不改原 spec —— 同一份模板要能同时做出 1.8 m 与 1.5 m 的床。
   *
   * 什么时候要求值：spec 里出现了 '$' 表达式才要。
   * 尺寸无关的 spec（写死了所有数字）传了 w/d 也不会有任何变化，
   * 走一遍求值只是白费功夫 —— 而且会把 spec.vars 也一并改写。
   *
   * ⚠️ $h 的兜底必须是 spec.height，不能是 0：
   *    冰箱「$h-60」这种写法全靠 spec.height 撑起来，
   *    兜底成 0 会让冰箱塌成一张纸（而展开校验还发现不了 ——
   *    0 是合法数字，几何层不会报错，只会让模型静默地错）。
   *    真正的家具高度由 spec.height 决定，调用方没给就用它。 */
  const sized = usesParams(spec)
    ? parametrize(spec, {
      w: opts.w ?? 0,
      d: opts.d ?? 0,
      h: opts.h ?? spec.height ?? 0,
    })
    : spec;
  const items = expandSpec(sized);                // 校验失败会 throw，带中文说明
  const g = new THREE.Group();
  g.name = opts.name || sized.name || 'parts';
  g.userData.specFingerprint = spec.fingerprint ?? null;

  for (const it of items) {
    const o = shapeOf(it);
    if (!o) continue;
    o.name = it.name;
    o.userData.part = it.name;                    // 导出 OBJ/GLB 时作为节点名
    if (it.shape === 'rod') {
      o.position.set(m(it.at[0]), m(it.at[1]), m(it.at[2]));
    } else {
      anchorBottom(o);
      o.position.x += m(it.at[0]);
      o.position.y += m(it.at[1]);
      o.position.z += m(it.at[2]);
    }
    o.rotation.set(rad(it.rot[0]), rad(it.rot[1]), rad(it.rot[2]));
    g.add(o);
  }
  return g;
}

/** 判断一个东西是不是零件程序（插件注册时可以据此自动选择构建路径） */
export const isPartsSpec = v => !!v && typeof v === 'object' && Array.isArray(v.parts) && v.parts.length > 0;
