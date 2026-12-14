/* ============================================================
 *  自动同步：工作台里的改动自动写回真实家庭
 *
 *  三条底线，各钉一条：
 *    - 默认关着（不然随手拖一下就把真的家改了）；
 *    - 只有当前打开的是导入的真实家庭时才推；
 *    - 拖动连着好几笔要合并成一次写回，别把家文件写花。
 * ============================================================ */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutoSync, readAutoSyncFlag, readAutoSyncPreference, writeAutoSyncFlag, AUTO_SYNC_KEY } from '../src/client/auto-sync.mjs';

/** 假定时器 + 假推送 */
function harness({ live = true, enabled = false } = {}) {
  const timers = new Map();
  const pushes = [];
  const statuses = [];
  let seq = 0;
  let isLive = live;

  const sync = createAutoSync({
    push: async (payload) => { pushes.push(payload); },
    getPlan: () => ({ id: 'live-home' }),
    getState: () => ({ furniture: [{ id: 'a' }] }),
    isLivePlan: () => isLive,
    setTimer: (fn, ms) => { const id = ++seq; timers.set(id, { fn, ms }); return id; },
    clearTimer: (id) => { timers.delete(id); },
    onStatus: (s) => statuses.push(s),
  });

  if (enabled) sync.enable();

  return {
    sync,
    pushes,
    statuses,
    /** 触发所有待办的定时器（模拟防抖时间到了） */
    async fire() {
      const list = [...timers.values()];
      timers.clear();
      for (const t of list) await t.fn();
    },
    pending: () => timers.size,
    setLive: (v) => { isLive = v; },
  };
}

/* ---------- 默认关 ---------- */

test('默认关着：改动不会推给看板', async () => {
  const h = harness({ enabled: false });
  h.sync.changed();
  assert.equal(h.pending(), 0, '不该排任何写回');
  await h.fire();
  assert.equal(h.pushes.length, 0);
  assert.equal(h.sync.enabled, false);
});

/* ---------- 开了才推 ---------- */

test('开了以后每次改动都会写回', async () => {
  const h = harness({ enabled: true });
  h.sync.changed();
  assert.equal(h.pending(), 1, '该排一次写回');
  await h.fire();
  assert.equal(h.pushes.length, 1);
  assert.deepEqual(h.pushes[0].state, { furniture: [{ id: 'a' }] });
});

test('关掉以后连排队的写回也取消', async () => {
  const h = harness({ enabled: true });
  h.sync.changed();
  assert.equal(h.pending(), 1);
  h.sync.disable();
  assert.equal(h.pending(), 0, '待办的写回要取消掉');
  await h.fire();
  assert.equal(h.pushes.length, 0);
});

/* ---------- 只有真家才推 ---------- */

test('当前不是导入的真实家庭时，不推（推了就覆盖真家）', async () => {
  const h = harness({ enabled: true, live: false });
  h.sync.changed();
  assert.equal(h.pending(), 0);
  await h.fire();
  assert.equal(h.pushes.length, 0);
  assert.equal(h.sync.status().live, false);
});

test('切回真实家庭后，又能推了', async () => {
  const h = harness({ enabled: true, live: false });
  h.setLive(true);
  h.sync.changed();
  await h.fire();
  assert.equal(h.pushes.length, 1);
});

/* ---------- 防抖 ---------- */

test('连着好几笔改动合并成一次写回', async () => {
  const h = harness({ enabled: true });
  h.sync.changed();
  h.sync.changed();
  h.sync.changed();
  assert.equal(h.pending(), 1, '后一笔要顶掉前一笔');
  await h.fire();
  assert.equal(h.pushes.length, 1, '只写回一次');
});

/* ---------- 出错 ---------- */

test('写回失败要把错误记下来（页面据此提示）', async () => {
  const broken = createAutoSync({
    push: async () => { throw new Error('家文件没了'); },
    getPlan: () => ({}), getState: () => ({}), isLivePlan: () => true,
  });
  broken.enable();
  await broken.flush();
  assert.match(broken.status().lastError, /家文件没了/);
});

/* ---------- 立刻推 ---------- */

test('flush 不等防抖，直接写回', async () => {
  const h = harness({ enabled: true });
  await h.sync.flush();
  assert.equal(h.pushes.length, 1);
  assert.equal(h.pending(), 0);
});

/* ---------- 开关记在本地 ---------- */

test('开关记在本地，刷新还在', () => {
  const map = new Map();
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
  assert.equal(readAutoSyncFlag(storage), false, '默认关');
  writeAutoSyncFlag(true, storage);
  assert.equal(map.get(AUTO_SYNC_KEY), '1');
  assert.equal(readAutoSyncFlag(storage), true);
  writeAutoSyncFlag(false, storage);
  assert.equal(readAutoSyncFlag(storage), false);
});

test('分得清「用户拨过开关」和「用户没拨过」', () => {
  const map = new Map();
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
  /* 没拨过时是 null —— 由「当前是不是真家」决定默认值 */
  assert.equal(readAutoSyncPreference(storage), null);
  writeAutoSyncFlag(true, storage);
  assert.equal(readAutoSyncPreference(storage), true);
  writeAutoSyncFlag(false, storage);
  assert.equal(readAutoSyncPreference(storage), false, '用户说了关，就得记住关');
  assert.equal(map.get(AUTO_SYNC_KEY), '0', '关也要写进本地，不能把键删掉（删了就变成「没拨过」）');
});
