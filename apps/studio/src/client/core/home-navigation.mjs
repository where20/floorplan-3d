/** Bounded A* on a 20 cm grid. Diagonal moves must clear both adjacent cells. */
export function findHomePath(
  start,
  end,
  isOpen,
  { step = 0.2, limit = 12000 } = {},
) {
  if (!isOpen(end.x, end.z)) return null;
  const origin = { x: start.x, z: start.z };
  const cell = (p) => [
    Math.round((p.x - origin.x) / step),
    Math.round((p.z - origin.z) / step),
  ];
  const target = cell(end),
    key = (x, z) => `${x},${z}`;
  const point = (x, z) => ({ x: origin.x + x * step, z: origin.z + z * step });
  const openCell = (x, z) => {
    const p = point(x, z);
    return isOpen(p.x, p.z);
  };
  const estimate = (x, z) => Math.hypot(x - target[0], z - target[1]);
  const first = { x: 0, z: 0, g: 0, f: estimate(0, 0), parent: null };
  const pending = [first],
    costs = new Map([["0,0", 0]]);
  let visited = 0;
  while (pending.length && visited++ < limit) {
    let best = 0;
    for (let i = 1; i < pending.length; i++)
      if (pending[i].f < pending[best].f) best = i;
    const current = pending.splice(best, 1)[0];
    if (current.g > costs.get(key(current.x, current.z))) continue;
    if (current.x === target[0] && current.z === target[1]) {
      const result = [end];
      let node = current;
      while (node.parent) {
        result.push(point(node.x, node.z));
        node = node.parent;
      }
      return result.reverse();
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = current.x + dx,
        z = current.z + dz;
      if (
        !openCell(x, z) ||
        (dx &&
          dz &&
          (!openCell(current.x + dx, current.z) ||
            !openCell(current.x, current.z + dz)))
      )
        continue;
      const g = current.g + Math.hypot(dx, dz),
        id = key(x, z);
      if (g >= (costs.get(id) ?? Infinity)) continue;
      costs.set(id, g);
      pending.push({ x, z, g, f: g + estimate(x, z), parent: current });
    }
  }
  return null;
}
