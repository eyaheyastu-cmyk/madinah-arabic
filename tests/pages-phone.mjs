/* Every page, opened in a browser on a small phone. Nothing may fail, nothing may be wider than the screen, and the app must
   show the same words as the saved page. */
import { BASE, browser, check, finish, many, pages, ready, visitor, wide } from './help.mjs';

const b = await browser();
/* pages that show the reader's own things, or the time of day, differ from the saved ones on purpose */
const own = u => /^(bn\/)?($|practice|progress|find-your-level|tafheem|quran\/saved|sirah\/($|saved|games\/\w))/.test(u);
const words = (p, u) => p.evaluate(async u => {
  /* .sr-vs ul: the app draws the list of a surah when its box is opened */
  const clean = r => { for (const x of r.querySelectorAll('script, style, noscript, select, .foot, #pz, .rv .ac, .sr-vs ul')) x.remove(); return r.textContent.replace(/\s+/g, ' ').trim(); };
  const old = clean(new DOMParser().parseFromString(await (await fetch(u)).text(), 'text/html').querySelector('main')), now = clean(document.querySelector('main').cloneNode(true));
  if (old == now) return '';
  let i = 0;
  while (old[i] == now[i]) i++;
  return `saved "${old.slice(Math.max(0, i - 20), i + 50)}" but app "${now.slice(Math.max(0, i - 20), i + 50)}"`;
}, u);

await many(pages, 6, async () => {
  const p = await visitor(b, { width: 360, height: 740, isMobile: true, hasTouch: true });
  return async u => {
    try {
      p.problems.length = 0;
      await p.goto(BASE + u, { waitUntil: 'load' });
      await ready(p);
      check(u + ' error', !p.problems.length, p.problems);
      const w = await wide(p);
      check(u + ' wider than a phone', !w, w);
      if (!own(u)) { const d = await words(p, BASE + u); check(u + ' app and saved page differ', !d, d); }
      const o = await p.evaluate(() => ({ h1: document.querySelectorAll('main h1').length, t: document.title, img: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) }));
      check(u + ' heading', o.h1 == 1, o.h1);
      check(u + ' pictures', !o.img.length, o.img);
    } catch (e) { check(u + ' opens', false, e.message); }
  };
});
await b.close();
finish('every page on a phone');
