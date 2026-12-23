import test from 'node:test';
import assert from 'node:assert/strict';
const core = await import('../assets/catalog.js').catch(() => ({}));
const fixtures = [
  { id: 'z', title: 'Zebra', description: 'Focus clock', type: 'external', category: 'Productivity', tags: ['timer'], model: null, cost: null, prompt: null, promptflow: [] },
  { id: 'a', title: 'Alpha', description: 'Colors', type: 'bundled', category: 'Design', tags: ['demo'], model: 'Example model', cost: { amount: 0, currency: 'USD' }, prompt: 'Mix a palette', promptflow: [{ label: 'Iteration', text: 'Add a hex slider' }] }
];
test('search includes promptflow, combines filters, handles unknown metadata and stable sorts', () => {
  assert.equal(typeof core.filterProjects, 'function');
  assert.deepEqual(core.filterProjects(fixtures, { query: 'hex slider' }).map(p => p.id), ['a']);
  assert.equal(core.filterProjects(fixtures, { query: 'focus', type: 'bundled' }).length, 0);
  assert.deepEqual(core.filterProjects(fixtures, { model: 'Not recorded', cost: 'unknown' }).map(p => p.id), ['z']);
  assert.deepEqual(core.filterProjects(fixtures, { tag: 'demo', category: 'Design', cost: 'free' }).map(p => p.id), ['a']);
  assert.deepEqual(core.filterProjects(fixtures, { sort: 'title' }).map(p => p.id), ['a', 'z']);
  assert.deepEqual(core.filterProjects(fixtures, { sort: 'curated' }).map(p => p.id), ['z', 'a']);
  assert.deepEqual(core.filterProjects(fixtures, { query: ' MIX   palette ' }).map(p => p.id), ['a']);
  assert.deepEqual(fixtures.map(p => p.id), ['z', 'a']);
});
test('only explicitly tagged built-in demos receive demo label', () => {
 assert.equal(typeof core.typeLabel, 'function');
 assert.equal(core.typeLabel({type:'bundled',tags:['built-in demo']}), 'Built-in demo');
 assert.equal(core.typeLabel({type:'bundled'}), 'Bundled app');
 assert.equal(core.typeLabel({type:'api'}), 'API / MCP');
});
test('optional category metadata can be filtered as Not recorded', () => {
 assert.equal(core.filterProjects([{ ...fixtures[0], category: null }], { category: 'Not recorded' }).length, 1);
});
test('catalog validates optional metadata, rejects unsafe URLs, duplicates and malformed costs', () => {
  assert.equal(typeof core.validateCatalog, 'function');
  const project = { id: 'demo', title: 'Demo', description: 'A demo', type: 'bundled', url: 'apps/demo/' };
  assert.deepEqual(core.validateCatalog({ version: 1, projects: [project], galleries: [] }), []);
  for (const change of [{ url: 'javascript:alert(1)' }, { type: 'made-up' }, { cost: { amount: -1, currency: 'USD' } }, { model: 5 }, { promptflow: ['bad'] }, { tags: 'tag' }, { cover: '../private.svg' }, { repository: 'http://example.com' }]) assert.ok(core.validateCatalog({ version: 1, projects: [{ ...project, ...change }], galleries: [] }).length);
  assert.ok(core.validateCatalog({ version: 1, projects: [project, project], galleries: [] }).length);
  assert.ok(core.validateCatalog({ version: 1, projects: [project], galleries: [{ name: 'Other', url: 'apps/demo/' }] }).length);
});
test('URLs permit https and bundled app paths without escaping Pages prefix', () => {
  assert.equal(typeof core.safeUrl, 'function');
  assert.equal(core.safeUrl('https://example.com/app'), 'https://example.com/app');
  assert.equal(core.safeUrl('apps/color-playground/'), 'apps/color-playground/');
  for (const url of ['javascript:alert(1)', 'data:text/html,x', '//evil.test', '/apps/x/', '../secret', 'apps/../secret', 'apps/%2e%2e/secret', 'https://user:pass@host.test', 'apps/x\\evil', 'http://example.com', 'https://example.com\n']) assert.equal(core.safeUrl(url), null, url);
});
