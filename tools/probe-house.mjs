/* 统一服务路由探针：一条命令看清每个路径归谁管 */
const base = process.argv[2] || 'http://127.0.0.1:3100';

const probes = [
  ['GET', '/'],
  ['GET', '/house/'],
  ['GET', '/house/app.html'],
  ['GET', '/house/plans/demo.json'],
  ['GET', '/plan.json'],
  ['GET', '/api/health'],
  ['GET', '/api/tools'],
  ['GET', '/api/live-home'],
  ['GET', '/state'],
  ['GET', '/guide'],
  ['GET', '/openapi.json'],
  ['GET', '/api/play/styles'],
  ['GET', '/api/plans'],
];

for (const [method, p] of probes) {
  try {
    const r = await fetch(base + p);
    const text = await r.text();
    const body = text.length > 150 ? text.slice(0, 150).replace(/\s+/g, ' ') + '…' : text.replace(/\s+/g, ' ');
    console.log(`${p.padEnd(26)} ${r.status}  ${body}`);
  } catch (e) {
    console.log(`${p.padEnd(26)} ERR ${e.message}`);
  }
}

/* MCP 握手 + 工具清单 */
const init = await fetch(base + '/mcp', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }),
});
const initJson = await init.json();
console.log('\nMCP initialize →', initJson.result?.serverInfo?.name, initJson.result?.protocolVersion);

const list = await fetch(base + '/mcp', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
});
const listJson = await list.json();
console.log('MCP tools/list →', listJson.result?.tools?.length, '个：', listJson.result?.tools?.map(t => t.name).join(', '));

const call = await fetch(base + '/mcp', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'design_inspect', arguments: {} } }),
});
const callJson = await call.json();
console.log('MCP design_inspect →', callJson.result?.content?.[0]?.text);
