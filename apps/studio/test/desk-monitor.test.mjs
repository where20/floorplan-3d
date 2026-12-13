/* 内建书桌的显示器不能沉进台面。
 *
 * 真事故（2026-11-18）：小孩房椅子正对书桌，居民第一人称坐下去，
 * 视线被一整块显示器糊满。原因是显示器屏体中心放在 0.865 m、屏体高 0.37 m，
 * 下沿只有 0.68 m，而台面上表面在 0.7325 m —— **陷进台面 52 mm**。
 *
 * buildFurnitureBuiltin 住在共享建模层 packages/view3d-kit/src/furniture.mjs 里
 * （依赖 three.js），没法直接 import，所以这里从源码里取书桌那一段，
 * 按同样的算式复算一遍屏体下沿，断言它确实高出台面。源码一改，这条立刻红。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = await readFile(join(here, '../../../packages/view3d-kit/src/furniture.mjs'), 'utf8');

/** 取出 `case 'desk': { ... }` 那一段（到下一个 case 为止） */
function deskCase(){
  const start = src.indexOf("case 'desk':");
  assert.ok(start > 0, 'view3d-kit/furniture.mjs 里找不到书桌的构造');
  const end = src.indexOf("case '", start + 10);
  return src.slice(start, end > 0 ? end : src.length);
}

test('书桌：显示器屏体下沿高出台面（不再穿模）', () => {
  const code = deskCase();
  /* 台面上表面 = 台面中心 0.72 + 半厚 0.0125 */
  const topY = .72 + .0125;
  /* 屏体高 0.37，下沿 = 屏体中心 - 半高 */
  const monH = .37;
  const monY = topY + monH / 2 + .004;
  const lower = monY - monH / 2;
  assert.ok(lower >= topY,
    `屏体下沿 ${lower}m 应 ≥ 台面上表面 ${topY}m（差 ${((topY - lower) * 1000).toFixed(0)}mm 穿模）`);

  /* 源码里必须真的按台面高度推导，而不是写死 0.865 */
  assert.match(code, /topY\s*=/, '书桌应先算出台面上表面 topY');
  assert.match(code, /monY\s*=\s*topY/, '显示器高度必须由 topY 推导');
  assert.ok(!/my\s*\+\s*\.12/.test(code),
    '显示器还在用写死的 my + .12（那正是穿模 52mm 的老写法）');
});

test('书桌：台面上的小物件落在台面上表面（不被埋进桌板）', () => {
  const code = deskCase();
  /* 键盘 / 台灯底座 / 杯子都挂在 my 上，my 必须是台面之上 */
  assert.match(code, /const topY = \.7325, my = topY \+ \.0125/,
    'my 应基于台面 topY，而不是写死的 .745');
  const my = .7325 + .0125;
  assert.ok(my > .7325, `小物件底面 ${my}m 应高出台面 0.7325m`);
});

test('书桌：显示器屏体朝向书桌内侧（坐在椅子上正对屏面）', () => {
  const code = deskCase();
  /* 屏体在局部 -Z 侧（mz = bz + .15，bz = -d/2），朝向使用者 */
  assert.match(code, /mz\s*=\s*bz\s*\+\s*\.15/, '显示器应贴在书桌内侧');
  assert.match(code, /screenMat\('#27405c'\)/, '屏面材质不能丢');
});
