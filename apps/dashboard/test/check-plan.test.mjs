// Tests for the floor-plan checker (tools/check_plan.py), run from Node.
//
// The checker is the one place that knows the rules of a plan, so these tests drive the real
// thing: each case is a small hand-built plan (fixtures/plans.mjs), the Python checker is run
// over it, and what it reports is compared with what should be reported.
//
//   node --test test/check-plan.test.mjs          (or: npm test, from web/)
//
// The checker needs a Python 3 and a Node on PATH (it runs web/src/config.js to normalise the
// plan before it measures anything). Set PYTHON to pick a specific interpreter.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as plans from './fixtures/plans.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..'); // the repository
const CHECKER = join(ROOT, 'tools', 'check_plan.py');
const DEMO = join(ROOT, 'apps', 'dashboard', 'public', 'plans', 'demo.json');

/* ---------- the Python interpreter ---------- */

// The Store's "python3" stub on Windows exits 9009 and prints a prompt, so an interpreter is
// only accepted when it really reports a version.
function findPython() {
  const candidates = [];
  if (process.env.PYTHON) candidates.push([process.env.PYTHON]);
  if (process.platform === 'win32') candidates.push(['py', '-3'], ['python'], ['python3']);
  else candidates.push(['python3'], ['python']);
  for (const [cmd, ...args] of candidates) {
    const r = spawnSync(cmd, [...args, '--version'], { encoding: 'utf8' });
    if (r.status === 0 && /Python \d/.test(`${r.stdout || ''}${r.stderr || ''}`)) return [cmd, ...args];
  }
  return null;
}

const PYTHON = findPython();

/* ---------- a scratch folder for the plans under test ---------- */

let tmp = '';
/** The folder the plans are written to; made on first use. */
function scratch() {
  if (!tmp) {
    tmp = mkdtempSync(join(tmpdir(), 'house3d-plan-'));
    process.on('exit', () => { try { rmSync(tmp, { recursive: true, force: true }); } catch { /* gone */ } });
  }
  return tmp;
}

/* ---------- running the checker ---------- */

/**
 * Runs the checker over a plan and returns what it said.
 * `violations` are the lines it reports, `summary` the line it describes the plan with.
 */
function check(plan, { file } = {}) {
  const path = file || join(scratch(), `plan-${Math.random().toString(36).slice(2)}.json`);
  if (!file) writeFileSync(path, JSON.stringify(plan, null, 2), 'utf8');
  assert.ok(PYTHON, 'no Python 3 found (set PYTHON to the interpreter to use)');
  const r = spawnSync(PYTHON[0], [...PYTHON.slice(1), CHECKER, path], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  const out = `${r.stdout || ''}`.replace(/\r\n/g, '\n');
  assert.ok(!/Traceback \(most recent call last\)/.test(`${r.stderr || ''}`),
    `the checker crashed:\n${r.stderr}`);
  const lines = out.split('\n');
  return {
    status: r.status,
    stdout: out,
    stderr: r.stderr || '',
    violations: lines.filter((l) => /^\[[-\d]\] /.test(l)),
    summary: lines.find((l) => /: \d+ rooms, /.test(l)) || '',
    count: lines.find((l) => /^\d+ violation\(s\)$/.test(l)) || '',
  };
}

const toMatcher = (expected) =>
  expected instanceof RegExp ? expected : new RegExp(`^${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

/**
 * Asserts that the checker reported exactly these violations: every expectation matches a
 * report of its own, and there is no report left over.
 */
function expectViolations(plan, expected, { file } = {}) {
  const result = check(plan, { file });
  const left = new Set(result.violations.map((_, i) => i));
  for (const want of expected) {
    const rx = toMatcher(want);
    const hit = [...left].find((i) => rx.test(result.violations[i]));
    assert.ok(hit !== undefined,
      `expected a violation matching ${rx}\n--- the checker said ---\n${result.stdout}`);
    left.delete(hit);
  }
  assert.equal(left.size, 0,
    `unexpected violation(s):\n${[...left].map((i) => `  ${result.violations[i]}`).join('\n')}\n`
    + `--- the checker said ---\n${result.stdout}`);
  assert.equal(result.status, 1, 'a plan with violations must exit 1');
  return result;
}

/** Asserts that the checker is happy with a plan. */
function expectClean(plan, { file } = {}) {
  const result = check(plan, { file });
  assert.equal(result.violations.length, 0,
    `expected no violations, got:\n${result.violations.join('\n')}`);
  assert.equal(result.status, 0, 'a clean plan must exit 0');
  return result;
}

/* ---------- the tests ---------- */

describe('a plan with nothing wrong', () => {
  test('the bare flat passes', () => {
    expectClean(plans.base());
  });

  test('a bed with its headboard against the wall passes', () => {
    expectClean(plans.bedHeadboardAtWall());
  });

  test('a wall plate snapped onto its wall passes', () => {
    expectClean(plans.plateOnWall());
  });

  test('a rug under a coffee table passes', () => {
    expectClean(plans.rugUnderTable());
  });

  test('the bundled demo home passes', () => {
    expectClean(null, { file: DEMO });
  });

  test('the checker describes the plan it read', () => {
    const result = expectClean(plans.base());
    assert.match(result.summary, /: 1 rooms, 2 openings, 0 furniture, 1 devices, 0 climate, 1 scenes/);
    assert.equal(result.count, '0 violation(s)');
  });
});

describe('rule 1: where a piece may stand', () => {
  test('furniture outside every room is reported', () => {
    expectViolations(plans.furnitureOutside(), [
      '[1] furniture #1 coffeeTable @[10, 10]: its centre is in no room',
    ]);
  });

  test('furniture hanging over the edge of the room is reported', () => {
    expectViolations(plans.sticksOut(), [
      /^\[1\] furniture #1 coffeeTable @\[0\.2, 3\]: sticks out of living$/,
      /^\[1\] furniture #1 coffeeTable @\[0\.2, 3\]: -?[\d.]+ m from the exterior wall at x=0 \(needs 0\.06\)$/,
    ]);
  });

  test('furniture closer than 6 cm to a wall is reported', () => {
    expectViolations(plans.tooCloseToWall(), [
      /^\[1\] furniture #1 coffeeTable @\[0\.7, 3\]: [\d.]+ m from the exterior wall at x=0 \(needs 0\.06\)$/,
    ]);
  });

  test('a device outside its own room is reported', () => {
    expectViolations(plans.deviceOutsideRoom(), [
      '[1] light lamp (ceiling): pos [10, 10] is outside its room living',
    ]);
  });

  test('a wall plate with no wall near it is reported', () => {
    expectViolations(plans.plateFloating(), [
      '[1] light sw (switch): not on a wall of living (over 0.6 m from one, so it floats)',
    ]);
  });

  test('a wall plate standing in a doorway is reported', () => {
    expectViolations(plans.plateInDoorway(), [
      '[1] light sw (switch): sits in a open gap',
    ]);
  });

  test('a wall plate hidden behind a wardrobe is reported', () => {
    expectViolations(plans.plateHidden(), [
      '[1] light sw (switch): hidden behind furniture #1 wardrobe @[0.4, 3]',
    ]);
  });

  test('an air conditioner off its wall is reported', () => {
    expectViolations(plans.acOffWall(), [
      '[1] ac ac1 (ac): pos [3, 3] is not on the north wall of living',
    ]);
  });

  test('an air conditioner in a doorway is reported', () => {
    expectViolations(plans.acInDoorway(), [
      '[1] ac ac1 (ac): hangs in a door gap',
    ]);
  });

  test('an air conditioner on a low interior wall is reported', () => {
    expectViolations(plans.acOnInteriorWall(), [
      '[1] ac ac1 (ac): at y 2.2 on an interior wall, which is drawn only 1.25 m tall',
    ]);
  });
});

describe('rule 2: what may overlap what', () => {
  test('two pieces of furniture in one place are reported', () => {
    expectViolations(plans.overlappingFurniture(), [
      /^\[2\] furniture #1 coffeeTable @\[3, 3\] overlaps furniture #2 coffeeTable @\[3\.6, 3\] by [\d.]+ m$/,
    ]);
  });

  test('a device standing in the sofa is reported', () => {
    expectViolations(plans.deviceOverFurniture(), [
      /^\[2\] light floorLamp \(floor\) overlaps furniture #1 sofa @\[3, 3\] by [\d.]+ m$/,
    ]);
  });

  test('a table lamp with nothing to stand on is reported', () => {
    expectViolations(plans.tableLampFloating(), [
      '[2] light tableLamp (table): should stand on furniture but has nothing under it',
    ]);
  });

  test('a table lamp hanging over the edge of the table is reported', () => {
    expectViolations(plans.tableLampOverEdge(), [
      '[2] light tableLamp (table): hangs over the edge of the coffeeTable it stands on',
    ]);
  });
});

describe('rule 3: what faces what, and what stands in the way', () => {
  test('a sofa with nothing to face is reported', () => {
    expectViolations(plans.sofaAlone(), [
      '[3] furniture #1 sofa @[3, 3]: no TV or coffee table in living to face',
    ]);
  });

  test('a sofa facing the wrong way is reported', () => {
    expectViolations(plans.sofaWrongWay(), [
      /^\[3\] furniture #1 sofa @\[3, 3\]: faces [\d]+ deg away from the nearest TV \/ coffee table$/,
    ]);
  });

  test('a bed with its headboard in the open is reported', () => {
    expectViolations(plans.bedHeadboardFree(), [
      '[3] furniture #1 bed @[1.5, 2.6]: headboard (-z side) is not against a wall',
    ]);
  });

  test('a desk with its back to no wall is reported', () => {
    expectViolations(plans.deskNotFacingRoom(), [
      '[3] furniture #1 desk @[3.5, 1.2]: does not face into the room (its back is not to the nearest wall)',
    ]);
  });

  test('a television pointing into the wall is reported', () => {
    expectViolations(plans.tvFacesWall(), [
      '[3] light tv (tv): faces the wall',
    ]);
  });

  test('a television not facing the sofa is reported', () => {
    expectViolations(plans.tvNotFacingSofa(), [
      '[3] light tv (tv): does not face the sofa',
    ]);
  });

  test('a speaker turned away from the television is reported', () => {
    expectViolations(plans.speakerTurnedAway(), [
      '[3] light speaker (speaker): turned away from the TV',
    ]);
  });

  test('a fridge in the doorway is reported', () => {
    expectViolations(plans.fridgeBlocksDoor(), [
      '[3] light fridge (fridge): within 0.7 m of door #1 [0, 4]-[0, 5] (living side)',
    ]);
  });
});

describe('rule 4: the shape of the home, and what it refers to', () => {
  test('a room with no way in is reported', () => {
    expectViolations(plans.roomsNotConnected(), [
      "[4] rooms not connected: [['kitchen'], ['living']]",
    ]);
  });

  test('a window in an interior wall is reported', () => {
    expectViolations(plans.windowOnInteriorWall(), [
      '[4] window #4 [7, 0.5]-[7, 1.5]: window on an interior wall',
    ]);
  });

  test('a door in the middle of the floor is reported', () => {
    expectViolations(plans.openingInsideRoom(), [
      '[4] door #3 [3, 2]-[3, 3]: runs through the middle of a room',
    ]);
  });

  test('a door on no wall at all is reported', () => {
    expectViolations(plans.openingNowhere(), [
      '[4] door #3 [8, 2]-[8, 3]: not on a wall of any room',
    ]);
  });

  test('a door across a T-junction is reported', () => {
    expectViolations(plans.openingSpansRooms(), [
      '[4] door #3 [1, 0]-[6, 0]: spans more than one pair of rooms',
    ]);
  });

  test('a plan the app itself refuses is reported', () => {
    expectViolations(plans.normalizeThrows(), [
      '[4] normalize() throws: Room "living" needs "rect": [x, z, width, depth]',
    ]);
  });

  test('a scene naming a light that does not exist is reported', () => {
    expectViolations(plans.sceneUnknownLight(), [
      '[4] scene cozy: unknown light ghost',
    ]);
  });

  test('a link that is not an entity id is reported', () => {
    expectViolations(plans.oddLink(), [
      "[4] lamp: odd link {'service': 'homeassistant', 'id': 'Not An Entity'}",
    ]);
  });

  test('a presence field that is not an entity id is reported', () => {
    expectViolations(plans.presenceNotEntity(), [
      '[4] radar: presence is not an entity id: my-sensor',
    ]);
  });

  test('a tall piece in front of a window is reported', () => {
    expectViolations(plans.tallInFrontOfWindow(), [
      /^\[4\] furniture #1 wardrobe @\[1\.75, 5\.6\]: [\d.]+ m tall, stands in front of window #2 \(sill 0\.85\)$/,
    ]);
  });

  test('a home on several floors is reported as out of reach', () => {
    expectViolations(plans.severalFloors(), [
      '[-] several floors: this checker handles one floor only',
    ]);
  });
});

describe('the command itself', () => {
  test('without a plan it explains itself and exits 2', () => {
    const r = spawnSync(PYTHON[0], [...PYTHON.slice(1), CHECKER], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 2);
    assert.match(r.stdout, /Usage:/);
  });

  test('a missing plan file is an error, not a crash', () => {
    const r = spawnSync(PYTHON[0], [...PYTHON.slice(1), CHECKER, join(scratch(), 'nope.json')],
      { cwd: ROOT, encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.ok(!/Traceback/.test(r.stderr), `the checker crashed:\n${r.stderr}`);
  });
});
