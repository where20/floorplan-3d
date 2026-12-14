/* ============================================================
 *  editor.mjs — 编辑器主入口（ES module）
 *
 *  分层：
 *    core/i18n.mjs            多语言（纯函数，可单测）
 *    core/geometry.mjs        面积 / 周长 / 包围盒 / 点在多边形内
 *    core/store.mjs           state + undo/redo + 持久化 + 清空恢复兜底
 *    core/view.mjs            2D 视图变换（viewBox / 缩放 / 比例尺）
 *    core/plan-registry.mjs   户型 / 材料 / 家具库（来自 @floorplan/design-domain）
 *    core/plugin.mjs          运行时插件注册表（新增家具 / 材料不用改核心）
 *    render/defs.mjs          SVG <defs> 材质图案
 *    render/furniture-svg.mjs 家具 2D 图例
 *    view3d/scene.mjs         Three.js 场景
 *    app-shell.js             顶部壳 / 云项目 / 挑战
 *    play-panel.js            设计玩法面板（体检 / 风格 / 自动布置）
 *    @floorplan/design-domain/play  玩法规则纯函数（与服务端 /api/play 同源）
 *
 *  对外只有两个稳定边界：window.FloorplanCore（数据）+ window.View3D（3D）。
 *  外部模块不要触碰本文件内部符号。
 * ============================================================ */

import { resolveArchitecture, movePartition, updateOpening, addOpening } from '@floorplan/design-domain/architecture';
import { createI18n } from './core/i18n.mjs';
import { area, perim, bbox, aabb, fmt, norm, pointInPoly } from '@floorplan/view3d-kit/geometry';
import { createStore } from './core/store.mjs';
import { createView, PX_MM } from './core/view.mjs';
import { activatePlan, MATS, LIB, typeColor, findType, furnitureMeta, noLabelTypes, listPlans, loadRemotePlans, upsertPlan } from './core/plan-registry.mjs';
import { fetchLiveHome, importLiveHome, deviceLine, pushLiveHome, LIVE_PLAN_ID, resolveStartupPlan } from './live-home.mjs';
import { initHouseLink } from './house-link.mjs';
import { createAutoSync, readAutoSyncPreference, writeAutoSyncFlag } from './auto-sync.mjs';
import * as core_plugin from './core/plugin.mjs';
import { buildDefs as buildDefsPatterns, MAT_PATTERN_ID } from './render/defs.mjs';
import { furnSVG } from './render/furniture-svg.mjs';
/* 换色色板：2D 属性面板与 3D 浮动条共用同一份，选色不会两边不一致 */
import { FABRIC_SWATCHES, sameHex } from './render/color.mjs';
/* 设计玩法：与服务单 /api/play 同一份纯函数，浏览器侧不复制规则 */
import {
  inspectPlan, applyStyle as applyStyleDomain, autoLayout as autoLayoutDomain,
  fixIssues as fixIssuesDomain, listStyles, getStyle,
} from '@floorplan/design-domain/play';
/* 图片户型：spec → 可注册的户型定义（与 Skill CLI 共用） */
import { buildPlanFromSpec, planSummary } from '@floorplan/design-domain/photo-plan';
/* 方案清单 / 报价：面积、地面材料、家具与造价。
 * 算式放领域层，网页属性面板、清单卡片、HTTP /api/play、Skill CLI 共用一份。 */
import { buildSchedule } from '@floorplan/design-domain/schedule';
/* 参数化家具套件：34 件 spec，能按实际尺寸实例化（被子分段、枕头增减）。
 * ⚠️ 这是**唯一**的零件程序注册路径 —— parts-samples 只提供更细的 2D 图例，
 *    自己不再注册（同名 type 抢注册位会让后一条被静默丢弃）。 */
import { registerKitParts } from './view3d/parts-kit-reg.mjs';

const i18n = createI18n();
const tr = (zh, en) => i18n.tr(zh, en);
const nm = s => i18n.nm(s);


/* ======================= 多语言 =======================
 * 文案与名称翻译集中在 core/i18n.mjs；index.html 里的 data-en / data-en-title
 * 静态文案由 i18n.apply() 统一刷新，页面标题恒为「全屋平面图工坊」。 */

/* ======================= 户型 / 材料 / 家具库 =======================
 * 数据源：@floorplan/design-domain/plan（与服务端 /api/plans 同源）。
 * 新增户型三选一，都不需要改本文件：
 *   1) packages/design-domain/src/plan/ 加 .mjs 并 registerPlan()
 *   2) apps/studio/data/plans/*.json 放一份（服务端自动注册）
 *   3) 运行时调用 plan-registry 的 registerPlan()
 * 切换户型走 switchPlan()：重新绑定几何常量 + 用新户型的默认布置重置 store。 */
let initialPlanId = 'three-bedroom';
try {
  const saved = JSON.parse(localStorage.getItem('huxing-design-v1') || 'null');
  if (saved?.architecture?.base && !listPlans().some(p=>p.id===saved.architecture.planId)) upsertPlan(saved.architecture.base);
  if (listPlans().some(p => p.id === saved?.planId)) initialPlanId = saved.planId;
} catch { /* Use the built-in plan when a saved definition cannot be read. */ }
let basePlan = activatePlan(initialPlanId);
let plan = basePlan;
let { WALLS, WINS, DOORS, SLIDES, ROOMS, DIM_CHAINS, ENTRY_MARK } = plan;

let _n = 1;
const uid = () => 'f' + Date.now().toString(36) + (_n++);
const F = (type,name,cx,cy,w,d,rot=0,color) => ({id:uid(),type,name,cx,cy,w,d,rot,color:color||typeColor(type)});

/* ======================= 状态 / 历史 / 存储 =======================
 * 逻辑全部下沉到 core/store.mjs：
 *   - 状态变更唯一入口 mutate(fn)：记历史 → 落盘 → 通知
 *   - 清空家具时自动把清空前快照写入 sessionStorage
 *   - 启动时两级恢复：询问恢复 preclear → 仍为空则回落默认布置（绝不留空白页）
 * state 始终指向 store 持有的唯一对象；replace/undo/redo 之后调用 syncState()。 */
const store = createStore({ defaultState: plan.defaultState, fixState: plan.fixState });
let state = store.get();
const syncState = () => {
  state = store.get(); plan = resolveArchitecture(basePlan, state);
  ({ WALLS, WINS, DOORS, SLIDES, ROOMS, DIM_CHAINS, ENTRY_MARK } = plan);
};
const save = () => store.persist();
const snap = () => store.snapshot();

/* ---------- 哪个户型是「真家」 ----------
 * 导入真实家庭时，户型 id 是现算的：第一次叫 live-home，再导入一次就成
 * live-home-2（因为 live-home 已经被占着）。所以**不能**拿 id 等于
 * 'live-home' 当判据 —— 导入两次以后「写回真实家庭」就会永远置灰。
 * 这里记住「上一次导入拿到的那个 id」，写回与自动同步都以它为准。
 * 记在本地：刷新页面后仍然认得出这份设计是从真家来的。 */
const LIVE_PLAN_KEY = 'house3d:live-plan:v1';
let livePlanIdCurrent = (() => { try { return localStorage.getItem(LIVE_PLAN_KEY); } catch { return null; } })();
function markLivePlan(id) {
  livePlanIdCurrent = id || null;
  try {
    if (id) localStorage.setItem(LIVE_PLAN_KEY, id);
    else localStorage.removeItem(LIVE_PLAN_KEY);
  } catch { /* 存不住就只活这一页 */ }
}
/** 当前这份设计是不是从真实家庭导入来的 */
const isLivePlan = () => Boolean(livePlanIdCurrent) && plan.id === livePlanIdCurrent;

/* ---------- 自动同步到看板 ----------
 * 开了以后每次改动都直接写回真实家庭，看板那边实时跟着动（实测 0.4 秒）。
 * 默认关着：随手拖一下家具就把真的家改了，这种事不能默认发生。
 * 只有当前打开的是导入的真实家庭时才推 —— 推别的户型等于覆盖真家。 */
const autoSync = createAutoSync({
  push: ({ plan: p, state: s }) => pushLiveHome({ plan: p, state: s }),
  getPlan: () => plan,
  getState: () => state,
  isLivePlan: () => isLivePlan(),
  onStatus: (s) => syncAutoSyncUI(s),
});

/* 开关的默认值：用户没拨过时，跟着「当前是不是真家」走。
 *   真家 → 开（这才叫联动：工作台改一下，看板 0.4 秒跟上）
 *   示例户型 → 关（推了也没意义，推了就是覆盖真家）
 * 用户手动拨过开关就以用户为准（记在本地，刷新还在）。 */
function applyAutoSyncPreference(){
  const pref = readAutoSyncPreference();
  const on = pref === null ? isLivePlan() : pref;
  if (on) autoSync.enable(); else autoSync.disable();
  return on;
}

function mutate(fn){ store.mutate(fn); syncState(); renderAll(); autoSync.changed(); }
function commit(before){ store.commit(before); syncState(); autoSync.changed(); }
function replace(next){
  if (next.architecture?.base && next.architecture.planId !== basePlan.id) {
    if (!listPlans().some(p=>p.id===next.architecture.planId)) upsertPlan(next.architecture.base);
    basePlan = activatePlan(next.architecture.planId);
    store.setPlan({ defaultState:basePlan.defaultState, fixState:basePlan.fixState });
    viewCtl.setBounds(basePlan.bounds);
  }
  store.replace(next); syncState(); autoSync.changed();
}

function undo(){ if (!store.canUndo()) return toast(tr('没有可撤销的操作', 'Nothing to undo')); store.undo(); syncState(); validateSel(); renderAll(); autoSync.changed(); }
function redo(){ if (!store.canRedo()) return; store.redo(); syncState(); validateSel(); renderAll(); autoSync.changed(); }

function validateSel(){ if (ui.sel?.kind==='furn' && !getF(ui.sel.id)) ui.sel = null; }
const getF = id => state.furniture.find(f => f.id === id);

/* 交互状态（不持久化）：当前工具、选中项、测量中点、图层开关 */
const ui = {
  tool: 'select', sel: null, mA: null, mCur: null,
  /* 户型图底图（不进 state，避免大 base64 撑爆 localStorage 的方案存档） */
  backdrop: null,
  layers: { dims: true, labels: true, furn: true, grid: false, bearing: false, wallSnap: true, annot: false },
};

/* 图片生成的户型要能被导出 / 分享：记住它最初的 spec。
 * 底图单独按户型 id 存——切到内置三室再切回来时不能把别人的户型图留在画布上，
 * 也不能让重新打开的图片户型丢掉底图。底图只进内存，不进方案存档。 */
const photoSpecs = new Map();
const photoBackdrops = new Map();

const COARSE = matchMedia('(pointer:coarse)').matches;   // iPad / 手机等触屏为主的设备
const TAP = COARSE ? 9 : 4;                    // 手指按下后移动超过该像素才算拖动
const narrow = () => matchMedia('(max-width:1100px)').matches;
const $ = s => document.querySelector(s);
const svg = $('#plan');

/* 切换户型：几何常量全部重新绑定，store 用新户型重置。
 * 当前布置会先存进 undo 历史吗？否——户型变了坐标系，旧坐标无意义，直接重置。 */
function switchPlan(id, { force = false } = {}){
  if (id === plan.id && !force) return false;
  const next = activatePlan(id);
  basePlan = next; plan = next;
  ({ WALLS, WINS, DOORS, SLIDES, ROOMS, DIM_CHAINS, ENTRY_MARK } = next);
  store.setPlan({ defaultState: next.defaultState, fixState: next.fixState });
  syncState();                     // 必须：setPlan 换了 store 内部的 state 对象，不同步的话
                                   // 这里的 state 还是旧引用，renderRooms 读到的 rooms 还是旧户型的
  ui.sel = null;
  /* 底图跟着户型走：非图片户型一定是空的，图片户型恢复自己那份 */
  ui.backdrop = photoBackdrops.get(id) ?? null;
  renderBackdrop();
  viewCtl.setBounds(next.bounds);
  NOLABEL = noLabelTypes();
  buildLib(); renderOpenings(); renderDims();
  fitView(); renderAll();
  window.View3D?.reload?.();
  toast(tr(`已切换到「${next.meta.name}」`, `Switched to "${next.meta.name}"`));
  syncPlanPicker();
  syncLiveHomeButtons();
  autoSync.refresh();      // 换户型后自动同步的状态要说清楚（不是真家就不推）
  applyAutoSyncPreference();   // 用户没拨过开关时，默认跟着「是不是真家」走
  return true;
}


/* ======================= 几何工具 =======================
 * 纯函数在 core/geometry.mjs（服务端可复用）；这里只放依赖编辑器的适配层。 */
function snapRects(){ return WALLS.filter((w,i) => !state.demolished.includes('w'+i)).concat(WINS); }

/* ======================= 材质图案 =======================
 * 图案定义在 render/defs.mjs（纯函数返回字符串），这里只做 DOM 回写。 */
function buildDefs(){
  const parts = buildDefsPatterns();
  $('#defs').innerHTML = parts;
  return parts;
}



/* ======================= 渲染 ======================= */
/* 这些类型太小或太矮，2D 上不画名称标签（内置 + 插件注册合并） */
let NOLABEL = noLabelTypes();

function renderRooms(){
  let s = '';
  ROOMS.forEach(r => s += `<polygon class="room" data-room="${r.id}" points="${r.poly.map(p=>p.join(',')).join(' ')}" fill="url(#m-${state.rooms[r.id].mat})"/>`);
  const sill = ([a,b,c,d]) => `<rect x="${a}" y="${b}" width="${c-a}" height="${d-b}" fill="#e2dacb" stroke="#b9b0a0" stroke-width="1" vector-effect="non-scaling-stroke" pointer-events="none"/>`;
  DOORS.forEach(d => s += sill(d.rect)); SLIDES.forEach(d => s += sill(d.rect));
  $('#gRooms').innerHTML = s;
}

function renderFurn(){
  const g = $('#gFurn');
  g.setAttribute('display', ui.layers.furn ? 'inline' : 'none');
  g.innerHTML = state.furniture.map(f => {
    const fs = Math.max(80, Math.min(170, Math.min(f.w,f.d)*.2));
    const label = Math.min(f.w,f.d) >= 380 && !NOLABEL.includes(f.type)
      ? `<text transform="rotate(${-f.rot})" font-size="${fs}" text-anchor="middle" dominant-baseline="central" fill="#4a443c" opacity=".8" pointer-events="none">${esc(nm(f.name))}</text>` : '';
    return `<g class="furn" data-fid="${f.id}" transform="translate(${f.cx} ${f.cy}) rotate(${f.rot})">${furnSVG(f.type,f.w,f.d,f.color)}${label}</g>`;
  }).join('');
}

function renderWalls(){
  $('#gWalls').innerHTML = WALLS.map((w,i) => {
    const [x0,y0,x1,y1,k] = w, id = 'w'+i, dem = state.demolished.includes(id);
    let fill = k==='b' ? (ui.layers.bearing ? '#b8412c' : '#26241f') : k==='low' ? '#e9e3d8' : k==='e' ? '#8f897d' : '#a7a195';
    let ex = k==='low' ? 'stroke="#8f897d" stroke-width="1" vector-effect="non-scaling-stroke"' : '';
    if (dem){ fill = 'rgba(198,91,58,.12)'; ex = 'stroke="#c65b3a" stroke-width="1.2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"'; }
    return `<rect class="wall" data-wall="${id}" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${fill}" ${ex}/>`;
  }).join('');
}

function renderOpenings(){
  const WS = 'stroke="#4f7394" stroke-width="1" vector-effect="non-scaling-stroke"';
  let s = '';
  WINS.forEach(([x0,y0,x1,y1], index) => {
    s += `<g data-opening="WINS:${index}">`;
    const w = x1-x0, h = y1-y0;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#f7fbfd" ${WS}/>`;
    if (w >= h) [1/3,2/3].forEach(t => s += `<line x1="${x0}" y1="${y0+h*t}" x2="${x1}" y2="${y0+h*t}" ${WS}/>`);
    else [1/3,2/3].forEach(t => s += `<line x1="${x0+w*t}" y1="${y0}" x2="${x0+w*t}" y2="${y1}" ${WS}/>`);
    s += '</g>';
  });
  const DS = 'stroke="#3d3a34" stroke-width="1" vector-effect="non-scaling-stroke"';
  DOORS.forEach((d, index) => {
    s += `<g data-opening="DOORS:${index}">`;
    const [hx,hy] = d.h, L = d.len, T = 40;
    const ox = hx + d.o[0]*L, oy = hy + d.o[1]*L, cx = hx + d.c[0]*L, cy = hy + d.c[1]*L;
    const sweep = d.o[0]*d.c[1] - d.o[1]*d.c[0] > 0 ? 1 : 0;
    const col = d.entry ? '#b5653a' : '#3d3a34';
    s += `<polygon points="${hx},${hy} ${ox},${oy} ${ox+d.c[0]*T},${oy+d.c[1]*T} ${hx+d.c[0]*T},${hy+d.c[1]*T}" fill="#fff" stroke="${col}" stroke-width="${d.entry?1.8:1}" vector-effect="non-scaling-stroke"/>`;
    s += `<path d="M${ox} ${oy}A${L} ${L} 0 0 ${sweep} ${cx} ${cy}" fill="none" ${DS} stroke-dasharray="5 3" opacity=".7"/>`;
    s += '</g>';
  });
  SLIDES.forEach(({rect:[x0,y0,x1,y1],v}, index) => {
    s += `<g data-opening="SLIDES:${index}">`;
    if (v){ const L = y1-y0, m = (x0+x1)/2; s += `<rect x="${m-45}" y="${y0}" width="40" height="${L*.55}" fill="#fff" ${DS}/><rect x="${m+5}" y="${y1-L*.55}" width="40" height="${L*.55}" fill="#fff" ${DS}/>`; }
    else { const L = x1-x0, m = (y0+y1)/2; s += `<rect x="${x0}" y="${m-45}" width="${L*.55}" height="40" fill="#fff" ${DS}/><rect x="${x1-L*.55}" y="${m+5}" width="${L*.55}" height="40" fill="#fff" ${DS}/>`; }
    s += '</g>';
  });
  // 入户标识同样来自户型定义：JSON / 图片户型没有这个字段就不画
  if (ENTRY_MARK?.path) {
    s += `<path d="${ENTRY_MARK.path}" fill="none" stroke="#b5653a" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    if (Array.isArray(ENTRY_MARK.text)) {
      s += `<text x="${ENTRY_MARK.text[0]}" y="${ENTRY_MARK.text[1]}" font-size="200" fill="#b5653a">${tr('入户','Entry')}</text>`;
    }
  }
  $('#gOpen').innerHTML = s;
}

function renderLabels(){
  const g = $('#gLabels');
  g.setAttribute('display', ui.layers.labels ? 'inline' : 'none');
  g.innerHTML = ROOMS.filter(r => r.at).map(r => {
    const [x,y] = r.at, halo = 'stroke="#fbf9f4" stroke-width="45" paint-order="stroke" stroke-linejoin="round"';
    return `<text x="${x}" y="${y}" font-size="250" font-weight="600" text-anchor="middle" fill="#2b2824" ${halo}>${esc(nm(state.rooms[r.id].name))}</text>
      <text x="${x}" y="${y+260}" font-size="175" text-anchor="middle" fill="#7d7366" ${halo}>${fmt(area(r.poly))} m²</text>`;
  }).join('');
}

function renderDims(){
  const DC = '#7d7160', LS = `stroke="${DC}" stroke-width="1" vector-effect="non-scaling-stroke"`, TK = `stroke="${DC}" stroke-width="2" vector-effect="non-scaling-stroke"`;
  const txt = (x,y,v,rot) => `<text x="${x}" y="${y}" font-size="${v<400?140:200}" text-anchor="middle" fill="${DC}" ${rot?`transform="rotate(-90 ${x} ${y})"`:''}>${v}</text>`;
  const chain = (horiz, at, start, segs) => {
    const pts = [start]; segs.forEach(v => pts.push(pts[pts.length-1]+v));
    let s = horiz ? `<line x1="${pts[0]}" y1="${at}" x2="${pts.at(-1)}" y2="${at}" ${LS}/>` : `<line x1="${at}" y1="${pts[0]}" x2="${at}" y2="${pts.at(-1)}" ${LS}/>`;
    pts.forEach(p => s += horiz
      ? `<line x1="${p}" y1="${at-170}" x2="${p}" y2="${at+170}" ${LS}/><line x1="${p-80}" y1="${at+80}" x2="${p+80}" y2="${at-80}" ${TK}/>`
      : `<line x1="${at-170}" y1="${p}" x2="${at+170}" y2="${p}" ${LS}/><line x1="${at-80}" y1="${p+80}" x2="${at+80}" y2="${p-80}" ${TK}/>`);
    segs.forEach((v,i) => { const mid = (pts[i]+pts[i+1])/2; s += horiz ? txt(mid, at-70, v) : txt(at-70, mid, v, true); });
    return s;
  };
  const g = $('#gDims');
  /* 尺寸链来自户型定义（内置三室与图片户型共用这一条路径）。
   * 旧版把八条链写死在这里，切到别的户型时会把三室两厅的尺寸标注画到别人家。 */
  g.innerHTML = (DIM_CHAINS ?? []).map(([horiz, at, start, segs]) => chain(horiz, at, start, segs)).join('');
  g.setAttribute('display', ui.layers.dims ? 'inline' : 'none');
}

/* ---- 施工标注图层 ---------------------------------------------------
 * 图纸能不能拿去施工，取决于「摆进去的家具标不标尺寸」。
 * 原来的 2D 只有户型尺寸链（墙 / 房间），选中的家具才临时显示 w×d ——
 * 一旦开始往里加东西，新加的床、柜、岛台全部没有尺寸，设计师第一句就是
 * 「你这个柜子多深？」。
 *
 * 这一层做三件事，全部跟着「标注」开关走：
 *   ① 每件家具标 w×d（地毯、飘窗垫这类底层件不标，否则全是噪点）
 *   ② 门洞 / 推拉门标净宽，窗标窗宽
 *   ③ 大件家具标最短距墙净距 —— 走道够不够 600，看这个数最直接
 * 尺寸文字按屏幕缩放，缩到任何比例都可读；导出 PNG 时同样生效。 */
const ANNOT_SKIP = new Set(['rug', 'baycushion']);
/* 值得标「距墙净距」的大件：这几类贴不贴墙、留不留通道，是设计能不能落地的关键。
 * 衣柜 / 床头柜天生贴墙，标出来全是 0，纯噪音。 */
const ANNOT_GAP = new Set(['bed', 'sofa', 'cornersofa', 'tvstand', 'table']);

/** 点到房间边界的最短距离（mm），用于「距墙净距」 */
function distToPoly([px, py], poly){
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++){
    const [x1, y1] = poly[j], [x2, y2] = poly[i];
    const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1)*dx + (py - y1)*dy)/l2));
    best = Math.min(best, Math.hypot(px - (x1 + t*dx), py - (y1 + t*dy)));
  }
  return best;
}

/** 家具到房间墙面的净距：取四条边中点里离墙最近的那个。
 *  用中心距离会把 2 m 长的沙发算成「离墙 1 m」，而实际背已经贴墙了。 */
function gapToRoom(f, poly){
  if (!poly?.length) return Infinity;
  const a = (f.rot || 0) * Math.PI/180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const hw = (f.w/2)*c + (f.d/2)*s, hh = (f.w/2)*s + (f.d/2)*c;
  return Math.min(
    distToPoly([f.cx - hw, f.cy], poly), distToPoly([f.cx + hw, f.cy], poly),
    distToPoly([f.cx, f.cy - hh], poly), distToPoly([f.cx, f.cy + hh], poly),
  );
}

function renderAnnot(){
  const g = $('#gAnnot');
  if (!g) return;
  if (!ui.layers.annot){ g.innerHTML = ''; return; }
  const k = 1/view.s;
  const fs = 11.5*k, halo = `stroke="#fffdf9" stroke-width="${3.2*k}" paint-order="stroke" stroke-linejoin="round"`;
  const ink = '#2f5d62';
  let s = '';

  /* ② 门窗净宽：画在洞口中间，方向跟着洞口走 */
  const opening = (rect, label) => {
    const [x0, y0, x1, y1] = rect, w = x1 - x0, h = y1 - y0;
    const hz = w >= h, cx = (x0+x1)/2, cy = (y0+y1)/2;
    const txt = `${label} ${Math.round(hz ? w : h)}`;
    return `<text x="${cx}" y="${cy - (hz ? fs*.6 : 0)}" font-size="${fs*.92}" text-anchor="middle" fill="${ink}" ${halo}
      transform="${hz ? '' : `rotate(-90 ${cx} ${cy - fs*.6})`}">${txt}</text>`;
  };
  DOORS.forEach((d, index) => {
    s += `<g data-opening="DOORS:${index}">`; s += opening(d.rect, tr('门', 'D')); });
  SLIDES.forEach(d => { s += opening(d.rect, tr('推拉', 'Sl')); });
  WINS.forEach(r => { s += opening(r, tr('窗', 'W')); });

  /* ①③ 家具尺寸 + 大件净距 */
  for (const f of state.furniture){
    if (ANNOT_SKIP.has(f.type)) continue;
    const room = ROOMS.find(r => r.poly && inRoomPoly([f.cx, f.cy], r.poly));
    const a = (f.rot || 0) * Math.PI/180, c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    const hh = (f.w/2)*sn + (f.d/2)*c;                      // 旋转后的外接半高
    let label = `${Math.round(f.w)}×${Math.round(f.d)}`;
    /* 净距并到同一行：另起一行会在密集处与家具压在一起，
     * 一行读完「多宽多深 + 离墙多远」，才是施工方想要的信息。 */
    if (room?.poly && ANNOT_GAP.has(f.type)){
      const gap = gapToRoom(f, room.poly);
      if (Number.isFinite(gap) && gap > 60 && gap < 1500) label += ` · ${tr('离墙', 'gap')} ${Math.round(gap)}`;
    }
    s += `<text x="${f.cx}" y="${f.cy + hh + 5*k + fs}" font-size="${fs}" text-anchor="middle"
      fill="${ink}" ${halo}>${label}</text>`;
  }
  g.innerHTML = s;
  g.setAttribute('display', 'inline');
}

/** 点是否在房间多边形内（标注只关心「这件家具属哪间房」） */
function inRoomPoly([px, py], poly){
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++){
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function renderGrid(){  $('#gGrid').innerHTML = `<rect x="-20000" y="-20000" width="55000" height="55000" fill="${ui.layers.grid ? 'url(#grid)' : 'transparent'}" data-bg="1"/>`;
}

function renderMeasure(){
  const k = 1/view.s, fs = 12*k;
  const one = (a,b,tmp) => {
    const L = Math.hypot(b.x-a.x, b.y-a.y); if (L < 1) return '';
    let ang = Math.atan2(b.y-a.y, b.x-a.x)*180/Math.PI; if (ang > 90 || ang < -90) ang += 180;
    const mx = (a.x+b.x)/2, my = (a.y+b.y)/2, nx = -(b.y-a.y)/L*5*k, ny = (b.x-a.x)/L*5*k;
    const col = tmp ? '#2f5d62' : '#b5653a', S = `stroke="${col}" stroke-width="1.5" vector-effect="non-scaling-stroke"`;
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" ${S}/>
      <line x1="${a.x-nx}" y1="${a.y-ny}" x2="${a.x+nx}" y2="${a.y+ny}" ${S}/><line x1="${b.x-nx}" y1="${b.y-ny}" x2="${b.x+nx}" y2="${b.y+ny}" ${S}/>
      <text x="${mx}" y="${my-5*k}" font-size="${fs}" text-anchor="middle" fill="${col}" font-weight="600" transform="rotate(${ang} ${mx} ${my})"
        stroke="#fff" stroke-width="${3.5*k}" paint-order="stroke">${Math.round(L)} mm</text>`;
  };
  let s = state.measures.map(m => one(m.a,m.b)).join('');
  if (ui.mA && ui.mCur) s += one(ui.mA, ui.mCur, true);
  if (ui.mA) s += `<circle cx="${ui.mA.x}" cy="${ui.mA.y}" r="${3*k}" fill="#2f5d62"/>`;
  $('#gMeasure').innerHTML = s;
}

function renderSel(){
  const k = 1/view.s; let s = '';
  if (ui.sel?.kind === 'furn'){
    const f = getF(ui.sel.id);
    if (f){
      // 触屏上手柄更大、离家具更远，并各带一圈透明的大热区
      const p = 5*k, A = 'stroke="#b5653a" vector-effect="non-scaling-stroke"', hs = COARSE ? 1.7 : 1, ro = (COARSE ? 40 : 26)*k, hit = (COARSE ? 24 : 11)*k;
      const sx = f.w/2+p, sy = f.d/2+p;
      s += `<g transform="translate(${f.cx} ${f.cy}) rotate(${f.rot})">
        <rect x="${-f.w/2-p}" y="${-f.d/2-p}" width="${f.w+2*p}" height="${f.d+2*p}" fill="none" ${A} stroke-width="1.5" stroke-dasharray="5 3" pointer-events="none"/>
        <line x1="0" y1="${-f.d/2-p}" x2="0" y2="${-f.d/2-ro}" ${A} stroke-width="1" pointer-events="none"/>
        <circle data-handle="rot" cx="0" cy="${-f.d/2-ro}" r="${hit}" fill="transparent"/>
        <circle data-handle="rot" cx="0" cy="${-f.d/2-ro}" r="${6*hs*k}" fill="#fff" ${A} stroke-width="1.5"><title>${tr('拖动旋转（Shift 自由角度）','Drag to rotate (Shift for free angle)')}</title></circle>
        <circle data-handle="size" cx="${sx}" cy="${sy}" r="${hit}" fill="transparent"/>
        <rect data-handle="size" x="${sx-5*hs*k}" y="${sy-5*hs*k}" width="${10*hs*k}" height="${10*hs*k}" fill="#b5653a"><title>${tr('拖动调整尺寸','Drag to resize')}</title></rect></g>`;
      const {hh} = aabb(f);
      s += `<text x="${f.cx}" y="${f.cy+hh+24*k}" font-size="${12*k}" text-anchor="middle" fill="#b5653a" font-weight="600" pointer-events="none"
        stroke="#fff" stroke-width="${3*k}" paint-order="stroke">${f.w} × ${f.d}</text>`;
    }
  } else if (ui.sel?.kind === 'room'){
    const r = ROOMS.find(r => r.id === ui.sel.id);
    s += `<polygon points="${r.poly.map(p=>p.join(',')).join(' ')}" fill="rgba(181,101,58,.08)" stroke="#b5653a" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/>`;
  }
  $('#gSel').innerHTML = s;
}

/* ---- 户型图底图 ---------------------------------------------------
 * 叠在 SVG 最上层、半透明、不吃指针事件。图片原点就是户型坐标原点，
 * 显示宽度 = 图片像素 × mmPerPx，因此描框生成的房间天然与底图对齐。
 * dataUrl 只接受 data:image/*;base64，避免把任意字符串塞进 SVG 属性。 */
function sanitizeBackdrop(raw){
  if (!raw || typeof raw !== 'object') return null;
  const { dataUrl, width, height, mmPerPx } = raw;
  if (typeof dataUrl !== 'string' || !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(dataUrl)) return null;
  if (![width, height, mmPerPx].every(v => Number(v) > 0)) return null;
  const op = Number(raw.opacity);
  return {
    dataUrl, width: Number(width), height: Number(height), mmPerPx: Number(mmPerPx),
    x: Number(raw.x) || 0, y: Number(raw.y) || 0,
    opacity: Number.isFinite(op) ? Math.max(0, Math.min(1, op)) : .38,
    visible: raw.visible !== false,
  };
}
function renderBackdrop(){
  const g = $('#gBackdrop');
  if (!g) return;
  const b = ui.backdrop;
  if (!b || !b.visible){ g.innerHTML = ''; return; }
  g.innerHTML = `<image href="${b.dataUrl}" x="${b.x}" y="${b.y}" width="${Math.round(b.width*b.mmPerPx)}" height="${Math.round(b.height*b.mmPerPx)}" opacity="${b.opacity}" preserveAspectRatio="none"/>`;
}

function renderAll(){
  syncState(); renderOpenings(); renderDims();
  renderGrid(); renderRooms(); renderFurn(); renderWalls(); renderLabels(); renderMeasure(); renderAnnot(); renderSel(); renderPanel(); updateHeader();
  window.View3D?.sync();
  window.dispatchEvent(new CustomEvent('floorplan:change'));
}

/* ---------- 顶栏：现在这一份是不是「看板那个家」 ----------
 *
 * 之前工作台默认开的是示例户型（三室两厅两卫），看板开的是真实家庭（样板家），
 * 两边看着根本不是一套 —— 用户只会觉得「没联动」。
 * 现在启动就载入真家，徽标再直接写明当前这一份是什么，误会就没了。 */
function syncHouseBadge(){
  const el = $('#houseBadge');
  if (!el) return;
  const live = isLivePlan();
  el.hidden = false;
  el.textContent = live ? tr('真实家庭', 'Real home') : tr('示例户型', 'Sample plan');
  el.classList.toggle('on', live);
  el.title = live
    ? tr('这一份就是看板那个家：改动会自动同步过去（更多 ▾ → 文件 可关）',
         'This is the dashboard home: edits sync to it (turn off under More ▾ → File)')
    : tr('这是示例户型，不是看板那个家 —— 更多 ▾ → 导入真实家庭 可以切过去',
         'Sample plan, not the dashboard home — switch under More ▾ → Import the real home');
}

function updateHeader(){
  const tot = ROOMS.filter(r => r.counted !== false).reduce((a,r) => a + area(r.poly), 0);
  // 原图比例来自户型 meta，新增户型不用改这里
  const sc = plan.meta.scale ?? 60;
  $('#subtitle').textContent = tr(`套内使用面积约 ${fmt(tot)} m² · 尺寸单位 mm · 原图比例 1:${sc}`, `Net floor area ≈ ${fmt(tot)} m² · Units: mm · Original scale 1:${sc}`);
  $('#undo').disabled = !store.canUndo(); $('#redo').disabled = !store.canRedo();
  $('#undo').style.opacity = store.canUndo() ? 1 : .4; $('#redo').style.opacity = store.canRedo() ? 1 : .4;
  syncHouseBadge();
}


const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function renderPanel(){
  renderFab();
  const p = $('#panel');
  if (ui.sel?.kind === 'furn'){ const f = getF(ui.sel.id); if (f){ p.innerHTML = furnPanel(f); bindFurnPanel(f); return; } }
  if (ui.sel?.kind === 'room'){ p.innerHTML = roomPanel(ROOMS.find(r => r.id === ui.sel.id)); bindRoomPanel(); return; }
  p.innerHTML = overviewPanel(); bindOverview();
}

/** 当前方案的清单 / 报价（领域层算式，属性面板、清单卡片、API、CLI 共用） */
const scheduleNow = () => buildSchedule({ plan, state });

function overviewPanel(){
  /* 面积与造价：走领域层的清单算式（schedule.mjs），
   * 与右侧「方案清单」卡片、/api/play、Skill CLI 同一份，避免两处算式漂移。 */
  const sched = scheduleNow();
  const rows = sched.rooms.map(r => `<tr class="click" data-room="${r.id}"><td><span class="sw" style="background:${MATS[r.mat].sw}"></span>${esc(nm(r.name))}${r.counted?'':' <span class="muted">*</span>'}</td>
      <td class="r">${fmt(r.areaM2)} m²</td></tr>`).join('');
  const tot = sched.summary.areaM2;
  const matRows = sched.materials.map(m => `<tr><td><span class="sw" style="background:${MATS[m.mat].sw}"></span>${nm(MATS[m.mat].name)}</td><td class="r">${fmt(m.areaM2,1)} m²</td><td class="r">¥${m.cost.toLocaleString()}</td></tr>`).join('');
  const cost = sched.summary.flooringCost;
  const dem = state.demolished.map(id => WALLS[+id.slice(1)]);
  const demLen = dem.reduce((a,w) => a + Math.max(w[2]-w[0], w[3]-w[1]), 0) / 1000;
  return `
  <section><h3>${tr('房间面积','Room Areas')} <small>${tr('点击查看 / 更换地面','Click to view / change flooring')}</small></h3>
    <table>${rows}</table>
    <div class="total"><span>${tr('套内使用面积','Net floor area')}</span><b>${fmt(tot)} m²</b></div>
    <div class="muted" style="font-size:11px;margin-top:4px">${tr('* 飘窗不计入使用面积；面积按墙体内净尺寸计算','* Bay windows are excluded; areas use net inner wall dimensions')}</div></section>
  <section><h3>${tr('地面材料估算','Flooring Estimate')} <small>${tr('含 5% 损耗','incl. 5% waste')}</small></h3>
    <table>${matRows}</table>
    <div class="total"><span>${tr('地面材料合计','Flooring total')}</span><b>¥${Math.round(cost).toLocaleString()}</b></div></section>
  <section><h3>${tr('方案统计','Plan Stats')}</h3>
    <div class="stats"><div><small>${tr('家具数量','Furniture')}</small><span class="big">${state.furniture.length}</span></div>
      <div><small>${tr('墙面面积','Wall area')}</small><span class="big">${fmt(sched.summary.wallAreaM2,1)}</span> m²</div>
      <div><small>${tr('拆除墙体','Walls removed')}</small><span class="big">${fmt(demLen,1)}</span> m</div></div>
    <div class="actions"><button class="btn" id="clearMeasure">${tr('清除测量','Clear measures')} (${state.measures.length})</button>
      <button class="btn danger" id="clearFurn">${tr('清空布置','Clear layout')}</button></div></section>
  ${COARSE ? tr(`<section><h3>触屏操作</h3><div class="kbd">
    <kbd>单指拖动</kbd><span>空白处平移画面</span><kbd>双指</kbd><span>捏合缩放、拖动平移</span>
    <kbd>家具库</kbd><span>点一下放到画面中央，或按住向右拖到指定位置</span>
    <kbd>点家具</kbd><span>选中后拖动移动；拖顶部圆点旋转、右下方块改尺寸</span>
    <kbd>工具条</kbd><span>选中后底部可旋转 / 复制 / 删除</span>
    <kbd>测量</kbd><span>按住拖出一条线，或依次点两点</span>
    <kbd>3D 漫游</kbd><span>左下摇杆移动，拖动屏幕转向，点门开关</span>
  </div></section>`, `<section><h3>Touch Controls</h3><div class="kbd">
    <kbd>1-finger drag</kbd><span>Pan on empty space</span><kbd>2 fingers</kbd><span>Pinch to zoom, drag to pan</span>
    <kbd>Library</kbd><span>Tap to place at center, or hold and drag right to a spot</span>
    <kbd>Tap item</kbd><span>Drag to move; top dot rotates, bottom-right square resizes</span>
    <kbd>Toolbar</kbd><span>Bottom bar can rotate / duplicate / delete</span>
    <kbd>Measure</kbd><span>Hold and drag a line, or tap two points</span>
    <kbd>3D walk</kbd><span>Joystick moves, drag to look, tap doors to open</span>
  </div></section>`) : ''}
  ${tr(`<section><h3>键盘快捷键</h3><div class="kbd">
    <kbd>拖拽</kbd><span>左侧家具拖入平面图</span><kbd>V</kbd><span>选择 / 移动</span><kbd>M</kbd><span>测量（Shift 水平/垂直）</span>
    <kbd>X</kbd><span>拆改非承重墙（黑色为承重墙）</span><kbd>R</kbd><span>旋转 90°（Shift 反向）</span><kbd>方向键</kbd><span>微调 10mm（Shift 100mm）</span>
    <kbd>⌘/Ctrl D</kbd><span>复制</span><kbd>Delete</kbd><span>删除</span><kbd>⌘/Ctrl Z</kbd><span>撤销</span><kbd>T</kbd><span>切换 2D / 3D</span><kbd>F</kbd><span>适应窗口</span><kbd>Esc</kbd><span>取消选择</span>
  </div></section>`, `<section><h3>Keyboard Shortcuts</h3><div class="kbd">
    <kbd>Drag</kbd><span>Drag furniture onto the plan</span><kbd>V</kbd><span>Select / move</span><kbd>M</kbd><span>Measure (Shift: horizontal/vertical)</span>
    <kbd>X</kbd><span>Demolish non-bearing walls (black = bearing)</span><kbd>R</kbd><span>Rotate 90° (Shift reverses)</span><kbd>Arrows</kbd><span>Nudge 10mm (Shift 100mm)</span>
    <kbd>⌘/Ctrl D</kbd><span>Duplicate</span><kbd>Delete</kbd><span>Delete</span><kbd>⌘/Ctrl Z</kbd><span>Undo</span><kbd>T</kbd><span>Toggle 2D / 3D</span><kbd>F</kbd><span>Fit to window</span><kbd>Esc</kbd><span>Deselect</span>
  </div></section>`)}`;
}
function bindOverview(){
  document.querySelectorAll('#panel tr[data-room]').forEach(tr => tr.onclick = () => { select({kind:'room', id:tr.dataset.room}); if (is3D()) window.View3D.flyToRoom(tr.dataset.room); });
  $('#clearMeasure').onclick = () => state.measures.length && mutate(() => state.measures = []);
  $('#clearFurn').onclick = () => clearLayout(true);
}

// 底部浮动工具条：触屏没有键盘，旋转 / 复制 / 删除都放在这里
function renderFab(){
  const fab = $('#fab'), f = ui.sel?.kind === 'furn' && getF(ui.sel.id), r = ui.sel?.kind === 'room' && ROOMS.find(r => r.id === ui.sel.id);
  if (!f && !r){ fab.classList.remove('show'); syncFabFlag(); return; }
  fab.innerHTML = f
    ? `<span class="name">${esc(nm(f.name))}</span><button class="btn" data-a="rotL">↺</button><button class="btn" data-a="rotR">↻ ${tr('旋转','Rotate')}</button>
       <button class="btn" data-a="dup">${tr('复制','Duplicate')}</button><button class="btn danger" data-a="del">${tr('删除','Delete')}</button><span class="sep"></span>
       <button class="btn narrow-only" data-a="prop">${tr('属性','Properties')}</button><button class="btn" data-a="done">${tr('完成','Done')}</button>`
    : `<span class="name">${esc(nm(state.rooms[r.id].name))}</span><button class="btn narrow-only" data-a="prop">${tr('地面 / 属性','Floor / Properties')}</button><button class="btn" data-a="done">${tr('完成','Done')}</button>`;
  fab.classList.add('show');
  syncFabFlag();
  fab.querySelectorAll('[data-a]').forEach(b => b.onclick = () => ({
    rotL:() => rotateSel(-90), rotR:() => rotateSel(90), dup:duplicateSel, del:deleteSel,
    prop:() => drawer('panel', true), done:() => { select(null); closeDrawers(); },
  })[b.dataset.a]());
}

/* ask=false 供 CORE_API.clearFurniture 使用：确认对话框属于 UI 按钮，
 * 自动化（Skill / CDP / 玩法面板）不应该被 confirm 卡住。撤销始终可用。 */
function clearLayout(ask = true){
  const n = state.furniture.length;
  if (!n) return toast(tr('当前没有布置任何家具', 'There is no furniture to clear'));
  if (ask && !confirm(tr(`确定清空全部 ${n} 件家具 / 家电吗？\n墙体、地面材料和测量线会保留，可点「撤销」恢复。`, `Remove all ${n} furniture / appliance items?\nWalls, flooring and measurements are kept. You can Undo this.`))) return;
  ui.sel = null; mutate(() => state.furniture = []);
  toast(tr('已清空布置，可点「撤销」恢复', 'Layout cleared — Undo to restore'));
}

/* 侧栏开合：which = 'lib' | 'panel' | null，open 不传则切换。
 * 宽屏：侧栏在布局中收起 / 展开（记住选择）；窄屏：侧栏是浮层抽屉，一次只开一个，which = null 表示全部关闭 */
const PANES = 'huxing-panes';
const panes = (() => { try { return JSON.parse(localStorage.getItem(PANES)) || {}; } catch(e) { return {}; } })();
function drawer(which, open){
  const app = $('.app'), els = {lib:$('aside.lib'), panel:$('aside.right')}, n = narrow();
  if (n){
    Object.entries(els).forEach(([k, el]) => el.classList.toggle('open', k === which && (open ?? !el.classList.contains('open'))));
  } else {
    Object.values(els).forEach(el => el.classList.remove('open'));
    if (which){
      const k = which === 'lib' ? 'hideLib' : 'hidePanel';
      panes[k] = open === undefined ? !panes[k] : !open;
      try { localStorage.setItem(PANES, JSON.stringify(panes)); } catch(e) {}
    }
  }
  app.classList.toggle('hide-lib', !!panes.hideLib); app.classList.toggle('hide-panel', !!panes.hidePanel);
  syncPaneBtns();
  // 窄屏抽屉打开时给 body 加标记 + 启用点击遮罩关闭
  if (n) {
    const anyOpen = !!$('aside.lib.open, aside.right.open');
    document.body.classList.toggle('drawer-open', anyOpen);
    toggleBackdropClose(anyOpen);
  } else {
    toggleBackdropClose(false);
  }
}

// 抽屉浮层外点击关闭（窄屏）：只在抽屉打开时挂载，关闭即卸
function toggleBackdropClose(on){
  if (backdropHandler){ document.removeEventListener('pointerdown', backdropHandler, true); backdropHandler = null; }
  if (!on) return;
  backdropHandler = e => {
    const t = e.target;
    // 抽屉内、抽屉切换按钮、文件菜单 → 不关闭
    if (t.closest('aside.lib, aside.right, #tgLib, #tgPanel, details.menu')) return;
    drawer(null);
  };
  document.addEventListener('pointerdown', backdropHandler, true);
}
let backdropHandler = null;
function syncPaneBtns(){
  const els = {lib:$('aside.lib'), panel:$('aside.right')}, n = narrow();
  const vis = k => n ? els[k].classList.contains('open') : !panes[k === 'lib' ? 'hideLib' : 'hidePanel'];
  $('#tgLib').classList.toggle('on', vis('lib')); $('#tgPanel').classList.toggle('on', vis('panel'));
  $('#tgLib').title = vis('lib') ? tr('收起家具库 ( [ )', 'Hide library ( [ )') : tr('展开家具库 ( [ )', 'Show library ( [ )');
  $('#tgPanel').title = vis('panel') ? tr('收起属性面板 ( ] )', 'Hide properties ( ] )') : tr('展开属性面板 ( ] )', 'Show properties ( ] )');
  $('#stage').classList.toggle('drawer-open', n && (vis('lib') || vis('panel')));   // 任一抽屉打开时让出底部工具条
}
function closeDrawers(){ if (narrow()) drawer(null); }

function roomPanel(r){
  const st = state.rooms[r.id], a = area(r.poly), [x0,y0,x1,y1] = bbox(r.poly), inside = state.furniture.filter(f => f.cx>x0&&f.cx<x1&&f.cy>y0&&f.cy<y1);
  const mats = Object.entries(MATS).map(([k,m]) => `<button class="mat ${k===st.mat?'on':''}" data-mat="${k}"><i style="background:${m.sw}"></i><span>${nm(m.name)}<small>¥${m.price}/m²</small></span></button>`).join('');
  return `<section><h3>${tr('房间','Room')}</h3>
    <div class="form"><label class="full">${tr('名称','Name')}<input id="rName" value="${esc(nm(st.name))}"></label></div>
    <div class="stats" style="margin-top:10px">
      <div><small>${tr('使用面积','Floor area')}</small><span class="big">${fmt(a)}</span> m²</div>
      <div><small>${tr('周长','Perimeter')}</small><span class="big">${fmt(perim(r.poly),1)}</span> m</div>
      <div><small>${tr('开间','Width')}</small><span class="big">${x1-x0}</span> mm</div>
      <div><small>${tr('进深','Depth')}</small><span class="big">${y1-y0}</span> mm</div></div>
    <div class="muted">${tr(`墙面面积（层高 2.8m，未扣门窗）约 ${fmt(perim(r.poly)*2.8,1)} m²`, `Wall area (2.8m ceiling, openings not deducted) ≈ ${fmt(perim(r.poly)*2.8,1)} m²`)}</div></section>
  <section><h3>${tr('地面材料','Flooring')}</h3><div class="mats">${mats}</div>
    <div class="total"><span>${tr('材料估价','Estimated cost')}</span><b>¥${Math.round(a*MATS[st.mat].price*1.05).toLocaleString()}</b></div></section>
  <section><h3>${tr('房间内家具','Furniture in room')} <small>${tr(`${inside.length} 件`, `${inside.length} items`)}</small></h3>
    <table>${inside.map(f => `<tr class="click" data-fid="${f.id}"><td>${esc(nm(f.name))}</td><td class="r muted">${f.w}×${f.d}</td></tr>`).join('') || `<tr><td class="muted">${tr('暂无','None')}</td></tr>`}</table>
    <div class="actions"><button class="btn" id="back">${tr('← 返回总览','← Back to overview')}</button></div></section>`;
}
function bindRoomPanel(){
  const id = ui.sel.id;
  $('#rName').onchange = e => mutate(() => state.rooms[id].name = e.target.value.trim() || state.rooms[id].name);
  document.querySelectorAll('#panel [data-mat]').forEach(b => b.onclick = () => mutate(() => state.rooms[id].mat = b.dataset.mat));
  document.querySelectorAll('#panel tr[data-fid]').forEach(tr => tr.onclick = () => select({kind:'furn', id:tr.dataset.fid}));
  $('#back').onclick = () => select(null);
}

function furnPanel(f){
  return `<section><h3>${tr('家具属性','Furniture')}</h3>
    <div class="form">
      <label class="full">${tr('名称','Name')}<input id="fName" value="${esc(nm(f.name))}"></label>
      <label>${tr('宽','Width')} (mm)<input type="number" id="fW" value="${f.w}" min="50" step="10"></label>
      <label>${tr('深','Depth')} (mm)<input type="number" id="fD" value="${f.d}" min="50" step="10"></label>
      <label>${tr('中心','Center')} X (mm)<input type="number" id="fX" value="${Math.round(f.cx)}" step="10"></label>
      <label>${tr('中心','Center')} Y (mm)<input type="number" id="fY" value="${Math.round(f.cy)}" step="10"></label>
      <label>${tr('旋转','Rotation')} (°)<input type="number" id="fR" value="${f.rot}" step="15"></label>
      <label>${tr('颜色','Color')}<input type="color" id="fC" value="${f.color}"></label>
      <div class="full swatch-row" role="group" aria-label="${tr('常用家具色','Common furniture colours')}">
        ${FABRIC_SWATCHES.map(c => `<button class="sw${sameHex(c, f.color) ? ' on' : ''}" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}
      </div>
    </div>
    <div class="muted" style="margin-top:8px">${tr('占地面积','Footprint')} ${fmt(f.w*f.d/1e6)} m²</div>
    <div class="actions">
      <button class="btn" id="aRot">${tr('旋转 90°','Rotate 90°')}</button><button class="btn" id="aDup">${tr('复制','Duplicate')}</button>
      <button class="btn" id="aTop">${tr('置于顶层','Bring to front')}</button><button class="btn" id="aBot">${tr('置于底层','Send to back')}</button>
      <button class="btn danger" id="aDel">${tr('删除','Delete')}</button><button class="btn" id="back">${tr('← 返回','← Back')}</button>
    </div></section>
  <section class="muted" style="font-size:12px">${tr('拖动家具移动；拖动上方圆点旋转；拖动右下角方块调整尺寸。开启「贴墙吸附」后靠近墙面会自动贴齐。', 'Drag to move; drag the top dot to rotate; drag the bottom-right square to resize. With "Wall snap" on, items snap flush to nearby walls.')}</section>`;
}
function bindFurnPanel(f){
  const upd = (fn) => mutate(() => { const g = getF(f.id); if (g) fn(g); });
  const num = (id, fn) => $(id).onchange = e => { const v = parseFloat(e.target.value); if (!isNaN(v)) upd(g => fn(g, v)); };
  $('#fName').onchange = e => upd(g => g.name = e.target.value.trim() || g.name);
  num('#fW', (g,v) => g.w = Math.max(50, Math.round(v)));
  num('#fD', (g,v) => g.d = Math.max(50, Math.round(v)));
  num('#fX', (g,v) => g.cx = v); num('#fY', (g,v) => g.cy = v); num('#fR', (g,v) => g.rot = norm(v));
  $('#fC').onchange = e => upd(g => g.color = e.target.value);
  /* 快捷色板：属性面板里手点取色器太慢，换面料应该是「点一下就变」 */
  document.querySelectorAll('.swatch-row .sw').forEach(b => b.onclick = () => upd(g => g.color = b.dataset.color));
  $('#aRot').onclick = () => rotateSel(90);
  $('#aDup').onclick = duplicateSel;
  $('#aDel').onclick = deleteSel;
  $('#aTop').onclick = () => mutate(() => { const i = state.furniture.findIndex(g => g.id===f.id); state.furniture.push(...state.furniture.splice(i,1)); });
  $('#aBot').onclick = () => mutate(() => { const i = state.furniture.findIndex(g => g.id===f.id); state.furniture.unshift(...state.furniture.splice(i,1)); });
  $('#back').onclick = () => select(null);
}

/* ======================= 操作 ======================= */
function select(sel){
  ui.sel = sel; renderSel(); renderPanel();
  /* 选中家具 / 房间时把属性面板带进视野。右侧首屏排的是挑战卡与户型入口，
   * 属性面板在下面 —— 不滚动的话用户会以为「点了没反应」。 */
  if (sel) requestAnimationFrame(() => $('#panel')?.scrollIntoView({block:'nearest', behavior:'smooth'}));
}
/* 选中时给 body 打个标记：CSS 用它把操作坞上移，避免 toast / FAB / 操作坞三者重叠 */
function syncFabFlag(){ document.body.classList.toggle('fab-open', $('#fab').classList.contains('show')); }
function rotateSel(d){ if (ui.sel?.kind==='furn') mutate(() => { const f = getF(ui.sel.id); f.rot = norm(f.rot + d); }); }
/* 换面料 / 换颜色：3D 家具浮动条与 2D 属性面板共用。
 * 走 mutate() → 一次撤销可回退，和旋转 / 复制同一套语义。 */
function recolorSel(color){
  if (ui.sel?.kind !== 'furn' || !color) return null;
  mutate(() => { const f = getF(ui.sel.id); if (f) f.color = color; });
  return color;
}
function deleteSel(){ if (ui.sel?.kind==='furn'){ const id = ui.sel.id; ui.sel = null; mutate(() => state.furniture = state.furniture.filter(f => f.id !== id)); } }
function duplicateSel(){
  if (ui.sel?.kind !== 'furn') return;
  const f = getF(ui.sel.id), n = {...f, id:uid(), cx:f.cx+200, cy:f.cy+200};
  ui.sel = {kind:'furn', id:n.id}; mutate(() => state.furniture.push(n));
}
// 新放下的家具若压在墙 / 窗上，沿穿透较浅的方向推出来，刚好贴墙
function pushOut(f){
  for (let n = 0; n < 4; n++){
    let moved = false;
    for (const r of snapRects()){
      const {hw, hh} = aabb(f), ox = Math.min(f.cx+hw, r[2]) - Math.max(f.cx-hw, r[0]), oy = Math.min(f.cy+hh, r[3]) - Math.max(f.cy-hh, r[1]);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) f.cx = f.cx < (r[0]+r[2])/2 ? r[0]-hw : r[2]+hw;
      else f.cy = f.cy < (r[1]+r[3])/2 ? r[1]-hh : r[3]+hh;
      moved = true;
    }
    if (!moved) return;
  }
}
/* 从家具库 / 插件解析出一个可放置的条目。
 * 内置库条目是 [type,name,w,d,color] 元组；插件类型由 furnitureMeta() 转成同形状。 */
function furnitureEntry(type){
  const hit = findType(type) || (() => {
    const meta = furnitureMeta(type);
    return meta ? [meta.type, meta.name, meta.w, meta.d, meta.color] : null;
  })();
  if (!hit) throw new Error(`unknown furniture type: ${type}`);
  return hit;
}
function addItem(it, x, y, overrides = {}){
  const [type,name,w,d,color] = it;
  const f = { ...F(type, overrides.name ?? name, overrides.cx ?? Math.round(x/10)*10,
                                   overrides.cy ?? Math.round(y/10)*10,
                                   overrides.w ?? w, overrides.d ?? d, overrides.rot ?? 0,
                                   overrides.color ?? color) };
  pushOut(f);
  ui.sel = {kind:'furn', id:f.id};
  mutate(() => type==='rug' ? state.furniture.unshift(f) : state.furniture.push(f));
  toast(tr(`已添加「${f.name}」${f.w}×${f.d}`, `Added "${nm(f.name)}" ${f.w}×${f.d}`));
  return f;
}
function toggleWall(id){
  const w = WALLS[+id.slice(1)];
  if (w[4]==='b') return toast(tr('承重墙（黑色）不可拆除', 'Load-bearing walls (black) cannot be removed'));
  if (w[4]==='e') return toast(tr('外墙属于建筑外围护结构，不建议拆除', 'Exterior walls are part of the building envelope and should not be removed'));
  const on = state.demolished.includes(id);
  mutate(() => state.demolished = on ? state.demolished.filter(x => x!==id) : [...state.demolished, id]);
  toast(on ? tr('已恢复墙体', 'Wall restored') : tr(`已标记拆除 ${Math.max(w[2]-w[0], w[3]-w[1])} mm 墙体`, `Marked ${Math.max(w[2]-w[0], w[3]-w[1])} mm of wall for removal`));
}

function setTool(t){
  ui.tool = t; ui.mA = null; ui.mCur = null;
  svg.setAttribute('class', 'tool-' + t);
  document.querySelectorAll('#tools .btn').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  syncModeHint();
  renderMeasure();
}
function syncModeHint(){
  const hints = {select:'',
    measure:COARSE ? tr('按住拖出测量线，或依次点两点 · 靠近墙面自动吸附 · 点「选择」退出', 'Hold and drag a line, or tap two points · snaps to walls · tap "Select" to exit')
      : tr('点击两点（或按住拖动）测量距离 · 靠近墙面自动吸附 · Shift 锁定水平/垂直 · Esc 取消', 'Click two points (or drag) to measure · snaps to walls · Shift locks horizontal/vertical · Esc cancels'),
    demolish:tr('点击灰色非承重墙标记拆除，再次点击恢复 · 黑色承重墙不可拆', 'Click a grey non-bearing wall to remove it, click again to restore · black bearing walls cannot be removed')};
  const h = $('#modehint'); h.textContent = hints[ui.tool]; h.classList.toggle('show', !!hints[ui.tool]);
}

/* ======================= 视图 ======================= */
/* 变换计算在 core/view.mjs；这里只做 DOM 回写。 */
const viewCtl = createView(plan.bounds);
let view = viewCtl.state;
function applyView(){
  const W = svg.clientWidth, H = svg.clientHeight;
  svg.setAttribute('viewBox', viewCtl.viewBox(W, H));
  $('#ratio').textContent = '1:' + viewCtl.ratio();
  const bar = viewCtl.scaleBar();
  $('#sbBar').style.width = bar.px + 'px';
  $('#sbText').textContent = bar.text;
  renderSel(); renderMeasure(); renderAnnot();
}
function fitView(){ viewCtl.fit(plan.bounds, svg.clientWidth, svg.clientHeight); applyView(); }
function zoomAt(ns, mx, my){ viewCtl.zoomAt(ns, mx, my); view = viewCtl.get(); applyView(); }
const zoomCenter = k => zoomCenterAt(k);
function zoomCenterAt(k){ zoomAt(viewCtl.get().s*k, svg.clientWidth/2, svg.clientHeight/2); }
const setRatio = r => zoomAt(1/(r*PX_MM), svg.clientWidth/2, svg.clientHeight/2);

function toMM(e){
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

/* ======================= 吸附 ======================= */
const grid = () => 10;
function snapMove(f, cx, cy){
  let nx = Math.round(cx/grid())*grid(), ny = Math.round(cy/grid())*grid();
  if (!ui.layers.wallSnap) return [nx, ny];
  const {hw, hh} = aabb(f), tol = 10/view.s;
  let bx = tol, by = tol;
  for (const r of snapRects()){
    if (!(r[3] < cy-hh-tol || r[1] > cy+hh+tol)) for (const ex of [r[0], r[2]]) for (const c of [ex+hw, ex-hw]) if (Math.abs(c-cx) < bx){ bx = Math.abs(c-cx); nx = c; }
    if (!(r[2] < cx-hw-tol || r[0] > cx+hw+tol)) for (const ey of [r[1], r[3]]) for (const c of [ey+hh, ey-hh]) if (Math.abs(c-cy) < by){ by = Math.abs(c-cy); ny = c; }
  }
  return [nx, ny];
}
function snapPoint(p, shift){
  let x = Math.round(p.x/10)*10, y = Math.round(p.y/10)*10;
  const tol = 8/view.s; let bx = tol, by = tol;
  for (const r of snapRects()){
    for (const ex of [r[0], r[2]]) if (Math.abs(ex-p.x) < bx){ bx = Math.abs(ex-p.x); x = ex; }
    for (const ey of [r[1], r[3]]) if (Math.abs(ey-p.y) < by){ by = Math.abs(ey-p.y); y = ey; }
  }
  if (shift && ui.mA){ if (Math.abs(x-ui.mA.x) > Math.abs(y-ui.mA.y)) y = ui.mA.y; else x = ui.mA.x; }
  return {x, y};
}

/* ======================= 指针交互 ======================= */
let drag = null, pinch = null;
const touches = new Map();                     // 当前按在平面图上的手指
const svgXY = (x, y) => { const r = svg.getBoundingClientRect(); return [x - r.left, y - r.top]; };
function pinchInfo(){
  const [a, b] = [...touches.values()];
  return {d:Math.max(1, Math.hypot(b.x-a.x, b.y-a.y)), c:svgXY((a.x+b.x)/2, (a.y+b.y)/2)};
}
// 结束当前拖动：移动过的家具记入撤销栈
function endDrag(cancel){
  const d = drag; drag = null; svg.classList.remove('panning');
  if (!d) return;
  if (d.kind === 'measure'){
    if (cancel){ ui.mA = ui.mCur = null; renderMeasure(); return; }
    if (d.moved && ui.mA && ui.mCur && Math.hypot(ui.mCur.x-ui.mA.x, ui.mCur.y-ui.mA.y) > 20){
      const a = ui.mA, b = ui.mCur; ui.mA = ui.mCur = null; mutate(() => state.measures.push({a, b}));
    }
    renderMeasure(); return;                   // 没拖动：保留起点，等第二次点击
  }
  if (d.kind === 'pan'){
    if (!cancel && !d.moved && ui.tool === 'select') select(d.room ? {kind:'room', id:d.room} : null);
    return;
  }
  if (d.moved){ commit(d.before); renderAll(); }
}

svg.addEventListener('pointerdown', e => {
  if (e.button === 1 || e.button === 2) return;
  closeDrawers(); $('details.menu').open = false;
  if (e.pointerType !== 'mouse'){
    touches.set(e.pointerId, {x:e.clientX, y:e.clientY});
    svg.setPointerCapture(e.pointerId);
    if (touches.size >= 2){                    // 第二根手指落下：取消单指操作，进入双指缩放 / 平移
      endDrag(drag?.kind === 'measure' || drag?.kind === 'pan');
      const {d, c} = pinchInfo();
      pinch = {d, c, s:view.s, px:view.x0 + c[0]/view.s, py:view.y0 + c[1]/view.s};
      return;
    }
  }
  if (pinch) return;
  const p = toMM(e), t = e.target;
  if (ui.tool === 'measure'){
    const q = snapPoint(p, e.shiftKey);
    if (!ui.mA){ ui.mA = q; ui.mCur = q; drag = {kind:'measure', sx:e.clientX, sy:e.clientY, moved:false}; svg.setPointerCapture(e.pointerId); }
    else { const a = ui.mA; ui.mA = null; ui.mCur = null; if (Math.hypot(q.x-a.x, q.y-a.y) > 20) mutate(() => state.measures.push({a, b:q})); }
    renderMeasure(); return;
  }
  const h = t.closest('[data-handle]');
  if (h && ui.sel?.kind === 'furn'){
    drag = {kind:h.dataset.handle, id:ui.sel.id, sx:e.clientX, sy:e.clientY, before:snap(), moved:false};
  } else if (ui.tool === 'demolish' && t.closest('[data-wall]')){
    toggleWall(t.closest('[data-wall]').dataset.wall); return;
  } else if (ui.tool === 'select' && t.closest('[data-fid]')){
    const f = getF(t.closest('[data-fid]').dataset.fid);
    if (ui.sel?.id !== f.id) select({kind:'furn', id:f.id});
    drag = {kind:'move', id:f.id, sx:e.clientX, sy:e.clientY, ox:p.x-f.cx, oy:p.y-f.cy, before:snap(), moved:false};
  } else {
    const room = t.closest('[data-room]');
    drag = {kind:'pan', sx:e.clientX, sy:e.clientY, x0:view.x0, y0:view.y0, room:room && room.dataset.room, moved:false};
  }
  svg.setPointerCapture(e.pointerId);
});

svg.addEventListener('pointermove', e => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (pinch){
    if (touches.size < 2) return;
    const {d, c} = pinchInfo(), ns = Math.max(.012, Math.min(2, pinch.s * d / pinch.d));
    view.s = ns; view.x0 = pinch.px - c[0]/ns; view.y0 = pinch.py - c[1]/ns; applyView();
    return;
  }
  const p = toMM(e);
  $('#cx').textContent = Math.round(p.x) + ' mm'; $('#cy').textContent = Math.round(p.y) + ' mm';
  if (!drag){
    const room = e.target.closest && e.target.closest('[data-room]');
    $('#hover').innerHTML = room ? `<b>${esc(state.rooms[room.dataset.room].name)}</b> ${fmt(area(ROOMS.find(r=>r.id===room.dataset.room).poly))} m²` : '';
    if (ui.tool === 'measure' && ui.mA){ ui.mCur = snapPoint(p, e.shiftKey); renderMeasure(); }
    return;
  }
  const far = Math.hypot(e.clientX-drag.sx, e.clientY-drag.sy) >= TAP;
  if (drag.kind === 'measure'){
    if (far) drag.moved = true;
    ui.mCur = snapPoint(p, e.shiftKey); renderMeasure(); return;
  }
  if (drag.kind === 'pan'){
    if (!drag.moved && !far) return;
    drag.moved = true; svg.classList.add('panning');
    view.x0 = drag.x0 - (e.clientX-drag.sx)/view.s; view.y0 = drag.y0 - (e.clientY-drag.sy)/view.s; applyView(); return;
  }
  const f = getF(drag.id); if (!f) return;
  if (!drag.moved && !far) return;             // 轻点家具不应让它抖动一下
  drag.moved = true;
  if (drag.kind === 'move'){
    [f.cx, f.cy] = snapMove(f, p.x-drag.ox, p.y-drag.oy);
  } else if (drag.kind === 'rot'){
    let a = Math.atan2(p.y-f.cy, p.x-f.cx)*180/Math.PI + 90;
    f.rot = norm(e.shiftKey ? a : Math.round(a/15)*15);
  } else if (drag.kind === 'size'){
    const a = f.rot*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
    const dx = p.x-f.cx, dy = p.y-f.cy, lx = dx*c + dy*s, ly = -dx*s + dy*c;
    const ax = -f.w/2, ay = -f.d/2;
    const nw = Math.max(100, Math.round((lx-ax)/10)*10), nd = Math.max(100, Math.round((ly-ay)/10)*10);
    const mx = ax + nw/2, my = ay + nd/2;
    f.cx += mx*c - my*s; f.cy += mx*s + my*c; f.w = nw; f.d = nd;
  }
  renderFurn(); renderSel();
});

function onPointerEnd(e){
  touches.delete(e.pointerId);
  if (pinch){ if (touches.size < 2) pinch = null; return; }   // 双指结束后，剩下的手指不再触发操作
  endDrag(e.type === 'pointercancel');
}
svg.addEventListener('pointerup', onPointerEnd);
svg.addEventListener('pointercancel', onPointerEnd);
// 阻止 iPad Safari 把双指手势当成整页缩放
['gesturestart','gesturechange','gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));

svg.addEventListener('wheel', e => {
  e.preventDefault();
  const r = svg.getBoundingClientRect();
  zoomAt(view.s*Math.exp(-e.deltaY*(e.ctrlKey ? .01 : .0015)), e.clientX-r.left, e.clientY-r.top);
}, {passive:false});
svg.addEventListener('dblclick', e => { if (ui.tool==='select' && e.target.closest('[data-fid]')) rotateSel(90); });
svg.addEventListener('contextmenu', e => { if (ui.tool==='measure'){ e.preventDefault(); ui.mA = null; renderMeasure(); } });


/* ======================= 键盘 ======================= */
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select,textarea')) return;
  if (window.View3D?.walking()) return;
  const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if (mod && k === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k === 'y'){ e.preventDefault(); redo(); return; }
  if (mod && k === 'd'){ e.preventDefault(); duplicateSel(); return; }
  if (mod) return;
  if (k === '[' || k === ']'){ drawer(k === '[' ? 'lib' : 'panel'); return; }
  if (k === 'f' && e.shiftKey){ toggleFullscreen(); return; }
  if (k === 't') setView(is3D() ? '2d' : '3d');
  else if (is3D() && ['v','m','x','f','+','=','-'].includes(k)) return;
  else if (k === 'v') setTool('select');
  else if (k === 'm') setTool('measure');
  else if (k === 'x') setTool('demolish');
  else if (k === 'f') fitView();
  else if (k === 'r') rotateSel(e.shiftKey ? -90 : 90);
  else if (k === 'delete' || k === 'backspace'){ e.preventDefault(); deleteSel(); }
  else if (k === 'escape'){ if (ui.mA){ ui.mA = null; renderMeasure(); } else { if (ui.tool !== 'select') setTool('select'); select(null); } }
  else if (k.startsWith('arrow') && ui.sel?.kind === 'furn'){
    e.preventDefault(); const st = e.shiftKey ? 100 : 10;
    mutate(() => { const f = getF(ui.sel.id); if (k==='arrowleft') f.cx -= st; if (k==='arrowright') f.cx += st; if (k==='arrowup') f.cy -= st; if (k==='arrowdown') f.cy += st; });
  }
  else if (k === '+' || k === '=') zoomCenter(1.25);
  else if (k === '-') zoomCenter(.8);
});

/* ======================= 家具库 ======================= */
/* 合并内置 LIB 与插件注册的家具：
 *   1) 插件条目按各自 cat 字段落到同名的分类下；
 *   2) 分类名是 LIB 里没有的，单独开新区。
 * data-key "ci:ii" 走内置；"p:type" 走插件，统一由 itemOf() 分发。 */
function buildLibrarySections(){
  const sections = LIB.map(c => ({ cat: c.cat, items: c.items.map((it,ii) => ({ source:'lib', ci: LIB.indexOf(c), ii, type: it[0], name: it[1], w: it[2], d: it[3], color: it[4] }))}));
  const seen = new Map(sections.map((s, i) => [s.cat, i]));
  for (const p of allPluginItems()){
    const meta = furnitureMeta(p.type);
    if (!meta) continue;
    const i = seen.get(p.cat);
    const item = { source:'plugin', type: meta.type, name: meta.name, w: meta.w, d: meta.d, color: meta.color };
    if (i == null){ sections.push({ cat: p.cat, items: [item] }); seen.set(p.cat, sections.length - 1); }
    else sections[i].items.push(item);
  }
  return sections.filter(s => s.items.length);
}

function allPluginItems(){ return [...core_plugin.listFurnitureTypes()].map(type => ({ type, cat: core_plugin.getFurnitureType(type)?.cat ?? '插件' })); }

function buildLib(){
  const sections = buildLibrarySections();
  const renderItem = (item) => {
    const {w, d} = item, pad = Math.max(w,d)*.08;
    return `<div class="item" data-key="${item.source === 'lib' ? `${item.ci}:${item.ii}` : `p:${item.type}`}" data-search="${esc(`${item.name} ${item.type} ${item.cat || ''}`.toLowerCase())}" title="${tr('点击添加，或拖到平面图中的指定位置', 'Click to add, or drag onto the plan')}">
      <svg viewBox="${-w/2-pad} ${-d/2-pad} ${w+2*pad} ${d+2*pad}">${furnSVG(item.type,w,d,item.color)}</svg><b>${esc(nm(item.name))}</b><small>${w}×${d}</small></div>`;
  };
  $('#lib').innerHTML = `<div class="library-tools"><input id="furnitureSearch" type="search" placeholder="搜索家具…" aria-label="搜索家具"><select id="furnitureCategory" aria-label="家具分类"><option value="">全部分类</option>${sections.map((s,i)=>`<option value="${i}">${esc(nm(s.cat))}</option>`).join('')}</select></div>` + sections.map((s,ci) => `<section class="library-category" data-category="${ci}"><h4>${esc(nm(s.cat))}</h4><div class="lib-grid">${s.items.map(renderItem).join('')}</div></section>`).join('') + `<div class="hint">${tr(
    `家具按真实尺寸（mm）绘制。${COARSE ? '点一下放到画面中央，或按住向右拖到平面图 / 3D 地面上的指定位置（上下滑动为滚动列表）。' : '点击添加到画面中央，或直接拖到平面图 / 3D 地面上。'}添加后可在右侧修改宽深与颜色。`,
    `Furniture is drawn at real size (mm). ${COARSE ? 'Tap to place at the center, or hold and drag right onto the plan / 3D floor (swipe up/down to scroll).' : 'Click to add at the center, or drag onto the plan / 3D floor.'} Edit size and color in the right panel afterwards.`)}</div>`;
  document.querySelectorAll('.item').forEach(el => el.addEventListener('pointerdown', e => {
    if (e.button) return;
    libDrag = {el, id:e.pointerId, sx:e.clientX, sy:e.clientY, it:itemOf(el), ghost:null};
  }));
  const filterLibrary = () => {
    const query = ($('#furnitureSearch')?.value ?? '').trim().toLowerCase();
    const category = $('#furnitureCategory')?.value ?? '';
    document.querySelectorAll('.library-category').forEach(section => {
      let visible = 0;
      section.querySelectorAll('.item').forEach(item => { const show = (!query || item.dataset.search.includes(query)) && (!category || category === section.dataset.category); item.hidden = !show; if (show) visible++; });
      section.hidden = visible === 0;
    });
  };
  $('#furnitureSearch').addEventListener('input', filterLibrary);
  $('#furnitureCategory').addEventListener('change', filterLibrary);
}
const itemOf = el => {
  const key = el.dataset.key;
  if (key.startsWith('p:')){
    const type = key.slice(2);
    const meta = furnitureMeta(type);
    return [type, meta?.name ?? type, meta?.w ?? 1000, meta?.d ?? 600, meta?.color ?? '#bbb'];
  }
  const [ci, ii] = key.split(':').map(Number);
  return LIB[ci].items[ii];
};

// 家具库拖放：用 pointer 事件实现（iPad 上 HTML5 拖放不可靠）。
// 列表设置了 touch-action:pan-y，竖向滑动交给浏览器滚动（会触发 pointercancel），横向拖动才开始拖放。
let libDrag = null;
// 屏幕坐标 → 户型坐标（mm）。2D 取平面图坐标，3D 取射线与地面的交点；s = 该处每 mm 的屏幕像素数
function dropPoint(x, y){
  const r = $('#stage').getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  if (document.elementFromPoint(x, y)?.closest('aside.open,#fab,#walkOverlay,#joy,#walkExit')) return null;
  if (is3D()) return window.View3D?.groundAt(x, y) || null;
  const p = toMM({clientX:x, clientY:y}); return {x:p.x, y:p.y, s:view.s};
}
addEventListener('pointermove', e => {
  if (!libDrag || e.pointerId !== libDrag.id) return;
  const {it} = libDrag;
  if (!libDrag.ghost){
    if (Math.hypot(e.clientX-libDrag.sx, e.clientY-libDrag.sy) < TAP) return;
    const g = libDrag.ghost = document.createElement('div'); g.id = 'ghost';
    g.innerHTML = `<svg viewBox="${-it[2]/2} ${-it[3]/2} ${it[2]} ${it[3]}">${furnSVG(it[0],it[2],it[3],it[4])}</svg>`;
    document.body.appendChild(g); libDrag.el.classList.add('dragging');
  }
  // 幽灵图按落点处的比例显示真实大小（3D 中近大远小）
  const g = libDrag.ghost, s = Math.max(dropPoint(e.clientX, e.clientY)?.s || (is3D() ? .05 : view.s), .02);
  Object.assign(g.style, {width:Math.max(28, it[2]*s)+'px', height:Math.max(20, it[3]*s)+'px', left:e.clientX+'px', top:e.clientY+'px'});
  const lib = $('aside.lib');
  if (narrow() && lib.classList.contains('open') && e.clientX > lib.getBoundingClientRect().right) drawer(null);   // 拖出抽屉后自动收起
});
function endLibDrag(e, ok){
  if (!libDrag || e.pointerId !== libDrag.id) return;
  const d = libDrag; libDrag = null;
  d.el.classList.remove('dragging');
  if (d.ghost){
    d.ghost.remove();
    if (!ok) return;
    const p = dropPoint(e.clientX, e.clientY);
    if (p) addItem(d.it, p.x, p.y);
    else if (is3D() && e.clientX > $('#stage').getBoundingClientRect().left) toast(tr('请拖到地面上', 'Drop it on the floor'));
    return;
  }
  if (!ok) return;
  // 轻点：放到选中房间中心，否则放到画面中心（3D 取屏幕中心对应的地面位置）
  let p = null;
  if (ui.sel?.kind === 'room'){ const b = bbox(ROOMS.find(r => r.id===ui.sel.id).poly); p = {x:(b[0]+b[2])/2, y:(b[1]+b[3])/2}; }
  else if (is3D()){ const r = $('#stage').getBoundingClientRect(); p = window.View3D.groundAt(r.left + r.width/2, r.top + r.height/2); }
  if (!p) p = {x:view.x0 + svg.clientWidth/2/view.s, y:view.y0 + svg.clientHeight/2/view.s};
  addItem(d.it, p.x, p.y);
  closeDrawers();
}
addEventListener('pointerup', e => endLibDrag(e, true));
addEventListener('pointercancel', e => endLibDrag(e, false));

/* ======================= 导入导出 ======================= */
function download(name, blob){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

/* 把当前 SVG 画布光栅化成 Canvas。
 * 以前这里写死了一个全局常量 BOUNDS，那是 legacy-core.js 里的老坐标，
 * 那个文件在重构时被删掉了 —— 于是「导出图片」从那天起就一直在抛
 * ReferenceError。现在统一用 plan.bounds（由户型 EXTENT 派生），
 * 新增户型不用改这里。 */
function planCanvas(W = 3200){
  const b = plan.bounds;
  const H = Math.round(W * b.h / b.w);
  const clone = svg.cloneNode(true);
  clone.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);
  clone.setAttribute('width', W); clone.setAttribute('height', H);
  clone.querySelector('#gSel').innerHTML = '';
  clone.querySelector('#gGrid').innerHTML = `<rect x="-20000" y="-20000" width="55000" height="55000" fill="${ui.layers.grid?'url(#grid)':'#f7f4ee'}"/>`;
  const bg = document.createElementNS('http://www.w3.org/2000/svg','rect');
  Object.entries({x:-20000,y:-20000,width:55000,height:55000,fill:'#f7f4ee'}).forEach(([k,v]) => bg.setAttribute(k,v));
  clone.insertBefore(bg, clone.querySelector('#gGrid'));
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      cv.getContext('2d').drawImage(img, 0, 0, W, H);
      resolve(cv);
    };
    img.onerror = () => reject(new Error(tr('图纸光栅化失败', 'Failed to rasterize the plan')));
    img.src = src;
  });
}

function exportPNG(){
  if (is3D()) return window.View3D.shot();
  planCanvas(3200).then(cv => {
    cv.toBlob(b => download(tr('户型装修方案', 'floor-plan-design') + '.png', b));
  }).catch(err => toast(tr('导出失败：', 'Export failed: ') + (err?.message || err)));
}

/* 3D 模型导出：墙体 + 门窗 + 家具，单位米。菜单里只在 3D 段出现，
 * 2D 下点不到；自动化调用走 CORE_API.modelFile() 拿 blob 自己处理。 */
async function exportModel(format){
  const btn = document.querySelector(`[data-model="${format}"]`);
  if (btn?.disabled) return;
  if (btn) btn.disabled = true;
  try {
    toast(tr('正在打包模型…', 'Packing the model…'));
    const { blob, name, stats } = await window.View3D.modelFile(format);
    download(name, blob);
    toast(tr(`已导出 ${name} · ${stats.triangles} 个三角面 · ${(blob.size / 1048576).toFixed(1)} MB`,
             `Exported ${name} · ${stats.triangles} triangles · ${(blob.size / 1048576).toFixed(1)} MB`));
  } catch (err){
    toast(tr('导出失败：', 'Export failed: ') + (err?.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ======================= 杂项 ======================= */
let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }

/* ======================= 2D / 3D 切换 ======================= */
let viewMode = '2d', switching = false, pendingView = null;
const is3D = () => viewMode === '3d';
const TIPS = () => COARSE
  ? {'2d':tr('点或拖动家具库添加 · 单指拖动平移 · 双指缩放 · 选中家具后底部工具条可旋转 / 复制 / 删除', 'Tap or drag from the library · 1 finger pans · pinch zooms · bottom bar rotates / duplicates / deletes'),
     '3d':tr('单指旋转 · 双指缩放 / 平移 · 点家具或地面编辑 · 点门开关', '1 finger orbits · 2 fingers zoom / pan · tap furniture or floor to edit · tap doors to open')}
  : {'2d':tr('拖动左侧家具到平面图 · 滚轮缩放 · 拖动空白处平移 · T 切换 3D', 'Drag furniture onto the plan · scroll to zoom · drag empty space to pan · T for 3D'),
     '3d':tr('3D 场景与平面方案实时同步 · 右侧面板修改会立即生效 · T 返回 2D', '3D stays in sync with the plan · panel edits apply instantly · T for 2D')};
/* 2D/3D 切换可能耗时几百毫秒到几秒（软件渲染更久）。没有可见反馈时，
   空白画布会被当成「卡死了」——这层提示就是给那几秒一个交代。 */
function showBusy(msg){
  const veil = $('#busyVeil');
  if (!veil || !msg) return;
  const text = $('#busyText');
  if (text) text.textContent = msg;
  veil.hidden = false;
}
function hideBusy(){ const veil = $('#busyVeil'); if (veil) veil.hidden = true; }

async function setView(m){
  /* 3D 初始化（尤其软件渲染）可能要几秒。切换期间的点击不能直接丢掉，
     否则用户点「3D」后马上点「2D」会看起来没反应；记住最后一次意图，结束后补上。 */
  if (switching) { pendingView = m; return; }
  if (m === viewMode) { pendingView = null; return; }
  if (!window.View3D) return toast(tr('3D 引擎还在加载或已失败，请刷新页面重试', 'The 3D engine is still loading or failed to load — refresh and try again'));
  switching = true; document.body.classList.add('busy');
  showBusy(m === '3d'
    ? tr('正在准备 3D 场景…（首次会久一点）', 'Preparing the 3D scene… (the first time takes longer)')
    : tr('正在返回平面图…', 'Back to the 2D plan…'));
  const from = viewMode;
  viewMode = m;
  try {
    if (m === '3d'){
      if (ui.tool !== 'select') setTool('select'); ui.mA = null;
      document.body.classList.add('m3d');
      await window.View3D.enter();
    } else {
      document.body.classList.remove('m3d');
      await window.View3D.exit(); applyView();
    }
  } catch (err) {
    /* 3D 初始化失败（多半是 WebGL 不可用）不能让编辑器卡死：
     * 恢复原来的视图模式、清掉 m3d / busy，否则整个界面会永久失去响应。 */
    viewMode = from;
    document.body.classList.remove('m3d', 'busy');
    switching = false; pendingView = null;
    hideBusy();
    $('#tip').textContent = TIPS()[from];
    console.warn('[floorplan] 3D unavailable:', err);
    toast(tr('此设备无法启用 3D（WebGL 不可用），已返回平面图', '3D is unavailable on this device (WebGL disabled) — staying in 2D'));
    return;
  }
  $('#tip').textContent = TIPS()[m];
  switching = false; document.body.classList.remove('busy');
  hideBusy();
  if (pendingView && pendingView !== viewMode) {
    const next = pendingView;
    pendingView = null;
    return setView(next);
  }
  pendingView = null;
}
document.querySelectorAll('.menu-pop .btn').forEach(b => b.addEventListener('click', () => { if (b.closest('details')) b.closest('details').open = false; }));
document.querySelectorAll('#viewSeg .btn').forEach(b => b.onclick = () => setView(b.dataset.view));

/* 「更多」浮层：窄屏是底部上拉（body.sheet-open 提供遮罩），宽屏是普通下拉。
 * 关闭不需要额外的 backdrop 监听：上面那条「点菜单外收起 details.menu」的全局
 * pointerdown 已经覆盖（遮罩 ::before 不在 #moreMenu 内 → 会被判为外部点击）。
 * 这里只负责把 body 标记同步上，让 CSS 决定形态。 */
const moreMenu = $('#moreMenu');
const syncSheetState = () => document.body.classList.toggle('sheet-open', !!moreMenu?.open && narrow());
moreMenu?.addEventListener('toggle', syncSheetState);
document.addEventListener('keydown', e => {
  if (e.key === 'escape' && moreMenu?.open && narrow()) moreMenu.open = false;
}, true);

/* 欢迎层：点卡片外的遮罩也能关闭。
 * 实测 bug —— .welcome 是 inset:0 的整层遮罩（z-index 8），首次进入时吞掉画布上全部触摸，
 * 点家具 pointer 事件 0 到达，用户以为应用卡死。现在遮罩本身可点关闭，卡片内点击不受影响。
 * 欢迎层的 DOM 与显示逻辑全部由本文件持有，app-shell.js 走 api.dismissWelcome()。 */
const welcome = $('#welcome');
function closeWelcome(){
  if (!welcome || welcome.hidden) return;
  welcome.hidden = true;
  try { localStorage.setItem('floorplan-welcome-seen', '1'); } catch { /* 隐私模式忽略 */ }
}
welcome?.addEventListener('pointerdown', e => { if (e.target === welcome) closeWelcome(); });
$('#welcomeClose')?.addEventListener('click', closeWelcome);
$('#welcomeEdit')?.addEventListener('click', closeWelcome);
$('#welcomeExplore')?.addEventListener('click', () => {
  closeWelcome();
  document.querySelector('#viewSeg [data-view="3d"]')?.click();
});
if (welcome && !localStorage.getItem('floorplan-welcome-seen')) welcome.hidden = false;

document.querySelectorAll('#tools .btn').forEach(b => b.onclick = () => setTool(b.dataset.tool));
document.querySelectorAll('#layers .btn').forEach(b => b.onclick = () => {
  const k = b.dataset.layer; ui.layers[k] = !ui.layers[k]; b.classList.toggle('on', ui.layers[k]);
  if (k === 'dims') $('#gDims').setAttribute('display', ui.layers.dims ? 'inline' : 'none');
  else if (k !== 'wallSnap') renderAll();
});
$('#zoomIn').onclick = () => zoomCenter(1.25);
$('#zoomOut').onclick = () => zoomCenter(.8);
$('#fit').onclick = fitView;
$('#s60').onclick = () => { setRatio(60); toast(tr('已按 1:60 显示（与原始户型图同比例）', 'Showing at 1:60 (same scale as the original plan)')); };
$('#s100').onclick = () => setRatio(100);
$('#undo').onclick = undo; $('#redo').onclick = redo;
$('#clearAll').onclick = () => clearLayout(true);

/* 全屏：标准 API + Safari（iPad）的 webkit 前缀版本 */
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function toggleFullscreen(){
  const de = document.documentElement;
  if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else {
    const req = de.requestFullscreen || de.webkitRequestFullscreen;
    if (!req) return toast(tr('当前浏览器不支持网页全屏，可在 Safari 中「添加到主屏幕」后以全屏方式打开', 'Fullscreen is not supported here — in Safari, use "Add to Home Screen" to open it fullscreen'));
    Promise.resolve(req.call(de)).catch(() => toast(tr('无法进入全屏', 'Could not enter fullscreen')));
  }
}
function syncFullscreen(){
  const on = !!fsEl(), b = $('#fullscreen');
  b.textContent = '⛶ ' + (on ? tr('退出全屏', 'Exit fullscreen') : tr('全屏', 'Fullscreen'));
  b.title = (on ? tr('退出全屏', 'Exit fullscreen') : tr('全屏', 'Fullscreen')) + ' (Shift+F)';
}
$('#fullscreen').onclick = toggleFullscreen;
['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, syncFullscreen));
// 已从主屏幕以独立 App 方式打开时本就是全屏，隐藏按钮
if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('#fullscreen').hidden = true;
$('#tgLib').onclick = () => drawer('lib');
$('#tgPanel').onclick = () => drawer('panel');
// 点击菜单以外的地方收起低频操作菜单
document.addEventListener('pointerdown', e => {
  document.querySelectorAll('details.menu[open]').forEach(menu => { if (!menu.contains(e.target)) menu.open = false; });
});
matchMedia('(max-width:1100px)').addEventListener('change', () => drawer(null));
drawer(null);                                  // 恢复上次的面板收起状态

// 动态同步 header 实际高度 → CSS var --header-h，让抽屉 top 准确避让 header
const syncHeaderHeight = () => {
  const h = $('header').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--header-h', `${Math.ceil(h)}px`);
};
syncHeaderHeight();
new ResizeObserver(syncHeaderHeight).observe($('header'));
// ResizeObserver 不监听 viewport 旋转/字号变化，额外监听 orientationchange + resize
addEventListener('orientationchange', () => setTimeout(syncHeaderHeight, 100));
addEventListener('resize', syncHeaderHeight);
$('#exportPng').onclick = exportPNG;
/* 3D 模型导出按钮（「更多 → 文件 › 3D 模型」，只在 3D 显示） */
document.querySelectorAll('[data-model]').forEach(btn => { btn.onclick = () => exportModel(btn.dataset.model); });
$('#exportJson').onclick = () => {
  /* 图片生成的户型必须连 spec 一起导出：否则别人导入时 fixState 会把房间
   * 回落成内置三室两厅，家具全跑到别人家。普通户型保持旧的扁平格式不变。 */
  const spec = photoSpecs.get(plan.id);
  const payload = spec ? { __plan: spec, snapshot: state, backdrop: ui.backdrop } : state;
  download(tr('户型装修方案', 'floor-plan-design') + '.json',
    new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'}));
};
$('#importJson').onclick = () => $('#fileIn').click();
$('#fileIn').onchange = e => {
  const file = e.target.files[0]; if (!file) return;
  file.text().then(txt => {
    try {
      const s = JSON.parse(txt);
      if (s?.__plan) {
        CORE_API.applyBundle(s);
        toast(tr('户型图方案已导入', 'Image plan imported'));
      } else if (Array.isArray(s.furniture)) {
        replace(s); ui.sel = null; renderAll(); toast(tr('方案已导入', 'Plan imported'));
      } else throw 0;
    } catch(err){ toast(tr('文件格式不正确', 'Invalid file format')); }
  });
  e.target.value = '';
};
$('#reset').onclick = () => { if (confirm(tr('恢复为默认设计方案？（可撤销）', 'Reset to the default design? (undoable)'))){ replace(plan.defaultState()); ui.sel = null; renderAll(); } };

/* 导入真实家庭：把家庭看板那个家（房间 / 门窗 / 家具 / 设备状态）拉进工作台。
 * 换算在服务端做（plan-bridge），这里只负责注册户型并切过去。 */
$('#importLiveHome').onclick = async () => {
  const btn = $('#importLiveHome');
  btn.disabled = true;
  try {
    const payload = await fetchLiveHome();
    const { id, summary } = importLiveHome(payload, {
      upsertPlan,
      switchPlan,
      replace,
      isTaken: (x) => listPlans().some(p => p.id === x),
    });
    markLivePlan(id);                 // 这一份就是「真家」：写回与自动同步都认它
    ui.sel = null; renderAll(); syncPlanPicker(); syncLiveHomeButtons(); autoSync.refresh();
    applyAutoSyncPreference();        // 之前没拨过开关的话，这时默认就跟着真家走
    const devices = deviceLine(payload.devices);
    toast(tr(
      `已导入真实家庭「${payload.summary?.name || ''}」：${summary?.rooms ?? 0} 房 · ${summary?.furniture ?? 0} 件家具`
        + (devices ? ` · ${devices}` : ''),
      `Imported the real home: ${summary?.rooms ?? 0} rooms, ${summary?.furniture ?? 0} pieces`
        + (devices ? ` · ${devices}` : ''),
    ));
  } catch (error) {
    toast(tr(`读不到真实家庭：${error.message}`, `Cannot read the real home: ${error.message}`));
  } finally {
    btn.disabled = false;
  }
};

/* ---------- 启动即载入真实家庭 ----------
 *
 * 「一个家」的最后一公里。以前工作台默认开的是示例户型（三室两厅两卫），
 * 看板开的是真实家庭（样板家），两边看着根本不是一套 —— 用户只会觉得「没联动」。
 * 现在启动就把真家载进来：2D 平面、3D 场景、看板默认就是同一个家。
 *
 * 两条讲究：
 *   - 用户上次就是在真家上改的（本地存着），就**别覆盖他的改动**，只同步标识；
 *   - 服务端没有真家（纯静态打开 / 老服务 / 没起服务）就安静走开，不影响编辑。 */
async function autoLoadLiveHome(){
  let payload = null;
  try { payload = await fetchLiveHome(); }
  catch { return false; }                      // 没有服务端 / 没有真家：安静走开
  if (!payload?.plan?.ROOMS?.length) return false;

  const action = resolveStartupPlan(plan.id, LIVE_PLAN_ID, livePlanIdCurrent ? [livePlanIdCurrent] : []);
  if (action === 'keep') {
    /* 已经在真家上了（本地恢复的设计）：保住用户的改动，只把标识同步过来 */
    syncHouseBadge(); syncLiveHomeButtons(); autoSync.refresh();
    return true;
  }
  try {
    importLiveHome(payload, {
      upsertPlan, switchPlan, replace,
      isTaken: (x) => listPlans().some(p => p.id === x),
      id: LIVE_PLAN_ID,                  // 固定 id：刷新一次就多一份「真家」可不行
    });
    markLivePlan(LIVE_PLAN_ID);
    ui.sel = null; renderAll(); syncPlanPicker(); syncLiveHomeButtons(); syncHouseBadge(); autoSync.refresh();
    const devices = deviceLine(payload.devices);
    toast(tr(
      `已载入真实家庭「${payload.summary?.name || ''}」：${payload.summary?.rooms ?? 0} 房 · ${payload.summary?.furniture ?? 0} 件家具`
        + (devices ? ` · ${devices}` : ''),
      `Loaded the real home: ${payload.summary?.rooms ?? 0} rooms, ${payload.summary?.furniture ?? 0} pieces`
        + (devices ? ` · ${devices}` : ''),
    ));
  } catch (error) {
    console.warn('[floorplan] 载入真实家庭失败：', error);
  }
  return true;
}

/* 写回真实家庭：把工作台里的设计变回实时家庭模型，写进那个文件。
 * 看板那边（agent-server）盯着文件，变了就重新载入并推给页面 —— 看板会立刻刷新。
 *
 * 只有当前打开的是导入的真实家庭时才让按：一按就把真的家覆盖成别的户型，
 * 这种事不能靠一个「确定吗」弹窗兜底（弹窗会挂起脚本），直接把按钮置灰。 */
function syncLiveHomeButtons() {
  const btn = $('#pushLiveHome');
  if (!btn) return;
  const isLive = isLivePlan();
  btn.disabled = !isLive;
  btn.title = isLive
    ? tr('把当前设计写回真实家庭，看板会立刻刷新', 'Write this design back to the real home; the dashboard refreshes')
    : tr('先「导入真实家庭」，再在这里改', 'Import the real home first, then edit it here');
}

$('#pushLiveHome').onclick = async () => {
  const btn = $('#pushLiveHome');
  btn.disabled = true;
  try {
    const out = await pushLiveHome({ plan, state });
    const s = out.summary ?? {};
    toast(tr(
      `已写回真实家庭：${s.furniture ?? 0} 件家具 · ${s.lights ?? 0} 盏灯 · ${s.acs ?? 0} 台空调原样保留`,
      `Written back to the real home: ${s.furniture ?? 0} pieces, ${s.lights ?? 0} lights and ${s.acs ?? 0} ACs kept`,
    ));
  } catch (error) {
    toast(tr(`写回失败：${error.message}`, `Write-back failed: ${error.message}`));
  } finally {
    syncLiveHomeButtons();
  }
};

/* 顶部「看板」入口：家庭服务把看板挂在 /house/，一键跳过去看同一个家。
 * 单独跑工作台时那个地址不存在，服务端会说不在这儿，按钮就不出现。 */
initHouseLink();

/* ---------- 自动同步开关（更多 ▾ → 文件） ----------
 * 打开后：工作台里每次改动都写回真实家庭，看板实时跟着动；
 * 关闭时：改动只留在工作台，等你点「写回真实家庭」才推。 */
function syncAutoSyncUI(s) {
  const box = $('#autoSyncLive');
  const label = $('#autoSyncStatus');
  if (!box || !label) return;
  box.checked = Boolean(s.enabled);
  if (!s.enabled) {
    label.textContent = tr('关着：改动不会推给看板', 'Off: changes stay in the workbench');
  } else if (!s.live) {
    label.textContent = tr('仅在「导入真实家庭」后生效', 'Only after importing the real home');
  } else if (s.lastError) {
    label.textContent = tr(`同步失败：${s.lastError}`, `Sync failed: ${s.lastError}`);
  } else if (s.running || s.pending) {
    label.textContent = tr('同步中…', 'Syncing…');
  } else {
    label.textContent = tr('已同步到看板', 'Synced to the dashboard');
  }
}

$('#autoSyncLive').onchange = (e) => {
  const on = Boolean(e.target.checked);
  writeAutoSyncFlag(on);
  if (on) {
    autoSync.enable();
    toast(tr('已开启自动同步：改动会直接写回真实家庭', 'Auto-sync on: changes go straight to the real home'));
  } else {
    autoSync.disable();
    toast(tr('已关闭自动同步', 'Auto-sync off'));
  }
};

/* 开关记在本地，刷新还在。没拨过开关时，默认跟着「当前是不是真家」走。 */
applyAutoSyncPreference();

/* 户型选择器（「文件 ▾ → 切换户型」）
 * 列表来自 core/plan-registry 的 listPlans()，即内置 + 服务端 JSON + 运行时注册的全部户型。
 * 注意：远端户型是首屏渲染之后才异步拉回来的，所以这里只能「隐藏」不能「删除」——
 * 一旦 remove 掉，后续 syncPlanPicker() 就再也拿不到容器了。 */
function syncPlanPicker(){
  const box = $('#planPicker');
  if (!box) return;
  const plans = listPlans();
  const section = box.closest('.menu-sec');
  if (section) section.hidden = plans.length <= 1;
  box.innerHTML = plans.length <= 1 ? '' : plans.map(p =>
    `<button class="btn${p.id === plan.id ? ' on' : ''}" data-plan="${esc(p.id)}">${esc(p.name)}<small class="muted"> ${p.rooms} 房 · ${p.walls} 墙</small></button>`
  ).join('');
}
$('#planPicker')?.addEventListener('click', e => {
  const id = e.target.closest('[data-plan]')?.dataset.plan;
  if (id && confirm(tr('切换户型会重置为该户型的默认布置，继续？', 'Switching plans resets to that plan\'s default layout. Continue?'))) switchPlan(id);
});
syncPlanPicker();
// 横竖屏切换、表头换行等都会改变画布尺寸；尺寸从 0 恢复（如首次布局）时重新适应窗口
// 其余尺寸变化（收起 / 展开面板等）保持画面中心不动
let lastW = 0, lastH = 0;
new ResizeObserver(() => {
  const w = svg.clientWidth, h = svg.clientHeight;
  if (!w) return;
  if (!lastW) fitView();
  else { view.x0 -= (w - lastW)/2/view.s; view.y0 -= (h - lastH)/2/view.s; applyView(); }
  lastW = w; lastH = h;
}).observe(svg);

function setLang(l){
  if (!i18n.set(l)) return;
  NOLABEL = noLabelTypes();
  i18n.apply(document); syncFullscreen(); syncModeHint(); syncPaneBtns();
  buildLib(); renderOpenings(); renderAll();
  $('#tip').textContent = TIPS()[viewMode];
  window.View3D?.relang();
}
$('#langSel').onclick = e => { const l = e.target.closest('[data-lang]')?.dataset.lang; if (l && l !== i18n.get()) setLang(l); };

/* 稳定集成边界（对外唯一 API）
 * 云项目 / 挑战 / 插件都通过它读写数据，编辑器保留校验与渲染的所有权，
 * 外部模块永不直接改内部 state。
 *   .api  —— 给业务模块（云项目 / 挑战 / 自定义插件）
 *   .view —— 给渲染模块（scene3d.js），额外提供几何与选择读写
 *   .plugins —— 运行时注册家具类型 / 材料
 *
 * 兼容说明：重构前 FloorplanCore 是平铺的（旧代码写 FloorplanCore.getSnapshot()）。
 * 现在拆成 {api, view, plugins} 三段，为避免第三方旧脚本直接崩掉，
 * 这里额外把 .api 的每个方法平铺到顶层（旧写法继续可用），
 * 新代码请显式走 .api.* —— 平铺别名只是过渡桥。 */
const CORE_API = Object.freeze({
    /* 户型 / 库 */
    getPlans: () => listPlans(),
    getPlanId: () => plan.id,
    /* 当前户型定义（ROOMS / WALLS / meta / bounds）。
     * 分享卡、导出、Agent 都要读当前户型的几何，只有 id 不够用。 */
    getPlan: () => plan,
    movePartition: (id, delta) => { replace(movePartition(basePlan,state,id,delta)); renderAll(); },
    updateOpening: (kind,index,changes) => { replace(updateOpening(basePlan,state,kind,index,changes)); renderAll(); },
    addOpening: (id,kind,width) => { replace(addOpening(basePlan,state,id,kind,width)); renderAll(); },
    switchPlan,
    getLibrary: () => ({ mats: MATS, library: LIB, nolabel: [...NOLABEL] }),
    /* 方案清单 / 报价：面积、地面材料、家具与造价。
     * 纯数据快照，不改状态 —— 清单卡片、导出与自动化都从这一份取。 */
    getSchedule: () => scheduleNow(),
    /* 当前 2D 图纸光栅化成 Canvas（不下载）。分享卡、Agent 截图都走这一份，
     * 免得各写一套 SVG→PNG，导出的图和屏幕上的不一致。 */
    planCanvas: (width = 3200) => planCanvas(width),
    planBounds: () => ({ ...plan.bounds }),
    /* 数据 */
    getSnapshot: () => JSON.parse(JSON.stringify(state)),
    applySnapshot: next => {
      if (!next || !Array.isArray(next.furniture)) throw new TypeError('Invalid floor-plan snapshot');
      replace(next);
      ui.sel = null;
      renderAll();
    },
    getMetrics: () => {
      /* 玩法指标与挑战评分共用一次体检结果，避免规则算两遍后对不上 */
      const report = inspectPlan({ state, plan });
      const roomFurniture = Object.fromEntries(ROOMS.filter(r => r.counted !== false).map(r => {
        return [r.id, state.furniture.filter(f => pointInPoly([f.cx, f.cy], r.poly)).length];
      }));      /* 材料缺失不该让整个指标接口炸掉：回落房间默认材料，再兜底 0。
       * 否则一份手改坏的存档会让云保存 / 挑战评分整条链失效。 */
      /* 地面造价改用领域层清单算式（schedule.mjs）：
       * 与属性面板、/api/play、Skill CLI 同一份，不会两处算价对不上。 */
      const flooringCost = scheduleNow().summary.flooringCost;
      const demolishedMeters = state.demolished.reduce((sum, id) => {
        const w = WALLS[+id.slice(1)];
        return sum + (w ? Math.max(w[2] - w[0], w[3] - w[1]) : 0);
      }, 0) / 1000;
      /* 重叠数直接取体检报告，避免这里再写一份 SAT 判定：
       * 旧版两份规则会把「水槽嵌在橱柜台面里」算成相撞，体检说 0、挑战却说 2。
       * 现在地毯可叠 / 嵌入式组合豁免等规则只在 play.mjs 定义一次。 */
      const overlapCount = report.stats.byRule.overlap ?? 0;
      const furnishedRooms = Object.values(roomFurniture).filter(Boolean).length;
      return {
        furnitureCount: state.furniture.length,
        furnishedRooms,
        roomCount: Object.keys(roomFurniture).length,
        roomCoverage: Object.keys(roomFurniture).length ? Math.round(furnishedRooms / Object.keys(roomFurniture).length * 100) : 0,
        bedroomIds: ROOMS.filter(r => r.counted !== false && /bed|sleep|卧室/i.test(`${r.id} ${r.name}`)).map(r => r.id),
        roomFurniture,
        overlapCount,
        flooringCost: Math.round(flooringCost),
        demolishedMeters: Math.round(demolishedMeters * 10) / 10,
        measureCount: state.measures.length,        /* 设计体检：挑战「零瑕疵交付」用这些指标，玩法面板用 core.inspect() 取完整清单 */
        inspectScore: report.score,
        inspectionGrade: report.grade,
        criticalIssues: report.stats.errors,
        issueCount: report.issues.length,
      };
    },
    /* 编辑操作（替代外部直接 mutate） */
    setView: mode => setView(mode),
    is3D,
    /* 施工标注：图纸交给施工方 / 设计师之前打开，导出 PNG 时一并带上 */
    setAnnot: on => {
      ui.layers.annot = on === undefined ? !ui.layers.annot : !!on;
      document.querySelector('[data-layer="annot"]')?.classList.toggle('on', ui.layers.annot);
      renderAnnot();
      return ui.layers.annot;
    },
    getAnnot: () => !!ui.layers.annot,
    addFurniture(type, cx, cy, overrides = {}) { return addItem(furnitureEntry(type), cx, cy, overrides); },
    removeSelected: deleteSel,
    rotateSelected: rotateSel,
    recolorSelected: recolorSel,
    duplicateSelected: duplicateSel,
    undo, redo,
    clearFurniture: () => clearLayout(false),   // API 不弹确认，UI 按钮才问
    resetToDefault: () => { replace(plan.defaultState()); ui.sel = null; renderAll(); },

    /* ---- 设计玩法 -------------------------------------------------
     * 规则全在 @floorplan/design-domain/play（纯函数），服务端 /api/play
     * 与这里是同一份实现。所有写操作统一走 replace()，一次撤销即可回退。 */
    inspect: () => inspectPlan({ state, plan }),
    listStyles,
    applyStyle: styleId => {
      if (!getStyle(styleId)) throw new Error(`unknown style: ${styleId}`);
      replace(applyStyleDomain(state, styleId));
      ui.sel = null; renderAll();
      return styleId;
    },
    autoLayout: styleId => {
      replace({ ...autoLayoutDomain(plan, { styleId: styleId ?? null }), ...(state.architecture ? {architecture: state.architecture} : {}) });
      ui.sel = null; renderAll();
      return state.furniture.length;
    },
    fixIssues: () => {
      const result = fixIssuesDomain(state, plan);
      replace(result.state);
      ui.sel = null; renderAll();
      return { fixed: result.fixed, remaining: result.remaining, improved: result.improved, score: result.after.score };
    },
    /** 体检查到问题时点击定位：把 2D 视图平移到该家具并选中它 */
    focusFurniture: id => {
      const f = getF(id);
      if (!f) return false;
      const v = viewCtl.get(), W = svg.clientWidth, H = svg.clientHeight;
      v.x0 = f.cx - W / v.s / 2;
      v.y0 = f.cy - H / v.s / 2;
      applyView();
      select({ kind: 'furn', id });
      return true;
    },

    /* ---- 图片户型：一张图 → 可编辑方案 ------------------------------
     * spec 由「图片工作台」描框或 Agent 读图产出，规则在
     * @floorplan/design-domain/photo-plan，浏览器 / CLI / 服务端同源。 */
    setBackdrop: raw => {
      ui.backdrop = sanitizeBackdrop(raw);
      if (ui.backdrop) photoBackdrops.set(plan.id, ui.backdrop);
      else photoBackdrops.delete(plan.id);
      renderBackdrop();
      return ui.backdrop ? { ...ui.backdrop } : null;
    },
    getBackdrop: () => (ui.backdrop ? { ...ui.backdrop } : null),
    registerPlanFromSpec: spec => {
      const definition = buildPlanFromSpec(spec);
      /* 同名 spec 二次生成时必须覆盖旧定义，否则 activatePlan 拿到的还是上一版房间 */
      upsertPlan(definition);
      photoSpecs.set(definition.meta.id, spec);
      /* force: 同 id 也要重新绑定几何常量 + 重置为空房间 */
      switchPlan(definition.meta.id, { force: true });
      return { id: definition.meta.id, summary: planSummary(definition) };
    },
    /** 带户型定义的方案包：先注册/切换户型，再写入快照，避免 fixState 把房间回落成内置三室 */
    applyBundle: bundle => {
      if (!bundle || !Array.isArray(bundle.snapshot?.furniture)) throw new TypeError('Invalid plan bundle');
      if (bundle.__plan) {
        const definition = buildPlanFromSpec(bundle.__plan);
        upsertPlan(definition);
        photoSpecs.set(definition.meta.id, bundle.__plan);
        switchPlan(definition.meta.id, { force: true });
      }
      if (bundle.backdrop) {
        ui.backdrop = sanitizeBackdrop(bundle.backdrop);
        if (ui.backdrop) photoBackdrops.set(plan.id, ui.backdrop);
        renderBackdrop();
      }
      replace(bundle.snapshot);
      ui.sel = null; renderAll();
      return plan.id;
    },
    getPhotoSpec: id => photoSpecs.get(id ?? plan.id) ?? null,

    /* ---- 3D 模型导出 ------------------------------------------------
     * 返回 {blob, name, stats} 而不直接下载：菜单负责存盘，自动化
     * （CDP / Skill）拿 blob 校验大小与魔数，两边共用同一条管线。
     * 只在 3D 场景就绪后可用（View3D 懒初始化，未进过 3D 会抛错）。 */
    modelFile: format => {
      if (!window.View3D?.modelFile) throw new Error(tr('3D 场景未就绪', '3D scene is not ready'));
      return window.View3D.modelFile(format);
    },
    modelStats: () => window.View3D?.modelStats?.() ?? null,
    modelFormats: () => window.View3D?.formats ?? [],

    /* 环境 */
    getLanguage: () => i18n.get(),
    setLanguage: setLang,
    dismissWelcome: closeWelcome,
    isWelcomeOpen: () => !!(welcome && !welcome.hidden),
    toast,
});

const CORE_VIEW = Object.freeze({
  get state(){ return state; },
  get selection(){ return ui.sel; },
  get plan(){ return plan; },
  get WALLS(){ return WALLS; },
  get ROOMS(){ return ROOMS; },
  get rooms(){ return state.rooms; },
  get furniture(){ return state.furniture; },
  get demolished(){ return state.demolished; },
  get isCoarse(){ return COARSE; },
  get view(){ return view; },
  get tapSlop(){ return TAP; },
  tr, nm, esc, area, getF, renderAll,
  select, closeDrawers,
  snap, commit,
});

window.FloorplanCore = Object.freeze({
  api: CORE_API,
  view: CORE_VIEW,

  /* 插件注册入口 —— 让外部 JS 代码能在运行时往家具库 / 材料表里加新类型，
   * 不必打包进 app-shell。注册后立即出现在抽屉里、可以 addFurniture 摆放。 */
  plugins: Object.freeze({
    registerFurnitureType: def => { core_plugin.registerFurnitureType(def); renderPanel(); buildLib(); renderAll(); return def; },
    registerMaterial: def => core_plugin.registerMaterial(def),
    on: core_plugin.onPluginEvent,
  }),

  /* ---- 兼容层：旧版平铺 API 的别名（过渡用，新代码请走 .api.* ） ---- */
  ...CORE_API,
});

i18n.apply(document); syncFullscreen();
/* 参数化家具（零件程序）先登记，再建家具库，否则第一次打开抽屉里没有它们。
 * ⚠️ 注册只有这一条路径：parts-samples 与 parts-kit 有三件同名（边几 / 落地灯 / 书架），
 *    两边都注册会让后一条被静默丢弃 —— 参数化版就等于没生效。 */
registerKitParts(core_plugin.registerFurnitureType);
buildDefs(); buildLib(); renderOpenings(); renderDims();
$('#tip').textContent = TIPS()['2d'];
fitView(); renderAll();
syncLiveHomeButtons();     // 「写回真实家庭」默认置灰：要先导入真实家庭

/* 清空恢复兜底（两级，逻辑在 core/store.mjs）：
 *   1) sessionStorage 有清空前快照 → 询问恢复
 *   2) 仍为空 → 自动回落默认布置（绝不出现空白页） */
switch (store.recoverFromClear({
  ask: msg => confirm(tr(msg, 'Detected you cleared the layout last time. Restore it?\n(Cancel falls back to the default layout, no blank page)')),
})) {
  case 'restored-preclear': toast(tr('已恢复清空前的布置', 'Layout restored')); renderAll(); break;
  case 'restored-default':  toast(tr('已自动恢复默认布置（之前清空过且无快照可恢复）', 'Default layout restored (no snapshot available)')); renderAll(); break;
}

/* 远端户型（apps/studio/data/plans/*.json）
 * 服务端启动时已注册 JSON 户型，但那份 PLANS 在服务端内存里——浏览器要自己再拉一次。
 * 必须等首屏渲染完再拉：不影响首次可用性，失败也只少几个可选户型，不阻断编辑。 */
loadRemotePlans().then(({ registered, skipped, failed }) => {
  if (failed) { console.warn('[floorplan] remote plans unavailable:', failed); return; }
  if (!registered?.length) return;

  syncPlanPicker();                       // 菜单里的「切换户型」多出这几项
  // 只提示、不抢占：用户当前正在编辑的户型保持不变
  toast(tr(`已加载 ${registered.length} 个自定义户型（文件 ▾ → 切换户型）`,
           `${registered.length} custom plan(s) loaded (File ▾ → Switch plan)`));
});

/* 启动即载入真实家庭：2D 平面、3D 场景、看板默认就是同一个家。
   放在首屏渲染之后 —— 不影响首次可用性；服务端没有真家就安静走开。
   载入完再定自动同步的默认值（真家 → 开）。 */
autoLoadLiveHome().finally(() => applyAutoSyncPreference());
