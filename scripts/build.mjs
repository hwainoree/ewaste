import { readFile, readdir, lstat, mkdir, copyFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from '../assets/catalog.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
const data = JSON.parse(await readFile(path.join(root, 'projects.json'), 'utf8'));
const errors = validateCatalog(data);
if (errors.length) throw new Error(errors.join('\n'));
const allowed = new Set(['.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2']);
const files = ['index.html', 'projects.json'];
async function collect(dir) {
 const stat = await lstat(path.join(root, dir));
 if (stat.isSymbolicLink()) throw new Error(`Refusing symlink: ${dir}`);
 for (const name of await readdir(path.join(root, dir))) {
  if (name.startsWith('.') || ['node_modules', 'tests', 'scripts'].includes(name)) continue;
  const rel = path.join(dir, name), info = await lstat(path.join(root, rel));
  if (info.isSymbolicLink()) throw new Error(`Refusing symlink: ${rel}`);
  if (info.isDirectory()) await collect(rel);
  else if (info.isFile() && allowed.has(path.extname(name).toLowerCase())) files.push(rel);
 }
}
for (const dir of ['assets', 'apps']) await collect(dir);
files.push('docs/contributing.html');
for (const file of files) if ((await lstat(path.join(root,file))).isSymbolicLink()) throw new Error(`Refusing symlink: ${file}`);
for (const p of data.projects) {
 if (p.cover && !files.includes(p.cover)) throw new Error(`Missing publishable cover ${p.cover}`);
 if (p.type === 'bundled') { const target = p.url.endsWith('/') ? p.url + 'index.html' : p.url; if (!files.includes(target)) throw new Error(`Missing bundled page ${target}`); await access(path.join(root,target)); }
}
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of files) { const target = path.join(out,file); await mkdir(path.dirname(target), { recursive: true }); await copyFile(path.join(root,file),target); }
await writeFile(path.join(out,'.nojekyll'),'');
console.log(`Built ${files.length + 1} static files in ${out}; ${data.projects.length} projects; no repository files.`);
