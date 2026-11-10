/* core/mesh-export.mjs —— OBJ / STL 序列化（纯函数）
 * 用两个三角形拼一把「尺子」，就能把顶点数、面索引偏移、STL 字节数全对上。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { objFromMeshes, stlFromMeshes, meshStats, MODEL_FORMATS } from '../src/client/core/mesh-export.mjs';

/** 一个正三角形（1 m 边长）+ 它翻转过来的第二个三角 */
const tri = (name, z = 0) => ({
  name,
  positions: [0, 0, z, 1, 0, z, 0, 1, z],
  indices: null,
});

const quad = {
  name: 'floor piece',
  positions: [0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1],
  indices: [0, 1, 2, 0, 2, 3],
};

test('OBJ：顶点 / 面齐全，索引跨对象连续，对象名里的空格被替换', () => {
  const obj = objFromMeshes([tri('a'), quad], { title: 'demo' });
  const lines = obj.split('\n');
  assert.equal(lines.filter(l => l.startsWith('v ')).length, 3 + 4);
  assert.equal(lines.filter(l => l.startsWith('f ')).length, 1 + 2);
  assert.ok(obj.includes('o a'));
  assert.ok(obj.includes('o floor_piece'), '空格必须换成下划线，否则 OBJ 解析会错位');
  assert.ok(obj.includes('# units: meters'), '单位要写在文件里，不然没人知道该按 m 还是 mm 缩');
  assert.equal(obj.split('\n').filter(l => l.startsWith('o ')).length, 2);
});

test('OBJ：第二个对象的索引从前面累计的顶点数继续', () => {
  const obj = objFromMeshes([tri('a'), quad]);
  const faces = obj.split('\n').filter(l => l.startsWith('f '));
  assert.equal(faces[0], 'f 1 2 3');
  assert.equal(faces[1], 'f 4 5 6', `第二个对象应从 4 开始，实际 ${faces[1]}`);
  assert.equal(faces[2], 'f 4 6 7');
});

test('OBJ：数字不带浮点尾巴，-0 归一成 0', () => {
  const obj = objFromMeshes([{ name: 'x', positions: [0.1 + 0.2, -0, 1 / 3, 1, 1, 1, 2, 2, 2] }]);
  assert.ok(obj.includes('v 0.3 0 0.333333'), obj.split('\n').find(l => l.startsWith('v ')));
});

test('OBJ：退化网格（顶点不足）被跳过，不产生空 o', () => {
  const obj = objFromMeshes([{ name: 'empty', positions: [1, 2, 3] }]);
  assert.equal(obj.split('\n').filter(l => l.startsWith('o ')).length, 0);
});

test('STL：字节数 = 84 + 50 × 三角面数', () => {
  const buf = stlFromMeshes([tri('a'), quad]);
  assert.equal(buf.byteLength, 84 + 50 * 3);
  const dv = new DataView(buf);
  assert.equal(dv.getUint32(80, true), 3, '头部第 80 字节是三角面数（小端）');
});

test('STL：第一个面的法线朝 +z（右手定则），顶点原样保留', () => {
  const dv = new DataView(stlFromMeshes([tri('a')]));
  const f = k => Math.round(dv.getFloat32(84 + k * 4, true) * 1000) / 1000;
  assert.deepEqual([f(0), f(1), f(2)], [0, 0, 1]);
  assert.deepEqual([f(3), f(4), f(5)], [0, 0, 0]);
  assert.deepEqual([f(9), f(10), f(11)], [0, 1, 0]);
});

test('STL：退化三角形法线置零而不是 NaN', () => {
  const dv = new DataView(stlFromMeshes([{ name: 'bad', positions: [0, 0, 0, 0, 0, 0, 0, 0, 0] }]));
  assert.deepEqual([dv.getFloat32(84, true), dv.getFloat32(88, true), dv.getFloat32(92, true)], [0, 0, 0]);
});

test('STL：文件头写进 80 字节里，不越界', () => {
  const buf = stlFromMeshes([tri('a')], { title: '户型装修方案-3D' });
  const header = new Uint8Array(buf, 0, 80);
  const text = new TextDecoder().decode(header).replace(/\0+$/, '');
  assert.equal(text, '户型装修方案-3D');
});

test('OBJ：带法线时写 vn 并用 v//vn 引用（Blender 打开是平滑着色）', () => {
  const mesh = { name: 'wall', positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], normals: [0, 0, 1, 0, 0, 1, 0, 0, 1] };
  const lines = objFromMeshes([mesh]).split('\n');
  assert.equal(lines.filter(l => l.startsWith('vn ')).length, 3);
  assert.deepEqual(lines.filter(l => l.startsWith('f ')), ['f 1//1 2//2 3//3']);
});

test('OBJ：法线数量对不上（脏数据）时退回纯顶点索引，不产出错位的 vn', () => {
  const mesh = { name: 'x', positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], normals: [0, 0, 1] };
  const lines = objFromMeshes([mesh]).split('\n');
  assert.equal(lines.filter(l => l.startsWith('vn ')).length, 0);
  assert.deepEqual(lines.filter(l => l.startsWith('f ')), ['f 1 2 3']);
});

test('STL：中文长标题按字节截断，不越界也不报错', () => {
  const title = '户型装修方案-3D-'.repeat(10);
  const buf = stlFromMeshes([tri('a')], { title });
  assert.equal(buf.byteLength, 134);
  const header = new TextDecoder().decode(new Uint8Array(buf, 0, 80));
  assert.ok(header.length > 0 && header.includes('户型'), header);
});

test('统计：网格数 / 顶点数 / 三角面数（有索引时按索引算）', () => {
  assert.deepEqual(meshStats([tri('a'), quad]), { meshes: 2, vertices: 7, triangles: 3 });
  assert.deepEqual(meshStats([{ name: 'x', positions: [] }]).triangles, 0);
});

test('格式清单与菜单共用一份（glb / obj / stl 各有 mime）', () => {
  assert.deepEqual(MODEL_FORMATS.map(f => f.id), ['glb', 'obj', 'stl']);
  assert.equal(MODEL_FORMATS.find(f => f.id === 'glb').mime, 'model/gltf-binary');
  for (const f of MODEL_FORMATS) assert.ok(f.ext && f.label && f.note);
});
