import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ProjectStore } from '../src/server/project-store.mjs';

const snapshot = () => ({ furniture: [{ id: 'chair-1' }], rooms: { living: { name: '客厅', mat: 'wood' } }, demolished: [], measures: [] });

test('project lifecycle persists snapshots and revisions', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'floorplan-store-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const store = await new ProjectStore(join(directory, 'projects.json')).init();

  const created = await store.create({ name: '  初稿  ', snapshot: snapshot(), challengeId: 'balanced' });
  assert.equal(created.name, '初稿');
  assert.equal(created.revision, 1);
  assert.equal((await store.list())[0].furnitureCount, 1);

  const changed = snapshot();
  changed.furniture.push({ id: 'sofa-1' });
  const updated = await store.update(created.id, { snapshot: changed, name: '第二稿' });
  assert.equal(updated.revision, 2);
  assert.equal((await store.get(created.id)).snapshot.furniture.length, 2);

  assert.equal(await store.remove(created.id), true);
  assert.deepEqual(await store.list(), []);
});
