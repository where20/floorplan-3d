/* ============================================================
 *  test/three-resolver.mjs — 让 Node 测试能 import 裸名 'three'
 *
 *  浏览器端靠 index.html 的 importmap 把 'three' 指到 vendor/three/，
 *  Node 端没有 importmap，所以这里用一个 loader hook 做同样的映射。
 *
 *  为什么需要它：
 *    parts.mjs / kit.mjs 直接 import 'three'，而这些模块是 3D 构建的核心。
 *    没有这层映射，就没法在 Node 里跑真实几何的单测 ——
 *    于是「spec 展开对了但建出来的 mesh 是 NaN」这类问题只能等浏览器里发现。
 *
 *  用法（必须在任何 import 'three' 的模块之前调用）：
 *    import { registerThreeResolver } from './three-resolver.mjs';
 *    registerThreeResolver();
 * ============================================================ */

import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
/* apps/studio/vendor/three/ —— 仓库里唯一的 three 副本（不走 CDN） */
const THREE_DIR = resolve(HERE, '../vendor/three');

let registered = false;

/** 注册 'three' 与 'three/addons/' 的解析映射（幂等） */
export function registerThreeResolver() {
  if (registered) return;
  registered = true;
  register('./three-resolver-hooks.mjs', import.meta.url);
}

/** 直接给出 three 的模块 URL（给 import() 用） */
export function threeUrl() {
  return pathToFileURL(resolve(THREE_DIR, 'three.module.js')).href;
}

export { THREE_DIR };
