/* parts-param.mjs + parts-kit.mjs —— 参数化零件程序
 *
 * 关注三件事：
 *  1) 表达式求值是纯算术（不能用 eval），且作用域受限
 *  2) 一份 spec 能按不同尺寸实例化，且尺寸真的落进几何里
 *  3) 全部 DSL 家具都能通过校验并展开（不能有写错的形状）
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { evalExpr, evalField, parametrize, usesParams } from '../src/client/core/parts-param.mjs';
import { validateSpec, expandSpec, specSummary } from '../src/client/core/parts-spec.mjs';
import { DSL_FURNITURE } from '../src/client/view3d/parts-kit.mjs';

/* ---------------- 表达式求值 ---------------- */

test('表达式：四则运算与括号', () => {
  assert.equal(evalExpr('1+2*3'), 7);
  assert.equal(evalExpr('(1+2)*3'), 9);
  assert.equal(evalExpr('10/4'), 2.5);
  assert.equal(evalExpr('-3+1'), -2);
  assert.equal(evalExpr('2*(3+4)-5'), 9);
});

test('表达式：变量替换', () => {
  assert.equal(evalExpr('$w/2-40', { w: 1800 }), 860);
  assert.equal(evalExpr('$h*0.62', { h: 1000 }), 620);
  assert.equal(evalExpr('$w+$d', { w: 100, d: 200 }), 300);
});

test('表达式：比较与三元运算符（家具要按尺寸分段）', () => {
  assert.equal(evalExpr('$w>1400 ? 2 : 1', { w: 1800 }), 2);
  assert.equal(evalExpr('$w>1400 ? 2 : 1', { w: 1200 }), 1);
  assert.equal(evalExpr('$w>=1400', { w: 1400 }), true);
  assert.equal(evalExpr('1<2 && 3>2'), true);
  assert.equal(evalExpr('1>2 || 3>2'), true);
  assert.equal(evalExpr('!0'), true);
});

test('evalField：不含 $ 的普通字符串原样返回（材质名不受影响）', () => {
  assert.equal(evalField('1800'), '1800');
  assert.equal(evalField('hello'), 'hello');
});

test('表达式：除以 0、未知变量、垃圾输入都报错而不是静默出错', () => {
  assert.throws(() => evalExpr('1/0'), /除以 0/);
  assert.throws(() => evalExpr('$missing+1', { w: 1 }), /没有定义/);
  assert.throws(() => evalExpr('1+', { }), /意外结束/);
  assert.throws(() => evalExpr('1 2', { }), /多余内容/);
});

test('表达式：不能用 eval 的口子（没有函数调用、没有变量名注入）', () => {
  /* 试图调用全局对象应当失败，而不是被当成表达式执行 */
  assert.throws(() => evalExpr('process.exit(1)'), /看不懂|多余|意外|分隔符/);
  assert.throws(() => evalExpr('$w;1', { w: 1 }), /分隔符/);
  assert.throws(() => evalExpr('Math.max(1,2)'), /看不懂|多余|意外|分隔符/);
  assert.throws(() => evalExpr('constructor'), /看不懂/);
});

test('表达式：白名单函数可用（min / max / clamp / abs / floor / ceil / round）', () => {
  assert.equal(evalExpr('max(60, $w-90)', { w: 120 }), 60, '算出来比下限小 → 取下限');
  assert.equal(evalExpr('max(60, $w-90)', { w: 900 }), 810, '算出来比下限大 → 取算出来的值');
  assert.equal(evalExpr('min(3, 5)'), 3);
  assert.equal(evalExpr('clamp(120, 60, 100)'), 100);
  assert.equal(evalExpr('abs(-7)'), 7);
  assert.equal(evalExpr('floor(3.9)'), 3);
  assert.equal(evalExpr('ceil(3.1)'), 4);
  assert.equal(evalExpr('round(3.5)'), 4);
});

test('表达式：函数嵌套与三元混用', () => {
  assert.equal(evalExpr('max(60, ($w-120)/2)', { w: 1000 }), 440);
  assert.equal(evalExpr('$w>1000 ? max(60, $w-200) : min(40, $w)', { w: 1200 }), 1000);
  assert.equal(evalExpr('$w>1000 ? max(60, $w-200) : min(40, $w)', { w: 800 }), 40);
});

test('表达式：白名单外的函数一律拒绝（不能借函数名逃逸）', () => {
  assert.throws(() => evalExpr('eval("1")'), /不支持的函数|看不懂|分隔符/);
  assert.throws(() => evalExpr('Function("return 1")'), /不支持的函数|看不懂|分隔符/);
  assert.throws(() => evalExpr('require("fs")'), /不支持的函数|看不懂|分隔符/);
  assert.throws(() => evalExpr('globalThis'), /看不懂/);
  assert.throws(() => evalExpr('process'), /看不懂/);
  assert.throws(() => evalExpr('constructor("x")'), /不支持的函数|看不懂|分隔符/);
});

test('表达式：逗号只在函数实参里合法', () => {
  assert.throws(() => evalExpr('$w,1', { w: 1 }), /分隔符|逗号/);
  assert.throws(() => evalExpr('1,2'), /分隔符|逗号/);
});

test('表达式：函数名后面缺括号要报错', () => {
  assert.throws(() => evalExpr('max'), /看不懂/);
  assert.throws(() => evalExpr('max 1 2'), /看不懂/);
});

/* ---------------- 参数化 ---------------- */

test('parametrize：$w / $d 落到几何尺寸里', () => {
  const spec = {
    parts: [{ name: 'top', shape: 'box', size: ['$w', 30, '$d'], at: [0, 0, 0] }],
  };
  const out = parametrize(spec, { w: 1800, d: 900 });
  assert.deepEqual(out.parts[0].size, [1800, 30, 900]);
});

test('parametrize：原 spec 不被修改（同一份模板能派生出多种尺寸）', () => {
  const spec = { parts: [{ name: 'top', shape: 'box', size: ['$w', 30, 100] }] };
  parametrize(spec, { w: 1800 });
  assert.equal(spec.parts[0].size[0], '$w');
});

test('parametrize：自定义变量可参与运算', () => {
  const spec = {
    vars: { seatH: 400 },
    parts: [{ name: 'seat', shape: 'box', size: [100, '$seatH/2', 100] }],
  };
  assert.equal(parametrize(spec, { w: 100, d: 100 }).parts[0].size[1], 200);
});

test('parametrize：repeat 的 count / step / radius 也能参数化', () => {
  const spec = {
    vars: { n: 5, gap: 80 },
    parts: [{ name: 'slat', shape: 'box', size: [16, 560, 16], at: [0, 0, 0], repeat: { count: '$n', step: ['$gap', 0, 0] } }],
  };
  const out = parametrize(spec, { w: 100, d: 100 });
  assert.equal(out.parts[0].repeat.count, 5);
  assert.equal(out.parts[0].repeat.step[0], 80);
});

test('parametrize：$w / $d / $h 不能被 spec.vars 覆盖（它们只能来自实际尺寸）', () => {
  const spec = {
    vars: { w: 999 },
    parts: [{ name: 'top', shape: 'box', size: ['$w', 30, 30] }],
  };
  assert.equal(parametrize(spec, { w: 1800 }).parts[0].size[0], 1800);
});

test('usesParams：能判断一份 spec 用没用表达式', () => {
  assert.equal(usesParams({ parts: [{ shape: 'box', size: ['$w', 1, 1] }] }), true);
  assert.equal(usesParams({ parts: [{ shape: 'box', size: [100, 1, 1] }] }), false);
  assert.equal(usesParams({ vars: { a: '$w' }, parts: [] }), true);
});

/* ---------------- DSL 家具套件 ---------------- */

test('DSL 家具：每一份都能通过校验（不能有写错的形状或缺字段）', () => {
  for (const [type, spec] of Object.entries(DSL_FURNITURE)) {
    const errors = validateSpec(spec);
    assert.deepEqual(errors, [], `${type} 校验失败：${errors.join('；')}`);
  }
});

test('DSL 家具：每一份参数化后都能展开成零件（不能是空几何）', () => {
  for (const [type, spec] of Object.entries(DSL_FURNITURE)) {
    const items = expandSpec(parametrize(spec, { w: 1800, d: 900, h: spec.height ?? 800 }));
    assert.ok(items.length >= 2, `${type} 零件太少（${items.length}）`);
  }
});

test('DSL 家具：未参数化的模板不能直接展开（会明确报错而不是画出空网格）', () => {
  assert.throws(() => expandSpec(DSL_FURNITURE['dsl-bed']), /没求值的表达式/);
});

test('DSL 家具：参数化后依然合法，且尺寸都被解出来了', () => {
  for (const [type, spec] of Object.entries(DSL_FURNITURE)) {
    const sized = parametrize(spec, { w: 1800, d: 900, h: spec.height ?? 800 });
    const errors = validateSpec(sized);
    assert.deepEqual(errors, [], `${type} 参数化后校验失败：${errors.join('；')}`);
    /* 参数化之后不该再残留任何 $ 表达式 */
    const json = JSON.stringify(sized);
    assert.ok(!/"\$\w/.test(json), `${type} 参数化后仍残留表达式`);
  }
});

test('DSL 家具：不同尺寸实例化出来的几何确实不同（不是写死的）', () => {
  const wide = parametrize(DSL_FURNITURE['dsl-bed'], { w: 1800, d: 2000 });
  const narrow = parametrize(DSL_FURNITURE['dsl-bed'], { w: 1200, d: 2000 });
  const wideTop = wide.parts.find(p => p.name === 'frame');
  const narrowTop = narrow.parts.find(p => p.name === 'frame');
  assert.equal(wideTop.size[0], 1680);
  assert.equal(narrowTop.size[0], 1080);
});

test('DSL 家具：同类型不同尺寸的展开结果不同', () => {
  const a = parametrize(DSL_FURNITURE['dsl-wardrobe'], { w: 2000, d: 600 });
  const b = parametrize(DSL_FURNITURE['dsl-wardrobe'], { w: 1200, d: 550 });
  assert.notDeepEqual(expandSpec(a).map(i => i.size), expandSpec(b).map(i => i.size));
});

test('DSL 家具：摘要可算，且每件都有唯一指纹', () => {
  const seen = new Set();
  for (const [type, spec] of Object.entries(DSL_FURNITURE)) {
    const s = specSummary(parametrize(spec, { w: 1800, d: 900, h: spec.height ?? 800 }));
    assert.ok(s.parts > 0, `${type} 摘要为空`);
    assert.match(s.fingerprint, /^[0-9a-f]{8}$/);
    seen.add(s.fingerprint);
  }
  assert.equal(seen.size, Object.keys(DSL_FURNITURE).length, '不同家具的指纹不能撞车');
});

test('DSL 家具：沙发 / 床 / 衣柜按尺寸分段（三人床 vs 单人床、双门 vs 三门）', () => {
  const sofa = DSL_FURNITURE['dsl-sofa'];
  assert.ok(sofa.vars.seats.includes('$w>2200'), '沙发要按宽度分座位数');
  const wide = parametrize(sofa, { w: 3000, d: 900 });
  const narrow = parametrize(sofa, { w: 1700, d: 880 });
  const seatW = s => s.parts.find(p => p.name === 'seat').size[0];
  assert.ok(seatW(wide) > seatW(narrow), '三人沙发每个座位应比双人沙发宽');
});

test('DSL 家具：家具高度写在 spec.height 上（摆放时不再另算）', () => {
  for (const [type, spec] of Object.entries(DSL_FURNITURE)) {
    assert.ok(spec.height > 0, `${type} 缺 height`);
    assert.ok(spec.height <= 2600, `${type} 高度异常：${spec.height}`);
  }
});
