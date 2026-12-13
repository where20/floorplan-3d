/* @floorplan/view3d-kit —— 3D 建模层
 *
 * 这一层原来埋在 apps/studio/src/client 里，现在提升成共享包：
 * 设计工作台（studio）和实时 3D 仪表盘（dashboard）用同一份建模代码，
 * 也就用同一个 three 实例 —— 两份 three 会让 instanceof 检查失效。
 *
 * 浏览器端靠 index.html 的 importmap 解析裸名，Node 端靠 pnpm workspace，
 * 两边指向同一批文件，所以不存在「浏览器一份、Node 一份」的分叉。
 */

/* 零件程序：校验 / 展开 / 指纹（纯函数，不 import three） */
export {
  validateSpec, expandSpec, fingerprint, specSummary, SHAPES, PARTS_VERSION,
} from './parts-spec.mjs';
/* 参数化：$w / $d 表达式求值（纯函数） */
export { evalExpr, evalField, parametrize, usesParams, isExprField } from './parts-param.mjs';
/* 几何：面积 / 周长 / 包围盒 / 点在多边形内（纯函数） */
export { area, perim, bbox, aabb, fmt, norm, rect, pointInPoly, closestOnSegment } from './geometry.mjs';
/* 模型导出：OBJ 文本 + 二进制 STL（纯函数，不 import three） */
export { objFromMeshes, stlFromMeshes, meshStats, MODEL_FORMATS } from './mesh-export.mjs';
/* 房间机位挑选（纯函数）。它也导出一个 pointInPoly（带家具净空判定的加强版），
 * 这里改名成 cameraPointInPoly，避免和 geometry 的同名导出打架。 */
export {
  pickRoomEye, pickResidentCamera, clearanceAt, facingScore,
  pointInPoly as cameraPointInPoly, MIN_EYE_GAP, ROOM_FOV, ROOM_CORNERS,
} from './room-camera.mjs';
/* 建模构件与零件程序 → THREE.Group（需要 three） */
export { buildParts, isPartsSpec } from './parts.mjs';
export { DSL_FURNITURE, KIT_META, listKitFurniture, buildParametric, parametrizeSpec } from './parts-kit.mjs';
export { SAMPLE_PARTS } from './parts-samples.mjs';
/* 内建家具模型（45 个品类，需要 three） */
export { buildFurnitureBuiltin, buildFurniture, BUILTIN_TYPES } from './furniture.mjs';
