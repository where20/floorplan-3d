/* 扫描「件数写死」的残留。
 *
 * 判据不是「有两个名字带数字的零件」—— 婴儿床的前后两根栏杆
 * （rail-h / rail-h2）本来就是两个位置的固定件，不是「第 2 根同款」。
 *
 * 真正要抓的是这个：**声明了会随尺寸变化的件数变量，却不用
 * repeat.count 去控制它** —— 那样变量就是摆设。
 *   例：vars: { basins: '$w>1100 ? 2 : 1' }
 *       但零件写成 basin / basin2 两条固定的 → 变量形同虚设，
 *       单盆柜会凭空多出一个盆 + 一根龙头。
 */
import test from 'node:test';
import assert from 'node:assert';
import { parametrize } from '../src/client/core/parts-param.mjs';
import { expandSpec } from '../src/client/core/parts-spec.mjs';
import { DSL_FURNITURE, KIT_META, listKitFurniture } from '../src/client/view3d/parts-kit.mjs';

/** 尺寸网格：覆盖窄 / 常 / 宽，以及不同进深 */
const SIZES = [];
for (const w of [300, 400, 600, 900, 1200, 1600, 2000, 2400, 3000]) {
  for (const d of [300, 500, 800, 1200]) SIZES.push({ w, d });
}

function expandAt(type, w, d) {
  const spec = DSL_FURNITURE[type];
  const sized = parametrize(spec, { w, d, h: spec.height ?? 800 });
  return expandSpec(sized);
}

/** 收集 spec 里所有 repeat.count 里用到的变量名 */
function countVars(spec) {
  const out = new Set();
  const walk = parts => {
    for (const p of parts ?? []) {
      if (p.repeat?.count !== undefined && typeof p.repeat.count === 'string') {
        for (const m of p.repeat.count.matchAll(/\$(\w+)/g)) out.add(m[1]);
      }
      if (Array.isArray(p.parts)) walk(p.parts);
    }
  };
  walk(spec.parts);
  return out;
}

/** 收集 spec.vars 里「会随尺寸变」的变量（值是表达式而不是固定数字） */
function conditionalVars(spec) {
  return Object.entries(spec.vars ?? {})
    .filter(([, v]) => typeof v === 'string' && v.includes('$'))
    .map(([k]) => k);
}

/** 某个字段里是否引用了变量名 */
function mentions(v, name) {
  if (typeof v === 'string') return v.includes('$' + name);
  if (Array.isArray(v)) return v.some(x => mentions(x, name));
  if (v && typeof v === 'object') return Object.values(v).some(x => mentions(x, name));
  return false;
}

/**
 * 变量分两类：
 *   件数变量 —— 值是个整数（2 / 3），用来 repeat.count
 *   尺寸变量 —— 是个长度（宽度 / 位置），用来看尺寸的
 * 只有「像整数的」才是件数变量；像尺寸的不该要求它控制 repeat.count。
 */
function isCountLike(v) {
  if (typeof v === 'number') return Number.isInteger(v) && v >= 1 && v <= 8;
  if (typeof v !== 'string') return false;
  /* 表达式型：只看它是不是「纯数字常量」或「三元里两个分支都是小整数」 */
  const m = v.match(/^\$?[\w.]+\s*>\s*\d+\s*\?\s*(\d+)\s*:\s*(?:\(\$?[\w.]+\s*>\s*\d+\s*\?\s*(\d+)\s*:\s*)?(\d+)$/);
  if (!m) return false;
  return Number(m[1]) <= 8 && Number(m[2] ?? m[3]) <= 8;
}

test('件数扫描：条件变量必须真的控制件数（repeat.count）', () => {
  const bad = [];
  for (const item of listKitFurniture()) {
    const spec = DSL_FURNITURE[item.type];
    const used = countVars(spec);
    for (const v of conditionalVars(spec)) {
      if (used.has(v)) continue;                 // 已经用 repeat.count 控制了 ✓
      /* 尺寸型变量（控制宽度 / 位置）不算件数问题 */
      if (!isCountLike(spec.vars[v])) continue;
      bad.push(`${item.type}: 变量 ${v} 会随尺寸变，但没用 repeat.count 控制件数`);
    }
  }
  assert.deepEqual(bad, [], `写死件数的残留：\n${bad.join('\n')}`);
});

test('件数扫描：尺寸网格里每件都能展开，且没有负尺寸零件', () => {
  const bad = [];
  for (const item of listKitFurniture()) {
    for (const { w, d } of SIZES) {
      let items;
      try {
        items = expandAt(item.type, w, d);
      } catch (err) {
        bad.push(`${item.type} @${w}x${d} 展开失败：${err.message}`);
        continue;
      }
      for (const it of items) {
        /* 只查「尺寸类」字段：at / a / b 是位置，0 和负数都合法
           （比如床尾板在 +z、枕头在 -z 一侧）。 */
        for (const key of ['size', 'r', 'r2', 'h', 't']) {
          const v = it[key];
          if (v == null) continue;
          for (const x of (Array.isArray(v) ? v : [v])) {
            if (typeof x === 'number' && (!Number.isFinite(x) || x <= 0)) {
              bad.push(`${item.type} @${w}x${d} 的 ${it.name}.${key} 非法：${x}`);
            }
          }
        }
      }
    }
  }
  assert.deepEqual(bad.slice(0, 20), [], `尺寸网格里有问题：\n${bad.slice(0, 20).join('\n')}`);
});

test('件数扫描：同一件家具在尺寸变化时，件数确实会变', () => {
  const item = listKitFurniture().find(x => x.type === 'dsl-wardrobe');
  const count = w => expandAt('dsl-wardrobe', w, 600).filter(p => p.name === 'door').length;
  assert.equal(count(800), 1);
  assert.equal(count(1200), 2);
  assert.equal(count(2400), 3);
});

test('件数扫描：单盆浴室柜不会出现第二个盆', () => {
  const one = expandAt('dsl-vanity', 800, 500);
  assert.equal(one.filter(p => p.name === 'basin').length, 1, '单盆柜只该有一个盆');
  assert.equal(one.filter(p => p.name === 'tap').length, 1, '单盆柜只该有一根龙头');
  const two = expandAt('dsl-vanity', 1600, 500);
  assert.equal(two.filter(p => p.name === 'basin').length, 2, '双盆柜该有两个盆');
  assert.equal(two.filter(p => p.name === 'tap').length, 2, '双盆柜该有两根龙头');
});

test('件数扫描：双灶炉子不会出现第三个灶眼', () => {
  const two = expandAt('dsl-stove', 750, 450);
  assert.equal(two.filter(p => p.name === 'burner').length, 2);
  const four = expandAt('dsl-stove', 1200, 450);
  assert.equal(four.filter(p => p.name === 'burner').length, 4);
});

test('件数扫描：电视柜抽屉面按宽度分', () => {
  assert.equal(expandAt('dsl-tvstand', 1200, 400).filter(p => p.name === 'front').length, 2);
  assert.equal(expandAt('dsl-tvstand', 2400, 400).filter(p => p.name === 'front').length, 3);
});

test('件数扫描：橱柜地柜门与吊柜门数一致', () => {
  for (const w of [800, 1600, 2400]) {
    const items = expandAt('dsl-counter', w, 600);
    const lower = items.filter(p => p.name === 'door').length;
    const upper = items.filter(p => p.name === 'upper-door').length;
    assert.equal(lower, upper, `${w}mm 台面：地柜 ${lower} 扇 / 吊柜 ${upper} 扇`);
  }
});
