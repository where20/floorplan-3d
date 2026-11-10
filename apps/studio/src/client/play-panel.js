/* ============================================================
 *  play-panel.js — 设计玩法面板（体检 / 一键修复 / 换风格 / 自动布置）
 *
 *  与 app-shell.js 一样：只通过 window.FloorplanCore.api 读写，
 *  不 import editor.mjs 的任何内部符号，也不直接改 state。
 *  规则来自 @floorplan/design-domain/play，与服务端 /api/play 同源。
 *
 *  刷新时机：监听 editor.mjs 的 'floorplan:change'（renderAll 时派发）。
 *  本模块只重建自己的 DOM，不调用 renderAll，因此不会形成事件回环。
 * ============================================================ */

const core = window.FloorplanCore?.api;
if (!core) throw new Error('FloorplanCore.api is not available for the play panel');

const host = document.querySelector('aside.right');
const card = document.createElement('section');
card.className = 'play-card';
if (host) {
  const challenge = host.querySelector('.challenge-card');
  if (challenge) challenge.after(card);
  else host.prepend(card);
}

const styles = core.listStyles();
const isEn = () => core.getLanguage() === 'en';
const t = (zh, en) => (isEn() ? en : zh);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

let showAll = false;

const GRADE_TEXT = {
  A: ['A 级 · 可以直接交付', 'Grade A · ready to hand over'],
  B: ['B 级 · 还有几处可优化', 'Grade B · a few things to tidy'],
  C: ['C 级 · 建议先一键修复', 'Grade C · try auto-fix first'],
  D: ['D 级 · 先整理家具摆放', 'Grade D · start with the layout'],
};

function render() {
  if (!card.isConnected) return;
  const report = core.inspect();
  const snapshot = core.getSnapshot();
  const activeStyle = styles.find(s => s.id === snapshot.styleId) ?? null;
  const en = isEn();
  const { score, grade, stats, issues } = report;
  const visible = showAll ? issues : issues.slice(0, 6);

  const issueRows = visible.map(issue => `
    <li class="issue ${issue.severity}" data-ids="${esc(issue.furnitureIds.join(','))}"
        role="button" tabindex="0" title="${esc(t('点击定位到这件家具', 'Click to locate this item'))}">
      <i>${issue.severity === 'error' ? '●' : '○'}</i>
      <div><b>${esc(en ? issue.en : issue.zh)}</b><p>${esc(en ? issue.detailEn : issue.detailZh)}</p></div>
      <span class="issue-go" aria-hidden="true">›</span>
    </li>`).join('');

  const styleButtons = styles.map(style => `
    <button class="style-preset play-style ${activeStyle?.id === style.id ? 'on' : ''}"
            data-style="${esc(style.id)}" aria-pressed="${activeStyle?.id === style.id}">
      <i style="--swatches:${esc(style.swatches.join(','))}"></i>
      <b>${esc(en ? style.nameEn : style.name)}</b>
    </button>`).join('');

  card.innerHTML = `
    <header>
      <h3><span>${esc(t('设计玩法 · 方案体检', 'Play · Design Check'))}</span><span class="play-grade grade-${grade}">${grade}</span></h3>
      <p>${esc(t('按施工图标准自查，点问题直接定位到家具。', 'Checks against fit-out standards. Tap an issue to locate it.'))}</p>
    </header>

    <div class="play-score">
      <div class="score-ring" style="--score:${score * 3.6}deg"><span>${score}</span></div>
      <div>
        <b>${esc((GRADE_TEXT[grade] ?? GRADE_TEXT.C)[en ? 1 : 0])}</b>
        <p>${issues.length
          ? esc(t(`❌ ${stats.errors} 处硬伤 · ⚠ ${stats.warnings} 处提醒`, `${stats.errors} errors · ${stats.warnings} warnings`))
          : esc(t('✅ 没有发现问题，方案很干净', 'No issues found — the plan is clean'))}</p>
      </div>
    </div>

    <div class="play-actions">
      <button class="btn primary" id="playFix" ${issues.length ? '' : 'disabled'}>${esc(issues.length
        ? t('✨ 一键修复', '✨ Auto-fix')
        : t(`✓ 已是 ${grade} 级`, `✓ Grade ${grade}`))}</button>
      <button class="btn" id="playAuto">${esc(t('🪄 一键智能布置', '🪄 Auto-furnish'))}</button>
    </div>

    ${issues.length ? `<ul class="issue-list">${issueRows}</ul>
      ${issues.length > 6 ? `<button class="play-more" id="playMore">${esc(showAll
        ? t('收起问题清单', 'Show fewer issues')
        : t(`查看全部 ${issues.length} 处问题`, `Show all ${issues.length} issues`))}</button>` : ''}`
    : `<p class="play-clean">${esc(t('体检通过：不挡门、不重叠、不越界。', 'All clear: no blocked doors, overlaps or stray items.'))}</p>`}

    <div class="play-divider"></div>
    <h4>${esc(t('一键整套换风格', 'One-tap style sets'))}</h4>
    <div class="style-presets play-styles">${styleButtons}</div>
    <p class="play-hint">${esc(t('所有操作都能用 Ctrl/⌘ + Z 撤销', 'Every action can be undone with Ctrl/⌘ + Z'))}</p>`;

  bind();
}

function bind() {
  const fix = card.querySelector('#playFix');
  if (fix && !fix.disabled) fix.addEventListener('click', () => {
    const before = core.inspect().score;
    const result = core.fixIssues();
    if (result.fixed > 0) {
      core.toast(t(`已挪动 ${result.fixed} 处，评分 ${before} → ${result.score}`,
        `Moved ${result.fixed} item(s), score ${before} → ${result.score}`));
    } else {
      /* 一键修复只挪家具、不删家具：房间真塞满了它挪不开，得说清楚而不是「点了没反应」 */
      core.toast(t('这些问题挪不开：房间已经放满，删掉一两件再试（一键修复不会替你删家具）',
        'No room to move things: delete an item or two first (auto-fix never deletes furniture)'));
    }
  });

  card.querySelector('#playMore')?.addEventListener('click', () => { showAll = !showAll; render(); });

  card.querySelectorAll('.issue').forEach(row => {
    const locate = () => {
      const id = (row.dataset.ids || '').split(',')[0];
      if (!id) return;
      if (!core.focusFurniture(id)) core.toast(t('这件家具已不在方案中', 'This item is no longer in the plan'));
    };
    row.addEventListener('click', locate);
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); locate(); }
    });
  });

  card.querySelectorAll('.play-style').forEach(button => button.addEventListener('click', () => {
    core.applyStyle(button.dataset.style);
    const name = button.querySelector('b')?.textContent ?? '';
    core.toast(t(`已套用「${name}」，可随时撤销`, `Applied "${name}" — undo anytime`));
  }));

  card.querySelector('#playAuto')?.addEventListener('click', () => {
    if (!window.confirm(t('将按房间功能重新布置全部家具（可撤销），继续？',
      'Re-furnish every room automatically? This is undoable.'))) return;
    const styleId = styles.find(s => s.id === core.getSnapshot().styleId)?.id ?? null;
    const count = core.autoLayout(styleId);
    core.toast(t(`已布置 ${count} 件家具，体检分数已刷新`, `Placed ${count} items; score refreshed`));
  });
}

window.addEventListener('floorplan:change', render);
render();
