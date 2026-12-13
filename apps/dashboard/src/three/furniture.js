// 家具：看板画的是**共享建模层**里的那一套模型。
//
// 以前这里自己写了 22 件家具（rug / sofa / tv / kitchen …），和工作台各画一套 ——
// 同一个户型在两个应用里长得不一样，看着像两个家。
// 现在两边共用 packages/view3d-kit 的模型，类型对照（看板的驼峰类型 ↔ 设计层的
// 小写类型）与占地表由 @floorplan/plan-bridge 负责。
//
// 楼梯是唯一的例外：设计层没有这个品类，只能留在看板自己这边。
import * as THREE from 'three';
import { buildFurnitureBuiltin } from '@floorplan/view3d-kit/furniture';
import { designType, LIVE_TO_DESIGN } from '@floorplan/plan-bridge/aliases';
import { footprintOfItem } from '@floorplan/plan-bridge/footprint';
import { box, mat, at } from './kit.js';

const BLACK = '#1b1c21';
const WOOD = '#a98459';

/* 一段直跑楼梯：上楼时从前面（+z）踩上去往后爬。
   局部坐标：原点在楼梯中心底面，背面朝 -z（和共享模型一个约定）。 */
function stairs({ width = 1, depth = 2.8, height = 2.9 }) {
  const steps = Math.max(3, Math.round(height / 0.18));
  const rise = height / steps;
  const run = depth / steps;
  const body = mat('#d9d4cb', { rough: 0.9 });
  const tread = mat(WOOD, { rough: 0.6 });
  const g = new THREE.Group();
  for (let i = 0; i < steps; i++) {
    const z = depth / 2 - run * (i + 0.5);
    g.add(at(box(width, rise * i + rise - 0.03, run, body, { r: 0 }), 0, 0, z));
    g.add(at(box(width + 0.02, 0.03, run + 0.02, tread, { r: 0.008 }), 0, rise * (i + 1) - 0.03, z));
  }
  // A handrail along the open side.
  const rail = mat(BLACK, { rough: 0.5 });
  const slope = Math.atan2(height, depth);
  const length = Math.hypot(height, depth);
  const bar = at(box(0.04, 0.04, length, rail, { r: 0.015 }), width / 2 - 0.03, height / 2 + 0.9, 0);
  bar.rotation.x = slope;
  g.add(bar);
  for (const t of [0.1, 0.5, 0.9]) {
    g.add(at(box(0.025, 0.9, 0.025, rail, { r: 0 }), width / 2 - 0.03, height * t, depth / 2 - depth * t));
  }
  return g;
}

/* 看板自己才有的家具类型（设计层没有对应品类） */
const LOCAL = { stairs };

/** 看板认识的全部家具类型（编辑器的下拉框、AI 的家具目录都用它） */
export const FURNITURE_TYPES = Object.keys(LIVE_TO_DESIGN);

/** 看板类型 → 设计层类型；没有对应物返回 null */
export const designTypeOf = designType;

/** 占地 [宽, 深]（米）—— 2D 平面图用。表在 @floorplan/plan-bridge 里，两边共用一份。 */
export function footprint(item) {
  return footprintOfItem(item);
}

/** 一件家具的模型（局部坐标：中心底面，背面朝 -z） */
function makeFurniture(item) {
  const local = LOCAL[item.type];
  if (local) return local(item);
  const type = designType(item.type);
  if (!type) return null;
  const [w, d] = footprintOfItem(item);          // 米
  return buildFurnitureBuiltin({
    id: item.id,
    type,
    name: item.type,
    /* 位置只用来给模型里的随机细节（植物的叶瓣、书架的书脊）算种子，
       真正摆位置在下面 —— 共享模型建出来的东西都在原点。 */
    cx: Math.round(item.pos[0] * 1000),
    cy: Math.round(item.pos[1] * 1000),
    w: Math.round(w * 1000),
    d: Math.round(d * 1000),
    rot: 0,
    color: item.color,
  });
}

export function buildFurniture(items) {
  const root = new THREE.Group();
  for (const item of items) {
    if (!Array.isArray(item.pos)) {
      console.warn(`[plan] skipping furniture without a position: "${item.type}"`);
      continue;
    }
    const g = makeFurniture(item);
    if (!g) {
      console.warn(`[plan] skipping furniture of unknown type "${item.type}"`);
      continue;
    }
    g.position.set(item.pos[0], item.y || 0, item.pos[1]);
    /* 看板的 rot 是绕 Y 轴正方向（和工作台相反 —— 那边的 rotation.y = -rot），
       两边的家具背面都朝 -z，所以这里不用换算，直接按看板的约定转。 */
    g.rotation.y = THREE.MathUtils.degToRad(item.rot || 0);
    const flat = g.userData.flat;
    g.traverse((o) => {
      if (o.isMesh) { o.castShadow = !flat; o.receiveShadow = true; }
    });
    root.add(g);
  }
  return root;
}
