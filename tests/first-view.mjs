/* The first page of a visit. It arrives as finished HTML and the app changes only what is different: the result must be exactly
   what the app draws on an empty page, what the reader already sees must stay (not be drawn again), and nothing may move.
     node tests/run.mjs first-view          one page of each kind
     ALL=1 node tests/run.mjs first-view    every page */
import fs from 'node:fs';
import { BASE, browser, check, finish, many, pages, ready, visitor } from './help.mjs';

const b = await browser(), day = Math.round(Date.now() / 864e5);
const shell = fs.readFileSync(new URL('../src/shell.html', import.meta.url), 'utf8');
const progress = { done: [1, 2], seen: { 1: ['w', 'r'], 3: ['w'] }, days: [day, day - 1], pos: '3/w', box: { 'كِتَابٌ': [2, day], 'بَيْتٌ': [1, day] }, top: ['اللهُ'], taf: { fav: ['2:255'], last: '2:255' }, goal: 20, act: { [day]: 5 }, read: '18:10' };
const kinds = ['', 'lessons/', 'lessons/book-1/', 'lessons/book-3/', 'lessons/book-1/lesson-2/', 'lessons/book-1/lesson-3/', 'lessons/book-5/lesson-4/#rules', 'lessons/book-4/lesson-1/#practice', 'alphabet/', '125-words/', 'quran/', 'quran/2-al-baqarah/',
  'quran/2-al-baqarah/#255', 'quran/112-al-ikhlas/', 'quran/word-by-word/', 'quran/word-by-word/ayat-al-kursi/', 'quran/prayers/', 'quran/examples/', 'quran/saved/', 'practice/', 'practice/today/', 'practice/pairs/', 'practice/sprint/', 'practice/missing-word/',
  'practice/listen/', 'practice/mixed/', 'grammar-tables/', 'dictionary/', 'progress/', 'find-your-level/', 'about/', 'faq/', 'sources/', 'privacy/', 'terms/', 'contact/', 'accessibility/', 'tafheem/'];
const jobs = [];
if (process.env.ALL) for (const u of pages) for (const store of [{}, progress]) jobs.push([u.replace(/^bn\//, ''), u.startsWith('bn/') ? 'bn' : 'en', store]);
else for (const u of kinds) for (const [mode, store] of [['en', {}], ['bn', progress], ['both', progress], ['en', progress]]) if (u != 'tafheem/' || mode != 'en') jobs.push([u, mode, store]);

/* the page as text, with full addresses; what the browser itself fills in is left out */
const written = p => p.evaluate(() => {
  const out = [], walk = (n, d) => {
    if (n.nodeType == 3) return n.data.trim() && out.push(d + n.data);
    if (n.nodeType != 1 || n.matches('noscript')) return;
    out.push(d + '<' + n.localName + ' ' + [...n.attributes].map(a => a.name + '=' + (a.name == 'href' || a.name == 'src' ? n[a.name].baseVal ?? n[a.name] : a.value)).sort().join(' ') + '>');
    for (const c of n.childNodes) walk(c, d + ' ');
  };
  walk(document.body, '');
  return out;
});
await many(jobs, 4, () => async ([u, mode, store]) => {
  const at = (mode == 'en' ? '' : 'bn/') + u, name = `${at || 'home'} ${mode}${store == progress ? ' returning' : ' new'}`, seen = [];
  try {
    for (const empty of [false, true]) {
      const p = await visitor(b, { store: { ...store, ...(mode == 'both' || store == progress ? { mode } : { lb: 1 }) }, width: 1000 });
      await p.clock.setFixedTime(new Date(2026, 5, 10, 14));
      await p.addInitScript(() => {
        let s = 7;
        Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;                // the same shuffles both times
        window.moved = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) moved += e.value; }).observe({ type: 'layout-shift', buffered: true });
        document.addEventListener('readystatechange', () => { if (document.readyState == 'interactive') window.first = document.querySelector('h1'); });   // before the app starts
      });
      if (empty) await p.route(x => x.href.startsWith(BASE) && /\/$/.test(x.pathname), async r => {
        const f = await r.fetch(), t = await f.text();
        r.fulfill({ response: f, body: t.replace(/(<body[^>]*>)[\s\S]*(<noscript>)/, (_, a, c) => a + '\n' + shell + c) });
      });
      else await p.route(/\/fonts\//, r => r.abort());                                // a font that arrives moves lines too, but that is not the app
      await p.goto(BASE + at);
      await ready(p);
      await p.waitForFunction(() => !document.querySelector('[aria-busy]') && ![...document.querySelectorAll('main .ld')].some(x => /^(আসছে|Loading)/.test(x.textContent)), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(/quran\/(saved|\d)|tafheem/.test(u) ? 500 : 120);
      seen.push(await written(p));
      if (!empty) {
        const o = await p.evaluate(() => ({ kept: !window.first || window.first.isConnected, moved: Math.round(moved * 1e4) / 1e4 }));
        if (mode != 'both') check(name + ' keeps what is on the screen', o.kept);
        check(name + ' moves (almost) nothing', o.moved < (u.includes('#') ? 0.1 : 0.05), o.moved);          // 0.1 is where Google's "good" ends
        check(name + ' error', !p.problems.length, p.problems);
      }
      await p.context().close();
    }
    const [x, y] = seen, i = x.findIndex((l, n) => l != y[n]);
    check(name + ' is the page the app draws', i < 0 && x.length == y.length, i < 0 ? [x.length, y.length] : `${x[i]?.trim().slice(0, 170)}   INSTEAD OF   ${y[i]?.trim().slice(0, 170)}`);
  } catch (e) { check(name + ' opens', false, e.message); }
});
await b.close();
finish('the first page of a visit');
