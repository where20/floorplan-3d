const clone = (value) => structuredClone(value);
const rectKeys = ["WALLS", "WINS", "DOORS", "SLIDES", "ROOMS"];
const axisOf = (r) => (r[2] - r[0] >= r[3] - r[1] ? 0 : 1);
const overlaps = (a, b) =>
  Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 &&
  Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
const rectOf = (kind, value) => (kind === "WINS" ? value : value.rect);
const openings = (a) =>
  ["WINS", "DOORS", "SLIDES"].flatMap((kind) =>
    a[kind].map((value, index) => ({ kind, index, rect: rectOf(kind, value) })),
  );

export function resolveArchitecture(plan, state) {
  const a = state?.architecture;
  if (!a || a.planId !== (plan.id ?? plan.meta.id)) return plan;
  if (rectKeys.some((key) => !Array.isArray(a[key])))
    throw new Error("户型结构数据不完整");
  const points = a.ROOMS.flatMap(room => room.poly);
  const minX = Math.min(...points.map(p=>p[0])), minY = Math.min(...points.map(p=>p[1]));
  const maxX = Math.max(...points.map(p=>p[0])), maxY = Math.max(...points.map(p=>p[1]));
  return {
    ...plan,
    architecture: a,
    ...Object.fromEntries(rectKeys.map((key) => [key, a[key]])),
    DIM_CHAINS: [
      [true, minY-650, minX, [maxX-minX]],
      [false, minX-650, minY, [maxY-minY]],
    ],
  };
}
function editable(plan, state) {
  const current = resolveArchitecture(plan, state);
  const base = state.architecture?.base ?? {
    meta: clone(plan.meta),
    defaultFurniture: plan.defaultState
      ? plan.defaultState().furniture.map(f=>[f.type,f.name,f.cx,f.cy,f.w,f.d,f.rot,f.color])
      : clone(plan.defaultFurniture || []),
    ...Object.fromEntries(rectKeys.map((key) => [key, clone(plan[key] || [])])),
    DIM_CHAINS: clone(plan.DIM_CHAINS || []),
    EXTENT: plan.EXTENT ?? {
      x0: plan.bounds.x,
      y0: plan.bounds.y,
      x1: plan.bounds.x + plan.bounds.w,
      y1: plan.bounds.y + plan.bounds.h,
    },
  };
  return {
    base,
    planId: plan.id ?? plan.meta.id,
    ...Object.fromEntries(
      rectKeys.map((key) => [key, clone(current[key] || [])]),
    ),
  };
}
function wallIndex(id, a) {
  const index = Number(String(id).replace(/^w/, ""));
  if (!Number.isInteger(index) || !a.WALLS[index])
    throw new Error("请选择一段墙");
  return index;
}
function band(rect) {
  const along = axisOf(rect),
    cross = 1 - along;
  return {
    along,
    cross,
    low: rect[cross],
    high: rect[cross + 2],
    start: rect[along],
    end: rect[along + 2],
  };
}
const sameBand = (r, b) =>
  Math.abs(r[b.cross] - b.low) < 1 && Math.abs(r[b.cross + 2] - b.high) < 1;
function connectedBand(a, rect, kinds) {
  const b = band(rect);
  const pieces = [
    ...a.WALLS.filter((w) => kinds.includes(w[4]) && sameBand(w, b)),
    ...openings(a)
      .map((o) => o.rect)
      .filter((r) => sameBand(r, b)),
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of pieces) {
      if (r[b.along] > b.end + 1 || r[b.along + 2] < b.start - 1) continue;
      const start = Math.min(b.start, r[b.along]),
        end = Math.max(b.end, r[b.along + 2]);
      if (start !== b.start || end !== b.end) {
        b.start = start;
        b.end = end;
        changed = true;
      }
    }
  }
  return b;
}
function validateRooms(a) {
  for (const room of a.ROOMS) {
    const xs = room.poly.map((p) => p[0]),
      ys = room.poly.map((p) => p[1]);
    if (
      Math.max(...xs) - Math.min(...xs) < 600 ||
      Math.max(...ys) - Math.min(...ys) < 600
    )
      throw new Error("房间过窄，请减小移动距离");
    for (let i = 0; i < room.poly.length; i++) {
      const p = room.poly[i],
        q = room.poly[(i + 1) % room.poly.length];
      if (p[0] !== q[0] && p[1] !== q[1])
        throw new Error("这段墙连接复杂，请选择完整的直隔墙");
    }
  }
}

export function movePartition(plan, state, id, delta) {
  if (!Number.isFinite(delta) || Math.abs(delta) > 3000)
    throw new Error("每次移动请输入 -3000 到 3000 mm");
  const next = clone(state),
    a = editable(plan, state),
    index = wallIndex(id, a),
    wall = a.WALLS[index];
  if (wall[4] !== "n") throw new Error("请选择灰色的非承重隔墙");
  if (state.demolished?.includes("w" + index))
    throw new Error("请先恢复这段隔墙");
  const b = connectedBand(a, wall, ["n"]);
  const selected = a.WALLS.map((w, i) =>
    sameBand(w, b) &&
    w[b.along] >= b.start &&
    w[b.along + 2] <= b.end &&
    w[4] === "n"
      ? i
      : -1,
  ).filter((i) => i >= 0);
  for (const i of selected) {
    const original = a.WALLS[i],
      swept = [...original];
    swept[b.cross] = Math.min(original[b.cross], original[b.cross] + delta);
    swept[b.cross + 2] = Math.max(
      original[b.cross + 2],
      original[b.cross + 2] + delta,
    );
    for (let j = 0; j < a.WALLS.length; j++) {
      if (selected.includes(j)) continue;
      const other = a.WALLS[j];
      const adjoining =
        other[4] === "n" &&
        axisOf(other) !== b.along &&
        [other[b.cross], other[b.cross + 2]].some(
          (v) => v === b.low || v === b.high,
        );
      if (!adjoining && overlaps(other, swept))
        throw new Error("移动途中会穿过另一面墙，请减小距离");
    }
  }
  for (const i of selected) {
    a.WALLS[i][b.cross] += delta;
    a.WALLS[i][b.cross + 2] += delta;
    if (
      a.WALLS.some(
        (w, j) =>
          !selected.includes(j) &&
          ["b", "e"].includes(w[4]) &&
          overlaps(w, a.WALLS[i]),
      )
    )
      throw new Error("隔墙会碰到外墙或承重墙，请缩小移动距离");
  }
  // The adjoining walls end at the partition's inner faces.
  a.WALLS.forEach((w, i) => {
    if (selected.includes(i) || w[4] !== "n" || axisOf(w) === b.along) return;
    if (w[b.along + 2] < b.start || w[b.along] > b.end) return;
    for (const edge of [b.cross, b.cross + 2])
      if (w[edge] === b.low || w[edge] === b.high) w[edge] += delta;
    if (w[2] <= w[0] || w[3] <= w[1])
      throw new Error("相邻隔墙过短，请缩小移动距离");
  });
  for (const opening of openings(a)) {
    if (
      !sameBand(opening.rect, b) ||
      opening.rect[b.along] < b.start ||
      opening.rect[b.along + 2] > b.end
    )
      continue;
    opening.rect[b.cross] += delta;
    opening.rect[b.cross + 2] += delta;
    if (opening.kind === "DOORS") a.DOORS[opening.index].h[b.cross] += delta;
  }
  for (const room of a.ROOMS) {
    const moved = [];
    const append = (p) => {
      const last = moved.at(-1);
      if (!last || last[0] !== p[0] || last[1] !== p[1]) moved.push(p);
    };
    const transform = (p, inside) => {
      const q = [...p];
      if (inside && (q[b.cross] === b.low || q[b.cross] === b.high))
        q[b.cross] += delta;
      return q;
    };
    for (let i = 0; i < room.poly.length; i++) {
      const p = room.poly[i],
        q = room.poly[(i + 1) % room.poly.length];
      if (
        p[b.cross] === q[b.cross] &&
        (p[b.cross] === b.low || p[b.cross] === b.high) &&
        p[b.along] !== q[b.along]
      ) {
        const cuts = [
          0,
          1,
          ...[b.start, b.end]
            .map((v) => (v - p[b.along]) / (q[b.along] - p[b.along]))
            .filter((t) => t > 0 && t < 1),
        ].sort((x, y) => x - y);
        for (let j = 0; j < cuts.length - 1; j++) {
          const mid =
            p[b.along] +
            ((q[b.along] - p[b.along]) * (cuts[j] + cuts[j + 1])) / 2;
          const inside = mid >= b.start && mid <= b.end;
          for (const t of [cuts[j], cuts[j + 1]])
            append(
              transform(
                [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
                inside,
              ),
            );
        }
      } else {
        append(transform(p, p[b.along] >= b.start && p[b.along] <= b.end));
        append(transform(q, q[b.along] >= b.start && q[b.along] <= b.end));
      }
    }
    if (
      moved.length > 1 &&
      moved[0][0] === moved.at(-1)[0] &&
      moved[0][1] === moved.at(-1)[1]
    )
      moved.pop();
    room.poly = moved;
    if (room.at)
      room.at = [
        room.poly.reduce((s, p) => s + p[0], 0) / room.poly.length,
        room.poly.reduce((s, p) => s + p[1], 0) / room.poly.length,
      ];
  }
  validateRooms(a);
  next.architecture = a;
  return next;
}

// Re-cut the actual wall rectangles so the new opening is also open in 3D and collision tests.
function cutOpening(a, next, rect) {
  const b = band(rect),
    walls = [],
    demolished = [];
  a.WALLS.forEach((w, index) => {
    const pieces = [];
    if (!overlaps(w, rect)) pieces.push(w);
    else {
      if (w[4] === "b" || !sameBand(w, b))
        throw new Error("洞口碰到承重墙或转角，请换个位置");
      if (w[b.along] < b.start) {
        const left = [...w];
        left[b.along + 2] = b.start;
        pieces.push(left);
      }
      if (w[b.along + 2] > b.end) {
        const right = [...w];
        right[b.along] = b.end;
        pieces.push(right);
      }
    }
    for (const piece of pieces) {
      if (next.demolished?.includes("w" + index))
        demolished.push("w" + walls.length);
      walls.push(piece);
    }
  });
  a.WALLS = walls;
  next.demolished = demolished;
}
function openingKind(kind) {
  if (!["DOORS", "WINS", "SLIDES"].includes(kind))
    throw new Error("门窗类型无效");
  return kind;
}
export function updateOpening(
  plan,
  state,
  kind,
  index,
  { shift = 0, width, remove = false } = {},
) {
  openingKind(kind);
  const next = clone(state),
    a = editable(plan, state),
    value = a[kind][index];
  if (!value) throw new Error("请选择门或窗");
  const old = clone(rectOf(kind, value)),
    b = connectedBand(a, old, ["n", "e", "low"]);
  const neighbour = a.WALLS.find(
    (w) =>
      sameBand(w, b) &&
      ["n", "e", "low"].includes(w[4]) &&
      (Math.abs(w[b.along + 2] - old[b.along]) < 1 ||
        Math.abs(w[b.along] - old[b.along + 2]) < 1),
  );
  if (!neighbour) throw new Error("此处没有可编辑的连续墙体");
  a.WALLS.push([...old, neighbour[4]]);
  if (remove) {
    a[kind].splice(index, 1);
    next.architecture = a;
    return next;
  }
  width = width ?? old[b.along + 2] - old[b.along];
  if (
    !Number.isFinite(shift) ||
    !Number.isFinite(width) ||
    width < 400 ||
    width > 4000
  )
    throw new Error("门窗宽度请输入 400 到 4000 mm");
  const rect = [...old];
  rect[b.along] += shift;
  rect[b.along + 2] = rect[b.along] + width;
  if (rect[b.along] < b.start || rect[b.along + 2] > b.end)
    throw new Error("门窗超出这段连续墙体");
  if (
    openings(a).some(
      (o) => !(o.kind === kind && o.index === index) && overlaps(o.rect, rect),
    )
  )
    throw new Error("门窗不能互相重叠");
  cutOpening(a, next, rect);
  if (kind === "WINS") a.WINS[index] = rect;
  else {
    value.rect = rect;
    if (kind === "DOORS") {
      value.len = width;
      value.h[b.along] =
        value.c[b.along] < 0 ? rect[b.along + 2] : rect[b.along];
    }
  }
  next.architecture = a;
  return next;
}
export function addOpening(plan, state, id, kind, width = 800) {
  if (!["DOORS", "WINS"].includes(kind)) throw new Error("请选择门或窗");
  const next = clone(state),
    a = editable(plan, state),
    wall = a.WALLS[wallIndex(id, a)],
    b = band(wall);
  if (wall[4] === "b" || state.demolished?.includes(id))
    throw new Error("请选择现存的非承重墙或外墙");
  if (!Number.isFinite(width) || width < 400 || width > b.end - b.start - 200)
    throw new Error("墙段过短，请选择更长的墙或减小洞口宽度");
  const rect = wall.slice(0, 4);
  rect[b.along] = Math.round((b.start + b.end - width) / 2);
  rect[b.along + 2] = rect[b.along] + width;
  if (openings(a).some((o) => overlaps(o.rect, rect)))
    throw new Error("这里已经有门窗");
  cutOpening(a, next, rect);
  if (kind === "WINS") a.WINS.push(rect);
  else {
    const c = b.along === 0 ? [1, 0] : [0, 1],
      o = b.along === 0 ? [0, 1] : [1, 0];
    const h = [rect[0], rect[1]];
    a.DOORS.push({ name: "新门", rect, h, c, o, len: width });
  }
  next.architecture = a;
  return next;
}
