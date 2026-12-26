/* A small web server for looking at the site on your own computer:
     node build/serve.mjs [folder] [port]        http://localhost:8080/ */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] || fileURLToPath(new URL('../dist/website', import.meta.url)));
const TYPES = {
  html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', xml: 'application/xml', txt: 'text/plain',
  svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2',
};
/* at: the folder the site sits in, such as /arabic/ */
export const serve = (dir, port, at = '/') => http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (!url.startsWith(at)) return res.writeHead(404).end('Not found');
  let f = path.join(dir, url.slice(at.length)), code = 200;
  if (!f.startsWith(dir)) return res.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!url.endsWith('/')) return res.writeHead(301, { Location: url + '/' }).end();
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) {                                                        // the nearest 404.html, as most hosts do
    code = 404;
    let d = path.dirname(f);
    while (d != dir && !fs.existsSync(path.join(d, '404.html'))) d = path.dirname(d);
    f = path.join(d, '404.html');
    if (!fs.existsSync(f)) return res.writeHead(404).end('Not found');
  }
  const ext = path.extname(f).slice(1), text = /html|js|css|json|manifest|xml|txt|svg/.test(ext);
  const head = { 'Content-Type': (TYPES[ext] || 'application/octet-stream') + (text ? '; charset=utf-8' : ''), 'Cache-Control': /\.[0-9a-f]{8}\.\w+$/.test(f) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  let body = fs.readFileSync(f);
  if (text && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body); head['Content-Encoding'] = 'gzip'; }
  res.writeHead(code, head).end(body);
}).listen(port);
if (process.argv[1] == fileURLToPath(import.meta.url)) {
  const port = +process.argv[3] || 8080;
  serve(root, port);
  console.log(`http://localhost:${port}/`);
}
