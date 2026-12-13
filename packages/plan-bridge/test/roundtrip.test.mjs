import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveToDesign } from '../src/live-to-design.mjs';
import { designToLive } from '../src/design-to-live.mjs';
import { LIVE, LIVE_L } from '../fixtures/live-plan.mjs';

const norm = plan => ({
  rooms: plan.ROOMS.map(r => ({ id: r.id, poly: r.poly, mat: r.mat })),
  walls: plan.WALLS,
  wins: plan.WINS,
  doors: plan.DOORS,
  slides: plan.SLIDES,
});

test('来回一趟，户型几何一模一样', () => {
  const first = liveToDesign(LIVE, { id: 'rt' });
  const back = designToLive({ plan: first.plan, state: first.state }, { base: LIVE });
  const second = liveToDesign(back.plan, { id: 'rt' });
  assert.deepEqual(norm(second.plan), norm(first.plan));
});

test('来回一趟，家具一模一样', () => {
  const first = liveToDesign(LIVE, { id: 'rt' });
  const back = designToLive({ plan: first.plan, state: first.state }, { base: LIVE });
  const second = liveToDesign(back.plan, { id: 'rt' });
  const strip = list => list.map(f => ({
    type: f.type, cx: f.cx, cy: f.cy, w: f.w, d: f.d, rot: f.rot, color: f.color,
  }));
  assert.deepEqual(strip(second.state.furniture), strip(first.state.furniture));
});

test('来回一趟，洞口还在原位', () => {
  const first = liveToDesign(LIVE, { id: 'rt' });
  const back = designToLive({ plan: first.plan, state: first.state }, { base: LIVE });
  const second = liveToDesign(back.plan, { id: 'rt' });
  const key = o => `${o.type}:${o.from}:${o.to}`;
  const a = back.plan.openings.map(key).sort();
  const b = LIVE.openings.map(o => key(o)).sort();
  assert.deepEqual(a, b);
});

test('L 形房间来回一趟还是 L 形', () => {
  const first = liveToDesign(LIVE_L, { id: 'rt-l' });
  const back = designToLive({ plan: first.plan, state: first.state }, { base: LIVE_L });
  const second = liveToDesign(back.plan, { id: 'rt-l' });
  assert.equal(second.plan.ROOMS.length, 2);
  assert.deepEqual(second.plan.ROOMS[0].poly, first.plan.ROOMS[0].poly);
});

test('L 形房间回到实时侧会拆成主房间 + 附属块', () => {
  const first = liveToDesign(LIVE_L, { id: 'rt-l' });
  const back = designToLive({ plan: first.plan, state: first.state }, { base: LIVE_L });
  const living = back.plan.rooms.filter(r => r.id === 'living' || r.partOf === 'living');
  assert.equal(living.length, 2, '一块主房间 + 一块附属块');
  assert.equal(living.filter(r => r.partOf).length, 1);
});
