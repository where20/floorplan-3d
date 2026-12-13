/* render/devices.mjs —— 可交互设备表：数据契约 + 与家具库 / 3D 模型的对应关系
 *
 * 这张表是「什么能点」的唯一来源。真正容易出错的不是动效，而是**登记了却摆不出来**：
 *   · 表里有、家具库里没有 → 用户根本放不下这件家电，交互是死代码
 *   · 家具库里有、scene3d 没有 case → 摆得出来但渲染成灰盒子，点了没反应
 * 两类都在这里静态拦住，不必等浏览器实测。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEVICES, isDevice, deviceOf, deviceTypes } from '../src/client/render/devices.mjs';
import { LIB } from '../../../packages/design-domain/src/plan/library.mjs';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const scene3d = readFileSync(resolve(ROOT, 'apps/studio/src/client/scene3d.js'), 'utf8');
/* 内建家具模型已提升为共享建模层：设备类型的建模 case 现在在那里，
 * 而 paintDevice 的动画分支仍在 scene3d.js 里。扫源码时两处都要算上。 */
const furniture = readFileSync(resolve(ROOT, 'packages/view3d-kit/src/furniture.mjs'), 'utf8');
const models = `${furniture}\n${scene3d}`;

/* paintDevice() 支持的动画分支。新增 kind 必须同时在 scene3d.js 里实现，
 * 否则开关会「状态变了但画面没动」—— 这种半死状态最难查。 */
const KINDS = ['screen', 'lamp', 'door', 'drum', 'flap', 'flame', 'faucet'];

const types = deviceTypes();

test('设备表结构完整：名称 / 英文名 / kind / 开 / 关 五件套齐全', () => {
  assert.ok(types.length >= 12, `设备太少（${types.length}），交互面撑不起「可玩」`);
  for (const t of types) {
    const d = DEVICES[t];
    assert.equal(typeof d.name, 'string', `${t} 缺中文名`);
    assert.equal(typeof d.en, 'string', `${t} 缺英文名`);
    assert.equal(typeof d.on, 'string', `${t} 缺开启文案`);
    assert.equal(typeof d.off, 'string', `${t} 缺关闭文案`);
    assert.ok(KINDS.includes(d.kind), `${t} 的 kind「${d.kind}」没有对应动画`);
    assert.notEqual(d.on, d.off, `${t} 开 / 关文案相同，toast 会看不出变化`);
  }
});

test('查询函数与表一致：isDevice / deviceOf / deviceTypes', () => {
  for (const t of types) {
    assert.equal(isDevice(t), true);
    assert.equal(deviceOf(t).name, DEVICES[t].name);
  }
  /* 原型链上的键不能被误判成设备（曾经 hasOwnProperty 漏写，'toString' 返回 true） */
  for (const bad of ['toString', 'constructor', '__proto__', 'bed', 'sofa', '', null, undefined]) {
    assert.equal(isDevice(bad), false, `${String(bad)} 不该被当成设备`);
    assert.equal(deviceOf(bad), null);
  }
});

test('每个设备类型都能在 2D 家具库里摆出来', () => {
  const placeable = new Set(LIB.flatMap(c => c.items.map(i => i[0])));
  const orphan = types.filter(t => !placeable.has(t));
  assert.deepEqual(orphan, [], `这些设备不在家具库，用户根本放不下：${orphan.join(', ')}`);
});

test('每个设备类型在 3D 里都有自己的模型分支（不能渲染成灰盒子）', () => {
  const missing = types.filter(t => !new RegExp(`case '${t}'`).test(models));
  assert.deepEqual(missing, [], `3D 建模缺这些类型的 case：${missing.join(', ')}`);
});

test('paintDevice 覆盖所有 kind，且每类都有可标记部件', () => {
  for (const k of KINDS) assert.match(scene3d, new RegExp(`case '${k}'`), `paintDevice 缺 ${k} 分支`);
  /* 部件标记是整套交互的钩子：没有 actor，开关就找不到要改谁。
   * 柜门标记写在 kit.mjs 的 fronts() 里，模型里的标记在 furniture.mjs 里，
   * 所以三份源码一起扫。 */
  const kit = readFileSync(resolve(ROOT, 'packages/view3d-kit/src/kit.mjs'), 'utf8');
  const marked = new Set([...`${models}\n${kit}`.matchAll(
    /actor\([^\n]*,\s*'([a-z]+)'\)|userData\.actor\s*=\s*'([a-z]+)'/g)].map(m => m[1] || m[2]));
  for (const need of ['lamp', 'screen', 'door', 'inner', 'drum', 'panel', 'flap', 'flame', 'water']) {
    assert.ok(marked.has(need), `没有任何部件被标成 '${need}'，对应 kind 永远是空转`);
  }
});

test('材质必须 clone 隔离，状态必须能恢复', () => {
  /* mat() 是全局缓存：不 clone，开一盏灯全屋同款一起亮。 */
  assert.match(scene3d, /o\.material\.clone\(\)/, 'prepareActors 没有 clone 材质');
  assert.match(scene3d, /userData\.base\s*=/, 'prepareActors 没记初始状态，关掉后无法还原');
  /* 改尺寸 / 撤销会重建家具，开着的设备必须重新点亮 */
  const buildFurn = scene3d.slice(scene3d.indexOf('function buildFurn()'));
  assert.match(buildFurn.slice(0, 4000), /restoreDevices\(\)/, 'buildFurn 没有恢复设备状态');
});
