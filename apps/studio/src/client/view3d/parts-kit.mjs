/* ============================================================
 *  view3d/parts-kit.mjs — 参数化家具零件程序（DSL 的「一套成品件」）
 *
 *  上一份 parts-samples.mjs 是三件演示：尺寸写死，只能当样板。
 *  这里是把 DSL 真正用起来 —— 一套主卧 / 客厅 / 餐厅 / 卫浴 / 书房家具，
 *  全部用 core/parts-spec.mjs 的 spec 写成，不写一行 three.js。
 *
 *  关键能力是**参数化**：spec 里写 '$w' / '$d' / '$h'，
 *  摆进户型时按这一件的真实尺寸求值一次（core/parts-param.mjs）。
 *  于是「床」只写一份，1.8 / 1.5 / 1.2 m 都是它的实例；
 *  「衣柜」只写一份，2.0 / 1.2 m 都是它的实例 —— 不必为每个尺寸重写一遍。
 *
 *  坐标约定（与内建家具一致）：
 *    单位 mm，原点 = 家具中心底面，背面朝 -z。
 *    at 是零件包围盒的底面中心。
 *
 *  ⚠️ 与内建模型的关系（别把这套当成「再画一遍家具」）：
 *    内建 switch 已经覆盖了这 34 件家具的**所有品类**，而且内建模型本身
 *    就是参数化的（w/d 直接参与建模、门板数按宽度算）。
 *    所以把这 34 件原样塞进家具库 = 家具库翻倍且纯重复，没有意义。
 *
 *    这套真正的价值在两处：
 *      1) **尺寸无关的实例化**（buildParametric）：
 *         内建 bed 是「1.8m 床的样子」，拖到 2200 宽只是把床垫拉长，
 *         枕头不会从 2 个变 3 个；DSL 的床会按宽度真的分段。
 *         —— 用于「按尺寸生成一件家具」，不是替代家具库。
 *      2) **给 LLM / 用户写家具的模板**：
 *         34 份可运行的 spec 是现成的参照物，改尺寸就能造新家具。
 *
 *    所以这里提供的是**工厂**（按尺寸造一件），不是**目录**（摆一件预制件）。
 * ============================================================ */

import { parametrize } from '../core/parts-param.mjs';

/* 常用材质 */
const WOOD  = '#b98f66';
const WALNUT = { color: '#8a6242', roughness: .55 };
const PAINT = { color: '#efe6d8', roughness: .6 };
const FABRIC = (c) => ({ color: c, roughness: .95 });
const METAL = { color: '#3a3a3c', roughness: .38, metalness: .7 };
const BRASS = { color: '#c9a227', roughness: .32, metalness: .85 };
const STONE = { color: '#e3e0d8', roughness: .22 };
const CERAMIC = { color: '#fbfbf9', roughness: .12 };
const CHROME = { color: '#eef0f2', roughness: .08, metalness: 1 };
const GLASS = { color: '#cfe0e8', roughness: .05, metalness: .1, transparent: true, opacity: .35, side: 2 };

/* 常用零件：四条收分腿（放家具四角） */
const legs = (h, w, d, r = 16, mat = METAL) => ({
  name: 'leg', shape: 'cyl', r, r2: r * .8, h, seg: 14,
  at: [-(w / 2 - 60), 0, -(d / 2 - 60)], mirror: 'xz', material: mat,
});

/* ============================================================
 *  卧室
 * ============================================================ */

/** 双人床 / 单人床：床头板 + 床架 + 床垫 + 被子 + 枕头 + 床尾巾 */
const bed = {
  name: 'dsl-bed',
  height: 620,
  material: WOOD,
  vars: {
    boardH: 1000, frameH: 300, mattressH: 240,
    /* 枕头：宽床 2 个、窄床 1 个 */
    pillowN: '$w>1400 ? 2 : 1',
    pillowW: '$w>1400 ? ($w-320)/2 : $w-300',
    /* 第一个枕头的位置：2 个时靠左，1 个时居中 */
    pillowX1: '$w>1400 ? -($w-320)/4-30 : 0',
    /* 第二个枕头相对第一个的偏移：2 个时往右对称，1 个时不偏移 */
    pillowStep: '$w>1400 ? ($w-320)/2+60 : 0',
  },
  parts: [
    /* 床尾板（矮）与床头板（高，靠 -z） */
    { name: 'foot', shape: 'rbox', size: ['$w', 420, 60], radius: 14, at: [0, 0, '$d/2-30'], material: WALNUT },
    { name: 'head', shape: 'rbox', size: ['$w', '$boardH', 70], radius: 16, at: [0, 0, '-$d/2+35'], material: WALNUT },
    /* 床架箱体（内缩，露出踢脚） */
    { name: 'frame', shape: 'rbox', size: ['$w-120', '$frameH', '$d-140'], radius: 12, at: [0, 60, 0], material: { color: '#7d6a58', roughness: .65 } },
    /* 床垫 */
    { name: 'mattress', shape: 'rbox', size: ['$w-60', '$mattressH', '$d-140'], radius: 40, at: [0, '$frameH+60', 10], material: { color: '#f6f3ee', roughness: .9 } },
    /* 被子：横铺在床尾 2/3 处 */
    { name: 'quilt', shape: 'rbox', size: ['$w-20', 120, '$d*0.62'], radius: 26, at: [0, '$frameH+$mattressH+60', '$d*0.16'], material: FABRIC('#c9d6df') },
    /* 翻边 */
    { name: 'quilt-fold', shape: 'rbox', size: ['$w-16', 50, 160], radius: 20, at: [0, '$frameH+$mattressH+170', '$d*0.16-$d*0.31+80'], material: FABRIC('#fbfaf7') },
    /* 枕头：宽床 2 个、窄床 1 个。
     * 不能靠「第二个枕头尺寸归零」来隐藏 —— 展开校验会直接拒绝 0 尺寸零件
     * （它就该拒绝，那是真 bug 而不是要被藏起来的东西）。
     * 用 repeat 的 count 分段：1 个时 step 是 0（原地不动），
     * 2 个时 step 把第二个挪到对称位置。
     * max(60, …)：窄床（$w=300）时 $w-300 会是 0，甚至负数。 */
    { name: 'pillow', shape: 'rbox', size: ['max(60, $pillowW)', 120, 380], radius: 42, at: ['$pillowX1', '$frameH+$mattressH+70', '-$d/2+300'], rot: [-6, 0, 0], repeat: { count: '$pillowN', step: ['$pillowStep', 0, 0] }, material: FABRIC('#ffffff') },
    /* 床尾巾 */
    { name: 'runner', shape: 'rbox', size: ['$w+40', 90, 340], radius: 24, at: [0, '$frameH+$mattressH+120', '$d/2-260'], material: FABRIC('#9fb0bd') },
  ],
};

/** 床头柜：抽屉 + 柜体 + 台面 + 圆钮 */
const nightstand = {
  name: 'dsl-nightstand',
  height: 520,
  material: PAINT,
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', 420, '$d'], radius: 8, at: [0, 100, 0], material: PAINT },
    { name: 'top', shape: 'rbox', size: ['$w+30', 30, '$d+20'], radius: 6, at: [0, 520, 0], material: WALNUT },
    { name: 'drawer', shape: 'rbox', size: ['$w-60', 150, 18], radius: 5, at: [0, 300, '$d/2-4'], material: { color: '#e6dccc', roughness: .55 } },
    { name: 'knob', shape: 'cyl', r: 18, h: 26, seg: 16, at: [0, 360, '$d/2+4'], rot: [90, 0, 0], material: BRASS },
    { name: 'leg', shape: 'cyl', r: 14, r2: 11, h: 100, seg: 12, at: ['-$w/2+50', 0, '-$d/2+50'], mirror: 'xz', material: METAL },
  ],
};

/** 衣柜：柜体 + 顶冠 + 门缝 + 竖拉手 + 踢脚 */
const wardrobe = {
  name: 'dsl-wardrobe',
  height: 2200,
  material: PAINT,
  vars: { doors: '$w>1600 ? 3 : ($w>1000 ? 2 : 1)' },
  parts: [
    { name: 'kick', shape: 'box', size: ['$w-60', 80, '$d-80'], at: [0, 0, 0], material: { color: '#4a4641', roughness: .8 } },
    { name: 'body', shape: 'box', size: ['$w', '$h-160', '$d-20'], at: [0, 80, 0], material: PAINT },
    /* 顶冠 */
    { name: 'crown', shape: 'rbox', size: ['$w+20', 40, '$d+10'], radius: 6, at: [0, '$h-80', 0], material: WALNUT },
    /* 门板：按门数分（1 / 2 / 3 扇）—— 用 repeat 一行搞定，
     * 不要写成 door / door2 / door3 三条：那样 1 扇门的小衣柜
     * 会多出两扇悬在柜体外的门（展开校验发现不了 —— 它们都是合法零件）。 */
    { name: 'gap', shape: 'box', size: ['$w-20', '$h-200', 10], at: [0, 90, '$d/2-14'], material: { color: '#2a2724', roughness: .9 } },
    { name: 'door', shape: 'rbox', size: ['($w-60)/$doors-14', '$h-230', 20], radius: 4, at: ['-$w/2+30+($w-60)/$doors/2', 100, '$d/2-8'], repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
    /* 竖拉手（只在最外侧那扇门上有） */
    { name: 'handle', shape: 'cyl', r: 9, h: 260, seg: 12, at: ['-$w/2+30+($w-60)/$doors-24', 1000, '$d/2+14'], material: BRASS },
  ],
};

/** 梳妆台：台面 + 抽屉 + 圆镜 + 四条斜腿 */
const dresser = {
  name: 'dsl-dresser',
  height: 760,
  material: WALNUT,
  parts: [
    { name: 'top', shape: 'rbox', size: ['$w+20', 34, '$d+16'], radius: 8, at: [0, 726, 0], material: WALNUT },
    { name: 'body', shape: 'box', size: ['$w-60', 130, '$d-40'], at: [0, 600, 0], material: WALNUT },
    { name: 'drawer', shape: 'rbox', size: ['$w-120', 110, 16], radius: 4, at: [0, 600, '$d/2-16'], material: { color: '#7d5f45', roughness: .5 } },
    { name: 'knob', shape: 'cyl', r: 15, h: 22, seg: 14, at: [0, 640, '$d/2+2'], rot: [90, 0, 0], material: BRASS },
    /* 斜腿：rod 从脚下到台面下 */
    { name: 'leg', shape: 'rod', a: ['-$w/2+40', 0, '$d/2-40'], b: ['-$w/2+70', 600, '$d/2-70'], r0: 14, r1: 18, seg: 12, mirror: 'xz', material: WALNUT },
    /* 镜子：杆 + 圆盘 */
    { name: 'mirror-stem', shape: 'cyl', r: 12, h: 320, seg: 12, at: [0, 760, '-$d/2+60'], material: BRASS },
    { name: 'mirror', shape: 'cyl', r: 220, h: 14, seg: 40, at: [0, 1080, '-$d/2+60'], rot: [90, 0, 0], material: { color: '#dfeaee', roughness: .06, metalness: .55 } },
  ],
};

/** 书桌：台面 + 侧板 + 横撑 + 抽屉 + 显示器 */
const desk = {
  name: 'dsl-desk',
  height: 750,
  material: WOOD,
  parts: [
    { name: 'top', shape: 'rbox', size: ['$w', 30, '$d'], radius: 5, at: [0, 720, 0], material: WOOD },
    { name: 'side', shape: 'box', size: [28, 720, '$d-40'], at: ['-$w/2+40', 0, 0], mirror: 'x', material: { color: '#a67d55', roughness: .55 } },
    { name: 'brace', shape: 'box', size: ['$w-110', 26, 26], at: [0, 640, 0], material: METAL },
    { name: 'drawer', shape: 'rbox', size: ['$w*0.34', 120, 18], radius: 4, at: ['$w/2-$w*0.17-40', 590, '$d/2-10'], material: { color: '#e6dccc', roughness: .55 } },
    /* 显示器：底座 + 支杆 + 屏 */
    { name: 'mon-base', shape: 'rbox', size: [240, 16, 160], radius: 8, at: [0, 750, '-$d/2+160'], material: METAL },
    { name: 'mon-stem', shape: 'cyl', r: 16, h: 200, seg: 12, at: [0, 766, '-$d/2+160'], material: METAL },
    { name: 'mon', shape: 'rbox', size: [620, 370, 18], radius: 6, at: [0, 966, '-$d/2+150'], material: { color: '#1d1d1f', roughness: .4 } },
    { name: 'mon-screen', shape: 'box', size: [596, 346, 4], at: [0, 976, '-$d/2+164'], material: { color: '#27405c', roughness: .12, emissive: '#27405c', emissiveIntensity: .3 } },
  ],
};

/** 书架：侧板 + 背板 + 五层隔板 + 踢脚 */
const bookshelf = {
  name: 'dsl-bookshelf',
  height: 1800,
  material: { color: '#9a7355', roughness: .55 },
  parts: [
    { name: 'side', shape: 'box', size: [26, 1800, '$d'], at: ['-$w/2+13', 0, 0], mirror: 'x', material: { color: '#9a7355', roughness: .55 } },
    { name: 'back', shape: 'box', size: ['$w-52', 1800, 10], at: [0, 0, '-$d/2+5'], material: { color: '#8a664a', roughness: .7 } },
    { name: 'board', shape: 'box', size: ['$w-52', 20, '$d-30'], at: [0, 12, 0], repeat: { count: 6, step: [0, 340, 0] }, material: { color: '#b08968', roughness: .55 } },
    { name: 'kick', shape: 'box', size: ['$w-52', 60, 18], at: [0, 0, '$d/2-9'], material: { color: '#7d5b41', roughness: .7 } },
  ],
};

/** 单人椅 / 餐椅：坐面 + 靠背 + 四腿 + 横撑 */
const chair = {
  name: 'dsl-chair',
  height: 880,
  material: WOOD,
  parts: [
    { name: 'seat', shape: 'rbox', size: ['$w-60', 46, '$d-60'], radius: 12, at: [0, 440, 0], material: WOOD },
    { name: 'cushion', shape: 'rbox', size: ['$w-90', 44, '$d-90'], radius: 16, at: [0, 486, 0], material: FABRIC('#cfc6b8') },
    { name: 'back-post', shape: 'rod', a: ['-$w/2+40', 440, '$d/2-50'], b: ['-$w/2+40', 880, '$d/2-70'], r0: 13, r1: 13, seg: 10, mirror: 'x', material: WOOD },
    { name: 'back', shape: 'rbox', size: ['$w-90', 150, 26], radius: 10, at: [0, 660, '$d/2-62'], rot: [-8, 0, 0], material: WOOD },
    { name: 'leg', shape: 'rod', a: ['-$w/2+40', 0, '$d/2-50'], b: ['-$w/2+34', 440, '$d/2-44'], r0: 11, r1: 15, seg: 10, mirror: 'xz', material: WOOD },
  ],
};

/** 飘窗垫：软垫 + 两个靠枕 + 边条 */
const baycushion = {
  name: 'dsl-baycushion',
  height: 540,
  material: FABRIC('#e7dccd'),
  parts: [
    { name: 'pad', shape: 'rbox', size: ['$w', 90, '$d'], radius: 26, at: [0, 450, 0], material: FABRIC('#e7dccd') },
    { name: 'piping', shape: 'rbox', size: ['$w+10', 24, '$d+10'], radius: 12, at: [0, 440, 0], material: FABRIC('#d8c9b4') },
    { name: 'bolster', shape: 'rbox', size: ['$w-80', 260, 120], radius: 46, at: [0, 540, '-$d/2+120'], rot: [18, 0, 0], material: FABRIC('#ffffff') },
    { name: 'bolster2', shape: 'rbox', size: ['$w-80', 260, 120], radius: 46, at: [0, 540, '$d/2-120'], rot: [-18, 0, 0], material: FABRIC('#f0e6d6') },
  ],
};

/** 婴儿床：床板 + 四角立柱 + 栏杆（横杆阵列） */
const crib = {
  name: 'dsl-crib',
  height: 980,
  material: WOOD,
  parts: [
    { name: 'mattress', shape: 'rbox', size: ['$w-90', 90, '$d-90'], radius: 20, at: [0, 300, 0], material: FABRIC('#ffffff') },
    { name: 'post', shape: 'rbox', size: [42, 980, 42], radius: 10, at: ['-$w/2+21', 0, '-$d/2+21'], mirror: 'xz', material: WOOD },
    { name: 'rail-h', shape: 'box', size: ['$w-60', 30, 28], at: [0, 900, '-$d/2+21'], material: WOOD },
    { name: 'rail-h2', shape: 'box', size: ['$w-60', 30, 28], at: [0, 900, '$d/2-21'], material: WOOD },
    { name: 'rail-v', shape: 'box', size: [28, 30, '$d-60'], at: ['-$w/2+21', 900, 0], material: WOOD },
    { name: 'rail-v2', shape: 'box', size: [28, 30, '$d-60'], at: ['$w/2-21', 900, 0], material: WOOD },
    /* 竖栏杆：沿长边与短边各排一列 */
    { name: 'slat', shape: 'box', size: [16, 560, 16], at: ['-$w/2+90', 290, '-$d/2+21'], repeat: { count: '$w>1100 ? 12 : 9', step: ['($w-180)/($w>1100 ? 11 : 8)', 0, 0] }, material: WOOD },
    { name: 'slat2', shape: 'box', size: [16, 560, 16], at: ['-$w/2+21', 290, '-$d/2+90'], repeat: { count: 7, step: [0, 0, '($d-180)/6'] }, material: WOOD },
  ],
};

/* ============================================================
 *  客厅
 * ============================================================ */

/** 沙发：坐垫 + 靠垫 + 扶手 + 靠背 + 四腿（双人 / 三人同一份） */
const sofa = {
  name: 'dsl-sofa',
  height: 800,
  material: FABRIC('#b7c4b0'),
  vars: { seats: '$w>2200 ? 3 : 2', armW: 180 },
  parts: [
    { name: 'base', shape: 'rbox', size: ['$w', 160, '$d'], radius: 30, at: [0, 120, 0], material: FABRIC('#a9b7a2') },
    { name: 'back', shape: 'rbox', size: ['$w', 620, 200], radius: 50, at: [0, 160, '-$d/2+100'], rot: [-6, 0, 0], material: FABRIC('#a9b7a2') },
    { name: 'arm', shape: 'rbox', size: ['$armW', 480, '$d'], radius: 60, at: ['-$w/2+$armW/2', 140, 0], mirror: 'x', material: FABRIC('#a9b7a2') },
    /* 坐垫：按座位数分 —— repeat 一行搞定（写成 seat/seat2/seat3 的话，
     * 双人沙发会多出一个悬空的坐垫）。
     * max(60, …)：窄沙发（$w=500）时 ($w-2*$armW-40) 会算成负数，
     * 负尺寸零件会被展开校验拒掉（那是对的，是真 bug 不是要藏的东西）。 */
    { name: 'seat', shape: 'rbox', size: ['max(60, ($w-2*$armW-40)/$seats-20)', 140, 'max(60, $d-260)'], radius: 44, at: ['-$w/2+$armW+20+($w-2*$armW-40)/$seats/2', 280, 20], repeat: { count: '$seats', step: ['($w-2*$armW-40)/$seats', 0, 0] }, material: FABRIC('#b7c4b0') },
    /* 靠垫 */
    { name: 'cushion', shape: 'rbox', size: ['max(50, ($w-2*$armW-40)/$seats-30)', 380, 130], radius: 40, at: ['-$w/2+$armW+20+($w-2*$armW-40)/$seats/2', 500, '-$d/2+190'], rot: [-14, 0, 0], material: FABRIC('#c4d0bd') },
    { name: 'leg', shape: 'rod', a: ['-$w/2+60', 0, '$d/2-60'], b: ['-$w/2+55', 120, '$d/2-55'], r0: 13, r1: 17, seg: 10, mirror: 'xz', material: WALNUT },
  ],
};

/** 单人沙发 / 休闲椅 */
const armchair = {
  name: 'dsl-armchair',
  height: 820,
  material: FABRIC('#d6b99a'),
  parts: [
    { name: 'base', shape: 'rbox', size: ['$w', 160, '$d'], radius: 30, at: [0, 120, 0], material: FABRIC('#c9ab8c') },
    { name: 'back', shape: 'rbox', size: ['$w', 560, 190], radius: 60, at: [0, 160, '-$d/2+95'], rot: [-8, 0, 0], material: FABRIC('#c9ab8c') },
    { name: 'arm', shape: 'rbox', size: [150, 420, '$d'], radius: 56, at: ['-$w/2+75', 140, 0], mirror: 'x', material: FABRIC('#c9ab8c') },
    { name: 'seat', shape: 'rbox', size: ['max(60, $w-380)', 140, 'max(60, $d-250)'], radius: 44, at: [0, 280, 20], material: FABRIC('#d6b99a') },
    { name: 'cushion', shape: 'rbox', size: ['max(50, $w-400)', 300, 120], radius: 38, at: [0, 470, '-$d/2+170'], rot: [-14, 0, 0], material: FABRIC('#e0c4a6') },
    { name: 'leg', shape: 'rod', a: ['-$w/2+50', 0, '$d/2-50'], b: ['-$w/2+46', 120, '$d/2-46'], r0: 12, r1: 16, seg: 10, mirror: 'xz', material: WALNUT },
  ],
};

/** 茶几：台面 + 下层板 + 四腿 */
const coffeetable = {
  name: 'dsl-coffeetable',
  height: 420,
  material: STONE,
  parts: [
    { name: 'top', shape: 'rbox', size: ['$w', 36, '$d'], radius: 12, at: [0, 384, 0], material: STONE },
    { name: 'shelf', shape: 'rbox', size: ['$w-140', 20, '$d-140'], radius: 8, at: [0, 130, 0], material: { color: '#d8c9b4', roughness: .6 } },
    { name: 'leg', shape: 'rod', a: ['-$w/2+60', 0, '$d/2-60'], b: ['-$w/2+54', 384, '$d/2-54'], r0: 12, r1: 16, seg: 10, mirror: 'xz', material: METAL },
  ],
};

/** 电视柜：柜体 + 抽屉面 + 矮脚 */
const tvstand = {
  name: 'dsl-tvstand',
  height: 500,
  material: WOOD,
  vars: { drawers: '$w>2000 ? 3 : 2' },
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', 380, '$d'], radius: 8, at: [0, 100, 0], material: WOOD },
    /* 抽屉面按抽屉数分 —— 写成 front/front2/front3 的话，
     * 2 抽屉的柜子会多出一个悬空抽屉面（展开校验发现不了）。 */
    { name: 'front', shape: 'rbox', size: ['max(40, ($w-60)/$drawers-16)', 300, 16], radius: 4, at: ['-$w/2+30+($w-60)/$drawers/2', 140, '$d/2-6'], repeat: { count: '$drawers', step: ['($w-60)/$drawers', 0, 0] }, material: { color: '#e3d4bc', roughness: .5 } },
    { name: 'pull', shape: 'box', size: [160, 14, 14], at: ['-$w/2+30+($w-60)/$drawers/2', 300, '$d/2+8'], material: BRASS },
    { name: 'leg', shape: 'cyl', r: 14, r2: 11, h: 100, seg: 12, at: ['-$w/2+60', 0, '-$d/2+50'], mirror: 'xz', material: METAL },
  ],
};

/** 边几：圆台面 + 收分腿 + 下层板 */
const sidetable = {
  name: 'dsl-sidetable',
  height: 560,
  material: WOOD,
  parts: [
    { name: 'top', shape: 'cyl', r: '$w/2', h: 30, seg: 40, at: [0, 530, 0], material: WOOD },
    { name: 'shelf', shape: 'cyl', r: '$w/2*0.78', h: 16, seg: 36, at: [0, 180, 0], material: { color: '#a97f57', roughness: .6 } },
    { name: 'stem', shape: 'cyl', r: 26, r2: 34, h: 530, seg: 16, at: [0, 0, 0], material: BRASS },
    { name: 'base', shape: 'cyl', r: '$w/2*0.72', h: 18, seg: 36, at: [0, 0, 0], material: BRASS },
  ],
};

/** 地毯：三层叠色（带描边） */
const rug = {
  name: 'dsl-rug',
  height: 14,
  material: FABRIC('#d9cbb8'),
  parts: [
    { name: 'base', shape: 'rbox', size: ['$w', 12, '$d'], radius: 6, at: [0, 0, 0], material: FABRIC('#d9cbb8') },
    { name: 'inner', shape: 'rbox', size: ['$w-160', 4, '$d-160'], radius: 4, at: [0, 12, 0], material: FABRIC('#c5b49c') },
    { name: 'core', shape: 'rbox', size: ['$w-280', 4, '$d-280'], radius: 4, at: [0, 16, 0], material: FABRIC('#e3d8c8') },
  ],
};

/** 绿植：陶盆 + 土 + 主干 + 叶片（径向阵列） */
const plant = {
  name: 'dsl-plant',
  height: 1200,
  material: FABRIC('#5f8f4e'),
  parts: [
    { name: 'pot', shape: 'lathe', seg: 36, at: [0, 0, 0], material: { color: '#d9d2c5', roughness: .6, side: 2 },
      profile: [[0, 0], ['$w*0.38', 0], ['$w*0.42', 40], ['$w*0.48', 300], ['$w*0.5', 360], ['$w*0.46', 360], ['$w*0.44', 330], [0, 330]] },
    { name: 'soil', shape: 'cyl', r: '$w*0.44', h: 12, seg: 28, at: [0, 330, 0], material: { color: '#4a3a2c', roughness: .95 } },
    { name: 'stem', shape: 'rod', a: [0, 340, 0], b: [20, '$h-260', -10], r0: 18, r1: 10, seg: 8, material: { color: '#6b5540', roughness: .8 } },
    { name: 'leaf', shape: 'blob', r: [140, 16, 70], seg: 14, at: ['$w*0.22', '$h-380', 0], rot: [0, 0, -18], repeat: { count: 12, radius: '$w*0.2' }, material: { color: '#5f8f4e', roughness: .6, side: 2 } },
  ],
};

/** 落地灯：底盘 + 灯杆 + 灯罩（旋转体）+ 灯泡 */
const floorlamp = {
  name: 'dsl-floorlamp',
  height: 1580,
  material: BRASS,
  parts: [
    { name: 'base', shape: 'cyl', r: 170, h: 30, seg: 36, at: [0, 0, 0], material: BRASS },
    { name: 'pole', shape: 'cyl', r: 12, h: 1400, seg: 14, at: [0, 30, 0], material: METAL },
    { name: 'shade', shape: 'lathe', seg: 40, at: [0, 1080, 0], material: { color: '#f2ece1', roughness: .92, side: 2 },
      profile: [[36, 0], [150, 10], [172, 190], [150, 336], [36, 344]] },
    { name: 'bulb', shape: 'blob', r: [34, 34, 34], seg: 12, at: [0, 1240, 0], material: { color: '#fff6dd', emissive: '#ffdca0', emissiveIntensity: .8 } },
  ],
};

/** 玄关柜 / 鞋柜：柜体 + 门板 + 悬空灯带 */
const shoecab = {
  name: 'dsl-shoecab',
  height: 1000,
  material: PAINT,
  vars: { doors: '$w>1200 ? 2 : 1' },
  parts: [
    { name: 'body', shape: 'box', size: ['$w', 840, '$d'], at: [0, 160, 0], material: PAINT },
    { name: 'light', shape: 'box', size: ['$w-80', 14, 24], at: [0, 146, '$d/2-40'], material: { color: '#fff7e6', emissive: '#ffe9c4', emissiveIntensity: .8 } },
    { name: 'door', shape: 'rbox', size: ['($w-40)/$doors-14', 760, 18], radius: 4, at: ['-$w/2+20+($w-40)/$doors/2', 180, '$d/2-6'], repeat: { count: '$doors', step: ['($w-40)/$doors', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
    { name: 'top', shape: 'rbox', size: ['$w+16', 26, '$d+12'], radius: 6, at: [0, 1000, 0], material: WALNUT },
  ],
};

/* ============================================================
 *  餐厨
 * ============================================================ */

/** 餐桌：台面 + 桌腿 + 横撑 */
const table = {
  name: 'dsl-table',
  height: 750,
  material: WOOD,
  parts: [
    { name: 'top', shape: 'rbox', size: ['$w', 36, '$d'], radius: 10, at: [0, 714, 0], material: WOOD },
    { name: 'apron', shape: 'box', size: ['$w-220', 70, '$d-220'], at: [0, 644, 0], material: { color: '#a67d55', roughness: .55 } },
    { name: 'leg', shape: 'rod', a: ['-$w/2+80', 0, '$d/2-80'], b: ['-$w/2+72', 714, '$d/2-72'], r0: 16, r1: 22, seg: 12, mirror: 'xz', material: WALNUT },
  ],
};

/** 圆桌：旋转体底座 + 圆台面 */
const roundtable = {
  name: 'dsl-roundtable',
  height: 750,
  material: WOOD,
  parts: [
    { name: 'pedestal', shape: 'lathe', seg: 36, at: [0, 0, 0], material: WALNUT,
      profile: [[250, 0], [250, 16], [200, 36], [60, 130], [45, 360], [50, 620], [120, 700], [180, 714]] },
    { name: 'top', shape: 'cyl', r: '$w/2', h: 36, seg: 48, at: [0, 714, 0], material: WOOD },
  ],
};

/** 吧椅：圆座 + 支柱 + 脚踏环 */
const barstool = {
  name: 'dsl-barstool',
  height: 760,
  material: { color: '#6b5d4c', roughness: .6 },
  parts: [
    { name: 'seat', shape: 'lathe', seg: 32, at: [0, 700, 0], material: { color: '#6b5d4c', roughness: .6 },
      profile: [[0, 0], ['$w*0.44', 0], ['$w*0.48', 20], ['$w*0.46', 46], ['$w*0.40', 62], [0, 62]] },
    { name: 'stem', shape: 'cyl', r: 24, r2: 30, h: 700, seg: 14, at: [0, 0, 0], material: METAL },
    { name: 'base', shape: 'cyl', r: '$w*0.42', h: 20, seg: 32, at: [0, 0, 0], material: METAL },
    { name: 'ring', shape: 'ring', R: '$w*0.34', r: 10, at: [0, 280, 0], material: METAL },
  ],
};

/** 岛台：柜体 + 台面 + 瀑布侧板 */
const island = {
  name: 'dsl-island',
  height: 900,
  material: PAINT,
  parts: [
    { name: 'kick', shape: 'box', size: ['$w-120', 100, '$d-260'], at: [0, 0, 0], material: { color: '#4a4641', roughness: .8 } },
    { name: 'body', shape: 'box', size: ['$w-60', 740, '$d-120'], at: [0, 100, 0], material: PAINT },
    { name: 'top', shape: 'rbox', size: ['$w+20', 46, '$d'], radius: 8, at: [0, 840, 0], material: STONE },
    { name: 'waterfall', shape: 'box', size: [40, 840, '$d'], at: ['-$w/2+20', 0, 0], material: STONE },
    { name: 'waterfall2', shape: 'box', size: [40, 840, '$d'], at: ['$w/2-20', 0, 0], material: STONE },
    { name: 'front', shape: 'rbox', size: ['$w-140', 380, 16], radius: 4, at: [0, 320, '$d/2-66'], material: { color: '#f2ebdf', roughness: .5 } },
  ],
};

/** 橱柜台面：柜体 + 台面 + 挡水 + 吊柜 */
const counter = {
  name: 'dsl-counter',
  height: 2200,
  material: PAINT,
  vars: { doors: '$w>1500 ? 3 : 2' },
  parts: [
    { name: 'kick', shape: 'box', size: ['max(20, $w-40)', 100, 'max(20, $d-120)'], at: [0, 0, 0], material: { color: '#4a4641', roughness: .8 } },
    { name: 'body', shape: 'box', size: ['$w', 720, 'max(20, $d-40)'], at: [0, 100, 0], material: PAINT },
    /* 地柜门 + 吊柜门按门数分（写成 door/door2 的话，窄台面会多出一扇悬空门） */
    { name: 'door', shape: 'rbox', size: ['max(40, ($w-60)/$doors-16)', 560, 16], radius: 4, at: ['-$w/2+30+($w-60)/$doors/2', 160, '$d/2-24'], repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
    { name: 'counter', shape: 'rbox', size: ['$w+16', 40, '$d+10'], radius: 4, at: [0, 820, 0], material: STONE },
    { name: 'backsplash', shape: 'box', size: ['$w', 600, 12], at: [0, 860, '-$d/2+6'], material: { color: '#efece6', roughness: .3 } },
    /* 吊柜 */
    { name: 'upper', shape: 'box', size: ['$w', 700, 330], at: [0, 1480, '-$d/2+165'], material: PAINT },
    { name: 'upper-door', shape: 'rbox', size: ['max(40, ($w-60)/$doors-16)', 640, 16], radius: 4, at: ['-$w/2+30+($w-60)/$doors/2', 1500, '-$d/2+336'], repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
    { name: 'underlight', shape: 'box', size: ['max(20, $w-60)', 12, 20], at: [0, 1466, '-$d/2+300'], material: { color: '#fff7e6', emissive: '#ffe9c4', emissiveIntensity: .8 } },
  ],
};

/** 餐边柜 / 收纳柜：柜体 + 门板 + 台面 + 踢脚 */
const cabinet = {
  name: 'dsl-cabinet',
  height: 900,
  material: PAINT,
  vars: { doors: '$w>1500 ? 3 : ($w>800 ? 2 : 1)' },
  parts: [
    { name: 'kick', shape: 'box', size: ['$w-60', 100, '$d-80'], at: [0, 0, 0], material: { color: '#4a4641', roughness: .8 } },
    { name: 'body', shape: 'box', size: ['$w', 720, '$d-20'], at: [0, 100, 0], material: PAINT },
    { name: 'top', shape: 'rbox', size: ['$w+16', 30, '$d+10'], radius: 6, at: [0, 820, 0], material: WALNUT },
    { name: 'door', shape: 'rbox', size: ['($w-60)/$doors-16', 640, 18], radius: 4, at: ['-$w/2+30+($w-60)/$doors/2', 140, '$d/2-8'], repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
  ],
};

/* ============================================================
 *  卫浴
 * ============================================================ */

/** 马桶：底座 + 座圈 + 水箱 + 盖板 */
const toilet = {
  name: 'dsl-toilet',
  height: 780,
  material: CERAMIC,
  parts: [
    { name: 'tank', shape: 'rbox', size: ['$w*0.88', 400, '$d*0.24'], radius: 40, at: [0, 360, '-$d/2+$d*0.12'], material: CERAMIC },
    { name: 'tank-lid', shape: 'rbox', size: ['$w*0.9', 30, '$d*0.27'], radius: 12, at: [0, 760, '-$d/2+$d*0.135'], material: CERAMIC },
    { name: 'button', shape: 'cyl', r: 22, h: 10, seg: 16, at: [0, 790, '-$d/2+$d*0.135'], material: CHROME },
    { name: 'pedestal', shape: 'lathe', seg: 32, at: [0, 0, '$d*0.12'], material: CERAMIC,
      profile: [[0, 0], ['$w*0.28', 0], ['$w*0.3', 20], ['$w*0.26', 120], ['$w*0.28', 220], ['$w*0.42', 330], ['$w*0.45', 370]] },
    { name: 'bowl', shape: 'lathe', seg: 32, at: [0, 370, '$d*0.12'], material: CERAMIC,
      profile: [[0, 0], ['$w*0.42', 0], ['$w*0.45', 30], ['$w*0.44', 60], ['$w*0.3', 55], ['$w*0.28', 20], [0, 15]] },
    { name: 'seat', shape: 'cyl', r: '$w*0.45', h: 22, seg: 32, at: [0, 380, '$d*0.12'], material: { color: '#f4f4f2', roughness: .2 } },
  ],
};

/** 浴室柜：柜体 + 台面 + 台上盆 + 龙头 + 镜子 */
const vanity = {
  name: 'dsl-vanity',
  height: 820,
  material: PAINT,
  vars: { basins: '$w>1100 ? 2 : 1' },
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', 450, '$d'], radius: 8, at: [0, 330, 0], material: PAINT },
    /* 抽屉面按盆数分（写成 front/front2 的话，单盆柜会多出一个悬空面） */
    { name: 'front', shape: 'rbox', size: ['max(40, ($w-40)/$basins-16)', 400, 16], radius: 4, at: ['-$w/2+20+($w-40)/$basins/2', 340, '$d/2-6'], repeat: { count: '$basins', step: ['($w-40)/$basins', 0, 0] }, material: { color: '#f2ebdf', roughness: .5 } },
    { name: 'top', shape: 'rbox', size: ['$w+16', 34, '$d+10'], radius: 5, at: [0, 780, 0], material: { color: '#fafafa', roughness: .18 } },
    /* 台上盆：旋转体。1 个盆居中，2 个盆左右分。
     * 盆 / 龙头都用 repeat：单盆柜不该凭空多出一个盆 + 一根龙头。 */
    { name: 'basin', shape: 'lathe', seg: 32, at: ['$basins>1 ? -$w*0.25 : 0', 814, 30], material: CERAMIC,
      profile: [[0, 0], ['$w*0.16', 0], ['$w*0.18', 30], ['$w*0.17', 120], ['$w*0.1', 110], ['$w*0.09', 30], [0, 25]],
      repeat: { count: '$basins', step: ['$basins>1 ? $w*0.5 : 0', 0, 0] } },
    /* 龙头：立柱 + 横臂 */
    { name: 'tap', shape: 'cyl', r: 20, r2: 24, h: 260, seg: 12, at: ['$basins>1 ? -$w*0.25 : 0', 814, '-$d/2+70'], material: CHROME,
      repeat: { count: '$basins', step: ['$basins>1 ? $w*0.5 : 0', 0, 0] } },
    { name: 'tap-arm', shape: 'rod', a: ['$basins>1 ? -$w*0.25 : 0', 1060, '-$d/2+70'], b: ['$basins>1 ? -$w*0.25 : 0', 1060, '-$d/2+170'], r0: 16, r1: 16, seg: 10, material: CHROME,
      repeat: { count: '$basins', step: ['$basins>1 ? $w*0.5 : 0', 0, 0] } },
    /* 镜子 */
    { name: 'mirror', shape: 'rbox', size: ['$w*0.8', 820, 18], radius: 8, at: [0, 1140, '-$d/2+9'], material: { color: '#dfeaee', roughness: .06, metalness: .55 } },
  ],
};

/** 淋浴房：底盘 + 三面玻璃 + 边框 + 花洒 */
const shower = {
  name: 'dsl-shower',
  height: 2000,
  material: GLASS,
  parts: [
    { name: 'tray', shape: 'rbox', size: ['$w', 50, '$d'], radius: 10, at: [0, 0, 0], material: { color: '#f4f4f2', roughness: .3 } },
    { name: 'drain', shape: 'box', size: ['$w*0.6', 6, 50], at: [0, 50, '-$d/2+80'], material: { color: '#9aa1a8', roughness: .3, metalness: .8 } },
    { name: 'glass-back', shape: 'box', size: ['$w', 1950, 10], at: [0, 50, '-$d/2+5'], material: GLASS },
    { name: 'glass-side', shape: 'box', size: [10, 1950, '$d'], at: ['$w/2-5', 50, 0], material: GLASS },
    { name: 'frame-h', shape: 'box', size: ['$w', 22, 22], at: [0, 1980, '$d/2-11'], material: { color: '#b9bdc0', roughness: .3, metalness: .8 } },
    { name: 'frame-v', shape: 'box', size: [22, 1950, 22], at: ['$w/2-11', 50, '$d/2-11'], material: { color: '#b9bdc0', roughness: .3, metalness: .8 } },
    /* 花洒：立管 + 顶喷 */
    { name: 'pipe', shape: 'cyl', r: 14, h: 1600, seg: 10, at: ['-$w*0.25', 60, '-$d/2+40'], material: CHROME },
    { name: 'head', shape: 'cyl', r: 110, h: 20, seg: 24, at: ['-$w*0.25', 1660, '-$d/2+150'], material: CHROME },
    { name: 'mixer', shape: 'cyl', r: 40, h: 60, seg: 16, at: ['-$w*0.25', 900, '-$d/2+40'], material: CHROME },
  ],
};

/** 浴缸：外壳 + 内胆 + 龙头 */
const bathtub = {
  name: 'dsl-bathtub',
  height: 560,
  material: CERAMIC,
  parts: [
    { name: 'shell', shape: 'shell', size: ['$w', '$d'], h: 560, t: 70, radius: 140, at: [0, 0, 0], material: CERAMIC },
    { name: 'inner', shape: 'rbox', size: ['$w-140', 120, '$d-140'], radius: 100, at: [0, 0, 0], material: CERAMIC },
    { name: 'water', shape: 'rbox', size: ['$w-160', 8, '$d-160'], radius: 90, at: [0, 400, 0], material: { color: '#bfe0ea', roughness: .03, transparent: true, opacity: .6 } },
    { name: 'tap', shape: 'rod', a: ['$w/2-40', 500, 0], b: ['$w/2-110', 660, 0], r0: 16, r1: 16, seg: 10, material: CHROME },
    { name: 'tap2', shape: 'rod', a: ['$w/2-40', 660, 0], b: ['$w/2-40', 660, 160], r0: 16, r1: 16, seg: 10, material: CHROME },
  ],
};

/** 洗衣机 / 烘干机：箱体 + 门圈 + 面板 */
const washer = {
  name: 'dsl-washer',
  height: 850,
  material: { color: '#e6ebee', roughness: .35 },
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', 810, '$d'], radius: 22, at: [0, 40, 0], material: { color: '#e6ebee', roughness: .35 } },
    { name: 'panel', shape: 'box', size: ['$w-60', 90, 12], at: [0, 720, '$d/2+2'], material: { color: '#f2f5f7', roughness: .25 } },
    { name: 'screen', shape: 'box', size: [110, 34, 6], at: ['$w*0.16', 740, '$d/2+8'], material: { color: '#1f6f6a', emissive: '#1f6f6a', emissiveIntensity: .5 } },
    { name: 'knob', shape: 'cyl', r: 30, r2: 30, h: 22, seg: 18, at: ['-$w*0.02', 740, '$d/2+6'], rot: [90, 0, 0], material: { color: '#c7cfd5', roughness: .25, metalness: .7 } },
    { name: 'ring', shape: 'ring', R: '$w*0.3', r: 26, at: [0, 400, '$d/2+10'], material: { color: '#c7cfd5', roughness: .25, metalness: .7 } },
    { name: 'drum', shape: 'cyl', r: '$w*0.28', h: 10, seg: 28, at: [0, 400, '$d/2+4'], rot: [90, 0, 0], material: { color: '#1b1f22', roughness: .6 } },
  ],
};

/* ============================================================
 *  家电 / 书房
 * ============================================================ */

/** 冰箱：箱体 + 门缝 + 把手 + 显示屏 */
const fridge = {
  name: 'dsl-fridge',
  height: 1800,
  material: { color: '#dfe4e8', roughness: .28, metalness: .45 },
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', '$h-60', '$d'], radius: 24, at: [0, 60, 0], material: { color: '#dfe4e8', roughness: .28, metalness: .45 } },
    { name: 'gap', shape: 'box', size: ['$w-20', 14, 6], at: [0, '$h*0.66', '$d/2+2'], material: { color: '#2a2c2e', roughness: .8 } },
    { name: 'handle', shape: 'cyl', r: 12, h: 500, seg: 12, at: ['$w/2-70', 900, '$d/2+26'], material: { color: '#c7cfd5', roughness: .25, metalness: .8 } },
    { name: 'handle2', shape: 'cyl', r: 12, h: 260, seg: 12, at: ['$w/2-70', 1150, '$d/2+26'], material: { color: '#c7cfd5', roughness: .25, metalness: .8 } },
    { name: 'screen', shape: 'box', size: [100, 140, 6], at: ['-$w/4', 1250, '$d/2+6'], material: { color: '#2a6f8f', emissive: '#2a6f8f', emissiveIntensity: .4 } },
  ],
};

/** 燃气灶：台面玻璃 + 灶眼 + 锅架 + 挡板 */
const stove = {
  name: 'dsl-stove',
  height: 900,
  material: { color: '#0d0d0e', roughness: .06, metalness: .3 },
  vars: { burners: '$w>1000 ? 4 : 2' },
  parts: [
    { name: 'glass', shape: 'rbox', size: ['$w', 14, '$d'], radius: 4, at: [0, 862, 0], material: { color: '#0d0d0e', roughness: .06, metalness: .3 } },
    /* 灶眼数按台面宽度分 —— 写成 burner/burner2 的话，
     * 双灶的炉子会多出两个悬空灶眼（展开校验发现不了）。 */
    { name: 'burner', shape: 'cyl', r: 85, r2: 90, h: 8, seg: 24, at: ['-$w/4', 876, 0], material: { color: '#2b2b2b', roughness: .5 },
      repeat: { count: '$burners', step: ['$w/$burners', 0, 0] } },
    { name: 'cap', shape: 'cyl', r: 45, r2: 50, h: 14, seg: 20, at: ['-$w/4', 884, 0], material: { color: '#6b5a45', roughness: .35, metalness: .7 },
      repeat: { count: '$burners', step: ['$w/$burners', 0, 0] } },
    { name: 'grate', shape: 'box', size: ['$w*0.3', 8, '$d*0.7'], at: ['-$w/4', 898, 0], material: { color: '#1c1c1c', roughness: .6 },
      repeat: { count: '$burners', step: ['$w/$burners', 0, 0] } },
    { name: 'hood', shape: 'rbox', size: ['$w', 60, 500], radius: 8, at: [0, 1550, '-$d/2+250'], material: { color: '#b9bec3', roughness: .3, metalness: .8 } },
  ],
};

/** 水槽：台面 + 盆体 + 龙头 */
const ksink = {
  name: 'dsl-ksink',
  height: 900,
  material: { color: '#c7ccd1', roughness: .28, metalness: .85 },
  parts: [
    { name: 'deck', shape: 'rbox', size: ['$w', 12, '$d'], radius: 4, at: [0, 862, 0], material: { color: '#c7ccd1', roughness: .28, metalness: .85 } },
    { name: 'bowl', shape: 'shell', size: ['$w*0.7', '$d*0.66'], h: 180, t: 16, radius: 50, at: [0, 700, 30], material: { color: '#9aa1a8', roughness: .35, metalness: .8 } },
    { name: 'tap', shape: 'cyl', r: 22, r2: 26, h: 240, seg: 12, at: ['$w*0.3', 874, '-$d/2+70'], material: { color: '#eef0f2', roughness: .08, metalness: 1 } },
    { name: 'spout', shape: 'rod', a: ['$w*0.3', 1100, '-$d/2+70'], b: ['$w*0.3', 1090, '-$d/2+200'], r0: 16, r1: 16, seg: 10, material: { color: '#eef0f2', roughness: .08, metalness: 1 } },
  ],
};

/** 办公椅：座垫 + 靠背 + 扶手 + 升降柱 + 五星脚 */
const officechair = {
  name: 'dsl-officechair',
  height: 1100,
  material: { color: '#4a4f55', roughness: .8 },
  parts: [
    { name: 'seat', shape: 'rbox', size: ['$w', 90, '$d'], radius: 30, at: [0, 460, 0], material: { color: '#4a4f55', roughness: .8 } },
    { name: 'back', shape: 'rbox', size: ['$w*0.86', 520, 80], radius: 30, at: [0, 560, '-$d/2+40'], rot: [-10, 0, 0], material: { color: '#4a4f55', roughness: .8 } },
    { name: 'stem', shape: 'cyl', r: 34, r2: 34, h: 460, seg: 14, at: [0, 0, 0], material: { color: '#8f959b', roughness: .3, metalness: .7 } },
    { name: 'hub', shape: 'cyl', r: 60, r2: 60, h: 60, seg: 16, at: [0, 0, 0], material: { color: '#8f959b', roughness: .3, metalness: .7 } },
    { name: 'arm', shape: 'rbox', size: [60, 30, 260], radius: 12, at: ['-$w/2+40', 660, 0], mirror: 'x', material: { color: '#33383d', roughness: .7 } },
    { name: 'spoke', shape: 'rod', a: [0, 40, 0], b: ['$w*0.34', 40, 0], r0: 20, r1: 14, seg: 10, repeat: { count: 5, radius: 0 }, material: { color: '#33383d', roughness: .6 } },
  ],
};

/** 立式钢琴：琴体 + 琴盖 + 键盘 + 琴凳 */
const piano = {
  name: 'dsl-piano',
  height: 1250,
  material: { color: '#1f1d1b', roughness: .25 },
  parts: [
    { name: 'body', shape: 'rbox', size: ['$w', '$h', '$d'], radius: 10, at: [0, 0, 0], material: { color: '#1f1d1b', roughness: .25 } },
    { name: 'lid', shape: 'rbox', size: ['$w', 40, '$d*0.6'], radius: 8, at: [0, '$h', '-$d*0.2'], rot: [-8, 0, 0], material: { color: '#2a2724', roughness: .2 } },
    { name: 'keyboard', shape: 'box', size: ['$w*0.78', 30, 260], at: [0, 720, '$d/2-140'], material: { color: '#f7f5ef', roughness: .35 } },
    { name: 'keys-black', shape: 'box', size: ['$w*0.6', 14, 150], at: [0, 750, '$d/2-170'], material: { color: '#161616', roughness: .35 } },
    { name: 'pedal', shape: 'box', size: [220, 30, 120], at: [0, 60, '$d/2-60'], material: { color: '#c9a227', roughness: .3, metalness: .8 } },
  ],
};

/* ============================================================
 *  导出
 * ============================================================ */

/** 全部 DSL 家具：type → spec */
export const DSL_FURNITURE = Object.freeze({
  'dsl-bed': bed,
  'dsl-nightstand': nightstand,
  'dsl-wardrobe': wardrobe,
  'dsl-dresser': dresser,
  'dsl-desk': desk,
  'dsl-bookshelf': bookshelf,
  'dsl-chair': chair,
  'dsl-baycushion': baycushion,
  'dsl-crib': crib,
  'dsl-sofa': sofa,
  'dsl-armchair': armchair,
  'dsl-coffeetable': coffeetable,
  'dsl-tvstand': tvstand,
  'dsl-sidetable': sidetable,
  'dsl-rug': rug,
  'dsl-plant': plant,
  'dsl-floorlamp': floorlamp,
  'dsl-shoecab': shoecab,
  'dsl-table': table,
  'dsl-roundtable': roundtable,
  'dsl-barstool': barstool,
  'dsl-island': island,
  'dsl-counter': counter,
  'dsl-cabinet': cabinet,
  'dsl-toilet': toilet,
  'dsl-vanity': vanity,
  'dsl-shower': shower,
  'dsl-bathtub': bathtub,
  'dsl-washer': washer,
  'dsl-fridge': fridge,
  'dsl-stove': stove,
  'dsl-ksink': ksink,
  'dsl-officechair': officechair,
  'dsl-piano': piano,
});

export default DSL_FURNITURE;

/* ============================================================
 *  工厂：按尺寸造一件家具
 * ============================================================ */

/** 每件 DSL 家具的「默认摆法」：名字 / 尺寸 / 颜色 / 分类 / 是否画标签。
 *  尺寸取内建库的常用值 —— 这样「参数化床 1800×2000」和家具库里的
 *  「双人床 1.8m」长得一模一样，用户不会以为是另一件家具。 */
const KIT_META = Object.freeze({
  'dsl-bed':          { name: '床（参数化）',           w: 1800, d: 2000, color: '#c9d6df', cat: '卧室' },
  'dsl-nightstand':   { name: '床头柜（参数化）',       w: 450,  d: 400,  color: '#e8dccb', cat: '卧室' },
  'dsl-wardrobe':     { name: '衣柜（参数化）',         w: 2000, d: 600,  color: '#efe6d8', cat: '卧室' },
  'dsl-dresser':      { name: '梳妆台（参数化）',       w: 1000, d: 450,  color: '#efe6d8', cat: '卧室' },
  'dsl-desk':         { name: '书桌（参数化）',         w: 1200, d: 600,  color: '#e2cfb4', cat: '卧室' },
  'dsl-bookshelf':    { name: '书架（参数化）',         w: 1600, d: 350,  color: '#e2cfb4', cat: '卧室' },
  'dsl-chair':        { name: '椅子（参数化）',         w: 450,  d: 480,  color: '#cfc6b8', cat: '卧室' },
  'dsl-baycushion':   { name: '飘窗垫（参数化）',       w: 520,  d: 1800, color: '#e7dccd', cat: '卧室' },
  'dsl-crib':         { name: '婴儿床（参数化）',       w: 1250, d: 700,  color: '#efe3d0', cat: '卧室' },
  'dsl-sofa':         { name: '沙发（参数化）',         w: 2400, d: 900,  color: '#b7c4b0', cat: '客厅' },
  'dsl-armchair':     { name: '单人沙发（参数化）',     w: 850,  d: 850,  color: '#d6b99a', cat: '客厅' },
  'dsl-coffeetable':  { name: '茶几（参数化）',         w: 1300, d: 650,  color: '#e8dccb', cat: '客厅' },
  'dsl-tvstand':      { name: '电视柜（参数化）',       w: 2400, d: 400,  color: '#e2cfb4', cat: '客厅' },
  'dsl-sidetable':    { name: '边几（参数化）',         w: 500,  d: 500,  color: '#d9c3a3', cat: '客厅' },
  'dsl-rug':          { name: '地毯（参数化）',         w: 2400, d: 1700, color: '#d9cbb8', cat: '客厅' },
  'dsl-plant':        { name: '绿植（参数化）',         w: 500,  d: 500,  color: '#a9c39b', cat: '客厅' },
  'dsl-floorlamp':    { name: '落地灯（参数化）',       w: 450,  d: 450,  color: '#3d3a34', cat: '客厅', noLabel: true },
  'dsl-shoecab':      { name: '鞋柜（参数化）',         w: 1000, d: 350,  color: '#efe6d8', cat: '客厅' },
  'dsl-table':        { name: '餐桌（参数化）',         w: 1400, d: 800,  color: '#e2cfb4', cat: '餐厨' },
  'dsl-roundtable':   { name: '圆桌（参数化）',         w: 1000, d: 1000, color: '#e2cfb4', cat: '餐厨' },
  'dsl-barstool':     { name: '吧椅（参数化）',         w: 420,  d: 420,  color: '#6b5d4c', cat: '餐厨', noLabel: true },
  'dsl-island':       { name: '岛台（参数化）',         w: 1800, d: 900,  color: '#e9e5de', cat: '餐厨' },
  'dsl-counter':      { name: '橱柜台面（参数化）',     w: 1600, d: 600,  color: '#e9e5de', cat: '餐厨' },
  'dsl-cabinet':      { name: '餐边柜（参数化）',       w: 1600, d: 400,  color: '#efe6d8', cat: '餐厨' },
  'dsl-toilet':       { name: '马桶（参数化）',         w: 400,  d: 700,  color: '#ffffff', cat: '卫浴' },
  'dsl-vanity':       { name: '浴室柜（参数化）',       w: 800,  d: 500,  color: '#eef1f3', cat: '卫浴' },
  'dsl-shower':       { name: '淋浴房（参数化）',       w: 900,  d: 900,  color: '#e4edf2', cat: '卫浴' },
  'dsl-bathtub':      { name: '浴缸（参数化）',         w: 1600, d: 750,  color: '#eef3f6', cat: '卫浴' },
  'dsl-washer':       { name: '洗衣机（参数化）',       w: 600,  d: 600,  color: '#e6ebee', cat: '卫浴' },
  'dsl-fridge':       { name: '冰箱（参数化）',         w: 700,  d: 700,  color: '#dfe4e8', cat: '家电' },
  'dsl-stove':        { name: '燃气灶（参数化）',       w: 750,  d: 450,  color: '#dcdcdc', cat: '餐厨' },
  'dsl-ksink':        { name: '水槽（参数化）',         w: 800,  d: 450,  color: '#e1e6ea', cat: '餐厨' },
  'dsl-officechair':  { name: '办公椅（参数化）',       w: 620,  d: 620,  color: '#4a4f55', cat: '书房 · 休闲' },
  'dsl-piano':        { name: '立式钢琴（参数化）',     w: 1500, d: 600,  color: '#1f1d1b', cat: '书房 · 休闲' },
});

/** 每件 DSL 家具的默认高度（mm）。spec.height 才是权威，这里只是兜底。 */
const KIT_HEIGHT = Object.freeze({
  'dsl-bed': 620, 'dsl-nightstand': 520, 'dsl-wardrobe': 2200, 'dsl-dresser': 780,
  'dsl-desk': 750, 'dsl-bookshelf': 1800, 'dsl-chair': 860, 'dsl-baycushion': 120,
  'dsl-crib': 900, 'dsl-sofa': 820, 'dsl-armchair': 800, 'dsl-coffeetable': 420,
  'dsl-tvstand': 480, 'dsl-sidetable': 560, 'dsl-rug': 14, 'dsl-plant': 1400,
  'dsl-floorlamp': 1580, 'dsl-shoecab': 1000, 'dsl-table': 750, 'dsl-roundtable': 750,
  'dsl-barstool': 750, 'dsl-island': 900, 'dsl-counter': 900, 'dsl-cabinet': 900,
  'dsl-toilet': 780, 'dsl-vanity': 850, 'dsl-shower': 2000, 'dsl-bathtub': 560,
  'dsl-washer': 850, 'dsl-fridge': 1800, 'dsl-stove': 900, 'dsl-ksink': 900,
  'dsl-officechair': 1100, 'dsl-piano': 1250,
});

/** DSL 家具清单（给 UI / CLI 用）：type + 默认摆法 + 实际高度 */
export function listKitFurniture() {
  return Object.keys(DSL_FURNITURE).map(type => {
    const meta = KIT_META[type];
    const spec = DSL_FURNITURE[type];
    return Object.freeze({
      type,
      name: meta.name,
      w: meta.w, d: meta.d,
      h: spec.height ?? KIT_HEIGHT[type] ?? 800,
      color: meta.color,
      cat: meta.cat,
      noLabel: meta.noLabel === true,
      parametric: true,
    });
  });
}

/**
 * 按实际尺寸实例化一件 DSL 家具，返回「可直接摆进 state 的条目」。
 *
 * 这是这套东西真正的用途：**造一件指定尺寸的家具**，而不是在家具库里
 * 摆一个预制件。内置库里的床是「1.8m 床的样子」，这里能造出 2.2m 的床，
 * 而且被子会按宽度分段、枕头会多一个 —— 因为 spec 里就是这么写的。
 *
 * @param {string} type  DSL_FURNITURE 的键，如 'dsl-bed'
 * @param {object} [opts]
 * @param {number} [opts.w] 宽（mm），缺省用默认摆法
 * @param {number} [opts.d] 深（mm），缺省用默认摆法
 * @param {number} [opts.h] 高（mm），缺省用 spec.height
 * @param {number} [opts.cx] 中心 X（mm）
 * @param {number} [opts.cy] 中心 Y（mm）
 * @param {number} [opts.rot] 旋转（度）
 * @returns {object} state.furniture 里的一条条目
 */
export function buildParametric(type, opts = {}) {
  const spec = DSL_FURNITURE[type];
  if (!spec) throw new Error(`没有这件 DSL 家具：${type}`);
  const meta = KIT_META[type];
  const w = Math.max(50, Math.round(opts.w ?? meta.w));
  const d = Math.max(50, Math.round(opts.d ?? meta.d));
  const h = Math.max(10, Math.round(opts.h ?? spec.height ?? KIT_HEIGHT[type] ?? 800));
  return {
    id: opts.id ?? `f${type}-${w}x${d}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    name: opts.name ?? meta.name.replace('（参数化）', ''),
    w, d, h,
    cx: Math.round(opts.cx ?? 0),
    cy: Math.round(opts.cy ?? 0),
    rot: opts.rot ?? 0,
    color: opts.color ?? meta.color,
  };
}

/** 这一份 spec 按这组尺寸求值后的结果（不建 three 物体，纯数据） */
export function parametrizeSpec(type, { w, d, h } = {}) {
  const spec = DSL_FURNITURE[type];
  if (!spec) throw new Error(`没有这件 DSL 家具：${type}`);
  const meta = KIT_META[type];
  return parametrize(spec, {
    w: w ?? meta.w,
    d: d ?? meta.d,
    h: h ?? spec.height ?? KIT_HEIGHT[type] ?? 800,
  });
}

export { KIT_META, KIT_HEIGHT };
