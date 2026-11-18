import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultState,
  getPlan,
  fixState,
} from "../../../packages/design-domain/src/plan/index.mjs";
import {
  movePartition,
  updateOpening,
  addOpening,
  resolveArchitecture,
} from "../../../packages/design-domain/src/architecture.mjs";
import { findHomePath } from "../src/client/core/home-navigation.mjs";
const base = getPlan();

test("partition movement keeps door gaps and room boundaries aligned without mutating the original", () => {
  const state = defaultState();
  const index = base.WALLS.findIndex(
    (w) => w[0] === 4580 && w[1] === 0 && w[4] === "n",
  );
  const next = movePartition(base, state, "w" + index, -100),
    plan = resolveArchitecture(base, next);
  assert.equal(plan.WALLS[index][0], 4480);
  assert.equal(plan.DOORS[0].rect[0], 4480);
  assert.equal(plan.DOORS[0].h[0], 4480);
  assert.ok(
    plan.ROOMS.find((r) => r.id === "kid").poly.some((p) => p[0] === 4480),
  );
  assert.equal(base.WALLS[index][0], 4580);
  assert.equal(state.architecture, undefined);
  const restored = fixState(JSON.parse(JSON.stringify(next)));
  assert.deepEqual(resolveArchitecture(base, restored).WALLS, plan.WALLS);
  assert.throws(() => movePartition(base, state, "w0", 100), /非承重/);
});

test("moving a door fills its former opening and cuts the new wall gap", () => {
  const state = defaultState();
  const next = updateOpening(base, state, "DOORS", 0, {
    shift: -100,
    width: 800,
  });
  const plan = resolveArchitecture(base, next),
    door = plan.DOORS[0];
  assert.deepEqual(door.rect, [4580, 2300, 4820, 3100]);
  assert.equal(door.h[1], 3100);
  assert.equal(door.len, 800);
  assert.ok(
    plan.WALLS.some((w) => w[0] === 4580 && w[1] === 3100 && w[3] === 3280),
  );
  assert.ok(
    !plan.WALLS.some(
      (w) =>
        w[0] < door.rect[2] &&
        w[2] > door.rect[0] &&
        w[1] < door.rect[3] &&
        w[3] > door.rect[1],
    ),
  );
  assert.throws(
    () => updateOpening(base, state, "DOORS", 0, { shift: -5000 }),
    /超出/,
  );
});

test("new openings can be removed and demolished wall ids survive wall splitting", () => {
  const state = defaultState();
  state.demolished = ["w1"];
  const index = base.WALLS.findIndex(
    (w) => w[0] === 6600 && w[1] === 3370 && w[4] === "n",
  );
  const next = addOpening(base, state, "w" + index, "DOORS", 800),
    plan = resolveArchitecture(base, next);
  assert.equal(plan.DOORS.length, base.DOORS.length + 1);
  assert.deepEqual(plan.WALLS[+next.demolished[0].slice(1)], base.WALLS[1]);
  const removed = updateOpening(base, next, "DOORS", plan.DOORS.length - 1, {
    remove: true,
  });
  assert.equal(
    resolveArchitecture(base, removed).DOORS.length,
    base.DOORS.length,
  );
  assert.throws(() => addOpening(base, state, "w0", "WINS", 600), /非承重/);
});

test("resident path goes around furniture and cannot cut diagonally through walls", () => {
  const isOpen = (x, z) =>
    x >= 0 && x <= 3 && z >= 0 && z <= 3 && !(x > 0.8 && x < 1.4 && z < 2);
  const route = findHomePath({ x: 0.2, z: 0.2 }, { x: 2.5, z: 0.2 }, isOpen);
  assert.ok(route?.some((p) => p.z >= 2));
  assert.ok(route.every((p) => isOpen(p.x, p.z)));
  assert.equal(
    findHomePath(
      { x: 0, z: 0 },
      { x: 0.2, z: 0.2 },
      (x, z) => (x === 0 && z === 0) || (x === 0.2 && z === 0.2),
      { limit: 100 },
    ),
    null,
  );
});

test('layout variants retain the edited floorplan instead of restoring the original walls',async()=>{
  const {autoLayout}=await import('../../../packages/design-domain/src/play.mjs');
  const state=defaultState();
  const next=updateOpening(base,state,'DOORS',0,{shift:-100,width:800});
  const arranged=autoLayout(resolveArchitecture(base,next));
  assert.deepEqual(arranged.architecture,next.architecture);
});
