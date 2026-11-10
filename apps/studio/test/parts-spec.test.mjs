/* core/parts-spec.mjs —— 家具零件程序：校验 / 展开 / 指纹
 * 这些函数不依赖 three，所以在 Node 里直接跑，几何层的正确性由浏览器实测兜底。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSpec, expandSpec, fingerprint, specSummary, SHAPES, PARTS_VERSION } from '../src/client/core/parts-spec.mjs';

const table = {
  name: 'table',
  material: '#b98f66',
  parts: [
    { name: 'top', shape: 'box', size: [900, 30, 450], at: [0, 720, 0] },
    { name: 'leg', shape: 'cyl', r: 16, h: 720, at: [-380, 0, -160], mirror: 'xz' },
  ],
};

test('合法 spec 通过校验', () => {
  assert.deepEqual(validateSpec(table), []);
  assert.equal(validateSpec(table).length, 0);
});

test('常见错误都有明确的中文报错，而不是静默画出空网格', () => {
  assert.match(validateSpec(null)[0], /对象/);
  assert.match(validateSpec({ parts: [] })[0], /至少要有一个零件/);
  assert.match(validateSpec({ parts: [{ shape: 'sphere' }] })[0], /shape/);
  assert.match(validateSpec({ parts: [{ shape: 'box', size: [1, 2] }] })[0], /size/);
  assert.match(validateSpec({ parts: [{ shape: 'rod', a: [0, 0, 0], b: [1, 1, 1] }] })[0], /r0/);
  assert.match(validateSpec({ parts: [{ shape: 'box', size: [0, 10, 10] }] })[0], /> 0/);
  assert.match(validateSpec({ version: 99, parts: [{ shape: 'box', size: [1, 1, 1] }] })[0], /version/);
  assert.match(validateSpec({ parts: [{ shape: 'box', size: [1, 1, 1], mirror: 'y' }] })[0], /mirror/);
});

test('标注版本号等于当前版本', () => {
  assert.equal(PARTS_VERSION, 1);
  assert.equal(validateSpec({ version: 1, parts: [{ shape: 'box', size: [10, 10, 10] }] }).length, 0);
});

test('展开：mirror xz 把一条腿变成四条，且都落在对角线上', () => {
  const items = expandSpec(table);
  const legs = items.filter(i => i.name === 'leg');
  assert.equal(legs.length, 4);
  const spots = legs.map(l => l.at.slice(0, 3).join(',')).sort();
  assert.deepEqual(spots, ['-380,0,-160', '-380,0,160', '380,0,-160', '380,0,160']);
});

test('展开：repeat 线性阵列按 step 递增，顺序稳定', () => {
  const shelf = {
    parts: [{ name: 'board', shape: 'box', size: [800, 20, 300], at: [0, 12, 0], repeat: { count: 4, step: [0, 340, 0] } }],
  };
  const ys = expandSpec(shelf).map(i => i.at[1]);
  assert.deepEqual(ys, [12, 352, 692, 1032]);
});

test('展开：repeat 圆周均布绕 at 为圆心，第 0 个在 +x 方向', () => {
  const spots = expandSpec({
    parts: [{ name: 'leg', shape: 'cyl', r: 10, h: 500, at: [0, 0, 0], repeat: { count: 4, radius: 300 } }],
  }).map(i => i.at);
  assert.deepEqual(spots, [[0, 0, 0], [0, 0, 300], [-300, 0, 0], [0, 0, -300]]);
});

test('展开：圆周均布不留三角函数噪声（3.6e-14 这种尾巴会被抹平）', () => {
  const ys = expandSpec({
    parts: [{ name: 'leg', shape: 'cyl', r: 10, h: 500, at: [0, 0, 0], repeat: { count: 4, radius: 250 } }],
  }).map(i => i.at).flat();
  assert.ok(ys.every(Number.isInteger), `坐标应全是干净的整数，实际 ${ys.join(',')}`);
});

test('展开：组只继承位移与材质，不产生几何', () => {
  const items = expandSpec({
    material: '#111',
    parts: [
      { group: 'drawer', at: [0, 200, 0], material: '#222', parts: [{ name: 'front', shape: 'box', size: [400, 150, 18], at: [0, 0, 60] }] },
    ],
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].name, 'front');
  assert.deepEqual(items[0].at, [0, 200, 60]);
  assert.equal(items[0].material, '#222', '零件自己的材质优先于组');
});

test('展开：缺省文件名按位置生成，material 从 spec 继承', () => {
  const items = expandSpec({ material: '#abc', parts: [{ shape: 'box', size: [1, 1, 1] }] });
  assert.equal(items[0].name, 'p1');
  assert.equal(items[0].material, '#abc');
});

test('形状默认值被补齐（r2=r、rod 的 r1=r0、blob 的标量半径展开成三元组）', () => {
  const [cylPart] = expandSpec({ parts: [{ shape: 'cyl', r: 20, h: 100 }] });
  assert.equal(cylPart.r2, 20);
  const [rodPart] = expandSpec({ parts: [{ shape: 'rod', a: [0, 0, 0], b: [0, 100, 0], r0: 5 }] });
  assert.equal(rodPart.r1, 5);
  const [blobPart] = expandSpec({ parts: [{ shape: 'blob', r: 30 }] });
  assert.deepEqual(blobPart.r, [30, 30, 30]);
});

test('确定性：同一份 spec 两次展开完全一致', () => {
  assert.deepEqual(expandSpec(table), expandSpec(table));
});

test('指纹：键顺序无关，改尺寸就变', () => {
  const a = { parts: [{ shape: 'box', size: [1, 2, 3], at: [0, 0, 0] }] };
  const b = { parts: [{ at: [0, 0, 0], size: [1, 2, 3], shape: 'box' }] };
  const c = { parts: [{ shape: 'box', size: [1, 2, 4], at: [0, 0, 0] }] };
  assert.equal(fingerprint(a), fingerprint(b));
  assert.notEqual(fingerprint(a), fingerprint(c));
  assert.match(fingerprint(a), /^[0-9a-f]{8}$/);
});

test('摘要：零件数 / 形状分布 / 零件名', () => {
  const s = specSummary(table);
  assert.equal(s.parts, 5);
  assert.deepEqual(s.shapes, { box: 1, cyl: 4 });
  assert.deepEqual(s.names, ['top', 'leg', 'leg', 'leg', 'leg']);
  assert.equal(s.fingerprint, fingerprint(table));
});

test('SHAPES 与文档一致：八个基本形状', () => {
  assert.deepEqual([...SHAPES], ['box', 'rbox', 'cyl', 'lathe', 'rod', 'blob', 'ring', 'shell']);
});
