/* ============================================================
 *  photo-plan.js — 图片户型工作台：传一张图 → 可编辑方案
 *
 *  设计原则：用户不该先学会「mm/px、定标、描框」才能玩。
 *  ① 放图（或点示例图）→ 自动识别墙线与房间、自动估比例
 *  ② 核对房间（可增删改名，也能在图上补框）
 *  ③ 生成 → 自动布置 → 2D/3D 可编辑 → 底图对照
 *
 *  自动识图是纯位图信号处理（photo-vision.mjs），零依赖、不联网、不上传图片。
 *  AI 精修是可选增强：服务端 /api/vision 配了视觉模型才出现按钮，密钥只在服务端。
 *
 *  严格走 window.FloorplanCore.api，不 import editor.mjs 内部符号。
 *  底图 dataURL 只存编辑器内存，导出时由编辑器打包成 { __plan, snapshot, backdrop }。
 * ============================================================ */

import { mmPerPixelFromReference, validateSpec } from '@floorplan/design-domain/photo-plan';
import { detectRooms, roomsToSpec, estimateScale } from '@floorplan/design-domain/photo-vision';

const core = window.FloorplanCore?.api;
if (!core) throw new Error('FloorplanCore.api is not available for the photo-plan workbench');

const nm = window.FloorplanCore?.view?.nm ?? (s => s);
const en = () => core.getLanguage() === 'en';
const t = (zh, enText) => (en() ? enText : zh);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;

const MATS = core.getLibrary().mats;
const MAT_IDS = Object.keys(MATS);
const STYLES = core.listStyles();
const DEFAULT_MAT = MAT_IDS.includes('wood') ? 'wood' : MAT_IDS[0];
const DETECT_MAX_EDGE = 1200;   // 识别前先降采样，2400px 大图也秒出结果

/* ---------------- 工作台状态（坐标全是图片像素） ---------------- */
let img = null;                 // { dataUrl, width, height }
let mmPerPx = 10;
let totalWidthM = 8;            // 「这套房横向总宽约几米」——比两点定标直观得多
let detectedOuter = null;       // 自动识别出的外轮廓 [x0,y0,x1,y1]
let openings = [];              // 自动识别出的门洞（图片像素：{axis,at,from,to}）
let planId = null;
let rooms = [];                 // [{ name, mat, rect:[x0,y0,x1,y1] }]
let calib = { p1: null, p2: null };
let mode = 'room';              // 'room' | 'scale'
let draft = null;
let zoom = 1;
let displayScale = 1;
let step = 1;                   // 1 放图 / 2 核对房间 / 3 生成
let isOpen = false;
let lastSignature = '';
let visionStatus = { configured: false };

/* ---------------- DOM 骨架 ---------------- */
const overlay = document.createElement('div');
overlay.className = 'pp-overlay';
overlay.id = 'ppOverlay';
overlay.hidden = true;
overlay.innerHTML = `
  <div class="pp-modal" role="dialog" aria-modal="true" aria-labelledby="ppTitle">
    <header class="pp-head">
      <div>
        <h2 id="ppTitle">${esc(t('户型图 → 可编辑方案', 'Photo → editable floor plan'))}</h2>
        <p>${esc(t('传张图，自动认出房间；核对一下就能生成 2D/3D 方案。',
          'Drop a floor plan photo, rooms are detected automatically, then generate an editable 2D/3D plan.'))}</p>
      </div>
      <button class="pp-x" id="ppClose" aria-label="Close">×</button>
    </header>
    <nav class="pp-steps" aria-label="步骤">
      <button class="pp-step-tab on" data-step="1"><i>1</i><span>${esc(t('放一张图', 'Add a photo'))}</span></button>
      <button class="pp-step-tab" data-step="2"><i>2</i><span>${esc(t('核对房间', 'Check rooms'))}</span></button>
      <button class="pp-step-tab" data-step="3"><i>3</i><span>${esc(t('生成方案', 'Generate'))}</span></button>
    </nav>
    <div class="pp-body">
      <div class="pp-left">
        <div class="pp-toolbar">
          <button class="btn" id="ppRedetectTop" title="${esc(t('重新从图片识别墙线和房间', 'Re-detect walls and rooms'))}">🔍 ${esc(t('自动识别', 'Auto-detect'))}</button>
          <div class="grp pp-modes">
            <button class="btn on" data-ppm="room">${esc(t('补房间框', 'Add room'))}</button>
            <button class="btn" data-ppm="scale">${esc(t('量比例', 'Measure'))}</button>
          </div>
          <label class="pp-zoom"><span>${esc(t('缩放', 'Zoom'))}</span>
            <input type="range" id="ppZoom" min="0.5" max="3" step="0.1" value="1"></label>
        </div>
        <div class="pp-viewport" id="ppViewport">
          <div class="pp-canvas" id="ppCanvas" hidden>
            <img id="ppImg" alt="" draggable="false">
            <svg id="ppSvg" preserveAspectRatio="none"></svg>
          </div>
          <div class="pp-empty" id="ppEmpty">
            <b>🖼</b>
            <p>${esc(t('把户型图拖进来、粘贴，或点右边「选择图片」', 'Drop / paste a floor plan image, or choose a file on the right'))}</p>
            <small>${esc(t('黑白图纸效果最好；图片只在本机浏览器里处理，不会上传',
              'Black-and-white drawings work best · processed locally, never uploaded'))}</small>
          </div>
        </div>
        <p class="pp-status" id="ppStatus"></p>
      </div>

      <aside class="pp-side">
        <!-- ① 放图 -->
        <section class="pp-step" data-step="1">
          <h3>${esc(t('① 放一张户型图', '① Add a floor plan photo'))}</h3>
          <p class="pp-lead">${esc(t('传图后会自动识别墙线、框出房间并估好比例，不用自己量。',
            'Walls, rooms and the scale are detected automatically — no measuring by hand.'))}</p>
          <div class="pp-bigbtns">
            <button class="pp-big" id="ppPick">📁 ${esc(t('选择图片', 'Choose image'))}</button>
            <button class="pp-big accent" id="ppDemo">🧪 ${esc(t('试试示例图', 'Try a sample'))}</button>
          </div>
          <button class="pp-instant" id="ppDemoInstant">⚡ ${esc(t('一键看成品（用示例图直接生成方案）', 'One click: generate from the sample'))}</button>
          <p class="pp-tip">${esc(t('支持拖入 / Ctrl⌘+V 粘贴 PNG、JPG、WebP、GIF；大图会自动压缩。',
            'Drag / paste PNG, JPG, WebP or GIF. Large images are downscaled automatically.'))}</p>

          <div class="pp-scalebox">
            <div class="pp-row"><label>${esc(t('房子总宽', 'Overall width'))}</label>
              <input type="number" id="ppTotalWidth" min="1" max="60" step="0.1" value="8"><span>${esc(t('米', 'm'))}</span></div>
            <p class="pp-tip pp-tip-tight">${esc(t('只有一个数字要填：整套房子横向大概几米。改它会立刻重算比例。',
              'Only one number to fill in: roughly how wide the whole apartment is. The scale updates instantly.'))}</p>
            <p class="pp-inline" id="ppScaleInfo"></p>
          </div>

          <details class="pp-adv">
            <summary>${esc(t('高级：两点定标 / 直接填 mm/px', 'Advanced: two-point calibration / mm per px'))}</summary>
            <p class="pp-tip">${esc(t('切到「量比例」，在图上点一段已知长度线段的两端，填实际毫米数；或直接填每像素毫米数。',
              'Switch to "Measure", click both ends of a known-length segment, or type mm/px directly.'))}</p>
            <div class="pp-row"><label>${esc(t('参考实长', 'Real length'))}</label>
              <input type="number" id="ppRefMm" min="1" step="1" value="3600"><span>mm</span></div>
            <div class="pp-row"><label>${esc(t('比例', 'Scale'))}</label>
              <input type="number" id="ppMm" min="0.01" step="0.1" value="10"><span>mm/px</span></div>
          </details>
          <div id="ppVisionBox"></div>
        </section>

        <!-- ② 核对房间 -->
        <section class="pp-step" data-step="2" hidden>
          <h3>${esc(t('② 核对房间', '② Check the rooms'))}</h3>
          <p class="pp-lead" id="ppDetectHint"></p>
          <div class="pp-row pp-btnrow">
            <button class="btn" id="ppRedetect">🔍 ${esc(t('重新识别', 'Re-detect'))}</button>
            <button class="btn" id="ppUndo">↶ ${esc(t('撤销上一个', 'Undo last'))}</button>
            <button class="btn" id="ppClear">${esc(t('清空', 'Clear'))}</button>
          </div>
          <p class="pp-tip">${esc(t('在左图按住拖框可补房间；下面可以改名、换地面、删除。识别不完美很正常，改完再生成。',
            'Drag a box on the image to add a room. Rename, change flooring or delete below. Auto-detection is a starting point, not a guarantee.'))}</p>
          <div class="pp-rooms" id="ppRooms"></div>
          <p class="pp-inline" id="ppSummary"></p>
        </section>

        <!-- ③ 生成 -->
        <section class="pp-step" data-step="3" hidden>
          <h3>${esc(t('③ 生成可编辑方案', '③ Generate an editable plan'))}</h3>
          <p class="pp-lead">${esc(t('自动推导墙体和尺寸链、按房间功能摆好家具，生成后 2D / 3D 都能继续改，也能撤销。',
            'Walls and dimension chains are derived, rooms are furnished by function, and everything stays editable in 2D / 3D.'))}</p>
          <div class="pp-row"><label>${esc(t('名称', 'Name'))}</label><input id="ppName" maxlength="40" value="${esc(t('我的户型图', 'My floor plan'))}"></div>
          <div class="pp-row"><label>${esc(t('风格', 'Style'))}</label><select id="ppStyle"></select></div>
          <label class="pp-check"><input type="checkbox" id="ppKeepBg" checked>
            ${esc(t('保留原图半透明对照（可调透明度）', 'Keep the photo as an underlay (adjustable opacity)'))}</label>
          <p class="pp-inline" id="ppFinalSummary"></p>
        </section>

        <div class="pp-footer">
          <div class="pp-nav">
            <button class="btn" id="ppPrev" disabled>← ${esc(t('上一步', 'Back'))}</button>
            <button class="btn primary" id="ppNext">${esc(t('下一步', 'Next'))} →</button>
          </div>
          <button class="btn primary pp-generate" id="ppGenerate" disabled>${esc(t('生成户型并自动布置', 'Generate plan & auto-furnish'))}</button>
        </div>
      </aside>
    </div>
  </div>`;
document.body.append(overlay);

const card = document.createElement('section');
card.className = 'photo-card';
const rightPane = document.querySelector('aside.right');
if (rightPane) rightPane.prepend(card);   // 首屏可见：这是整条玩法的入口

$('#ppStyle').innerHTML = STYLES.map(s => `<option value="${esc(s.id)}">${esc(en() ? s.nameEn : s.name)}</option>`).join('');

/* ---------------- 图片载入 ---------------- */
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(t('图片无法解码', 'Could not decode this image')));
    image.src = src;
  });
}

function downscale(source, image) {
  const tooBig = source.length > 2_500_000 || Math.max(image.naturalWidth, image.naturalHeight) > 3000;
  if (!tooBig) return { dataUrl: source, width: image.naturalWidth, height: image.naturalHeight };
  const ratio = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * ratio);
  canvas.height = Math.round(image.naturalHeight * ratio);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL('image/jpeg', .9), width: canvas.width, height: canvas.height };
}

async function useFile(file) {
  if (!file || !/^image\/(png|jpeg|webp|gif)$/i.test(file.type)) {
    core.toast(t('请选择 PNG / JPG / WebP / GIF 图片', 'Please choose a PNG / JPG / WebP / GIF image'));
    return;
  }
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(t('图片读取失败', 'Could not read this image')));
      reader.readAsDataURL(file);
    });
    const element = await loadImageElement(dataUrl);
    /* 换图 = 换坐标系：旧房间与旧比例都不能留 */
    rooms = []; openings = []; detectedOuter = null; calib = { p1: null, p2: null };
    setImage(downscale(dataUrl, element));
    await autoDetect({ goStep: 2 });
  } catch (error) {
    core.toast(error.message);
  }
}

function setImage(next) {
  img = next;
  $('#ppImg').src = img.dataUrl;
  $('#ppCanvas').hidden = false;
  $('#ppEmpty').hidden = true;
  draft = null;
  layout();
  applyScaleFromWidth();
  updateInfo();
}

/* 示例图：程序画一张带尺寸线的户型图（真实比例 10 mm/px），识别后能直接出方案 */
function demoDataUrl() {
  const c = document.createElement('canvas');
  c.width = 900; c.height = 660;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 660);
  g.fillStyle = '#2b2824'; g.font = 'bold 22px sans-serif';
  g.fillText(t('示例户型图', 'Sample floor plan'), 70, 42);
  g.strokeStyle = '#2b2824'; g.lineWidth = 9; g.strokeRect(80, 80, 740, 480);
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(460, 80); g.lineTo(460, 560); g.stroke();
  g.beginPath(); g.moveTo(80, 340); g.lineTo(460, 340); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(460, 400); g.lineTo(460, 470); g.stroke();
  g.beginPath(); g.moveTo(190, 340); g.lineTo(260, 340); g.stroke();
  g.beginPath(); g.moveTo(80, 180); g.lineTo(80, 245); g.stroke();
  /* 标签与自动识图的启发式命名对齐（按面积：客厅 / 主卧 / 次卧），
     否则示例图上写的名字和识别结果对不上，会让用户以为识别错了。 */
  g.fillStyle = '#8a8174'; g.font = '20px sans-serif';
  g.fillText(t('主卧', 'Bedroom 1'), 215, 220);
  g.fillText(t('次卧', 'Bedroom 2'), 215, 460);
  g.fillText(t('客厅', 'Living'), 570, 320);
  g.font = '16px sans-serif';
  g.fillText('3800 × 2600', 190, 250);
  g.fillText('3800 × 2200', 190, 490);
  g.fillText('3600 × 4800', 570, 350);
  g.strokeStyle = '#b5653a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(80, 600); g.lineTo(440, 600); g.stroke();
  g.beginPath(); g.moveTo(80, 590); g.lineTo(80, 610); g.moveTo(440, 590); g.lineTo(440, 610); g.stroke();
  g.fillStyle = '#b5653a'; g.font = 'bold 18px sans-serif'; g.fillText('3600', 235, 590);
  return c.toDataURL('image/png');
}

async function loadDemo({ instant = false } = {}) {
  const src = demoDataUrl();
  const element = await loadImageElement(src);
  rooms = []; openings = []; detectedOuter = null; calib = { p1: null, p2: null };
  totalWidthM = 7.4;                       // 示例图外框 740px × 10 mm/px
  $('#ppTotalWidth').value = '7.4';
  setImage(downscale(src, element));
  await autoDetect({ goStep: instant ? 3 : 2 });
  if (instant) generate();
}

/* ---------------- 自动识图（纯前端，零联网） ---------------- */
async function autoDetect({ goStep = null, silent = false } = {}) {
  if (!img) { core.toast(t('先放一张户型图', 'Add a photo first')); return null; }
  try {
    const element = await loadImageElement(img.dataUrl);
    const k = Math.max(img.width, img.height) / DETECT_MAX_EDGE;
    const scale = k > 1 ? 1 / k : 1;
    const sw = Math.round(img.width * scale), sh = Math.round(img.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = sw; canvas.height = sh;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(element, 0, 0, sw, sh);
    const pixels = ctx.getImageData(0, 0, sw, sh);
    const result = detectRooms({ width: sw, height: sh, data: pixels.data },
      { totalWidthMm: totalWidthM * 1000 });

    /* 识别在小图上跑，坐标要放回原图像素系 */
    const back = 1 / scale;
    detectedOuter = result.outer ? result.outer.map(v => r1(v * back)) : null;
    openings = (result.openings ?? []).map(o => ({
      axis: o.axis, at: r1(o.at * back), from: r1(o.from * back), to: r1(o.to * back),
    }));
    if (result.rooms.length) {
      rooms = roomsToSpec(result.rooms.map(r => ({ ...r, rect: r.rect.map(v => r1(v * back)) })),
        { mat: DEFAULT_MAT });
      applyScaleFromWidth();
    }
    /* 门洞按「正常门宽」筛过再报数：太窄的是墙线断点，太宽的是垭口 / 推拉门 */
    openings = openings.filter(o => {
      const len = (o.to - o.from) * mmPerPx;
      return len >= 550 && len <= 1800;
    });
    $('#ppDetectHint').textContent = result.hint;
    if (openings.length) {
      $('#ppDetectHint').textContent += t(`；顺带认出 ${openings.length} 处门洞，会作为门写入方案`,
        ` · ${openings.length} door opening(s) detected and added to the plan`);
    }
    if (goStep) setStep(goStep);
    updateInfo();
    if (!silent) {
      core.toast(result.rooms.length
        ? t(`🔍 自动识别到 ${result.rooms.length} 个房间，请对照原图核对`,
          `🔍 Detected ${result.rooms.length} rooms — please check against the photo`)
        : t('识别结果不理想，可在左图手动拖框补房间', 'Auto-detection was inconclusive — drag boxes manually'));
    }
    return result;
  } catch (error) {
    core.toast(`${t('自动识别失败', 'Auto-detect failed')}：${error.message}`);
    return null;
  }
}

/* ---------------- 视图与叠加层 ---------------- */
function layout() {
  if (!img || !isOpen) return;
  const vp = $('#ppViewport');
  const base = Math.min((vp.clientWidth - 40) / img.width, (vp.clientHeight - 40) / img.height, 1);
  displayScale = Math.max(.05, base * zoom);
  const canvas = $('#ppCanvas');
  canvas.style.width = `${Math.round(img.width * displayScale)}px`;
  canvas.style.height = `${Math.round(img.height * displayScale)}px`;
  $('#ppSvg').setAttribute('viewBox', `0 0 ${img.width} ${img.height}`);
  drawOverlay();
}

function drawOverlay() {
  const svg = $('#ppSvg');
  if (!img) { svg.innerHTML = ''; return; }
  const u = 1 / Math.max(displayScale, .001);
  const roomSvg = rooms.map((r, i) => {
    const [x0, y0, x1, y1] = r.rect;
    return `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}"
              class="pp-rect" vector-effect="non-scaling-stroke"/>
            <text x="${r1(x0 + 8 * u)}" y="${r1(y0 + 20 * u)}" font-size="${r1(13 * u)}" class="pp-rect-id">${i + 1}</text>`;
  }).join('');
  const draftSvg = draft
    ? `<rect x="${r1(draft[0])}" y="${r1(draft[1])}" width="${r1(draft[2] - draft[0])}"
        height="${r1(draft[3] - draft[1])}" class="pp-draft" vector-effect="non-scaling-stroke"/>`
    : '';
  const cal = [calib.p1, calib.p2].filter(Boolean);
  const calSvg = cal.length
    ? `${calib.p2 ? `<line x1="${r1(calib.p1[0])}" y1="${r1(calib.p1[1])}" x2="${r1(calib.p2[0])}" y2="${r1(calib.p2[1])}"
          class="pp-cal-line" vector-effect="non-scaling-stroke"/>` : ''}
       ${cal.map(p => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(6 * u)}" class="pp-cal-dot"/>`).join('')}`
    : '';
  svg.innerHTML = roomSvg + draftSvg + calSvg;
}

function toImg(event) {
  const rect = $('#ppSvg').getBoundingClientRect();
  return [
    clamp((event.clientX - rect.left) * img.width / rect.width, 0, img.width),
    clamp((event.clientY - rect.top) * img.height / rect.height, 0, img.height),
  ];
}

/** 新框的边吸附已有房间边（容差按屏幕 8px 换算） */
function snapPoint(p) {
  const tol = 8 / Math.max(displayScale, .001);
  const hits = rooms.flatMap(r => [r.rect[0], r.rect[2]].map(x => ['x', x])
    .concat([r.rect[1], r.rect[3]].map(y => ['y', y])));
  let [x, y] = p;
  for (const [axis, v] of hits) {
    if (axis === 'x' && Math.abs(x - v) < tol) x = v;
    if (axis === 'y' && Math.abs(y - v) < tol) y = v;
  }
  return [x, y];
}

/* ---------------- 房间列表 / 状态 ---------------- */
function renderRooms() {
  const host = $('#ppRooms');
  if (!rooms.length) {
    host.innerHTML = `<p class="pp-none">${esc(t('还没有房间，在左图上拖框添加，或点「重新识别」',
      'No rooms yet — drag a box on the image or tap Re-detect'))}</p>`;
    return;
  }
  host.innerHTML = rooms.map((r, i) => {
    const w = Math.abs(r.rect[2] - r.rect[0]) * mmPerPx / 1000;
    const h = Math.abs(r.rect[3] - r.rect[1]) * mmPerPx / 1000;
    return `<div class="pp-room-row" data-i="${i}">
      <span class="pp-idx">${i + 1}</span>
      <input class="pp-room-name" data-i="${i}" value="${esc(r.name)}" maxlength="40" aria-label="${esc(t('房间名', 'Room name'))}">
      <select class="pp-room-mat" data-i="${i}" aria-label="${esc(t('地面材料', 'Flooring'))}">
        ${MAT_IDS.map(id => `<option value="${esc(id)}" ${id === r.mat ? 'selected' : ''}>${esc(nm(MATS[id].name))}</option>`).join('')}
      </select>
      <small>${r1(w * h)} m²</small>
      <button class="pp-del" data-i="${i}" aria-label="${esc(t('删除房间', 'Delete room'))}">×</button>
    </div>`;
  }).join('');
  host.querySelectorAll('.pp-room-name').forEach(el => el.addEventListener('change', () => {
    rooms[+el.dataset.i].name = el.value.trim() || `房间 ${+el.dataset.i + 1}`;
    el.value = rooms[+el.dataset.i].name;
  }));
  host.querySelectorAll('.pp-room-mat').forEach(el => el.addEventListener('change', () => {
    rooms[+el.dataset.i].mat = el.value;
  }));
  host.querySelectorAll('.pp-del').forEach(el => el.addEventListener('click', () => {
    rooms.splice(+el.dataset.i, 1);
    updateInfo();
  }));
}

function applyScaleFromWidth() {
  const widthPx = detectedOuter ? detectedOuter[2] - detectedOuter[0] : img?.width;
  const next = estimateScale(widthPx, totalWidthM * 1000);
  if (next > 0) { mmPerPx = next; $('#ppMm').value = String(next); }
}

function updateInfo() {
  const area = rooms.reduce((sum, r) => sum
    + Math.abs(r.rect[2] - r.rect[0]) * Math.abs(r.rect[3] - r.rect[1]) * (mmPerPx / 1000) ** 2, 0);
  const pxLen = calib.p1 && calib.p2 ? Math.hypot(calib.p2[0] - calib.p1[0], calib.p2[1] - calib.p1[1]) : 0;
  $('#ppScaleInfo').textContent = img
    ? t(`当前 1 px ≈ ${r1(mmPerPx)} mm · ${detectedOuter ? '按识别出的外轮廓估算' : '按整张图估算'}${pxLen ? ` · 参考线 ${Math.round(pxLen)} px` : ''}`,
        `1 px ≈ ${r1(mmPerPx)} mm · ${detectedOuter ? 'from detected outline' : 'from whole image'}${pxLen ? ` · ref ${Math.round(pxLen)} px` : ''}`)
    : t('放图后自动估算', 'Estimated after you add a photo');
  const summary = img
    ? t(`${rooms.length} 个房间 · 约 ${r1(area)} m² · 图片 ${img.width}×${img.height}px`,
        `${rooms.length} rooms · ≈ ${r1(area)} m² · image ${img.width}×${img.height}px`)
    : t('先载入一张户型图', 'Load a floor plan image first');
  $('#ppSummary').textContent = summary;
  $('#ppFinalSummary').textContent = summary;

  const ready = Boolean(img) && mmPerPx > 0 && rooms.length > 0;
  $('#ppGenerate').disabled = !ready;
  $('#ppNext').disabled = step === 2 && !ready;
  $('#ppPrev').disabled = step === 1;
  $('#ppNext').hidden = step === 3;
  $('#ppGenerate').hidden = step !== 3;
  $('#ppStatus').textContent = !img
    ? t('等待图片', 'Waiting for an image')
    : mode === 'scale'
      ? t('量比例：在图上依次点参考线段的两个端点', 'Measure: click both ends of a known-length segment')
      : t('核对房间：在图上拖框可补房间，边会自动吸附', 'Check rooms: drag a box to add one; edges snap automatically');
  renderRooms();
  drawOverlay();
}

function setStep(next) {
  step = clamp(next, 1, 3);
  if (step === 1 && img) setMode('scale');
  else setMode('room');
  overlay.querySelectorAll('.pp-step-tab').forEach(b => {
    const s = +b.dataset.step;
    b.classList.toggle('on', s === step);
    b.classList.toggle('done', s < step);
  });
  overlay.querySelectorAll('.pp-step').forEach(s => { s.hidden = +s.dataset.step !== step; });
  $('.pp-side').scrollTop = 0;
  updateInfo();
  layout();
}

function setMode(next) {
  mode = next;
  overlay.querySelectorAll('[data-ppm]').forEach(b => b.classList.toggle('on', b.dataset.ppm === next));
  draft = null;
  const status = $('#ppStatus');
  if (status) status.textContent = next === 'scale'
    ? t('量比例：在图上依次点参考线段的两个端点', 'Measure: click both ends of a known-length segment')
    : t('核对房间：在图上拖框可补房间，边会自动吸附', 'Check rooms: drag a box to add one; edges snap automatically');
  drawOverlay();
}

/* ---------------- 生成 ---------------- */
function buildSpec() {
  const name = $('#ppName').value.trim() || t('我的户型图', 'My floor plan');
  return {
    id: planId,
    name,
    subtitle: t('由户型图生成', 'Generated from a floor plan photo'),
    unit: 'px',
    mmPerPx,
    rooms: rooms.map((r, i) => ({
      id: `room-${i + 1}`, name: r.name, rect: r.rect.map(r1), mat: r.mat,
    })),
    /* 门洞一起进方案：体检的「挡门」、一键修复的禁放区、3D 门扇都靠它 */
    doors: doorsFromOpenings(),
    /* 只存尺寸，不存 dataURL：底图单独进方案包，spec 保持可 JSON 化 */
    backdrop: { width: img.width, height: img.height, mmPerPx },
  };
}

/** 识别出的门洞（px）→ 户型 DOORS（mm）：门扇朝邻近房间一侧开
 *  没有门数据的图片户型，体检永远 100 分、一键修复永远是灰的 —— 门必须补上。 */
function doorsFromOpenings() {
  if (!openings.length) return [];
  const scale = mmPerPx;
  const centers = rooms.map(r => ({
    x: (r.rect[0] + r.rect[2]) / 2, y: (r.rect[1] + r.rect[3]) / 2,
  }));
  const nearestCenter = (x, y) => centers.length
    ? centers.reduce((best, c) => (Math.hypot(c.x - x, c.y - y) < Math.hypot(best.x - x, best.y - y) ? c : best))
    : null;
  const T = 60;                                        // 墙半厚（mm），与 WALL_THICKNESS 一致
  /* 只认正常门洞宽度（约 550~1800 mm）：更短的通常是墙线断点，更长的是推拉门 / 阳台垭口 */
  const usable = openings.filter(o => {
    const len = (o.to - o.from) * scale;
    return len >= 550 && len <= 1800;
  });
  return usable.map((o, i) => {
    if (o.axis === 'h') {
      const x0 = o.from * scale, x1 = o.to * scale, y = o.at * scale;
      const center = nearestCenter((o.from + o.to) / 2, o.at);
      const dir = center && center.y < o.at ? -1 : 1;
      return {
        name: t('门', 'Door') + ` ${i + 1}`,
        rect: [Math.round(x0), Math.round(y - T), Math.round(x1), Math.round(y + T)],
        h: [Math.round(x0), Math.round(y)], c: [1, 0], o: [0, dir],
        len: Math.round(x1 - x0), inferred: true,
      };
    }
    const y0 = o.from * scale, y1 = o.to * scale, x = o.at * scale;
    const center = nearestCenter(o.at, (o.from + o.to) / 2);
    const dir = center && center.x < o.at ? -1 : 1;
    return {
      name: t('门', 'Door') + ` ${i + 1}`,
      rect: [Math.round(x - T), Math.round(y0), Math.round(x + T), Math.round(y1)],
      h: [Math.round(x), Math.round(y0)], c: [0, 1], o: [dir, 0],
      len: Math.round(y1 - y0), inferred: true,
    };
  });
}

function generate() {
  try {
    const spec = buildSpec();
    const check = validateSpec(spec);
    if (!check.ok) throw new Error(check.errors.join('；'));
    const result = core.registerPlanFromSpec(spec);
    core.setBackdrop($('#ppKeepBg').checked ? {
      dataUrl: img.dataUrl, width: img.width, height: img.height, mmPerPx,
      x: 0, y: 0, opacity: .38, visible: true,
    } : null);
    const count = core.autoLayout($('#ppStyle').value || null);
    closeWorkbench();
    core.toast(t(`已生成「${spec.name}」：${result.summary.rooms} 个房间 / ${r1(result.summary.areaM2)} m² / ${count} 件家具`,
      `Generated "${spec.name}": ${result.summary.rooms} rooms / ${r1(result.summary.areaM2)} m² / ${count} items`));
    renderCard();
  } catch (error) {
    core.toast(`${t('生成失败', 'Could not generate')}：${error.message}`);
  }
}

/* ---------------- 打开 / 关闭 ---------------- */
function openWorkbench() {
  const spec = core.getPhotoSpec(core.getPlanId());
  const backdrop = core.getBackdrop();
  planId = spec?.id ?? `photo-${Date.now().toString(36)}`;
  $('#ppName').value = spec?.name ?? t('我的户型图', 'My floor plan');
  mmPerPx = Number(spec?.mmPerPx) > 0 ? Number(spec.mmPerPx) : 10;
  $('#ppMm').value = String(mmPerPx);
  totalWidthM = 8;
  $('#ppTotalWidth').value = '8';
  rooms = Array.isArray(spec?.rooms)
    ? spec.rooms.map(r => ({ name: r.name, mat: r.mat, rect: [...r.rect] })) : [];
  detectedOuter = rooms.length ? [
    Math.min(...rooms.map(r => r.rect[0])), Math.min(...rooms.map(r => r.rect[1])),
    Math.max(...rooms.map(r => r.rect[2])), Math.max(...rooms.map(r => r.rect[3])),
  ] : null;
  calib = { p1: null, p2: null }; draft = null; zoom = 1; openings = [];
  $('#ppZoom').value = '1';
  if (backdrop?.dataUrl) {
    setImage({ dataUrl: backdrop.dataUrl, width: backdrop.width, height: backdrop.height });
    $('#ppKeepBg').checked = true;
  } else {
    img = null;
    $('#ppCanvas').hidden = true;
    $('#ppEmpty').hidden = false;
    $('#ppSvg').innerHTML = '';
  }
  isOpen = true;
  overlay.hidden = false;
  document.body.classList.add('pp-open');
  core.dismissWelcome();
  $('#ppDetectHint').textContent = rooms.length
    ? t('这是上次保存的房间框，可直接改；也可以点「重新识别」从图里再认一次。',
        'These are the saved room boxes. Edit them, or re-detect from the image.')
    : t('放图后会自动识别房间。', 'Rooms are detected automatically after you add a photo.');
  setStep(rooms.length && img ? 2 : 1);
  layout();
  updateInfo();
}

function closeWorkbench() {
  isOpen = false;
  overlay.hidden = true;
  document.body.classList.remove('pp-open');
  renderCard();
}

/* ---------------- 可选 AI 精修（服务端代理，密钥不进浏览器） ---------------- */
async function loadVisionStatus() {
  try {
    const res = await fetch('/api/vision/status');
    visionStatus = res.ok ? await res.json() : { configured: false };
  } catch { visionStatus = { configured: false }; }
  const box = $('#ppVisionBox');
  if (box) {
    if (visionStatus.configured) renderVisionOn(box);
    else renderVisionOff(box);
  }
  renderCard();   // 卡片上也要能看到「AI 未启用 → 点开看怎么配」
}

/** 已配置：直接给按钮 + 一行来源标记（本机凭据会标「仅本地」） */
function renderVisionOn(box) {
  const tag = `${visionStatus.provider ?? ''} · ${visionStatus.model ?? ''}`
    + (visionStatus.local ? ` · ${t('仅本地', 'local only')}` : '');
  box.innerHTML = `<button class="btn pp-vision-btn" id="ppAiDetect">🤖 ${esc(t('让 AI 再认一次（房间名 / 尺寸更准）', 'Refine with AI (better room names / size)'))}</button>
    <small class="muted">${esc(tag)}</small>`;
  box.querySelector('#ppAiDetect').addEventListener('click', aiDetect);
}

/** 未配置：不是一句「没开」就完事 —— 线上部署的人是站长，得告诉他往哪儿填什么。 */
function renderVisionOff(box) {
  const setup = visionStatus.setup ?? {};
  const envExample = Array.isArray(setup.envExample) ? setup.envExample : [];
  const envText = envExample.map(e => `${e.name}=${e.value}`).join('\n');
  box.innerHTML = `
    <p class="pp-vision-off">🤖 ${esc(t('AI 精修未启用 —— 离线自动识图照常可用，不配也能玩。',
      'AI refinement is off — offline detection still works, no key needed.'))}</p>
    <details class="pp-adv pp-vision-guide">
      <summary>${esc(t('怎么开启？线上 / 本机两种配法（含示例）', 'How to enable it — online & local (with examples)'))}</summary>
      <p class="pp-guide-h">${esc(t('① 线上部署：在发布平台的环境变量里加这几行', '① Online: add these to your platform\'s env vars'))}</p>
      <pre class="pp-env">${esc(envText)}</pre>
      <div class="pp-guide-row">
        <button class="btn pp-copy" data-copy-env>${esc(t('复制示例', 'Copy example'))}</button>
        <span class="pp-guide-note">${esc(t('只有 FLOORPLAN_VLM_API_KEY 是必填，其余走默认值。',
          'Only FLOORPLAN_VLM_API_KEY is required; the rest fall back to defaults.'))}</span>
      </div>
      <p class="pp-guide-h">${esc(t('② 本机开发：直接跑这条命令', '② Local dev: run this'))}</p>
      <pre class="pp-env">${esc(setup.localCommand || 'npm run start:local')}</pre>
      <p class="pp-guide-note">${esc(t('它会读你 ~/.zshenv 里的 MINIMAX_API_KEY，只在那一个进程里生效，不打印、不落盘。',
        'It reads MINIMAX_API_KEY from your ~/.zshenv for that one process only — never printed, never written to disk.'))}</p>
      <p class="pp-guide-note">${esc(t('⚠️ 线上只认 FLOORPLAN_VLM_*：别把本机的 MINIMAX_API_KEY 搬到服务器，那个变量在 npm start 下被刻意忽略。',
        '⚠️ Online only FLOORPLAN_VLM_* counts: never copy your local MINIMAX_API_KEY to a server — it is deliberately ignored under npm start.'))}</p>
      <p class="pp-guide-note">${esc(t('配好后重启服务，访问 /api/vision/status 看到 "configured": true 即生效，刷新本页就有按钮。',
        'Restart the service, then open /api/vision/status — "configured": true means it took effect; reload this page to get the button.'))}</p>
      <p class="pp-guide-note">${esc(t('用别的 OpenAI 兼容视觉服务？改 FLOORPLAN_VLM_BASE_URL / _MODEL / _PATH 即可，不用改代码。',
        'Using another OpenAI-compatible vision service? Point FLOORPLAN_VLM_BASE_URL / _MODEL / _PATH at it — no code change.'))}</p>
    </details>`;
  box.querySelector('[data-copy-env]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(envText);
      core.toast(t('已复制配置示例', 'Example copied'));
    } catch {
      core.toast(t('复制失败，请手动选中上面的文本', 'Copy failed — select the text above'));
    }
  });
}

async function aiDetect() {
  if (!img) { core.toast(t('先放一张户型图', 'Add a photo first')); return; }
  const button = $('#ppAiDetect');
  if (button) { button.disabled = true; button.textContent = '⏳ ' + t('识别中…', 'Reading…'); }
  try {
    const res = await fetch('/api/vision', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image: img.dataUrl, width: img.width, height: img.height, totalWidthM }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message ?? `HTTP ${res.status}`);
    const spec = data.spec;
    if (!Array.isArray(spec?.rooms) || !spec.rooms.length) throw new Error(t('AI 没返回可用房间', 'AI returned no usable rooms'));
    rooms = spec.rooms.map((r, i) => ({ name: r.name || `房间 ${i + 1}`, mat: r.mat || DEFAULT_MAT, rect: [...r.rect] }));
    if (Number(spec.mmPerPx) > 0) { mmPerPx = Number(spec.mmPerPx); $('#ppMm').value = String(mmPerPx); }
    $('#ppDetectHint').textContent = t('AI 已给出房间与名称，请核对后生成。', 'AI suggested rooms and names — please verify before generating.');
    setStep(2);
    core.toast(t(`🤖 AI 识别到 ${rooms.length} 个房间`, `🤖 AI found ${rooms.length} rooms`));
  } catch (error) {
    core.toast(`${t('AI 识图失败', 'AI reading failed')}：${error.message}`);
  } finally {
    if (button) { button.disabled = false; button.textContent = '🤖 ' + t('让 AI 再认一次（房间名 / 尺寸更准）', 'Refine with AI (better room names / size)'); }
  }
}

/* ---------------- 事件绑定 ---------------- */
$('#ppClose').addEventListener('click', closeWorkbench);
overlay.addEventListener('pointerdown', e => { if (e.target === overlay) closeWorkbench(); });
document.addEventListener('keydown', e => { if (isOpen && e.key === 'Escape') closeWorkbench(); });

$('#ppPick').addEventListener('click', () => $('#photoFile').click());
$('#photoFile').addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (file) { if (!isOpen) openWorkbench(); useFile(file); }
  e.target.value = '';
});
$('#ppDemo').addEventListener('click', () => loadDemo());
$('#ppDemoInstant').addEventListener('click', () => loadDemo({ instant: true }));
$('#ppGenerate').addEventListener('click', generate);
$('#ppRedetect')?.addEventListener('click', () => autoDetect({ goStep: 2 }));
$('#ppRedetectTop')?.addEventListener('click', () => autoDetect({ goStep: 2 }));
$('#ppZoom').addEventListener('input', e => { zoom = Number(e.target.value); layout(); });
$('#ppTotalWidth').addEventListener('input', e => {
  const v = Number(e.target.value);
  if (v > 0) { totalWidthM = v; applyScaleFromWidth(); updateInfo(); }
});
$('#ppMm').addEventListener('input', e => { const v = Number(e.target.value); if (v > 0) { mmPerPx = v; updateInfo(); } });
$('#ppRefMm').addEventListener('input', updateInfo);
$('#ppUndo').addEventListener('click', () => { rooms.pop(); updateInfo(); });
$('#ppClear').addEventListener('click', () => {
  if (rooms.length && !window.confirm(t('清空所有已描的房间？', 'Clear every room?'))) return;
  rooms = []; calib = { p1: null, p2: null }; updateInfo();
});
$('#ppPrev').addEventListener('click', () => setStep(step - 1));
$('#ppNext').addEventListener('click', () => setStep(step + 1));
overlay.querySelectorAll('.pp-step-tab').forEach(b => b.addEventListener('click', () => {
  const target = +b.dataset.step;
  if (target > 1 && !img) { core.toast(t('先放一张户型图', 'Add a photo first')); return; }
  if (target === 3 && !rooms.length) { core.toast(t('至少需要一个房间', 'At least one room is needed')); return; }
  setStep(target);
}));
overlay.querySelectorAll('[data-ppm]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.ppm)));

const svgEl = $('#ppSvg');
svgEl.addEventListener('pointerdown', e => {
  if (mode !== 'room' || !img) return;
  e.preventDefault();
  draft = [...snapPoint(toImg(e)), 0, 0];
  draft[2] = draft[0]; draft[3] = draft[1];
  try { svgEl.setPointerCapture(e.pointerId); } catch { /* 合成事件没有 active pointer */ }
});
svgEl.addEventListener('pointermove', e => {
  if (!draft || !img) return;
  const p = snapPoint(toImg(e));
  draft[2] = p[0]; draft[3] = p[1];
  drawOverlay();
});
const endDraw = () => {
  if (!draft) return;
  const [a, b, c, d] = draft;
  draft = null;
  const rect = [r1(Math.min(a, c)), r1(Math.min(b, d)), r1(Math.max(a, c)), r1(Math.max(b, d))];
  drawOverlay();
  if (rect[2] - rect[0] < 12 || rect[3] - rect[1] < 12) return;
  rooms.push({ name: `房间 ${rooms.length + 1}`, mat: DEFAULT_MAT, rect });
  updateInfo();
};
svgEl.addEventListener('pointerup', endDraw);
svgEl.addEventListener('pointercancel', () => { draft = null; drawOverlay(); });
svgEl.addEventListener('click', e => {
  if (mode !== 'scale' || !img) return;
  const p = toImg(e);
  if (!calib.p1 || calib.p2) calib = { p1: p, p2: null };
  else {
    calib.p2 = p;
    try {
      mmPerPx = mmPerPixelFromReference(calib.p1, calib.p2, Number($('#ppRefMm').value));
      $('#ppMm').value = String(r1(mmPerPx * 1000) / 1000);
    } catch (error) { core.toast(error.message); }
  }
  updateInfo();
});

/* 拖入 / 粘贴：工作台开着落在浮层，没开落在画布也能直接唤起 */
function takeDrop(event) {
  const file = [...(event.dataTransfer?.files ?? [])].find(f => /^image\//i.test(f.type));
  if (!file) return;
  event.preventDefault();
  if (!isOpen) openWorkbench();
  useFile(file);
}
overlay.addEventListener('dragover', e => { e.preventDefault(); overlay.classList.add('pp-drag'); });
overlay.addEventListener('dragleave', () => overlay.classList.remove('pp-drag'));
overlay.addEventListener('drop', e => { overlay.classList.remove('pp-drag'); takeDrop(e); });
const stage = $('#stage');
if (stage) {
  stage.addEventListener('dragover', e => { if (!isOpen) e.preventDefault(); });
  stage.addEventListener('drop', e => { if (!isOpen) takeDrop(e); });
}
document.addEventListener('paste', e => {
  const file = [...(e.clipboardData?.files ?? [])].find(f => /^image\//i.test(f.type));
  if (!file) return;
  e.preventDefault();
  if (!isOpen) openWorkbench();
  useFile(file);
});
addEventListener('resize', () => layout());

/* ---------------- 右侧卡片：入口 + 底图控制 ---------------- */
function renderCard() {
  if (!card.isConnected) return;
  const spec = core.getPhotoSpec(core.getPlanId());
  const b = core.getBackdrop();
  card.innerHTML = `
    <header>
      <h3>🖼 ${esc(t('户型图 → 方案', 'Photo → floor plan'))}</h3>
      <p>${esc(t('传张户型图，自动认出房间，核对一下就能得到可编辑的 2D/3D 方案。',
        'Drop a floor plan photo, rooms are detected automatically, and you get an editable 2D/3D plan.'))}</p>
    </header>
    <button class="btn primary photo-open" id="photoOpen">${esc(spec
      ? t('重新描这张户型图', 'Re-trace this floor plan')
      : t('打开图片工作台', 'Open photo workbench'))}</button>
    ${b ? `<div class="photo-bg">
      <label class="range"><span>${esc(t('底图', 'Underlay'))}</span>
        <input type="range" id="photoOpacity" min="0" max="1" step="0.02" value="${b.opacity}"><span id="photoOpacityVal">${Math.round(b.opacity * 100)}%</span></label>
      <div class="grp photo-bg-btns">
        <button class="btn chip ${b.visible ? 'on' : ''}" id="photoToggle">${esc(b.visible ? t('显示中', 'Visible') : t('已隐藏', 'Hidden'))}</button>
        <button class="btn" id="photoRemove">${esc(t('移除底图', 'Remove'))}</button>
      </div>
    </div>` : ''}
    <p class="photo-hint">${esc(t('导出的 JSON 会带上户型定义和底图，别人导入即可完整还原。',
      'Exported JSON carries the plan definition and underlay — importing restores everything.'))}</p>
    ${visionStatus.configured ? '' : `<p class="photo-hint photo-hint-ai">🤖 ${esc(t('AI 精修未启用（服务端还没配视觉模型，线上需自己填密钥）· 工作台第 ① 步有配置示例',
      'AI refinement is off (no vision model configured on the server) — step ① of the workbench shows how to enable it'))}</p>`}`;
  card.querySelector('#photoOpen').addEventListener('click', openWorkbench);
  const op = card.querySelector('#photoOpacity');
  op?.addEventListener('input', () => {
    core.setBackdrop({ ...core.getBackdrop(), opacity: Number(op.value) });
    card.querySelector('#photoOpacityVal').textContent = `${Math.round(Number(op.value) * 100)}%`;
  });
  card.querySelector('#photoToggle')?.addEventListener('click', () => {
    core.setBackdrop({ ...core.getBackdrop(), visible: !b.visible });
    renderCard();
  });
  card.querySelector('#photoRemove')?.addEventListener('click', () => {
    core.setBackdrop(null);
    renderCard();
  });
}

$('#openPhoto')?.addEventListener('click', openWorkbench);
window.addEventListener('floorplan:change', () => {
  const signature = [core.getLanguage(), core.getPlanId(), core.getBackdrop() ? 'bg' : '-'].join('|');
  if (signature === lastSignature) return;
  lastSignature = signature;
  renderCard();
});
renderCard();
lastSignature = [core.getLanguage(), core.getPlanId(), core.getBackdrop() ? 'bg' : '-'].join('|');
loadVisionStatus();

/* 供浏览器自动化 / 第三方脚本复用的最小入口 */
window.PhotoPlan = Object.freeze({
  open: openWorkbench,
  close: closeWorkbench,
  autoDetect,
  /** 直接喂一张 dataURL（浏览器自动化 / 第三方脚本用；正常入口走文件选择与拖放） */
  load: async dataUrl => {
    const element = await loadImageElement(dataUrl);
    if (!isOpen) openWorkbench();
    rooms = []; openings = []; detectedOuter = null; calib = { p1: null, p2: null };
    setImage(downscale(dataUrl, element));
    return autoDetect({ goStep: 2 });
  },
  demo: loadDemo,
  generate,
  setStep,
  get isOpen() { return isOpen; },
  get step() { return step; },
  get vision() { return { ...visionStatus }; },
  get summary() {
    return {
      hasImage: Boolean(img), mmPerPx, step,
      rooms: rooms.map(r => ({ ...r, rect: [...r.rect] })),
      doors: openings.length,
      hint: $('#ppDetectHint')?.textContent ?? '',
    };
  },
});
