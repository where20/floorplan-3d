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
} from '@floorplan/view3d-kit/kit';
import { findHomePath } from './core/home-navigation.mjs';
import { getFurnitureType } from './core/plugin.mjs';
/* 房间机位挑选（纯函数）：见 core/room-camera.mjs 的说明 */
import { pickRoomEye, pickResidentCamera, pointInPoly as inPoly, ROOM_FOV } from '@floorplan/view3d-kit/room-camera';
/* 换色色板与 2D 属性面板共用一份，避免两边可选颜色不一致 */
import { FABRIC_SWATCHES as SWATCHES, sameHex as sameColor } from './render/color.mjs';
/* 可交互设备表：哪些家具能开、开了该动哪儿 */
import { deviceOf } from './render/devices.mjs';
/* 声明式家具：插件注册 { parts: spec } 时由 buildParts 生成，不必写 three 代码 */
import { buildParts, isPartsSpec } from '@floorplan/view3d-kit/parts';
/* 模型导出：OBJ / STL 的序列化是纯函数（可单测），这里只负责收集网格 */
import { objFromMeshes, stlFromMeshes, meshStats, MODEL_FORMATS } from '@floorplan/view3d-kit/mesh-export';
/* 内建家具模型已提升为共享建模层（view3d-kit/furniture）：家庭看板画的是同一批家具 */
import { buildFurnitureBuiltin } from '@floorplan/view3d-kit/furniture';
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

/* 房间人眼机位的挑选逻辑已经抽到 core/room-camera.mjs ——
 * 纯函数、可 Node 单测。之前这段逻辑写在这里，只能靠肉眼看截图发现
 * 「相机钻进床里」这类问题（子女房机位 gap = 0，画面是一整块床板）。 */
function roomEyePose(id){
  const r = planGeometry().ROOMS?.find(x => x.id === id);
  const picked = pickRoomEye(r, state.furniture, { aspect: SW()/Math.max(1, SH()) });
  if (!picked) return null;
  const [px, py] = picked.eye, [tx, ty] = picked.look;
  return pose(new THREE.Vector3(wx(tx), 1.15, wz(ty)), new THREE.Vector3(wx(px), picked.eyeH, wz(py)));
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
  /* 相机位置必须留在房间里：人一坐下往往贴着墙（小孩房的椅子离西墙 880mm，
   * 还正对着书桌），固定退 2m 会退到墙外 —— 画面被剖切墙的深色顶面糊成一块黑板。
   * pickResidentCamera 依次试前方 / 前左 / 前右 / 更近的前方 / 背后，
   * 挑第一个既在房间里、又不扎进家具的位置。 */
  const room = planGeometry().ROOMS?.find(r => r.poly && inPoly([resident.position.x * 1000 + OX, resident.position.z * 1000 + OY], r.poly));
  const picked = pickResidentCamera(
    [resident.position.x * 1000 + OX, resident.position.z * 1000 + OY],
    resident.rotation.y, room?.poly,
    { distance: 1600, height: 1.85, furniture: state.furniture },
  );
  const eye = new THREE.Vector3(wx(picked.eye[0]), picked.height, wz(picked.eye[1]));
  flyTo(pose(target, eye), 700);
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
    /* 家具的 fid / type 写在 group 上（finalizeFurniture），mesh 自己没有 ——
     * 不往上找父链的话探针永远只能报「某个 Mesh」，没法回答「这是哪件家具」。 */
    let fid = h.object.userData.fid ?? null, type = h.object.userData.type ?? null;
    for (let p = h.object; p && !fid; p = p.parent){
      fid = p.userData?.fid ?? null;
      type = type ?? p.userData?.type ?? null;
    }
    return { name:h.object.name || h.object.type, room:h.object.userData.room, fid, type,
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

