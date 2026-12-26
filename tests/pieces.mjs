/* A slow connection: a page arrives in pieces and the browser draws what it has. What is on the screen must not move when the rest comes. */
import http from 'node:http';
import { serve } from '../build/serve.mjs';
import { browser, check, finish, many, ready, visitor, wait, WEB } from './help.mjs';

const PIECES = 14, GAP = 45;                                                      // the first 45 kB of <body> in 14 pieces, one every 45 ms
const files = serve(WEB.replace(/\/$/, ''), 0);
await new Promise(r => files.on('listening', r));
const slow = http.createServer(async (q, r) => {
  try {
    const f = await fetch(`http://localhost:${files.address().port}${q.url}`, { headers: { 'Accept-Encoding': 'identity' } }), body = Buffer.from(await f.arrayBuffer()), type = f.headers.get('content-type') || '';
    r.writeHead(f.status, { 'Content-Type': type });
    if (/html/.test(type)) {
      const from = body.indexOf('<body') + 200, step = Math.min(body.length - from, 45000) / PIECES;
      for (let i = 0; i < PIECES; i++) { r.write(body.subarray(i ? Math.round(from + step * (i - 1)) : 0, Math.round(from + step * i))); await wait(GAP); }
      r.end(body.subarray(Math.round(from + step * (PIECES - 1))));
    } else r.end(body);
  } catch (e) { r.destroy(e); }
}).listen(0);
await new Promise(r => slow.on('listening', r));

const day = Math.round(Date.now() / 864e5), progress = { done: [1, 2], seen: { 1: ['w', 'r'], 3: ['w'] }, days: [day, day - 1], pos: '3/w', box: { 'كِتَابٌ': [2, day] }, top: ['اللهُ'], goal: 20, act: { [day]: 5 }, read: '18:10' };
const kinds = ['', 'lessons/', 'lessons/book-3/', 'lessons/book-1/lesson-2/', 'alphabet/', '125-words/', 'quran/', 'quran/2-al-baqarah/', 'quran/112-al-ikhlas/', 'quran/word-by-word/', 'quran/word-by-word/ayat-al-kursi/', 'quran/prayers/', 'practice/',
  'practice/pairs/', 'grammar-tables/', 'dictionary/', 'progress/', 'find-your-level/', 'about/', 'faq/', 'contact/', 'tafheem/'];
const jobs = kinds.flatMap(u => [['bn/' + u, { ...progress, mode: 'bn' }, 390], [u == 'tafheem/' ? 'bn/' + u : u, { lb: 1, ...(u == 'tafheem/' ? { mode: 'bn' } : {}) }, 1200]]);
const b = await browser();
await many(jobs, 5, () => async ([u, store, width]) => {
  const p = await visitor(b, { store, width, height: 800, isMobile: width < 700 }), name = `${u || 'home'} ${width}`;
  await p.addInitScript(() => {
    window.moved = 0;
    window.what = [];
    new PerformanceObserver(l => {
      for (const e of l.getEntries()) { moved += e.value; what.push(e.value.toFixed(3) + ' ' + e.sources.map(s => (s.node?.localName || '?') + '.' + (s.node?.className?.baseVal ?? s.node?.className ?? '')).join(' ')); }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.route(/\/fonts\//, r => r.abort());                                     // a font that arrives moves lines too, but that is another matter
  try {
    await p.goto(`http://localhost:${slow.address().port}/${u}`);
    await ready(p);
    await p.waitForTimeout(250);
    const o = await p.evaluate(() => ({ moved, what, top: getComputedStyle(document.querySelector('main :is(.hero, .ph, .lh, header)') || document.body).visibility }));
    check(name + ' stays where it is', o.moved < 0.02, o.moved.toFixed(3) + ' ' + o.what.join(', '));
    check(name + ' shows its top', o.top == 'visible', o.top);
    check(name + ' error', !p.problems.length, p.problems);
  } catch (e) { check(name + ' opens', false, e.message); }
  await p.context().close();
});
await b.close();
for (const s of [slow, files]) { s.close(); s.closeAllConnections(); }
finish('a page that arrives in pieces');
