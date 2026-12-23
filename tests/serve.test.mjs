import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
test('local preview serves gallery and nested assets under /ewaste/', async () => {
 const child = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: new URL('../',import.meta.url), env: { ...process.env, PORT: '4174' }, stdio: ['ignore','pipe','pipe'] });
 try {
  await once(child.stdout,'data');
  for(const path of ['/ewaste/','/ewaste/projects.json','/ewaste/apps/color-playground/']) assert.equal((await fetch(`http://127.0.0.1:4174${path}`)).status,200,path);
  assert.equal((await fetch('http://127.0.0.1:4174/package.json')).status,404);
 } finally { child.kill(); }
});
