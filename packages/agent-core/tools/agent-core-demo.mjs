/* 用真实 demo 户型跑一遍全部设计工具 —— 夹具太规整，真实户型才是照妖镜。
 * node tools/agent-core-demo.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runDesignTool } from '../src/tools.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLAN = path.resolve(HERE, '..', '..', '..', 'apps', 'dashboard', 'public', 'plans', 'demo.json');
const home = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
const ctx = { home };

console.log('户型：', home.name, '| 房间', home.rooms.length, '| 家具', home.furniture.length,
  '| 灯', home.lights.length, '| 空调', home.acs.length);

for (const name of ['design_inspect', 'design_quote', 'design_schemes', 'design_styles']) {
  const out = await runDesignTool(name, {}, ctx);
  console.log(`\n=== ${name} ===`);
  console.log(out.text.split('\n').slice(0, 12).join('\n'));
}

const layout = await runDesignTool('design_autolayout', {}, ctx);
console.log('\n=== design_autolayout ===');
console.log(layout.text);
console.log('新户型：房间', layout.home.rooms.length, '家具', layout.home.furniture.length,
  '灯', layout.home.lights.length);
console.log('家具类型：', [...new Set(layout.home.furniture.map(f => f.type))].join(', '));

const fix = await runDesignTool('design_fix', {}, ctx);
console.log('\n=== design_fix ===');
console.log(fix.text);

const shot = await runDesignTool('design_shot_prompt', { shotId: 'whole' }, ctx);
console.log('\n=== design_shot_prompt (前 20 行) ===');
console.log(shot.data.prompt.split('\n').slice(0, 20).join('\n'));
