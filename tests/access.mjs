/* Accessibility: axe looks at one page of each kind in light and dark, on a phone and a computer, and at menus, dialogs, a
   quiz and a card while they are open. */
import { BASE, browser, check, finish, many, ready, require, visitor } from './help.mjs';

const axe = require('axe-core').source;
const b = await browser();
const look = async (p, name) => {
  await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))).then(() => {}));
  if (!await p.evaluate(() => window.axe)) await p.evaluate(axe);
  /* bars that stay in place cover whatever happens to be under them at this moment: let them take part in the page */
  await p.addStyleTag({ content: '.top, .tabs, .steps, .rtb, .tbar, #bar { position: static !important } * { content-visibility: visible !important }' });
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'],
    rules: { 'label-content-name-mismatch': { enabled: !document.querySelector('.mc') } } }));      // axe thinks it can see the back of a playing card
  check(name + ' accessible', !r.violations.length, r.violations.slice(0, 3).map(v => `${v.id} (${v.nodes.length}) ${v.nodes[0].target} ${v.nodes[0].failureSummary.split('\n').slice(1, 3).join(' ').trim()}`).join(' | '));
};
const day = Math.round(Date.now() / 864e5);
const some = { done: [1, 2], seen: { 1: ['w', 'r'], 3: ['w'] }, days: [day], pos: '3/w', box: { 'كِتَابٌ': [2, day] }, top: ['اللهُ'], taf: { fav: ['2:255'], last: '2:255' } };
const PAGES = ['', 'lessons/', 'lessons/book-3/', 'lessons/book-1/lesson-2/', 'lessons/book-5/lesson-4/#rules', 'lessons/book-7/lesson-3/#dialogue', 'lessons/book-2/lesson-9/#quran', 'lessons/book-4/lesson-1/#practice', 'alphabet/', '125-words/',
  'quran/', 'quran/67-al-mulk/', 'quran/word-by-word/al-ikhlas/', 'quran/prayers/', 'quran/examples/', 'quran/saved/', 'practice/', 'practice/today/', 'practice/pairs/', 'practice/sprint/', 'grammar-tables/', 'dictionary/', 'progress/', 'find-your-level/',
  'about/', 'faq/', 'sources/', 'privacy/', 'terms/', 'contact/', 'accessibility/', 'tafheem/'];
const jobs = [];
for (const [i, u] of PAGES.entries())
  for (const [mode, dark, width] of [['en', false, 1280], ['en', true, 390], ['bn', true, 1280], ['bn', false, 390], ['both', false, 390]].filter((_, j) => u != 'tafheem/' || j > 1))
    jobs.push(async () => {
      const p = await visitor(b, { store: { ...some, mode, dark }, width, isMobile: width < 700 });
      await p.goto(BASE + (mode == 'en' ? '' : 'bn/') + u);
      await ready(p);
      await p.waitForTimeout(80);
      await look(p, `${u || 'home'} ${mode}/${dark ? 'dark' : 'light'}/${width}`);
      await p.context().close();
    });
/* things that open */
const OPEN = [
  ['More menu', '', ['#mo'], 1280], ['language menu', '', ['#lg'], 1280], ['menu', '', ['#mb'], 390], ['settings', 'about/', ['#gr'], 1280], ['search', '', ['#fb'], 1280],
  ['search results', '', ['#fb', '=#fq:mercy'], 390], ['word of the 125', '125-words/', ['[data-open]'], 390], ['verse', 'quran/1-al-fatihah/', ['.rv [data-cite]'], 1280], ['reading choices', 'quran/1-al-fatihah/', ['#ro'], 390],
  ['question answered', 'lessons/book-1/lesson-2/#practice', ['.op'], 390], ['card turned', 'practice/today/', ['.card'], 390], ['level test', 'find-your-level/', ['#lgo'], 1280], ['search in the Qur’an', 'quran/', ['=#ls:mercy to the worlds'], 1280],
];
for (const [name, u, steps, width] of OPEN)
  for (const [mode, dark] of [['en', false], ['bn', true]])
    jobs.push(async () => {
      const p = await visitor(b, { store: { ...some, mode, dark }, width, isMobile: width < 700 });
      await p.goto(BASE + (mode == 'en' ? '' : 'bn/') + u);
      await ready(p);
      for (const s of steps) {
        if (s[0] == '=') { const [q, v] = s.slice(1).split(':'); await p.fill(q, v); await p.waitForTimeout(900); }
        else await p.evaluate(s => document.querySelector(s).click(), s);
        await p.waitForTimeout(250);
      }
      await look(p, `${name} ${mode}/${dark ? 'dark' : 'light'}/${width}`);
      await p.context().close();
    });
await many(jobs, 4, () => async j => { try { await j(); } catch (e) { check('accessibility stopped', false, e.message.split('\n').slice(0, 2).join(' ')); } });
await b.close();
finish('accessibility');
