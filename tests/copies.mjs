/* The two other forms of the site: everything in one file, opened from a folder, and the copy that lives inside another page. */
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { serve } from '../build/serve.mjs';
import { DIST, browser, check, finish, many, ready, visitor, wide } from './help.mjs';

const b = await browser();
const ROUTES = ['', 'lessons', 'lessons/4', '1', '1/r', '40/d', '88/q', '123/p', 'abc', 'top', 'quran', 'quran/3', 'read/1', 'read/2:255', 'read/114', 'review', 'review/today', 'review/pairs', 'tables', 'words', 'me', 'tafheem', 'level', 'about', 'faq', 'sources', 'privacy', 'terms', 'contact', 'accessibility', 'nothing'];
const jobs = [];

/* walk through the app in a page or a frame: f is where the app runs */
async function walk(name, p, f) {
  for (const r of ROUTES) {
    const o = await f.evaluate(async r => {
      location.hash = '#' + (r || 'home');
      await new Promise(ok => setTimeout(ok, 120));
      for (let i = 0; i < 40 && document.querySelector('main .ld') && /Loading|আসছে/.test(document.querySelector('main').innerText); i++) await new Promise(ok => setTimeout(ok, 100));
      return { n: document.querySelector('main').innerText.length, h1: document.querySelectorAll('main h1').length, verses: document.querySelectorAll('.rv').length, bad: [...document.images].filter(i => i.complete && !i.naturalWidth).length, at: document.querySelector('h1')?.textContent };
    }, r);
    check(`${name} ${r || 'home'}`, o.n > 60 && o.h1 == 1 && !o.bad, o);
    if (/^read\/1$/.test(r)) check(name + ' surah 1 has its verses', o.verses == 7, o);
    if (/^read\/2:255/.test(r)) check(name + ' surah 2 has its verses', o.verses == 286, o);
  }
  check(name + ' error', !p.problems.length, p.problems);
}

for (const mode of ['en', 'bn', 'both'])
  jobs.push(async () => {
    const asked = [], p = await visitor(b, { store: { mode }, width: 420, isMobile: true });
    p.on('request', r => { if (/^http/.test(r.url())) asked.push(r.url()); });
    await p.goto(pathToFileURL(path.join(DIST, 'Madinah-Arabic.html')).href);
    await ready(p);
    await walk(`one file (${mode})`, p, p);
    const w = await wide(p);
    check(`one file (${mode}) too wide`, !w, w);
    check(`one file (${mode}) fonts are inside`, await p.evaluate(async () => { await document.fonts.ready; return ['Quran', 'Alegreya', 'Commissioner'].every(f => [...document.fonts].some(x => x.family.replace(/"/g, '') == f && x.status == 'loaded')); }));
    /* only the Tafheem page may ask another site for something, and nothing else does */
    check(`one file (${mode}) asks for nothing`, asked.every(u => u.startsWith('https://www.amartafheem.com/')), asked.slice(0, 4));
    await p.context().close();
  });

/* the copy inside another page, with the rules such a place has: its own files only, no frames, no outside requests, no pop-ups */
const RULES = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; frame-src 'none'; media-src 'none'; worker-src 'none'";
const files = serve(path.join(DIST, 'live'), 0);
await new Promise(ok => files.on('listening', ok));
const inner = http.createServer(async (q, r) => {
  const f = await fetch(`http://localhost:${files.address().port}${q.url}`);
  r.writeHead(f.status, { 'Content-Type': f.headers.get('content-type'), 'Content-Security-Policy': RULES }).end(Buffer.from(await f.arrayBuffer()));
}).listen(0);
await new Promise(ok => inner.on('listening', ok));
const outer = http.createServer((q, r) => r.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!DOCTYPE html><title>host</title><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts allow-same-origin" src="http://127.0.0.1:${inner.address().port}/"></iframe>`)).listen(0);
await new Promise(ok => outer.on('listening', ok));

for (const [mode, width] of [['en', 1280], ['bn', 390], ['both', 820]])
  jobs.push(async () => {
    const p = await visitor(b, { store: { mode }, width });
    const broke = [];
    p.on('console', m => { if (/Content Security Policy|Refused|sandbox/i.test(m.text())) broke.push(m.text()); });
    await p.goto(`http://localhost:${outer.address().port}/`);
    const f = p.frames().find(x => x.url().includes('127.0.0.1'));
    await ready(f);
    await walk(`inside another page (${mode})`, p, f);
    const w = await wide(f);
    check(`inside another page (${mode}) too wide`, !w, w);
    /* listening is not possible there: the app says so and offers the link */
    await f.evaluate(async () => { location.hash = '#read/112'; await new Promise(ok => setTimeout(ok, 500)); document.querySelector('.rv [data-rec]').click(); await new Promise(ok => setTimeout(ok, 500)); });
    check(`inside another page (${mode}) recitation points to a link`, await f.evaluate(() => !document.querySelector('#toast').hidden && !!document.querySelector('#sheet[open] a[href="https://quran.com/112/1"]')));
    check(`inside another page (${mode}) keeps the rules`, !broke.length, [...new Set(broke)].slice(0, 3));
    await p.context().close();
  });

await many(jobs, 3, () => async j => { try { await j(); } catch (e) { check('copies stopped', false, e.message.split('\n')[0] + ' ' + (e.stack.match(/copies\.mjs:\d+/) || '')); } });
await b.close();
for (const s of [files, inner, outer]) s.close();
finish('the one-file copy and the copy inside another page');
