/* The site under a thumb: the way back, the bar at the bottom, and pages that are light enough for a weak phone.
   A phone draws a page in tiles while a finger moves it. Extra layers, blurs and things that move by themselves make it fall behind, and
   some phones then leave old pictures standing. So the number of layers is counted here. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BASE, DIST, WEB, browser, check, finish, many, ready, visitor } from './help.mjs';

const b = await browser();
const PHONE = { width: 393, height: 830, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75, timezoneId: 'Asia/Dhaka' };
const KNOWN = { mode: 'both', done: [1], seen: { 1: ['w', 'r'], 2: ['w'] }, pos: '2/w' };
const at = p => decodeURI(p.url().slice(BASE.length));
const clock = (p, hour) => p.clock.setFixedTime(new Date(`2026-12-26T${hour}:05:00+06:00`));
const jobs = [];

/* the styles: nothing that a finger could switch on by accident, no blur over the page */
{
  const file = fs.readdirSync(path.join(WEB, 'css')).find(f => f.startsWith('app')), css = fs.readFileSync(path.join(WEB, 'css', file), 'utf8');
  check('styles without a blur behind bars', !css.includes('backdrop-filter'));
  let rest = css.replace(/"(?:\\.|[^"\\])*"/g, '""'), i;
  while ((i = rest.indexOf('@media (hover:hover) and (pointer:fine){')) >= 0) {
    let k = rest.indexOf('{', i) + 1;
    for (let deep = 1; deep; k++) deep += rest[k] == '{' ? 1 : rest[k] == '}' ? -1 : 0;
    rest = rest.slice(0, i) + rest.slice(k);
  }
  i = rest.search(/[^r]:hover/);
  check('styles for a mouse only where there is one', i < 0, rest.slice(Math.max(0, i - 80), i + 20));
}

/* one page of each kind: [address, the lit place in the bottom bar, where the arrow leads for a reader who came straight here] */
const KINDS = [
  ['bn/', 'bn/', null], ['bn/lessons/', 'bn/lessons/', 'bn/'], ['bn/lessons/book-3/', 'bn/lessons/', 'bn/lessons/'], ['bn/lessons/book-1/lesson-2/', 'bn/lessons/', 'bn/lessons/book-1/'],
  ['bn/lessons/book-4/lesson-1/#rules', 'bn/lessons/', 'bn/lessons/book-4/'], ['bn/alphabet/', 'bn/lessons/', 'bn/lessons/'], ['bn/125-words/', 'bn/125-words/', 'bn/'], ['bn/quran/', 'bn/quran/', 'bn/'],
  ['bn/quran/36-ya-sin/', 'bn/quran/', 'bn/quran/'], ['bn/quran/word-by-word/al-fatihah/', 'bn/quran/', 'bn/quran/word-by-word/'], ['bn/quran/prayers/', 'bn/quran/', 'bn/quran/'], ['bn/tafheem/', 'bn/quran/', 'bn/quran/'],
  ['bn/practice/', 'bn/practice/', 'bn/'], ['bn/practice/pairs/', 'bn/practice/', 'bn/practice/'], ['bn/dictionary/', 'bn/lessons/', 'bn/'], ['bn/grammar-tables/', 'bn/lessons/', 'bn/'], ['bn/progress/', 'bn/', 'bn/'],
  ['bn/find-your-level/', 'bn/lessons/', 'bn/lessons/'], ['bn/about/', null, 'bn/'], ['lessons/book-1/lesson-2/', 'lessons/', 'lessons/book-1/'], ['quran/36-ya-sin/', 'quran/', 'quran/'],
];
for (const [u, lit, up] of KINDS)
  for (const hour of u == 'bn/' ? ['05', '12', '17', '20'] : ['20'])
    jobs.push(async () => {
      const p = await visitor(b, { ...PHONE, store: { ...KNOWN, mode: /^bn/.test(u) ? 'both' : 'en' } }), name = `${u} ${hour}:05 `;
      await clock(p, hour);
      await p.goto(BASE + u);
      await ready(p);
      await p.waitForTimeout(700);
      const o = await p.evaluate(() => {
        const box = q => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), text: e.textContent.trim(), href: e.href }; };
        const top = document.querySelector('.top');
        return { back: box('#back'), logo: box('.logo'), bar: box('#tb'), screen: innerHeight, places: document.querySelectorAll('#tb a').length, small: [...document.querySelectorAll('#tb a')].filter(a => a.offsetWidth < 48 || a.offsetHeight < 48).length,
          lit: [...document.querySelectorAll('#tb [aria-current]')].map(a => a.href), own: document.querySelector('meta[name="theme-color"]').content, colour: getComputedStyle(top).backgroundColor, moving: document.getAnimations().filter(a => a.playState == 'running').map(a => a.animationName || a.transitionProperty) };
      });
      const rgb = h => `rgb(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ')})`;
      if (up == null) check(name + 'has its name on top, and no way back', o.logo.w > 40 && !o.back.w, o);
      else check(name + 'has a way back that a thumb can hit', o.back.w >= 44 && o.back.h >= 44 && o.back.text && o.back.href == BASE + up, o.back);
      check(name + 'has the bar at the bottom', o.bar.bottom == o.screen && o.bar.h >= 56 && o.places == 5 && !o.small, o);
      check(name + 'lights the right place', o.lit.join() == (lit == null ? '' : BASE + lit), o.lit);
      check(name + 'colours the phone’s own bar like ours', rgb(o.own) == o.colour, [o.own, o.colour]);
      check(name + 'has nothing that moves by itself', !o.moving.length, o.moving);

      /* layers, in the middle of the page */
      const s = await p.context().newCDPSession(p);
      await p.evaluate(() => scrollTo({ top: Math.min(1500, document.documentElement.scrollHeight / 2), behavior: 'instant' }));
      await p.waitForTimeout(400);
      let layers = [];
      s.on('LayerTree.layerTreeDidChange', e => { if (e.layers) layers = e.layers.filter(l => l.drawsContent && l.width); });
      await s.send('LayerTree.enable');
      await p.evaluate(() => scrollBy(0, 1));
      await p.waitForTimeout(300);
      check(name + 'is drawn in few layers', layers.length && layers.length <= 7, layers.map(l => `${Math.round(l.width)}x${Math.round(l.height)}`));
      const big = layers.filter(l => l.height > 2 * PHONE.height);                  // the background, one sheet with everything on it, and the site inside the Tafheem page
      check(name + 'is drawn on one sheet', big.length <= (/tafheem/.test(u) ? 3 : 2), big.map(l => `${Math.round(l.width)}x${Math.round(l.height)}`));

      /* the hour changes the sky on the home page and nothing else */
      if (up != null) {
        const odd = await p.evaluate(() => {
          const all = [...document.querySelectorAll('body *')], look = () => all.map(e => { const s = getComputedStyle(e); return [s.opacity, s.display, s.visibility, s.color, s.backgroundColor, s.backgroundImage, s.transform, s.filter, s.fill].join(); });
          const night = look();
          document.documentElement.dataset.ph = 'day';
          const day = look();
          return all.filter((_, i) => day[i] != night[i]).map(e => e.nodeName + '.' + e.className);
        });
        check(name + 'looks the same by day and by night', !odd.length, odd.slice(0, 4));
      }
      check(name + 'error', !p.problems.length, p.problems);
      await p.context().close();
    });

/* a walk with the thumb, there and back; the arrow says where it leads, and that is where it goes */
for (const [form, home, name] of [['website', BASE + 'bn/', at], ['one file', pathToFileURL(path.join(DIST, 'Madinah-Arabic.html')).href, p => new URL(p.url()).hash]])
  jobs.push(async () => {
    const p = await visitor(b, { ...PHONE, store: KNOWN }), web = form == 'website';
    const tap = async q => { await p.locator(q).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(80); await p.locator(q).first().tap(); await p.waitForTimeout(350); };
    const here = () => p.evaluate(() => ({ at: document.querySelector('main h1')?.textContent, back: document.querySelector('#back').offsetWidth ? document.querySelector('#back span').textContent : '', y: scrollY }));
    const link = (a, h) => (web ? `main a[href$="${a}"]` : `main a[href$="#${h}"]`);
    await p.goto(home);
    await ready(p);
    await tap(`#tb a[href$="${web ? 'bn/lessons/' : '#lessons'}"]`);
    check(`${form}: from home to the lessons`, (await here()).back == 'হোম', [name(p), await here()]);
    await p.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
    await p.waitForTimeout(100);
    const y = await p.evaluate(() => scrollY);
    await p.evaluate(q => document.querySelector(q).click(), link('lessons/book-2/', 'lessons/2'));
    await p.waitForTimeout(350);
    check(`${form}: the arrow leads to the lessons`, (await here()).back == 'লেসন', [name(p), await here()]);
    await tap(link('book-2/lesson-3/', '26'));
    const lesson = name(p);
    check(`${form}: the arrow leads to the book`, (await here()).back.startsWith('বই ২'), [lesson, await here()]);
    await tap('.steps [data-st="r"]');
    await tap('.steps [data-st="p"]');
    const quiz = await p.evaluate(() => { const r = document.querySelector('#tb').getBoundingClientRect(); return { bar: Math.round(r.bottom) == innerHeight && r.height > 50, lit: document.querySelectorAll('#tb [aria-current]').length, back: document.querySelector('#back span').textContent }; });
    check(`${form}: a quiz keeps both bars`, quiz.bar && quiz.lit == 1 && quiz.back.startsWith('বই ২'), quiz);
    if (web) { await p.reload(); await ready(p); await p.waitForTimeout(300); }
    await tap('#back');
    check(`${form}: from any step of the lesson to the book at once`, web ? name(p) == 'bn/lessons/book-2/' : name(p) == '#lessons/2', [name(p), await here()]);
    await tap('#back');
    const o = await here();
    check(`${form}: and to the lessons, where the reader was`, (web ? name(p) == 'bn/lessons/' : name(p) == '#lessons') && Math.abs(o.y - y) < 60 && o.back == 'হোম', [name(p), o, y]);
    /* the name of the page comes up when its heading has gone */
    const bar = () => p.evaluate(() => { const t = document.querySelector('#ttl'), s = getComputedStyle(t); return { seen: s.visibility == 'visible' && t.offsetWidth > 40, text: t.textContent, back: document.querySelector('#back').offsetWidth }; });
    check(`${form}: the name of the page is in the bar`, (await bar()).seen && (await bar()).text && (await bar()).back == 44, await bar());
    /* the place you are in: a tap goes to its top */
    await tap(`#tb a[href$="${web ? 'bn/lessons/' : '#lessons'}"]`);
    await p.waitForTimeout(900);
    check(`${form}: a tap on the lit place goes to the top`, !(await here()).y && !(await bar()).seen, [await here(), await bar()]);
    await tap('#back');
    check(`${form}: and home, where there is no arrow`, !(await here()).back && (web ? name(p) == 'bn/' : /^(#home)?$/.test(name(p))), [name(p), await here()]);
    check(`${form}: error`, !p.problems.length, p.problems);
    await p.context().close();
  });

/* what lies over the page stays clear of the bar: the answer to a quiz question, a message, the recitation */
jobs.push(async () => {
  const p = await visitor(b, { ...PHONE, store: { ...KNOWN, mode: 'bn' } });
  await p.goto(BASE + 'bn/lessons/book-1/lesson-2/#practice');
  await ready(p);
  await p.waitForTimeout(300);
  await p.locator('#practice .op').first().tap();
  await p.waitForTimeout(500);
  const o = await p.evaluate(() => { const f = document.querySelector('.fb').getBoundingClientRect(), t = document.querySelector('#tb').getBoundingClientRect(); return { answer: Math.round(f.bottom), bar: Math.round(t.top), high: Math.round(f.height) }; });
  check('the answer to a question is above the bar', o.high > 30 && o.answer <= o.bar, o);
  await p.locator('.fb button').first().tap();
  await p.waitForTimeout(300);
  check('and its button works', await p.evaluate(() => !document.querySelector('.fb:not([hidden])')?.offsetHeight), await p.evaluate(() => document.querySelector('.fb')?.outerHTML.slice(0, 200)));
  await p.context().close();
});

/* covered meanings open with a tap, as there is no mouse to rest on them */
jobs.push(async () => {
  const p = await visitor(b, { ...PHONE, store: { ...KNOWN, mode: 'bn' } });
  await p.goto(BASE + 'bn/quran/word-by-word/al-fatihah/');
  await ready(p);
  await p.waitForTimeout(300);
  const colour = () => p.evaluate(() => getComputedStyle(document.querySelector('main .wd .gl')).color);
  const before = await colour();
  await p.locator('main button:has-text("লুকান")').first().tap();
  await p.waitForTimeout(200);
  const covered = await colour();
  await p.locator('main .wd').first().tap();
  await p.waitForTimeout(300);
  check('a covered meaning', covered == 'rgba(0, 0, 0, 0)' && await colour() == before, [before, covered, await colour()]);
  await p.context().close();
});

await many(jobs, 4, async () => job => job().catch(e => check('phone a check could not run', false, e.stack.split('\n').slice(0, 5).join(' '))));
await b.close();
finish('the site under a thumb');
