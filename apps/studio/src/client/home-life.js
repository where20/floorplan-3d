const core = window.FloorplanCore.api;
const wishes = [
  { id: 'breakfast', title: '想坐在窗边吃早饭', detail: '给桌椅找个能看见窗外的位置，坐下看看。', mood: 'dawn' },
  { id: 'quiet', title: '下班后，有个自己的角落', detail: '摆好一把舒服的椅子，留一盏愿意为自己点亮的灯。', mood: 'dusk' },
  { id: 'together', title: '终于能一起坐下来吃饭', detail: '给两把椅子留位置，也给彼此留一点转身的空间。', mood: 'noon' },
];
const storageKey = 'floorplan-home-life';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* A fresh home is usable without browser storage. */ }
let wish = wishes.find(w => w.id === saved.wish);
const colors = { shirt: '#788b76', skin: '#d5a77e', hair: '#41352e' };
for (const key of Object.keys(colors)) if (/^#[0-9a-f]{6}$/i.test(saved[key])) colors[key] = saved[key];
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ wish: wish?.id, ...colors })); }
  catch { core.toast('当前浏览器无法保存心愿与形象，方案仍可导出'); }
}
const card = document.createElement('section');
card.className = 'home-card';
card.innerHTML = `<div class="home-card-head"><h3>我的小屋</h3><button class="btn" id="homeWishChange">换个心愿</button></div>
  <p id="homeWishTitle"></p><p class="home-detail" id="homeWishDetail"></p>
  <details><summary>住在这里的我</summary><div class="home-colors">
    <label>上衣<input type="color" id="homeShirt" value="${colors.shirt}"></label>
    <label>肤色<input type="color" id="homeSkin" value="${colors.skin}"></label>
    <label>头发<input type="color" id="homeHair" value="${colors.hair}"></label>
  </div></details>
  <label class="home-seat-label" for="homeSeat">选一个位置坐下</label><select id="homeSeat"></select>
  <button class="btn primary home-try" id="homeTry">进屋坐坐</button>
  <p class="home-detail" id="homeStatus" role="status">先摆好桌椅，再从自己的高度看看这个家。</p>`;
document.querySelector('aside.right').prepend(card);
const dialog = document.createElement('dialog');
dialog.className = 'home-wishes';
dialog.setAttribute('aria-labelledby', 'homeWelcomeTitle');
dialog.innerHTML = `<div class="home-wish-heading"><span>人人都是设计师</span><button class="btn" id="homeSkip">直接进屋</button></div>
  <h2 id="homeWelcomeTitle">把日子布置得<br>舒服一点。</h2><p>今天，你想为自己改变哪一处？</p>
  <div class="home-wish-options">${wishes.map(w => `<button data-wish="${w.id}"><strong>${w.title}</strong><span>${w.detail}</span></button>`).join('')}</div>
  <p class="home-wish-foot">从现在的方案继续。选个心愿，按自己的想法设计。</p>`;
document.body.append(dialog);
function updateWish() {
  card.querySelector('#homeWishTitle').textContent = wish?.title || '把喜欢的生活，一点点搭出来';
  card.querySelector('#homeWishDetail').textContent = wish?.detail || '挪动家具、调整房间，再让自己住进去。';
}
function openWishes() { core.dismissWelcome?.(); if (!dialog.open) dialog.showModal(); }
card.querySelector('#homeWishChange').onclick = openWishes;
dialog.querySelector('#homeSkip').onclick = () => { dialog.close(); persist(); };
dialog.addEventListener('click', e => {
  const button = e.target.closest('[data-wish]');
  if (!button) return;
  wish = wishes.find(w => w.id === button.dataset.wish);
  updateWish(); persist(); dialog.close();
});
const entry = document.createElement('button');
entry.className = 'btn'; entry.id = 'homeEntry'; entry.textContent = '我的小屋';
document.querySelector('#viewSeg').after(entry);
entry.onclick = () => {
  core.dismissWelcome?.();
  if (!wish) return openWishes();
  const toggle = document.querySelector('#tgPanel');
  if (!toggle?.classList.contains('on')) toggle?.click();
  card.scrollIntoView({ block: 'nearest' });
};
const seatSelect = card.querySelector('#homeSeat');
function refreshSeats() {
  const previous = seatSelect.value;
  const seats = core.getSnapshot().furniture.filter(f => ['chair', 'armchair', 'sofa', 'officechair'].includes(f.type)).sort((a,b)=>Number(b.type==='armchair')-Number(a.type==='armchair'));
  seatSelect.replaceChildren(...seats.map((f, i) => new Option(`${f.name || '座椅'} · ${i + 1}`, f.id)));
  if (seats.some(f => f.id === previous)) seatSelect.value = previous;
  if (!seats.length) seatSelect.add(new Option('先从家具库放一把椅子', ''));
  card.querySelector('#homeTry').disabled = !seats.length;
}
for (const key of Object.keys(colors)) {
  card.querySelector(`#home${key[0].toUpperCase()}${key.slice(1)}`).oninput = e => {
    colors[key] = e.target.value;
    window.View3D?.setResidentStyle(colors);
    persist();
  };
}
card.querySelector('#homeTry').onclick = async () => {
  const button = card.querySelector('#homeTry');
  button.disabled = true;
  try {
    await core.setView('3d');
    const view = window.View3D;
    view.setResidentStyle(colors);
    if (wish) view.setMood(wish.mood);
    if (view.sitResident(seatSelect.value)) {
      core.toast('正在走到座位旁。坐好后，可以切换到坐姿视角。');
      window.FloorplanCore.view.closeDrawers();
    }
  } catch { core.toast('暂时无法进入 3D，请检查浏览器是否支持 WebGL'); }
  finally { refreshSeats(); }
};
window.addEventListener('floorplan:change', refreshSeats);
window.addEventListener('home:resident', e => {
  card.querySelector('#homeStatus').textContent = e.detail.travelling ? '正在走向座位，留意桌椅之间的空间。' : e.detail.seated ? '已经坐下了。看一眼，起身，再调整一点。' : '继续布置，把这里变得更适合自己。';
});
updateWish(); refreshSeats();
if (!wish && !saved.shirt) openWishes();
