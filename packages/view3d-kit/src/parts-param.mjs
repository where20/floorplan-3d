/* ============================================================
 *  core/parts-param.mjs — 零件程序的参数化（纯函数，零依赖）
 *
 *  为什么需要这一层：
 *    一份零件程序写死尺寸，就只能做出一件家具。
 *    而床有 1.8 / 1.5 / 1.2 m，沙发有三人 / 双人 / 单人，
 *    衣柜有 2.0 / 1.2 m —— 每种尺寸重写一遍 spec 是纯体力活，
 *    也是 LLM 写家具时最容易算错的地方（算错了还不知道）。
 *
 *  做法：spec 里允许写 '$w' / '$d' / '$h' 这样的表达式，
 *    摆放时按实际尺寸求值一次，得到一份「已定尺寸」的 spec。
 *    于是「床」只需要写一份，1.8 m 和 1.5 m 都是它的实例。
 *
 *  表达式语法（故意做得很窄，便于校验与推理）：
 *    数字        1800
 *    变量        $w  $d  $h，以及 spec.vars 里自定义的 $name
 *    算术        + - * / 与括号
 *    比较        < <= > >= == !=
 *    逻辑        && || !
 *    条件        cond ? a : b
 *    函数        min(a,b)  max(a,b)  abs(a)  floor(a)  ceil(a)
 *    例：'$w/2-40'、'$h*0.62'、'($w-120)/3'、'$w>1400 ? 2 : 1'、
 *        'max(60, $w-90)'
 *
 *  ⚠️ 不用 eval / new Function：spec 可能来自 LLM 或用户输入，
 *     求值必须限定在纯算术里，不能给逃逸的口子。
 *
 *  函数存在的理由：光靠算术写不出「尺寸不能小于某值」。
 *  沙发坐垫 '($w-2*$armW-40)/$seats-20' 在窄沙发（$w=500）下算出负数，
 *  而展开校验只认「必须 > 0」—— 要么报一个难以定位的错，
 *  要么模型变成负尺寸的鬼影。max(60, …) 一行就解决了。
 * ============================================================ */

/* ---------------- 词法 ---------------- */

/** 词法记号：数字 / $变量 / 标识符（函数名） / 运算符 / 括号 / 逗号 */
const TOKEN_RE = /(\$\w+|\d+(?:\.\d+)?|&&|\|\||[<>=!]=|[A-Za-z_]\w*|[<>+\-*/%()?:!,])/y;

/**
 * 词法：把表达式拆成记号。
 *
 * 逗号是唯一「有时合法有时非法」的分隔符：
 *   max(60, $w-90)  → 合法（函数实参分隔）
 *   $w,1            → 非法（那是在串两段表达式）
 * 所以逗号按「当前括号是不是函数调用的括号」来判，
 * 而不是一刀切地禁掉。
 */
function tokenize(src) {
  const out = [];
  let i = 0;
  /* 括号栈：'func' = 函数调用括号，'group' = 普通分组括号 */
  const stack = [];
  let pendingFunc = false;

  const peekNext = () => {
    let j = i;
    while (j < src.length && /\s/.test(src[j])) j++;
    return src[j];
  };

  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    TOKEN_RE.lastIndex = i;
    const m = TOKEN_RE.exec(src);
    if (!m) throw new Error(`表达式里有看不懂的字符：${src.slice(i, i + 12)}`);
    const tok = m[0];
    i = TOKEN_RE.lastIndex;

    if (tok === ',') {
      /* 只有在函数调用的括号里，逗号才是实参分隔符 */
      if (stack[stack.length - 1] !== 'func') {
        throw new Error(`表达式里的逗号是分隔符（只允许出现在函数实参里）：${src}`);
      }
      out.push(tok);
      continue;
    }
    if (tok === '(') {
      stack.push(pendingFunc ? 'func' : 'group');
      pendingFunc = false;
      out.push(tok);
      continue;
    }
    if (tok === ')') {
      stack.pop();
      out.push(tok);
      continue;
    }
    if (/^[A-Za-z_]\w*$/.test(tok)) {
      /* 裸标识符只能是函数名，且必须紧跟 '(' */
      if (peekNext() !== '(') {
        throw new Error(`表达式里有看不懂的记号：${tok}（只能用 ${Object.keys(FUNCS).join(' / ')} 函数）`);
      }
      pendingFunc = true;
      out.push(tok);
      continue;
    }
    out.push(tok);
  }
  if (pendingFunc) throw new Error('函数名后面缺少括号');
  return out;
}

/* 分号 / 引号等「串起来写多个表达式」的分隔符要明确拒绝，
 * 否则 '$w;1' 会被当成两段悄悄放过 —— 这里统一给一句人话。 */
const SEPARATOR_RE = /[;`'"\\]/;

/* ---------------- 语法（递归下降） ---------------- */

/**
 * 白名单函数：只给纯数学，不给任何能碰到宿主对象的东西。
 * 刻意**不提供** Math.max 这种带命名空间的形式 —— 带点号的调用
 * 一律拒绝（'Math.max(1,2)' 会报「看不懂的记号」）。
 */
const FUNCS = Object.freeze({
  min: (...a) => Math.min(...a),
  max: (...a) => Math.max(...a),
  abs: a => Math.abs(a),
  floor: a => Math.floor(a),
  ceil: a => Math.ceil(a),
  round: a => Math.round(a),
  /** 夹在 [lo, hi] 之间 —— 写「不能小于 60」时比 min/max 嵌套直观 */
  clamp: (v, lo, hi) => Math.min(Math.max(v, lo), hi),
});

/**
 * 优先级从低到高：
 *   ternary → logical-or → logical-and → comparison → additive → multiplicative → unary → primary
 * 条件右结合：a ? b : c ? d : e  ===  a ? b : (c ? d : e)
 */
function parse(tokens, scope) {
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = t => {
    if (tokens[pos] !== t) throw new Error(`表达式缺少 "${t}"`);
    pos++;
  };

  function primary() {
    const t = peek();
    if (t === undefined) throw new Error('表达式意外结束');
    if (t === '(') { pos++; const v = ternary(); eat(')'); return v; }
    if (/^\$/.test(t)) {
      pos++;
      const key = t.slice(1);
      if (!(key in scope)) throw new Error(`表达式里的变量 ${t} 没有定义`);
      return scope[key];
    }
    if (/^\d/.test(t)) { pos++; return Number(t); }
    /* 函数调用：min / max / clamp …（白名单外的名字直接报错） */
    if (/^[A-Za-z_]\w*$/.test(t)) {
      pos++;
      if (!(t in FUNCS)) throw new Error(`表达式里有不支持的函数：${t}（可用 ${Object.keys(FUNCS).join(' / ')}）`);
      if (tokens[pos] !== '(') throw new Error(`函数 ${t} 后面要跟括号`);
      pos++;
      const args = [];
      if (tokens[pos] !== ')') {
        args.push(ternary());
        while (tokens[pos] === ',') { pos++; args.push(ternary()); }
      }
      eat(')');
      try { return FUNCS[t](...args); }
      catch (err) { throw new Error(`函数 ${t} 调用出错：${err.message}`); }
    }
    throw new Error(`表达式里有看不懂的记号：${t}`);
  }

  function unary() {
    const t = peek();
    if (t === '-') { pos++; return -unary(); }
    if (t === '+') { pos++; return unary(); }
    if (t === '!') { pos++; return !unary(); }
    return primary();
  }

  function multiplicative() {
    let v = unary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = tokens[pos++];
      const r = unary();
      if ((op === '/' || op === '%') && r === 0) throw new Error('表达式里除以 0');
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  }

  function additive() {
    let v = multiplicative();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[pos++];
      const r = multiplicative();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }

  function comparison() {
    const l = additive();
    const t = peek();
    if (t === '<' || t === '>' || t === '<=' || t === '>=' || t === '==' || t === '!=') {
      pos++;
      const r = additive();
      switch (t) {
        case '<': return l < r;
        case '>': return l > r;
        case '<=': return l <= r;
        case '>=': return l >= r;
        case '==': return l === r;
        default: return l !== r;
      }
    }
    return l;
  }

  function logicalAnd() {
    let v = comparison();
    while (peek() === '&&') { pos++; v = comparison() && v; }
    return v;
  }

  function logicalOr() {
    let v = logicalAnd();
    while (peek() === '||') { pos++; v = logicalAnd() || v; }
    return v;
  }

  function ternary() {
    const cond = logicalOr();
    if (peek() !== '?') return cond;
    pos++;
    const a = ternary();
    eat(':');
    const b = ternary();
    return cond ? a : b;
  }

  const value = ternary();
  if (pos !== tokens.length) throw new Error(`表达式尾部有多余内容：${tokens.slice(pos).join(' ')}`);
  return value;
}

/* ---------------- 求值入口 ---------------- */

/**
 * 求值一个算术 / 布尔表达式。
 * @param {string} src 表达式源码
 * @param {object} [scope] 变量表（$name → 值）
 * @returns {number|boolean}
 */
export function evalExpr(src, scope = {}) {
  if (typeof src !== 'string') throw new Error('表达式必须是字符串');
  if (SEPARATOR_RE.test(src)) {
    throw new Error(`表达式里不能有分号、引号这类分隔符：${src}`);
  }
  const value = parse(tokenize(src), scope);
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error(`表达式求值不是有限数：${src}`);
  }
  return value;
}

/**
 * 求值「可能是表达式、也可能是字面量」的字段。
 * 只含 '$' 的字符串才当表达式 —— 材质名、profile 名这类纯文本不受影响。
 */
export function evalField(v, scope = {}) {
  if (typeof v !== 'string') return v;
  if (!v.includes('$')) return v;
  return evalExpr(v, scope);
}

/* ---------------- 求值作用域 ---------------- */

const num = (v, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

/** 变量表：$w / $d 来自摆放尺寸，$h 来自 spec.height，其余来自 spec.vars */
function buildScope(spec, vars) {
  const scope = {
    w: num(vars.w),
    d: num(vars.d),
    h: num(vars.h, num(spec?.height)),
  };
  /* spec.vars 里自定义的变量：后面的可以引用前面的 */
  for (const [k, v] of Object.entries(spec?.vars ?? {})) {
    if (k === 'w' || k === 'd' || k === 'h') continue;    // 这三个只能由外部尺寸决定
    scope[k] = typeof v === 'number' ? v : evalExpr(String(v), scope);
  }
  return scope;
}

/** spec.vars 求值后的结果（写回 spec，让「已定尺寸」的 spec 里不再有表达式） */
function resolveVars(spec, scope) {
  const out = {};
  for (const [k, v] of Object.entries(spec?.vars ?? {})) {
    if (k === 'w' || k === 'd' || k === 'h') continue;
    out[k] = typeof v === 'number' ? v : evalExpr(String(v), scope);
  }
  return out;
}

/* ---------------- 遍历替换 ---------------- */

const isExpr = v => typeof v === 'string' && v.includes('$');

/** 数值字段：数字原样，表达式求值成数字 */
function resolveNumber(v, scope) {
  if (typeof v === 'number') return v;
  if (!isExpr(v)) return v;
  const out = evalExpr(v, scope);
  if (typeof out !== 'number' || !Number.isFinite(out)) {
    throw new Error(`表达式「${v}」求值不是有限数（得到 ${out}）`);
  }
  return out;
}

const resolveVec = (arr, scope) => (Array.isArray(arr) ? arr.map(v => resolveNumber(v, scope)) : arr);

/** 向量字段里可能混着布尔（条件表达式），布尔必须转成 1 / 0 才能当坐标用 */
const toNum = v => (typeof v === 'boolean' ? (v ? 1 : 0) : v);

function resolvePart(part, scope) {
  if (!part || typeof part !== 'object') return part;
  const out = { ...part };

  /* 标量数值字段：r / r2 / h / t / radius / R / seg / count */
  for (const key of ['r', 'r2', 'h', 't', 'radius', 'R', 'seg', 'count']) {
    if (out[key] !== undefined) out[key] = resolveNumber(out[key], scope);
  }
  /* 向量字段：size / at / rot / a / b */
  for (const key of ['size', 'at', 'rot', 'a', 'b']) {
    if (Array.isArray(out[key])) out[key] = resolveVec(out[key], scope).map(toNum);
  }
  /* 旋转体轮廓：[[半径, 高度], …] */
  if (Array.isArray(out.profile)) {
    out.profile = out.profile.map(pair => (Array.isArray(pair) ? resolveVec(pair, scope).map(toNum) : pair));
  }
  /* 阵列：count 取整，step / radius 走表达式 */
  if (out.repeat && typeof out.repeat === 'object') {
    const rp = { ...out.repeat };
    if (rp.count !== undefined) rp.count = Math.max(1, Math.round(resolveNumber(rp.count, scope)));
    if (rp.radius !== undefined) rp.radius = resolveNumber(rp.radius, scope);
    if (Array.isArray(rp.step)) rp.step = resolveVec(rp.step, scope).map(toNum);
    out.repeat = rp;
  }
  /* 组：递归 */
  if (Array.isArray(out.parts)) out.parts = out.parts.map(p => resolvePart(p, scope));
  return out;
}

/**
 * 把一份带表达式的 spec 变成「定尺寸」的 spec。
 *
 * @param {object} spec   零件程序模板（可含 '$w' / '$d' / '$h' 表达式）
 * @param {object} [vars] { w, d, h } —— w/d 是实际摆放尺寸（毫米）
 * @returns {object} 深拷贝后的定尺寸 spec（原 spec 不被修改）
 */
export function parametrize(spec, vars = {}) {
  if (!spec || typeof spec !== 'object') return spec;
  if (!Array.isArray(spec.parts)) return { ...spec };
  const scope = buildScope(spec, vars);
  return {
    ...spec,
    vars: resolveVars(spec, scope),
    parts: spec.parts.map(p => resolvePart(p, scope)),
  };
}

/**
 * 这份 spec 是否用到了表达式（用来决定摆放时要不要传尺寸）。
 * 纯检查，不求值 —— 表达式写错了也要等到真正摆放时才报错。
 */
export function usesParams(spec) {
  const hit = v => {
    if (typeof v === 'string') return v.includes('$');
    if (Array.isArray(v)) return v.some(hit);
    if (v && typeof v === 'object') return Object.values(v).some(hit);
    return false;
  };
  return hit(spec?.parts) || hit(spec?.vars);
}

/** 供校验器识别：这是不是一个「待求值的表达式」 */
export const isExprField = v => typeof v === 'string' && v.includes('$');
