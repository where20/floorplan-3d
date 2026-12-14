/* 静态托管识别：静态站上别去问本机的 AI 接入层要户型。
 *
 * 背景：看板演示页用绝对路径 fetch('/plan.json') 问接入层。
 * Pages 的子路径下这必然 404，还会在控制台留一条红字 —— 认一认主机名就绕开。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isStaticHost, STATIC_HOSTS } from '../src/demo/static-host.mjs';

test('GitHub Pages 那种子路径算静态托管', () => {
  assert.equal(isStaticHost('where20.github.io'), true);
  assert.equal(isStaticHost('someone.github.io'), true);
  assert.equal(isStaticHost('pages.gitlab.io'), true);
});

test('本机与普通域名不算', () => {
  assert.equal(isStaticHost('127.0.0.1'), false);
  assert.equal(isStaticHost('localhost'), false);
  assert.equal(isStaticHost('floorplan.example.com'), false);
  assert.equal(isStaticHost('mygithub.io.evil.com'), false, '后缀要对得上，不是「包含」就算');
});

test('空值与大小写', () => {
  assert.equal(isStaticHost(''), false);
  assert.equal(isStaticHost(undefined), false);
  assert.equal(isStaticHost('WHERe20.GitHub.IO'), true);
});

test('后缀清单是几个常见的静态托管', () => {
  assert.ok(STATIC_HOSTS.includes('github.io'));
  assert.ok(STATIC_HOSTS.includes('netlify.app'));
});
