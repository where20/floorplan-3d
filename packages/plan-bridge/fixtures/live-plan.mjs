/* 测试用的实时家庭模型（米）。
 *
 * 平面（x 向右，y 向下，单位米）：
 *
 *   0        3000       6000
 *   0 ┌──────────┬────────┐  客厅 6×4
 *     │          │        │
 *   4000├───────┴────────┤  ← 两扇门 + 一扇窗在下边
 *     │ 卧室 3×3 │ 书房3×3│
 *   7000└──────────┴────────┘
 */

export const LIVE = {
  version: 1,
  name: '测试家',
  wallHeight: 2.6,
  interiorWallHeight: 1.25,
  camera: { azimuth: 34, elevation: 47 },
  outdoorTemp: 24,
  north: 20,
  rooms: [
    { id: 'living', name: '客厅', rect: [0, 0, 6, 4], floor: 'oak' },
    { id: 'bed', name: '卧室', rect: [0, 4, 3, 3], floor: 'walnut' },
    { id: 'study', name: '书房', rect: [3, 4, 3, 3], floor: 'walnut' },
  ],
  openings: [
    { type: 'door', from: [3, 4], to: [3.9, 4] },
    { type: 'door', from: [0, 4], to: [0.9, 4] },
    { type: 'window', from: [1.5, 0], to: [3, 0] },
    { type: 'open', from: [6, 1], to: [6, 2.5] },
  ],
  furniture: [
    { type: 'sofa', pos: [3, 2], rot: 0, width: 2.4, color: '#8b93a7' },
    { type: 'tvStand', pos: [3, 0.3], rot: 0, width: 1.6 },
    { type: 'bed', pos: [1.5, 5.5], rot: 0, width: 1.5, color: '#7f8fb5' },
    { type: 'coffeeTable', pos: [3, 2], rot: 90 },
    { type: 'plant', pos: [5.5, 0.5], rot: 0, height: 1.4 },
    { type: 'stairs', pos: [5.5, 5.5], rot: 0, width: 1 },
  ],
  lights: [
    { id: 'living.ceiling', name: '吸顶灯', room: 'living', type: 'ceiling', pos: [3, 2], capabilities: ['brightness'] },
  ],
  acs: [
    { id: 'thermostat', name: '温控器', room: 'living', type: 'thermostat', wall: 'west', pos: [0, 4.5], y: 1.5, min: 16, max: 30 },
  ],
  scenes: [
    { id: 'cozy', name: '舒适', icon: 'sofa', lights: { '*': { on: false } } },
  ],
};

/** L 形房间：客厅 + 一块附属块（实时侧的 partOf 写法） */
export const LIVE_L = {
  ...LIVE,
  name: 'L 形家',
  rooms: [
    { id: 'living', name: '客厅', rect: [0, 0, 6, 4], floor: 'oak' },
    { id: 'living-nook', partOf: 'living', rect: [6, 0, 2, 2], floor: 'oak' },
    { id: 'bed', name: '卧室', rect: [0, 4, 3, 3], floor: 'walnut' },
  ],
  furniture: [],
  openings: [
    { type: 'door', from: [0, 4], to: [0.9, 4] },
  ],
};
