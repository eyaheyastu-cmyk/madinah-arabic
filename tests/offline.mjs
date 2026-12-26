/* Without the internet: what stays after one visit, what "Save it for offline use" adds, the other language, and a new version. */
import http from 'node:http';
import { BASE, browser, check, finish, many, ready, visitor, wait } from './help.mjs';

/* our own copy of the server, so that it can really go away and come back with another version of the site */
let version = '';
const broken = [];
const server = http.createServer(async (q, r) => {
  try {
    const f = await fetch(BASE + q.url.slice(1));
    let body = Buffer.from(await f.arrayBuffer());
    if (q.url == '/sw.js' && version) body = Buffer.from(String(body).replace(/VERSION ?= ?(["'`])[^"'`]*/, `VERSION=$1${version}`));
    r.writeHead(f.status, { 'Content-Type': f.headers.get('content-type'), 'Cache-Control': 'no-cache' }).end(body);
  } catch (e) { broken.push(q.url + ' ' + e.message); r.writeHead(500).end(); }
}).listen(0);
await new Promise(ok => server.on('listening', ok));
const HOME = `http://localhost:${server.address().port}/`;

const b = await browser();
const open = async (u, store) => {
  const p = await visitor(b, { store, serviceWorkers: 'allow', width: 1100 });
  await p.goto(HOME + u);
  await ready(p);
  return p;
};
/* until the service worker has put away what the page needs */
const kept = async (p, what) => {
  for (let i = 0; i < 150; i++) {
    if (await p.evaluate(async w => {
      if (!navigator.serviceWorker.controller) return false;
      for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).some(r => r.url.includes(w))) return true;
      return false;
    }, what)) return;
    await p.waitForTimeout(100);
  }
  throw Error('not kept: ' + what);
};
const see = async (p, u) => {
  await p.goto(HOME + u);
  await ready(p);
  await p.waitForTimeout(250);
  return p.evaluate(() => ({ at: location.pathname, lang: document.documentElement.lang, h1: document.querySelector('h1')?.textContent, text: document.querySelector('main').innerText, words: document.querySelectorAll('#words [data-say]').length, verses: document.querySelectorAll('.rv').length, broken: [...document.images].filter(i => i.complete && !i.naturalWidth && getComputedStyle(i).visibility != 'hidden' && !i.closest('[hidden]')).length }));
};

await many([['en', '', 'bn/', 'data-en', 'data-bn'], ['bn', 'bn/', '', 'data-bn', 'data-en']], 2, () => async ([m, L, X, data, other]) => {
  try {
    const p = await open(L, { mode: m }), c = p.context();
    await kept(p, data);
    await kept(p, 'css/app');
    await c.setOffline(true);
    let o = await see(p, L + 'lessons/book-2/lesson-3/');
    check(m + ' after one visit: every lesson', o.words > 5 && o.lang == m, o);
    o = await see(p, L);
    check(m + ' after one visit: the home page', o.text.length > 500, o.text.length);
    o = await see(p, L + 'practice/');
    check(m + ' after one visit: practice', o.text.length > 100);
    o = await see(p, L + 'quran/36-ya-sin/');
    check(m + ' a surah that is not here says so', !o.verses && /connection|ইন্টারনেট/.test(o.text), o.text.slice(0, 200));
    o = await see(p, X + 'lessons/book-1/lesson-4/#rules');
    check(m + ' the other language is not here: same lesson in this one', o.at == '/' + L + 'lessons/book-1/lesson-4/' && o.lang == m, [o.at, o.lang]);
    o = await see(p, L + 'nothing-here/');
    check(m + ' a wrong address', /exist|নেই/.test(o.h1), o.h1);

    await c.setOffline(false);
    await p.goto(HOME + L + 'progress/');
    await ready(p);
    await p.click('#osv');
    await p.waitForFunction(() => localStorage.mdn_off == '1', null, { timeout: 60000 });
    await c.setOffline(true);
    o = await see(p, L + 'quran/36-ya-sin/');
    check(m + ' saved: a surah', o.verses == 83, o.verses);
    o = await see(p, L + 'lessons/book-3/lesson-5/');
    check(m + ' saved: pictures', o.words > 5 && !o.broken, o.broken);
    await see(p, L + 'quran/');
    await p.fill('#ls', 'رحمة');
    await p.waitForSelector('#lv .rv', { timeout: 8000 }).catch(() => {});
    check(m + ' saved: search in the Qur’an', await p.evaluate(() => document.querySelectorAll('#lv .rv').length > 10));
    check(m + ' offline error', !p.problems.length, p.problems);
    await c.close();
  } catch (e) { check(m + ' offline stopped', false, e.message.split('\n')[0] + ' ' + (e.stack.match(/offline\.mjs:\d+/) || '')); }
});

/* a lesson that was never opened: its pictures are not here, and nothing looks broken */
{
  const p = await open('', {}), c = p.context();
  await kept(p, 'data-en');
  await c.setOffline(true);
  await see(p, 'lessons/book-4/lesson-2/');
  const look = () => p.evaluate(() => [...document.querySelectorAll('main img')].filter(i => i.checkVisibility() && i.getBoundingClientRect().top < innerHeight).map(i => i.complete && i.naturalWidth > 0));
  let o = [];
  for (let i = 0; i < 40 && !(o.length && o.every(Boolean)); i++) { await wait(100); o = await look(); }
  check('a missing picture leaves an empty place', o.length && o.every(Boolean), o);
  await c.close();
}

/* the internet goes before the lessons are here */
for (const [L, text] of [['', 'You are offline'], ['bn/', 'ইন্টারনেট নেই']]) {
  const p = await open(L, {}), c = p.context();
  await kept(p, 'offline-bn');
  await p.waitForTimeout(500);
  await p.evaluate(async () => { for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/js\/data-/.test(r.url)) await (await caches.open(k)).delete(r); });
  await c.setOffline(true);
  await p.goto(HOME + L + 'lessons/book-4/lesson-2/');
  await p.waitForTimeout(1800);
  const o = await p.evaluate(() => [document.querySelector('h1')?.textContent, getComputedStyle(document.querySelector('.late') || document.body).visibility]);
  check(`nothing here yet: ${text}`, o[0] == text && o[1] == 'visible', o);
  await c.close();
}

/* a new version arrives while the reader is away for a while; then the internet goes */
{
  const p = await open('bn/', { mode: 'bn' }), c = p.context();
  await kept(p, 'data-bn');
  await p.evaluate(() => Promise.all(['madinah-7ee33e06af', 'another-site-v1'].map(k => caches.open(k))));
  const names = () => p.evaluate(() => caches.keys());
  const before = await names();
  version = 'next';
  await p.goto(HOME + 'bn/lessons/');
  await ready(p);
  await p.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
  let after = [];
  const swapped = () => after.filter(k => /files/.test(k)).map(k => k.split(' ').pop()).join() == 'next';
  for (let i = 0; i < 100 && !swapped(); i++) { await wait(200); after = await names().catch(() => []); }
  check('a new version replaces the old files', swapped(), { before, after, broken });
  const left = await names();
  check('the first version’s files go, another site’s stay', !left.includes('madinah-7ee33e06af') && left.includes('another-site-v1'), left);
  await c.setOffline(true);
  const o = await see(p, 'bn/lessons/book-8/lesson-2/');
  check('and the lessons are still there offline', o.words > 5 && o.lang == 'bn', o);
  check('new version error', !p.problems.length, p.problems);
  await c.close();
}
await b.close();
server.close();
finish('without the internet');
