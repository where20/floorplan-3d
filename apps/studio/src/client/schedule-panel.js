/* ============================================================
 *  schedule-panel.js — 「方案清单」卡片（面积 / 地面 / 家具 / 造价）
 *
 *  属性面板里的数字只在选中空白处才看得到，也没法复制给客户。
 *  这里把它做成一张随时能看的卡片，并且能一键导出客户版清单：
 *    · Markdown：直接贴进微信 / 邮件 / 小红书
 *    · CSV：Excel / 报价软件直接打开
 *
 *  算式全在 @floorplan/design-domain/schedule（纯函数），
 *  与属性面板、POST /api/play、Skill CLI 同一份，不存在两处算价。
 * ============================================================ */

const core = window.FloorplanCore?.api;
if (!core) throw new Error('FloorplanCore.api is not available for the schedule panel');

import { scheduleToMarkdown, scheduleToCsv } from '@floorplan/design-domain/schedule';

const host = document.querySelector('aside.right');
if (host) {
  const card = document.createElement('section');
  card.className = 'schedule-card';
  card.id = 'scheduleCard';
  /* 放在「三套方案」之后：选方案在前，看清单在后 */
  const anchor = host.querySelector('.scheme-card');
  if (anchor) anchor.after(card);
  else host.append(card);
  card.addEventListener('click', onClick);
  window.addEventListener('floorplan:change', render);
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
function yuan(n) { return `¥${Math.round(n).toLocaleString('zh-CN')}`; }

function render() {
  const card = document.getElementById('scheduleCard');
  if (!card || !card.isConnected) return;
  const s = core.getSchedule?.();
  if (!s) return;
  const { rooms, materials, furniture, summary } = s;

  const roomRows = rooms.map(r => `<tr><td>${esc(r.name)}${r.counted ? '' : ' <span class="muted">*</span>'}</td>
    <td class="r">${r.areaM2}</td><td class="r">${yuan(r.cost)}</td></tr>`).join('');
  const matRows = materials.map(m => `<tr><td>${esc(m.name)}</td><td class="r">${m.areaM2}</td>
    <td class="r">${yuan(m.cost)}</td></tr>`).join('');

  card.innerHTML = `
    <header><h3>${esc(tr('方案清单', 'Schedule'))}<small>${esc(tr('面积 · 地面 · 家具 · 造价', 'Area · flooring · furniture · cost'))}</small></h3>
      <p>${esc(tr('给客户看的一页纸：面积、铺什么地、多少钱。', 'A one-pager for the client: area, flooring and cost.'))}</p></header>
    <div class="sc-sum">
      <div><small>${esc(tr('使用面积', 'Net area'))}</small><b>${summary.areaM2}</b> m²</div>
      <div><small>${esc(tr('墙面面积', 'Wall area'))}</small><b>${summary.wallAreaM2}</b> m²</div>
      <div><small>${esc(tr('家具', 'Furniture'))}</small><b>${summary.furnitureCount}</b> ${esc(tr('件', 'pcs'))}</div>
      <div><small>${esc(tr('地面造价', 'Flooring'))}</small><b>${yuan(summary.flooringCost)}</b></div>
    </div>
    <details class="sc-more"><summary>${esc(tr('房间面积与造价', 'Rooms'))}</summary>
      <table class="sc-table"><thead><tr><th>${esc(tr('房间', 'Room'))}</th><th>${esc(tr('m²', 'm²'))}</th><th>${esc(tr('造价', 'Cost'))}</th></tr></thead>
      <tbody>${roomRows}</tbody></table></details>
    <details class="sc-more"><summary>${esc(tr('地面材料', 'Flooring materials'))}</summary>
      <table class="sc-table"><thead><tr><th>${esc(tr('材料', 'Material'))}</th><th>${esc(tr('m²', 'm²'))}</th><th>${esc(tr('小计', 'Subtotal'))}</th></tr></thead>
      <tbody>${matRows}</tbody></table></details>
    <details class="sc-more"><summary>${esc(tr(`家具清单（${furniture.length} 类）`, `Furniture (${furniture.length} types)`))}</summary>
      <table class="sc-table"><thead><tr><th>${esc(tr('名称', 'Item'))}</th><th>${esc(tr('件数', 'Qty'))}</th><th>${esc(tr('尺寸mm', 'Size mm'))}</th></tr></thead>
      <tbody>${furniture.map(f => `<tr><td>${esc(f.name)}</td><td class="r">${f.count}</td><td class="r">${Math.round(f.w)}×${Math.round(f.d)}</td></tr>`).join('')}</tbody></table></details>
    <div class="sc-tools">
      <button class="btn primary" data-sched="md">${esc(tr('复制客户版清单', 'Copy client list'))}</button>
      <button class="btn" data-sched="csv">${esc(tr('下载 CSV', 'Download CSV'))}</button>
    </div>
    <p class="sc-hint">${esc(tr('* 飘窗不计入使用面积；造价含 5% 损耗', '* Bay windows excluded from net area; cost includes 5% waste'))}</p>`;
}

function onClick(event) {
  const btn = event.target.closest('[data-sched]');
  if (!btn) return;
  const s = core.getSchedule?.();
  if (!s) return;
  const planName = core.getSnapshot?.()?.name || '';
  try {
    if (btn.dataset.sched === 'md') {
      const md = scheduleToMarkdown(s, { title: planName ? `${planName} · 装修方案清单` : '装修方案清单' });
      navigator.clipboard.writeText(md)
        .then(() => core.toast(tr('清单已复制，可直接粘贴给客户', 'Schedule copied — paste it to your client')))
        .catch(() => core.toast(tr('复制失败，请检查浏览器剪贴板权限', 'Copy failed — check clipboard permission')));
      return;
    }
    const csv = scheduleToCsv(s);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(planName || 'floor-plan').replace(/[\\/:*?"<>|]/g, '_')}-清单.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    core.toast(tr('CSV 已下载', 'CSV downloaded'));
  } catch (error) {
    core.toast(`${tr('导出失败', 'Export failed')}：${error.message}`);
  }
}
