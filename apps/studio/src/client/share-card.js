/* ============================================================
 *  share-card.js — 分享卡（竖版信息图 PNG）
 *
 *  仓库里早就有「体检评分 / 面积 / 造价 / 风格 / 图纸」这些能力，
 *  但它们分散在属性面板、清单卡、玩法面板里，客户看不到一张完整的东西。
 *  这张卡把它们组合成一张能直接发朋友圈 / 小红书 / 微信的竖版图。
 *
 *  数据来自领域层 @floorplan/design-domain/share（纯函数）：
 *  评分走 play.mjs 的 inspectPlan，面积造价走 schedule.mjs —— 不重复造算式。
 *  图纸用 api.planCanvas()（与「导出图片」同一条光栅化管线）。
 *
 *  本模块只负责「把数据画成图」，不碰业务规则。
 * ============================================================ */

const core = window.FloorplanCore?.api;
if (!core) throw new Error('FloorplanCore.api is not available for the share card');

import { buildShareCard, shareCardToText, SHARE_CARD } from '@floorplan/design-domain/share';

/* 纸感配色：与编辑器同一套色系（--paper / --ink / --teal），
 * 分享卡是给客户看的，不能花哨到像广告。 */
const C = {
  paper: '#f7f4ee',
  card: '#fffdf9',
  ink: '#2a2620',
  muted: '#7a7166',
  line: '#e3dbcc',
  teal: '#2f5d62',
  accent: '#b5754a',
};

const host = document.querySelector('aside.right');
if (host) {
  const card = document.createElement('section');
  card.className = 'share-card';
  card.id = 'shareCard';
  /* 放在「方案清单」之后：先看清单，再一键做成图 */
  const anchor = host.querySelector('.schedule-card');
  if (anchor) anchor.after(card);
  else host.append(card);
  card.addEventListener('click', onClick);
  render();
}

/* 用函数声明而不是 const：模块顶部的挂载块会立刻调用 render()，
 * const 声明的辅助函数此时还没初始化（TDZ），会直接抛错。 */
function tr(zh, en) { return (core.getLanguage?.() === 'en' ? en : zh); }
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function render() {
  const card = document.getElementById('shareCard');
  if (!card || !card.isConnected) return;
  const s = core.getSchedule?.();
  if (!s) return;
  const grade = core.inspect?.();
  const score = grade?.score ?? 0;

  card.innerHTML = `
    <header><h3>${esc(tr('分享卡', 'Share card'))}<small>${esc(tr('图纸 + 评分 + 面积 + 造价', 'Plan · score · area · cost'))}</small></h3>
      <p>${esc(tr('把当前方案做成一张竖版信息图，直接发客户或朋友圈。', 'Turn the current plan into a vertical card you can send to a client.'))}</p></header>
    <div class="shc-preview" id="shcPreview"><span>${esc(tr('正在生成预览…', 'Rendering preview…'))}</span></div>
    <div class="shc-tools">
      <button class="btn primary" data-share="png">${esc(tr('下载分享卡', 'Download card'))}</button>
      <button class="btn" data-share="md">${esc(tr('复制文案', 'Copy text'))}</button>
    </div>`;
  /* 预览是异步的（要光栅化图纸），失败只提示不炸整张卡 */
  preview().catch(err => {
    const box = document.getElementById('shcPreview');
    if (box) box.innerHTML = `<span class="shc-err">${esc(tr('预览失败：', 'Preview failed: ') + (err?.message || err))}</span>`;
  });
}

/* ---------------- 数据 ---------------- */

function cardData() {
  const state = core.getSnapshot?.();
  const plan = core.getPlan?.() ?? null;
  const data = buildShareCard({
    plan: plan?.ROOMS ? plan : { ROOMS: [], meta: {} },
    state,
    lang: core.getLanguage?.() === 'en' ? 'en' : 'zh',
  });
  return { data, plan };
}

/* ---------------- 画图 ---------------- */

/** 画一张竖版分享卡，返回 Canvas */
async function drawCard() {
  const { data, plan } = cardData();
  const W = SHARE_CARD.width, H = SHARE_CARD.height;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');

  /* 底：纸色 */
  g.fillStyle = C.paper;
  g.fillRect(0, 0, W, H);

  /* 顶部标题区 */
  g.fillStyle = C.ink;
  g.font = '700 46px -apple-system,"PingFang SC",sans-serif';
  g.fillText(data.title, 56, 92);
  g.fillStyle = C.muted;
  g.font = '400 24px -apple-system,"PingFang SC",sans-serif';
  g.fillText(data.subtitle, 56, 132);

  /* 风格色卡（右上） */
  const sw = data.styleSwatches;
  if (sw.length) {
    const size = 34, gap = 8;
    let x = W - 56 - sw.length * size - (sw.length - 1) * gap;
    for (const color of sw) {
      g.fillStyle = color;
      g.fillRect(x, 58, size, size);
      x += size + gap;
    }
    if (data.style) {
      g.fillStyle = C.ink;
      g.font = '600 20px -apple-system,"PingFang SC",sans-serif';
      const tw = g.measureText(data.style.name).width;
      g.fillText(data.style.name, W - 56 - tw, 122);
    }
  }

  /* 图纸：光栅化后裁进白框。
   * 框高跟着户型比例走（有上下限），图纸占满卡片主体，
   * 下面的指标与房间表才有位置放 —— 一开始把框高写死 620，
   * 结果底部空一大片，房间表挤在上半段。 */
  const frameX = 56, frameY = 168, frameW = W - 112;
  const bounds = core.planBounds?.() ?? plan?.bounds ?? { x: 0, y: 0, w: 10000, h: 10000 };
  const planH = Math.round(frameW * bounds.h / bounds.w);
  const frameH = Math.max(420, Math.min(760, planH));

  g.fillStyle = C.card;
  g.fillRect(frameX, frameY, frameW, frameH);
  g.strokeStyle = C.line;
  g.lineWidth = 2;
  g.strokeRect(frameX, frameY, frameW, frameH);

  try {
    const planCv = await core.planCanvas(2400);
    const pad = 18;
    const innerW = frameW - pad * 2, innerH = frameH - pad * 2;
    /* contain：图纸比例与画框不一致时留白，不拉伸变形 */
    const s = Math.min(innerW / planCv.width, innerH / planCv.height);
    const dw = planCv.width * s, dh = planCv.height * s;
    g.save();
    g.beginPath(); g.rect(frameX + pad, frameY + pad, innerW, innerH); g.clip();
    g.drawImage(planCv, frameX + pad + (innerW - dw) / 2, frameY + pad + (innerH - dh) / 2, dw, dh);
    g.restore();
  } catch (err) {
    /* 图纸画不出来也要出一张卡，只是图纸位置留提示 */
    g.fillStyle = C.muted;
    g.font = '400 22px -apple-system,"PingFang SC",sans-serif';
    g.fillText(tr('（图纸暂不可用）', '(plan unavailable)'), frameX + 24, frameY + 44);
  }

  /* 评分徽章：压在图纸右下角 */
  const badgeY = frameY + frameH - 66;
  g.fillStyle = data.gradeColor;
  g.beginPath(); g.roundRect(W - 56 - 138, badgeY, 138, 52, 26); g.fill();
  g.fillStyle = '#fff';
  g.font = '700 28px -apple-system,"PingFang SC",sans-serif';
  g.textAlign = 'right';
  g.fillText(String(data.score), W - 56 - 34, badgeY + 37);
  g.font = '600 20px -apple-system,"PingFang SC",sans-serif';
  g.fillText(data.grade, W - 56 - 20, badgeY + 37);
  g.textAlign = 'left';

  /* 四个指标。
   * ⚠️ 每轮都要重置 fillStyle —— canvas 的 fillStyle 是状态，
   * 上一轮末尾留下的是文字色，不重置会把卡片涂成深褐色块。 */
  let y = frameY + frameH + 56;
  const cellW = (W - 112 - 3 * 12) / 4;
  data.metrics.forEach((m, i) => {
    const x = 56 + i * (cellW + 12);
    g.fillStyle = C.card;
    g.beginPath(); g.roundRect(x, y, cellW, 104, 14); g.fill();
    g.strokeStyle = C.line;
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = C.muted;
    g.font = '400 20px -apple-system,"PingFang SC",sans-serif';
    g.fillText(m.label, x + 18, y + 36);
    g.fillStyle = C.ink;
    g.font = '700 34px -apple-system,"PingFang SC",sans-serif';
    g.fillText(m.value, x + 18, y + 78);
    if (m.unit) {
      const vw = g.measureText(m.value).width;
      g.fillStyle = C.muted;
      g.font = '400 18px -apple-system,"PingFang SC",sans-serif';
      g.fillText(m.unit, x + 22 + vw, y + 78);
    }
  });

  /* 房间面积表：双列排布。
   * 单列放不下 —— 十三间房按 42px 一行要 546px，页脚会被顶掉。
   * 行高按可用高度分配，房间少时也不会在底部留一大片空白。 */
  y += 104 + 30;
  g.fillStyle = C.ink;
  g.font = '600 26px -apple-system,"PingFang SC",sans-serif';
  g.fillText(tr('房间面积', 'Room areas'), 56, y);
  g.fillStyle = C.muted;
  g.font = '400 20px -apple-system,"PingFang SC",sans-serif';
  const areaTotal = `${data.metrics.find(m => m.key === 'area').value} m²`;
  g.textAlign = 'right';
  g.fillText(`${tr('合计', 'Total')} ${areaTotal}`, W - 56, y);
  g.textAlign = 'left';
  y += 14;
  g.strokeStyle = C.line;
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(56, y); g.lineTo(W - 56, y); g.stroke();

  const colW = (W - 112 - 40) / 2;
  const perCol = Math.ceil(data.rooms.length / 2);
  /* 行距在 34~52 之间自适应：房间少就拉开，房间多就收紧 */
  const avail = (H - 96) - (y + 40);
  const rowH = Math.max(34, Math.min(52, Math.floor(avail / Math.max(1, perCol))));
  data.rooms.forEach((r, i) => {
    const col = i < perCol ? 0 : 1;
    const row = i % perCol;
    const ry = y + 40 + row * rowH;
    if (ry > H - 96) return;
    const rx = 56 + col * (colW + 40);
    g.fillStyle = C.ink;
    g.font = '400 21px -apple-system,"PingFang SC",sans-serif';
    /* 房间名可能已经自带「飘窗」二字（内置户型就叫「主卧飘窗」），
     * 再补一次就成了「主卧飘窗（飘窗）」。 */
    const label = (r.bay && !/飘窗|bay/i.test(r.name))
      ? `${r.name}${tr('（飘窗）', ' (bay)')}`
      : r.name;
    g.fillText(clip(g, label, colW - 110), rx, ry);
    g.fillStyle = C.muted;
    g.textAlign = 'right';
    g.fillText(`${r.areaM2} m²`, rx + colW, ry);
    g.textAlign = 'left';
  });

  /* 页脚 */
  g.fillStyle = C.muted;
  g.font = '400 20px -apple-system,"PingFang SC",sans-serif';
  g.fillText(data.footer, 56, H - 46);
  if (data.author) {
    g.textAlign = 'right';
    g.fillText(data.author, W - 56, H - 46);
    g.textAlign = 'left';
  }

  return cv;
}

/** 超宽文字截断加省略号 */
function clip(g, text, maxW) {
  if (g.measureText(text).width <= maxW) return text;
  let s = text;
  while (s.length > 1 && g.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
}

let previewUrl = null;
async function preview() {
  const cv = await drawCard();
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) throw new Error('toBlob failed');
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(blob);
  const box = document.getElementById('shcPreview');
  if (!box || !box.isConnected) return;
  box.innerHTML = `<img alt="${esc(tr('分享卡预览', 'Share card preview'))}" src="${previewUrl}">`;
}

/* ---------------- 交互 ---------------- */

async function onClick(event) {
  const btn = event.target.closest('[data-share]');
  if (!btn) return;
  try {
    if (btn.dataset.share === 'md') {
      const { data } = cardData();
      const md = shareCardToText(data);
      await navigator.clipboard.writeText(md);
      core.toast(tr('分享文案已复制', 'Share text copied'));
      return;
    }
    core.toast(tr('正在生成分享卡…', 'Rendering the card…'));
    const cv = await drawCard();
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `share-card-${(core.getPlanId?.() || 'plan')}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    core.toast(tr('分享卡已下载', 'Share card downloaded'));
  } catch (error) {
    core.toast(`${tr('分享卡生成失败', 'Failed to build the share card')}：${error.message}`);
  }
}

/* 导出给自动化用：拿到 blob 而不是触发下载 */
window.ShareCard = Object.freeze({
  draw: drawCard,
  data: () => cardData().data,
});
