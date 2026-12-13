import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wallsFromParts, openingLine, EXTERIOR_THICKNESS, INTERIOR_THICKNESS } from '../src/walls.mjs';

const ROOMS = [
  { id: 'living', x: 0, y: 0, w: 6000, d: 4000 },
  { id: 'bed', x: 0, y: 4000, w: 3000, d: 3000 },
  { id: 'study', x: 3000, y: 4000, w: 3000, d: 3000 },
];

const OPENINGS = [
  { type: 'door', from: [3000, 4000], to: [3900, 4000] },
  { type: 'door', from: [0, 4000], to: [900, 4000] },
  { type: 'window', from: [1500, 0], to: [3000, 0] },
  { type: 'open', from: [6000, 1000], to: [6000, 2500] },
];

test('外墙 200 / 内墙 100', () => {
  assert.equal(EXTERIOR_THICKNESS, 200);
  assert.equal(INTERIOR_THICKNESS, 100);
});

test('洞口落在哪条墙线上', () => {
  assert.deepEqual(openingLine(OPENINGS[0]), { axis: 'x', c: 4000, a: 3000, b: 3900 });
  assert.deepEqual(openingLine(OPENINGS[3]), { axis: 'z', c: 6000, a: 1000, b: 2500 });
  assert.equal(openingLine({ from: [0, 0], to: [100, 100] }), null);
});

test('由房间边界推出 12 段墙，洞口把墙打断', () => {
  const { walls, orphans } = wallsFromParts(ROOMS, OPENINGS);
  assert.deepEqual(orphans, []);
  assert.deepEqual(walls, [
    [-100, 0, 100, 4000, 'e'],
    [-100, 4000, 100, 7000, 'e'],
    [0, -100, 1500, 100, 'e'],
    [0, 6900, 3000, 7100, 'e'],
    [900, 3950, 3000, 4050, 'n'],
    [2950, 4000, 3050, 7000, 'n'],
    [3000, -100, 6000, 100, 'e'],
    [3000, 6900, 6000, 7100, 'e'],
    [3900, 3950, 6000, 4050, 'n'],
    [5900, 0, 6100, 1000, 'e'],
    [5900, 2500, 6100, 4000, 'e'],
    [5900, 4000, 6100, 7000, 'e'],
  ]);
});

test('每个洞口都找到自己的墙线，并带上墙厚', () => {
  const { openingWalls } = wallsFromParts(ROOMS, OPENINGS);
  assert.deepEqual(openingWalls[0], { axis: 'x', c: 4000, kind: 'n', thickness: 100 });
  assert.deepEqual(openingWalls[1], { axis: 'x', c: 4000, kind: 'n', thickness: 100 });
  assert.deepEqual(openingWalls[2], { axis: 'x', c: 0, kind: 'e', thickness: 200 });
  assert.deepEqual(openingWalls[3], { axis: 'z', c: 6000, kind: 'e', thickness: 200 });
});

test('不在任何墙线上的洞口会被单独报出来', () => {
  const { walls, openingWalls, orphans } = wallsFromParts(ROOMS, [
    ...OPENINGS,
    { type: 'door', from: [100, 100], to: [200, 100] },
  ]);
  assert.deepEqual(orphans, [4]);
  assert.equal(openingWalls[4], null);
  assert.equal(walls.length, 12);
});

test('L 形房间自己的折角不画墙', () => {
  /* 附属块带着主房间的 id —— 这是实时侧 partOf 的语义：
     附属块和主房间之间没有墙，它们是同一个房间的两块。 */
  const { walls } = wallsFromParts([
    { id: 'living', x: 0, y: 0, w: 6000, d: 4000 },
    { id: 'living', x: 6000, y: 0, w: 2000, d: 2000 },
  ], []);
  // 客厅右墙 0→2000 那段被同一个房间盖了两次 → 不是内墙
  const interior = walls.filter(w => w[4] === 'n');
  assert.deepEqual(interior, []);
});
