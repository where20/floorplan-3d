// Runs the tests in this folder.
//
// `node --test` changed how it reads its arguments between Node versions: Node 20 walks a
// directory it is given, Node 22 and later read it as a glob pattern (so a plain "test" no
// longer works there). Naming the test files ourselves works on every version, so this finds
// them and hands them over one by one.
//
//   node test/run.mjs            (or: npm test, from web/)
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Every *.test.mjs under this folder. */
function findTests(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findTests(path));
    else if (entry.name.endsWith('.test.mjs')) out.push(path);
  }
  return out.sort();
}

const files = findTests(HERE);
if (!files.length) {
  console.error('No test files found.');
  process.exit(1);
}

const child = spawn(process.execPath, ['--test', ...files], { stdio: 'inherit' });
child.on('exit', (code, signal) => process.exit(signal ? 1 : code ?? 0));
