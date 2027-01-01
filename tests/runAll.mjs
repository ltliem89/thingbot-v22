// Chạy lần lượt mọi tests/*.test.ts bằng tsx (cần `npm install` trước). Dùng: npm test
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(dir).filter((f) => f.endsWith('.test.ts')).sort();
const failed = [];
for (const f of files) {
  console.log(`\n▶ ${f}`);
  const r = spawnSync('npx', ['tsx', join('tests', f)], { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) failed.push(f);
}
console.log(`\n${files.length - failed.length}/${files.length} tệp kiểm đạt`);
if (failed.length) {
  console.log('Lỗi:', failed.join(', '));
  process.exit(1);
}
