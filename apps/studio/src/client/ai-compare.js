/* ============================================================
 *  ai-compare.js — 「3D 定格 ↔ AI 写实效果图」对比台
 *
 *  这是把文章里那套流程固化成产品的一步：
 *    ① 在 3D 里选一个机位，定格一张 2:1 底图（不是随手截图，而是记录了
 *       眼睛位置、注视点、视场角、光线的「可复现机位」）；
 *    ② 自动生成该机位的生图提示词（构图 / 结构 / 逐件家具 / 材质 / 光线），
 *       复制到生图模型里出写实效果图；
 *    ③ 把 AI 图传回来，与 3D 原图左右滑动对照 —— 材质、光影、布局差在哪，
 *       拖一下就看出来；对比图可导出，发给客户。
 *
 *  为什么底图是「定格」而不是实时渲染：对比时用户要看的是「同一个机位下
 *  两种表现」，镜头一动，右边那张 AI 图就对不上了。定格 + 手动重拍，
 *  比实时同步更可信，也不必在对比时持续吃 GPU。
 *
 *  存储：按「户型 + 机位」存 IndexedDB。3D 底图与 AI 图都是几百 KB 的
 *  dataURL，塞 localStorage 会顶掉方案存档，所以单独一个库。
 * ============================================================ */
const core = window.FloorplanCore?.api;
const view = window.FloorplanCore?.view;
if (!core || !view) throw new Error('FloorplanCore is not available');

import { shotPrompt, planShots } from '@floorplan/design-domain';

const tr = (zh, en) => (core.getLanguage?.() === 'en' ? en : zh);
const $ = s => document.querySelector(s);
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** 方案指纹：家具位置 + 地面材料。用来判断「这张 AI 图还是不是当前这一版方案」。
 *  改了布局之后旧的 AI 图照样留着，但必须提醒 —— 否则用户会拿旧效果图去对新的平面。 */
function stateHash() {
  const s = view.state;
  if (!s) return '';
  const furn = (s.furniture ?? []).map(f => `${f.id}:${f.cx},${f.cy},${f.rot ?? 0},${f.w}x${f.d}`).join('|');
  const mats = Object.entries(s.rooms ?? {}).map(([k, v]) => `${k}:${v?.mat}`).join(',');
  let h = 5381;
  const str = furn + '#' + mats;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/* 定格规格：2:1 横幅 + 水平 72°（室内约 24mm 的观感）。
 * 底图 / 提示词 / 导出图三处必须用同一个数，否则「提示词说 2:1、
 * 实际给的是当前窗口比例」，AI 会按自己理解的画幅重排构图。 */
const CAPTURE = { width: 1600, height: 800, fovH: 72 };
const CAPTURE_ASPECT = CAPTURE.width / CAPTURE.height;

/* ---------------- IndexedDB：按 户型:机位 存取 ---------------- */
const DB_NAME = 'floorplan-ai-shots';
let dbPromise = null;
function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('no indexedDB'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('shots')) d.createObjectStore('shots');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}
async function idbGet(key) {
  try {
    const d = await db();
    return await new Promise((resolve, reject) => {
      const tx = d.transaction('shots', 'readonly').objectStore('shots').get(key);
      tx.onsuccess = () => resolve(tx.result ?? null);
      tx.onerror = () => reject(tx.error);
    });
  } catch { return null; }
}
async function idbSet(key, value) {
  try {
    const d = await db();
    await new Promise((resolve, reject) => {
      const tx = d.transaction('shots', 'readwrite');
      tx.objectStore('shots').put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch { return false; }
}

/* ---------------- 面板 ---------------- */
const PANEL_HTML = `
<div class="ac-sheet" role="dialog" aria-modal="true" aria-labelledby="acTitle">
  <header class="ac-hd">
    <div><h3 id="acTitle">AI 效果对比台</h3>
      <p>定格一个机位 → 复制提示词去生成写实图 → 传回来左右对照</p></div>
    <div class="ac-hd-right">
      <button class="btn" id="acShot">📷 定格这个机位</button>
      <button class="btn" id="acUpload">⬆ 上传 AI 图</button>
      <button class="btn" id="acExport" title="把左右两张合成一张对比图">导出对比图</button>
      <button class="btn ac-close" id="acClose" aria-label="关闭">×</button>
    </div>
  </header>
  <div class="ac-body">
    <nav class="ac-shots" id="acShots" aria-label="机位"></nav>
    <div class="ac-stage">
      <div class="ac-frame" id="acFrame">
        <img class="ac-img ac-base" id="acBase" alt="Three.js 定格">
        <div class="ac-clip" id="acClip"><img class="ac-img" id="acAi" alt="AI 效果图"></div>
        <div class="ac-divider" id="acDivider"><i></i></div>
        <span class="ac-tag ac-tag-l">3D 定格</span>
        <span class="ac-tag ac-tag-r">AI 效果图</span>
        <div class="ac-empty" id="acEmpty">
          <b>还没有底图</b>
          <span>点右上「定格这个机位」，先拍一张 2:1 的 3D 底图</span>
        </div>
      </div>
      <div class="ac-meta" id="acMeta"></div>
    </div>
    <aside class="ac-prompt">
      <h4>生图提示词 <small>已锁定构图 · 逐件家具 · 材质 · 光线</small></h4>
      <textarea id="acPrompt" spellcheck="false" readonly placeholder="定格后自动生成"></textarea>
      <div class="ac-prompt-tools">
        <button class="btn" id="acCopy">复制提示词</button>
        <label class="ac-check"><input type="checkbox" id="acRef"> 作为主图参照</label>
      </div>
      <p class="ac-note">勾选后，提示词会要求「与主图同一套住宅、同一天拍摄」，适合在同一个空间连出多张图时保证软装一致。</p>
    </aside>
  </div>
</div>`;

function mount() {
  /* 已挂载时返回面板自己的 api，而不是元素 —— 返回元素会让入口拿到一个
   * 没有 open() 的对象，第二次点「效果对比」就静默没反应。 */
  if ($('#aiCompare')) return $('#aiCompare')._api;
  const box = document.createElement('section');
  box.id = 'aiCompare';
  box.hidden = true;
  box.innerHTML = PANEL_HTML;
  document.body.append(box);

  const api = {
    box,
    shotId: '',
    data: new Map(),          // shotId → { base, ai }
    prompt: '',
    split: 0.5,
    planId: '',
  };
  box._api = api;

  /* 滑杆：clip-path 控制右图层露出宽度。用 pointer events 而不是 input[range]，
   * 这样在图上任意位置按下都能直接跳到该分割点。 */
  api.render = () => {
    const cur = api.data.get(api.shotId) || {};
    const frame = $('#acFrame'), empty = $('#acEmpty');
    const base = $('#acBase'), ai = $('#acAi');
    if (cur.base) { base.src = cur.base; base.hidden = false; } else { base.removeAttribute('src'); base.hidden = true; }
    if (cur.ai) { ai.src = cur.ai; ai.hidden = false; } else { ai.removeAttribute('src'); ai.hidden = true; }
    empty.hidden = !!(cur.base || cur.ai);
    frame.classList.toggle('has-base', !!cur.base);
    frame.classList.toggle('has-ai', !!cur.ai);
    /* 角标只在有对应图时出现：只有底图却挂着「AI 效果图」标签，
     * 会让人以为右边那块空白是 AI 出的图。 */
    box.querySelector('.ac-tag-l').hidden = !cur.base;
    box.querySelector('.ac-tag-r').hidden = !cur.ai;
    api.split = cur.ai ? api.split : 1;
    api.paint();
    api.paintMeta(cur);
  };

  api.paint = () => {
    const pct = Math.round(api.split * 1000) / 10;
    /* AI 图钉在分割线**右侧**（左 3D / 右 AI，与角标一致）：
     * clip-path 从左边裁掉 pct%，剩下的部分才是 AI 图。
     * 用裁切而不是改容器宽度 —— 改宽度会把图压扁，两边就不再是同一机位。 */
    $('#acClip').style.setProperty('--ac-left', pct + '%');
    $('#acDivider').style.left = pct + '%';
  };

  api.paintMeta = cur => {
    const meta = api.shotMeta;
    const bits = [];
    if (meta) {
      bits.push(meta.kind === 'whole'
        ? `${meta.name} · 轴测俯瞰`
        : `${meta.name} · 眼高 ${meta.eyeH} m · 水平视场 ${meta.fovH}°`);
      bits.push(`${CAPTURE.width}×${CAPTURE.height} · ${CAPTURE_ASPECT}:1 横幅`);
    }
    if (cur.base) bits.push(tr('底图已就绪', 'base ready'));
    if (cur.ai) bits.push(tr('AI 图已就绪 · 左右拖动分割线', 'AI image ready — drag the divider'));
    /* 方案改过之后，旧 AI 图与当前底图已经对不上，必须明说 */
    if (cur.ai && cur.aiHash && cur.aiHash !== stateHash()) {
      bits.push(tr('⚠ AI 图来自改动前的方案，重新定格再对比更准', '⚠ AI image is from an earlier layout — capture again to compare'));
    }
    $('#acMeta').textContent = bits.join(' · ');
  };

  /** 生成提示词：机位元数据 + 当前方案 + 风格 */
  api.buildPrompt = () => {
    const meta = api.shotMeta;
    if (!meta) return '';
    const plan = view.plan;
    const state = view.state;
    const ref = $('#acRef').checked;
    api.prompt = shotPrompt({
      plan, state,
      pose: { eye: meta.eye, look: meta.look, eyeH: meta.eyeH, fovH: meta.fovH, aspect: meta.aspect },
      shotName: meta.kind === 'whole' ? meta.name : `${meta.name}机位`,
      /* 自由机位要落到眼睛所在的那间房，提示词才不会把整层的家具都写进画面 */
      shotKind: meta.kind === 'whole' ? 'whole' : (meta.roomId || meta.id),
      mood: meta.mood, hour: meta.hour,
      banner: meta.aspect >= 1.9,
      reference: ref ? `3D 底图-${meta.name}.png` : '',
    });
    $('#acPrompt').value = api.prompt;
    return api.prompt;
  };

  api.selectShot = async id => {
    api.shotId = id;
    document.querySelectorAll('#acShots [data-shot]').forEach(b => b.classList.toggle('on', b.dataset.shot === id));    const info = window.View3D?.shotInfo?.(id, { aspect: CAPTURE_ASPECT, fovH: CAPTURE.fovH });
    api.shotMeta = info;
    api.buildPrompt();
    const saved = await idbGet(`${api.planId}:${id}`);
    if (saved) api.data.set(id, saved);
    /* 这个机位有 AI 图就把分割线放中间：停在 100% 等于右边什么都看不到，
     * 用户会以为上传没生效。 */
    api.split = saved?.ai ? 0.5 : 1;
    api.render();
  };

  api.refreshShots = () => {
    const nav = $('#acShots');
    const planId = view.plan?.meta?.id ?? view.plan?.id ?? 'plan';
    api.planId = planId;
    const shots = window.View3D?.shotList?.() ?? planShots(view.plan, view.state).map(s => ({ id: s.id, name: s.name }));
    /* 末尾固定一个「自由机位」：预设机位保证能出图，
     * 但真正发给客户的那张，往往是用户自己转到满意角度定格的。 */
    shots.push({ id: 'camera', name: tr('自由机位', 'Free camera') });
    api.shotIds = shots.map(s => s.id);
    nav.innerHTML = shots.map(s => {
      const has = api.data.get(s.id);
      const dot = has?.ai ? '<i class="ac-dot ai"></i>' : has?.base ? '<i class="ac-dot"></i>' : '';
      return `<button class="btn" data-shot="${s.id}">${escapeHtml(s.name)}${dot}</button>`;
    }).join('');
    nav.querySelectorAll('[data-shot]').forEach(b => {
      b.classList.toggle('on', b.dataset.shot === api.shotId);
      b.onclick = () => api.selectShot(b.dataset.shot);
    });
  };

  /** 只为了在机位按钮上显示「这个机位已经有图」的小圆点 */
  api.prefetch = async () => {
    const ids = api.shotIds ?? [];
    await Promise.all(ids.map(async id => {
      if (api.data.has(id)) return;
      const saved = await idbGet(`${api.planId}:${id}`);
      if (saved) api.data.set(id, saved);
    }));
    api.refreshShots();          // refreshShots 里已按 api.shotId 复原选中态
  };
  api.open = async () => {
    if (api.opening) return;
    api.opening = true;
    try {
      /* 对比台必须站在 3D 里：定格要相机与场景 */
      if (!core.is3D()) await core.setView('3d');
      box.hidden = false;
      document.body.classList.add('ac-open');
      api.data.clear();
      api.refreshShots();
      /* 记住上次看的机位：关掉再打开直接回到同一张图，不用每次重选 */
      const keep = api.shotId && document.querySelector(`#acShots [data-shot="${api.shotId}"]`);
      await api.selectShot(keep ? api.shotId : (document.querySelector('#acShots [data-shot]')?.dataset.shot || 'whole'));
      api.prefetch();
    } finally {
      api.opening = false;
    }
  };
  api.close = () => { box.hidden = true; document.body.classList.remove('ac-open'); };

  /* ---- 事件 ---- */
  $('#acClose').onclick = () => api.close();
  box.addEventListener('pointerdown', e => { if (e.target === box) api.close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !box.hidden) api.close();
  });

  $('#acShot').onclick = async () => {
    const btn = $('#acShot');
    btn.disabled = true;
    try {
      const res = window.View3D?.capture?.(api.shotId, { width: CAPTURE.width, height: CAPTURE.height, fovH: CAPTURE.fovH });
      if (!res) { core.toast(tr('定格失败：3D 场景未就绪', 'Capture failed: 3D scene not ready')); return; }
      api.shotMeta = res.info;
      const cur = api.data.get(api.shotId) || {};
      const next = { ...cur, base: res.dataUrl, info: res.info, layoutHash: stateHash(), ts: Date.now() };
      api.data.set(api.shotId, next);
      api.buildPrompt();
      api.render();
      api.refreshShots();
      await idbSet(`${api.planId}:${api.shotId}`, next);
      core.toast(tr('已定格 2:1 底图，可以复制提示词了', 'Frozen a 2:1 base image — prompt is ready'));
    } finally {
      btn.disabled = false;
    }
  };

  const fileIn = document.createElement('input');
  fileIn.type = 'file';
  fileIn.id = 'acFile';
  fileIn.accept = 'image/png,image/jpeg,image/webp';
  fileIn.hidden = true;
  box.append(fileIn);
  $('#acUpload').onclick = () => fileIn.click();
  fileIn.onchange = async () => {
    const file = fileIn.files?.[0];
    fileIn.value = '';
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) { core.toast(tr('图片太大（>12 MB）', 'Image too large (>12 MB)')); return; }
    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    }).catch(() => null);
    if (!dataUrl) return;
    const cur = api.data.get(api.shotId) || {};
    /* AI 图属于它被生成时那一版底图：把底图的指纹另存为 aiHash，
     * 之后布局一改就能提示「这张已经过时了」。 */
    const next = { ...cur, ai: dataUrl, aiName: file.name, aiHash: cur.layoutHash || stateHash(), ts: Date.now() };
    api.data.set(api.shotId, next);
    api.split = 0.5;
    api.render();
    api.refreshShots();
    await idbSet(`${api.planId}:${api.shotId}`, next);
    core.toast(tr('AI 图已载入，左右拖动分割线对比', 'AI image loaded — drag the divider'));
  };

  $('#acCopy').onclick = async () => {
    const text = $('#acPrompt').value || api.buildPrompt();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      core.toast(tr('提示词已复制', 'Prompt copied'));
    } catch {
      $('#acPrompt').select();
      core.toast(tr('已全选，按 ⌘C 复制', 'Selected — press ⌘C'));
    }
  };

  $('#acRef').onchange = () => api.buildPrompt();

  /* 分割线拖动 */
  const frame = $('#acFrame');
  let dragging = false;
  const setFromX = clientX => {
    const r = frame.getBoundingClientRect();
    if (!r.width) return;
    api.split = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    api.paint();
  };
  frame.addEventListener('pointerdown', e => {
    const cur = api.data.get(api.shotId);
    if (!cur?.ai || !cur?.base) return;             // 只有一张图时不做分割
    dragging = true;
    frame.setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  });
  frame.addEventListener('pointermove', e => { if (dragging) setFromX(e.clientX); });
  const endDrag = e => {
    if (!dragging) return;
    dragging = false;
    try { frame.releasePointerCapture(e.pointerId); } catch { /* 已释放 */ }
  };
  frame.addEventListener('pointerup', endDrag);
  frame.addEventListener('pointercancel', endDrag);

  /* 合成对比图：左 3D、右 AI、中间一条白线 + 两个角标。
   * 抽成独立方法而不是塞在 onclick 里 —— 自动化（CDP / 脚本）要能拿到 blob 校验，
   * 又不能真的触发浏览器下载。 */
  api.compose = async () => {
    const cur = api.data.get(api.shotId);
    if (!cur?.base) return null;
    const W = 1600, H = 800;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#fffdf9'; g.fillRect(0, 0, W, H);
    const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const [bi, ai] = await Promise.all([load(cur.base), cur.ai ? load(cur.ai) : null]);
    /* 底图与 AI 图的画幅可能不同（AI 常出 3:2），统一按 cover 铺满，避免出现黑边 */
    const cover = (img) => {
      const s = Math.max(W / img.width, H / img.height);
      const w = img.width * s, h = img.height * s;
      g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    };
    cover(bi);
    const x = Math.round(W * api.split);
    if (ai) {
      g.save();
      /* AI 图只画分割线右边，与界面上的裁切方向保持一致 */
      g.beginPath(); g.rect(x, 0, W - x, H); g.clip();
      cover(ai);
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    }
    /* 角标：把机位烧进图里，客户不会问「这是哪一版」 */
    g.font = '600 26px -apple-system,"PingFang SC",sans-serif';
    const label = (text, left) => {
      const w = g.measureText(text).width + 32;
      g.fillStyle = 'rgba(22,19,16,.55)';
      g.fillRect(left ? 28 : W - 28 - w, H - 66, w, 40);
      g.fillStyle = '#fff'; g.fillText(text, left ? 44 : W - 44 - (w - 32), H - 38);
    };
    label(tr('3D 定格', '3D'), true);
    if (ai) label(tr('AI 效果图', 'AI render'), false);
    return new Promise(r => cv.toBlob(r, 'image/png'));
  };

  $('#acExport').onclick = async () => {
    const cur = api.data.get(api.shotId);
    if (!cur?.base) { core.toast(tr('先定格一张 3D 底图', 'Capture a 3D base image first')); return; }
    try {
      const blob = await api.compose();
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${tr('效果对比', 'render-compare')}-${api.shotMeta?.name || api.shotId}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (err) {
      console.error(err);
      core.toast(tr('导出失败：图片读取异常', 'Export failed: could not read images'));
    }
  };

  return api;
}

/* 入口：场景条按钮 + 菜单项 */
function bindEntry() {
  const btn = $('#aiCompareBtn');
  const menu = document.createElement('button');
  menu.className = 'btn';
  menu.id = 'aiCompareMenu';
  menu.textContent = tr('✦ AI 效果对比台', '✦ AI render compare');
  const host = document.querySelector('#exportPng')?.parentElement;
  if (host) host.append(menu);

  const open = () => {
    const api = mount();
    /* 与 window.PhotoPlan / window.View3D 同一约定：自动化要能直接驱动，
     * 不必去点 DOM 猜时序。 */
    window.AICompare = api;
    api.open();
  };
  btn?.addEventListener('click', open);
  menu.addEventListener('click', () => {
    document.querySelector('#moreMenu')?.removeAttribute('open');
    open();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindEntry, { once: true });
else bindEntry();
