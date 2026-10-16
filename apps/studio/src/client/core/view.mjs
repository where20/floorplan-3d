/* 2D 视图变换：viewBox / 缩放 / 比例尺（纯计算，无 DOM）
 *
 * view = { x0, y0, s }：x0/y0 是 viewBox 左上角的平面坐标(mm)，s 是 CSS px per mm。
 * 渲染层负责把结果写进 svg；所有交互（滚轮 / 双指 / 拖拽 / 适应窗口）都走这几个函数。
 */

export const PX_MM = 25.4 / 96;                     // 1 CSS px = 0.2646 mm
export const SCALE_MIN = 0.012;
export const SCALE_MAX = 2;

export function createView(initialBounds, initial = { x0: 0, y0: 0, s: 0.06 }) {
  let bounds = initialBounds;
  const state = { ...initial };

  /** 在 (mx,my) 屏幕像素处缩放到目标比例 ns */
  function zoomAt(ns, mx, my) {
    const next = Math.max(SCALE_MIN, Math.min(SCALE_MAX, ns));
    const px = state.x0 + mx / state.s;
    const py = state.y0 + my / state.s;
    state.s = next;
    state.x0 = px - mx / next;
    state.y0 = py - my / next;
    return state;
  }

  const zoomCenter = (k, w, h) => zoomAt(state.s * k, w / 2, h / 2);

  /** 按图纸比例（如 60 = 1:60）缩放到视口中心 */
  const setRatio = (r, w, h) => zoomAt(1 / (r * PX_MM), w / 2, h / 2);

  /** 缩放并居中到 bounds（单位 mm） */
  function fit(bounds_, w, h) {
    const b = bounds_ ?? bounds;
    state.s = Math.min(w / b.w, h / b.h);
    state.x0 = b.x - (w / state.s - b.w) / 2;
    state.y0 = b.y - (h / state.s - b.h) / 2;
    return state;
  }

  /** 容器尺寸变化时保持视觉中心不动 */
  function reflow(w, h, lastW, lastH) {
    if (!lastW) return fit(bounds, w, h);
    state.x0 -= (w - lastW) / 2 / state.s;
    state.y0 -= (h - lastH) / 2 / state.s;
    return state;
  }

  const toWorld = (mx, my) => [state.x0 + mx / state.s, state.y0 + my / state.s];
  const toScreen = (wx, wy) => [(wx - state.x0) * state.s, (wy - state.y0) * state.s];

  /** 画图纸比例（1:N） */
  const ratio = () => Math.round(1 / (state.s * PX_MM));

  /** 比例尺选一个好看的整数档（mm） */
  function scaleBar() {
    const nice = [100, 200, 500, 1000, 2000, 5000].find(v => v * state.s >= 60) ?? 5000;
    return { mm: nice, px: nice * state.s, text: nice >= 1000 ? `${nice / 1000} m` : `${nice} mm` };
  }

  const viewBox = (w, h) => `${state.x0} ${state.y0} ${w / state.s} ${h / state.s}`;

  /** 切换户型后更新适应窗口的边界 */
  function setBounds(next){ bounds = next; }

  return { state, get: () => state, zoomAt, zoomCenter, setRatio, fit, reflow, toWorld, toScreen, ratio, scaleBar, viewBox, setBounds };
}
