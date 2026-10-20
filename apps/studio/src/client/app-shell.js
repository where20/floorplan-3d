/* 顶部壳：云项目列表 + 挑战面板 + 自动保存。
 * 只通过 FloorplanCore.api 读写编辑器数据，不碰内部符号。
 *   api   —— 业务读写（方案 / 指标 / 操作 / 文案）
 *   view  —— 渲染桥接（scene3d.js 用），app-shell 不需要
 */
const core = window.FloorplanCore?.api;

if (!core) throw new Error('FloorplanCore.api is not available');

/* 欢迎层的显示与关闭由 editor.mjs 持有（它在主模块里初始化）。
 * 这里只在 API 可用时兜底关闭，避免两次初始化出现两个状态源。 */
core.dismissWelcome?.();

const fallbackChallenges = [{
  id: 'balanced', name: '舒展的家', description: '留出舒展空间，让每一件家具都有位置。',
  goals: [
    { metric: 'furnitureCount', op: 'between', value: [12, 36], label: '家具保持在 12–36 件' },
    { metric: 'roomCoverage', op: 'gte', value: 70, label: '至少布置七成房间' },
    { metric: 'flooringCost', op: 'lte', value: 30000, label: '地面预算不超过 ¥30,000' },
    { metric: 'overlapCount', op: 'eq', value: 0, label: '检查家具是否互相重叠' },
  ],
}];

let challenges = fallbackChallenges;
let activeProject = null;
let activeChallengeId = localStorage.getItem('floorplan-challenge') || 'balanced';
let saveTimer = 0;
let applyingRemote = false;

const projectTools = document.createElement('div');
projectTools.className = 'project-tools';
projectTools.innerHTML = `
  <span class="sync-dot" id="syncDot" title="本地方案"></span>
  <input id="projectName" value="我的装修方案" maxlength="80" aria-label="方案名称">
  <button class="btn primary" id="saveProject">保存方案</button>
  <button class="btn" id="openProjects">方案库</button>`;
// 顶栏宽度紧张，方案工具条放进「更多」浮层（编辑器已建好该容器），找不到再退回 body
const projectHost = document.querySelector('#moreMenu .sheet-sec:last-of-type') || document.body;
projectHost.append(projectTools);

const cloudList = document.createElement('div');
cloudList.className = 'cloud-list';
cloudList.id = 'cloudList';
cloudList.hidden = true;
cloudList.innerHTML = '<h3>云端方案</h3><div id="cloudProjects" class="muted">正在读取…</div>';
document.body.append(cloudList);

const challengeCard = document.createElement('section');
challengeCard.className = 'challenge-card';
document.querySelector('aside.right').prepend(challengeCard);
const createCard = document.createElement('section');
createCard.className = 'create-card';
createCard.innerHTML = `<h3>试试不同感觉</h3><p>一键搭配地面与软装颜色，随时可以撤销。</p>
  <div class="style-presets"><button class="style-preset" data-style="warm"><i style="--swatches:#d8b88a,#b88a62,#e7dccd"></i><b>原木暖居</b></button>
  <button class="style-preset" data-style="modern"><i style="--swatches:#dfe3e1,#4f6663,#c9ced3"></i><b>清爽现代</b></button>
  <button class="style-preset" data-style="cream"><i style="--swatches:#ebe6dc,#d9c3a3,#ead8c5"></i><b>柔和奶油</b></button></div>
  <div class="snapshot-tools"><button class="btn" id="saveBefore">☆ 保存对比点</button><button class="btn" id="toggleCompare" disabled>前后切换</button></div>`;
document.querySelector('aside.right').append(createCard);
let comparisonSnapshot = null;
let comparisonCurrent = null;
let showingComparison = false;
try { comparisonSnapshot = JSON.parse(localStorage.getItem('floorplan-before-snapshot') || 'null'); } catch { comparisonSnapshot = null; }
const styleSets = {
  warm: { floor: 'wood', soft: ['#b88a62','#d8b88a','#e7dccd','#c9a98a'] },
  modern: { floor: 'tile600', soft: ['#4f6663','#dfe3e1','#c9ced3','#8c9b98'] },
  cream: { floor: 'marble', soft: ['#ead8c5','#e7dccd','#d9c3a3','#cdbca8'] },
};

createCard.querySelectorAll('[data-style]').forEach(button => button.addEventListener('click', () => {
  const before = core.getSnapshot(), style = styleSets[button.dataset.style];
  const softTypes = new Set(['sofa','cornersofa','armchair','beanbag','bed','rug','baycushion','curtain']);
  let colorIndex = 0;
  before.furniture = before.furniture.map(item => softTypes.has(item.type)
    ? { ...item, color: style.soft[colorIndex++ % style.soft.length] } : item);
  for (const room of Object.values(before.rooms)) room.mat = style.floor;
  core.applySnapshot(before);
  core.toast(`已套用「${button.querySelector('b').textContent}」，可随时撤销`);
}));
document.querySelector('#saveBefore').addEventListener('click', () => {
  comparisonSnapshot = core.getSnapshot(); comparisonCurrent = null; showingComparison = false;
  try { localStorage.setItem('floorplan-before-snapshot', JSON.stringify(comparisonSnapshot)); } catch { core.toast('无法在此浏览器保存对比点'); }
  document.querySelector('#toggleCompare').disabled = true;
  document.querySelector('#toggleCompare').textContent = '继续创作后可对比';
  core.toast('已保存当前方案，完成改造后可切换对比');
});
document.querySelector('#toggleCompare').addEventListener('click', () => {
  if (!comparisonSnapshot) return;
  if (!showingComparison) {
    comparisonCurrent = core.getSnapshot(); core.applySnapshot(comparisonSnapshot); showingComparison = true;
    document.querySelector('#toggleCompare').textContent = '查看改造后';
  } else {
    core.applySnapshot(comparisonCurrent); showingComparison = false;
    document.querySelector('#toggleCompare').textContent = '查看改造前';
  }
});

document.querySelector('#saveProject').addEventListener('click', () => saveProject(true));
document.querySelector('#openProjects').addEventListener('click', async () => {
  cloudList.hidden = !cloudList.hidden;
  if (!cloudList.hidden) await renderProjectLibrary();
});
document.addEventListener('pointerdown', event => {
  if (!cloudList.hidden && !cloudList.contains(event.target) && !event.target.closest('#openProjects')) cloudList.hidden = true;
});
window.addEventListener('floorplan:change', () => {
  renderChallenge();
  if (comparisonSnapshot && comparisonSnapshot.planId !== core.getSnapshot().planId) {
    comparisonSnapshot = comparisonCurrent = null; showingComparison = false;
    try { localStorage.removeItem('floorplan-before-snapshot'); } catch {}
    document.querySelector('#toggleCompare').disabled = true;
    document.querySelector('#toggleCompare').textContent = '☆ 保存对比点';
  }
  if (comparisonSnapshot && !showingComparison) {
    const changed = JSON.stringify(core.getSnapshot()) !== JSON.stringify(comparisonSnapshot);
    const compare = document.querySelector('#toggleCompare');
    compare.disabled = !changed;
    compare.textContent = changed ? '查看改造前' : '继续创作后可对比';
  }
  if (activeProject && !applyingRemote) {
    setSyncState('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveProject(false), 800);
  }
});

await loadChallenges();
renderChallenge();
if (comparisonSnapshot?.planId === core.getSnapshot().planId) {
  const changed = JSON.stringify(core.getSnapshot()) !== JSON.stringify(comparisonSnapshot);
  const compare = document.querySelector('#toggleCompare');
  compare.disabled = !changed;
  compare.textContent = changed ? '查看改造前' : '继续创作后可对比';
}

async function loadChallenges() {
  try {
    const result = await api('/api/challenges');
    challenges = result.challenges;
  } catch {
    // Static-file mode remains fully usable with a bundled challenge.
  }
  if (!challenges.some(item => item.id === activeChallengeId)) activeChallengeId = challenges[0].id;
}

function renderChallenge() {
  const challenge = challenges.find(item => item.id === activeChallengeId) ?? challenges[0];
  const metrics = enrichMetrics(core.getMetrics());
  const results = challenge.goals.map(goal => ({ ...goal, done: evaluateGoal(goal, metrics) }));
  const score = Math.round(results.filter(goal => goal.done).length / results.length * 100);
  const stars = score === 100 ? '★★★' : score >= 75 ? '★★☆' : score >= 50 ? '★☆☆' : '☆☆☆';
  const nextStep = metrics.overlapCount
    ? `发现 ${metrics.overlapCount} 处家具轮廓相交，试着微调位置。`
    : metrics.roomCoverage < 100 ? '点选一个还没布置的房间，添一件喜欢的家具。'
      : score === 100 ? '目标已完成，试试另一种风格并保存前后对比。' : '试着减少多余家具，给日常活动留出空间。';
  challengeCard.innerHTML = `
    <header><h3><span>设计挑战 · ${escapeHtml(challenge.name)}</span><span>${stars}</span></h3><p>${escapeHtml(challenge.description)}</p></header>
    <div class="challenge-score"><div class="score-ring" style="--score:${score * 3.6}deg"><span>${score}</span></div><div><b>${score === 100 ? '挑战完成！' : '继续优化方案'}</b><p>完成 ${results.filter(goal => goal.done).length}/${results.length} 个目标</p></div></div>
    <ul class="challenge-list">${results.map(goal => `<li class="${goal.done ? 'done' : ''}"><i>${goal.done ? '✓' : '○'}</i><span>${escapeHtml(goal.label)}</span></li>`).join('')}</ul>
    <p class="next-step">${escapeHtml(nextStep)}</p>
    <div class="challenge-actions"><select id="challengeSelect">${challenges.map(item => `<option value="${item.id}" ${item.id === challenge.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select></div>`;
  document.querySelector('#challengeSelect').addEventListener('change', event => {
    activeChallengeId = event.target.value;
    localStorage.setItem('floorplan-challenge', activeChallengeId);
    renderChallenge();
  });
}

function enrichMetrics(metrics) {
  const bedroomIds = metrics.bedroomIds ?? Object.keys(metrics.roomFurniture).filter(id => /bed|sleep|master|kid|child|卧/i.test(id));
  return {
    ...metrics,
    bedroomsReady: bedroomIds.length > 0 && bedroomIds.every(id => (metrics.roomFurniture[id] ?? 0) >= 2),
  };
}

function evaluateGoal(goal, metrics) {
  const actual = metrics[goal.metric];
  if (goal.op === 'gte') return actual >= goal.value;
  if (goal.op === 'lte') return actual <= goal.value;
  if (goal.op === 'between') return actual >= goal.value[0] && actual <= goal.value[1];
  return actual === goal.value;
}

async function saveProject(showToast) {
  setSyncState('saving');
  const payload = {
    name: document.querySelector('#projectName').value,
    challengeId: activeChallengeId,
    snapshot: core.getSnapshot(),
  };
  try {
    const result = activeProject
      ? await api(`/api/projects/${activeProject.id}`, { method: 'PUT', body: payload })
      : await api('/api/projects', { method: 'POST', body: payload });
    activeProject = result.project;
    setSyncState('saved');
    if (showToast) core.toast('方案已保存到服务端');
  } catch (error) {
    setSyncState('error');
    if (showToast) core.toast(error.message.includes('404') ? '请使用 npm start 启动全栈服务' : '保存失败，请稍后重试');
  }
}

async function renderProjectLibrary() {
  const host = document.querySelector('#cloudProjects');
  host.textContent = '正在读取…';
  try {
    const { projects } = await api('/api/projects');
    host.innerHTML = projects.length ? projects.map(project => `
      <div class="cloud-project"><button class="btn" data-open="${project.id}"><b>${escapeHtml(project.name)}</b><small>${project.furnitureCount} 件家具 · ${new Date(project.updatedAt).toLocaleString()}</small></button><button class="btn danger" data-delete="${project.id}" title="删除">×</button></div>`).join('') : '<div class="muted" style="padding:12px">还没有保存的方案</div>';
    host.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.open)));
    host.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => deleteProject(button.dataset.delete)));
  } catch {
    host.textContent = '无法连接服务端，请使用 npm start 启动。';
  }
}

async function openProject(id) {
  const { project } = await api(`/api/projects/${id}`);
  applyingRemote = true;
  try {
    core.applySnapshot(project.snapshot);
    activeProject = project;
    activeChallengeId = project.challengeId || activeChallengeId;
    document.querySelector('#projectName').value = project.name;
    cloudList.hidden = true;
    setSyncState('saved');
    renderChallenge();
    core.toast('方案已打开');
  } finally {
    applyingRemote = false;
  }
}

async function deleteProject(id) {
  if (!confirm('确定删除这个云端方案吗？此操作不可撤销。')) return;
  await api(`/api/projects/${id}`, { method: 'DELETE' });
  if (activeProject?.id === id) activeProject = null;
  await renderProjectLibrary();
}

function setSyncState(state) {
  const dot = document.querySelector('#syncDot');
  dot.className = `sync-dot ${state}`;
  dot.title = ({ saving: '正在保存', saved: '已保存', error: '服务端不可用' })[state] ?? '本地方案';
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers: options.body ? { 'content-type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.status === 204 ? null : response.json();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
