/* core/store.mjs —— 状态、历史、持久化、清空恢复
 * 这些是编辑器最关键也最容易回归的逻辑，全部在 Node 下直接跑，无需浏览器。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, STORE_KEY, PRECLEAR_KEY, HISTORY_LIMIT } from '../src/client/core/store.mjs';

/** 内存版 Web Storage */
function memStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    get size(){ return map.size; },
    raw: k => map.get(k) ?? null,
  };
}

const sample = n => Array.from({ length: n }, (_, i) => ({
  id: `f${i}`, type: 'bed', name: '双人床', cx: 1000 + i, cy: 1000, w: 1800, d: 2000, rot: 0, color: '#fff',
}));

const fresh = (local = memStorage(), session = memStorage()) => ({
  local, session,
  store: createStore({
    local, session,
    defaultState: () => ({ furniture: sample(3), rooms: {}, demolished: [], measures: [], planId: 'p' }),
    fixState: s => ({ demolished: [], measures: [], ...s }),
  }),
});

test('store 默认加载 defaultState（构造时不落盘，保留「首次访问」可辨识性）', () => {
  const { store, local } = fresh();
  assert.equal(store.get().furniture.length, 3);
  assert.equal(local.raw(STORE_KEY), null,
    '构造不写盘：recoverFromClear 靠 localStorage 是否为空区分「首次访问」与「曾清空过」');
  store.mutate(s => { s.furniture = sample(1); });
  assert.ok(local.raw(STORE_KEY), '一旦发生变更就要落盘');
});

test('store 从 localStorage 恢复上次布置', () => {
  const local = memStorage({ [STORE_KEY]: JSON.stringify({ furniture: sample(7) }) });
  const { store } = fresh(local);
  assert.equal(store.get().furniture.length, 7);
});

test('mutate 记入历史，undo / redo 正确往返', () => {
  const { store } = fresh();
  assert.equal(store.canUndo(), false);

  store.mutate(s => { s.furniture.push(...sample(1)); });
  assert.equal(store.get().furniture.length, 4);
  assert.equal(store.canUndo(), true);
  assert.equal(store.canRedo(), false);

  assert.equal(store.undo(), true);
  assert.equal(store.get().furniture.length, 3);
  assert.equal(store.canRedo(), true);

  assert.equal(store.redo(), true);
  assert.equal(store.get().furniture.length, 4);
  assert.equal(store.undo(), true);
  assert.equal(store.get().furniture.length, 3);
  assert.equal(store.undo(), false, '历史耗尽后 undo 返回 false');
});

test('历史栈上限 HISTORY_LIMIT，超出后丢弃最旧', () => {
  const { store } = fresh();
  for (let i = 0; i < HISTORY_LIMIT + 20; i++) store.mutate(s => { s.furniture = sample(1); });
  let steps = 0;
  while (store.canUndo() && steps < HISTORY_LIMIT + 50) { store.undo(); steps++; }
  assert.equal(steps, HISTORY_LIMIT, `历史应被裁剪到 ${HISTORY_LIMIT} 步，实际 ${steps}`);
});

test('清空家具：写入 preclear 快照，可跨刷新恢复', () => {
  const { store, session, local } = fresh();
  store.mutate(s => { s.furniture = sample(5); });
  session.raw(PRECLEAR_KEY) && assert.fail('清空前不应有 preclear');

  store.mutate(s => { s.furniture = []; });
  const snap = JSON.parse(session.raw(PRECLEAR_KEY));
  assert.equal(snap.furniture.length, 5, 'preclear 快照应保留清空前的 5 件');

  // 模拟关闭标签页后重新打开：sessionStorage 失效，localStorage 里是空数组
  const reopened = createStore({
    local: memStorage({ [STORE_KEY]: local.raw(STORE_KEY) }),
    session: memStorage(),
    defaultState: () => ({ furniture: sample(3), rooms: {}, demolished: [], measures: [] }),
    fixState: s => ({ demolished: [], measures: [], ...s }),
  });
  assert.equal(reopened.get().furniture.length, 0, '重开后确实是空的');

  // 第二级兜底：自动回落默认布置，绝不留空白页
  const outcome = reopened.recoverFromClear({ ask: () => assert.fail('无快照时不应询问') });
  assert.equal(outcome, 'restored-default');
  assert.equal(reopened.get().furniture.length, 3);
});

test('同会话内清空：询问恢复 preclear 快照', () => {
  const { store, session } = fresh();
  store.mutate(s => { s.furniture = sample(9); });
  store.mutate(s => { s.furniture = []; });

  const asked = [];
  const reopened = createStore({
    local: memStorage({ [STORE_KEY]: store.snapshot() }),
    session,
    defaultState: () => ({ furniture: sample(3), rooms: {}, demolished: [], measures: [] }),
    fixState: s => ({ demolished: [], measures: [], ...s }),
  });
  const outcome = reopened.recoverFromClear({ ask: msg => { asked.push(msg); return true; } });

  assert.equal(asked.length, 1, '应询问一次');
  assert.equal(outcome, 'restored-preclear');
  assert.equal(reopened.get().furniture.length, 9, '恢复的是清空前那 9 件');
  assert.equal(session.raw(PRECLEAR_KEY), null, '询问后快照必须清除，避免下次重复问');
});

test('用户拒绝恢复 preclear → 回落默认布置', () => {
  const { store, session } = fresh();
  store.mutate(s => { s.furniture = sample(4); });
  store.mutate(s => { s.furniture = []; });

  const reopened = createStore({
    local: memStorage({ [STORE_KEY]: store.snapshot() }),
    session,
    defaultState: () => ({ furniture: sample(3), rooms: {}, demolished: [], measures: [] }),
    fixState: s => ({ demolished: [], measures: [], ...s }),
  });
  const outcome = reopened.recoverFromClear({ ask: () => false });
  assert.equal(outcome, 'restored-default');
  assert.equal(reopened.get().furniture.length, 3, '取消恢复也要有内容，不能空白');
});

test('首次访问（localStorage 为空）不触发恢复', () => {
  const { store } = fresh();
  assert.equal(store.recoverFromClear({ ask: () => true }), 'untouched');
  assert.equal(store.get().furniture.length, 3, '默认布置应保持不变');
});

test('replace 走历史（可撤销），且深拷贝隔离外部引用', () => {
  const { store } = fresh();
  const next = { furniture: sample(6), rooms: { living: { name: '客厅', mat: 'wood' } } };
  store.replace(next);
  assert.equal(store.get().furniture.length, 6);

  next.furniture.push(sample(1)[0]);           // 改外部对象
  assert.equal(store.get().furniture.length, 6, 'store 内部不应被外部引用影响');

  store.undo();
  assert.equal(store.get().furniture.length, 3);
});

test('clearFurniture / reset', () => {
  const { store } = fresh();
  store.mutate(s => { s.furniture = sample(2); });
  store.clearFurniture();
  assert.equal(store.get().furniture.length, 0);
  store.undo();
  assert.equal(store.get().furniture.length, 2);

  store.reset();
  assert.equal(store.get().furniture.length, 3);
  assert.equal(store.canUndo(), false, 'reset 清空历史');
});

test('setPlan 换户型后用新默认布置，并丢掉旧 undo 栈', () => {
  const { store } = fresh();
  store.mutate(s => { s.furniture = sample(8); });
  assert.equal(store.canUndo(), true);

  store.setPlan({
    defaultState: () => ({ furniture: sample(1), rooms: {}, demolished: [], measures: [], planId: 'other' }),
    fixState: s => ({ demolished: [], measures: [], ...s }),
  });
  assert.equal(store.get().furniture.length, 1, '应换成新户型的默认布置');
  assert.equal(store.get().planId, 'other');
  assert.equal(store.canUndo(), false, '换户型后旧坐标系的历史无意义，应清空');
});

test('subscribe 收到状态变更通知', () => {
  const { store } = fresh();
  const seen = [];
  const off = store.subscribe(() => seen.push(store.get().furniture.length));
  store.mutate(s => { s.furniture = sample(5); });
  store.undo();
  off();
  store.mutate(s => { s.furniture = sample(2); });
  assert.deepEqual(seen, [5, 3], '退订后不再收到通知');
});

test('损坏的 localStorage 不会让应用崩掉', () => {
  for (const bad of ['{oops', 'null', '{"a":1}', '"string"', '[1,2]']) {
    const local = memStorage({ [STORE_KEY]: bad });
    const { store } = fresh(local);
    assert.equal(store.get().furniture.length, 3, `脏数据 ${bad} 应回落到默认布置`);
  }
});

test('无 Web Storage 环境（SSR / Node）也能跑', () => {
  const store = createStore({ local: null, session: null, planId: 'three-bedroom' });
  assert.ok(store.get().furniture.length > 0, '应拿到 domain 默认布置');
  store.mutate(s => { s.furniture = []; });
  assert.equal(store.get().furniture.length, 0);
  store.undo();
  assert.ok(store.get().furniture.length > 0);
});
