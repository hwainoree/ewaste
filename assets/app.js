import { filterProjects, validateCatalog, safeUrl, NOT_RECORDED, typeLabel as type } from './catalog.js';
const $ = selector => document.querySelector(selector);
const form = $('#filters');
const grid = $('#project-grid');
const dialog = $('#detail');
let catalog;
let opener;
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}
function link(label, url, className) {
  const a = node('a', className, label);
  const safe = safeUrl(url);
  if (safe) { a.href = safe; if (safe.startsWith('https://')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', `${label} (opens in new tab)`); } }
  return a;
}
function cost(p) { return p.cost ? `${p.cost.amount} ${p.cost.currency}` : NOT_RECORDED; }
function action(p) { return p.type === 'api' ? 'View source ↗' : p.type === 'bundled' && p.tags?.includes('built-in demo') ? 'Open demo →' : p.type === 'bundled' ? 'Open app →' : 'Open app ↗'; }
function primaryUrl(p) { return p.type === 'api' ? (p.repository || p.url) : p.url; }
function card(p, index) {
  const article = node('article', 'project-card');
  const cover = node('div', 'cover');
  if (p.cover) { const img = node('img'); img.src = p.cover; img.alt = ''; img.loading = 'lazy'; img.width = 600; img.height = 360; cover.append(img); }
  cover.append(node('span', 'cover-label', type(p)), node('span', 'card-index', `EW / ${String(index + 1).padStart(2, '0')}`));
  const body = node('div', 'card-body');
  body.append(node('p', 'card-category', p.category || NOT_RECORDED), node('h3', '', p.title), node('p', 'card-description', p.description));
  const tags = node('div', 'tags');
  (p.tags || []).forEach(tag => tags.append(node('span', 'tag', tag)));
  const meta = node('div', 'card-meta');
  for (const [label, value] of [['Model', p.model || NOT_RECORDED], ['Build cost', cost(p)]]) { const item = node('div'); item.append(node('span', '', label), node('strong', '', value)); meta.append(item); }
  const actions = node('div', 'card-actions');
  const details = node('button', '', 'Details'); details.type = 'button'; details.setAttribute('aria-label', `Details for ${p.title}`); details.addEventListener('click', () => inspect(p, details));
  actions.append(link(action(p), primaryUrl(p)), details);
  body.append(tags, meta, actions); article.append(cover, body); return article;
}
function inspect(p, trigger) {
  opener = trigger;
  const content = $('#detail-content'); content.replaceChildren();
  const title = node('h2', '', p.title); title.id = 'detail-title';
  content.append(title, node('p', 'detail-description', p.description));
  const tags = node('div', 'tags'); (p.tags || []).forEach(tag => tags.append(node('span', 'tag', tag))); content.append(tags);
  const meta = node('dl', 'detail-meta');
  for (const [label, value] of [['Type', type(p)], ['Category', p.category || NOT_RECORDED], ['Model', p.model || NOT_RECORDED], ['Build cost', cost(p)]]) { const item = node('div'); item.append(node('dt', '', label), node('dd', '', value)); meta.append(item); }
  content.append(meta);
  if (p.type === 'api') content.append(node('p', 'api-note', `MCP endpoint: ${p.url}\nThis is an API, not a browser app. Use a compatible MCP client; opening the endpoint may not display a web page.`));
  function section(heading) { const el = node('section', 'detail-section'); el.append(node('h3', '', heading)); content.append(el); return el; }
  section('Original prompt').append(node('p', 'prompt-text', p.prompt || NOT_RECORDED));
  const flow = section('Full promptflow');
  if (p.promptflow?.length) { const list = node('ol', 'prompt-steps'); p.promptflow.forEach(step => { const item = node('li'); item.append(node('h4', '', step.label), node('p', 'prompt-text', step.text)); list.append(item); }); flow.append(list); }
  else flow.append(node('p', '', NOT_RECORDED));
  if (p.provenance) section('Provenance').append(node('p', 'detail-description', p.provenance));
  const links = node('div', 'detail-links');
  if (p.type === 'api') { if (p.repository) links.append(link('View repository ↗', p.repository)); links.append(link('Inspect API endpoint ↗', p.url)); }
  else { links.append(link(action(p), p.url)); if (p.repository) links.append(link('View repository ↗', p.repository)); }
  content.append(links);
  dialog.showModal(); document.body.style.overflow = 'hidden'; $('#close-detail').focus();
}
$('#close-detail').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { document.body.style.overflow = ''; if (opener?.isConnected) opener.focus(); });
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const items = [...dialog.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]')].filter(el => el.getClientRects().length);
  const first = items[0], last = items.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
function render() {
  if (!catalog) return;
  const state = Object.fromEntries(new FormData(form));
  const matches = filterProjects(catalog.projects, state);
  grid.replaceChildren(...matches.map(p => card(p, catalog.projects.indexOf(p))));
  $('#result-count').textContent = `${matches.length} of ${catalog.projects.length} projects · ${matches.length === catalog.projects.length ? 'all drawers open' : 'filtered collection'}`;
  $('#empty').hidden = matches.length !== 0;
}
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('input', render); form.addEventListener('change', render);
form.addEventListener('reset', () => setTimeout(render, 0));
$('#empty-clear').addEventListener('click', () => { form.reset(); $('#search').focus(); });
document.addEventListener('keydown', event => { if (event.key === '/' && !dialog.open && !event.ctrlKey && !event.metaKey && !event.altKey && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) { event.preventDefault(); $('#search').focus(); } });
async function load() {
  try {
    const response = await fetch(new URL('../projects.json', import.meta.url));
    if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
    const data = await response.json(); const errors = validateCatalog(data);
    if (errors.length) throw new Error(errors.join('\n'));
    catalog = data;
    for (const [id, values] of [['category', data.projects.map(p => p.category || NOT_RECORDED)], ['model', data.projects.map(p => p.model || NOT_RECORDED)], ['tag', data.projects.flatMap(p => p.tags || [])]]) {
      [...new Set(values)].sort().forEach(value => { const option = node('option', '', value); option.value = value; $(`#${id}`).append(option); });
    }
    if (data.galleries.length) { const list = $('#gallery-links'); list.replaceChildren(); data.galleries.forEach(g => { const a = link('', g.url, 'gallery-link'); a.append(node('strong', '', `${g.name} ↗`), node('span', '', g.description || 'Explore this eWaste gallery')); a.setAttribute('aria-label', `${g.name} (opens in new tab)`); list.append(a); }); }
    render();
  } catch (error) { console.error('eWaste catalog:', error); $('#result-count').textContent = 'Collection unavailable'; $('#load-error').hidden = false; }
}
load();
