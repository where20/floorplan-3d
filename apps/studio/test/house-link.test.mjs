/* 工作台顶部的「看板」入口：家庭服务里才出现。
 *
 * 判据很简单：服务端说「这是家庭服务」（/api/health 的 house:true），
 * 才给链接；单独跑工作台时那个地址不存在，给了就是坏链接。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyHouseLink, initHouseLink, HOUSE_LINK_HREF } from '../src/client/house-link.mjs';

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url));

/** 假文档：只认 querySelector('#houseLink') */
function fakeDoc() {
  const link = {
    hidden: true,
    removeAttribute(name) { if (name === 'hidden') this.hidden = false; },
    setAttribute(name, value) { if (name === 'hidden') this.hidden = value !== null; },
  };
  return {
    link,
    doc: {
      querySelector: (sel) => (sel === '#houseLink' ? link : null),
    },
  };
}

test('house=true 才显示看板入口', () => {
  const { link, doc } = fakeDoc();
  assert.equal(applyHouseLink({ house: true }, doc), true);
  assert.equal(link.hidden, false, '显示时要把 hidden 去掉');

  const second = fakeDoc();
  assert.equal(applyHouseLink({ house: false }, second.doc), false);
  assert.equal(second.link.hidden, true, '不显示时 hidden 要在');
});

test('服务没说不（老版本 / 问不到）就不显示', () => {
  const { doc } = fakeDoc();
  assert.equal(applyHouseLink(undefined, doc), false);
  assert.equal(applyHouseLink({}, doc), false);
});

test('initHouseLink 问一次服务端再决定', async () => {
  const shown = fakeDoc();
  const ok = await initHouseLink({
    fetchImpl: async () => ({ ok: true, json: async () => ({ house: true }) }),
    doc: shown.doc,
  });
  assert.equal(ok, true);
  assert.equal(shown.link.hidden, false);

  const hidden = fakeDoc();
  const no = await initHouseLink({
    fetchImpl: async () => ({ ok: true, json: async () => ({ house: false }) }),
    doc: hidden.doc,
  });
  assert.equal(no, false);
});

test('问不到服务（网络错）也不能抛——只是没有看板入口', async () => {
  const { doc } = fakeDoc();
  const on = await initHouseLink({
    fetchImpl: async () => { throw new Error('连不上'); },
    doc,
  });
  assert.equal(on, false);
});

test('页面里真的有这个按钮，指向看板', () => {
  const html = readFileSync(join(APP_ROOT, 'index.html'), 'utf8');
  assert.match(html, /id="houseLink"/);
  assert.match(html, new RegExp(`href="${HOUSE_LINK_HREF}"`));
});
