// 로컬 확인용 서버. 공개할 때는 필요 없다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = normalize(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
createServer(async (q, r) => {
  try {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const f = normalize(join(root, p === '/' ? 'index.html' : p));
    if (!f.startsWith(root.endsWith(sep) ? root : root + sep)) throw 0;
    const body = await readFile(f);
    r.writeHead(200, { 'content-type': (types[extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' }).end(body);
  } catch { r.writeHead(404).end('404'); }
}).listen(5178, '127.0.0.1', () => console.log('http://localhost:5178'));
