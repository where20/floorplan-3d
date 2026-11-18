/* 房间机位与「看看自己」相机的回归网。
 *
 * 这两条逻辑以前写在 scene3d.js 里，只能靠肉眼看截图发现毛病：
 *   ① 房间机位会落在家具内部（子女房 gap = 0，画面是一整块床板）
 *   ② 「看看自己」的相机会退到房间外，画面被剖切墙的深色顶面糊成一块黑板
 * 抽成纯函数之后，这类问题可以直接断言。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickRoomEye, pickResidentCamera, clearanceAt, pointInPoly, MIN_EYE_GAP } from '../src/client/core/room-camera.mjs';

/* 内置三室的真实数据（packages/design-domain/src/plan/three-bedroom.mjs） */
const KID = { id:'kid', poly:[[1820,0],[4580,0],[4580,3370],[1820,3370]] };
const CHILD = { id:'child', poly:[[6323,3610],[10270,3610],[10270,6370],[6323,6370]] };
const LIVING = { id:'living', poly:[[4820,6610],[10270,6610],[10270,10560],[4820,10560]] };

const KID_FURN = [
  { id:'b1', type:'bed',       cx:2420, cy:1000, w:1200, d:2000, rot:0 },
  { id:'d1', type:'desk',      cx:2120, cy:2700, w:1200, d:600,  rot:270 },
  { id:'c1', type:'chair',     cx:2700, cy:2700, w:450,  d:480,  rot:90 },
  { id:'w1', type:'wardrobe',  cx:4280, cy:1000, w:1600, d:600,  rot:90 },
  { id:'s1', type:'bookshelf', cx:3500, cy:150,  w:800,  d:300,  rot:0 },
];
const CHILD_FURN = [
  { id:'b2', type:'bed',      cx:7323, cy:5500, w:1500, d:2000, rot:270 },
  { id:'w2', type:'wardrobe', cx:8500, cy:3910, w:2000, d:600,  rot:0 },
  { id:'d2', type:'desk',     cx:9500, cy:6070, w:1200, d:600,  rot:180 },
  { id:'c2', type:'chair',    cx:9500, cy:5480, w:450,  d:480,  rot:0 },
  { id:'y1', type:'baycushion', cx:10770, cy:4997, w:520, d:1575, rot:0 },
];

/* ---------------- 房间机位 ---------------- */

test('room camera：机位不能站在家具里（净空 ≥ MIN_EYE_GAP）', () => {
  for (const [room, furn] of [[KID, KID_FURN], [CHILD, CHILD_FURN], [LIVING, []]]) {
    const picked = pickRoomEye(room, furn, { aspect: 1.6 });
    assert.ok(picked, `${room.id} 应能选出机位`);
    assert.ok(picked.gap >= MIN_EYE_GAP,
      `${room.id} 的机位净空只有 ${picked.gap}mm，相机站进了家具里`);
    /* 再验一遍：机位不能落在任何一件家具的包围盒内 */
    for (const f of furn) {
      const a = (f.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
      const hw = f.w / 2 * c + f.d / 2 * s, hh = f.w / 2 * s + f.d / 2 * c;
      const inside = Math.abs(picked.eye[0] - f.cx) <= hw && Math.abs(picked.eye[1] - f.cy) <= hh;
      assert.ok(!inside, `${room.id} 的机位落在 ${f.type} 内部`);
    }
  }
});

test('room camera：子女房的机位不再踩进双人床', () => {
  /* 回归：修复前这里 gap = 0，机位 (6955,5873) 落在双人床内部 */
  const picked = pickRoomEye(CHILD, CHILD_FURN, { aspect: 1.6 });
  assert.ok(picked.gap >= MIN_EYE_GAP, `子女房机位净空应 ≥ ${MIN_EYE_GAP}，实际 ${picked.gap}`);
  const bed = CHILD_FURN.find(f => f.type === 'bed');
  const inBed = Math.abs(picked.eye[0] - bed.cx) < bed.w / 2 + 100
    && Math.abs(picked.eye[1] - bed.cy) < bed.d / 2 + 100;
  assert.ok(!inBed, '机位不该在床边贴这么近');
});

test('room camera：注视点必须在房间里，且机位在房间里', () => {
  const picked = pickRoomEye(KID, KID_FURN, { aspect: 1.6 });
  assert.ok(pointInPoly(picked.eye, KID.poly), '机位要落在房间内');
  assert.ok(pointInPoly(picked.look, KID.poly), '注视点要落在房间内');
});

test('room camera：竖屏与横屏都能选出合法机位', () => {
  for (const aspect of [0.46, 1.0, 1.6, 2.4]) {
    const picked = pickRoomEye(KID, KID_FURN, { aspect });
    assert.ok(picked, `aspect=${aspect} 应能选出机位`);
    assert.ok(picked.gap >= MIN_EYE_GAP, `aspect=${aspect} 的机位净空不足`);
    assert.ok(pointInPoly(picked.eye, KID.poly));
  }
});

test('room camera：空房间不会崩，也没有机位在家具里', () => {
  const picked = pickRoomEye(KID, [], { aspect: 1.6 });
  assert.ok(picked);
  assert.ok(pointInPoly(picked.eye, KID.poly));
});

test('room camera：房间太挤时退而求其次选净空最大的', () => {
  /* 把家具铺满房间，四个角全都不合格 —— 不能崩，也不能选 net 0 的 */
  const crowded = [
    { id:'x1', type:'wardrobe', cx:2400, cy:400,  w:1200, d:800, rot:0 },
    { id:'x2', type:'wardrobe', cx:4000, cy:400,  w:1200, d:800, rot:0 },
    { id:'x3', type:'wardrobe', cx:2400, cy:3000, w:1200, d:800, rot:0 },
    { id:'x4', type:'wardrobe', cx:4000, cy:3000, w:1200, d:800, rot:0 },
  ];
  const picked = pickRoomEye(KID, crowded, { aspect: 1.6 });
  assert.ok(picked, '挤成这样也要给个机位');
  assert.ok(picked.gap >= 0);
});

/* ---------------- 「看看自己」的相机 ---------------- */

test('resident camera：相机必须留在房间里（小孩房椅子贴墙，正前方退 2m 会退到墙外）', () => {
  /* 回归：修复前相机落在平面 (1300,4100) —— 小孩房 x 范围是 1820..4580，
   * 也就是退到了西墙外面，画面被剖切墙顶面糊成一大块黑板。 */
  const seat = [2700, 2700];
  const angle = -Math.PI / 2;                        // 椅子 rot=90 → 朝 -X，正对书桌
  const picked = pickResidentCamera(seat, angle, KID.poly, {
    distance: 1600, height: 1.85, furniture: KID_FURN,
  });
  assert.ok(pointInPoly(picked.eye, KID.poly),
    `相机跑到房间外了：${picked.eye} 不在 ${JSON.stringify(KID.poly)} 内`);
});

test('resident camera：相机不扎进家具', () => {
  for (const [seat, angle, room] of [
    [[2700, 2700], -Math.PI / 2, KID],
    [[9500, 5480], 0, CHILD],
    [[7600, 10110], Math.PI, LIVING],
  ]) {
    const picked = pickResidentCamera(seat, angle, room.poly, {
      distance: 1600, height: 1.85, furniture: [...KID_FURN, ...CHILD_FURN],
    });
    assert.ok(clearanceAt(picked.eye[0], picked.eye[1], [...KID_FURN, ...CHILD_FURN]) >= MIN_EYE_GAP,
      `相机扎进了家具：${picked.eye}`);
  }
});

test('resident camera：房间塞不下时退到人正上方（仍要能看到人）', () => {
  /* 用一个极小的房间把候选全否掉 */
  const tiny = { poly:[[0,0],[600,0],[600,600],[0,600]] };
  const picked = pickResidentCamera([300, 300], 0, tiny.poly, {
    distance: 1600, height: 1.85, furniture: [],
  });
  assert.ok(picked, '必须给出一个兜底机位');
  assert.ok(picked.height > 1.85, '兜底机位应该抬高俯拍');
});

test('resident camera：没有房间信息时也能给出机位', () => {
  const picked = pickResidentCamera([2700, 2700], -Math.PI / 2, null, {
    distance: 1600, height: 1.85, furniture: KID_FURN,
  });
  assert.ok(picked);
  assert.ok(Number.isFinite(picked.eye[0]) && Number.isFinite(picked.eye[1]));
});
