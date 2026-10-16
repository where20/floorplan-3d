import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

const emptyDatabase = () => ({ schemaVersion: 1, projects: [] });

export class ProjectStore {
  #filePath;
  #writeQueue = Promise.resolve();

  constructor(filePath) {
    this.#filePath = filePath;
  }

  async init() {
    await mkdir(dirname(this.#filePath), { recursive: true });
    try {
      await this.#read();
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await this.#write(emptyDatabase());
    }
    return this;
  }

  async list() {
    const db = await this.#read();
    return db.projects
      .map(({ snapshot, ...project }) => ({ ...project, furnitureCount: snapshot.furniture.length }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id) {
    const db = await this.#read();
    return db.projects.find(project => project.id === id) ?? null;
  }

  async create({ name, snapshot, challengeId = 'balanced' }) {
    return this.#mutate(db => {
      const now = new Date().toISOString();
      const project = {
        id: randomUUID(),
        name: normalizeName(name),
        challengeId,
        snapshot: structuredClone(snapshot),
        createdAt: now,
        updatedAt: now,
        revision: 1,
      };
      db.projects.push(project);
      return project;
    });
  }

  async update(id, { name, snapshot, challengeId }) {
    return this.#mutate(db => {
      const project = db.projects.find(item => item.id === id);
      if (!project) return null;
      if (name !== undefined) project.name = normalizeName(name);
      if (snapshot !== undefined) project.snapshot = structuredClone(snapshot);
      if (challengeId !== undefined) project.challengeId = challengeId;
      project.updatedAt = new Date().toISOString();
      project.revision += 1;
      return project;
    });
  }

  async remove(id) {
    return this.#mutate(db => {
      const index = db.projects.findIndex(item => item.id === id);
      if (index < 0) return false;
      db.projects.splice(index, 1);
      return true;
    });
  }

  async #read() {
    const raw = await readFile(this.#filePath, 'utf8');
    const db = JSON.parse(raw);
    if (db?.schemaVersion !== 1 || !Array.isArray(db.projects)) throw new Error('Unsupported project database');
    return db;
  }

  async #write(db) {
    const temporary = `${this.#filePath}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(db, null, 2)}\n`, 'utf8');
    await rename(temporary, this.#filePath);
  }

  #mutate(operation) {
    const task = this.#writeQueue.then(async () => {
      const db = await this.#read();
      const result = operation(db);
      await this.#write(db);
      return structuredClone(result);
    });
    this.#writeQueue = task.catch(() => undefined);
    return task;
  }
}

function normalizeName(value) {
  const name = String(value ?? '').trim().slice(0, 80);
  return name || '未命名方案';
}
