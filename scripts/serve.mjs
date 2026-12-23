import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
const port = Number(process.env.PORT || 4173);
http.createServer(async (req,res) => {
 try {
  let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (url === '/') { res.writeHead(302, { Location: '/ewaste/' }); res.end(); return; }
  if (!url.startsWith('/ewaste/')) throw new Error('outside preview path');
  const file = path.resolve(root, '.' + url.slice('/ewaste'.length));
  if ((file !== root && !file.startsWith(root + path.sep)) || url.includes('\\')) throw new Error('invalid path');
  const info = await stat(file); const target = info.isDirectory() ? path.join(file,'index.html') : file;
  const data = await readFile(target); res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(data);
 } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found. Run npm run build first.'); }
}).listen(port,'127.0.0.1', () => console.log(`eWaste preview: http://127.0.0.1:${port}/ewaste/`));
