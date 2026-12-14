/* ============================================================
 *  auto-sync.mjs — 改动自动同步到看板
 *
 *  「写回真实家庭」要人点一下是有道理的：工作台里随手拖一下沙发，
 *  就把真的家覆盖成你正在摆的样子，这种事不能默认发生。
 *
 *  开了这个开关之后就不一样了：每提交一次改动就自动写回，
 *  看板那边 0.4 秒内跟上 —— 相当于把工作台变成看板的实时编辑器。
 *
 *  两条底线：
 *    - **只有当前打开的是导入的真实家庭时才推**：推别的户型等于覆盖真家。
 *    - 默认值随「当前是不是真家」走：开着真家就默认开（那才是联动的意思），
 *      摆示例户型就默认关。用户手动拨过开关就以用户为准（记在本地）。
 *
 *  这个控制器不碰 DOM，方便单测。
 * ============================================================ */

/** 开关存在本地的哪个键 */
export const AUTO_SYNC_KEY = 'house3d:auto-sync:v1';

/** 读开关（默认关） */
export function readAutoSyncFlag(storage = globalThis.localStorage) {
  try { return storage?.getItem(AUTO_SYNC_KEY) === '1'; } catch { return false; }
}

/**
 * 读用户的**选择**：true=开、false=关、null=用户还没拨过（那由默认值决定）。
 * readAutoSyncFlag() 把「没拨过」和「关了」混成一回事，这里要分清。
 */
export function readAutoSyncPreference(storage = globalThis.localStorage) {
  try {
    const v = storage?.getItem(AUTO_SYNC_KEY);
    if (v === '1') return true;
    if (v === '0') return false;
    return null;
  } catch { return null; }
}

/** 存开关。
 *
 *  关也要写进去（存 '0'），不能把键删掉 —— 删掉就变成「用户没拨过」，
 *  下次打开又会按默认值自动开。用户明说了关，就得记住关。 */
export function writeAutoSyncFlag(on, storage = globalThis.localStorage) {
  try {
    if (on) storage?.setItem(AUTO_SYNC_KEY, '1');
    else storage?.setItem(AUTO_SYNC_KEY, '0');
  } catch { /* 隐私模式：存不住就只活这一页 */ }
  return Boolean(on);
}

/**
 * 自动同步控制器。
 *
 * @param push        async ({plan, state}) => void —— 真正写回的那一下
 * @param getPlan     () => 当前设计户型
 * @param getState    () => 当前布置
 * @param isLivePlan  () => boolean —— 当前是不是导入的真实家庭
 * @param delay       防抖毫秒（拖家具时会有连着好几笔，合并成一次写回）
 * @param onStatus    (status) => void —— 状态变化回调，页面用它显示「同步中 / 已同步」
 */
export function createAutoSync({
  push,
  getPlan,
  getState,
  isLivePlan,
  delay = 600,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
  onStatus = () => {},
} = {}) {
  let enabled = false;
  let timer = null;
  let running = false;
  let queued = false;
  let lastAt = 0;
  let lastError = null;

  const status = () => ({
    enabled,
    pending: timer !== null,
    running,
    lastAt,
    lastError,
    live: Boolean(isLivePlan?.()),
  });
  const report = () => onStatus(status());

  /** 排一次写回（防抖）。关着、或当前不是真家，就什么都不做。 */
  function changed() {
    if (!enabled) return;
    if (!isLivePlan?.()) { report(); return; }
    if (timer) clearTimer(timer);
    timer = setTimer(() => { timer = null; run(); }, delay);
    report();
  }

  async function run() {
    if (!enabled || !isLivePlan?.()) { report(); return; }
    if (running) { queued = true; return; }        // 上一次还没写完 → 结束后补一次
    running = true;
    report();
    try {
      await push({ plan: getPlan(), state: getState() });
      lastError = null;
      lastAt = Date.now();
    } catch (error) {
      lastError = error?.message || String(error);
    } finally {
      running = false;
      report();
      if (queued) { queued = false; changed(); }
    }
  }

  function enable() {
    enabled = true;
    report();
    return status();
  }
  function disable() {
    enabled = false;
    if (timer) clearTimer(timer);
    timer = null;
    report();
    return status();
  }

  return {
    status,
    get enabled() { return enabled; },
    enable,
    disable,
    toggle: () => (enabled ? disable() : enable()),
    changed,
    /** 立刻写回，不等防抖（关页面 / 手动点「写回」时用） */
    flush: run,
    /** 只重报一次状态（切换户型、导入家庭之后，状态文字要跟着变） */
    refresh: () => { report(); return status(); },
  };
}
