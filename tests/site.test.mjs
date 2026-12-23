import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { validateCatalog } from '../assets/catalog.js';
test('seed catalog has four honest projects and working bundled assets', async () => {
 const data = JSON.parse(await readFile(new URL('../projects.json', import.meta.url)));
 assert.deepEqual(validateCatalog(data), []);
 assert.equal(data.projects.length, 4);
 assert.equal(data.galleries.length, 0);
 assert.equal(data.projects.find(p => p.id === 'self-evolve-mcp').type, 'api');
 for (const p of data.projects) { assert.equal(p.model, null); assert.equal(p.cost, null); await access(new URL('../' + p.cover, import.meta.url)); if(p.type === 'bundled') await access(new URL('../' + p.url + 'index.html', import.meta.url)); }
});
test('gallery renders untrusted data with DOM APIs and uses native modal focus support', async () => {
 const source = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');
 assert.doesNotMatch(source, /innerHTML|outerHTML|insertAdjacentHTML/);
 assert.match(source, /textContent/); assert.match(source, /showModal/); assert.match(source, /Tab/); assert.match(source, /\.focus\(/); assert.match(source, /safeUrl/);
});
