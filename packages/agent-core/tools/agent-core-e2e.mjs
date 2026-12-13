/* 端到端：AI 自动布置出来的户型 → 看板 3D 能不能画出来。
 *
 * 做法：把自动布置的结果写成一份户型，交给看板 demo 站点渲染，
 * 再用 tools/page_check.mjs 在真浏览器里看有没有控制台错误。
 *
 *   node tools/agent-core-e2e.mjs
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runDesignTool } from '../src/tools.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const DEMO = path.join(ROOT, 'apps', 'dashboard', 'public', 'plans', 'demo.json');
const SITE = path.join(ROOT, 'apps', 'dashboard', 'dist-demo');

const home = JSON.parse(fs.readFileSync(DEMO, 'utf8'));
const out = await runDesignTool('design_autolayout', {}, { home });

const site = path.join(os.tmpdir(), 'h3d-e2e-site');
fs.rmSync(site, { recursive: true, force: true });
fs.cpSync(SITE, site, { recursive: true });
fs.writeFileSync(path.join(site, 'plans', 'demo.json'), `${JSON.stringify(out.home, null, 2)}\n`, 'utf8');

console.log('户型已写到', path.join(site, 'plans', 'demo.json'));
console.log('家具', out.home.furniture.length, '件：', [...new Set(out.home.furniture.map(f => f.type))].join(', '));
console.log('站点目录', site);
console.log('PORT=7421');
