/* 编辑状态仓库：state + undo/redo + 持久化 + 清空恢复兜底。
 *
 * 这一层不碰 DOM，可直接在 Node 下单测。浏览器侧传入 localStorage/sessionStorage，
 * 服务端可传 null（纯内存）。
 *
 * 快照形状（向后兼容，缺字段会自动补齐）：
 *   { furniture:[{id,type,name,cx,cy,w,d,rot,color}], rooms:{[roomId]:{name,mat}},
 *     demolished:['w3',...], measures:[...], planId:'three-bedroom' }
 */

import { defaultState as domainDefaultState, fixState as domainFixState } from '@floorplan/design-domain/plan';

export const STORE_KEY = 'huxing-design-v1';
export const PRECLEAR_KEY = 'huxing-design-preclear';
export const HISTORY_LIMIT = 150;

const safeGet = (storage, key) => { try { return storage?.getItem(key) ?? null; } catch { return null; } };
const safeSet = (storage, key, value) => { try { storage?.setItem(key, value); return true; } catch { return false; } };
const safeRemove = (storage, key) => { try { storage?.removeItem(key); return true; } catch { return false; } };

export function createStore({
  local = globalThis.localStorage,
  session = globalThis.sessionStorage,
  planId = 'three-bedroom',
  defaultState = () => domainDefaultState(planId),
  fixState = snapshot => domainFixState(snapshot, planId),
  historyLimit = HISTORY_LIMIT,
} = {}) {
  let defaultState_ = defaultState;
  let fixState_ = fixState;
  let state = readPersisted() ?? defaultState_();
  const undoStack = [];
  const redoStack = [];
  const subscribers = new Set();

  /** 切换户型：换掉默认状态工厂与修复器，并用新户型重置当前布置 */
  function setPlan({ defaultState: ds, fixState: fs } = {}) {
    if (ds) defaultState_ = ds;
    if (fs) fixState_ = fs;
    return reset();
  }

  function readPersisted() {
    const raw = safeGet(local, STORE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed?.furniture) ? fixState_(parsed) : null;
    } catch { return null; }
  }

  const get = () => state;
  const snapshot = () => JSON.stringify(state);
  const subscribe = fn => { subscribers.add(fn); return () => subscribers.delete(fn); };
  const notify = () => { for (const fn of subscribers) fn(state); };

  function persist() { safeSet(local, STORE_KEY, snapshot()); }

  /** 推入历史并落盘；检测「家具从非空变为空」时把清空前快照写进 sessionStorage。 */
  function commit(before) {
    undoStack.push(before);
    if (undoStack.length > historyLimit) undoStack.shift();
    redoStack.length = 0;

    if (wasCleared(before, state)) safeSet(session, PRECLEAR_KEY, before);

    persist();
    notify();
  }

  const wasCleared = (before, after) => {
    try {
      const prev = JSON.parse(before);
      return Array.isArray(prev.furniture) && prev.furniture.length > 0
        && Array.isArray(after.furniture) && after.furniture.length === 0;
    } catch { return false; }
  };

  /** 所有状态变更的唯一入口：mutate(fn) → 记历史 → 落盘 → 通知 */
  function mutate(fn) {
    const before = snapshot();
    fn(state);
    commit(before);
  }

  /** 整份替换（云端项目 / 导入 JSON / 3D 侧回写） */
  function replace(next, { keepHistory = true } = {}) {
    const before = snapshot();
    state = fixState_(JSON.parse(JSON.stringify(next)));
    if (keepHistory) commit(before); else { persist(); notify(); }
    return state;
  }

  function undo() {
    if (!undoStack.length) return false;
    redoStack.push(snapshot());
    state = fixState_(JSON.parse(undoStack.pop()));
    persist();
    notify();
    return true;
  }

  function redo() {
    if (!redoStack.length) return false;
    undoStack.push(snapshot());
    state = fixState_(JSON.parse(redoStack.pop()));
    persist();
    notify();
    return true;
  }

  const canUndo = () => undoStack.length > 0;
  const canRedo = () => redoStack.length > 0;

  function clearFurniture() {
    mutate(s => { s.furniture = []; });
  }

  function reset() {
    state = defaultState_();
    undoStack.length = 0;
    redoStack.length = 0;
    persist();
    notify();
    return state;
  }

  /** 清空恢复兜底。两级：
   *   1) sessionStorage 还有 preclear 快照且当前为空 → 询问恢复（ask 可注入，便于测试/自定义 UI）
   *   2) 仍为空但 localStorage 存过盘 → 自动回落默认布置，绝不留空白页
   * 返回 'restored-preclear' | 'restored-default' | 'untouched' */
  function recoverFromClear({ ask = globalThis.confirm } = {}) {
    const isEmpty = () => Array.isArray(state.furniture) && state.furniture.length === 0;

    const raw = safeGet(session, PRECLEAR_KEY);
    if (raw) {
      try {
        const prev = JSON.parse(raw);
        const valid = Array.isArray(prev.furniture) && prev.furniture.length > 0;
        if (valid && isEmpty()) {
          const ok = ask
            ? ask('检测到你上次清空了布置，是否恢复清空前的方案？\n（点"取消"则改用默认布置，不会出现空白页）')
            : true;
          if (ok) {
            replace(prev, { keepHistory: false });
            undoStack.length = 0;
            redoStack.length = 0;
            safeRemove(session, PRECLEAR_KEY);
            return 'restored-preclear';
          }
        }
        safeRemove(session, PRECLEAR_KEY);
      } catch { safeRemove(session, PRECLEAR_KEY); }
      if (!isEmpty()) return 'untouched';
    }

    if (isEmpty() && safeGet(local, STORE_KEY) !== null) {
      reset();
      return 'restored-default';
    }
    return 'untouched';
  }

  return {
    get, snapshot, subscribe, mutate, commit, replace, undo, redo,
    canUndo, canRedo, persist, reset, clearFurniture, recoverFromClear, setPlan,
    defaultState: () => defaultState_(),
  };
}
