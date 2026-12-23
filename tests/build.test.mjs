import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
test('Pages build publishes only allowlisted static assets and excludes repository files', async () => {
 execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: new URL('../', import.meta.url), stdio: 'pipe' });
 const files = await readdir(new URL('../dist/', import.meta.url), { recursive: true });
 assert.ok(files.includes('index.html')); assert.ok(files.includes('projects.json')); assert.ok(files.includes('apps/color-playground/index.html'));
 for(const file of files) assert.doesNotMatch(file, /(?:^|\/)(?:node_modules|tests|scripts|\.git|\.github|\.env)|package\.json|README|LICENSE/);
 const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(html, /(?:href|src)="\//);
});
