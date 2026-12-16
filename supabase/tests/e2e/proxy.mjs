// Lokal e2e-proxy: serverer appbygget og videresender /rest/v1 til PostgREST (samme origin).
import http from 'http'; import fs from 'fs'; import path from 'path';
import { decode } from './jwt.mjs';
const ROOT = process.argv[2]; const PORT = 8787;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
http.createServer((req, res) => {
  if (req.url.startsWith('/rest/v1')) {
    const opt = { host: '127.0.0.1', port: 3300, path: req.url.slice(8) || '/', method: req.method, headers: { ...req.headers, host: '127.0.0.1:3300' } };
    const up = http.request(opt, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on('error', (e) => { res.writeHead(502); res.end(String(e)); });
    req.pipe(up); return;
  }
  if (req.url.startsWith('/auth/v1')) {
    const tok = (req.headers.authorization || '').replace(/^Bearer /, '');
    const c = decode(tok);
    if (req.url.startsWith('/auth/v1/user') && c && c.role === 'authenticated') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: c.sub, email: c.email, aud: 'authenticated', role: 'authenticated', user_metadata: c.user_metadata || {}, app_metadata: { provider: 'google' } })); return;
    }
    if (req.url.startsWith('/auth/v1/logout')) { res.writeHead(204); res.end(); return; }
    res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"not supported in e2e"}'); return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  fs.readFile(fs.existsSync(f) ? f : path.join(ROOT, 'index.html'), (e, d) => { res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
}).listen(PORT, () => console.log('proxy on', PORT));
