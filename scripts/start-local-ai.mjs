#!/usr/bin/env node
/* ============================================================
 *  本地开发专用启动器 —— 只有这条命令才允许使用本机的 MiniMax 凭据。
 *
 *  - 不执行 shell 配置（避免 zsh 专有语法），只正则提取两个变量名的值；
 *  - 不打印密钥、不把密钥写入任何文件、不写进仓库；
 *  - 密钥仅存在于本进程及其子进程的环境变量里；
 *  - 线上部署继续用 `npm start`：不带 FLOORPLAN_VLM_LOCAL=1 /
 *    FLOORPLAN_IMAGE_LOCAL=1，即使环境里偶然有 MINIMAX_API_KEY
 *    也不会启用 AI 精修与一键生图。
 *
 *  用法（仓库根目录）：npm run start:local
 * ============================================================ */
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const shellEnv = await readFile(join(homedir(), '.zshenv'), 'utf8').catch(() => '');

/* 只取 export NAME="value" 形式的两行；不匹配就当作没配置 */
const pick = name => {
  const match = shellEnv.match(
    new RegExp(`^\\s*export\\s+${name}\\s*=\\s*["']?([^"'\\s]+)["']?`, 'm'));
  return match?.[1] ?? '';
};

/* 两个本地开关一起开：AI 精修（识图）与一键生图（效果图）共用同一套凭据隔离 */
const env = { ...process.env, FLOORPLAN_VLM_LOCAL: '1', FLOORPLAN_IMAGE_LOCAL: '1' };
const key = pick('MINIMAX_API_KEY');
const base = pick('MINIMAX_API_BASE');
if (key) env.MINIMAX_API_KEY = key;
if (base) env.MINIMAX_API_BASE = base;

console.log(`[local-ai] 本地模式：AI 精修 + 一键生图${key ? '已启用' : '保持关闭（未找到本机凭据）'}；密钥仅存在于本进程环境`);

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const child = spawn(npm, ['start'], { cwd: root, env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
