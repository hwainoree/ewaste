import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { validateCatalog } from '../assets/catalog.js';
test('seed catalog has three curated projects and working bundled assets', async () => {
 const data = JSON.parse(await readFile(new URL('../projects.json', import.meta.url)));
 assert.deepEqual(validateCatalog(data), []);
 assert.deepEqual(data.projects.map(p => p.id), ['calendar-studio', 'pomodoro', 'color-playground']);
 assert.equal(data.galleries.length, 0);
 for (const p of data.projects) { assert.ok(p.model === null || p.id === 'calendar-studio'); assert.equal(p.cost, null); await access(new URL('../' + p.cover, import.meta.url)); if(p.type === 'bundled') await access(new URL('../' + p.url + 'index.html', import.meta.url)); }
});
test('gallery renders untrusted data with DOM APIs and uses native modal focus support', async () => {
 const source = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');
 assert.doesNotMatch(source, /innerHTML|outerHTML|insertAdjacentHTML/);
 assert.match(source, /textContent/); assert.match(source, /showModal/); assert.match(source, /Tab/); assert.match(source, /\.focus\(/); assert.match(source, /safeUrl/);
});
