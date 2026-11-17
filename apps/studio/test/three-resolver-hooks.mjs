/* ============================================================
 *  test/three-resolver-hooks.mjs — loader hook（'three' → vendor/three/）
 *
 *  由 three-resolver.mjs 的 register() 挂上。
 *  只做两件事：把裸名 'three' 映射到仓库里的本地副本，
 *  以及 'three/addons/xxx' 映射到 examples/jsm/xxx。
 * ============================================================ */

import { pathToFileURL } from 'node:url';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const THREE_DIR = resolvePath(HERE, '../vendor/three');

export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'three') {
    return {
      url: pathToFileURL(resolvePath(THREE_DIR, 'three.module.js')).href,
      shortCircuit: true,
    };
  }
  if (specifier.startsWith('three/addons/')) {
    const rest = specifier.slice('three/addons/'.length);
    return {
      url: pathToFileURL(resolvePath(THREE_DIR, 'examples/jsm', rest)).href,
      shortCircuit: true,
    };
  }
  return nextResolve(specifier, context);
}
