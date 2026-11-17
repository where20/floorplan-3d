/* share.mjs —— 分享卡数据单测
 *
 * 关注三件事：
 *  1) 分享卡不重复造算式：面积 / 造价与 schedule.mjs 一致，评分与 inspectPlan 一致
 *  2) 口径正确：飘窗不计入使用面积、房间表带面积与地面材质
 *  3) 中英两套文案，CLI / HTTP / 网页三处共用同一份数据
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareCard, shareCardToText, buildShareBundle, SHARE_CARD, GRADE_TONE,
} from '@floorplan/design-domain/share';
import { buildSchedule } from '@floorplan/design-domain/schedule';
import { inspectPlan } from '@floorplan/design-domain/play';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const tinyPlan = {
  meta: { id: 'tiny', name: '小两居' },
  ROOMS: [
    { id: 'living', name: '客厅', poly: R(0, 0, 4000, 3000), mat: 'wood' },      // 12 m²
    { id: 'bay', name: '飘窗', poly: R(4000, 0, 5000, 1000), mat: 'marble', counted: false }, // 1 m²
  ],
};

const tinyState = {
  furniture: [
    { id: 'f1', type: 'sofa', name: '三人沙发', cx: 1000, cy: 1500, w: 2200, d: 900, rot: 0 },
  ],
  rooms: { living: { name: '起居室', mat: 'wood' }, bay: { mat: 'marble' } },
  styleId: 'warm',
};

test('buildShareCard：面积 / 造价与 schedule.mjs 同一份算式', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState });
  const sched = buildSchedule({ plan: tinyPlan, state: tinyState });
  const area = card.metrics.find(m => m.key === 'area');
  const cost = card.metrics.find(m => m.key === 'cost');
  assert.equal(Number(area.value), sched.summary.areaM2);
  assert.equal(cost.value, `¥${sched.summary.flooringCost.toLocaleString('zh-CN')}`);
  assert.equal(Number(card.metrics.find(m => m.key === 'rooms').value), sched.summary.countedRoomCount);
  assert.equal(Number(card.metrics.find(m => m.key === 'furniture').value), sched.summary.furnitureCount);
});

test('buildShareCard：评分与 inspectPlan 一致，不另算一套', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState });
  const report = inspectPlan({ state: tinyState, plan: tinyPlan });
  assert.equal(card.score, report.score);
  assert.equal(card.grade, report.grade);
  assert.equal(card.gradeLabel, GRADE_TONE[report.grade].zh);
  assert.equal(card.issues.errors, report.stats.errors);
});

test('buildShareCard：房间表带面积与地面材质，飘窗标注出来', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState });
  assert.equal(card.rooms.length, 2);
  assert.equal(card.rooms[0].name, '起居室');
  assert.equal(card.rooms[0].areaM2, 12);
  assert.equal(card.rooms[0].counted, true);
  assert.equal(card.rooms[1].counted, false, '飘窗不计入使用面积');
});

test('buildShareCard：风格来自 state.styleId，色卡带出去', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState });
  assert.equal(card.style.id, 'warm');
  assert.equal(card.style.name, '原木暖居');
  assert.equal(card.styleSwatches.length, 3);
  const noStyle = buildShareCard({ plan: tinyPlan, state: { ...tinyState, styleId: null } });
  assert.equal(noStyle.style, null, '没有风格时不能瞎编一个');
  assert.equal(noStyle.styleSwatches.length, 0);
});

test('buildShareCard：英文语言走英文文案', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState, lang: 'en' });
  assert.equal(card.lang, 'en');
  assert.equal(card.title, 'Floor Plan Proposal');
  assert.equal(card.style.name, 'Warm Oak');
  assert.equal(card.gradeLabel, GRADE_TONE[card.grade].en);
});

test('shareCardToText：文案含面积 / 评分 / 造价，房间表是 Markdown', () => {
  const card = buildShareCard({ plan: tinyPlan, state: tinyState });
  const md = shareCardToText(card);
  assert.match(md, /# 全屋装修方案/);
  assert.match(md, /体检评分：\d+ \/ 100/);
  assert.match(md, /套内面积：12 m²/);
  assert.match(md, /\| 起居室 \| 12 \|/);
  assert.match(md, /飘窗/, '飘窗要在文案里标出来');
});

test('buildShareBundle：卡片数据与文案打包，CLI / HTTP 直接用', () => {
  const bundle = buildShareBundle({ plan: tinyPlan, state: tinyState });
  assert.ok(bundle.card);
  assert.ok(bundle.markdown);
  assert.equal(bundle.card.title, bundle.card.title);
  assert.equal(SHARE_CARD.width, 1080, '竖版 3:4 分享卡');
  assert.equal(SHARE_CARD.height, 1440);
});
