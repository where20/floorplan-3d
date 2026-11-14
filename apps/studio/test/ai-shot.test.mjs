/* 机位 → 提示词单测：提示词是「能不能出对图」的唯一变量，必须有事实约束。
 * 重点不是文字好不好，而是：家具在不在画面里、有没有写进隔壁房间、尺寸对不对。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { shotPrompt, shotFrame, planShots, frameSummary, getPlan } from '@floorplan/design-domain';
import { autoLayout, getStyle } from '@floorplan/design-domain/play';

const plan = getPlan('three-bedroom');
const state = () => autoLayout(plan, { styleId: 'nordic' });
const living = plan.ROOMS.find(r => r.name === '客厅');
const box = poly => {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
/* 客厅右后角向屋内看：能同时收进沙发与电视墙 */
const pose = (() => {
  const b = box(living.poly);
  return { eye: [b.x1 - 260, b.y1 - 300], look: [(b.x0 + b.x1) / 2, b.y0 + 900], eyeH: 1.5, fovH: 72 };
})();

test('planShots：全屋 + 面积前四的房间，机位名与 id 对得上', () => {
  const shots = planShots(plan, state());
  assert.equal(shots[0].id, 'whole');
  assert.equal(shots.length, 5);
  const ids = shots.map(s => s.id);
  assert.ok(ids.includes('living'));
  assert.ok(shots.every(s => s.name && s.desc && s.fovH > 0 && s.eyeH > 0));
});

test('shotFrame：方位与景深是算出来的，不是猜的', () => {
  const fr = shotFrame({
    pose, furniture: state().furniture, rooms: plan.ROOMS,
    doors: plan.DOORS, wins: plan.WINS, fovH: 72, onlyRoom: living.id,
  });
  assert.ok(fr.items.length >= 3, '客厅机位至少该看到三件家具');
  for (const it of fr.items) {
    assert.ok(Math.abs(it.deg) <= 36.1, `${it.name} 应在视场角内`);
    assert.ok(['前景', '中景', '远景'].includes(it.depthBand));
    assert.ok(/画面/.test(it.side));
    assert.equal(it.room, '客厅');
  }
  assert.ok(frameSummary(fr).includes('客厅'));
});

test('提示词：锁定构图 / 结构 / 家具 / 材质 / 光线，且不含隔壁房间的家具', () => {
  const text = shotPrompt({ plan, state: state(), pose, shotName: '客厅横幅机位', shotKind: 'living', mood: 'dusk', hour: 17 });
  for (const must of ['客厅横幅机位', '相机位置', '视线方向', '净宽', '黄昏', '17:00', '不要出现', '阴影', 'mm）在']) {
    assert.ok(text.includes(must), `缺少「${must}」`);
  }
  assert.ok(!text.includes('子女房：双人床'), '不应写进隔壁房间的床');
  assert.ok(!/#[0-9a-f]{6}/i.test(text), '不要给生图模型十六进制色值');

  /* 写进去的每件家具都必须真的存在，且尺寸一致 */
  const rows = [...text.matchAll(/：(.+?)（(\d+)×(\d+) mm）/g)];
  assert.ok(rows.length >= 3);
  const all = state().furniture;
  for (const [, name, w, d] of rows) {
    assert.ok(all.some(f => (f.name === name) && f.w === Number(w) && f.d === Number(d)), `提示词里的「${name} ${w}×${d}」在方案里不存在`);
  }
});

test('提示词：主图参考 + 横幅标志会改写开头，且不产生三连空行', () => {
  const text = shotPrompt({
    plan, state: state(), pose, shotName: '餐厅斜看客厅', shotKind: 'living',
    reference: '方案A-客餐厅横幅.png', banner: true,
  });
  assert.ok(text.includes('方案A-客餐厅横幅.png'));
  assert.ok(text.includes('图 1'));
  assert.ok(!/\n{3,}/.test(text));
  assert.ok(text.trim() === text);
});

test('提示词：全屋斜视不收窄到单房间，且给出整体面积', () => {
  const text = shotPrompt({
    plan, state: state(),
    pose: { eye: [6000, 12000], look: [6000, 5000], eyeH: 12, fovH: 50 },
    shotName: '全屋斜视', shotKind: 'whole', mood: 'noon', hour: 10,
  });
  assert.ok(/整套住宅约 \d+(\.\d+)? ㎡/.test(text));
  assert.ok(/[\u4e00-\u9fa5]+：/.test(text), '应包含按房间分组的家具');
});

test('提示词：风格缺省时不抛错，未知机位回落通用机位描述', () => {
  const bare = { furniture: state().furniture, rooms: {}, demolished: [], measures: [] };
  const text = shotPrompt({ plan, state: bare, pose, shotName: '自定机位', shotKind: 'unknown-room' });
  assert.ok(text.includes('自定机位'));
  assert.ok(text.includes('墙面'));
  assert.equal(getStyle('nope'), null);
});
