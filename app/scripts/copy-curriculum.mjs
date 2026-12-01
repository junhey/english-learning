import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const appRoot = join(__dirname, '..');
const src = join(appRoot, '..', 'curriculum');
const dest = join(appRoot, 'public', 'curriculum');

if (!existsSync(src)) {
  console.warn('[copy-curriculum] ../curriculum not found — skipping');
  process.exit(0);
}

mkdirSync(join(appRoot, 'public'), { recursive: true });
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log('[copy-curriculum] copied ../curriculum → public/curriculum');
