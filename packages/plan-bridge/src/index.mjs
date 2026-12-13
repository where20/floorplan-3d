/* @floorplan/plan-bridge —— 两套户型 schema 之间的桥。
 *
 *   实时家庭模型（ha-house3d，米，房间是矩形 + 附属块）
 *          ⇅ liveToDesign / designToLive
 *   设计领域层（design-domain，毫米，房间是多边形）
 *
 * 桥只搬几何：房间 / 墙 / 洞口 / 家具。
 * 设备层（灯、空调、场景）属于真实世界，原样留在实时侧那一份里。 */

export { MM_PER_M, toMM, toM, toM4, normDeg } from './units.mjs';

export {
  LIVE_TO_DESIGN, DESIGN_TO_LIVE, FLOOR_TO_MAT, MAT_TO_FLOOR,
  DEFAULT_MAT, DEFAULT_FLOOR, designType, liveType, matOf, floorOf,
} from './aliases.mjs';

export {
  FOOTPRINTS, DEFAULT_FOOTPRINT, footprintOf, footprintOfItem, footprintFromWidth, liveWidthFor,
} from './footprint.mjs';

export {
  bboxOf, polyArea, pointInPoly, rectPoly, isRectPoly, unionOutline, decomposePoly, centroidOf,
} from './geometry.mjs';

export {
  EXTERIOR_THICKNESS, INTERIOR_THICKNESS, openingLine, wallLines, wallsFromParts,
} from './walls.mjs';

export { roomAt, openingsToDesign, openingsToLive } from './openings.mjs';

export { liveToDesign, bridgeSummary } from './live-to-design.mjs';
export { designToLive, liveFurnitureSummary } from './design-to-live.mjs';
