/* 容器里的写回到底报什么错 */
const base = process.argv[2] || 'http://127.0.0.1:8080';

const live = await (await fetch(`${base}/api/live-home`)).json();
console.log('读到的家：', live.ok, '家具', live.state?.furniture?.length, '来源', live.source);

const state = { ...live.state, furniture: live.state.furniture.slice(0, 3) };
const res = await fetch(`${base}/api/live-home`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ plan: live.plan, state }),
});
console.log('POST 状态：', res.status);
const text = await res.text();
console.log('POST 响应：', text.slice(0, 500));

const after = await (await fetch(`${base}/plan.json`)).json();
console.log('服务端现在读到的家具数：', after.furniture.length);
