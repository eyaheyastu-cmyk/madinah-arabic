/* One page of each kind, in every language mode, both themes and several widths, for a reader with some progress. */
import { BASE, browser, check, finish, many, ready, visitor, wide } from './help.mjs';

const b = await browser();
const kinds = ['', 'lessons/', 'lessons/book-3/', 'lessons/book-1/lesson-2/', 'lessons/book-5/lesson-4/#rules', 'lessons/book-7/lesson-3/#dialogue', 'lessons/book-2/lesson-9/#quran', 'lessons/book-4/lesson-1/#practice',
  'alphabet/', '125-words/', 'quran/', 'quran/2-al-baqarah/', 'quran/112-al-ikhlas/', 'quran/word-by-word/', 'quran/word-by-word/ayat-al-kursi/', 'quran/prayers/', 'quran/examples/', 'quran/saved/', 'practice/', 'practice/today/',
  'practice/pairs/', 'practice/sprint/', 'practice/missing-word/', 'practice/listen/', 'practice/mixed/', 'grammar-tables/', 'dictionary/', 'progress/', 'find-your-level/', 'about/', 'faq/', 'sources/', 'privacy/', 'terms/', 'contact/', 'accessibility/'];
const jobs = [];
for (const u of [...kinds, 'tafheem/'])
  for (const [mode, dark, width, height] of [['en', false, 1366, 800], ['bn', true, 1100, 800], ['both', false, 390, 844], ['both', true, 820, 1100], ['en', true, 320, 600], ['bn', false, 1920, 1000]])
    if (u != 'tafheem/' || mode != 'en') jobs.push([u, mode, dark, width, height]);
await many(jobs, 6, () => async ([u, mode, dark, width, height]) => {
  const name = `${u || 'home'} ${mode}/${dark ? 'dark' : 'light'}/${width}`, day = Math.round(Date.now() / 864e5);
  const p = await visitor(b, { width, height, isMobile: width < 700, store: { mode, dark, done: [1, 2], seen: { 1: ['w', 'r'], 3: ['w'] }, days: [day, day - 1], pos: '3/w', box: { 'كِتَابٌ': [2, day], 'بَيْتٌ': [1, day] }, top: ['اللهُ'], taf: { fav: ['2:255'], last: '2:255' } } });
  try {
    await p.goto(BASE + (mode == 'en' ? '' : 'bn/') + u);
    await ready(p);
    await p.waitForTimeout(120);
    check(name + ' error', !p.problems.length, p.problems);
    const w = await wide(p);
    check(name + ' too wide', !w, w);
    const o = await p.evaluate(() => ({ h: getComputedStyle(document.querySelector('main')).visibility, n: document.querySelector('main').innerText.length, th: document.documentElement.dataset.theme }));
    check(name + ' shows something', o.h == 'visible' && o.n > 60, o);
    check(name + ' theme', o.th == (dark ? 'dark' : 'light'));
  } catch (e) { check(name + ' opens', false, e.message); }
  await p.context().close();
});
await b.close();
finish('each kind of page, in every language, theme and width');
