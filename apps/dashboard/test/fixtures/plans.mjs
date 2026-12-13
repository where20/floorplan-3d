// Floor plans for the plan-checker tests (tools/check_plan.py).
//
// Each fixture is a small hand-built home with exactly one thing wrong (or nothing wrong at
// all), so a failing test points at one rule. Geometry follows docs/plan-format.md: metres seen
// from above, x grows east, z grows south, a room is "rect": [x, z, width, depth] and a piece of
// furniture is centred on "pos": [x, z].
//
// The flat every fixture starts from is 7 x 6 m:
//   x 0 .. 7, z 0 .. 6
//   the door is on the west wall at z 4 .. 5 (it leads outside)
//   the window is on the south wall at x 1 .. 2.5
// The door's clearance zone (0.7 m in front of it, x 0.1 .. 0.8) and the window's front (0.45 m
// from z 6) are where furniture must stay away unless a test is about that.

export const LIVING = [0, 0, 7, 6];

const f = (type, pos, extra = {}) => ({ type, pos, ...extra });
const l = (id, type, pos, extra = {}) => ({ id, type, room: 'living', pos, ...extra });
const ac = (id, wall, pos, extra = {}) => ({ id, type: 'ac', room: 'living', wall, pos, ...extra });

/** A flat with nothing in it but a ceiling lamp and a scene. Passes the checker clean. */
export function base() {
  return {
    name: 'Test flat',
    rooms: [{ id: 'living', name: 'Living', rect: [...LIVING] }],
    openings: [
      { type: 'door', from: [0, 4], to: [0, 5] },
      { type: 'window', from: [1, 6], to: [2.5, 6] },
    ],
    furniture: [],
    lights: [l('lamp', 'ceiling', [3.5, 3])],
    acs: [],
    scenes: [{ id: 'cozy', name: 'Cozy', lights: { lamp: { on: true } } }],
  };
}

/** The flat plus a second room east of it (they share the wall at x 7). */
export function twoRooms() {
  const p = base();
  p.rooms.push({ id: 'kitchen', name: 'Kitchen', rect: [7, 0, 3, 6] });
  return p;
}

/** The flat plus a room north of it that only covers part of the wall (a T-junction). */
export function withStudy() {
  const p = base();
  p.rooms.push({ id: 'study', name: 'Study', rect: [2, -3, 3, 3] });
  p.openings.push({ type: 'door', from: [1, 0], to: [6, 0] });
  return p;
}

/* ---------- rule 1: where a piece may be ---------- */

// The centre of a piece is in no room at all.
export const furnitureOutside = () => ({ ...base(), furniture: [f('coffeeTable', [10, 10])] });

// A piece hangs over the edge of the room.
export const sticksOut = () => ({ ...base(), furniture: [f('coffeeTable', [0.2, 3])] });

// A piece is inside the room but closer than 6 cm to the wall's face.
export const tooCloseToWall = () => ({ ...base(), furniture: [f('coffeeTable', [0.7, 3])] });

// A wall plate that is nowhere near a wall.
export const plateFloating = () => ({
  ...base(),
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('sw', 'switch', [3.5, 3])],
});

// A wall plate snapped onto the wall it belongs to.
export const plateOnWall = () => ({
  ...base(),
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('sw', 'switch', [3.5, 0.1])],
});

// A wall plate standing in the middle of a wide passage. The passage has to be wider than
// 1.2 m, or normalize() snaps the plate out of it onto the wall next to it.
export const plateInDoorway = () => ({
  name: 'Test flat',
  rooms: [{ id: 'living', name: 'Living', rect: [...LIVING] }],
  openings: [
    { type: 'door', from: [2, 0], to: [3, 0] }, // the way out, on the north wall
    { type: 'open', from: [0, 4], to: [0, 5.4] }, // a wide passage in the west wall
    { type: 'window', from: [1, 6], to: [2.5, 6] },
  ],
  furniture: [],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('sw', 'switch', [0, 4.7])],
  acs: [],
  scenes: [{ id: 'cozy', name: 'Cozy', lights: { lamp: { on: true } } }],
});

// A wardrobe in front of the wall plate that should be reachable.
export const plateHidden = () => ({
  ...base(),
  furniture: [f('wardrobe', [0.4, 3], { rot: 90 })],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('sw', 'switch', [0.05, 3])],
});

// A device standing outside the room it belongs to.
export const deviceOutsideRoom = () => ({ ...base(), lights: [l('lamp', 'ceiling', [10, 10])] });

// An air conditioner that is not on the wall it claims.
export const acOffWall = () => ({ ...base(), acs: [ac('ac1', 'north', [3, 3])] });

// An air conditioner hanging in the doorway.
export const acInDoorway = () => ({ ...base(), acs: [ac('ac1', 'west', [0, 4.5])] });

// An air conditioner on a wall that is only drawn 1.25 m tall.
export const acOnInteriorWall = () => {
  const p = twoRooms();
  p.openings.push({ type: 'door', from: [7, 3], to: [7, 4] }); // the way between the rooms
  p.acs = [ac('ac1', 'east', [7, 1.5])];
  return p;
};

/* ---------- rule 2: what may overlap what ---------- */

// Two pieces of furniture in the same place.
export const overlappingFurniture = () => ({
  ...base(),
  furniture: [f('coffeeTable', [3, 3]), f('coffeeTable', [3.6, 3])],
});

// A rug under a coffee table is allowed.
export const rugUnderTable = () => ({
  ...base(),
  furniture: [f('coffeeTable', [3, 3]), f('rug', [3, 3], { size: [2, 1.4] })],
});

// A floor lamp standing inside the sofa.
export const deviceOverFurniture = () => ({
  ...base(),
  furniture: [f('sofa', [3, 3]), f('coffeeTable', [3, 4.3])],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('floorLamp', 'floor', [3, 3])],
});

// A table lamp with nothing to stand on.
export const tableLampFloating = () => ({
  ...base(),
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('tableLamp', 'table', [3, 3])],
});

// A table lamp standing on a coffee table, but hanging over its edge.
export const tableLampOverEdge = () => ({
  ...base(),
  furniture: [f('coffeeTable', [3, 3])],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('tableLamp', 'table', [3.45, 3])],
});

/* ---------- rule 3: what faces what, and what stands in the way ---------- */

// A sofa with nothing to face.
export const sofaAlone = () => ({ ...base(), furniture: [f('sofa', [3, 3])] });

// A sofa turned away from the only table in the room.
export const sofaWrongWay = () => ({
  ...base(),
  furniture: [f('sofa', [3, 3]), f('coffeeTable', [5.5, 3])],
});

// A bed whose headboard is nowhere near a wall.
export const bedHeadboardFree = () => ({ ...base(), furniture: [f('bed', [1.5, 2.6])] });

// A bed with its headboard against the wall.
export const bedHeadboardAtWall = () => ({ ...base(), furniture: [f('bed', [1.5, 1.3])] });

// A desk turned so that its back is not to the nearest wall.
export const deskNotFacingRoom = () => ({ ...base(), furniture: [f('desk', [3.5, 1.2], { rot: 180 })] });

// A television pointing into the wall.
export const tvFacesWall = () => ({
  ...base(),
  furniture: [f('tvStand', [3.5, 0.3])],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('tv', 'tv', [3.5, 0.3], { rot: 180 })],
});

// A television that does not face the sofa.
export const tvNotFacingSofa = () => ({
  ...base(),
  furniture: [f('sofa', [3, 3]), f('coffeeTable', [3, 4.3]), f('tvStand', [5, 0.3])],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('tv', 'tv', [5, 0.3])],
});

// A speaker turned away from the television.
export const speakerTurnedAway = () => ({
  ...base(),
  furniture: [f('tv', [3.5, 0.3])],
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('speaker', 'speaker', [5.5, 4.5], { rot: 90 })],
});

// A fridge standing in the doorway.
export const fridgeBlocksDoor = () => ({
  ...base(),
  lights: [l('lamp', 'ceiling', [3.5, 3]), l('fridge', 'fridge', [0.55, 4.5])],
});

/* ---------- rule 4: the shape of the home, and what it refers to ---------- */

// A second room with no way in.
export const roomsNotConnected = () => twoRooms();

// A window in the wall between two rooms.
export const windowOnInteriorWall = () => {
  const p = twoRooms();
  p.openings.push({ type: 'door', from: [7, 3], to: [7, 4] }); // the way between the rooms
  p.openings.push({ type: 'window', from: [7, 0.5], to: [7, 1.5] });
  return p;
};

// A door in the middle of the floor.
export const openingInsideRoom = () => {
  const p = base();
  p.openings.push({ type: 'door', from: [3, 2], to: [3, 3] });
  return p;
};

// A door that is not on any wall at all.
export const openingNowhere = () => {
  const p = base();
  p.openings.push({ type: 'door', from: [8, 2], to: [8, 3] });
  return p;
};

// A door across a T-junction, touching more than one pair of rooms.
export const openingSpansRooms = () => withStudy();

// A plan the app itself refuses to load.
export const normalizeThrows = () => {
  const p = base();
  p.rooms = [{ id: 'living', name: 'Living' }];
  return p;
};

// A scene that switches a light that does not exist.
export const sceneUnknownLight = () => {
  const p = base();
  p.scenes = [{ id: 'cozy', name: 'Cozy', lights: { ghost: { on: true } } }];
  return p;
};

// A link that is not a Home Assistant entity.
export const oddLink = () => {
  const p = base();
  p.lights = [l('lamp', 'ceiling', [3.5, 3], { link: { service: 'homeassistant', id: 'Not An Entity' } })];
  return p;
};

// A presence sensor named with something that is not an entity.
export const presenceNotEntity = () => {
  const p = base();
  p.lights = [l('lamp', 'ceiling', [3.5, 3]), l('radar', 'presence', [2, 2], { presence: 'my-sensor' })];
  return p;
};

// A home on two floors: this checker only reads one.
export const severalFloors = () => {
  const p = base();
  p.levels = [{ id: 'ground', name: 'Ground floor' }, { id: 'first', name: 'First floor' }];
  return p;
};

// A tall wardrobe standing in front of the window.
export const tallInFrontOfWindow = () => ({
  ...base(),
  furniture: [f('wardrobe', [1.75, 5.6], { rot: 180 })],
});
