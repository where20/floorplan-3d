/* 顶部壳：云项目列表 + 挑战面板 + 自动保存。
 * 只通过 FloorplanCore.api 读写编辑器数据，不碰内部符号。
 *   api   —— 业务读写（方案 / 指标 / 操作 / 文案）
 *   view  —— 渲染桥接（scene3d.js 用），app-shell 不需要
 */
const core = window.FloorplanCore?.api;

if (!core) throw new Error('FloorplanCore.api is not available');

const fallbackChallenges = [{
  id: 'balanced', name: '平衡设计师', description: '兼顾完整功能、预算与结构克制。',
  goals: [
    { metric: 'furnitureCount', op: 'gte', value: 35, label: '布置至少 35 件家具' },
    { metric: 'furnishedRooms', op: 'gte', value: 8, label: '至少完成 8 个房间' },
    { metric: 'flooringCost', op: 'lte', value: 30000, label: '地面预算不超过 ¥30,000' },
    { metric: 'demolishedMeters', op: 'lte', value: 2, label: '拆墙控制在 2 米内' },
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
document.querySelector('header .spacer').before(projectTools);

const cloudList = document.createElement('div');
cloudList.className = 'cloud-list';
cloudList.id = 'cloudList';
cloudList.hidden = true;
cloudList.innerHTML = '<h3>云端方案</h3><div id="cloudProjects" class="muted">正在读取…</div>';
document.body.append(cloudList);

const challengeCard = document.createElement('section');
challengeCard.className = 'challenge-card';
document.querySelector('aside.right').prepend(challengeCard);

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
  if (activeProject && !applyingRemote) {
    setSyncState('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveProject(false), 800);
  }
});

await loadChallenges();
renderChallenge();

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
  challengeCard.innerHTML = `
    <header><h3><span>设计挑战 · ${escapeHtml(challenge.name)}</span><span>${stars}</span></h3><p>${escapeHtml(challenge.description)}</p></header>
    <div class="challenge-score"><div class="score-ring" style="--score:${score * 3.6}deg"><span>${score}</span></div><div><b>${score === 100 ? '挑战完成！' : '继续优化方案'}</b><p>完成 ${results.filter(goal => goal.done).length}/${results.length} 个目标</p></div></div>
    <ul class="challenge-list">${results.map(goal => `<li class="${goal.done ? 'done' : ''}"><i>${goal.done ? '✓' : '○'}</i><span>${escapeHtml(goal.label)}</span></li>`).join('')}</ul>
    <div class="challenge-actions"><select id="challengeSelect">${challenges.map(item => `<option value="${item.id}" ${item.id === challenge.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select><button class="btn" id="refreshChallenge">刷新评分</button></div>`;
  document.querySelector('#challengeSelect').addEventListener('change', event => {
    activeChallengeId = event.target.value;
    localStorage.setItem('floorplan-challenge', activeChallengeId);
    renderChallenge();
  });
  document.querySelector('#refreshChallenge').addEventListener('click', renderChallenge);
}

function enrichMetrics(metrics) {
  return {
    ...metrics,
    bedroomsReady: ['master', 'kid', 'child'].every(id => (metrics.roomFurniture[id] ?? 0) >= 3),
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
