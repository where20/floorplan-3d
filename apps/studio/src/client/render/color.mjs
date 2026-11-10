/* 颜色工具（纯函数）：hex ↔ rgb / 明暗调整
 * shade(h, k<1) 变暗 / shade(h, k>1) 提亮，纯算 SVG 描边与图例渐层用。 */
export function hex2rgb(h){
  h = h.replace('#','');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function shade(h, k){
  const f = v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) * 2 : v * k)));
  return '#' + hex2rgb(h).map(v => f(v).toString(16).padStart(2, '0')).join('');
}

/* 家具换色的可选色板（2D 属性面板与 3D 浮动条共用）。
 * 取软装常用的中性色 + 一组点缀色：都是低饱和，随便点哪个都不会把
 * 一件布艺沙发变成荧光绿 —— 换色要"越换越好看"，不是"越换越花"。 */
export const FABRIC_SWATCHES = [
  '#f4efe5', '#d9c9ae', '#bda486', '#9aa89d', '#5f7a74',
  '#d8a48f', '#b5653a', '#8493a2', '#3d474f',
];

/** 两个颜色是否等价（忽略大小写与是否带 #） */
export const sameHex = (a, b) => String(a || '').toLowerCase().replace('#', '') === String(b || '').toLowerCase().replace('#', '');
