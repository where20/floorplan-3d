/* @floorplan/agent-core —— 设计规则工具层。
 *
 * 把 design-domain 的规则（体检 / 自动布置 / 一键修复 / 换风格 / 三套方案 /
 * 清单报价 / 机位提示词）包成 AI 能直接调用的工具，并且能作用于真实户型：
 * 实时家庭模型（米）先经 plan-bridge 转成设计层（mm），算完再转回去。
 *
 * 这一层不实现任何设计规则 —— 规则全在 design-domain 里，
 * 这里只负责「形态归一化」与「人话输出」。 */

export {
  LIVE, DESIGN, isLiveHome, isDesignHome,
  toDesign, fromDesign, defaultState, carryExtras, homeSummary,
} from './home.mjs';

export {
  DESIGN_TOOLS, designTools, findDesignTool, runDesignTool,
} from './tools.mjs';

export {
  inspectText, fixText, layoutText, styleText, schemeText, quoteText, shotsText, inPoly,
} from './summary.mjs';
