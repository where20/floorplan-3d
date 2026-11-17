export { challenges } from './challenges.mjs';
export * from './plan/index.mjs';

/* 设计玩法：风格 / 自动布置 / 体检 / 一键修复。
 * 单独一个子路径导出（@floorplan/design-domain/play），浏览器 importmap 与
 * 服务端 Node 各自都能引用同一份纯函数，不让逻辑分叉。 */
export {
  STYLES, listStyles, getStyle, applyStyle, inspectPlan, fixIssues, autoLayout,
  openingZones, ROOM_TEMPLATES, roomKind, catalogItem, UNDERLAY, TALL_TYPES,
} from './play.mjs';

/* 一套需求 → 多套差异清晰的平面方案（A 收纳 / B 动线 / C 采光） */
export { buildSchemes, schemeCatalog } from './schemes.mjs';

/* 方案清单 / 报价：面积、地面材料、家具与造价，三处（网页 / HTTP / CLI）共用一份算式 */
export {
  buildSchedule, roomSchedule, materialSchedule, furnitureSchedule,
  scheduleToMarkdown, scheduleToCsv, FLOORING_WASTE, WALL_HEIGHT_M, SOFT_FURNITURE,
} from './schedule.mjs';

/* 分享卡：把评分 / 面积 / 造价 / 风格 / 图纸组合成一张可交付的信息图数据 */
export {
  buildShareCard, shareCardToText, buildShareBundle, SHARE_CARD, GRADE_TONE,
} from './share.mjs';

/* 机位 → 写实效果图提示词：把「3D 截图交给生图模型」这件事变成可复现的一步 */
export { frame as shotFrame, prompt as shotPrompt, shots as planShots, frameSummary } from './ai-shot.mjs';

/* 图片 → 户型：Agent 读图写 spec，这里把 spec 变成可注册的户型定义 */
export {
  buildPlanFromSpec, validateSpec, mmPerPixelFromReference, rectToPoly,
  wallsFromRooms, dimChainsFromRooms, planSummary, WALL_THICKNESS,
} from './photo-plan.mjs';

/* 户型图自动识图：纯位图信号处理（灰度 / 最长暗游程 / 墙线峰值 / 边覆盖率），
 * 零依赖不联网，浏览器工作台与 Node 单测共用。识别结果始终允许人工核对微调。 */
export {
  VISION_DEFAULTS, toGrayscale, otsuThreshold, longestDarkRun, bridgedDarkRun, linePeaks,
  iou, estimateScale, detectRooms, roomsToSpec, ROOM_NAME_HINTS,
} from './photo-vision.mjs';

export function isValidSnapshot(snapshot) {
  return Boolean(
    snapshot
    && Array.isArray(snapshot.furniture)
    && snapshot.furniture.length <= 2_000
    && snapshot.rooms
    && typeof snapshot.rooms === 'object'
    && !Array.isArray(snapshot.rooms)
    && Array.isArray(snapshot.demolished)
    && Array.isArray(snapshot.measures)
    && snapshot.measures.length <= 2_000,
  );
}
