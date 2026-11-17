/* ============================================================
 *  core/parts-spec.mjs — 家具「零件程序」的纯函数层
 *
 *  设计参考 sand3d（shapes as short programs）：一件家具不写一段 three.js
 *  代码，而是写一份 JSON —— 几个有名字的零件 + 它们怎么摆。好处：
 *    1. 短：柜子的六个面 + 四个拉手，十几行就够，LLM 能整段写出来；
 *    2. 可读：零件有名字（top / leg / drawer），比一串 box(...) 好懂；
 *    3. 确定性：同一份 spec 永远展开成同一组零件（无随机、无状态）；
 *    4. 可测：本文件不 import three，Node 里直接单测展开结果。
 *
 *  坐标约定（与内建家具一致）：
 *    · 单位 mm，原点 = 家具中心底面，背面朝 -z
 *    · `at` 是零件的**底面中心**（圆柱 / 盒子按包围盒底部对齐）
 *    · `rot` 是角度（度），绕零件自身原点转
 *
 *  一份 spec：
 *    { version:1, material:'#c9a227', parts:[
 *        { name:'top',  shape:'box', size:[900,30,450], at:[0,720,0] },
 *        { name:'leg',  shape:'cyl', r:18, r2:12, h:720, at:[-380,0,-160], mirror:'xz' },
 *        { group:'drawer', at:[0,0,0], parts:[…] },
 *    ]}
 * ============================================================ */

export const PARTS_VERSION = 1;

/** 支持的零件形状（每个都对应 view3d/parts.mjs 里的一个构造分支） */
export const SHAPES = Object.freeze(['box', 'rbox', 'cyl', 'lathe', 'rod', 'blob', 'ring', 'shell']);

/* 参数化字段：值可以是数字，也可以是 '$w' 这类表达式（core/parts-param.mjs 求值）。
 * 模板在参数化之前也要能通过校验 —— 否则「一份 spec 多种尺寸」根本没法校验。 */
const isNumOrExpr = v => (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.includes('$'));
const isVecOrExpr = (v, n) => Array.isArray(v) && v.length === n && v.every(x => isNumOrExpr(x));
const isProfileOrExpr = v => Array.isArray(v) && v.length >= 2 && v.every(p => isVecOrExpr(p, 2));

/** 每个形状的必填参数：用于给 LLM / 用户一条明确的报错，而不是静默画出空网格 */
const REQUIRED = {
  box:   [['size', 'vec3']],
  rbox:  [['size', 'vec3']],
  cyl:   [['r', 'num'], ['h', 'num']],
  lathe: [['profile', 'profile']],
  rod:   [['a', 'vec3'], ['b', 'vec3'], ['r0', 'num']],
  blob:  [['r', 'radii']],
  ring:  [['R', 'num'], ['r', 'num']],
  shell: [['size', 'vec2'], ['h', 'num'], ['t', 'num']],
};

const isNum = v => typeof v === 'number' && Number.isFinite(v);
const isVec = (v, n) => Array.isArray(v) && v.length === n && v.every(isNum);
const isProfile = v => Array.isArray(v) && v.length >= 2 && v.every(p => isVec(p, 2));
const isRadii = v => isNum(v) || isVec(v, 3);

/* 校验用的类型判定：数字或表达式都算合法（模板阶段的 $w 还没求值） */
const TYPES = {
  vec3: v => isVec(v, 3) || isVecOrExpr(v, 3),
  vec2: v => isVec(v, 2) || isVecOrExpr(v, 2),
  num: v => isNum(v) || isNumOrExpr(v),
  profile: v => isProfile(v) || isProfileOrExpr(v),
  radii: v => isRadii(v) || isNumOrExpr(v) || isVecOrExpr(v, 3),
};

/**
 * 校验一份 spec，返回错误数组（空数组 = 合法）。
 * 只做结构校验，不含任何依赖；编辑器 / CLI / LLM 自检都用这一份。
 */
export function validateSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object') return ['spec 必须是一个对象'];

  const visit = (parts, path) => {
    if (!Array.isArray(parts) || !parts.length) {
      errors.push(`${path} 至少要有一个零件`);
      return;
    }
    parts.forEach((part, i) => {
      const at = `${path}[${i}]${part?.name ? ` (${part.name})` : ''}`;
      if (!part || typeof part !== 'object' || Array.isArray(part)) {
        errors.push(`${at} 不是对象`);
        return;
      }
      if (part.at !== undefined && !(isVec(part.at, 3) || isVecOrExpr(part.at, 3))) errors.push(`${at}.at 必须是 [x,y,z]`);
      if (part.rot !== undefined && !(isVec(part.rot, 3) || isVecOrExpr(part.rot, 3))) errors.push(`${at}.rot 必须是 [rx,ry,rz]（度）`);
      if (part.mirror !== undefined && !['x', 'z', 'xz'].includes(part.mirror)) {
        errors.push(`${at}.mirror 只能是 'x' | 'z' | 'xz'`);
      }
      if (part.repeat !== undefined) {
        const rp = part.repeat;
        const countOk = isNum(rp?.count) ? rp.count >= 1 : isNumOrExpr(rp?.count);
        if (!rp || typeof rp !== 'object' || !countOk) errors.push(`${at}.repeat.count 必须是 ≥1 的数`);
        else if (isNum(rp.radius)) { /* 圆周均布，无需 step */ }
        else if (!(isVec(rp.step ?? [0, 0, 0], 3) || isVecOrExpr(rp.step ?? [0, 0, 0], 3))) errors.push(`${at}.repeat.step 必须是 [dx,dy,dz]`);
      }

      // 组：递归
      if (Array.isArray(part.parts)) {
        visit(part.parts, `${at}.parts`);
        return;
      }
      if (!SHAPES.includes(part.shape)) {
        errors.push(`${at}.shape 必须是 ${SHAPES.join(' / ')} 之一（或给 part.parts 组成一个组）`);
        return;
      }
      for (const [key, kind] of REQUIRED[part.shape]) {
        if (!TYPES[kind](part[key])) errors.push(`${at}.${key} 缺失或类型不对（${kind}）`);
      }
      if (part.shape === 'box' || part.shape === 'rbox') {
        if (isVec(part.size, 3) && part.size.some(v => v <= 0)) errors.push(`${at}.size 必须都 > 0`);
      }
      if (part.shape === 'cyl' && isNum(part.h) && part.h <= 0) errors.push(`${at}.h 必须 > 0`);
      if (part.material !== undefined && typeof part.material !== 'string' && typeof part.material !== 'object') {
        errors.push(`${at}.material 必须是颜色字符串或材质对象`);
      }
    });
  };

  visit(spec.parts, 'parts');
  if (spec.version !== undefined && spec.version !== PARTS_VERSION) {
    errors.push(`spec.version 只支持 ${PARTS_VERSION}`);
  }
  return errors;
}

/** 稳定的 spec 指纹：用于缓存 / 去重 / 断言「同一份 spec 得到同一份几何」 */
export function fingerprint(spec) {
  const str = canonical(spec);
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33 ^ str.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/** 键名排序后的 JSON —— 保证 {a,b} 与 {b,a} 指纹相同 */
function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v);
}

/**
 * spec → 扁平的零件列表（单位仍是 mm，角度仍是度）。
 *
 * 展开规则：
 *   · 组（带 parts）只负责继承 at / rot / material，不产生几何；
 *   · repeat 复制：给了 step 就线性阵列，给了 radius 就绕 Y 轴均布；
 *   · mirror 把 at 的 x / z 取反各来一份（不做负缩放，避免导出时法线翻转）；
 *   · 顺序恒定：先本体，再 repeat，再 mirror —— 保证指纹之外的输出也可复现。
 *
 * ⚠️ spec 里若还有未求值的 '$' 表达式，这里会直接报错 ——
 *    几何层只认数字，表达式必须先经 core/parts-param.mjs 的 parametrize() 求值。
 */
export function expandSpec(spec) {
  const errors = validateSpec(spec);
  if (errors.length) throw new Error(errors.join('；'));
  const leftovers = findExprLeaves(spec);
  if (leftovers.length) {
    throw new Error(`还有没求值的表达式：${leftovers.slice(0, 5).join('、')}${leftovers.length > 5 ? ' …' : ''}（先跑 parametrize()）`);
  }
  const out = [];
  walk(spec.parts, { at: [0, 0, 0], rot: [0, 0, 0], material: spec.material ?? null }, out, '');
  return out;
}

/** 找出 spec 里还没求值的表达式（用于给出明确报错） */
function findExprLeaves(spec) {
  const out = [];
  const walkParts = parts => {
    for (const p of parts ?? []) {
      if (Array.isArray(p.parts)) { walkParts(p.parts); continue; }
      for (const key of ['size', 'at', 'rot', 'a', 'b']) {
        const v = p[key];
        if (Array.isArray(v)) {
          for (const x of v) if (typeof x === 'string' && x.includes('$')) out.push(`${p.name ?? '?'}.${key}=${x}`);
        }
      }
      for (const key of ['r', 'r2', 'h', 't', 'radius', 'R', 'seg', 'count']) {
        const v = p[key];
        if (typeof v === 'string' && v.includes('$')) out.push(`${p.name ?? '?'}.${key}=${v}`);
      }
      if (p.repeat && typeof p.repeat === 'object') {
        if (typeof p.repeat.count === 'string' && p.repeat.count.includes('$')) out.push(`${p.name ?? '?'}.repeat.count=${p.repeat.count}`);
        if (typeof p.repeat.radius === 'string' && p.repeat.radius.includes('$')) out.push(`${p.name ?? '?'}.repeat.radius=${p.repeat.radius}`);
        if (Array.isArray(p.repeat.step)) {
          for (const x of p.repeat.step) if (typeof x === 'string' && x.includes('$')) out.push(`${p.name ?? '?'}.repeat.step`);
        }
      }
    }
  };
  walkParts(spec?.parts);
  return out;
}

function walk(parts, inherited, out, prefix) {
  parts.forEach((part, i) => {
    const name = typeof part.name === 'string' && part.name ? part.name : `${prefix}p${i + 1}`;
    const at = add3(inherited.at, part.at ?? [0, 0, 0]);
    const rot = add3(inherited.rot, part.rot ?? [0, 0, 0]);
    const material = part.material ?? inherited.material;

    if (Array.isArray(part.parts)) {
      walk(part.parts, { at, rot, material }, out, `${name}.`);
      return;
    }

    const base = { at, rot, material };
    const spots = placements(part, at);
    for (const spot of spots) {
      out.push(leaf(part, name, { ...base, at: spot }));
    }
  });
}

/** 一个零件（含 repeat / mirror）落在哪些位置上。
 *  圆周阵列以 `at` 为圆心：at:[0,0,0] + radius:300 就是绕原点一圈。 */
function placements(part, at) {
  const list = [at];
  const rp = part.repeat;
  if (rp && isNum(rp.count) && rp.count > 1) {
    if (isNum(rp.radius)) {
      // 绕 Y 轴均布：第 0 个放在 +x 方向
      for (let k = 1; k < rp.count; k++) {
        const a = (Math.PI * 2 * k) / rp.count;
        list.push([at[0] + Math.cos(a) * rp.radius, at[1], at[2] + Math.sin(a) * rp.radius]);
      }
    } else {
      const step = rp.step ?? [0, 0, 0];
      for (let k = 1; k < rp.count; k++) list.push([at[0] + step[0] * k, at[1] + step[1] * k, at[2] + step[2] * k]);
    }
  }

  const mode = part.mirror;
  const cleaned = list.map(clean3);      // 三角函数会留下 3.6e-14 这种尾巴，抹掉才是确定性的
  if (!mode) return cleaned;
  const xs = mode.includes('x') ? [1, -1] : [1];
  const zs = mode.includes('z') ? [1, -1] : [1];
  const seen = new Set(), out = [];
  for (const p of cleaned) {
    for (const sx of xs) for (const sz of zs) {
      const q = clean3([p[0] * sx, p[1], p[2] * sz]);
      const key = q.join(',');
      if (seen.has(key)) continue;       // 在 x=0 / z=0 上的零件不会重复一份
      seen.add(key);
      out.push(q);
    }
  }
  return out;
}

const round3 = v => (Math.round(v * 1000) / 1000) || 0;   // 顺带把 -0 归一成 0
const clean3 = p => [round3(p[0]), round3(p[1]), round3(p[2])];

/** 把形状参数拍平成构建层用得上的字段（不含 three 依赖） */
function leaf(part, name, base) {
  const item = { name, shape: part.shape, at: base.at, rot: base.rot, material: base.material };
  switch (part.shape) {
    case 'box': case 'rbox':
      item.size = part.size; item.radius = part.radius ?? (part.shape === 'rbox' ? 8 : 0);
      break;
    case 'cyl':
      item.r = part.r; item.r2 = part.r2 ?? part.r; item.h = part.h; item.seg = part.seg ?? 28;
      break;
    case 'lathe':
      item.profile = part.profile; item.seg = part.seg ?? 40;
      break;
    case 'rod':
      item.a = part.a; item.b = part.b; item.r0 = part.r0; item.r1 = part.r1 ?? part.r0; item.seg = part.seg ?? 12;
      break;
    case 'blob':
      item.r = isNum(part.r) ? [part.r, part.r, part.r] : part.r; item.seg = part.seg ?? 24;
      break;
    case 'ring':
      item.R = part.R; item.r = part.r;
      break;
    case 'shell':
      item.size = part.size; item.h = part.h; item.t = part.t; item.radius = part.radius ?? 20;
      break;
  }
  return item;
}

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** 展开结果的摘要：文档 / 日志 / UI 提示用（不含几何，纯数字） */
export function specSummary(spec) {
  const items = expandSpec(spec);
  const shapes = {};
  for (const it of items) shapes[it.shape] = (shapes[it.shape] ?? 0) + 1;
  return { parts: items.length, shapes, fingerprint: fingerprint(spec), names: items.map(i => i.name) };
}
