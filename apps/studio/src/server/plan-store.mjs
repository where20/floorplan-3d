import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { registerPlan, listPlans, getPlan } from '@floorplan/design-domain/plan';

/* 户型 JSON 仓库：启动时扫描 plansDir，把 *.json 注册进 design-domain 的 PLANS。
 *
 * 目的：新增一份户型不用改任何代码、不用发版——把 JSON 丢进 apps/studio/data/plans/ 即可。
 * JSON 结构与 packages/design-domain/src/plan/*.mjs 的导出字段完全一致：
 *   { meta:{id,name,subtitle,scale},
 *     WALLS:[[x0,y0,x1,y1,type]], WINS:[[...]], DOORS:[{...}], SLIDES:[{...}],
 *     ROOMS:[{id,name,poly,mat,at?,counted?}],
 *     DIM_CHAINS:[[horizontal,pos,start,segs]], ENTRY_MARK:{...}?, EXTENT:{x0,y0,x1,y1} }
 *
 * JSON 户型没有 JS 的默认布置工厂，defaultState() 会得到空家具列表；
 * 想带默认布置请在 JSON 里加 "defaultFurniture":[[type,name,cx,cy,w,d,rot,color], ...]。
 */

const REQUIRED = ['meta', 'WALLS', 'ROOMS', 'EXTENT'];
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** 基本结构校验：错了就抛，调用方负责兜住并跳过该文件 */
export function validatePlan(raw, filename = '<inline>') {
  const fail = msg => { throw new Error(`invalid plan ${filename}: ${msg}`); };
  if (!raw || typeof raw !== 'object') fail('not an object');
  for (const key of REQUIRED) if (!raw[key]) fail(`missing "${key}"`);

  const { meta } = raw;
  if (typeof meta.id !== 'string' || !/^[a-z0-9-]+$/i.test(meta.id)) fail('meta.id 必须是字母数字或短横线');
  if (typeof meta.name !== 'string' || !meta.name) fail('meta.name 必须是非空字符串');

  if (!Array.isArray(raw.WALLS) || !raw.WALLS.length) fail('WALLS 不能为空');
  raw.WALLS.forEach((w, i) => {
    if (!Array.isArray(w) || w.length < 5 || w.slice(0, 4).some(v => typeof v !== 'number'))
      fail(`WALLS[${i}] 应为 [x0,y0,x1,y1,type]`);
    if (!['b', 'e', 'n', 'low'].includes(w[4])) fail(`WALLS[${i}].type 只能是 b/e/n/low，实际 "${w[4]}"`);
  });

  if (!Array.isArray(raw.ROOMS) || !raw.ROOMS.length) fail('ROOMS 不能为空');
  const roomIds = new Set();
  const rooms = raw.ROOMS.map((r, i) => {
    if (typeof r.id !== 'string' || !r.id) fail(`ROOMS[${i}].id 必须是非空字符串`);
    if (roomIds.has(r.id)) fail(`ROOMS id 重复: ${r.id}`);
    roomIds.add(r.id);

    // 支持 poly（点数组）或 rect（[x0,y0,x1,y1]），两者都要校验成 poly
    const poly = Array.isArray(r.poly) && r.poly.length >= 3 ? r.poly
      : Array.isArray(r.rect) && r.rect.length === 4 ? rect(...r.rect)
      : fail(`ROOMS[${i}] 需要 poly（点数组）或 rect（[x0,y0,x1,y1]）`);
    poly.forEach(p => {
      if (!Array.isArray(p) || p.length !== 2 || p.some(v => typeof v !== 'number'))
        fail(`ROOMS[${i}].poly 点格式应为 [x,y]`);
    });
    if (!r.mat) fail(`ROOMS[${i}].mat 必须指定地面材料 id`);

    // 统一输出 poly，并丢弃原始 rect —— 下游（编辑器 / 3D / API 客户端）只认 poly。
    // 注意：即使已给 at 也必须走这里，否则 rect 型房间会带着 rect 漏到 API 响应里。
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    const center = [
      Math.round((Math.min(...xs) + Math.max(...xs)) / 2),
      Math.round((Math.min(...ys) + Math.max(...ys)) / 2),
    ];
    const { rect: _drop, ...rest } = r;
    return { ...rest, poly, at: r.at ?? center };
  });

  const { x0, y0, x1, y1 } = raw.EXTENT;
  if ([x0, y0, x1, y1].some(v => typeof v !== 'number')) fail('EXTENT 需要数值 x0/y0/x1/y1');
  if (x1 <= x0 || y1 <= y0) fail('EXTENT 的 x1>x0 且 y1>y0');

  if (raw.DOORS && !Array.isArray(raw.DOORS)) fail('DOORS 必须是数组');
  if (raw.SLIDES && !Array.isArray(raw.SLIDES)) fail('SLIDES 必须是数组');
  if (raw.WINS && !Array.isArray(raw.WINS)) fail('WINS 必须是数组');

  return {
    ...raw,
    WINS: raw.WINS ?? [],
    DOORS: raw.DOORS ?? [],
    SLIDES: raw.SLIDES ?? [],
    DIM_CHAINS: raw.DIM_CHAINS ?? [],
    ENTRY_MARK: raw.ENTRY_MARK ?? null,
    ROOMS: rooms,
  };
}

/** 扫描目录并注册。返回 { loaded:[], skipped:[{file,error}] } */
export async function loadPlansFromDir(plansDir) {
  const loaded = [];
  const skipped = [];
  let files;
  try {
    files = await readdir(plansDir);
  } catch {
    return { loaded, skipped };               // 目录不存在不算错误
  }

  for (const file of files.filter(f => f.endsWith('.json')).sort()) {
    try {
      const raw = JSON.parse(await readFile(join(plansDir, file), 'utf8'));
      const plan = validatePlan(raw, file);
      if (getPlan(plan.meta.id)) {           // 已被 .mjs 内置户型占用
        skipped.push({ file, error: `id "${plan.meta.id}" 与内置户型重复` });
        continue;
      }
      registerPlan(plan);
      loaded.push(plan.meta.id);
    } catch (error) {
      skipped.push({ file, error: error.message });
    }
  }
  return { loaded, skipped };
}

export { listPlans, getPlan };
