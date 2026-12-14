/* 看看「写 tmp 再 rename」在目录监听器上到底产生几个事件、文件名是什么。
 * 同一个脚本在 Windows 与容器（Linux）上跑，事件序列不一样的话，
 * 「自己写的」那笔账就必须在两种平台上都对得上。 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'watch-ev-'));
const file = path.join(dir, 'plan.json');
fs.writeFileSync(file, '{"a":1}\n');

const seen = [];
const watcher = fs.watch(dir, (event, filename) => {
  seen.push(`${event} ${filename}`);
  console.log('事件：', event, filename);
});
watcher.unref?.();

/* 工作台「写回真实家庭」就是这个写法 */
await new Promise((r) => setTimeout(r, 300));
fs.writeFileSync(`${file}.tmp`, '{"a":2}\n', 'utf8');
await new Promise((r) => setTimeout(r, 300));
fs.renameSync(`${file}.tmp`, file);
await new Promise((r) => setTimeout(r, 500));

console.log('平台：', process.platform, '事件总数：', seen.length);
console.log(JSON.stringify(seen));
watcher.close();
fs.rmSync(dir, { recursive: true, force: true });
