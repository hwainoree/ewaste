export function typeLabel(p) {
  return p.type === 'bundled' && p.tags?.includes('built-in demo') ? 'Built-in demo' : { external: 'External app', bundled: 'Bundled app', api: 'API / MCP' }[p.type];
}
export function validateCatalog(data) {
  const errors = [];
  const text = value => typeof value === 'string' && value.trim().length > 0;
  if (!data || data.version !== 1 || !Array.isArray(data.projects) || !Array.isArray(data.galleries)) return ['Expected version 1, projects array and galleries array'];
  const seen = new Set();
  data.projects.forEach((p, i) => {
    const fail = message => errors.push(`projects[${i}]: ${message}`);
    if (!p || typeof p !== 'object') { fail('Expected object'); return; }
    if (!text(p.id) || !/^[a-z0-9-]+$/.test(p.id) || seen.has(p.id)) fail('Unique lowercase slug required');
    seen.add(p.id);
    for (const key of ['title', 'description']) if (!text(p[key])) fail(`${key} required`);
    if (!['external', 'bundled', 'api'].includes(p.type)) fail('Invalid type');
    if (!safeUrl(p.url) || (p.type !== 'bundled' && !safeUrl(p.url, { externalOnly: true })) || (p.type === 'bundled' && !p.url?.startsWith('apps/'))) fail('Invalid project URL');
    for (const key of ['model', 'category', 'prompt', 'provenance']) if (p[key] != null && !text(p[key])) fail(`Invalid ${key}`);
    if (p.tags != null && (!Array.isArray(p.tags) || p.tags.some(tag => !text(tag)))) fail('Invalid tags');
    if (p.repository != null && !safeUrl(p.repository, { externalOnly: true })) fail('Invalid repository');
    if (p.cover != null && !/^assets\/covers\/[a-z0-9-]+\.svg$/.test(p.cover)) fail('Invalid cover');
    if (p.cost != null && (typeof p.cost !== 'object' || !Number.isFinite(p.cost.amount) || p.cost.amount < 0 || !/^[A-Z]{3}$/.test(p.cost.currency))) fail('Invalid cost');
    if (p.promptflow != null && (!Array.isArray(p.promptflow) || p.promptflow.some(step => !step || !text(step.label) || !text(step.text)))) fail('Invalid promptflow');
  });
  data.galleries.forEach((g, i) => {
    if (!g || !text(g.name) || !safeUrl(g.url, { externalOnly: true }) || (g.description != null && !text(g.description))) errors.push(`galleries[${i}]: name and HTTPS URL required`);
  });
  return errors;
}
export const NOT_RECORDED = 'Not recorded';
export function filterProjects(projects, state = {}) {
  const words = (state.query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const result = projects.filter(p => {
    const haystack = [p.title, p.description, p.id, p.category, p.type, p.model || NOT_RECORDED, p.cost ? `${p.cost.amount} ${p.cost.currency}` : NOT_RECORDED, p.repository, ...(p.tags || []), p.prompt, ...(p.promptflow || []).flatMap(step => [step.label, step.text])].join(' ').toLowerCase();
    return words.every(word => haystack.includes(word)) &&
      (!state.type || p.type === state.type) && (!state.category || (p.category || NOT_RECORDED) === state.category) &&
      (!state.model || (p.model || NOT_RECORDED) === state.model) &&
      (!state.tag || (p.tags || []).includes(state.tag)) &&
      (!state.cost || (state.cost === 'unknown' ? !p.cost : state.cost === 'free' ? p.cost?.amount === 0 : p.cost?.amount > 0));
  });
  if (state.sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title));
  if (state.sort === 'title-desc') result.sort((a, b) => b.title.localeCompare(a.title));
  return result;
}
export function safeUrl(value, { externalOnly = false } = {}) {
  if (typeof value !== 'string' || /[\s\\]/u.test(value)) return null;
  if (value.startsWith('https://')) {
    try {
      const url = new URL(value);
      return url.hostname && !url.username && !url.password ? value : null;
    } catch { return null; }
  }
  if (!externalOnly && /^apps\/[a-z0-9-]+\/(?:[a-zA-Z0-9_-]+\.html)?$/.test(value)) return value;
  return null;
}
