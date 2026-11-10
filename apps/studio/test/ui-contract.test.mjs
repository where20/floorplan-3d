/* UI 契约测试：HTML 结构 ↔ 客户端脚本引用 ↔ 关键样式，三者是否对得上。
 *
 * 起因是一次真实事故：scene3d.js 重构时把 `TAP` 常量删掉了，两处引用都变成
 * ReferenceError。`node --check` 查不出（语法合法），单元测试也覆盖不到
 * （需要 WebGL + DOM），结果 3D 里点家具选不中、点门开不开，静默失效很久。
 *
 * 这类「脚本引用了不存在的东西」的 bug，用静态比对就能低成本拦住：
 *   · 脚本里的 $('#id') 必须在 index.html 里有对应节点
 *   · 沉浸模式必须真的把每一块面板都隐藏（漏一个就露馅）
 *   · 编辑器对外 API 的键名必须存在（3D 浮动条按名字调用）
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const CLIENT = resolve(ROOT, 'apps/studio/src/client');
const read = p => readFileSync(p, 'utf8');

const html = read(resolve(ROOT, 'apps/studio/index.html'));
const css = read(resolve(CLIENT, 'styles.css'));
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));

const scripts = ['editor.mjs', 'scene3d.js', 'app-shell.js', 'play-panel.js', 'photo-plan.js'];

/* ---------------- DOM 引用 ---------------- */

test('客户端脚本引用的 #id 都能在 index.html 找到', () => {
  /* 只扫 scene3d.js：它绑定的是静态骨架（画布、工具栏、出片层）。
   * 其余模块大量引用运行时用 innerHTML 生成的面板节点（#aRot / #fName / #ppStyle …），
   * 静态比对必然误报；那些交给下面的显式清单。 */
  const missing = [];
  const src = read(resolve(CLIENT, 'scene3d.js'));
  for (const m of src.matchAll(/\$\('#([A-Za-z0-9_-]+)'\)/g)) {
    if (!ids.has(m[1])) missing.push(`scene3d.js → #${m[1]}`);
  }
  assert.deepEqual(missing, [], `这些节点在 HTML 里不存在，绑定会静默失效：\n${missing.join('\n')}`);
  // 其余模块至少要能读到文件（防止脚本列表写错导致测试空转）
  for (const file of scripts) assert.ok(read(resolve(CLIENT, file)).length > 200, `${file} 为空`);
});

test('首屏静态骨架的关键节点存在', () => {
  for (const id of ['paneBtns', 'viewSeg', 'moreMenu', 'lib', 'stage', 'plan', 'view3d', 'dock', 'panel', 'toast']) {
    assert.ok(ids.has(id), `index.html 缺少 #${id}`);
  }
  assert.ok(/data-view="2d"/.test(html) && /data-view="3d"/.test(html), '缺少 2D / 3D 切换按钮');
});

test('3D 场景条 / 沉浸层 / 家具浮动条的骨架齐全', () => {
  for (const id of ['sceneBar', 'shotSet', 'moodSet', 'cineBtn', 'cineHud', 'cineMeta', 'cineSave', 'cineExit', 'furnBar', 'quickShot']) {
    assert.ok(ids.has(id), `index.html 缺少 #${id}`);
  }
  // 场景条必须是 stage 的子节点：它用 absolute 定位叠在画布上
  const stage = html.slice(html.indexOf('<main id="stage"'), html.indexOf('</main>'));
  assert.ok(stage.includes('id="sceneBar"'), '#sceneBar 应该在 #stage 内部');
  assert.ok(stage.includes('id="furnBar"'), '#furnBar 应该在 #stage 内部');
});

/* ---------------- 沉浸模式 ---------------- */

test('沉浸模式隐藏了每一块会挡住画面的界面', () => {
  const rule = css.slice(css.indexOf('body.cinema header'), css.indexOf('#cineHud{'));
  assert.ok(rule.length > 0, '找不到 body.cinema 的隐藏规则');
  for (const sel of ['header', 'aside', 'footer', '#view3dTools', '#sceneBar', '#furnBar', '#fab', '#scalebar', '#hint3d']) {
    assert.ok(rule.includes(sel), `沉浸模式漏了 ${sel}，出片时它会出现在画面里`);
  }
  // 主画布要铺满整屏，否则右侧会留一条面板宽度的空白
  assert.ok(/body\.cinema\s+\.app\{[^}]*grid-template-columns:minmax\(0,1fr\)/.test(css), '.app 在沉浸模式下应变成单列');
  assert.ok(/body\.cinema\s+#stage\{[^}]*grid-area:1\/1\/-1\/-1/.test(css), '#stage 在沉浸模式下应铺满网格');
});

/* ---------------- 对外 API 键名 ---------------- */

test('编辑器 API 提供 3D 浮动条与出片按钮需要的方法', () => {
  const editor = read(resolve(CLIENT, 'editor.mjs'));
  for (const key of ['recolorSelected', 'rotateSelected', 'duplicateSelected', 'removeSelected', 'setView', 'is3D']) {
    assert.match(editor, new RegExp(`\\b${key}\\b`), `CORE_API 缺少 ${key}()`);
  }
  const scene = read(resolve(CLIENT, 'scene3d.js'));
  // 3D 侧按名字调用，拼错就是静默无反应
  assert.ok(scene.includes('api.recolorSelected('), '3D 浮动条的换色没有接到 recolorSelected');
  assert.ok(scene.includes('window.View3D'), 'scene3d.js 应该暴露 window.View3D');
  for (const key of ['cinema', 'shotTo', 'shot2x', 'setMood']) {
    assert.match(scene, new RegExp(`\\b${key}\\b`), `View3D 缺少 ${key}()`);
  }
});

/* ---------------- 3D 设备交互 ---------------- */

test('View3D 暴露设备交互接口，且浮条按钮 / 双击都接到同一处', () => {
  const scene = read(resolve(CLIENT, 'scene3d.js'));
  for (const key of ['toggleDevice', 'setDevice', 'deviceState', 'isDevice', 'devices', 'actorState']) {
    assert.ok(new RegExp(`${key}\\s*:`).test(scene), `View3D 缺少 ${key}`);
  }
  /* 双击是用户在 3D 里最自然的开关手势：绑不上就等于只有浮条能开 */
  assert.ok(/addEventListener\('dblclick'/.test(scene), '画布没有绑定 dblclick 开关设备');
  assert.ok(/setDevice\(h\.fid\)/.test(scene), '双击命中家具后没有调用 setDevice');
  /* 浮条上的电源键只在设备家具上显示，文案取自设备表 */
  assert.ok(/deviceOf\(f\.type\)/.test(scene), '3D 浮条没有按 deviceOf 判断是否为设备');
  assert.match(scene, /⏻/, '3D 浮条缺少电源按钮');
});

test('场景重建后设备状态会被恢复（改尺寸 / 撤销不该把灯关掉）', () => {
  const scene = read(resolve(CLIENT, 'scene3d.js'));
  const i = scene.indexOf('function buildFurn()');
  assert.ok(i > 0, '找不到 buildFurn()');
  assert.match(scene.slice(i, i + 4000), /restoreDevices\(\)/);
  assert.match(scene, /deviceOn\s*=\s*new Map\(\)/, '设备开关状态没有地方保存');
});

/* ---------------- 场景条按钮是数据驱动的 ---------------- */

test('机位按钮按房间生成，光线按钮覆盖四档', () => {
  const scene = read(resolve(CLIENT, 'scene3d.js'));
  // 机位来自 ROOMS（面积排序取前四），不是写死的中文房间名
  assert.ok(/shotSet[\s\S]{0,400}data-shot="whole"/.test(scene), '场景条应包含「全屋」机位');
  assert.ok(/sort\(\(a, b\) => polyArea\(b\.poly\) - polyArea\(a\.poly\)\)/.test(scene), '机位应按面积排序');
  for (const mood of ['dawn', 'noon', 'dusk', 'night']) {
    assert.ok(scene.includes(`${mood}:`), `MOODS 缺少 ${mood} 档`);
  }
});
