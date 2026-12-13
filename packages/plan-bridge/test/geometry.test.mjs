import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  unionOutline, decomposePoly, pointInPoly, isRectPoly, rectPoly, bboxOf, polyArea, centroidOf,
} from '../src/geometry.mjs';

test('单个矩形的并集轮廓就是它自己', () => {
  const poly = unionOutline([{ x: 0, y: 0, w: 4, d: 2 }]);
  assert.deepEqual(poly, [[0, 0], [4, 0], [4, 2], [0, 2]]);
  assert.equal(isRectPoly(poly), true);
});

test('两个矩形拼成 L 形，轮廓是六边形', () => {
  const poly = unionOutline([
    { x: 0, y: 0, w: 4, d: 2 },
    { x: 0, y: 2, w: 2, d: 2 },
  ]);
  assert.deepEqual(poly, [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]]);
  assert.equal(isRectPoly(poly), false);
  assert.equal(polyArea(poly), 12);
});

test('重叠的矩形会被并掉', () => {
  const poly = unionOutline([
    { x: 0, y: 0, w: 4, d: 2 },
    { x: 2, y: 0, w: 4, d: 2 },
  ]);
  assert.deepEqual(poly, [[0, 0], [6, 0], [6, 2], [0, 2]]);
});

test('多边形拆回矩形，再并回去还是原来的形状', () => {
  const l = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]];
  const rects = decomposePoly(l);
  assert.ok(rects.length >= 2, 'L 形至少拆成两块');
  assert.deepEqual(unionOutline(rects), l);
});

test('矩形多边形拆成一块', () => {
  const rects = decomposePoly(rectPoly({ x: 1, y: 2, w: 3, d: 4 }));
  assert.deepEqual(rects, [{ x: 1, y: 2, w: 3, d: 4 }]);
});

test('点在多边形内外', () => {
  const l = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]];
  assert.equal(pointInPoly([1, 1], l), true);
  assert.equal(pointInPoly([3, 3], l), false);
  assert.equal(pointInPoly([0.5, 3], l), true);
});

test('外接矩形与形心', () => {
  assert.deepEqual(bboxOf([[0, 0], [4, 0], [4, 2], [0, 2]]), [0, 0, 4, 2]);
  assert.deepEqual(centroidOf(rectPoly({ x: 0, y: 0, w: 4, d: 2 })), [2, 1]);
});
