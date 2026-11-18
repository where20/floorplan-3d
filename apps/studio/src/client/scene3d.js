/* ============================================================
 *  3D 场景（three.js）—— 与 2D 共用 state / ui，切换时带过渡动画：
 *  2D → 3D：3D 相机先以正俯视对齐当前 2D 视口（比例、位置一致），
 *           交叉淡入后镜头倾斜环绕、墙体从地面升起、家具随后立起；
 *  3D → 2D：反向——家具收起、墙体下沉、镜头回到正俯视并淡出到平面图。
 * ============================================================ */
import * as THREE from 'three';
import { isSeat, seatPose, createHomeAvatar, disposeHomeAvatar, animateHomeAvatar } from './view3d/home-avatar.mjs';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CSS2DRenderer, CSS2DObject} from 'three/addons/renderers/CSS2DRenderer.js';
/* 建模工具箱（材质 / 几何小工具 / 家具构件）已独立成模块，本文件只做场景编排 */
import {
  bindRenderer, setEnvMap, setEnvIntensity, mat, rng, floorMat,
  asMat, sh, mesh, rot, box, rbox, cyl, lathe, rod, tube, blob, ring, rrect, shell,
  darker, lighter, legs, metal, chrome, hwMat, blackMetal, mirror, ceramic, fabric,
  woodM, screenMat, glowMat, pull, knob, fronts, vasePts, vase, tableLamp, plate,
} from './view3d/kit.mjs';
import { findHomePath } from './core/home-navigation.mjs';
import { getFurnitureType } from './core/plugin.mjs';
/* 换色色板与 2D 属性面板共用一份，避免两边可选颜色不一致 */
import { FABRIC_SWATCHES as SWATCHES, sameHex as sameColor } from './render/color.mjs';
/* 可交互设备表：哪些家具能开、开了该动哪儿 */
import { deviceOf } from './render/devices.mjs';
/* 声明式家具：插件注册 { parts: spec } 时由 buildParts 生成，不必写 three 代码 */
import { buildParts, isPartsSpec } from './view3d/parts.mjs';
/* 模型导出：OBJ / STL 的序列化是纯函数（可单测），这里只负责收集网格 */
import { objFromMeshes, stlFromMeshes, meshStats, MODEL_FORMATS } from './core/mesh-export.mjs';
/* 干区 / 湿区判定：换地板时不能把卫生间也铺成木地板 */
import { roomKind } from '@floorplan/design-domain/play';
import { MATS } from '@floorplan/design-domain/plan/library';

/* 插件 build3d(f, ctx) 拿到 ctx.kit —— 几何/材质工具子集放在文件下方（M 之后），
 * 因为它需要顶层常量 M（mm → m）。在 buildFurniture() 被调用时它们都已就绪。 */
// （kitExports 实际定义放在文件下方、紧跟 M 之后，确保所有依赖已就绪）

/* 编辑器桥接：editor.mjs 现在是 ES module，不再往 window 挂隐式全局，
 * 所以 3D 侧显式从 FloorplanCore.view 取所需能力（状态 / 几何 / 选择 / 文案）。
 * editor.mjs 与本文件都作为 type=module 按顺序加载，FloorplanCore 一定先就绪。 */
const bridge = window.FloorplanCore?.view;
if (!bridge) throw new Error('FloorplanCore.view is not available — editor.mjs must load first');
const COARSE = bridge.isCoarse;

const $ = s => document.querySelector(s);
const stage = $('#stage'), host = $('#view3d');

/* 从桥接层解构出本文件用得到的能力（保持与旧版同名的局部符号，
 * 这样下面一千多行 3D 代码不用整体改写） */
const tr = bridge.tr;
const nm = bridge.nm;
const esc = bridge.esc;
const area = bridge.area;
const getF = bridge.getF;
const select = bridge.select;
const closeDrawers = bridge.closeDrawers;
const renderAll = bridge.renderAll;
const snap = bridge.snap;
const commit = bridge.commit;
/* WALLS / ROOMS 会随户型切换变化，必须每次现取，不能解构成常量 */
const planGeometry = () => bridge.plan;
/* state / ui.sel 同理：state 对象在 replace/undo 后会换引用，selection 是活对象 */
const state = new Proxy({}, {
  get(_, k){ return bridge.state[k]; },
  set(_, k, v){ bridge.state[k] = v; return true; },
});
const ui = new Proxy({}, {
  get(_, k){ return k === 'sel' ? bridge.selection : undefined; },
});
const OX = 6000, OY = 5300, H = 2.8, FOV = 45;       // 户型中心放在世界原点，层高 2.8 m
/* 点击 / 拖动的分界（px）。触屏手指抖动大，阈值放宽到 14px。
 * 这个常量曾经在重构时丢失，两处引用都成了 ReferenceError ——
 * 结果 3D 里点家具选不中、点门开不了，整个场景变成"只能看不能碰"。 */
const TAP = COARSE ? 14 : 6;
const wx = x => (x - OX) / 1000, wz = y => (y - OY) / 1000, M = v => v / 1000;
const SW = () => stage.clientWidth, SH = () => stage.clientHeight;
const opt = {cut:2.8, furn:true, labels:true, night:false, hour:10, mode:'orbit', mood:'noon', cine:false, wall:'warmwhite'};

/* 暴露给插件 build3d(f, ctx) 的工具子集。放在 M 声明之后以保证：插件只在
 * buildFurniture() 被调用时才执行（届时所有顶层常量已初始化）。 */
const kitExports = {
  THREE,
  box, rbox, cyl, lathe, rod, tube, blob, ring, rrect, shell,
  pull, knob, fronts, vase, vasePts, tableLamp, plate, legs,
  hwMat, ceramic, metal, chrome, fabric, woodM, screenMat, glowMat, mirror, blackMetal,
  darker, lighter, mat,
  M,
};

let inited = false, active = false, raf = 0, anim = null, fly = null;
/* WebGL 初始化失败时记住原因：让 exit() 能安全短路，也让外部能判断为什么没有 3D */
let failed = null;
let renderer, labelRenderer, scene, camera, orbit, walkCtl, hemi, sun, fill, ground, glassMat, wallMat, capMat, ceilMat, frameMat;
let archFloor, archUp, furnG, labelG, lampG, colliders = [], selKey = null, selHelper = null;
let sigArch = '', sigFurn = '', sigLabels = '', grow = 1, furnGrow = 1;
const doors = [], keys = {};

/* ======================= 背景 / 地面贴图 =======================
 * 纯色背景 + 一块同色大地面，是「沙盒」和「效果图」最大的区别：
 * 没有地平线、没有远近、没有空气感。这里用两张 canvas 贴图解决：
 *   · 天空：竖向渐变（上深下浅），昼夜各一套
 *   · 地面：径向渐变，接近户型处亮、远处压暗，模拟影棚地台
 * 都是程序生成，零依赖、零加载。 */
const skyCache = new Map();
function skyTex(top, bottom){
  const key = `${top}|${bottom}`;
  if (skyCache.has(key)) return skyCache.get(key);
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256;
  const g = cv.getContext('2d'), lg = g.createLinearGradient(0, 0, 0, 256);
  lg.addColorStop(0, top); lg.addColorStop(.62, bottom); lg.addColorStop(1, bottom);
  g.fillStyle = lg; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  skyCache.set(key, t);
  return t;
}
let groundTexture = null;
function groundTex(){
  if (groundTexture) return groundTexture;
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const g = cv.getContext('2d'), rg = g.createRadialGradient(256, 256, 20, 256, 256, 258);
  /* 渐变收在中间三分之一：地面贴图铺满 160 m，若按整幅算，户型所在的 20 m 内几乎看不出明暗，
   * 永远是一块均匀的白。收窄之后户型像落在一个亮着的地台上。 */
  rg.addColorStop(0, '#fefcf8'); rg.addColorStop(.17, '#f7f2e9'); rg.addColorStop(.32, '#eae3d7'); rg.addColorStop(1, '#d8cfc0');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  /* 极轻的噪点，避免大面积渐变在 8 位色深下出现色带 */
  for (let i = 0; i < 5000; i++){
    g.fillStyle = `rgba(120,105,88,${Math.random() * .035})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return groundTexture = t;
}

/* ======================= 初始化 ======================= */
function init(){
  if (inited) return; inited = true;
  try {
    renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  } catch (err) {
    /* WebGL 不可用（老设备 / 禁用了硬件加速 / 隐私模式）。
     * 必须把 inited 退回 false，否则后续 exit() 会在半初始化的状态上崩。 */
    inited = false;
    failed = err;
    throw err;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(SW(), SH());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  bindRenderer(renderer);                       // 地面贴图要读 renderer 的各向异性上限
  host.prepend(renderer.domElement);
  labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(SW(), SH());
  Object.assign(labelRenderer.domElement.style, {position:'absolute', inset:'0', pointerEvents:'none', zIndex:1});
  host.appendChild(labelRenderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(FOV, SW()/SH(), .05, 300);
  orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI*.495; orbit.minDistance = 1.5; orbit.maxDistance = 45;
  walkCtl = new PointerLockControls(camera, document.body);
  walkCtl.addEventListener('lock', () => { $('#walkOverlay').style.display = 'none'; $('#cross').style.display = 'block'; });
  walkCtl.addEventListener('unlock', () => { if (opt.mode === 'walk'){ $('#walkOverlay').style.display = 'flex'; $('#cross').style.display = 'none'; } });

  hemi = new THREE.HemisphereLight(0xfff8ee, 0xcac1b4, 1.1);
  sun = new THREE.DirectionalLight(0xfff1dd, 2.6);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(COARSE ? 2048 : 4096);   // 平板 GPU 用小一点的阴影贴图
  Object.assign(sun.shadow.camera, {left:-11, right:11, top:11, bottom:-11, near:1, far:60});
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  /* 补光：只有主光时墙背面是死黑，暗部没有层次。反向一盏弱冷光，
   * 不投影、不改亮度总量，只把阴影里的细节提回来 —— 画面立刻从「白模」变「效果图」。 */
  fill = new THREE.DirectionalLight(0xd9e4f2, .5); fill.position.set(-9, 7, -13);
  ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({color:0xf2eee7, roughness:1, map:groundTex()}));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.015; ground.receiveShadow = true;
  scene.add(hemi, sun, sun.target, fill, ground);
  scene.fog = new THREE.Fog(0xe9e3d8, 26, 96);

  const pm = new THREE.PMREMGenerator(renderer); setEnvMap(pm.fromScene(new RoomEnvironment(), .04).texture); pm.dispose();
  glassMat = new THREE.MeshPhysicalMaterial({color:0xcfe6ef, roughness:.05, transparent:true, opacity:.28, depthWrite:false, side:THREE.DoubleSide});
  wallMat = mat('#f4f1eb', {roughness:.92}); capMat = mat('#34312d', {roughness:.9}); frameMat = mat('#5d6166', {roughness:.5, metalness:.4});
  /* 天花法线朝下、只做单面渲染：从上方俯视时不可见（不挡家具），
   * 室内仰视时才出现。曾经在这里加了 DoubleSide「以防万一」，
   * 结果全屋视角下天花板变成一整块白板，47 件家具全被盖住。 */
  ceilMat = mat('#f6f3ed', {roughness:1, emissive:'#efe9dd', emissiveIntensity:CEIL_GLOW});
  /* 上次选的墙漆：wallMat 只在 init 里建一次，重建场景不会丢，
   * 但刷新页面后要用 opt.wall 把颜色补回去。 */
  const wallPreset = WALL_PRESETS.find(w => w.id === opt.wall) ?? WALL_PRESETS[0];
  wallMat.color.set(wallPreset.hex); ceilMat.color.set(lighter(wallPreset.hex, .55));

  archFloor = new THREE.Group(); archUp = new THREE.Group(); furnG = new THREE.Group(); labelG = new THREE.Group(); lampG = new THREE.Group();
  scene.add(archFloor, archUp, furnG, labelG, lampG);

  const cv = renderer.domElement; let downAt = null, look = null;
  cv.addEventListener('pointerdown', e => {
    downAt = [e.clientX, e.clientY]; closeDrawers();
    if (touchWalk && !residentWalking && !look){ look = {id:e.pointerId, x:e.clientX, y:e.clientY}; cv.setPointerCapture(e.pointerId); }
  });
  cv.addEventListener('pointermove', e => {
    if (!look || e.pointerId !== look.id) return;
    lookBy(e.clientX - look.x, e.clientY - look.y); look.x = e.clientX; look.y = e.clientY;
  });
  cv.addEventListener('pointercancel', e => { if (look?.id === e.pointerId) look = null; });

  // 按住已选中的家具拖动：沿地面摆放（与 2D 共用网格和贴墙吸附）。
  // 在父元素上用捕获阶段监听，赶在 OrbitControls 之前关掉它，避免同时旋转镜头
  let fdrag = null;
  host.addEventListener('pointerdown', e => {
    if (e.target !== cv || !e.isPrimary || anim || opt.mode !== 'orbit' || ui.sel?.kind !== 'furn') return;
    const h = pick(e), f = h?.fid === ui.sel.id && getF(h.fid), g = f && groundAt(e.clientX, e.clientY);
    if (!g) return;
    fdrag = {id:f.id, pid:e.pointerId, sx:e.clientX, sy:e.clientY, ox:g.x - f.cx, oy:g.y - f.cy, before:snap(), moved:false};
    orbit.enabled = false; fly = null; cv.setPointerCapture(e.pointerId);
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!fdrag || e.pointerId !== fdrag.pid) return;
    if (!fdrag.moved && Math.hypot(e.clientX - fdrag.sx, e.clientY - fdrag.sy) < TAP) return;
    const f = getF(fdrag.id), g = groundAt(e.clientX, e.clientY); if (!f || !g) return;
    fdrag.moved = true; cv.style.cursor = 'grabbing';
    [f.cx, f.cy] = snapMove(f, g.x - fdrag.ox, g.y - fdrag.oy);
    furnG.children.find(o => o.userData.fid === f.id)?.position.set(wx(f.cx), 0, wz(f.cy));   // 拖动中只挪模型，松手再整体同步
  });
  const endF = e => {
    if (!fdrag || e.pointerId !== fdrag.pid) return;
    const d = fdrag; fdrag = null; orbit.enabled = true; cv.style.cursor = '';
    if (d.moved){ commit(d.before); renderAll(); }
  };
  cv.addEventListener('pointerup', endF); cv.addEventListener('pointercancel', endF);

  cv.addEventListener('pointerup', e => {
    const tap = downAt && Math.hypot(e.clientX-downAt[0], e.clientY-downAt[1]) <= TAP;
    if (look?.id === e.pointerId){
      look = null;
      if (tap){ const h = pick(e); if (h?.door && h.dist < 3.5) h.door.open = !h.door.open; }   // 漫游时点门开关
      return;
    }
    if (anim || opt.mode !== 'orbit' || !tap) return;
    const h = pick(e);
    if (h?.door) h.door.open = !h.door.open;
    else if (h?.fid) select({kind:'furn', id:h.fid});
    else if (h?.room) select({kind:'room', id:h.room});
    else select(null);
  });
  /* 双击设备 = 开 / 关。单击仍然是选中（要移动它），双击是「使用」它，
   * 两个动作分开，就不会出现「想挪一下电视结果开机了」。 */
  cv.addEventListener('dblclick', e => {
    if (!active || anim || opt.mode !== 'orbit') return;
    const h = pick(e);
    if (h?.fid) setDevice(h.fid);
  });

  new ResizeObserver(() => {
    renderer.setSize(SW(), SH()); labelRenderer.setSize(SW(), SH());
    camera.aspect = SW()/SH(); camera.updateProjectionMatrix();
  }).observe(stage);
  bindUI();
}


/* ======================= 家具模型（局部坐标：背面朝 -z） ======================= */
/* 家具模型入口。插件优先：registerFurnitureType({ build3d }) 注入的模型
 * 优先于内建 switch。
 *
 * 插件签名：build3d(f, ctx) → THREE.Object3D
 *   f    当前家具条目（type / name / w / d / cx / cy / rot / color …）
 *   ctx.M       mm → m 的换算（内建建模全部用米）
 *   ctx.kit     建模工具箱，其中 kit.THREE 就是 three 本体，
 *               还有 box / rbox / cyl / lathe / rod / blob / ring / shell /
 *               pull / fronts / ceramic / woodM / fabric 等常用件
 *
 * 局部坐标约定与内建一致：原点在家具中心底面，背面朝 -z；
 * 位置、朝向、userData.fid 由 finalizeFurniture() 统一收尾，插件不用自己算。 */
function buildFurniture(f){
  const plugin = getFurnitureType?.(f.type);
  if (plugin?.build3d){
    const obj = plugin.build3d(f, { M, kit: kitExports });
    if (!obj?.userData) obj.userData = {};
    return finalizeFurniture(obj, f);
  }
  /* 声明式零件程序（{ parts: spec }）—— 与 build3d 同级，二选一 */
  if (isPartsSpec(plugin?.parts)){
    /* 参数化家具：按这一件的实际尺寸求值一次。
     * 一份 spec 做出 1.8 / 1.5 / 1.2 m 三种床，靠的就是这一步。
     * 高度不传 —— buildParts 会自己用 spec.height，
     * 这里传一遍等于把同一个值抄两遍，多一处写错的机会。 */
    return finalizeFurniture(buildParts(plugin.parts, {
      name: plugin.type,
      w: f.w, d: f.d,
    }), f);
  }
  return finalizeFurniture(buildFurnitureBuiltin(f), f);
}

/* 内建模型原本自己写位置/朝向/fid，抽出来统一给两条路径复用 */
function finalizeFurniture(g, f){
  g.position.set(wx(f.cx), 0, wz(f.cy));
  g.rotation.y = -f.rot * Math.PI/180;       // 平面顺时针旋转 → 绕 Y 轴负向
  g.userData.fid = f.id;
  /* 导出 / 拾取时靠它认家具类型：网格自己没有名字，直接遍历只能得到一堆 mesh */
  g.userData.type = f.type;
  g.name = f.type;
  prepareActors(g);
  return g;
}

/* 可交互部件的预处理：
 *   ① 材质从 mat() 缓存里摘出来 —— 缓存是全局共享的，不 clone 的话
 *      「开客厅那盏落地灯」会把全屋同款灯一起点亮。
 *   ② 记下初始状态（自发光、透明度、旋转），关灯时按这个还原。
 * 只有带 userData.actor 的节点会被处理，其余家具零开销。 */
function prepareActors(g){
  const swap = new Map();
  g.traverse(o => {
    if (!o.isMesh || !o.userData.actor || !o.material || Array.isArray(o.material)) return;
    let m = swap.get(o.material);
    if (!m){ m = o.material.clone(); swap.set(o.material, m); }
    o.material = m;
    o.userData.base = {
      emissive: m.emissive ? m.emissive.getHex() : 0,
      emissiveIntensity: m.emissiveIntensity ?? 0,
      opacity: m.opacity ?? 1,
      visible: o.visible,
      rotX: o.rotation.x, rotY: o.rotation.y, rotZ: o.rotation.z,
    };
  });
}

/* 可交互部件标记：设备开关只改带 userData.actor 的节点，不动整件家具。
 * kind 与 render/devices.mjs 的 DEVICES[type].kind 对应。 */
const actor = (o, kind) => { if (o) o.userData.actor = kind; return o; };

function buildFurnitureBuiltin(f){
  const g = new THREE.Group(), w = M(f.w), d = M(f.d), c = f.color || '#ddd', bz = -d/2, R = rng(Math.round(f.w*7 + f.d*13 + f.cx + f.cy));
  switch (f.type){
    case 'bed': {
      const fr = woodM('#8d7258'), fab = fabric(c), fh = .3, mt = .22, top = fh + mt, n = Math.max(3, Math.round(w/.28)), sw = (w - .04)/n;
      g.add(box(w - .12, .06, d - .14, '#4a3e33', 0, 0, .03), rbox(w, fh - .06, d - .08, fr, 0, .06, .04, .015));        // 内缩踢脚 + 床箱
      g.add(rbox(w, 1.08, .06, fr, 0, 0, bz + .03, .012));                                                                 // 床头板
      for (let i = 0; i < n; i++) g.add(rbox(sw - .006, .62, .06, fabric(darker(c, .8)), -w/2 + .02 + sw*(i + .5), .42, bz + .08, .025));   // 竖向软包
      const md = d - .13, dd = md*.66, dz = d/2 - .015 - dd/2;
      g.add(rbox(w - .06, mt, md, '#f6f3ee', 0, fh, bz + .11 + md/2, .07));                                              // 床垫
      g.add(rbox(w + .02, .27, dd, fab, 0, top - .2, dz, .04), rbox(w + .024, .06, .22, fabric('#fbfaf7'), 0, top + .025, dz - dd/2 + .11, .025));   // 被子 + 翻边
      g.add(rbox(w + .05, .285, .42, fabric(darker(c, .62)), 0, top - .205, d/2 - .35, .03));                               // 床尾巾
      const np = w >= 1.3 ? 2 : 1, pw = (w - .16 - (np-1)*.06)/np;
      for (let i = 0; i < np; i++){
        const x = -w/2 + .08 + pw/2 + i*(pw + .06);
        g.add(rot(rbox(pw, .15, .42, fabric('#ffffff'), x, top - .01, bz + .34, .07), -.28), rot(rbox(pw*.62, .3, .1, fabric(i ? '#efe7da' : darker(c, .7)), x, top, bz + .54, .045), -.3));
      }
      break;
    }
    case 'sofa': case 'armchair': {
      const fab = fabric(c), dk = fabric(darker(c, .88)), a = Math.min(.18, w*.14), n = f.type === 'armchair' ? 1 : (w > 2.2 ? 3 : 2), cw = (w - 2*a)/n, bd = Math.min(.2, d*.24), lh = .12, sd = d - bd - .02;
      legs(g, w, d, lh, woodM('#3a3027'), .07, .018);
      g.add(rbox(w, .16, d, dk, 0, lh, 0, .03), rbox(w, .73, bd, dk, 0, lh, bz + bd/2, .06));
      [-1, 1].forEach(s => g.add(rbox(a, .5, d, dk, s*(w/2 - a/2), lh, 0, .07)));
      for (let i = 0; i < n; i++){
        const x = -w/2 + a + cw/2 + i*cw;
        g.add(rbox(cw - .012, .15, sd, fab, x, lh + .16, bz + bd + sd/2, .055), rot(rbox(cw - .03, .44, .16, fab, x, lh + .3, bz + bd + .08, .07), -.16));
      }
      if (n > 1) [-1, 1].forEach(s => g.add(rot(rbox(.42, .42, .12, fabric(s < 0 ? '#ece5d8' : darker(c, .7)), s*(w/2 - a - .26), lh + .32, bz + bd + .22, .06), -.3, s*-.25)));
      else g.add(rot(rbox(.4, .26, .1, fabric('#ece5d8'), 0, lh + .33, bz + bd + .2, .05), -.25));
      break;
    }
    case 'cornersofa': {
      const k = Math.min(.95, d*.56, w*.4), b = .2, fab = fabric(c), dk = fabric(darker(c, .88)), lh = .1, sw = (w - b - .2)/2;
      [[-w/2+.07, bz+.07], [w/2-.07, bz+.07], [w/2-.07, bz+k-.07], [-w/2+.07, d/2-.07], [-w/2+k-.07, d/2-.07], [-w/2+k-.07, bz+k-.07]]
        .forEach(([x, z]) => g.add(rod([x, 0, z], [x, lh, z], .012, woodM('#3a3027'), .018)));
      g.add(rbox(w, .18, k, dk, 0, lh, bz + k/2, .03), rbox(k, .18, d - k + .02, dk, -w/2 + k/2, lh, bz + k + (d - k)/2 - .01, .03));
      g.add(rbox(w, .72, b, dk, 0, lh, bz + b/2, .06), rbox(b, .72, d, dk, -w/2 + b/2, lh, 0, .06), rbox(.2, .5, k, dk, w/2 - .1, lh, bz + k/2, .07), rbox(k, .5, .2, dk, -w/2 + k/2, lh, d/2 - .1, .07));
      for (let i = 0; i < 2; i++){
        const x = -w/2 + b + sw/2 + i*sw;
        g.add(rbox(sw - .012, .15, k - b - .02, fab, x, lh + .18, bz + b + (k - b)/2, .055), rot(rbox(sw - .04, .42, .16, fab, x, lh + .3, bz + b + .07, .07), -.16));
      }
      g.add(rbox(k - b - .02, .15, d - k - .22, fab, -w/2 + b + (k - b)/2, lh + .18, bz + k + (d - k - .2)/2, .055));
      const L = d - .2 - b - .18, nl = Math.max(1, Math.round(L/.75));
      for (let i = 0; i < nl; i++) g.add(rot(rbox(.16, .42, L/nl - .03, fab, -w/2 + b + .07, lh + .3, bz + b + .18 + L/nl*(i + .5), .07), 0, 0, .16));
      g.add(rot(rbox(.42, .42, .12, fabric('#ece5d8'), -w/2 + b + .3, lh + .34, bz + b + .24, .06), -.35, .6), rot(rbox(.4, .4, .12, fabric(darker(c, .7)), w/2 - .5, lh + .34, bz + b + .2, .06), -.3, -.25));
      break;
    }
    case 'nightstand': {
      const wm = woodM(c);
      legs(g, w, d, .1, woodM('#5a4a3b'), .04, .014);
      g.add(rbox(w, .4, d - .02, wm, 0, .1, -.01, .012));
      fronts(g, -w/2 + .02, .12, w - .04, .36, d/2 - .02, 1, 2, wm, 'bar');
      tableLamp(g, -w*.12, .5, -d*.12);
      g.add(box(.16, .025, .22, '#2f5d62', w*.24, .5, .04), box(.14, .02, .2, '#e6dccd', w*.24, .525, .04));
      break;
    }
    case 'wardrobe': case 'cabinet': case 'shoecab': {
      const cm = mat(c, {roughness:.55}), fz = d/2 - .02;
      if (f.type === 'wardrobe'){
        const h = 2.2, n = Math.max(1, Math.round(w/.5));
        g.add(box(w - .02, .08, d - .06, '#4a4641', 0, 0, -.03), box(w, h - .08, d - .02, cm, 0, .08, -.01));
        fronts(g, -w/2, .08, w, h - .1, fz, n, 1, cm, 'bar', 1.05);
        g.add(box(w, .02, d - .02, darker(c, .9), 0, h - .02, -.01));
      } else if (f.type === 'shoecab'){
        const h = 1.0, y0 = .16, n = Math.max(1, Math.round(w/.45));
        g.add(box(w, h - y0, d - .02, cm, 0, y0, -.01), box(w - .04, .01, .03, glowMat('#fff7e6', '#ffe9c4', .8), 0, y0 - .01, fz - .06));   // 悬空 + 底部灯带
        fronts(g, -w/2, y0, w, h - y0, fz, n, 1, cm, 'edge');
        g.add(rbox(w + .01, .025, d, woodM(darker(c, .8)), 0, h, 0, .006));
        g.add(rbox(.22, .015, .14, woodM('#6b543f'), -w*.25, h + .025, 0, .006));
        vase(g, w*.28, h + .025, -.03, .05, .2, '#d8cfc2', R);
      } else {
        const h = .85, n = Math.max(1, Math.round(w/.5));
        legs(g, w, d, .1, woodM('#3a3027'), .05, .016);
        g.add(box(w, h - .13, d - .02, cm, 0, .1, -.01));
        fronts(g, -w/2, .62, w, .2, fz, n, 1, cm, 'bar');
        fronts(g, -w/2, .1, w, .52, fz, n, 1, cm, 'bar', .52);
        g.add(rbox(w + .02, .03, d + .01, woodM(darker(c, .78)), 0, h - .03, 0, .008));
        vase(g, w*.3, h, 0, .07, .24, '#e9e2d6', R);
        g.add(rot(box(.3, .38, .02, woodM('#3a3027'), -w*.25, h, bz + .06), -.12), rot(box(.25, .33, .005, '#d9cfbf', -w*.25, h + .03, bz + .075), -.12));   // 靠墙画框
        g.add(lathe([[0, 0], [.05, 0], [.12, .06], [.13, .07]], mat('#b8a58c', {roughness:.5, side:THREE.DoubleSide}), 0, h, .02, 32));
        for (let k = 0; k < 3; k++) g.add(blob(.035, .035, .035, ['#d98c4a', '#c9ad4f', '#b5463a'][k], Math.cos(k*2.1)*.04, h + .045, .02 + Math.sin(k*2.1)*.04, 14));
      }
      break;
    }
    case 'dresser': {
      const wm = woodM(c), r = Math.min(.34, w*.3);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => g.add(rod([a*(w/2 - .04), 0, b*(d/2 - .04)], [a*(w/2 - .05), .58, b*(d/2 - .05)], .012, wm, .02)));
      g.add(box(w - .04, .14, d - .04, wm, 0, .58), rbox(w, .03, d, wm, 0, .72, 0, .008));
      fronts(g, -w/2 + .03, .585, w - .06, .13, d/2 - .02, 2, 1, wm, 'knob');
      const mr = new THREE.Mesh(new THREE.TorusGeometry(r, .018, 12, 64), woodM(darker(c, .7))); mr.position.set(0, .77 + r, bz + .04); sh(mr);
      const mg = new THREE.Mesh(new THREE.CircleGeometry(r, 64), mirror()); mg.position.set(0, .77 + r, bz + .035);
      g.add(mr, mg, box(.08, .03, .06, woodM(darker(c, .7)), 0, .75, bz + .04));
      [['#e7c9b5', .03, .09], ['#b9d0d8', .025, .12], ['#f0e3cf', .02, .07]].forEach(([cc, rr, hh], i) => g.add(cyl(rr, rr, hh, mat(cc, {roughness:.15, transparent:true, opacity:.8}), w*.25 + i*.06, .75, .02)));
      g.add(rbox(.16, .06, .1, woodM('#6b543f'), -w*.28, .75, .03, .01));
      const sz = d/2 + .25;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => g.add(rod([a*.13, 0, sz + b*.13], [a*.12, .4, sz + b*.12], .01, wm, .014)));
      g.add(rbox(.34, .08, .34, fabric('#e8ddd0'), 0, .4, sz, .035));
      break;
    }
    case 'desk': {
      const tm = woodM(c), bm = blackMetal();
      g.add(rbox(w, .025, d, tm, 0, .72, 0, .006));
      [-1, 1].forEach(s => {
        const x = s*(w/2 - .06);
        g.add(box(.03, .72, .03, bm, x, 0, d/2 - .06), box(.03, .72, .03, bm, x, 0, bz + .06), box(.03, .03, d - .1, bm, x, 0, 0), box(.03, .03, d - .1, bm, x, .69, 0));
      });
      g.add(box(w - .12, .04, .015, bm, 0, .66, bz + .06), box(.4, .09, d - .12, tm, w/2 - .32, .63, 0));
      pull(g, .16, false, w/2 - .32, .675, d/2 - .06);
      const my = .745, mz = bz + .15;
      g.add(rbox(.22, .012, .16, bm, 0, my, mz, .004), rod([0, my, mz - .02], [0, my + .2, mz - .03], .012, bm));
      g.add(rbox(.62, .37, .02, '#1d1d1f', 0, my + .12, mz - .04, .006), box(.6, .33, .002, screenMat('#27405c'), 0, my + .15, mz - .029));
      g.add(rbox(.42, .015, .13, '#e8e8ea', 0, my, .06, .004), rbox(.4, .004, .11, '#d2d2d6', 0, my + .014, .06, .002), blob(.03, .015, .05, '#e8e8ea', .3, my + .012, .07, 16));
      const lx = -w/2 + .15, lz = bz + .12;
      g.add(cyl(.07, .075, .02, bm, lx, my, lz, 28), tube([[lx, my + .02, lz], [lx, my + .3, lz + .03], [lx + .12, my + .42, lz + .1]], .008, bm));
      const hd = cyl(.02, .06, .1, bm, lx + .14, my + .34, lz + .12, 24); hd.rotation.x = .5; g.add(hd);
      g.add(cyl(.04, .038, .09, ceramic({roughness:.3}), w/2 - .15, my, .05, 20), rbox(.2, .015, .28, '#3b5566', -w/2 + .3, my, .1, .004));
      break;
    }
    case 'chair': {
      const lw = woodM('#6b543f'), fab = fabric(c), sy = .44;
      [[-1, 1], [1, 1]].forEach(([s]) => g.add(rod([s*(w/2 - .04), 0, d/2 - .05], [s*(w/2 - .05), sy, d/2 - .07], .012, lw, .018)));
      [-1, 1].forEach(s => g.add(rod([s*(w/2 - .04), 0, bz + .03], [s*(w/2 - .05), .86, bz + .07], .012, lw, .018)));
      g.add(box(w - .08, .025, .02, lw, 0, .15, d/2 - .06), box(w - .08, .025, .02, lw, 0, .15, bz + .05));
      [-1, 1].forEach(s => g.add(box(.02, .025, d - .12, lw, s*(w/2 - .045), .18, 0)));
      g.add(box(w - .06, .04, d - .1, lw, 0, sy - .03, 0), rbox(w - .04, .05, d - .08, fab, 0, sy, .005, .022));
      g.add(rot(rbox(w - .08, .15, .025, lw, 0, .66, bz + .065, .012), -.12), rot(box(w - .08, .025, .02, lw, 0, .52, bz + .055), -.12));
      break;
    }
    case 'bookshelf': {
      const h = 1.8, t = .022, ns = 5, wm = woodM(c), sh0 = (h - .06 - t)/ns, cols = ['#b88a6a','#6f8f8a','#d9c08c','#9aa58c','#a8675e','#e6dccd','#7d8ea3','#c9bfae'];
      g.add(box(w, h, .012, woodM(darker(c, .85)), 0, 0, bz + .006), box(t, h, d, wm, -w/2 + t/2), box(t, h, d, wm, w/2 - t/2), box(w - 2*t, .06, d - .03, wm, 0, 0, .0));
      for (let s = 0; s <= ns; s++){
        const y = s < ns ? .06 + s*sh0 : h - t; g.add(box(w - 2*t, t, d - .012, wm, 0, y, .006));
        if (s === ns) break;
        const yb = y + t, end = w/2 - t - .01; let x = -w/2 + t + .01, deco = R() < .55 ? x + R()*(w - .45) : 99;
        while (x < end - .03){
          if (x >= deco){
            deco = 99;
            if (R() < .5) vase(g, x + .07, yb, 0, .045, .16, cols[Math.floor(R()*8)], R, false);
            else for (let k = 0; k < 3; k++) g.add(box(.2 - k*.02, .028, d*.7, mat(cols[Math.floor(R()*8)], {roughness:.8}), x + .1, yb + k*.028, .01));
            x += .2; continue;
          }
          if (R() < .07){ x += .03 + R()*.05; continue; }
          const bw = .018 + R()*.03, bh = Math.min(sh0 - t - .03, .17 + R()*.13), bd = d*(.62 + R()*.22);
          if (x + bw > end) break;
          g.add(box(bw, bh, bd, mat(cols[Math.floor(R()*8)], {roughness:.75}), x + bw/2, yb, d/2 - .015 - bd/2));
          x += bw + .002;
        }
      }
      break;
    }
    case 'baycushion':
      g.add(rbox(w, .08, d, fabric(c), 0, .45, 0, .03));
      g.add(rot(rbox(w - .1, .34, .14, fabric('#ffffff'), 0, .52, bz + .14, .06), .25), rot(rbox(w - .1, .34, .14, fabric('#f0e6d6'), 0, .52, d/2 - .14, .06), -.25));
      g.add(rbox(w*.8, .04, .3, fabric(darker(c, .7)), 0, .53, d*.12, .02), rbox(.28, .015, .2, woodM('#8d7258'), 0, .53, -d*.15, .006), cyl(.035, .03, .06, ceramic(), 0, .545, -d*.15, 20));
      break;
    case 'coffeetable': {
      const tm = mat(c, {roughness:.35}), lw = woodM('#3a3027');
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => g.add(rod([a*(w/2 - .05), 0, b*(d/2 - .05)], [a*(w/2 - .07), .365, b*(d/2 - .07)], .012, lw, .02)));
      g.add(rbox(w, .035, d, tm, 0, .365, 0, .015), rbox(w - .12, .02, d - .12, woodM(darker(c, .85)), 0, .12, 0, .006));
      g.add(box(.3, .03, .22, '#2f5d62', w*.2, .14, 0), box(.26, .025, .19, '#d9b36c', w*.2, .17, .01));
      g.add(rbox(.38, .015, .24, woodM('#6b543f'), -w*.2, .4, 0, .006), box(.22, .025, .16, '#e6dccd', -w*.22, .415, 0));
      g.add(lathe([[0, 0], [.025, 0], [.035, .07], [.034, .08]], ceramic({side:THREE.DoubleSide}), -w*.12, .415, .06, 20));
      vase(g, w*.24, .4, -.05, .055, .18, '#e9e2d6', R);
      break;
    }
    case 'tvstand': {
      const sm = mat(c, {roughness:.5}), n = Math.max(2, Math.round(w/.6));
      legs(g, w, d, .1, blackMetal(), .08, .012);
      g.add(rbox(w, .4, d - .02, sm, 0, .1, -.01, .01));
      fronts(g, -w/2 + .005, .105, w - .01, .39, d/2 - .02, n, 1, sm, 'edge');
      g.add(rbox(1.45, .84, .025, mat('#18181a', {roughness:.4, metalness:.3}), 0, .95, bz + .03, .004), box(1.43, .81, .002, screenMat(), 0, .962, bz + .0435));
      g.add(rbox(.9, .06, .09, '#2a2a2c', 0, .5, -.02, .02), box(.86, .045, .002, fabric('#3a3a3c'), 0, .507, .026));
      vase(g, w/2 - .25, .5, 0, .06, .26, '#d8cfc2', R);
      g.add(box(.25, .035, .18, '#a9433b', -w/2 + .3, .5, 0), box(.22, .03, .16, '#e6dccd', -w/2 + .3, .535, 0));
      break;
    }
    case 'rug':
      [[w, d, .01, c, 0], [w - .16, d - .16, .002, darker(c, .82), .01], [w - .26, d - .26, .002, lighter(c, .12), .0115]].forEach(([a, b, h, cc, y]) => {
        const r = box(a, h, b, mat(cc, {roughness:1}), 0, y + .002); r.castShadow = false; g.add(r);
      });
      break;
    case 'plant': {
      const r = Math.min(w, d)/2, H = .9 + r*1.6, pot = mat('#d9d2c5', {roughness:.6}), lm = [mat('#5f8f4e', {roughness:.6, side:THREE.DoubleSide}), mat('#79a862', {roughness:.6, side:THREE.DoubleSide})];
      g.add(lathe([[0, 0], [r*.4, 0], [r*.44, .02], [r*.54, .36], [r*.57, .4], [r*.52, .4], [r*.5, .37], [0, .37]], pot, 0, 0, 0, 36), cyl(r*.49, r*.49, .005, '#4a3a2c', 0, .368, 0, 28));
      g.add(rod([0, .37, 0], [.02, H*.62, -.01], .016, '#6b5540', .009));
      const N = 20 + Math.round(r*36), sc = Math.sqrt(r/.25);
      for (let k = 0; k < N; k++){
        const t = k/N, a = k*2.399 + R()*.3, len = (.14 + R()*.08)*(1.1 - t*.4)*sc, s0 = .03 + R()*.08*sc, p = new THREE.Group();
        p.position.set(0, H*(.42 + .58*t), 0); p.rotation.set(0, -a, .1 + t*.5 + R()*.3, 'YXZ');
        const lf = blob(len/2, .005, len*.27, lm[k % 2], s0 + len/2, 0, 0, 16); lf.rotation.z = -.3;
        p.add(box(s0, .005, .005, '#6f8f4a', s0/2, 0, 0), lf); g.add(p);
      }
      break;
    }
    case 'table': {
      const tm = mat(c, {roughness:.4}), lw = woodM(darker(c, .55)), ns = Math.max(1, Math.round(w/.62)), top = .75;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => g.add(rod([a*(w/2 - .08), 0, b*(d/2 - .08)], [a*(w/2 - .1), .715, b*(d/2 - .1)], .016, lw, .026)));
      g.add(rbox(w, .035, d, tm, 0, .715, 0, .012), box(w - .22, .07, d - .22, lw, 0, .645));
      g.add(box(w*.7, .003, .32, fabric('#b9a58c'), 0, top, 0));
      for (let i = 0; i < ns; i++) [-1, 1].forEach(s => {
        const x = -w/2 + w/ns*(i + .5), z = s*(d/2 - .17);
        g.add(box(.38, .003, .28, fabric('#e7dfd1'), x, top, z)); plate(g, .12, x, top + .003, z);
        g.add(cyl(.03, .026, .1, mat('#dfeef3', {transparent:true, opacity:.35, roughness:.05}), x + .15, top + .003, z - s*.1, 16));
      });
      vase(g, 0, top + .003, 0, .06, .2, '#e9e2d6', R);
      break;
    }
    case 'roundtable': {
      const b = Math.min(.25, w*.3), lw = woodM('#4a3e33'), top = .75;
      g.add(lathe([[b, 0], [b, .015], [b*.8, .035], [.06, .12], [.045, .35], [.05, .6], [.12, .69], [.18, .715]], lw, 0, 0, 0, 40), cyl(w/2, w/2, .035, mat(c, {roughness:.4}), 0, .715, 0, 64));
      for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .4, rr = w/2 - .17; plate(g, .11, Math.cos(a)*rr, top, Math.sin(a)*rr); }
      vase(g, 0, top, 0, .05, .18, '#e9e2d6', R);
      break;
    }
    case 'counter': {
      const cm = mat(c, {roughness:.45}), stone = mat('#dcd7cf', {roughness:.22}), n = Math.max(1, Math.round(w/.6)), fz = d/2 - .04;
      g.add(box(w - .01, .1, d - .1, '#4a4641', 0, 0, -.05), box(w, .72, d - .04, cm, 0, .1, -.02));
      fronts(g, -w/2, .64, w, .18, fz, n, 1, cm, 'bar'); fronts(g, -w/2, .1, w, .54, fz, n, 1, cm, 'bar', .56);
      g.add(rbox(w + .01, .04, d, stone, 0, .82, 0, .004), box(w, .62, .01, mat('#efece6', {roughness:.3}), 0, .86, bz + .005));
      g.add(box(w, .7, .33, cm, 0, 1.48, bz + .165)); fronts(g, -w/2, 1.48, w, .7, bz + .33, n, 1, cm, 'bar', 1.56);
      g.add(box(w - .04, .01, .02, glowMat('#fff7e6', '#ffe9c4', .8), 0, 1.47, bz + .29));
      if (w >= .8){
        g.add(rbox(.36, .018, .25, woodM('#c9a27a'), -w/2 + .3, .86, .0, .005));
        [.07, .06, .05].forEach((r, i) => g.add(cyl(r, r, .16 - i*.03, mat(['#e9e2d6', '#d6cfc3', '#bfb6a8'][i], {roughness:.4}), w/2 - .15 - i*.15, .86, bz + .1, 24)));
        g.add(cyl(.05, .045, .14, ceramic({roughness:.3}), w/2 - .6, .86, bz + .1, 20));
        for (let k = 0; k < 4; k++) g.add(rod([w/2 - .6, .9, bz + .1], [w/2 - .6 + (k - 1.5)*.018, 1.1, bz + .1 + (k % 2 - .5)*.02], .005, woodM('#8d7258'), .006, 6));
      }
      break;
    }
    case 'stove': {
      const sm = mat('#b9bec3', {metalness:.8, roughness:.3});
      g.add(rbox(w, .012, d, mat('#0d0d0e', {roughness:.06, metalness:.3}), 0, .862, 0, .004));
      (w/d > 1.4 ? [[-w/4, 0], [w/4, 0]] : [[-w/4,-d/4],[w/4,-d/4],[-w/4,d/4],[w/4,d/4]]).forEach(([x, z]) => {
        g.add(cyl(.085, .09, .008, '#2b2b2b', x, .874, z, 32), cyl(.045, .05, .014, mat('#6b5a45', {metalness:.7, roughness:.35}), x, .874, z, 28), cyl(.028, .028, .022, '#1a1a1a', x, .874, z, 20));
        for (let k = 0; k < 5; k++){ const a = k*Math.PI*2/5; g.add(rot(box(.07, .014, .012, '#1c1c1c', x + Math.cos(a)*.1, .874, z + Math.sin(a)*.1), 0, -a)); }
        g.add(cyl(.02, .022, .018, '#222', x, .874, d/2 - .04, 20));
      });
      /* 火焰：每个灶眼一圈半透明锥体，默认不可见，点火时打开 */
      (w/d > 1.4 ? [[-w/4, 0], [w/4, 0]] : [[-w/4,-d/4],[w/4,-d/4],[-w/4,d/4],[w/4,d/4]]).forEach(([x, z]) => {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(.055, .12, 10, 1, true), mat('#5ec8ff', {transparent:true, opacity:.55, emissive:'#2f9bff', emissiveIntensity:1.6, depthWrite:false}));
        fl.position.set(x, .94, z); fl.visible = false; actor(fl, 'flame'); g.add(fl);
      });
      g.add(rbox(w, .06, .5, sm, 0, 1.55, bz + .25, .01), box(.3, .72, .26, sm, 0, 1.61, bz + .13));
      g.add(rot(box(w - .02, .3, .008, mat('#15181b', {roughness:.05, metalness:.5}), 0, 1.58, bz + .38), -.9), box(.16, .012, .003, mat('#101214', {emissive:'#6fd0ff', emissiveIntensity:.6}), 0, 1.575, bz + .502));
      break;
    }
    case 'ksink': {
      const st = mat('#c7ccd1', {metalness:.85, roughness:.28}), inner = mat('#9aa1a8', {metalness:.8, roughness:.35}), two = w >= .75, bw = two ? w*.42 : w*.7, bd = d*.66;
      g.add(box(w, .008, d, st, 0, .862, 0));
      (two ? [-w*.23, w*.23] : [0]).forEach(x => g.add(shell(bw, bd, .02, .015, .04, st, x, .862, .03), box(bw - .03, .002, bd - .03, inner, x, .87, .03), cyl(.03, .03, .003, chrome(), x, .872, .03, 20)));
      const fx = two ? 0 : w*.3, cm = chrome();
      g.add(cyl(.025, .028, .03, cm, fx, .87, bz + .06, 20), tube([[fx, .9, bz + .06], [fx, 1.12, bz + .06], [fx, 1.17, bz + .1], [fx, 1.14, bz + .18], [fx, 1.08, bz + .2]], .012, cm));
      g.add(rot(box(.012, .012, .09, cm, fx + .035, .98, bz + .09), -.3));
      /* 水流从出水口（≈1.06）落到盆底（≈0.875）：长度和高度必须按这个区间给，
       * 给 .3 会从台面下方穿出来，看着像水管漏水。 */
      const stream = cyl(.014, .018, .185, mat('#cdeafd', {transparent:true, opacity:.8, roughness:.05, metalness:.1, depthWrite:false}), fx, .968, bz + .2, 14);
      stream.visible = false; g.add(actor(stream, 'water'));
      break;
    }
    case 'fridge': {
      const fm = mat(c, {metalness:.45, roughness:.28}), h = 1.8, fz = d/2 - .05;
      g.add(box(w - .02, .06, d - .06, '#2a2c2e', 0, 0, -.03), rbox(w, h - .06, d - .05, fm, 0, .06, -.025, .02), box(w - .01, h - .07, .003, '#2a2c2e', 0, .065, fz + .0015));
      if (w > .85){
        [-1, 1].forEach(s => { g.add(actor(rbox(w/2 - .004, h - .08, .04, fm, s*w/4, .07, fz + .023, .012), 'door')); pull(g, .8, true, s*.035, 1.05, fz + .043); });
        g.add(box(.1, .14, .003, screenMat('#2a6f8f'), -w/4, 1.25, fz + .044),
              actor(box(w - .12, .02, .012, glowMat('#f2f8ff', '#d8ecff', 0), 0, 1.62, fz - .06), 'inner'));
      } else {
        g.add(actor(rbox(w - .006, 1.06, .04, fm, 0, .72, fz + .023, .012), 'door'), actor(rbox(w - .006, .64, .04, fm, 0, .07, fz + .023, .012), 'door'));
        pull(g, .5, true, -w/2 + .06, 1.05, fz + .043); pull(g, w*.5, false, 0, .64, fz + .043);
        g.add(box(.08, .1, .003, screenMat('#2a6f8f'), w*.22, 1.4, fz + .044),
              actor(box(w - .12, .02, .012, glowMat('#f2f8ff', '#d8ecff', 0), 0, 1.62, fz - .06), 'inner'));
      }
      break;
    }
    case 'toilet': {
      const cer = ceramic(), Rb = w*.45, zc = bz + d*.62, kz = (d*.37)/Rb, cm = chrome();
      g.add(rbox(w*.88, .4, d*.24, cer, 0, .36, bz + d*.12, .04), rbox(w*.92, .03, d*.27, cer, 0, .76, bz + d*.135, .012), cyl(.022, .022, .006, cm, 0, .79, bz + d*.135, 20));
      const ped = lathe([[0, 0], [Rb*.62, 0], [Rb*.66, .02], [Rb*.56, .12], [Rb*.62, .22], [Rb*.92, .33], [Rb, .37]], cer, 0, 0, zc, 40);
      const seat = cyl(Rb*1.01, Rb*1.01, .022, mat('#f4f4f2', {roughness:.2}), 0, .37, zc, 40), lid = cyl(Rb*.97, Rb*.99, .02, mat('#f4f4f2', {roughness:.2}), 0, .392, zc, 40);
      ped.scale.z = seat.scale.z = lid.scale.z = kz; g.add(ped, seat, lid);
      [-1, 1].forEach(s => g.add(box(.03, .02, .03, cm, s*w*.18, .39, zc - Rb*kz - .005)));
      break;
    }
    case 'vanity': {
      const vm = mat(c, {roughness:.5}), stone = mat('#fafafa', {roughness:.18}), nb = w >= 1.1 ? 2 : 1, cd = d - .04, cm = chrome();
      g.add(rbox(w, .45, cd, vm, 0, .33, bz + cd/2, .008));
      fronts(g, -w/2 + .005, .335, w - .01, .44, d/2 - .04, nb, 2, vm, 'edge');
      g.add(rbox(w, .03, d, stone, 0, .78, 0, .006));
      const rb = Math.min(.19, w/nb*.36);
      for (let i = 0; i < nb; i++){
        const x = nb === 1 ? 0 : (i ? w/4 : -w/4);
        g.add(lathe([[0, 0], [rb*.55, 0], [rb*.85, .03], [rb, .1], [rb*.97, .12]], ceramic({side:THREE.DoubleSide}), x, .81, .03, 40), cyl(.018, .018, .003, cm, x, .812, .03, 16));
        g.add(cyl(.02, .022, .02, cm, x, .81, bz + .06, 16), tube([[x, .83, bz + .06], [x, 1.03, bz + .06], [x, 1.07, bz + .11], [x, 1.03, bz + .15]], .01, cm), rot(box(.01, .01, .06, cm, x, 1.05, bz + .04), .4));
      }
      const mw = Math.min(w*.9, nb*.7);
      g.add(rbox(mw + .02, .82, .02, glowMat('#fff7e6', '#ffe9c4', .9), 0, 1.14, bz + .01, .01), box(mw, .8, .01, mirror(), 0, 1.15, bz + .025));
      g.add(cyl(.028, .028, .12, mat('#c8b8a6', {roughness:.3}), w/2 - .08, .81, bz + .1, 16), rbox(.18, .03, .12, fabric('#e9e2d6'), -w/2 + .12, .81, .05, .012));
      break;
    }
    case 'shower': {
      const cm = chrome(), x = -w/4;
      g.add(rbox(w, .05, d, mat('#f4f4f2', {roughness:.3}), 0, 0, 0, .01), box(w*.6, .003, .05, mat('#9aa1a8', {metalness:.8, roughness:.3}), 0, .05, bz + .08));
      [[w, .01, 0, d/2 - .005], [.01, d, w/2 - .005, 0]].forEach(([gw, gd, px, pz]) => { const p = box(gw, 1.95, gd, glassMat, px, .05, pz); p.castShadow = false; g.add(p); });
      g.add(box(.02, 1.95, .02, frameMat, w/2 - .01, .05, d/2 - .01), box(.02, 1.95, .03, frameMat, -w/2 + .01, .05, d/2 - .005), box(.03, 1.95, .02, frameMat, w/2 - .005, .05, bz + .01));
      g.add(box(w, .015, .02, frameMat, 0, 1.985, d/2 - .005), box(.02, .015, d, frameMat, w/2 - .005, 1.985, 0));
      g.add(rbox(.14, .1, .04, cm, x, 1.0, bz + .02, .01), rod([x, 1.1, bz + .03], [x, 1.95, bz + .03], .012, cm));
      g.add(tube([[x, 1.95, bz + .03], [x, 2.02, bz + .06], [x, 2.03, bz + .22]], .01, cm), rbox(.24, .012, .24, cm, x, 2.02, bz + .25, .004));
      g.add(rot(cyl(.015, .02, .2, cm, x + .1, 1.25, bz + .05, 16), .25), blob(.03, .012, .03, cm, x + .1, 1.47, bz + .08, 16));
      g.add(box(.26, .012, .1, ceramic(), w/2 - .2, 1.2, bz + .05));
      [['#e6dccd', .03, .18], ['#2f5d62', .025, .15], ['#f4f4f2', .028, .12]].forEach(([cc, r, hh], i) => g.add(cyl(r, r, hh, mat(cc, {roughness:.3}), w/2 - .28 + i*.07, 1.212, bz + .05, 16)));
      break;
    }
    case 'bathtub': {
      const cer = ceramic(), h = .56, t = .07, cm = chrome();
      g.add(shell(w, d, h, t, .14, cer), box(w - .1, .12, d - .1, cer, 0, 0, 0), box(w - 2*t + .004, .004, d - 2*t + .004, mat('#bfe0ea', {roughness:.03, transparent:true, opacity:.6}), 0, .4, 0));
      const fx = w/2 - t/2;
      g.add(tube([[fx, h - .02, 0], [fx, h + .1, 0], [fx - .06, h + .13, 0], [fx - .13, h + .09, 0]], .014, cm));
      [-1, 1].forEach(s => g.add(cyl(.02, .02, .04, cm, fx, h, s*.1, 16)));
      g.add(rot(rbox(.08, .16, .3, cer, -w/2 + t + .06, h - .12, 0, .04), 0, 0, -.5), rbox(.22, .05, .16, fabric('#e9e2d6'), fx - .05, h, d/2 - .1, .02));
      break;
    }
    case 'washer': case 'dryer': {
      const bm = mat(c, {roughness:.35}), R0 = Math.min(w, d)*.25, fz = d/2 - .02;
      g.add(box(w - .02, .04, d - .04, '#8f969b', 0, 0, -.02), rbox(w, .81, d - .02, bm, 0, .04, -.01, .025));
      g.add(box(w - .04, .1, .006, lighter(c, .3), 0, .72, fz + .003), rbox(.18, .07, .01, bm, -w/2 + .12, .735, fz + .006, .004));
      g.add(actor(box(.12, .035, .003, screenMat('#1f6f6a'), w*.14, .745, fz + .007), 'panel'));
      const kn = cyl(.03, .03, .02, chrome(), -w*.02, .75, fz + .016, 28); kn.rotation.x = Math.PI/2; g.add(kn);
      const dr = new THREE.Mesh(new THREE.CircleGeometry(R0, 40), mat('#1b1f22', {roughness:.6})); dr.position.set(0, .4, fz + .004); g.add(actor(dr, 'drum'));
      // 滚筒里的衣物：跟着 drum 一起转，开机才看得见是"在洗东西"
      const load = new THREE.Group(); load.position.set(0, .4, fz + .006);
      [[0, 0, '#d8d2c6'], [R0*.4, .3, '#b9c6d1'], [-R0*.35, -.25, '#cfc0b4']].forEach(([x, y, cc]) => load.add(blob(R0*.22, R0*.18, .02, fabric(cc), x, y, 0, 14)));
      dr.add(load);
      const rg = new THREE.Mesh(new THREE.TorusGeometry(R0 + .02, .022, 14, 48), mat('#c7cfd5', {metalness:.7, roughness:.25})); rg.position.set(0, .4, fz + .016); sh(rg); g.add(rg);
      const Rs = R0*1.42, cap = new THREE.Mesh(new THREE.SphereGeometry(Rs, 32, 12, 0, Math.PI*2, 0, .78), mat(f.type === 'dryer' ? '#4a4038' : '#26343d', {roughness:.04, metalness:.2, transparent:true, opacity:.8}));
      cap.rotation.x = Math.PI/2; cap.position.set(0, .4, fz + .012 - Rs*Math.cos(.78)); g.add(cap);
      g.add(box(w - .06, .004, .003, '#b9c3ca', 0, .08, fz + .002));
      break;
    }
    case 'crib': {
      const wm = woodM(c);
      g.add(rbox(w - .09, .12, d - .09, fabric('#ffffff'), 0, .3, 0, .04), box(w - .06, .025, d - .06, wm, 0, .28));
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => g.add(rbox(.045, .95, .045, wm, a*(w/2 - .022), 0, b*(d/2 - .022), .008), blob(.028, .028, .028, wm, a*(w/2 - .022), .97, b*(d/2 - .022), 14)));
      [-1, 1].forEach(s => {
        const z = s*(d/2 - .022), x = s*(w/2 - .022);
        g.add(rbox(w - .05, .035, .03, wm, 0, .88, z, .008), rbox(w - .05, .035, .03, wm, 0, .25, z, .008), rbox(.03, .035, d - .05, wm, x, .88, 0, .008), rbox(.03, .035, d - .05, wm, x, .25, 0, .008));
        for (let p = -w/2 + .09; p < w/2 - .05; p += .075) g.add(rod([p, .28, z], [p, .88, z], .009, wm, .009, 8));
        for (let p = -d/2 + .09; p < d/2 - .05; p += .075) g.add(rod([x, .28, p], [x, .88, p], .009, wm, .009, 8));
      });
      g.add(rbox(w*.5, .03, d - .14, fabric('#f3d9c9'), w*.12, .42, 0, .015), rbox(.3, .06, .2, fabric('#fbfaf7'), -w/2 + .22, .42, 0, .03));
      const bx = -w*.3 + .1, bear = '#c9a27a';
      g.add(blob(.05, .06, .045, bear, bx, .5, .12), blob(.045, .042, .04, bear, bx, .59, .12), blob(.016, .016, .01, bear, bx - .032, .625, .12), blob(.016, .016, .01, bear, bx + .032, .625, .12));
      break;
    }
    case 'beanbag': {
      const fab = mat(c, {roughness:.95});
      g.add(blob(w*.5, .3, d*.5, fab, 0, .3, 0, 40), blob(w*.42, .22, d*.22, fab, 0, .5, bz + d*.26, 32));
      break;
    }
    case 'sidetable': {
      const r = Math.min(w, d)/2, bm = blackMetal();
      g.add(lathe([[r*.55, 0], [r*.55, .012], [.03, .035], [.018, .3], [.025, .5], [.08, .52]], bm, 0, 0, 0, 40), cyl(r, r*.98, .025, mat(c, {roughness:.35}), 0, .52, 0, 48));
      g.add(box(.16, .02, .12, '#4f6b8a', -r*.25, .545, 0));
      vase(g, r*.35, .545, -r*.1, .035, .12, '#e9e2d6', R, false);
      break;
    }
    case 'floorlamp': {
      const r = Math.min(w, d)/2, lm = mat(c, {roughness:.35, metalness:.5});
      g.add(lathe([[0, 0], [r*.55, 0], [r*.58, .012], [r*.5, .03], [.02, .035]], lm, 0, 0, 0, 40), rod([0, .03, 0], [0, 1.36, 0], .011, lm));
      g.add(actor(lathe([[r*.85, 0], [r*.55, .36]], glowMat('#f6ecd9', '#ffdca0', .45), 0, 1.22, 0, 48), 'lamp'),
            actor(blob(.035, .035, .035, glowMat('#fff', '#ffe2b0', 1.2), 0, 1.36, 0, 12), 'lamp'));
      g.add(ring(r*.85, .004, lm, 0, 1.22, 0), ring(r*.55, .004, lm, 0, 1.58, 0));
      break;
    }
    case 'island': {
      const cm = mat(c, {roughness:.45}), stone = mat('#dcd7cf', {roughness:.2}), cd = d - .3, n = Math.max(1, Math.round((w - .1)/.6)), cab = new THREE.Group(), fz = cd/2 - .03;
      cab.add(box(w - .12, .1, cd - .08, '#4a4641', 0, 0, -.04), box(w - .1, .74, cd - .03, cm, 0, .1, -.015));
      fronts(cab, -w/2 + .05, .64, w - .1, .2, fz, n, 1, cm, 'bar'); fronts(cab, -w/2 + .05, .1, w - .1, .54, fz, n, 1, cm, 'bar', .56);
      cab.rotation.y = Math.PI; cab.position.z = bz + cd/2; g.add(cab);                    // 柜门朝 -z，+z 侧留出吧台挑空
      g.add(rbox(w, .05, d, stone, 0, .84, 0, .006));
      [-1, 1].forEach(s => g.add(box(.04, .84, d, stone, s*(w/2 - .02), 0, 0)));             // 瀑布式侧板
      g.add(lathe([[0, 0], [.06, 0], [.14, .06], [.15, .07]], mat('#6b543f', {roughness:.5, side:THREE.DoubleSide}), w*.22, .89, 0, 32));
      for (let k = 0; k < 4; k++) g.add(blob(.04, .04, .04, ['#d98c4a', '#9fbf5a', '#b5463a', '#e6c14f'][k], w*.22 + Math.cos(k*1.6)*.05, .935 + (k === 3 ? .04 : 0), Math.sin(k*1.6)*.05, 14));
      vase(g, -w*.25, .89, -.05, .05, .22, '#e9e2d6', R);
      break;
    }
    case 'barstool': {
      const r = Math.min(w, d)/2, bm = blackMetal(), sy = .7;
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a, b]) => g.add(rod([a*r*.72, 0, b*r*.72], [a*r*.4, sy, b*r*.4], .011, bm)));
      g.add(ring(Math.SQRT2*r*(.72 - .32*.4), .008, bm, 0, .28, 0), cyl(r*.55, r*.55, .02, bm, 0, sy - .01, 0, 32));
      g.add(lathe([[0, 0], [r*.85, 0], [r*.95, .02], [r*.97, .045], [r*.9, .07], [0, .075]], mat(c, {roughness:.6}), 0, sy, 0, 40));
      break;
    }
    case 'waterheater': {
      const r = Math.min(d/2, .23), L = w - .06, yc = 1.95, zc = bz + r + .02, tm = mat(c, {roughness:.35}), cp = mat('#cfd4d8', {roughness:.4});
      const tank = mesh(new THREE.CylinderGeometry(r, r, L, 40), tm); tank.rotation.z = Math.PI/2; tank.position.set(0, yc, zc); g.add(tank);
      [-1, 1].forEach(s => g.add(blob(.035, r*.99, r*.99, cp, s*L/2, yc, zc, 32), box(.05, r*1.1, .02, '#9a9ea3', s*L*.3, yc - r*.55, bz + .01)));
      g.add(rbox(.2, .09, .02, '#e7eaec', L*.18, yc - .05, zc + r*.93, .008), box(.07, .03, .002, screenMat('#2f8f7a'), L*.18 - .04, yc - .02, zc + r*.93 + .011));
      [[-L*.3, '#3b7bbf'], [-L*.18, '#c0463a']].forEach(([x, cc]) => g.add(rod([x, yc - r*.8, zc], [x, 1.3, zc], .012, metal()), cyl(.02, .02, .03, cc, x, 1.5, zc, 12)));
      break;
    }
    case 'tv': {
      const th = w*.5625, yb = 1.2 - th/2, z = bz + .03;
      g.add(rbox(w*.6, th*.6, .03, '#222', 0, yb + th*.2, bz + .015, .01));
      const screen = actor(box(w - .016, th - .022, .002, screenMat('#1f2b3a'), 0, yb + .014, z + .0235), 'screen');
      screen.userData.screenW = w - .016; screen.userData.screenH = th - .022;
      g.add(rbox(w, th, .025, mat('#18181a', {roughness:.4, metalness:.3}), 0, yb, z + .01, .004), screen, box(.04, .006, .002, '#8a8a8e', 0, yb + .004, z + .0235));
      break;
    }
    case 'aircon': {
      const am = mat(c, {roughness:.3}), h = 1.8, fz = d/2 - .005;
      g.add(rbox(w, .06, d, '#cfd3d6', 0, 0, 0, .015), rbox(w - .01, h - .06, d - .01, am, 0, .06, 0, .06));
      g.add(rbox(w - .06, 1.0, .01, mat(lighter(c, .4), {roughness:.12}), 0, .22, fz, .005), box(w - .1, .42, .01, '#3d4145', 0, 1.28, fz));
      for (let i = 0; i < 8; i++) g.add(actor(rot(box(w - .11, .012, .03, '#e4e7ea', 0, 1.3 + i*.05, fz + .008), -.35), 'flap'));
      g.add(actor(box(.1, .035, .003, mat('#101214', {emissive:'#4fb3a5', emissiveIntensity:.7}), 0, 1.12, fz + .006), 'panel'));
      for (let i = 0; i < 8; i++) g.add(box(w - .12, .005, .004, '#b9bfc4', 0, .09 + i*.015, fz + .002));
      break;
    }
    case 'acwall': {
      const h = .3, am = mat(c, {roughness:.3}), s = new THREE.Shape();
      s.moveTo(0, .02); s.lineTo(0, h); s.lineTo(d*.75, h); s.quadraticCurveTo(d, h, d, h*.55); s.quadraticCurveTo(d, 0, d*.55, 0); s.lineTo(.02, 0); s.lineTo(0, .02);
      const geo = new THREE.ExtrudeGeometry(s, {depth:w - .02, bevelEnabled:true, bevelThickness:.01, bevelSize:.006, bevelSegments:3, curveSegments:16});
      geo.rotateY(-Math.PI/2); geo.translate((w - .02)/2, 2.2, bz); g.add(mesh(geo, am));
      g.add(box(w - .12, .004, .07, '#3a3d40', 0, 2.19, bz + d*.55), actor(rot(box(w - .12, .008, .06, am, 0, 2.18, bz + d*.72), .35), 'flap'));
      g.add(actor(box(.06, .018, .002, mat('#101214', {emissive:'#4fb3a5', emissiveIntensity:.7}), w*.3, 2.2 + h*.5, bz + d + .007), 'panel'));
      for (let i = 0; i < 6; i++) g.add(box(w - .12, .003, .008, '#d5d9dc', 0, 2.2 + h + .006, bz + .03 + i*.022));
      break;
    }
    case 'dishwasher': {
      const dm = mat(c, {metalness:.55, roughness:.28}), fz = d/2 - .02;
      g.add(box(w - .01, .08, d - .07, '#3a3834', 0, 0, -.035), box(w - .005, .76, d - .03, '#8b9095', 0, .08, -.015));
      g.add(actor(rbox(w - .006, .7, .02, dm, 0, .085, fz, .004), 'door'), box(w - .006, .055, .02, '#26282a', 0, .785, fz));
      for (let i = 0; i < 4; i++) g.add(box(.012, .006, .002, mat('#101214', {emissive:i ? '#6fd0ff' : '#7fe08a', emissiveIntensity:.8}), w*.1 + i*.03, .81, fz + .011));
      pull(g, w*.6, false, 0, .74, fz + .01);
      break;
    }
    case 'ovencol': {
      const cm = mat(c, {roughness:.5}), h = 2.1, fz = d/2 - .02, frm = mat('#1c1d1f', {roughness:.3, metalness:.5}), gl = mat('#0b0c0d', {roughness:.03, metalness:.6});
      g.add(box(w - .02, .08, d - .06, '#4a4641', 0, 0, -.03), box(w, h - .08, d - .02, cm, 0, .08, -.01));
      fronts(g, -w/2, .08, w, .6, fz, 1, 2, cm, 'bar'); fronts(g, -w/2, 1.78, w, h - 1.8, fz, 1, 1, cm, 'bar', 1.84);
      [[.7, .58], [1.3, .46]].forEach(([y, ah]) => {
        g.add(box(w - .02, ah - .01, .02, frm, 0, y, fz + .01), box(w - .1, ah*.52, .003, gl, 0, y + ah*.1, fz + .021), box(w - .04, .06, .003, '#2a2c2e', 0, y + ah - .075, fz + .021));
        g.add(box(.08, .022, .002, mat('#101214', {emissive:'#ff9a3c', emissiveIntensity:.7}), 0, y + ah - .056, fz + .023));
        pull(g, w*.7, false, 0, y + ah*.72, fz + .02);
      });
      break;
    }
    case 'purifier': {
      const pm = mat(c, {roughness:.45}), h = .72;
      g.add(rbox(w, h, d, pm, 0, 0, 0, Math.min(w, d)*.2), rbox(w - .05, .006, d - .05, '#8d959b', 0, h - .002, 0, .02));
      for (let i = 0; i < 7; i++) g.add(box(w - .07, .004, .006, '#6f777d', 0, h + .002, -d/2 + .05 + i*(d - .1)/6));
      g.add(rbox(w - .06, .42, .006, fabric('#c8ccd0'), 0, .06, d/2 - .001, .01));
      const rg = new THREE.Mesh(new THREE.TorusGeometry(.03, .004, 8, 32), mat('#101214', {emissive:'#4fb3a5', emissiveIntensity:.8})); rg.position.set(0, .6, d/2 + .002); g.add(actor(rg, 'panel'));
      break;
    }
    case 'officechair': {
      const r = Math.min(w, d)*.46, dk = darker(c, .75), bm = mat('#2b2b2d', {roughness:.45}), cm = chrome();
      for (let k = 0; k < 5; k++){
        const a = k*Math.PI*2/5, tx = Math.sin(a)*r*.95, tz = Math.cos(a)*r*.95;
        g.add(rod([0, .1, 0], [tx, .07, tz], .022, bm, .014, 10), cyl(.008, .008, .03, bm, tx, .04, tz, 8), rot(cyl(.026, .026, .03, '#111', tx, .026 - .015, tz, 16), 0, a, Math.PI/2));
      }
      g.add(cyl(.05, .06, .05, bm, 0, .08, 0, 20), cyl(.025, .025, .22, cm, 0, .12, 0, 16), cyl(.036, .036, .12, bm, 0, .12, 0, 16), rbox(.22, .05, .22, bm, 0, .34, .02, .01));
      g.add(rbox(w*.78, .03, d*.72, bm, 0, .38, .04, .01), rbox(w*.8, .08, d*.74, fabric(c), 0, .4, .05, .035));
      g.add(tube([[0, .36, 0], [0, .38, bz + .12], [0, .6, bz + .07]], .02, bm));
      const bf = shell(w*.72, .6, .03, .025, .08, bm); bf.rotation.x = Math.PI/2 - .12; bf.position.set(0, .88, bz + .06); g.add(bf);
      g.add(rot(box(w*.68, .56, .006, mat(dk, {roughness:.85, transparent:true, opacity:.88, side:THREE.DoubleSide}), 0, .6, bz + .085), -.12), rot(rbox(w*.5, .08, .03, fabric(c), 0, .66, bz + .11, .015), -.12));
      g.add(rod([-.05, 1.14, bz + .025], [-.05, 1.22, bz + .015], .008, bm), rod([.05, 1.14, bz + .025], [.05, 1.22, bz + .015], .008, bm), rbox(w*.45, .12, .05, fabric(dk), 0, 1.2, bz + .02, .025));
      [-1, 1].forEach(s => g.add(box(.035, .22, .035, bm, s*w*.4, .42, .04), rbox(.07, .03, d*.4, bm, s*w*.4, .63, .04, .012)));
      break;
    }
    case 'piano': {
      const pk = mat(c, {roughness:.12, metalness:.1}), bd = d*.5, kz = bz + bd, h = 1.25, kd = d*.22 - .03, iv = mat('#faf8f3', {roughness:.3}), eb = mat('#111', {roughness:.25}), kw = (w - .12)/52;
      g.add(box(w, h, bd, pk, 0, 0, bz + bd/2), rbox(w + .02, .03, bd + .03, pk, 0, h, bz + bd/2 + .01, .008));
      [-1, 1].forEach(s => g.add(rbox(.06, .13, kd + .06, pk, s*(w/2 - .03), .6, kz + (kd + .06)/2, .01), box(.05, .6, .05, pk, s*(w/2 - .08), 0, kz + kd + .01), box(.06, .04, d - bd, pk, s*(w/2 - .08), 0, kz + (d - bd)/2)));
      g.add(box(w - .12, .08, kd + .05, pk, 0, .6, kz + (kd + .05)/2), box(w - .12, .1, .03, pk, 0, .68, kz + .015));
      for (let i = 0; i < 52; i++){
        const x = -w/2 + .06 + kw*(i + .5); g.add(box(kw - .0015, .022, kd, iv, x, .68, kz + .03 + kd/2));
        if (i < 51 && 'ACDFG'.includes('ABCDEFG'[i % 7])) g.add(box(kw*.58, .02, kd*.62, eb, x + kw/2, .7, kz + .03 + kd*.31));
      }
      g.add(rot(box(w*.42, .18, .012, pk, 0, .84, kz + .012), -.25));
      [-.06, 0, .06].forEach(x => g.add(box(.025, .012, .07, mat('#c9a35a', {metalness:.9, roughness:.3}), x, .05, kz + .03)));
      const mt = cyl(.0, .05, .2, woodM('#5a3e2b'), w*.3, h + .03, bz + bd/2, 4); mt.rotation.y = Math.PI/4; g.add(mt);
      g.add(rot(box(.14, .18, .015, woodM('#c9a27a'), -w*.3, h + .03, bz + .06), -.15), rot(box(.11, .14, .002, '#9fb3c2', -w*.3, h + .05, bz + .07), -.15));
      break;
    }
    case 'treadmill': {
      const tm = mat(c, {roughness:.55}), bm = mat('#2a2a2c', {roughness:.5}), al = mat('#9a9ea3', {metalness:.6, roughness:.4});
      g.add(rbox(w, .14, d - .25, tm, 0, .03, .125, .03), box(w - .16, .006, d - .5, '#141414', 0, .17, .15));
      [-1, 1].forEach(s => g.add(box(.07, .008, d - .45, al, s*(w/2 - .05), .17, .15)));
      [bz + .06, d/2 - .06].forEach(z => [-1, 1].forEach(s => g.add(box(.06, .03, .06, bm, s*(w/2 - .06), 0, z))));
      g.add(rbox(w, .22, .32, tm, 0, 0, bz + .16, .05));
      [-1, 1].forEach(s => g.add(rod([s*(w/2 - .06), .15, bz + .2], [s*(w/2 - .06), 1.15, bz + .3], .025, bm, .022), tube([[s*(w/2 - .06), 1.0, bz + .28], [s*(w/2 - .06), 1.0, bz + .5], [s*(w/2 - .07), .97, bz + .62]], .018, bm)));
      const cg = new THREE.Group(); cg.position.set(0, 1.2, bz + .31); cg.rotation.x = -.5;
      cg.add(rbox(w*.8, .2, .08, bm, 0, -.1, 0, .02), box(w*.4, .11, .004, screenMat('#2a5d8f'), 0, -.055, .041)); g.add(cg);
      break;
    }
    default: g.add(box(w, .8, d, c));
  }
  return g;
}

/* ======================= 建筑 ======================= */
function clearGroup(g){ g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.clear(); }
function wallBox([x0, y0, x1, y1], yb, yt, m){
  if (yt - yb <= .001) return;
  const o = new THREE.Mesh(new THREE.BoxGeometry(M(x1-x0), yt-yb, M(y1-y0)), m || [wallMat, wallMat, capMat, wallMat, wallMat, wallMat]);
  o.position.set(wx((x0+x1)/2), (yb+yt)/2, wz((y0+y1)/2)); o.castShadow = o.receiveShadow = true; archUp.add(o);
  // 漫游辅助：墙体棱线 + 踢脚线，让相邻墙面、墙角一眼可分（仅漫游模式显示）
  const ln = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), edgeMat); ln.position.copy(o.position); ln.userData.walkOnly = true; ln.visible = opt.mode === 'walk'; archUp.add(ln);
  if (yb <= .001){
    const p = o.geometry.parameters, sh = Math.min(.12, yt), sk = new THREE.Mesh(new THREE.BoxGeometry(p.width + .02, sh, p.depth + .02), skirtMat);
    sk.position.set(o.position.x, sh/2, o.position.z); sk.userData.walkOnly = true; sk.userData.skirt = true; sk.visible = opt.mode === 'walk'; archUp.add(sk);
  }
}
const edgeMat = new THREE.LineBasicMaterial({color:0x6f675b}), skirtMat = new THREE.MeshStandardMaterial({color:'#8b7f6e', roughness:.6});
function shapeOf(poly, flip){ const s = new THREE.Shape(); poly.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](wx(x), flip ? wz(y) : -wz(y))); return s; }

function buildArch(){
  clearGroup(archFloor); clearGroup(archUp); lampG.clear(); doors.length = 0; colliders = [];
  const {DOORS, WINS, SLIDES} = planGeometry();
  const top = opt.cut;
  planGeometry().ROOMS.forEach(r => {
    const m = floorMat(state.rooms[r.id].mat), bay = r.counted === false;
    const geo = bay ? new THREE.ExtrudeGeometry(shapeOf(r.poly), {depth:.45, bevelEnabled:false}) : new THREE.ShapeGeometry(shapeOf(r.poly));
    geo.rotateX(-Math.PI/2);
    const fl = new THREE.Mesh(geo, bay ? [m, mat('#e9e4da')] : m);
    fl.receiveShadow = true; fl.userData.room = r.id;
    if (bay){ fl.castShadow = true; archUp.add(fl); } else archFloor.add(fl);
    // 天花：法线朝下，只在室内仰视时可见
    /* 朝下的面拿不到主光，只被半球光的 groundColor 照亮 —— 用默认白材质会被染成
     * 明显的土褐色，人眼视角下像一块脏顶。这里给一点自发光补偿多次反射，
     * 颜色按「白墙被漫反射照亮」的观感取，不追求物理正确。 */
    const cg = new THREE.ShapeGeometry(shapeOf(r.poly, true)); cg.rotateX(Math.PI/2);
    const ceil = new THREE.Mesh(cg, ceilMat); ceil.position.y = H; ceil.visible = top >= H; archUp.add(ceil);
    if (r.at){
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .02, 32), new THREE.MeshStandardMaterial({color:'#fff', emissive:'#fff2d6', emissiveIntensity:.3}));
      lamp.position.set(wx(r.at[0]), H - .012, wz(r.at[1])); lamp.visible = top >= H; lampG.add(lamp);
      /* 灯位离顶 0.75m，不放 0.25m：点光的照度按距离平方衰减，
       * 贴着天花板会把顶照爆、地面反而一片平，夜景就没有层次。 */
      const pl = new THREE.PointLight(0xffd9a8, 0, 7.5, 1.6); pl.position.set(wx(r.at[0]), H - .75, wz(r.at[1])); lampG.add(pl);
    }
  });
  [...DOORS, ...SLIDES].forEach(d => { const [x0, y0, x1, y1] = d.rect; const s = box(M(x1-x0), .012, M(y1-y0), mat('#d8d0c0', {roughness:.3}), wx((x0+x1)/2), 0, wz((y0+y1)/2)); s.castShadow = false; archFloor.add(s); });
  planGeometry().WALLS.forEach((w, i) => {
    if (state.demolished.includes('w'+i)) return;
    wallBox(w, 0, w[4] === 'low' ? Math.min(1, top) : top);
    colliders.push([wx(w[0]), wz(w[1]), wx(w[2]), wz(w[3])]);
  });
  // 门洞、飘窗洞口上方过梁
  [...DOORS.map(d => [d.rect, 2.1]), ...SLIDES.map(s => [s.rect, s.v ? 2.4 : 2.1]), [[10270,800,10510,2600], 2.4], [[10270,4260,10510,5740], 2.4]]
    .forEach(([r, h]) => { if (top > h) wallBox(r, h, top); });
  WINS.forEach((r, i) => {
    const sill = i === 0 ? 1.4 : i >= 6 ? .45 : .9, head = 2.4;
    wallBox(r, 0, Math.min(sill, top)); if (top > head) wallBox(r, head, top);
    colliders.push([wx(r[0]), wz(r[1]), wx(r[2]), wz(r[3])]);
    const gTop = Math.min(head, top); if (gTop <= sill) return;
    const [x0, y0, x1, y1] = r, hz = (x1-x0) >= (y1-y0), L = M(hz ? x1-x0 : y1-y0), gh = gTop - sill, cx = wx((x0+x1)/2), cz = wz((y0+y1)/2);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(hz ? L : .01, gh, hz ? .01 : L), glassMat); pane.position.set(cx, sill + gh/2, cz); archUp.add(pane);
    const n = Math.max(1, Math.round(L/.9));
    for (let k = 0; k <= n; k++){ const t = -L/2 + k*L/n, mu = new THREE.Mesh(new THREE.BoxGeometry(hz ? .04 : .06, gh, hz ? .06 : .04), frameMat);
      mu.position.set(cx + (hz ? t : 0), sill + gh/2, cz + (hz ? 0 : t)); mu.castShadow = true; archUp.add(mu); }
    [sill + .02, gTop - .02].forEach(y => { const tr = new THREE.Mesh(new THREE.BoxGeometry(hz ? L : .06, .04, hz ? .06 : L), frameMat); tr.position.set(cx, y, cz); archUp.add(tr); });
  });
  DOORS.forEach(d => {
    const pivot = new THREE.Group(), L = M(d.len), dh = Math.min(2.05, top);
    pivot.position.set(wx(d.h[0]), 0, wz(d.h[1]));
    const leaf = box(L, dh, .04, mat(d.entry ? '#6b4f3a' : '#efe6d8', {roughness:.5}), L/2);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), metal()); knob.position.set(L - .07, Math.min(1, dh - .05), 0); knob.scale.z = 2.2;
    pivot.add(leaf, knob);
    const ang = v => Math.atan2(-v[1], v[0]), door = {pivot, length:L, a0:ang(d.c), a1:ang(d.o), open:true};
    if (door.a1 - door.a0 > Math.PI) door.a1 -= Math.PI*2; if (door.a0 - door.a1 > Math.PI) door.a1 += Math.PI*2;
    door.cur = door.a1; pivot.rotation.y = door.cur; leaf.userData.door = knob.userData.door = door;
    doors.push(door); archUp.add(pivot);
  });
  SLIDES.forEach(({rect:[x0, y0, x1, y1], v}) => {
    const L = M(v ? y1-y0 : x1-x0), ph = Math.min(v ? 2.4 : 2.1, top), pl = L*.55;
    [[-1, -.02], [1, .02]].forEach(([s, off]) => {
      const c = s < 0 ? -L/2 + pl/2 : L/2 - pl/2, x = v ? wx((x0+x1)/2) + off : wx(x0) + L/2 + c, z = v ? wz(y0) + L/2 + c : wz((y0+y1)/2) + off;
      const p = new THREE.Mesh(new THREE.BoxGeometry(v ? .02 : pl, ph, v ? pl : .02), glassMat); p.position.set(x, ph/2, z); archUp.add(p);
      [ph - .03, .03].forEach(y => { const fr = new THREE.Mesh(new THREE.BoxGeometry(v ? .04 : pl, .05, v ? pl : .04), frameMat); fr.position.set(x, y, z); archUp.add(fr); });
      [-1, 1].forEach(e => { const fr = new THREE.Mesh(new THREE.BoxGeometry(.04, ph, .04), frameMat); fr.position.set(v ? x : x + e*pl/2, ph/2, v ? z + e*pl/2 : z); archUp.add(fr); });
    });
  });
  applyLight(); applyGrow();
}

function buildFurn(){
  clearGroup(furnG);
  state.furniture.forEach(f => furnG.add(buildFurniture(f)));
  furnG.visible = opt.furn; selKey = null; applyGrow();
  restoreDevices();                     // 改尺寸 / 撤销后，开着的灯和机器要重新点亮
}

function buildLabels(){
  labelG.children.slice().forEach(o => { o.element.remove(); labelG.remove(o); });
  planGeometry().ROOMS.filter(r => r.at).forEach(r => {
    const el = document.createElement('div'); el.className = 'rlabel';
    el.innerHTML = `${esc(nm(state.rooms[r.id].name))}<small>${area(r.poly).toFixed(1)}m²</small>`;
    const o = new CSS2DObject(el); o.position.set(wx(r.at[0]), opt.cut + .15, wz(r.at[1])); o.visible = labelG.visible; labelG.add(o);
  });
  const counted = planGeometry().ROOMS.filter(r => r.counted !== false);
  $('#roomList').innerHTML = counted.map(r => `<button data-room="${r.id}"><span>${esc(nm(state.rooms[r.id].name))}</span><small>${area(r.poly).toFixed(2)} m²</small></button>`).join('')
    + `<button data-room="__all"><span>${tr('全屋', 'Whole home')}</span><small>${counted.reduce((a, r) => a + area(r.poly), 0).toFixed(2)} m²</small></button>`;
  document.querySelectorAll('#roomList button').forEach(b => b.onclick = () => {
    document.querySelectorAll('#roomList button').forEach(x => x.classList.toggle('on', x === b));
    if (opt.mode === 'walk') setMode('orbit');
    b.dataset.room === '__all' ? flyTo(isoWhole()) : flyToRoom(b.dataset.room);
  });
}

// 只重建变化的部分
function sync(force){
  if (!inited || (!active && !force)) return;
  const a = JSON.stringify([state.rooms, state.demolished, state.architecture, opt.cut]), f = JSON.stringify(state.furniture), l = JSON.stringify([state.rooms, state.architecture, opt.cut]);
  if (force || a !== sigArch){ sigArch = a; residentRoute = null; buildArch(); }
  if (force || f !== sigFurn){ sigFurn = f; residentRoute = null; buildFurn(); }
  if (force || l !== sigLabels){ sigLabels = l; buildLabels(); }
  syncResident();
}

// CSS2DRenderer 只看标签自身的 visible，不继承父级，所以逐个设置
/* 沉浸出片期间任何一次 showLabels(true) 都不生效。
 * 进入 3D 的动画末尾会再调一次 showLabels(opt.labels)，它可能在用户已经按下
 * 「出片」之后才跑完 —— 只认 opt.cine 就不会把房间标签漏回画面里。 */
function showLabels(v){ const on = !!v && !opt.cine; labelG.visible = on; labelG.children.forEach(o => o.visible = on); }
function applyGrow(){
  if (!inited) return;
  archUp.scale.y = Math.max(grow, .001);
  furnG.scale.y = Math.max(furnGrow, .001);
  lampG.visible = grow > .99;
}

/* ======================= 日照 / 夜景 =======================
 * 四档氛围：晨 / 午 / 黄昏 / 夜。每档不只改太阳高度角，
 * 连天空渐变、雾色、地面亮度、补光强度、曝光一起换 —— 单一变量调不出「氛围」。
 * 「更多 → 夜景 / 日照滑块」仍可用，改动后自动退出预设高亮。 */
/* 天花自发光基准值：朝下的面换不到光，靠这点自发光冒充「多次反射」。
 * 夜景必须压下去，否则夜里天花板照样发白，全屋像白天开灯。 */
const CEIL_GLOW = .42;
/* 每档光线的「灯具开启强度」与天花自发光。夜景曾经用 4.2 + 天花 .42，
 * 实测室内和正午只差 6%，开灯几乎没有对比 —— 这就是那两个数被拆出来的原因。 */
const MOODS = {
  dawn: {name:'晨', en:'Dawn', hour:7.4, night:false, sky:['#dcd3c6','#f8f2e7'], fog:'#eee7db', exp:1.0, fill:.55, ground:0xfbf7f0,
         hemi:'#f3e4d1', hemiG:'#c8c0b2', hemiI:.94, ceil:.38, lamp:.6},
  noon: {name:'午', en:'Noon', hour:12.6, night:false, sky:['#e4eaee','#fbf8f1'], fog:'#f1ece2', exp:.97, fill:.5, ground:0xffffff,
         hemi:'#fff8ee', hemiG:'#cac1b4', hemiI:.98, ceil:CEIL_GLOW, lamp:0},
  dusk: {name:'黄昏', en:'Dusk', hour:17.6, night:false, sky:['#dda87a','#fbe2c2'], fog:'#f0d5b6', exp:1.05, fill:.34, ground:0xfaf0e2,
         hemi:'#ffd2a3', hemiG:'#b9a48f', hemiI:.92, ceil:.34, lamp:1.1},
  night:{name:'夜', en:'Night', hour:20.6, night:true, sky:['#0e1521','#2b3546'], fog:'#1b2230', exp:1.0, fill:.06, ground:0x333b4d,
         hemi:'#7d93c0', hemiG:'#2f3542', hemiI:.1, ceil:.05, lamp:1.25},
};
function applyLight(){
  const t = (opt.hour - 6) / 12, az = Math.PI * (.15 + t*.7), el = Math.sin(Math.PI*t) * 1.05 + .15, warm = 1 - Math.sin(Math.PI*t);
  sun.position.set(Math.cos(az)*18, Math.sin(el)*20 + 3, -Math.sin(az)*10 + 8); sun.target.position.set(0, 0, 0);
  sun.color.setHSL(.09, .5 + warm*.4, .92 - warm*.12);
  sun.intensity = opt.night ? .05 : 1.4 + Math.sin(Math.PI*t)*1.6;

  const m = MOODS[opt.mood] || MOODS.noon;
  /* 室内墙面接不到直射光，全靠半球光。只调太阳颜色的话，黄昏和正午的墙一个样，
   * 所谓「氛围」就出不来 —— 所以 hemi 的天地两色也按档位换。 */
  hemi.color.set(m.hemi); hemi.groundColor.set(m.hemiG);
  hemi.intensity = m.hemiI;
  scene.background = skyTex(m.sky[0], m.sky[1]);
  if (scene.fog) scene.fog.color.set(m.fog);
  if (fill) fill.intensity = m.fill * (opt.night ? .35 : 1);
  ground.material.color.setHex(opt.night ? 0x333b4d : 0xffffff);

  lampG.children.forEach(o => {
    if (o.isPointLight) o.intensity = m.lamp ?? 0;
    else o.material.emissiveIntensity = (m.lamp ?? 0) > .2 ? 2.2 : .3;
  });
  /* 天花自发光跟着档位走：白天靠它冒充反射，夜里必须收起来，
   * 否则「夜」只是把窗外的天染蓝，屋里照样一片白。 */
  if (ceilMat) ceilMat.emissiveIntensity = m.ceil ?? CEIL_GLOW;
  renderer.toneMappingExposure = m.exp ?? (opt.night ? 1.2 : 1.05);
  setEnvIntensity(opt.night ? .15 : 1);
  const h = Math.floor(opt.hour), mi = Math.round((opt.hour - h)*60);
  $('#sunT').textContent = `${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`;
  syncMoodBtns();
}
function setMood(id){
  const m = MOODS[id]; if (!m) return;
  opt.mood = id; opt.hour = m.hour; opt.night = m.night;
  const slider = $('#sun'); if (slider) slider.value = String(m.hour);
  const nightBtn = document.querySelector('#toggles3d [data-t="night"]');
  if (nightBtn) nightBtn.classList.toggle('on', m.night);
  applyLight();
  if (opt.cine) updateCineMeta();
}
/* 滑块拖到预设附近才高亮，避免「手调了还假装是黄昏」 */
function syncMoodBtns(){
  document.querySelectorAll('#moodSet .btn').forEach(b => {
    const m = MOODS[b.dataset.mood];
    const hit = m && Math.abs(m.hour - opt.hour) < .3 && m.night === opt.night;
    b.classList.toggle('on', !!hit);
  });
}

/* ======================= 材质：墙面漆 / 地板 =======================
 * 「换个墙色看看」是装修沟通里最常发生的一句话。2D 只能靠换整包风格，
 * 3D 里连墙都动不了 —— 客户说「这面墙太白」时只能重做一套图。
 *
 * 这里给两个独立的旋钮：
 *   · 墙面漆 —— 只改 wallMat 的颜色（墙体共享同一个材质实例，一次改全屋），
 *               不走 state，因此不进撤销栈、也不污染方案存档；
 *   · 地板   —— 改 state.rooms[*].mat，只动干区（卧室 / 客厅 / 餐厅 / 书房 / 过道），
 *               卫生间与阳台保持原砖，否则「全屋木地板」会把卫生间也铺成木头。
 * 地板是方案数据，所以走 commit()，和拖家具一样可以撤销。 */
const WALL_PRESETS = [
  {id:'warmwhite', name:'暖白', hex:'#f4f1eb'},
  {id:'oat', name:'燕麦', hex:'#eee4d4'},
  {id:'cream', name:'奶油', hex:'#f7eddd'},
  {id:'micro', name:'微水泥', hex:'#d8d4cc'},
  {id:'grey', name:'浅灰', hex:'#cdcdc8'},
  {id:'clay', name:'陶土', hex:'#e6d3c2'},
];
/* 地板候选来自 MATS，只保留干区能用的几种：防滑砖铺客厅没人这么干 */
const FLOOR_PRESETS = ['wood', 'walnut', 'tile800', 'terrazzo', 'marble']
  .filter(id => MATS[id]).map(id => ({ id, name: MATS[id].name, hex: MATS[id].sw }));

const DRY_KINDS = new Set(['bedroom', 'living', 'dining', 'study', 'hall', 'generic']);

function setWall(id){
  const p = WALL_PRESETS.find(w => w.id === id) || WALL_PRESETS[0];
  opt.wall = p.id;
  if (!inited) return p.id;
  /* wallMat 就是墙的漫反射色；顶面 capMat 故意保持深灰 ——
   * 剖切墙的截面本来就不是漆面，染成墙色会让「1.2 m 剖切」失去读图意义。 */
  wallMat.color.set(p.hex);
  ceilMat.color.set(lighter(p.hex, .55));
  renderer.render(scene, camera);
  return p.id;
}

/** 换地板：只覆盖干区房间，湿区保持原砖 */
function setFloor(matId){
  if (!MATS[matId] || !active) return null;
  const before = snap();
  let touched = 0;
  for (const r of planGeometry().ROOMS || []){
    if (r.counted === false || !state.rooms[r.id]) continue;
    if (!DRY_KINDS.has(roomKind(r.name, r.id))) continue;
    if (state.rooms[r.id].mat === matId) continue;
    state.rooms[r.id].mat = matId; touched++;
  }
  if (!touched) return matId;
  commit(before);
  applyFloorMats();
  renderAll();                        // 2D 铺装纹理 / 造价表跟着变
  return matId;
}

/** 只换已有地板网格的材质，不重建整栋建筑：换地板不该把开着的门关上 */
function applyFloorMats(){
  if (!archFloor) return;
  archFloor.traverse(o => {
    const id = o.userData?.room;
    if (!o.isMesh || !id || !state.rooms[id]) return;
    o.material = floorMat(state.rooms[id].mat);
  });
}

/* ======================= 相机位姿 / 动画 ======================= */
const ease = t => t < .5 ? 4*t*t*t : 1 - (-2*t + 2)**3/2;
const clamp01 = t => Math.max(0, Math.min(1, t));
const pose = (t, p) => ({t, p});
// 与当前 2D 视口完全重合的正俯视位姿：透视相机在该高度下，地面可视高度 = 2D 视口高度
function planPose(){
  const view = bridge.view;
  const cx = view.x0 + SW()/2/view.s, cy = view.y0 + SH()/2/view.s, visH = SH()/view.s/1000;
  const dist = visH / 2 / Math.tan(FOV/2*Math.PI/180), t = new THREE.Vector3(wx(cx), 0, wz(cy));
  return pose(t, new THREE.Vector3(t.x, dist, t.z + 1e-4));
}
function isoFrom(P){
  const d = THREE.MathUtils.clamp(P.p.y, 5, 30), dir = new THREE.Vector3(.3, .82, .49).normalize();
  return pose(P.t.clone(), P.t.clone().addScaledVector(dir, d));
}
/* 全屋斜视的相机距离：按当前 FOV 和视口比例算，保证户型刚好装满画面。
 * 写死距离的后果是——同一个「全屋」在窄画布里塞不下、在全屏出片里又缩成一小块。 */
function isoDistance(){
  const span = 15.4;                                   // 户型对角线量级（m），含墙体投影
  const tanV = Math.tan(camera.fov/2 * Math.PI/180), aspect = SW()/Math.max(1, SH());
  const d = span * .58 / Math.max(.18, Math.min(tanV, tanV*aspect));
  return THREE.MathUtils.clamp(d, 12, 34);
}
const isoWhole = () => pose(new THREE.Vector3(0, .9, 0), new THREE.Vector3(0, .9, 0).addScaledVector(
  new THREE.Vector3(.3, .82, .49).normalize(), isoDistance()));
const topWhole = () => pose(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 19, 1e-4));
const curPose = () => pose(orbit.target.clone(), camera.position.clone());
// 以目标点为中心做球坐标插值：镜头沿弧线倾斜环绕，而不是直线穿越
function camTween(A, B, e){
  const t = A.t.clone().lerp(B.t, e);
  const sa = new THREE.Spherical().setFromVector3(A.p.clone().sub(A.t)), sb = new THREE.Spherical().setFromVector3(B.p.clone().sub(B.t));
  let dth = sb.theta - sa.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
  const s = new THREE.Spherical(sa.radius + (sb.radius - sa.radius)*e, sa.phi + (sb.phi - sa.phi)*e, sa.theta + dth*e);
  camera.position.copy(t).add(new THREE.Vector3().setFromSpherical(s)); camera.lookAt(t); orbit.target.copy(t);
}
function setPose(P){ camera.position.copy(P.p); orbit.target.copy(P.t); camera.lookAt(P.t); }
function animate(dur, fn){ return new Promise(res => { anim = {t0:performance.now(), dur, fn, res}; }); }
const wait = ms => new Promise(r => setTimeout(r, ms));
function flyTo(B, dur = 900, fov = null){ leaveResidentEye(); fly = {t0:performance.now(), dur, A:curPose(), B, fov0:camera.fov, fov1:fov}; }
function flyToRoom(id){
  const r = planGeometry().ROOMS.find(r => r.id === id), xs = r.poly.map(p => p[0]), ys = r.poly.map(p => p[1]);
  const t = new THREE.Vector3(wx((Math.min(...xs)+Math.max(...xs))/2), .6, wz((Math.min(...ys)+Math.max(...ys))/2));
  const size = M(Math.max(Math.max(...xs)-Math.min(...xs), Math.max(...ys)-Math.min(...ys)));
  const dir = camera.position.clone().sub(orbit.target).setY(0); if (dir.lengthSq() < .01) dir.set(.6, 0, .8); dir.normalize();
  const dist = size*1.3 + 2.2;
  flyTo(pose(t, new THREE.Vector3(t.x + dir.x*dist*.7, dist*1.05, t.z + dir.z*dist*.7)));
}

/* ======================= 进入 / 退出 3D ======================= */
async function enter(){
  init(); active = true;
  renderer.setSize(SW(), SH()); labelRenderer.setSize(SW(), SH()); camera.aspect = SW()/SH(); camera.updateProjectionMatrix();
  sync(true);
  bindSceneBar();                       // 户型可能换了，机位按钮跟着重建
  syncShotBtns();
  opt.mode = 'orbit'; orbit.enabled = false; showLabels(false);
  const A = planPose(), B = isoFrom(A);
  grow = 0; furnGrow = 0; applyGrow(); setPose(A);
  stage.classList.add('animating');
  startLoop(); renderer.render(scene, camera);
  stage.classList.add('is3d');                       // 交叉淡入：此刻 3D 画面与 2D 平面完全重合
  await wait(420);
  await animate(1700, t => {
    camTween(A, B, ease(clamp01(t/.85)));
    grow = ease(clamp01((t - .1)/.55));
    furnGrow = ease(clamp01((t - .45)/.5));
    applyGrow();
  });
  orbit.enabled = true; showLabels(opt.labels);
  stage.classList.remove('animating');
}
async function exit(){
  /* 从未成功初始化就退出：orbit / camera 都不存在，直接返回。
   * 否则会在 undefined 上赋值，抛 TypeError 把调用方的状态机一起带崩。 */
  if (!inited) { active = false; stage.classList.remove('is3d', 'animating'); return; }
  /* 材质浮层属于 3D，回 2D 必须一起收起，否则会浮在平面图上 */
  stopResidentWalk();
  leaveResidentEye();
  const mp = $('#matPanel'); if (mp) mp.hidden = true;
  $('#matBtn')?.classList.remove('on');
  if (opt.cine) cinema(false);            // 沉浸模式下切回 2D，先把界面还回来
  if (opt.mode === 'walk'){ walkCtl.unlock(); stopTouchWalk(); $('#hint3d').textContent = HINT_ORBIT; $('#walkOverlay').style.display = 'none'; $('#cross').style.display = 'none';
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir); orbit.target.copy(camera.position).addScaledVector(dir, 3).setY(0); opt.mode = 'orbit'; syncModeBtns(); }
  fly = null; orbit.enabled = false; showLabels(false); stage.classList.add('animating');
  const A = curPose(), B = planPose();
  await animate(1300, t => {
    camTween(A, B, ease(clamp01((t - .1)/.9)));
    furnGrow = 1 - ease(clamp01(t/.45));
    grow = 1 - ease(clamp01((t - .2)/.6));
    applyGrow();
  });
  stage.classList.remove('is3d');                    // 此刻 3D 已压平为正俯视，与 2D 重合后淡出
  await wait(450);
  active = false; cancelAnimationFrame(raf); raf = 0;
  stage.classList.remove('animating');
  grow = furnGrow = 1; applyGrow();
}

/* ======================= 选择 / 拾取 ======================= */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pick(e){
  if (!e) ptr.set(0, 0);
  else { const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left)/r.width*2 - 1, -(e.clientY - r.top)/r.height*2 + 1); }
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects([...(opt.furn ? [furnG] : []), archUp, archFloor], true);
  for (const h of hits){
    let o = h.object;
    if (o.material === glassMat) continue;
    if (o.userData.door) return {door:o.userData.door, dist:h.distance};
    if (o.userData.room) return {room:o.userData.room};
    while (o && !o.userData.fid && o !== scene) o = o.parent;
    if (o?.userData.fid) return {fid:o.userData.fid};
    return null;                                     // 被墙体挡住
  }
  return null;
}
// 屏幕点 → 地面（y = 0）上的户型坐标 mm；s = 该处每 mm 对应的屏幕像素，用于拖放时的幽灵图大小
const ground0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function groundAt(x, y){
  if (!active || anim) return null;
  const r = renderer.domElement.getBoundingClientRect(), hit = new THREE.Vector3();
  ptr.set((x - r.left)/r.width*2 - 1, -(y - r.top)/r.height*2 + 1);
  ray.setFromCamera(ptr, camera);
  if (!ray.ray.intersectPlane(ground0, hit) || hit.distanceTo(camera.position) > 60) return null;
  // 视线先碰到墙体（或飘窗台）时，落点取碰到的位置，而不是穿过墙落到看不见的墙后
  const wall = ray.intersectObjects([archUp, archFloor], true).find(h => h.object.material !== glassMat && h.object.visible);
  if (wall && wall.distance < hit.distanceTo(camera.position) - .01) hit.set(wall.point.x, 0, wall.point.z);
  const px = v => new THREE.Vector2(v.x*r.width/2, v.y*r.height/2), a = px(hit.clone().project(camera));
  const s = Math.max(a.distanceTo(px(hit.clone().add(new THREE.Vector3(1, 0, 0)).project(camera))),
                     a.distanceTo(px(hit.clone().add(new THREE.Vector3(0, 0, 1)).project(camera)))) / 1000;
  return {x:hit.x*1000 + OX, y:hit.z*1000 + OY, s};
}
function updateSel(){
  /* 沉浸出片时不画选中框：那是编辑态的辅助线，留在成片里像一条红框瑕疵。 */
  const key = opt.cine ? '' : (ui.sel?.kind === 'furn' ? ui.sel.id : '');
  if (key !== selKey){
    selKey = key;
    if (selHelper){ scene.remove(selHelper); selHelper.geometry.dispose(); selHelper = null; }
    const g = key && furnG.children.find(g => g.userData.fid === key);
    if (g){ selHelper = new THREE.BoxHelper(g, 0xb5653a); scene.add(selHelper); }
  }
  if (selHelper) selHelper.update();
  syncFurnBar();
}

/* ======================= 设备交互（开关电器 / 灯具 / 柜门） =======================
 * 「点一下有反应」是 3D 从沙盒变成可玩场景的分水岭。这里只做一件事：
 * 按 render/devices.mjs 的 kind 改变已标记部件（userData.actor）的材质与旋转。
 * 状态不写进 state —— 开灯 / 开门属于「看房体验」，不是设计方案，
 * 不该被撤销栈和云存档记录下来。重建场景后按 deviceOn 恢复即可。 */
const deviceOn = new Map();          // fid -> boolean
const spinning = new Map();          // fid -> {mesh, speed}
const flames = new Map();            // fid -> [cone]（点着火时每帧抖一下）

let tvTex = null;
/** 电视画面：程序生成的风景图，零加载。关屏时整张图撤掉，不留残影。 */
function tvTexture(){
  if (tvTex) return tvTex;
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 90;
  const g = cv.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 90);
  sky.addColorStop(0, '#8fcfe0'); sky.addColorStop(.55, '#cfe6e2'); sky.addColorStop(1, '#f0e3c8');
  g.fillStyle = sky; g.fillRect(0, 0, 160, 90);
  g.fillStyle = 'rgba(255,246,214,.95)'; g.beginPath(); g.arc(118, 26, 9, 0, 7); g.fill();
  g.fillStyle = '#5f8471'; g.beginPath(); g.moveTo(0, 64); g.lineTo(34, 38); g.lineTo(68, 62); g.lineTo(112, 32); g.lineTo(160, 58); g.lineTo(160, 90); g.lineTo(0, 90); g.fill();
  g.fillStyle = '#b9a37c'; g.beginPath(); g.moveTo(0, 78); g.lineTo(52, 68); g.lineTo(104, 80); g.lineTo(160, 70); g.lineTo(160, 90); g.lineTo(0, 90); g.fill();
  tvTex = new THREE.CanvasTexture(cv); tvTex.colorSpace = THREE.SRGBColorSpace;
  return tvTex;
}

function actorsOf(g, kind){
  const out = [];
  g.traverse(o => { if (o.isMesh && o.userData.actor === kind) out.push(o); });
  return out;
}

/** 应用某个设备状态的视觉部分（也用于场景重建后的恢复） */
function paintDevice(g, kind, on){
  const base = o => o.userData.base || {};
  switch (kind){
    case 'lamp': {
      actorsOf(g, 'lamp').forEach(o => {
        const b = base(o), m = o.material;
        m.emissiveIntensity = on ? 2.6 : b.emissiveIntensity;
        m.emissive.setHex(on ? 0xffd79a : b.emissive);
      });
      /* 灯自己的点光：跟着家具走，开灯时周围一圈真的会亮。
       * 强度按「明显比室内环境亮一档」调，太小就只剩灯罩发光、地面没反应。 */
      let pl = g.userData.light;
      if (!pl){
        pl = new THREE.PointLight(0xffd9a8, 0, 6.5, 1.7);
        pl.position.set(0, 1.35, 0);
        g.add(pl); g.userData.light = pl;
      }
      pl.intensity = on ? 9 : 0;
      break;
    }
    case 'screen': {
      actorsOf(g, 'screen').forEach(o => {
        const b = base(o), m = o.material;
        m.emissiveIntensity = on ? 1.35 : b.emissiveIntensity;
        m.emissive.setHex(on ? 0xffffff : b.emissive);
        m.color.setHex(on ? 0xffffff : 0x0b0e13);
        m.map = on ? tvTexture() : null;
        m.emissiveMap = on ? tvTexture() : null;
        m.needsUpdate = true;
      });
      break;
    }
    case 'door': {
      /* 双开门按左右向外开，单开门统一向外；只开一条缝（≈19°），
       * 因为门板是绕自身中心转的，开太大就穿出柜体了。 */
      actorsOf(g, 'door').forEach(o => {
        const b = base(o), dir = (o.position.x || 0) >= 0 ? -1 : 1;
        o.rotation.y = on ? dir*0.33 : b.rotY;
      });
      actorsOf(g, 'inner').forEach(o => {
        const b = base(o), m = o.material;
        m.emissiveIntensity = on ? 1.5 : b.emissiveIntensity;
      });
      break;
    }
    case 'drum': {
      const list = actorsOf(g, 'drum');
      actorsOf(g, 'panel').forEach(o => {
        const b = base(o), m = o.material;
        m.emissiveIntensity = on ? 1.6 : b.emissiveIntensity;
      });
      if (list.length) spinning.set(g.userData.fid, on ? {mesh:list[0], speed:2.6} : {mesh:list[0], speed:0});
      break;
    }
    case 'flap': {
      actorsOf(g, 'flap').forEach(o => {
        const b = base(o);
        o.rotation.x = on ? b.rotX + .42 : b.rotX;
      });
      actorsOf(g, 'panel').forEach(o => {
        const b = base(o), m = o.material;
        m.emissiveIntensity = on ? 1.5 : b.emissiveIntensity;
      });
      break;
    }
    case 'flame': {
      const list = actorsOf(g, 'flame');
      list.forEach(o => { o.visible = on; o.userData.flick = Math.random()*6.28; });
      if (on && list.length) flames.set(g.userData.fid, list); else flames.delete(g.userData.fid);
      break;
    }
    case 'faucet':
      actorsOf(g, 'water').forEach(o => { o.visible = on; });
      break;
  }
}

/**
 * 开 / 关一件设备。
 * @returns {{type:string, name:string, on:boolean}|null} null 表示这件家具不可交互
 */
function setDevice(fid, on, {silent = false} = {}){
  const g = furnG.children.find(o => o.userData.fid === fid);
  if (!g) return null;
  const type = g.userData.type, spec = deviceOf(type);
  if (!spec) return null;
  const next = on === undefined ? !deviceOn.get(fid) : !!on;
  deviceOn.set(fid, next);
  paintDevice(g, spec.kind, next);
  if (!silent){
    const name = tr(spec.name, spec.en);
    window.FloorplanCore?.api?.toast?.(`${name} · ${tr(next ? spec.on : spec.off, next ? 'on' : 'off')}`);
  }
  return {type, name: spec.name, on: next};
}

/** 场景重建（改尺寸 / 撤销 / 换户型）后把开着的设备重新点亮 */
function restoreDevices(){
  if (!deviceOn.size) return;
  for (const [fid, on] of deviceOn){
    if (!on) continue;
    const g = furnG.children.find(o => o.userData.fid === fid);
    const spec = g && deviceOf(g.userData.type);
    if (spec) paintDevice(g, spec.kind, true); else deviceOn.delete(fid);
  }
}

/* ======================= 漫游 ======================= */
// 触屏漫游：左下虚拟摇杆移动，在画面上拖动转向（iPad 不支持鼠标指针锁定）
const HINT_ORBIT = () => COARSE ? tr('单指旋转 · 双指缩放 / 平移 · 双指双击电器开关 · 点选家具后可拖动摆放', '1 finger orbits · 2 fingers zoom / pan · double-tap appliances to toggle · select furniture to drag it')
  : tr('左键旋转 · 右键平移 · 滚轮缩放 · 双击电器 / 柜门开关 · 选中家具后拖动可摆放', 'Left-drag orbits · right-drag pans · scroll zooms · double-click appliances and cabinet doors to toggle · drag selected furniture');
const HINT_TOUCHWALK = () => tr('左下摇杆移动 · 拖动画面转向 · 双击电器开关', 'Joystick moves · drag to look · double-tap appliances to toggle');
const HINT_WALK = () => tr('WASD 移动 · 鼠标转向 · Shift 快走 · E 开关门 · Esc 暂停', 'WASD moves · mouse looks · Shift runs · E opens doors · Esc pauses');
function syncHint3d(){ $('#hint3d').textContent = opt.mode === 'orbit' ? HINT_ORBIT() : touchWalk ? HINT_TOUCHWALK() : HINT_WALK(); }
let touchWalk = false;
const joy = {x:0, y:0, id:null}, eul = new THREE.Euler(0, 0, 0, 'YXZ');
function lookBy(dx, dy){
  eul.setFromQuaternion(camera.quaternion);
  eul.y += dx * .005; eul.x = THREE.MathUtils.clamp(eul.x + dy * .005, -1.35, 1.35);
  camera.quaternion.setFromEuler(eul);
  if (residentEye) {
    const forward = new THREE.Vector3(); camera.getWorldDirection(forward);
    orbit.target.copy(camera.position).addScaledVector(forward, 2);
  }
}
function startTouchWalk(){
  touchWalk = true;
  $('#walkOverlay').style.display = 'none'; $('#joy').style.display = 'block'; $('#walkExit').style.display = 'block';
  syncHint3d();
}
function stopTouchWalk(){
  touchWalk = false; joy.x = joy.y = 0; joy.id = null; $('#joy i').style.transform = '';
  $('#joy').style.display = 'none'; $('#walkExit').style.display = 'none';
}
function bindJoystick(){
  const el = $('#joy'), knob = $('#joy i'), R = 50;
  const upd = e => {
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2);
    const L = Math.hypot(dx, dy); if (L > R){ dx *= R/L; dy *= R/L; }
    joy.x = dx/R; joy.y = dy/R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  el.addEventListener('pointerdown', e => { e.preventDefault(); joy.id = e.pointerId; el.setPointerCapture(e.pointerId); upd(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === joy.id) upd(e); });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
function setMode(m){
  if (anim) return;
  stopResidentWalk();
  leaveResidentEye();
  opt.mode = m; syncModeBtns();
  if (m === 'walk'){
    select(null);
    if (opt.cut < H){ opt.cut = H; syncCutBtns(); sync(); }
    orbit.enabled = false; fly = null;
    camera.position.set(wx(4200), 1.6, wz(8755)); camera.lookAt(wx(7000), 1.5, wz(8755));   // 入户门外
    $('#walkOverlay').style.display = 'flex';
    syncHint3d();
  } else {
    walkCtl.unlock(); stopTouchWalk(); orbit.enabled = true;
    $('#walkOverlay').style.display = 'none'; $('#cross').style.display = 'none';
    syncHint3d();
    orbit.target.set(0, 0, 0); flyTo(isoWhole());
  }
  showLabels(opt.labels && m === 'orbit');
  syncDetails();
}
/* 墙棱线只在漫游里需要（防迷路）；踢脚线在出片时也要 —— 少了它，
 * 白墙和地板直接相接，画面一眼就是「没装修完的白模」。 */
function syncDetails(){
  if (!archUp) return;
  archUp.traverse(o => {
    if (!o.userData.walkOnly) return;
    o.visible = opt.mode === 'walk' || (opt.cine && o.userData.skirt);
  });
}
function blocked(x, z, r = .22){
  for (const [x0, z0, x1, z1] of colliders) if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
  for (const d of doors){
    const a = d.pivot.rotation.y, px = d.pivot.position.x, pz = d.pivot.position.z, ex = px + Math.cos(a)*d.length, ez = pz - Math.sin(a)*d.length;
    const t = clamp01(((x-px)*(ex-px) + (z-pz)*(ez-pz)) / ((ex-px)**2 + (ez-pz)**2));
    if (Math.hypot(x - (px + t*(ex-px)), z - (pz + t*(ez-pz))) < r*.8) return true;
  }
  return false;
}
function stepWalk(dt){
  if (!walkCtl.isLocked && !touchWalk) return;
  const sp = (keys.ShiftLeft || keys.ShiftRight ? 2.6 : 1.4) * dt, fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x), mv = new THREE.Vector3();
  if (keys.KeyW || keys.ArrowUp) mv.add(fwd); if (keys.KeyS || keys.ArrowDown) mv.sub(fwd);
  if (keys.KeyD || keys.ArrowRight) mv.add(right); if (keys.KeyA || keys.ArrowLeft) mv.sub(right);
  if (touchWalk){ mv.addScaledVector(fwd, -joy.y).addScaledVector(right, joy.x); }
  const mag = Math.min(1, mv.length());        // 摇杆推得越远走得越快
  if (mag < .05) return;
  mv.normalize().multiplyScalar(sp * mag);
  const p = camera.position;
  if (!blocked(p.x + mv.x, p.z)) p.x += mv.x;
  if (!blocked(p.x, p.z + mv.z)) p.z += mv.z;
}
addEventListener('keydown', e => {
  if (!active || (e.target instanceof Element && e.target.matches('input,select,textarea'))) return;
  if (e.code === 'Escape' && residentWalking){ stopResidentWalk(); return; }
  if (e.code === 'KeyE' && residentWalking){ const door=doors.find(d=>Math.hypot(d.pivot.position.x-resident.position.x,d.pivot.position.z-resident.position.z)<2); if(door) door.open=!door.open; }
  if (e.code === 'Escape' && residentEye){ leaveResidentEye(); frameResident(); return; }
  if (e.code === 'Escape' && opt.cine){ cinema(false); return; }
  if (e.code === 'KeyC' && !e.metaKey && !e.ctrlKey && opt.mode === 'orbit'){ cinema(); return; }
  keys[e.code] = true;
  if (opt.mode === 'walk' && e.code === 'KeyE'){ const h = pick(); if (h?.door && h.dist < 2.5) h.door.open = !h.door.open; }
});
addEventListener('keyup', e => keys[e.code] = false);

/* ======================= 机位 / 场景条 / 沉浸出片 =======================
 * 3D 原本只有一个固定斜视角度：好看的角度用户碰不到，能碰到的角度又不好看。
 * 这里补三样东西：
 *   ① 机位 —— 「全屋」鸟瞰 + 按面积取前四间房的「人眼视角」（1.5 m、广角）
 *   ② 光线 —— 晨 / 午 / 黄昏 / 夜 四档氛围（天空、雾、补光、曝光一起换）
 *   ③ 出片 —— 收起全部界面，缓慢环绕，按 2 倍分辨率存 PNG
 * 这三件事共同决定「观赏性」：换个角度就换一副画面。 */
let curShot = '', autoT = 0, fbKey = '';

const polyArea = poly => Math.abs(poly.reduce((s, p, i) => {
  const q = poly[(i + 1) % poly.length];
  return s + p[0]*q[1] - q[0]*p[1];
}, 0)) / 2;

/** 点是否落在多边形内（射线法）。机位要在 L 形房间里挑到真正的空角落。 */
function inPoly([px, py], poly){
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++){
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 家具到某点的「净空」距离（mm）。旋转家具按外接半宽算，宁可保守。 */
function clearanceAt(x, y){
  let best = 9999;
  for (const f of state.furniture){
    const a = (f.rot || 0) * Math.PI/180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const hw = (f.w/2)*c + (f.d/2)*s, hh = (f.w/2)*s + (f.d/2)*c;
    const dx = Math.max(0, Math.abs(x - f.cx) - hw), dy = Math.max(0, Math.abs(y - f.cy) - hh);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}

/* 房间人眼机位：站在房间一角向对角看。
 * 不用正中平视——那样四面墙等距、没有纵深，像监控画面；
 * 角落视角有前景家具 + 远景墙，最接近装修效果图的构图。
 *
 * 但柜子常常就贴着角落摆，固定取「左下角」会把相机塞进衣柜里：
 * 画面只剩一块背光的内壁（实测厨房机位半个屏幕是黑的）。
 * 所以四个角都算一遍，按「离最近家具的距离」挑最空的那个。
 *
 * 净空只是及格线：客厅最空的角往往在电视墙那一侧，拍出来是一张背面照。
 * 因此还要奖励「朝这个方向看过去有多少家具」——效果图卖的是家具，不是墙。 */
const ROOM_CORNERS = [
  {px:.16, py:.18, tx:.80, ty:.76},
  {px:.84, py:.18, tx:.20, ty:.76},
  {px:.84, py:.82, tx:.20, ty:.24},
  {px:.16, py:.82, tx:.80, ty:.24},
];
/** 从这个点朝 (tx,ty) 看，真正落在画面里的家具有多少：越多越值得拍。
 *  用与 shotTo 一致的水平视场角判定，而不是「差不多朝那边」——
 *  差一点点，站在电视墙那侧就会把电视甩到画外，只剩一面白墙。 */
/* 房间机位的视场角。56° 只够拍一面墙：沙发和电视在对面两面墙上，
 * 站一边必然甩掉另一边。室内效果图常用 24mm 左右（水平 ≈ 74°），所以给到 64°。 */
const ROOM_FOV = 64;

/** 决定「这张图拍的是什么」的家具：机位必须把它们收进画面。
 *  只按面积算的话，沙发/床之外的东西（尤其是薄薄的壁挂电视）会被忽略。 */
const FEATURE = new Set(['tv', 'sofa', 'cornersofa', 'bed', 'table', 'desk', 'stove', 'ksink']);

/** 只数**本房间**的家具：厨房机位曾经因为「餐厅那桌 6 件」分数更高，
 *  把镜头转向隔壁，自家橱柜台面只剩左边缘一条。 */
function facingScore(px, py, tx, ty, poly){
  const dx = tx - px, dy = ty - py, len = Math.hypot(dx, dy) || 1;
  const ux = dx/len, uy = dy/len;
  const vfov = ROOM_FOV * Math.PI/180;                          // 与 roomEyePose 的机位一致
  const half = Math.atan(Math.tan(vfov/2) * Math.max(1, SW()/Math.max(1, SH()))) * .92;
  let n = 0;
  for (const f of state.furniture){
    if (!inPoly([f.cx, f.cy], poly)) continue;                  // 隔壁房间的不算数
    const vx = f.cx - px, vy = f.cy - py, d = Math.hypot(vx, vy);
    if (!d) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (vx*ux + vy*uy) / d)));
    if (ang > half) continue;
    /* 大件权重高，但每件至少 0.3：电视只有 1450×80，纯按面积算几乎是零，
     * 机位就会挑一个「看不见电视」的墙角，把客厅拍成沙发特写。
     * 「在不在画面里」比「在不在正中间」重要，所以只留 45% 给居中度。 */
    const w = (.3 + Math.min(1, (f.w * f.d) / 1.2e6)) + (FEATURE.has(f.type) ? 1 : 0);
    n += w * (.45 + .55 * (1 - ang/half));
  }
  return Math.min(n, 9) * 120;
}

function roomEyePose(id){
  const r = planGeometry().ROOMS?.find(x => x.id === id);
  if (!r?.poly?.length) return null;
  const xs = r.poly.map(p => p[0]), ys = r.poly.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = x1 - x0, h = y1 - y0;
  const eye = Math.min(w, h) > 3600 ? 1.52 : 1.44;   // 小房间压低视点，广角下装得下更多
  let best = ROOM_CORNERS[0], bestScore = -Infinity;
  for (const c of ROOM_CORNERS){
    const px = x0 + w*c.px, py = y0 + h*c.py;
    if (!inPoly([px, py], r.poly)) continue;          // 凸出部分不算角落
    const gap = Math.min(clearanceAt(px, py), 600);
    const tx = x0 + w*c.tx, ty = y0 + h*c.ty;
    /* ① 净空（别站进柜子里，600mm 封顶，够用就不再加分）
     * ② 目标点得在房间里 ③ 这条视线里能装下多少家具（权重最高） */
    const score = gap * .15
      + (inPoly([tx, ty], r.poly) ? 150 : 0)
      + facingScore(px, py, tx, ty, r.poly);
    if (score > bestScore){ bestScore = score; best = c; }
  }
  const px = x0 + w*best.px, py = y0 + h*best.py;
  const tx = x0 + w*best.tx, ty = y0 + h*best.ty;
  return pose(new THREE.Vector3(wx(tx), 1.15, wz(ty)), new THREE.Vector3(wx(px), eye, wz(py)));
}

/* 出片时的视场角。透视相机的 fov 是「垂直」角度，竖起的手机屏幕 aspect≈0.46，
 * 同样的 50° 在竖屏上水平视野只剩 24°，室内只能看到一面墙。
 * 竖屏按反比补偿，上限 86°（再大边缘就会拉伸成鱼眼）。 */
function cineFov(){
  const aspect = SW()/Math.max(1, SH());
  return aspect >= 1 ? 50 : Math.min(86, Math.round(50*0.78/Math.max(.5, aspect)));
}

function syncShotBtns(){ document.querySelectorAll('#shotSet .btn').forEach(b => b.classList.toggle('on', b.dataset.shot === curShot)); }

/** 某个机位对应的位姿（未知房间回落全屋） */
function shotPose(kind){
  if (kind === 'whole') return isoWhole();
  /* 自由机位：用户在 3D 里转到喜欢角度后直接定格 ——
   * 预设机位是「保证能出图」，自由机位才是「出到满意的那张」。 */
  if (kind === 'camera') return curPose();
  return roomEyePose(kind) || isoWhole();
}

function shotTo(kind){
  leaveResidentEye();
  if (!active) return;
  curShot = kind; syncShotBtns();
  if (opt.mode === 'walk') setMode('orbit');
  const P = shotPose(kind);
  if (P) flyTo(P, 1250, kind === 'whole' ? (opt.cine ? cineFov() : FOV) : ROOM_FOV + (SW() < SH() ? 2 : 0));
}

/** 机位清单：场景条与「AI 效果对比台」共用，避免两处各排一遍房间 */
function shotList(){
  const rooms = [...(planGeometry().ROOMS || [])]
    .filter(r => r.poly?.length && r.counted !== false)
    .sort((a, b) => polyArea(b.poly) - polyArea(a.poly))
    .slice(0, 4);
  return [
    { id: 'whole', name: tr('全屋', 'Whole'), kind: 'whole' },
    ...rooms.map(r => ({ id: r.id, name: nm(r.name) || r.id, kind: 'room' })),
  ];
}

/* 材质面板：墙漆 / 地板。单独浮层而不是塞进「更多」——
 * 换墙色是看效果时最即时的动作，藏在二级菜单里就没人用。 */
function buildMatPanel(){
  const panel = $('#matPanel');
  if (!panel || panel._built) return;
  panel._built = true;
  const wall = $('#mpWall'), floor = $('#mpFloor');
  wall.innerHTML = WALL_PRESETS.map(w =>
    `<button class="mp-sw" data-wall="${w.id}" title="${w.name}" style="--c:${w.hex}"><i></i><span>${w.name}</span></button>`).join('');
  /* 地板按「当前实际在用的材料」预选：一套方案里湿区是砖、干区是木，
   * 这里只改干区，所以只高亮干区用的那一种。 */
  floor.innerHTML = FLOOR_PRESETS.map(f =>
    `<button class="mp-sw" data-floor="${f.id}" title="${f.name}" style="--c:${f.hex}"><i></i><span>${f.name}</span></button>`).join('');

  const sync = () => {
    panel.querySelectorAll('[data-wall]').forEach(b => b.classList.toggle('on', b.dataset.wall === opt.wall));
    const dry = new Set((planGeometry().ROOMS || [])
      .filter(r => r.counted !== false && DRY_KINDS.has(roomKind(r.name, r.id)))
      .map(r => state.rooms[r.id]?.mat).filter(Boolean));
    panel.querySelectorAll('[data-floor]').forEach(b => b.classList.toggle('on', dry.size === 1 && dry.has(b.dataset.floor)));
  };
  panel._sync = sync;

  wall.querySelectorAll('[data-wall]').forEach(b => b.onclick = () => { setWall(b.dataset.wall); sync(); });
  floor.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { setFloor(b.dataset.floor); sync(); });

  const btn = $('#matBtn');
  if (btn) btn.onclick = () => {
    panel.hidden = !panel.hidden;
    btn.classList.toggle('on', !panel.hidden);
    if (!panel.hidden) sync();
  };
  sync();
}

function bindSceneBar(){
  const set = $('#shotSet');
  if (!set) return;
  buildMatPanel();
  const list = shotList();
  set.innerHTML = list.map((s, i) =>
    `<button class="btn${i === 0 ? ' on' : ''}" data-shot="${esc(s.id)}">${esc(s.name)}</button>`).join('');
  set.querySelectorAll('[data-shot]').forEach(b => b.onclick = () => shotTo(b.dataset.shot));

  const ms = $('#moodSet');
  ms.innerHTML = Object.entries(MOODS).map(([id, m]) =>
    `<button class="btn" data-mood="${id}" title="${esc(tr(m.name + '的光线', m.en + ' light'))}">${esc(tr(m.name, m.en))}</button>`).join('');
  ms.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => setMood(b.dataset.mood));

  $('#cineBtn').onclick = () => cinema(true);
  $('#cineSave').onclick = () => shot2x();
  $('#cineExit').onclick = () => cinema(false);
  $('#cineHud').addEventListener('pointermove', () => {
    const tip = $('#cineTip'); if (tip && !tip.classList.contains('gone')) tip.classList.add('gone');
  }, {passive:true});
  /* 默认机位取面积最大的房间（通常是客厅），不是「全屋」。
   * 全屋斜视看清的是结构，室内人眼视角才是能发出去的那张图 —— 第一次点「出片」
   * 应该直接给后者，想看结构再点「全屋」。 */
  if (!curShot) curShot = list[1]?.id || 'whole';
  syncShotBtns();
  setMood(opt.mood);
}

/* 沉浸：所有面板收起，只剩画面。拖动时暂停自动环绕，松手 3 秒后再转。 */
function cinema(on){
  leaveResidentEye();
  if (on === undefined) on = !opt.cine;
  if (on && !active) return false;
  if (on === opt.cine) return opt.cine;
  opt.cine = on;
  document.body.classList.toggle('cinema', on);
  const hud = $('#cineHud');
  if (hud) hud.hidden = !on;
  const tip = $('#cineTip');
  if (tip){
    tip.classList.remove('gone');
    /* 提示 4 秒后自己淡出：出片模式的意义是「只剩画面」，
     * 常驻一行操作说明和暗角叠在一起很脏。 */
    clearTimeout(tip._t);
    if (on) tip._t = setTimeout(() => tip.classList.add('gone'), 4000);
  }
  orbit.autoRotate = on; orbit.autoRotateSpeed = .36;
  orbit.maxPolarAngle = Math.PI * (on ? .52 : .495);
  camera.fov = on ? cineFov() : FOV; camera.updateProjectionMatrix();
  if (on){
    updateCineMeta(); showLabels(false); syncFurnBar();
    /* 画布从 700×560 变成整屏，同一条相机轨迹在两种比例下装不下同一个户型。
     * 进入时按当前画幅重新取一次景 —— 顺便也成了「推镜」的转场。 */
    const P = shotPose(curShot); if (P) flyTo(P, 900, cineFov());
    syncDetails();
  }
  else { showLabels(opt.labels && opt.mode === 'orbit' && !anim); syncDetails(); }
  clearTimeout(autoT);
  return opt.cine;
}
function updateCineMeta(){
  const el = $('#cineMeta'); if (!el) return;
  const plan = planGeometry();
  const total = (plan.ROOMS || []).reduce((s, r) => s + polyArea(r.poly), 0) / 1e6;
  const m = MOODS[opt.mood] || MOODS.noon;
  const hh = String(Math.floor(opt.hour)).padStart(2, '0'), mm = String(Math.round(opt.hour % 1 * 60)).padStart(2, '0');
  const name = plan.name || plan.meta?.name || tr('户型', 'Plan');
  el.textContent = `${name} · ${total.toFixed(1)} ㎡ · ${tr(m.name, m.en)} ${hh}:${mm}`;
}
/* ======================= 机位定格：给生图模型的底图 =======================
 * 「3D 截图 → AI 写实效果图」这条链路有两个硬要求：
 *   ① 底图必须固定成某个机位，并且知道它的眼睛位置、注视点、视场角 ——
 *      提示词里要写「保留原图构图」，就得先把构图数字化；
 *   ② 底图的画幅要和出图一致（2:1 横幅 / 3:4 竖幅），否则 AI 会自己重新构图。
 * capture() 在离屏尺寸上渲染一帧再取 dataURL，不改动用户当前的镜头。 */

/** 世界坐标（米）→ 户型坐标（毫米），提示词与 2D 用同一套坐标 */
const toPlan = v => [Math.round(v.x * 1000 + OX), Math.round(v.z * 1000 + OY)];

/** 垂直 FOV + 画幅 → 水平 FOV（度）。生图模型只关心「能拍多宽」。 */
const fovHOf = (fovV, aspect) => 2 * Math.atan(Math.tan(fovV * Math.PI / 360) * aspect) * 180 / Math.PI;

function shotName(kind){
  if (kind === 'whole') return tr('全屋斜视', 'Overview');
  if (kind === 'camera') return tr('自由机位', 'Free camera');
  const r = (planGeometry().ROOMS || []).find(x => x.id === kind);
  return r ? (nm(r.name) || kind) : kind;
}

/** 机位元数据：提示词与对比台都用它，不依赖相机当前状态 */
function shotInfo(kind, extra = {}){
  const P = shotPose(kind);
  if (!P) return null;
  const aspect = extra.aspect ?? SW() / Math.max(1, SH());
  const fovV = extra.fovV ?? camera.fov;
  const eye = toPlan(P.p);
  /* 自由机位的「房间」要靠眼睛位置反查：提示词只该写这一间房的家具 */
  const room = kind === 'whole' ? null
    : (planGeometry().ROOMS || []).find(r => r.poly && inPoly(eye, r.poly));
  return {
    id: kind,
    name: shotName(kind),
    kind: kind === 'whole' ? 'whole' : 'room',
    roomId: room?.id ?? null,
    eye, look: toPlan(P.t),
    eyeH: Math.round(P.p.y * 100) / 100,
    fovV: Math.round(fovV * 10) / 10,
    fovH: Math.round((extra.fovH ?? fovHOf(fovV, aspect)) * 10) / 10,
    aspect: Math.round(aspect * 100) / 100,
    mood: opt.mood, hour: opt.hour,
  };
}

/**
 * 定格某个机位并导出图。
 * @param {string} kind 机位 id（whole / 房间 id）
 * @param {object} [o]
 * @param {number} [o.width]  输出宽（px），默认 1600
 * @param {number} [o.height] 输出高（px），默认 800（2:1 横幅，与文章里的效果图同画幅）
 * @param {number} [o.fovH]   水平视场角，默认 72°（室内 24mm 左右的观感）
 * @returns {{dataUrl:string, info:object, width:number, height:number}|null}
 */
function capture(kind, { width = 1600, height = 800, fovH = 72, type = 'image/jpeg', quality = .92 } = {}){
  if (!inited || !active) return null;
  const P = shotPose(kind);
  if (!P) return null;
  const aspect = width / height;
  const info = shotInfo(kind, { aspect, fovH });
  const w = SW(), h = SH(), pr = renderer.getPixelRatio();
  const prev = { fov: camera.fov, aspect: camera.aspect, pos: camera.position.clone(), tgt: orbit.target.clone() };
  const selWasVisible = selHelper ? selHelper.visible : null;
  const fovV = 2 * Math.atan(Math.tan(fovH * Math.PI / 360) / aspect) * 180 / Math.PI;
  try {
    if (selHelper) selHelper.visible = false;            // 选中框不能进底图
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    camera.fov = fovV; camera.aspect = aspect; camera.updateProjectionMatrix();
    camera.position.copy(P.p); camera.lookAt(P.t); orbit.target.copy(P.t);
    renderer.render(scene, camera);
    return { dataUrl: renderer.domElement.toDataURL(type, quality), info, width, height };
  } finally {
    /* 无论成功失败都要把镜头与画布还原：定格是旁路操作，
     * 失败后留下一个错位的相机，比没有这个功能更糟。 */
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.fov = prev.fov; camera.aspect = prev.aspect;
    camera.position.copy(prev.pos); orbit.target.copy(prev.tgt);
    camera.lookAt(prev.tgt); camera.updateProjectionMatrix();
    if (selHelper && selWasVisible !== null) selHelper.visible = selWasVisible;
    renderer.render(scene, camera);
  }
}

/* 2 倍分辨率出图：临时放大帧缓冲再截图，画布显示尺寸不变 */
function shot2x(){  if (!inited || !active) return;
  const w = SW(), h = SH(), pr = renderer.getPixelRatio();
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(w*2, h*2, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    labelRenderer.setSize(w*2, h*2);
    renderer.render(scene, camera);
    const a = document.createElement('a');
    a.download = tr('户型效果图', 'floor-plan-render') + '.png';
    a.href = renderer.domElement.toDataURL('image/png');
    a.click();
  } finally {
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    labelRenderer.setSize(w, h);
    renderer.render(scene, camera);
  }
}

/* 选中家具的浮动条：旋转 / 换色 / 复制 / 删除。
 * 2D 里这些在底部工具坞，3D 以前只能拖动 + 框选高亮，改不了颜色 —— 少了最像「装修」的那一下。 */
function syncFurnBar(){
  const el = $('#furnBar'); if (!el) return;
  const f = ui.sel?.kind === 'furn' ? getF(ui.sel.id) : null;
  const dev = f ? deviceOf(f.type) : null;
  const devOn = !!f && !!deviceOn.get(f.id);
  const key = `${active}|${opt.mode}|${opt.cine}|${f ? `${f.id}|${f.name}|${f.color}|${f.rot}|${devOn ? 1 : 0}` : ''}`;
  if (key === fbKey) return;
  fbKey = key;
  if (!f || !active || opt.mode !== 'orbit' || opt.cine){ el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = `<span class="fb-name">${esc(f.name)}</span><i class="fb-dot"></i>
    ${isSeat(f) ? `<button class="btn primary" data-fb="sit">${tr('坐下看看', 'Sit here')}</button>` : ''}
    ${dev ? `<button class="btn fb-power${devOn ? ' on' : ''}" data-fb="power" title="${esc(tr('开关这件设备', 'Switch this device'))}">⏻ ${esc(tr(devOn ? dev.off : dev.on, devOn ? 'Off' : 'On'))}</button><i class="fb-dot"></i>` : ''}
    <button class="btn" data-fb="rotL" title="${tr('逆时针 90°', 'Rotate left 90°')}">↺</button>
    <button class="btn" data-fb="rotR" title="${tr('顺时针 90°', 'Rotate right 90°')}">↻</button>
    <i class="fb-dot"></i>
    ${SWATCHES.map(c => `<button class="sw${sameColor(c, f.color) ? ' on' : ''}" data-fb="color" data-color="${c}" title="${tr('换成这个颜色', 'Use this colour')}"></button>`).join('')}
    <i class="fb-dot"></i>
    <button class="btn" data-fb="dup">${tr('复制', 'Copy')}</button>
    <button class="btn danger" data-fb="del">${tr('删除', 'Delete')}</button>`;
  el.querySelectorAll('.sw').forEach(s => { s.style.background = s.dataset.color; });
  el.onclick = e => {
    const b = e.target.closest('[data-fb]'); if (!b) return;
    const api = window.FloorplanCore?.api; if (!api) return;
    const act = b.dataset.fb;
    if (act === 'sit') sitResident(f.id);
    else if (act === 'rotL') api.rotateSelected(-90);
    else if (act === 'rotR') api.rotateSelected(90);
    else if (act === 'dup') api.duplicateSelected();
    else if (act === 'del') api.removeSelected();
    else if (act === 'power') setDevice(f.id);
    else if (act === 'color'){
      const next = b.dataset.color;
      if (sameColor(next, f.color)) return;
      api.recolorSelected(next);
    }
  };
}

/* ======================= 工具栏 ======================= */
function syncModeBtns(){ document.querySelectorAll('#modes3d .btn').forEach(b => b.classList.toggle('on', b.dataset.mode === opt.mode)); }
function syncCutBtns(){ document.querySelectorAll('[data-cut]').forEach(b => b.classList.toggle('on', +b.dataset.cut === opt.cut)); }
function syncWalkTexts(){
  const t = COARSE
    ? [tr('点击开始，从入户门进入', 'Tap to start at the front door'), tr('左下摇杆移动 · 在画面上拖动转向', 'Joystick moves · drag on screen to look'),
       tr('点门开关 · 点「退出漫游」回到鸟瞰', 'Tap doors to open · "Exit walk" returns to orbit')]
    : [tr('点击开始，从入户门进入', 'Click to start at the front door'),
       tr('<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 移动 · 鼠标转向 · <kbd>Shift</kbd> 快走', '<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> move · mouse looks · <kbd>Shift</kbd> runs'),
       tr('<kbd>E</kbd> 开关正前方的门 · <kbd>Esc</kbd> 暂停', '<kbd>E</kbd> opens the door ahead · <kbd>Esc</kbd> pauses')];
  t.forEach((h, i) => $('#wo' + (i + 1)).innerHTML = h);
  syncHint3d();
}
function bindUI(){
  document.querySelectorAll('#modes3d .btn').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  // 触屏设备用摇杆漫游；桌面端锁定鼠标，锁定失败时也退回到摇杆
  $('#walkOverlay').onclick = () => COARSE ? startTouchWalk() : walkCtl.lock();
  document.addEventListener('pointerlockerror', () => { if (active && opt.mode === 'walk') startTouchWalk(); });
  $('#walkExit').onclick = () => setMode('orbit');
  bindJoystick();
  bindResidentLook();
  syncWalkTexts();
  $('#vIso').onclick = () => { if (opt.mode === 'walk') setMode('orbit'); else flyTo(isoWhole()); };
  $('#vTop').onclick = () => { if (opt.mode === 'walk') setMode('orbit'); flyTo(topWhole()); };
  document.querySelectorAll('[data-cut]').forEach(b => b.onclick = () => { if (opt.mode === 'walk') return; opt.cut = +b.dataset.cut; syncCutBtns(); sync(); });
  document.querySelectorAll('#toggles3d .btn').forEach(b => b.onclick = () => {
    const k = b.dataset.t; opt[k] = !opt[k]; b.classList.toggle('on', opt[k]);
    if (k === 'furn'){ furnG.visible = opt.furn; if (!opt.furn && ui.sel?.kind === 'furn') select(null); }
    if (k === 'labels') showLabels(opt.labels && opt.mode === 'orbit' && !anim);
    if (k === 'night') setMood(opt.night ? 'night' : 'noon');
  });
  $('#sun').oninput = e => { opt.hour = +e.target.value; applyLight(); };
  /* 沉浸模式：用户一动就停转，松手 3 秒后再缓缓绕起来。
   * 不停的话手势和自动旋转会互相拉扯，镜头像喝醉。 */
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', () => { if (!opt.cine) return; orbit.autoRotate = false; clearTimeout(autoT); });
  const resume = () => {
    if (!opt.cine) return;
    clearTimeout(autoT);
    autoT = setTimeout(() => { if (opt.cine && !anim && opt.mode === 'orbit') orbit.autoRotate = true; }, 3000);
  };
  cv.addEventListener('pointerup', resume);
  cv.addEventListener('pointercancel', resume);
  cv.addEventListener('wheel', resume, {passive:true});
  bindSceneBar();
}


/* The resident belongs to the viewing experience, separate from exported architecture. */
let residentRoute = null, residentWalking = false, residentPhase = 0;
let resident = null, residentSeat = null, residentStanding = null, residentEye = false, residentSignature = '';
const residentStyle = { shirt: '#788b76', skin: '#d5a77e', hair: '#41352e' };
const residentHud = $('#residentHud');
function residentEvent() {
  window.dispatchEvent(new CustomEvent('home:resident', { detail: { seated: !!residentSeat, travelling: !!residentRoute } }));
}
function leaveResidentEye() {
  residentEye = false; stage.classList.remove('resident-eye');
  if (resident) $('#residentCaption').textContent = residentSeat ? '已经坐好 · 从自己的高度看看' : '在自己的小屋里';
  if (resident) resident.visible = true;
  if (orbit && opt.mode === 'orbit') orbit.enabled = true;
}
function syncResident() {
  if (!inited) return;
  const f = residentSeat && getF(residentSeat);
  if (residentSeat && !isSeat(f)) {
    residentSeat = null; residentStanding = null; leaveResidentEye(); residentEvent();
  }
  const pose = f ? seatPose(f) : residentStanding;
  residentHud.hidden = !pose;
  const signature = JSON.stringify([pose, residentStyle, !!residentSeat]);
  if (signature === residentSignature) return;
  residentSignature = signature;
  if (resident) { disposeHomeAvatar(resident); resident = null; }
  if (!pose) return;
  resident = createHomeAvatar({ ...residentStyle, seated: !!residentSeat, height: pose.height });
  resident.position.set(pose.x, 0, pose.z); resident.rotation.y = pose.angle;
  resident.visible = !residentEye; scene.add(resident);
  $('#residentEye').disabled = !residentSeat;
  $('#residentStand').disabled = !residentSeat;
  $('#residentCaption').textContent = residentSeat ? '已经坐好 · 从自己的高度看看' : '在自己的小屋里';
  if (residentEye) residentEyeView();
}
function frameResident() {
  if (!resident || anim) return;
  leaveResidentEye();
  if (opt.cut !== 1.2) { opt.cut = 1.2; syncCutBtns(); sync(); }
  const target = resident.position.clone().add(new THREE.Vector3(0, .85, 0));
  const offset = new THREE.Vector3(1.4, 1.7, 2.0).applyAxisAngle(new THREE.Vector3(0, 1, 0), resident.rotation.y);
  flyTo(pose(target, target.clone().add(offset)), 700);
}
function sitResident(fid) {
  const f = getF(fid);
  if (!active || anim || !opt.furn || !isSeat(f)) return false;
  if (opt.cine) cinema(false);
  if (opt.mode === 'walk') setMode('orbit');
  leaveResidentEye();
  stopResidentWalk();
  const destination = standPoint(f);
  if (destination) {
    const start = residentStanding || destination;
    const path = findHomePath(start, destination, residentCanWalk);
    if (!path) { window.FloorplanCore.api.toast('到这把椅子的路被挡住了，请挪开家具或开门。'); return false; }
    residentSeat = null; residentStanding = {...start}; residentSignature = ''; syncResident();
    select(null); showLabels(false); frameResident();
    residentRoute = {points:path, seatId:fid};
    closeDrawers(); residentEvent();
    return true;
  }
  window.FloorplanCore.api.toast('椅子旁需要留出站立的位置，请先把它挪开一点。');
  return false;
}
function finishResidentSit(fid) {
  const f = getF(fid); if (!isSeat(f)) return;
  residentSeat = fid; residentStanding = null;
  select(null); syncResident(); showLabels(false); frameResident(); closeDrawers(); residentEvent();
  return true;
}
function residentEyeView() {
  const f = residentSeat && getF(residentSeat);
  if (!f || !active || anim) return false;
  const p = seatPose(f);
  if (opt.cut !== H) { opt.cut = H; syncCutBtns(); sync(); }
  fly = null; residentEye = true; stage.classList.add('resident-eye');
  camera.fov = ROOM_FOV; camera.updateProjectionMatrix();
  orbit.enabled = false; orbit.autoRotate = false;
  if (resident) resident.visible = false;
  camera.position.set(p.x + Math.sin(p.angle)*.04, p.height + .74, p.z + Math.cos(p.angle)*.04);
  const forward = new THREE.Vector3(Math.sin(p.angle), -.2, Math.cos(p.angle));
  orbit.target.copy(camera.position).addScaledVector(forward, 2);
  camera.lookAt(orbit.target);
  $('#residentCaption').textContent = '拖动画面环顾 · Esc 看看自己';
  return true;
}
function residentClearance(x, z) {
  let distance = Infinity;
  for (const item of state.furniture) {
    if (item.type === 'rug' || item.type === 'tv') continue;
    const angle = (item.rot || 0)*Math.PI/180;
    const dx = x - wx(item.cx), dz = z - wz(item.cy);
    const localX = dx*Math.cos(angle) + dz*Math.sin(angle);
    const localZ = -dx*Math.sin(angle) + dz*Math.cos(angle);
    distance = Math.min(distance, Math.hypot(Math.max(0, Math.abs(localX) - M(item.w)/2), Math.max(0, Math.abs(localZ) - M(item.d)/2)));
  }
  return distance;
}
function standPoint(f) {
  const p = seatPose(f);
  // Search beside the seat, keeping the character inside a room and clear of furniture.
  const candidates = [[0, f.d / 2000 + .4], [f.w / 2000 + .4, 0], [-f.w / 2000 - .4, 0],
    [0, -f.d / 2000 - .4], [.65, .65], [-.65, .65], [.65, -.65], [-.65, -.65]];
  const found = candidates.map(([x, z]) => ({
    x: p.x + x*Math.cos(p.angle) + z*Math.sin(p.angle),
    z: p.z - x*Math.sin(p.angle) + z*Math.cos(p.angle), angle: p.angle,
  })).find(c => !blocked(c.x, c.z) && residentClearance(c.x, c.z) > .23
    && [1, 2, 3, 4].every(step => !blocked(p.x + (c.x-p.x)*step/4, p.z + (c.z-p.z)*step/4, .05))
    && planGeometry().ROOMS.some(r => inPoly([c.x*1000 + OX, c.z*1000 + OY], r.poly)));
  return found;
}
function standResident() {
  const f = residentSeat && getF(residentSeat);
  if (!f || anim) return false;
  const found = standPoint(f);
  if (!found) { window.FloorplanCore.api.toast('椅子周围有点挤，先挪开一点家具，再起身。'); return false; }
  leaveResidentEye(); residentSeat = null; residentStanding = found;
  syncResident(); frameResident(); residentEvent(); return true;
}

function residentCanWalk(x,z) {
  const px=x*1000+OX, py=z*1000+OY, plan=planGeometry();
  const floor=plan.ROOMS.some(r=>inPoly([px,py],r.poly)) || [...plan.DOORS,...plan.SLIDES].some(o=>px>=o.rect[0] && px<=o.rect[2] && py>=o.rect[1] && py<=o.rect[3]);
  return floor && !blocked(x,z,.18) && residentClearance(x,z)>.18;
}
function stopResidentWalk() {
  residentRoute=null; residentWalking=false; stage.classList.remove('resident-walking');
  if (resident) animateHomeAvatar(resident,0,false);
  if (inited && touchWalk && opt.mode!=='walk') stopTouchWalk();
  const button=$('#residentWalk'); if(button) button.textContent='在家走走';
  if(inited) $('#walkExit').textContent=tr('退出漫游', 'Exit walk');
}
function startResidentWalk() {
  if(!active || anim) return false;
  if(residentWalking) { stopResidentWalk(); return true; }
  if(residentSeat && !standResident()) return false;
  if(!residentStanding) { window.FloorplanCore.api.toast('先选一把椅子进屋，再起身走走。'); return false; }
  leaveResidentEye(); residentRoute=null; residentWalking=true; stage.classList.add('resident-walking');
  $('#residentWalk').textContent='停下';
  $('#residentCaption').textContent=COARSE ? '左下摇杆走动 · 拖动环绕 · 点门开关' : 'WASD / 方向键走动 · E 开门 · 拖动环绕';
  if(COARSE) { startTouchWalk(); $('#walkExit').textContent='结束走动'; }
  return true;
}
function stepResident(dt) {
  if(!resident || residentSeat || (!residentRoute && !residentWalking)) return;
  let dx=0,dz=0;
  if(residentRoute) {
    if(!getF(residentRoute.seatId)) { stopResidentWalk(); return; }
    const next=residentRoute.points[0];
    if(!next) { const id=residentRoute.seatId; residentRoute=null; finishResidentSit(id); return; }
    const distance=Math.hypot(next.x-resident.position.x,next.z-resident.position.z);
    if(distance<.035) { residentRoute.points.shift(); return; }
    const speed=Math.min(1.1*dt,distance); dx=(next.x-resident.position.x)/distance*speed; dz=(next.z-resident.position.z)/distance*speed;
  } else {
    const forward=new THREE.Vector3(); camera.getWorldDirection(forward); forward.y=0; forward.normalize();
    const right=new THREE.Vector3(-forward.z,0,forward.x), move=new THREE.Vector3();
    move.addScaledVector(forward,Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))-joy.y);
    move.addScaledVector(right,Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))+joy.x);
    if(move.length()>1) move.normalize(); move.multiplyScalar(dt*(keys.ShiftLeft ? 1.7 : 1.1)); dx=move.x;dz=move.z;
  }
  const before=resident.position.clone();
  if(residentCanWalk(before.x+dx,before.z)) resident.position.x+=dx;
  if(residentCanWalk(resident.position.x,before.z+dz)) resident.position.z+=dz;
  const delta=resident.position.clone().sub(before), moving=delta.lengthSq()>.000001;
  if(moving) {
    resident.rotation.y=Math.atan2(delta.x,delta.z); residentPhase+=dt*9;
    residentStanding={x:resident.position.x,z:resident.position.z,angle:resident.rotation.y};
    if(!fly) { camera.position.add(delta);orbit.target.add(delta); }
  } else if(residentRoute) { stopResidentWalk(); window.FloorplanCore.api.toast('前面的路被挡住了，请调整家具或打开门。'); }
  animateHomeAvatar(resident,residentPhase,moving);
}
addEventListener('blur',()=>{ for(const key of Object.keys(keys)) keys[key]=false; });

function bindResidentLook() {
  const canvas = renderer.domElement;
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    if (!residentEye) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId); e.stopImmediatePropagation();
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (!residentEye) return;
    if (drag?.id === e.pointerId) {
      lookBy(e.clientX - drag.x, e.clientY - drag.y);
      drag.x = e.clientX; drag.y = e.clientY;
    }
    e.stopImmediatePropagation();
  }, true);
  for (const event of ['pointerup', 'pointercancel']) canvas.addEventListener(event, e => {
    if (!residentEye) return;
    drag = null; e.stopImmediatePropagation();
  }, true);
  canvas.addEventListener('wheel', e => { if (residentEye) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, passive: false });
}
$('#residentEye').onclick = residentEyeView;
$('#residentOutside').onclick = frameResident;
$('#residentStand').onclick = standResident;
$('#residentWalk').onclick = startResidentWalk;
$('#residentEdit').onclick = () => { leaveResidentEye(); window.FloorplanCore.api.setView('2d'); };
$('#residentPhoto').onclick = () => { if (active && !anim) shot2x(); };

/* ======================= 主循环 ======================= */
const clock = new THREE.Clock();
function startLoop(){ if (!raf){ clock.getDelta(); raf = requestAnimationFrame(loop); } }
function loop(){
  raf = requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .05), now = performance.now();
  if (anim){ const t = clamp01((now - anim.t0)/anim.dur); anim.fn(t); if (t >= 1){ const r = anim.res; anim = null; r(); } }
  else if (fly){
    const t = clamp01((now - fly.t0)/fly.dur), e = ease(t);
    camTween(fly.A, fly.B, e);
    if (fly.fov1 != null){ camera.fov = fly.fov0 + (fly.fov1 - fly.fov0)*e; camera.updateProjectionMatrix(); }
    if (t >= 1) fly = null;
  }
  else if (opt.mode === 'orbit' && !residentEye) orbit.update();
  else stepWalk(dt);
  doors.forEach(d => { const tg = d.open ? d.a1 : d.a0; d.cur += (tg - d.cur) * Math.min(1, dt*6); d.pivot.rotation.y = d.cur; });
  /* 设备动效：滚筒匀速转，火焰抖一抖。都只在开着的时候跑，关掉就没有开销。 */
  spinning.forEach(s => { if (s.speed) s.mesh.rotation.z += s.speed*dt; });
  if (flames.size) flames.forEach(list => list.forEach(o => {
    o.scale.y = .82 + Math.sin(now*.014 + o.userData.flick)*.16;
    o.scale.x = o.scale.z = .94 + Math.sin(now*.019 + o.userData.flick)*.06;
  }));
  stepResident(dt);
  updateSel();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

function shot(){ const a = document.createElement('a'); a.download = tr('户型装修方案', 'floor-plan-design') + '-3D.png'; a.href = renderer.domElement.toDataURL('image/png'); a.click(); }

/* ======================= 模型导出（GLB / OBJ / STL） =======================
 * 导出范围是「墙体 + 门窗 + 家具」这套可交付模型，不含地面、灯光和房间标签。
 * 三种格式共用同一份网格收集结果；GLB 交给 three 官方导出器（保留材质与层级），
 * OBJ / STL 走 core/mesh-export 的纯函数（1 单位 = 1 m，Y 轴朝上）。
 * 几何在导出前已烘进世界矩阵，拿到手就是摆好的整套方案。 */
const modelRoots = () => [[archUp, 'architecture'], [furnG, 'furniture']].filter(([g]) => !!g);

/** 往上找最近的家具类型（finalizeFurniture 写在 group 上），用于给网格起名 */
function typeOf(node){
  for (let p = node; p; p = p.parent){
    if (p.userData?.type) return p.userData.type;
    if (p === archUp || p === furnG) break;
  }
  return null;
}

/** 导出节点名：零件名（DSL）> 家具类型 > 场景自带名 > 大类 + 序号 */
function meshName(o, label, index){
  const type = typeOf(o);
  if (o.userData.part) return type ? `${type}.${o.userData.part}` : o.userData.part;
  return o.name || type || `${label}_${index}`;
}

function collectModelMeshes(){
  const out = [];
  for (const [root, label] of modelRoots()){
    let n = 0;
    root.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);   // 世界矩阵烘进顶点
      const pos = geo.attributes.position, nrm = geo.attributes.normal;
      if (!pos?.count){ geo.dispose(); return; }
      /* 名字优先级：零件名（DSL）> 家具类型 > 场景里自带的名字 > 大类 + 序号。
       * 一堆都叫 mesh 的 OBJ 在大纲里没法用，导出就该带语义。 */
      out.push({
        name: meshName(o, label, ++n),
        positions: Array.from(pos.array),
        normals: nrm ? Array.from(nrm.array) : null,
        indices: geo.index ? Array.from(geo.index.array) : null,
        material: o.material,                // 只有 GLB 用得上，OBJ / STL 忽略
      });
      geo.dispose();                         // 只是临时副本，别把它留在显存里
    });
  }
  return out;
}

/** 导出前的体量统计，菜单里先告诉用户多大，再让他点 */
const modelStats = () => meshStats(collectModelMeshes());

/**
 * 生成模型文件（不触发下载，交给调用方处理，便于自动化测试）。
 * @param {'glb'|'obj'|'stl'} format
 * @returns {Promise<{blob:Blob, name:string, stats:object}>}
 */
async function modelFile(format = 'glb'){
  const fmt = MODEL_FORMATS.find(f => f.id === String(format).toLowerCase());
  if (!fmt) throw new Error(`unsupported format: ${format}`);
  if (!inited || !scene || !active) throw new Error(tr('3D 场景还没准备好，先切到 3D 再导出', '3D scene is not ready — switch to 3D first'));
  scene.updateMatrixWorld(true);
  const base = tr('户型装修方案', 'floor-plan-design') + '-3D';
  /* 三种格式共用一次收集：网格 40 万顶点，重复收集一遍要多花一两秒 */
  const meshes = collectModelMeshes();
  const stats = meshStats(meshes);

  if (fmt.id === 'glb'){
    const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
    /* 不能 Group.clone(true)：门的 pivot 挂在 userData 上，深拷贝会顺着引用
     * 走到循环结构（three 内部还要 JSON.stringify 一次 userData）。这里按收集
     * 结果重建：顶点已烘进世界坐标，材质原样复用。 */
    const root = new THREE.Group(); root.name = 'floorplan';
    for (const m of meshes){
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(m.positions, 3));
      if (m.normals) geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.normals, 3));
      if (m.indices) geo.setIndex(m.indices);
      const mesh = new THREE.Mesh(geo, m.material || new THREE.MeshStandardMaterial());
      mesh.name = m.name;
      root.add(mesh);
    }
    const data = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: false });
    root.traverse(o => o.isMesh && o.geometry?.dispose());   // 临时几何用完就放
    return { blob: new Blob([data], { type: fmt.mime }), name: `${base}.${fmt.ext}`, stats };
  }

  const blob = fmt.id === 'obj'
    ? new Blob([objFromMeshes(meshes, { title: base })], { type: fmt.mime })
    : new Blob([stlFromMeshes(meshes, { title: base })], { type: fmt.mime });
  return { blob, name: `${base}.${fmt.ext}`, stats };
}

function relang(){ syncWalkTexts(); if (inited) buildLabels(); }

/* 顶栏「出片」：这是第一屏唯一的炫耀入口。
 * 2D 下先切到 3D（setView 内部会 await 完整过渡），再进沉浸模式，一步到效果图。
 * 已经在沉浸模式时变成「退出」。 */
$('#quickShot')?.addEventListener('click', async () => {
  const api = window.FloorplanCore?.api;
  if (!api) return;
  if (opt.cine){ cinema(false); return; }
  if (!active){
    try { await api.setView('3d'); } catch { return; }
  }
  if (!active) return;
  cinema(true);
});

window.View3D = {
  enter, exit, relang,
  sync:() => sync(),
  shot, groundAt,
  /* 沉浸出片 / 机位 / 光线：编辑器与自动化都可调用 */
  cinema, shotTo, shot2x, setMood,
  /* 机位定格：返回 {dataUrl, info} 给「AI 效果对比台」当底图；不改变当前镜头 */
  capture, shotInfo, shotName, shotList,
  /* 材质：墙面漆（不进 state）/ 地板（进 state，可撤销） */
  setWall, setFloor, wallPresets: WALL_PRESETS, floorPresets: FLOOR_PRESETS,
  getMaterial: () => ({
    wall: opt.wall,
    floors: [...new Set(Object.values(state.rooms || {}).map(r => r?.mat).filter(Boolean))],
  }),
  /* 设备交互：双击 3D 里的电器、或浮条上的电源键，都走这里 */
  toggleDevice: fid => setDevice(fid),
  setDevice: (fid, on) => setDevice(fid, on),
  deviceState: fid => !!deviceOn.get(fid),
  isDevice: fid => {
    const g = furnG.children.find(o => o.userData.fid === fid);
    return !!(g && deviceOf(g.userData.type));
  },
  /* 场景里所有可交互设备：自动化与「设备清单」都用它，免得测试自己遍历 three 树 */
  devices: () => furnG.children.flatMap(o => {
    const spec = deviceOf(o.userData.type);
    return spec ? [{ id:o.userData.fid, type:o.userData.type, kind:spec.kind, on:!!deviceOn.get(o.userData.fid) }] : [];
  }),
  /* 部件当前状态快照：开关是否真的改到了材质上，一眼可查（比截图比对稳） */
  actorState: fid => {
    const g = furnG.children.find(o => o.userData.fid === fid);
    if (!g) return null;
    const out = [];
    g.traverse(o => {
      if (!o.isMesh || !o.userData.actor) return;
      const m = o.material;
      out.push({ kind:o.userData.actor, visible:o.visible,
                 emissiveIntensity:+(m.emissiveIntensity ?? 0).toFixed(3),
                 rotY:+o.rotation.y.toFixed(3), rotX:+o.rotation.x.toFixed(3) });
    });
    return out;
  },
  getMood:() => ({ mood:opt.mood, hour:opt.hour, night:opt.night, cine:opt.cine, shot:curShot }),
  sitResident, standResident, residentEyeView, startResidentWalk, stopResidentWalk,
  setResidentStyle(style){
    for (const key of ['shirt', 'skin', 'hair']) if (/^#[0-9a-f]{6}$/i.test(style[key])) residentStyle[key] = style[key];
    residentSignature = ''; syncResident();
  },
  residentState: () => ({ seatId: residentSeat, seated: !!residentSeat, eye: residentEye, walking: residentWalking, travelling: !!residentRoute, position: resident ? {x:resident.position.x,z:resident.position.z} : null, visible: !!resident?.visible }),
  /* 家具的世界坐标包围盒（米）：量「这件家具到底多大」用。
   * 参数化家具（dsl-*）的意义就在这里 —— 换个尺寸建出来的几何必须真的变了。
   * 自动化验证靠它，比截图比对稳得多（截图看不出 2.08m 还是 2.24m）。 */
  furnitureBox: fid => {
    const g = furnG.children.find(o => o.userData.fid === fid);
    if (!g) return null;
    g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(g);
    if (!Number.isFinite(bb.min.x)) return null;
    return {
      min: [bb.min.x, bb.min.y, bb.min.z],
      max: [bb.max.x, bb.max.y, bb.max.z],
      size: [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z],
    };
  },
  /* 诊断用：确认家具组是否真的立起来了（切 2D/3D 的动画状态机最容易在这里出错） */
  debug:() => ({ grow, furnGrow, furnCount:furnG.children.length, furnVisible:furnG.visible,
                 furnScaleY:furnG.scale.y, anim:!!anim, fly:!!fly, raf:!!raf, active, inited,
                 /* 灯光实测值：夜景发灰 / 正午发白时，先看这三项有没有按档位切过去 */
                 light:{ sun:+sun.intensity.toFixed(2), hemi:+hemi.intensity.toFixed(2),
                         fill:fill ? +fill.intensity.toFixed(2) : 0, exp:+renderer.toneMappingExposure.toFixed(2) } }),
  /* 屏幕坐标拾取：自动化测试用它确认「点得到哪件家具」，比截图猜坐标可靠 */
  pickAt:(x, y) => (active ? pick({clientX:x, clientY:y}) : null),
  /* 射线诊断：屏幕上某点最前面的到底是什么网格（发光异常 / 空白区域自查用） */
  probe:(x, y) => {
    if (!active) return null;
    const rc = new THREE.Raycaster();
    rc.setFromCamera(new THREE.Vector2(x/SW()*2 - 1, -(y/SH())*2 + 1), camera);
    const h = rc.intersectObjects(scene.children, true).find(i => i.object.isMesh);
    if (!h) return null;
    const m = h.object.material, one = Array.isArray(m) ? m[0] : m;
    return { name:h.object.name || h.object.type, room:h.object.userData.room, fid:h.object.userData.fid,
             mat:one?.type, color:one?.color?.getHexString?.(), emissive:one?.emissive?.getHexString?.(),
             emissiveIntensity:one?.emissiveIntensity, dist:+h.distance.toFixed(2) };
  },
  /* 模型导出（菜单「文件 → 导出 3D 模型」走这里）：返回 {blob,name,stats} */
  modelFile, modelStats, formats: MODEL_FORMATS,
  flyToRoom:id => active && !anim && flyToRoom(id),
  walking:() => active && opt.mode === 'walk',
  /* 切换户型：几何变了，缓存签名失效，需要整体重建（未进 3D 时下次进入自动重建） */
  reload(){ sigArch = sigFurn = sigLabels = ''; if (active) sync(true); },
  /* WebGL 是否可用。false 时编辑器会给出提示并留在 2D，而不是卡死。 */
  available:() => !failed && inited,
};

