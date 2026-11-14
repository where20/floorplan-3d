/* ============================================================
 *  scheme-panel.js — 「三套方案」对比面板
 *
 *  文章里最花时间的一步：同一个户型先出三版布局，各自取舍不同，
 *  摆在客户面前让他选一套，再往下做效果图。这里把它做成一屏：
 *
 *    · 三张缩略图（纯 SVG，按真实房间多边形 + 家具矩形画）
 *    · 每套一句取舍 + 三个事实（件数 / 柜体面积 / 体检分）
 *    · 一点「用这套」直接落进编辑器，可撤销
 *
 *  规则全部在 @floorplan/design-domain/schemes（纯函数，Node 可测），
 *  本文件只负责画和接线，不含任何布局逻辑。
 * ============================================================ */
const core = window.FloorplanCore?.api;
const view = window.FloorplanCore?.view;
if (!core || !view) throw new Error('FloorplanCore is not available');

/* 三套方案的规则在领域层：浏览器与 Node 单测跑的是同一份代码 */
import { buildSchemes } from '@floorplan/design-domain';

const tr = (zh, en) => (core.getLanguage?.() === 'en' ? en : zh);

/* 缩略图配色：与 2D 图纸同一套纸感色，不用风格色 —— 三张并排时
 * 颜色差异会让人以为「方案差在配色」，而实际差在布局。
 * 但对比度要够：房间底色太接近纸色时，缩略图会只剩一堆家具色块。 */
const LINE = '#b9a98f', FILL = '#e8dcc8', FURN = 'rgba(129,83,48,.62)';

function thumb(plan, state, w = 132) {
  const b = plan.bounds || { x: 0, y: 0, w: 12000, h: 12000 };
  /* 属性里的宽高比例必须与 viewBox 一致，否则 SVG 会自己加黑边，
   * 三张图看上去「有的满、有的小」，对比就失真了。 */
  const h = Math.round(w * b.h / Math.max(1, b.w));
  const rooms = (plan.ROOMS ?? []).filter(r => r.poly?.length);
  const rects = state.furniture.filter(f => !['rug', 'baycushion'].includes(f.type));
  const poly = pts => pts.map(p => p.join(',')).join(' ');
  let s = '';
  for (const r of rooms) s += `<polygon points="${poly(r.poly)}" fill="${FILL}" stroke="${LINE}" stroke-width="90"/>`;
  for (const f of rects) {
    s += `<rect x="${f.cx - f.w / 2}" y="${f.cy - f.d / 2}" width="${f.w}" height="${f.d}" fill="${FURN}"
      transform="rotate(${f.rot || 0} ${f.cx} ${f.cy})"/>`;
  }
  return `<svg class="sc-thumb" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${w}" height="${h}"
    preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s}</svg>`;
}

function schemeCard(s, index) {
  const plan = view.plan;
  return `<article class="sc-card" data-scheme="${s.id}">
    <header class="sc-hd"><b class="sc-id">${s.id}</b>
      <span class="sc-name">${s.name}</span>
      <small class="sc-tag">${s.tagline}</small></header>
    ${thumb(plan, s.state)}
    <p class="sc-lead">${s.lead}</p>
    <div class="sc-facts">
      <span>家具 <b>${s.metrics.furniture}</b> 件</span>
      <span>柜体 <b>${s.metrics.storage}</b> ㎡</span>
      <span>体检 <b>${s.metrics.score}</b> ${s.metrics.grade}</span>
    </div>
    <details class="sc-more"><summary>${tr('布局取舍', 'Trade-offs')}</summary>
      <dl>
        <dt>${tr('布局', 'Layout')}</dt><dd>${s.brief.layout}</dd>
        <dt>${tr('收纳', 'Storage')}</dt><dd>${s.brief.storage}</dd>
        <dt>${tr('动线', 'Circulation')}</dt><dd>${s.brief.flow}</dd>
        <dt>${tr('灯光', 'Lighting')}</dt><dd>${s.brief.light}</dd>
      </dl>
      <ul class="sc-checks">${s.brief.checks.map(c => `<li>${c}</li>`).join('')}</ul>
    </details>
    <button class="btn primary sc-apply" data-apply="${s.id}">${tr('用这套', 'Use this')}</button>
  </article>`;
}

export function mountSchemePanel() {
  const host = document.querySelector('aside.right');
  if (!host || document.getElementById('schemeCard')) return null;

  const card = document.createElement('section');
  card.className = 'scheme-card';
  card.id = 'schemeCard';
  card.innerHTML = `<h3>${tr('三套方案', 'Three schemes')}<small>${tr('同一户型，三种取舍', 'One plan, three trade-offs')}</small></h3>
    <p class="muted sc-hint">${tr('同一套需求出三版布局：收纳多、动线宽、采光足。选一套再往下做效果图。', 'Three layouts from one brief: more storage, wider circulation, more daylight.')}</p>
    <div class="sc-tools"><button class="btn primary" id="scBuild">${tr('生成三套方案', 'Generate schemes')}</button></div>
    <div id="scList" class="sc-list"></div>`;

  /* 放在「玩法」卡之后：首屏任务是选风格/做方案，不是看面积表 */
  const play = host.querySelector('.play-card, .challenge-card');
  if (play?.nextSibling) host.insertBefore(card, play.nextSibling);
  else host.prepend(card);

  let cache = null, cacheKey = '';
  const list = card.querySelector('#scList');

  const currentKey = () => `${view.plan?.meta?.id ?? view.plan?.id ?? 'plan'}:${view.state?.styleId ?? '-'}`;

  async function build({ silent = false } = {}) {
    const btn = card.querySelector('#scBuild');
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = tr('正在排布…', 'Laying out…');
    try {
      const styleId = view.state?.styleId ?? null;
      cache = buildSchemes(view.plan, { styleId });
      cacheKey = currentKey();
      list.innerHTML = cache.map(schemeCard).join('');
      list.classList.add('has-schemes');
      /* 「用这套」：整包替换快照，走 applyBundle → replace，一次撤销可回退 */
      list.querySelectorAll('[data-apply]').forEach(b => b.onclick = () => {
        const s = cache.find(x => x.id === b.dataset.apply);
        if (!s) return;
        core.applyBundle({ snapshot: s.state });
        core.toast(tr(`已应用方案 ${s.id} · ${s.name}（可撤销）`, `Scheme ${s.id} applied (undoable)`));
      });
      if (!silent) core.toast(tr('三套方案已生成', 'Three schemes ready'));
    } catch (err) {
      console.error(err);
      core.toast(tr('方案生成失败：' + err.message, 'Could not generate schemes: ' + err.message));
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  card.querySelector('#scBuild').onclick = () => build();

  /* 换了户型 / 换了风格，缓存作废：旧方案的房间 id 可能已经不存在，
   * 点「用这套」会把上一个户型的家具倒进来。 */
  window.addEventListener('floorplan:change', () => {
    if (!cache || cacheKey === currentKey()) return;
    cache = null;
    list.innerHTML = '';
    list.classList.remove('has-schemes');
    card.querySelector('#scBuild').textContent = tr('生成三套方案', 'Generate schemes');
  });

  return { build, card };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSchemePanel, { once: true });
else mountSchemePanel();
