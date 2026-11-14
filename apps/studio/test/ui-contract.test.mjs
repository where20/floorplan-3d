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
  /* 机位清单由 shotList() 统一产出：场景条与「效果对比台」共用一份，
   * 两边各排一遍房间是这类 UI 最容易分叉的地方。 */
  const i = scene.indexOf('function shotList()');
  assert.ok(i > 0, '找不到 shotList()');
  const body = scene.slice(i, i + 900);
  assert.ok(/\{\s*id:\s*'whole'/.test(body), 'shotList 应包含「全屋」机位');
  assert.ok(/polyArea\(b\.poly\) - polyArea\(a\.poly\)/.test(body), '机位应按面积排序');
  assert.ok(/slice\(0, 4\)/.test(body), '室内机位只取面积前四间');
  assert.ok(/shotSet[\s\S]{0,300}shotList\(\)/.test(scene), '场景条应使用 shotList()');
  for (const mood of ['dawn', 'noon', 'dusk', 'night']) {
    assert.ok(scene.includes(`${mood}:`), `MOODS 缺少 ${mood} 档`);
  }
});

/* ---------------- 新增：三套方案 / 效果对比台 / 标注 / 材质 ---------------- */

test('新模块都挂了 script，且骨架节点齐全', () => {
  for (const f of ['scheme-panel.js', 'ai-compare.js']) {
    assert.ok(html.includes(`/src/client/${f}`), `index.html 没有引用 ${f}`);
    assert.ok(read(resolve(CLIENT, f)).length > 1000, `${f} 内容异常`);
  }
  for (const id of ['aiCompareBtn', 'matBtn', 'matPanel', 'mpWall', 'mpFloor']) {
    assert.ok(ids.has(id), `index.html 缺少 #${id}`);
  }
  /* 对比台是运行时挂载的浮层，但入口必须先在骨架里 */
  const stage = html.slice(html.indexOf('<main id="stage"'), html.indexOf('</main>'));
  assert.ok(stage.includes('id="aiCompareBtn"'), '#aiCompareBtn 应该在 #stage 内部');
  assert.ok(stage.includes('id="matPanel"'), '#matPanel 应该在 #stage 内部');
});

test('施工标注：图层按钮 / 分组节点 / 渲染调用三处齐备', () => {
  assert.ok(/data-layer="annot"/.test(html), '图层里没有「标注」开关');
  assert.ok(ids.has('gAnnot'), 'SVG 里没有 #gAnnot 分组');
  const ed = read(resolve(CLIENT, 'editor.mjs'));
  const i = ed.indexOf('function renderAnnot()');
  assert.ok(i > 0, '找不到 renderAnnot()');
  const body = ed.slice(i, i + 2600);
  assert.ok(/DN/.test(body) === false);                  // 防止误抓到别的函数
  assert.match(body, /DOORS\.forEach/, '标注没有门洞净宽');
  assert.match(body, /WINS\.forEach/, '标注没有窗宽');
  assert.match(body, /\$\{Math\.round\(f\.w\)\}×\$\{Math\.round\(f\.d\)\}/, '标注没有家具尺寸');
  /* 缩放后字号要重算，否则一放大就糊成一团 */
  assert.match(ed, /renderSel\(\); renderMeasure\(\); renderAnnot\(\)/, 'applyView 没有重绘标注');
  assert.match(ed, /function renderAll\(\)\{[\s\S]{0,220}renderAnnot\(\)/, 'renderAll 没有重绘标注');
});

test('效果对比台：定格 → 提示词 → 上传 → 滑动 → 导出，链路完整', () => {
  const ac = read(resolve(CLIENT, 'ai-compare.js'));
  assert.ok(ac.includes('capture?.('), '没有调用 3D 定格');
  assert.match(ac, /shotPrompt\(/, '没有生成提示词');
  assert.match(ac, /navigator\.clipboard\.writeText/, '提示词不能复制');
  assert.match(ac, /acFile/, '没有上传入口');
  assert.match(ac, /--ac-left/, '分割线没有通过 clip-path 裁切');
  assert.match(ac, /toBlob\(r, 'image\/png'\)/, '不能导出对比图');
  assert.match(ac, /indexedDB\.open/, 'AI 图没有落库（刷新会全丢）');
  assert.match(ac, /const CAPTURE = \{ width: 1600, height: 800, fovH: 72 \}/, '定格规格应集中一处');
});

test('材质：墙漆不进 state，地板进 state 且只覆盖干区', () => {
  const scene = read(resolve(CLIENT, 'scene3d.js'));
  const wall = scene.slice(scene.indexOf('function setWall('), scene.indexOf('function setFloor('));
  assert.match(wall, /wallMat\.color\.set/, '墙漆没有改到墙体材质');
  assert.ok(!/state\.rooms/.test(wall), '墙漆不应该写进 state（不进撤销栈）');
  const floor = scene.slice(scene.indexOf('function setFloor('), scene.indexOf('function applyFloorMats('));
  assert.match(floor, /commit\(before\)/, '地板改动必须可撤销');
  assert.match(floor, /DRY_KINDS\.has/, '地板改动必须跳过湿区');
});

test('卡片里的 <header> 必须显式覆盖全局 header 样式', () => {
  /* 全局 header{display:flex;padding:8px 14px;background;border-bottom} 会命中
   * 卡片内部的 <header>，历史上已经因此多出一整条「假工具栏」。 */
  for (const cls of ['sc-hd', 'ac-hd']) {
    const rule = css.slice(css.indexOf(`.${cls}{`));
    const body = rule.slice(0, rule.indexOf('}'));
    assert.match(body, /padding/, `.${cls} 没有覆盖 padding`);
    assert.match(body, /background/, `.${cls} 没有覆盖 background`);
    assert.match(body, /border/, `.${cls} 没有覆盖 border`);
  }
});
