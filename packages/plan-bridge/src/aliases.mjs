/* 两套家具 / 地面材料的对照表。
 *
 * 实时家庭模型（ha-house3d）的家具类型是驼峰的、且是「家里真实存在的东西」；
 * 设计领域层（design-domain）的家具类型是小写的、且是「图纸上会画的品类」。
 * 两边不是一一对应：
 *   - 实时侧多出 stairs（楼梯，两边都没有第二套画法）
 *   - 设计侧多出 20 多种细分类（婴儿床、懒人沙发、跑步机…）
 *
 * 表里显式登记「实时类型 ↔ 设计类型」的对应关系，没登记的就是没有对应物：
 * 转换时这些家具会被跳过并写进 warnings，绝不悄悄丢掉。 */

/** 实时类型 → 设计类型 */
export const LIVE_TO_DESIGN = {
  rug: 'rug',
  sofa: 'sofa',
  armchair: 'armchair',
  coffeeTable: 'coffeetable',
  tv: 'tv',
  tvStand: 'tvstand',
  sideboard: 'cabinet',
  diningSet: 'table',
  island: 'island',
  kitchen: 'counter',
  fridge: 'fridge',
  bed: 'bed',
  nightstand: 'nightstand',
  dresser: 'dresser',
  plant: 'plant',
  vanity: 'vanity',
  bathtub: 'bathtub',
  toilet: 'toilet',
  desk: 'desk',
  wardrobe: 'wardrobe',
  bookshelf: 'bookshelf',
  stairs: null,          // 设计层没有楼梯品类
};

/** 设计类型 → 实时类型 */
export const DESIGN_TO_LIVE = {
  bed: 'bed',
  nightstand: 'nightstand',
  wardrobe: 'wardrobe',
  dresser: 'dresser',
  desk: 'desk',
  bookshelf: 'bookshelf',
  sofa: 'sofa',
  armchair: 'armchair',
  coffeetable: 'coffeeTable',
  tvstand: 'tvStand',
  rug: 'rug',
  plant: 'plant',
  table: 'diningSet',
  island: 'island',
  counter: 'kitchen',
  fridge: 'fridge',
  cabinet: 'sideboard',
  shoecab: 'sideboard',
  toilet: 'toilet',
  vanity: 'vanity',
  bathtub: 'bathtub',
  tv: 'tv',
  // 以下设计品类实时侧没有 3D 模型：crib / chair / baycushion / cornersofa /
  // beanbag / sidetable / floorlamp / roundtable / barstool / stove / ksink /
  // shower / washer / waterheater / aircon / acwall / dishwasher / ovencol /
  // dryer / purifier / officechair / piano / treadmill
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
