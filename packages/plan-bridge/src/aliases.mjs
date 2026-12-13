/* 两套家具 / 地面材料的对照表。
 *
 * 实时家庭模型（ha-house3d）的家具类型是驼峰的、且是「家里真实存在的东西」；
 * 设计领域层（design-domain）的家具类型是小写的、且是「图纸上会画的品类」。
 *
 * 现在两边是一一对应的（45 个品类），因为共享建模层
 * （@floorplan/view3d-kit）本来就能建出这 45 个模型 —— 之前缺的只是对照表，
 * 于是「自动布置」摆出来的办公椅、水槽、淋浴房写回实时侧时会被丢掉。
 * 唯一的例外仍是楼梯：设计层没有这个品类，它只活在实时侧。
 *
 * 表里显式登记「实时类型 ↔ 设计类型」的对应关系，没登记的就是没有对应物：
 * 转换时这些家具会被跳过并写进 warnings，绝不悄悄丢掉。 */

/** 实时类型 → 设计类型 */
export const LIVE_TO_DESIGN = {
  rug: 'rug',
  sofa: 'sofa',
  armchair: 'armchair',
  cornerSofa: 'cornersofa',
  beanBag: 'beanbag',
  bayCushion: 'baycushion',
  coffeeTable: 'coffeetable',
  sideTable: 'sidetable',
  tv: 'tv',
  tvStand: 'tvstand',
  sideboard: 'cabinet',
  shoeCab: 'shoecab',
  diningSet: 'table',
  roundTable: 'roundtable',
  barStool: 'barstool',
  island: 'island',
  kitchen: 'counter',
  stove: 'stove',
  kitchenSink: 'ksink',
  dishwasher: 'dishwasher',
  ovenColumn: 'ovencol',
  fridge: 'fridge',
  bed: 'bed',
  crib: 'crib',
  nightstand: 'nightstand',
  dresser: 'dresser',
  plant: 'plant',
  vanity: 'vanity',
  bathtub: 'bathtub',
  toilet: 'toilet',
  shower: 'shower',
  washer: 'washer',
  dryer: 'dryer',
  waterHeater: 'waterheater',
  desk: 'desk',
  officeChair: 'officechair',
  chair: 'chair',
  wardrobe: 'wardrobe',
  bookshelf: 'bookshelf',
  floorLamp: 'floorlamp',
  piano: 'piano',
  treadmill: 'treadmill',
  airCon: 'aircon',
  acWall: 'acwall',
  airPurifier: 'purifier',
  stairs: null,          // 设计层没有楼梯品类
};

/** 设计类型 → 实时类型 */
export const DESIGN_TO_LIVE = {
  rug: 'rug',
  sofa: 'sofa',
  armchair: 'armchair',
  cornersofa: 'cornerSofa',
  beanbag: 'beanBag',
  baycushion: 'bayCushion',
  coffeetable: 'coffeeTable',
  sidetable: 'sideTable',
  tv: 'tv',
  tvstand: 'tvStand',
  cabinet: 'sideboard',
  shoecab: 'shoeCab',
  table: 'diningSet',
  roundtable: 'roundTable',
  barstool: 'barStool',
  island: 'island',
  counter: 'kitchen',
  stove: 'stove',
  ksink: 'kitchenSink',
  dishwasher: 'dishwasher',
  ovencol: 'ovenColumn',
  fridge: 'fridge',
  bed: 'bed',
  crib: 'crib',
  nightstand: 'nightstand',
  dresser: 'dresser',
  plant: 'plant',
  vanity: 'vanity',
  bathtub: 'bathtub',
  toilet: 'toilet',
  shower: 'shower',
  washer: 'washer',
  dryer: 'dryer',
  waterheater: 'waterHeater',
  desk: 'desk',
  officechair: 'officeChair',
  chair: 'chair',
  wardrobe: 'wardrobe',
  bookshelf: 'bookshelf',
  floorlamp: 'floorLamp',
  piano: 'piano',
  treadmill: 'treadmill',
  aircon: 'airCon',
  acwall: 'acWall',
  purifier: 'airPurifier',
};

/** 实时地面种类 → 设计地面材料 */
export const FLOOR_TO_MAT = {
  oak: 'wood',
  walnut: 'walnut',
  tile: 'tile600',
  stone: 'tile800',
};

/** 设计地面材料 → 实时地面种类（实时只有 oak / walnut / tile / stone 四种） */
export const MAT_TO_FLOOR = {
  wood: 'oak',
  walnut: 'walnut',
  tile600: 'tile',
  tile800: 'stone',
  marble: 'stone',
  antislip: 'tile',
  terrazzo: 'tile',
  carpet: 'tile',
};

export const DEFAULT_MAT = 'tile600';
export const DEFAULT_FLOOR = 'tile';

/** 实时家具类型 → 设计类型（无对应返回 null） */
export const designType = liveType => LIVE_TO_DESIGN[liveType] ?? null;

/** 设计家具类型 → 实时类型（无对应返回 null） */
export const liveType = design => DESIGN_TO_LIVE[design] ?? null;

/** 实时地面种类 → 设计材料（认不出来就落到防滑砖，总比留空强） */
export const matOf = floor => FLOOR_TO_MAT[floor] ?? DEFAULT_MAT;

/** 设计材料 → 实时地面种类 */
export const floorOf = mat => MAT_TO_FLOOR[mat] ?? DEFAULT_FLOOR;
