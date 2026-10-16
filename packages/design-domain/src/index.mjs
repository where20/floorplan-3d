export { challenges } from './challenges.mjs';
export * from './plan/index.mjs';

export function isValidSnapshot(snapshot) {
  return Boolean(
    snapshot
    && Array.isArray(snapshot.furniture)
    && snapshot.furniture.length <= 2_000
    && snapshot.rooms
    && typeof snapshot.rooms === 'object'
    && !Array.isArray(snapshot.rooms)
    && Array.isArray(snapshot.demolished)
    && Array.isArray(snapshot.measures)
    && snapshot.measures.length <= 2_000,
  );
}
