/* ============================================================
 *  core/mesh-export.mjs — 3D 模型序列化（纯函数，不 import three）
 *
 *  输入是「已经烘好世界矩阵」的三角网格列表：
 *      { name, positions:[x,y,z,…], indices:[i,j,k,…] | null }
 *  浏览器侧由 scene3d.js 遍历场景收集，Node 侧可以用手写三角形直接单测。
 *
 *  为什么自己写而不直接用 three 的导出器：
 *    · OBJ / STL 只有几十行，纯函数就能覆盖，能进单测；
 *    · 单位固定为米、Y 轴朝上，和场景一致，不用额外换算；
 *    · GLB 结构复杂，仍然走 three 官方 GLTFExporter（浏览器内动态 import）。
 *
 *  OBJ：文本，1 单位 = 1 m，Y 轴朝上，带 o 分对象（Blender / SketchUp / 3ds Max 直接开）
 *  STL：二进制（80 字节头 + 三角面），任何切片软件都能读
 * ============================================================ */

/** 去掉多余小数位，避免 OBJ 里出现 0.30000000000000004 这种尾巴 */
const num = v => {
  const r = Math.round(v * 1e6) / 1e6;
  return Object.is(r, -0) ? 0 : r;
};

/** OBJ 的对象名不能有空格 / 换行 */
const safeName = (s, i) => String(s ?? '').trim().replace(/[\s#\\]+/g, '_').slice(0, 60) || `mesh_${i + 1}`;

/** 统一索引：没有 index 的网格就是「每三个顶点一个三角」 */
function trianglesOf(mesh) {
  const pos = mesh.positions;
  if (!pos || pos.length < 9) return null;
  const verts = pos.length / 3;
  const idx = mesh.indices && mesh.indices.length >= 3 ? mesh.indices : null;
  return { pos, verts, idx };
}

/** 统计：导出前的体量提示（菜单里显示「12 万三角面」比静默转圈友好） */
export function meshStats(meshes) {
  let verts = 0, tris = 0;
  for (const mesh of meshes) {
    const t = trianglesOf(mesh);
    if (!t) continue;
    verts += t.verts;
    /* 有索引按索引数算；没有索引时是「每 9 个 float 一个三角」（3 顶点 × 3 分量），
     * 写成 /3 会把三角面数放大三倍。 */
    tris += t.idx ? t.idx.length / 3 : Math.floor(pos3Count(t.pos) / 9);
  }
  return { meshes: meshes.length, vertices: verts, triangles: Math.round(tris) };
}

const pos3Count = pos => pos.length - (pos.length % 3);

/**
 * OBJ 文本。
 * 网格带法线时一并写出（`v` + `vn` + `f a//a`），Blender / SketchUp 打开就是平滑着色；
 * 没有法线就退回纯 `f a b c`，由软件自己算。
 * @param {Array} meshes
 * @param {{title?:string}} [opts]
 */
export function objFromMeshes(meshes, opts = {}) {
  const title = String(opts.title ?? 'floorplan');
  const lines = [
    `# ${title}`,
    '# 全屋平面图工坊 / Floorplan Studio',
    '# units: meters, Y axis up',
  ];
  let offset = 1;                                     // OBJ 的顶点索引从 1 开始，且跨对象连续

  for (const [i, mesh] of meshes.entries()) {
    const t = trianglesOf(mesh);
    if (!t) continue;
    const nrm = Array.isArray(mesh.normals) && mesh.normals.length === t.pos.length ? mesh.normals : null;
    lines.push(`o ${safeName(mesh.name, i)}`);
    for (let k = 0; k < t.verts * 3; k += 3) {
      lines.push(`v ${num(t.pos[k])} ${num(t.pos[k + 1])} ${num(t.pos[k + 2])}`);
    }
    if (nrm) {
      for (let k = 0; k < t.verts * 3; k += 3) {
        lines.push(`vn ${num(nrm[k])} ${num(nrm[k + 1])} ${num(nrm[k + 2])}`);
      }
    }
    if (t.idx) {
      for (let k = 0; k < t.idx.length; k += 3) {
        lines.push(`f ${face(offset + t.idx[k], nrm)} ${face(offset + t.idx[k + 1], nrm)} ${face(offset + t.idx[k + 2], nrm)}`);
      }
    } else {
      for (let k = 0; k < t.verts; k += 3) {
        lines.push(`f ${face(offset + k, nrm)} ${face(offset + k + 1, nrm)} ${face(offset + k + 2, nrm)}`);
      }
    }
    offset += t.verts;
  }
  return lines.join('\n') + '\n';
}

/** 每个顶点一个法线时用 `v//vn`，否则只给顶点索引 */
const face = (vIndex, nrm) => (nrm ? `${vIndex}//${vIndex}` : String(vIndex));

/**
 * 二进制 STL。返回 ArrayBuffer（浏览器里包成 Blob，Node 里可直接写盘）。
 * 三角形法线按右手定则现算：场景里的网格来自封闭实体，法线朝外。
 */
export function stlFromMeshes(meshes, opts = {}) {
  /* 头部固定 80 字节 —— 先编码再截字节，中文标题按字符截会写出超长 buffer */
  const header = new TextEncoder().encode(String(opts.title ?? 'floorplan-studio')).slice(0, 80);
  const tris = [];

  for (const mesh of meshes) {
    const t = trianglesOf(mesh);
    if (!t) continue;
    const count = t.idx ? t.idx.length - (t.idx.length % 3) : t.verts - (t.verts % 3);
    for (let k = 0; k < count; k += 3) {
      /* 索引是「第几个顶点」，positions 是拍平的 float 数组，必须 ×3 换算成偏移；
       * 没有索引时 k 本身就是顶点号，同样 ×3。写错会得到一堆错位的三角形。 */
      const a = t.idx ? t.idx[k] * 3 : k * 3;
      const b = t.idx ? t.idx[k + 1] * 3 : k * 3 + 3;
      const c = t.idx ? t.idx[k + 2] * 3 : k * 3 + 6;
      tris.push([
        t.pos[a], t.pos[a + 1], t.pos[a + 2],
        t.pos[b], t.pos[b + 1], t.pos[b + 2],
        t.pos[c], t.pos[c + 1], t.pos[c + 2],
      ]);
    }
  }

  const buf = new ArrayBuffer(84 + 50 * tris.length);
  const dv = new DataView(buf);
  new Uint8Array(buf, 0, 80).set(header, 0);                             // 80 字节头
  dv.setUint32(80, tris.length, true);

  let off = 84;
  for (const v of tris) {
    const n = normalOf(v);
    dv.setFloat32(off, n[0], true); dv.setFloat32(off + 4, n[1], true); dv.setFloat32(off + 8, n[2], true);
    for (let k = 0; k < 9; k++) dv.setFloat32(off + 12 + k * 4, v[k], true);
    dv.setUint16(off + 48, 0, true);                                    // 属性字节数
    off += 50;
  }
  return buf;
}

/** 三角面法线（单位向量；退化三角形返回 0 向量） */
function normalOf(v) {
  const ux = v[3] - v[0], uy = v[4] - v[1], uz = v[5] - v[2];
  const wx = v[6] - v[0], wy = v[7] - v[1], wz = v[8] - v[2];
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
  const len = Math.hypot(nx, ny, nz);
  return len > 1e-12 ? [nx / len, ny / len, nz / len] : [0, 0, 0];
}

/** 导出格式清单：菜单与文档共用一份，避免两边漂移 */
export const MODEL_FORMATS = Object.freeze([
  { id: 'glb', ext: 'glb', mime: 'model/gltf-binary', label: 'GLB', note: '材质 + 层级，浏览器 / 引擎通用' },
  { id: 'obj', ext: 'obj', mime: 'text/plain;charset=utf-8', label: 'OBJ', note: '通用网格，Blender / SketchUp 直接开' },
  { id: 'stl', ext: 'stl', mime: 'model/stl', label: 'STL', note: '实体三角面，切片 / 3D 打印' },
]);
