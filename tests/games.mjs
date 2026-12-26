/* Plays everything a learner can play and checks what is remembered: the lesson quiz, cards, games, the level test. */
import { BASE, browser, check, finish, many, ready, visitor } from './help.mjs';

const b = await browser();
const saved = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem('mdn_' + k)), k);
const click = (p, s) => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw Error('no ' + s); x.click(); }, s);
const lang = m => (m == 'en' ? '' : 'bn/');

/* answers whatever question is on the screen, and says what the site's own word list expects as the right answer */
const ANSWER = right => {
  const q = document.querySelector('.qz'), { L } = window.DATA, tidy = s => s.replace(/[\[\]]/g, '').replace(/\s+/g, ' ').trim();
  const en = document.documentElement.lang == 'en', word = a => L.flatMap(l => l.v).filter(v => v.a == a).map(v => tidy(en ? v.e : v.b));
  if (q.querySelector('.slot')) {
    const split = s => s.replace(/[\[\].،؟!…]/g, ' ').split(/\s+/).filter(Boolean), tiles = () => [...document.querySelectorAll('.tiles .tile:not([disabled])')];
    const now = tiles().map(x => x.textContent), s = L.flatMap(l => [...l.w, ...l.d, ...l.r.flatMap(r => r.x.filter(x => x.k == 'X'))]).map(x => split(x.a)).find(x => [...x].sort().join() == [...now].sort().join());
    if (right && s) for (const w of s) tiles().find(x => x.textContent == w).click();
    else while (tiles().length) tiles()[0].click();
    document.querySelector('#ck').click();
    return { kind: 'build', known: !!s, sure: right && !!s };
  }
  if (q.querySelector('.op[data-s]')) {
    const wrong = [...q.querySelectorAll('.op[data-s=m]')].filter(m => !word(m.dataset.w).includes(tidy(m.textContent))).map(m => m.dataset.w + ' ' + m.textContent);
    for (const m of q.querySelectorAll('.op[data-s=m]')) { m.click(); q.querySelector(`.op[data-s=a][data-w="${m.dataset.w}"]`).click(); }
    return { kind: 'match', sure: true, wrong };
  }
  const B = [...q.querySelectorAll('.op')], a = q.querySelector('.ask > .ar.big')?.textContent.trim(), i = B.findIndex(x => a && word(a).includes(tidy(x.textContent)));
  B[right && i >= 0 ? i : 0].click();
  return { kind: 'choose', sure: right && i >= 0, asked: a, means: a && i >= 0 && tidy(B[i].textContent) };
};

/* a whole quiz: returns what was asked and what the last page says */
async function playQuiz(p, name) {
  const kinds = new Set();
  let n = 0;
  while (await p.evaluate(() => !document.querySelector('.fin') && !!document.querySelector('.qz')) && n++ < 40) {
    const q = await p.evaluate(ANSWER, n % 3 > 0);
    kinds.add(q.kind);
    const f = await p.waitForSelector('.fb', { timeout: 3000 }).catch(() => null);
    if (!f) { check(name + ' shows whether it was right', false, n); return null; }
    const o = await p.evaluate(() => { const ok = document.querySelectorAll('.op.ok, .op.gone').length, fb = document.querySelector('.fb'); return { ok, text: fb.textContent, focus: document.activeElement.id, right: fb.classList.contains('ok'), shown: document.querySelector('.op.ok')?.textContent.replace(/\s+/g, ' ').trim() }; });
    check(name + ' marks the right answer', q.kind == 'build' || o.ok >= 1, o);
    if (q.sure) check(name + ' accepts the right answer', o.right, { q, o });
    if (q.means) check(name + ' means what the word list says', o.shown == q.means, { q, o });
    check(name + ' pairs mean what the word list says', !q.wrong?.length, q.wrong);
    if (q.kind == 'build') check(name + ' sentence is from the lessons', q.known, q);
    check(name + ' moves the focus to "continue"', o.focus == 'nx', o.focus);
    await click(p, '#nx');
  }
  check(name + ' ends', await p.evaluate(() => !!document.querySelector('.fin .score')));
  return { n, kinds: [...kinds] };
}

const jobs = [];
for (const m of ['en', 'bn']) {
  for (const l of ['book-1/lesson-1', 'book-1/lesson-12', 'book-2/lesson-20', 'book-3/lesson-8', 'book-4/lesson-5', 'book-5/lesson-10', 'book-6/lesson-3', 'book-7/lesson-7', 'book-8/lesson-11'])
    jobs.push(async () => {
      const p = await visitor(b, { store: { mode: m } }), name = m + ' ' + l;
      await p.goto(BASE + lang(m) + `lessons/${l}/#practice`);
      await ready(p);
      const r = await playQuiz(p, name);
      check(name + ' has different kinds of question', r && r.kinds.length >= 2, r);
      const box = await saved(p, 'box'), act = await saved(p, 'act'), days = await saved(p, 'days');
      check(name + ' words go to the review list', box && Object.keys(box).length >= 3, box);
      check(name + ' counts today', days?.length == 1 && Object.values(act || {})[0] >= 3, { act, days });
      const score = await p.evaluate(() => document.querySelector('.fin .score').textContent);
      const done = await saved(p, 'done'), num = undigit(score).split('/').map(Number);
      check(name + ' lesson is done from 70%', (num[0] / num[1] >= 0.7) == !!done?.length, { score, done });
      if (await p.evaluate(() => !!document.querySelector('#rm'))) { await click(p, '#rm'); check(name + ' mistakes come again', await p.evaluate(() => !!document.querySelector('.qz .cnt'))); }
      check(name + ' error', !p.problems.length, p.problems);
      await p.context().close();
    });
  const seen = { 1: ['w'], 2: ['w'], 3: ['w'], 4: ['w'], 5: ['w'] };
  jobs.push(async () => {                                                          // word cards inside a lesson
    const p = await visitor(b, { store: { mode: m, view: 'card' } });
    await p.goto(BASE + lang(m) + 'lessons/book-1/lesson-3/');
    await ready(p);
    let n = 0;
    while (await p.evaluate(() => !!document.querySelector('.fc .card')) && n++ < 60) {
      await click(p, '.card');
      check(m + ' card turns', await p.evaluate(() => !!document.querySelector('.card.open .mn')));
      await click(p, `[data-g="${n % 4 ? 1 : 0}"]`);
    }
    check(m + ' cards end with a score', await p.evaluate(() => !!document.querySelector('.fin .score')));
    check(m + ' cards are remembered', Object.keys(await saved(p, 'box')).length >= 5);
    check(m + ' cards error', !p.problems.length, p.problems);
    await p.context().close();
  });
  for (const g of ['missing-word', 'listen', 'mixed'])
    jobs.push(async () => {
      const p = await visitor(b, { store: { mode: m, seen } });
      await p.goto(BASE + lang(m) + `practice/${g}/`);
      await ready(p);
      const r = await playQuiz(p, m + ' ' + g);
      check(m + ' ' + g + ' asks enough', r?.n >= 5, r);
      check(m + ' ' + g + ' error', !p.problems.length, p.problems);
      await p.context().close();
    });
  jobs.push(async () => {                                                          // picture pairs, played by the pictures' names
    const p = await visitor(b, { store: { mode: m, seen } });
    await p.goto(BASE + lang(m) + 'practice/pairs/');
    await ready(p);
    const cards = await p.$$eval('.mc', B => B.map(x => ({ i: x.dataset.i, img: x.querySelector('.em')?.src.split('/').pop(), ar: x.querySelector('.mk .ar')?.textContent })));
    check(m + ' pairs: twelve cards', cards.length == 12, cards.length);
    const pic = await p.evaluate(() => Object.fromEntries(window.DATA.L.flatMap(l => l.v.map(v => [v.a, v.i]))));
    for (const c of cards.filter(c => c.ar)) {
      const mate = cards.find(x => x.img && (x.img.split('.')[0] == pic[c.ar]));
      if (!mate) { check(m + ' pairs: every word has its picture', false, c); continue; }
      await click(p, `.mc[data-i="${c.i}"]`);
      await click(p, `.mc[data-i="${mate.i}"]`);
      await p.waitForFunction(i => document.querySelector(`.mc[data-i="${i}"]`)?.classList.contains('ok') || document.querySelector('.fin'), c.i, { timeout: 4000 }).catch(() => check(m + ' pairs: a pair stays open', false, c));
    }
    await p.waitForSelector('.fin', { timeout: 4000 }).catch(() => {});
    check(m + ' pairs: ends', await p.evaluate(() => !!document.querySelector('.fin')));
    check(m + ' pairs error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // sixty seconds, with a faster clock
    const p = await visitor(b, { store: { mode: m, seen } });
    await p.addInitScript(() => { const real = window.setInterval; window.setInterval = (f, ms, ...a) => real(f, ms == 1000 ? 60 : ms, ...a); });
    await p.goto(BASE + lang(m) + 'practice/sprint/');
    await ready(p);
    await click(p, '#ag');
    for (let i = 0; i < 25 && await p.evaluate(() => !document.querySelector('.fin')); i++) {
      await p.evaluate(() => { const v = window.DATA.L.flatMap(l => l.v), a = document.querySelector('#sa .ask .ar')?.textContent, w = v.find(x => x.a == a), B = [...document.querySelectorAll('#sa .op:not([disabled])')]; (B.find(x => w && (x.textContent == w.e || x.textContent == w.b)) || B[0])?.click(); });
      await p.waitForTimeout(210);
    }
    await p.waitForSelector('.fin .score', { timeout: 6000 }).catch(() => {});
    check(m + ' sprint: a new best is kept', await saved(p, 'best') >= 3, await saved(p, 'best'));
    check(m + ' sprint error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // words due today
    const day = await (async () => { const p = await visitor(b); await p.goto(BASE); const d = await p.evaluate(() => { const d = new Date(); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) / 864e5); }); await p.context().close(); return d; })();
    const words = ['بَيْتٌ', 'مَسْجِدٌ', 'بَابٌ'], p = await visitor(b, { store: { mode: m, seen, box: { ...Object.fromEntries(words.map(w => [w, [2, day]])), 'كِتَابٌ': [3, day + 5] } } });
    await p.goto(BASE + lang(m) + 'practice/today/');
    await ready(p);
    let n = 0;
    while (await p.evaluate(() => !!document.querySelector('.fc .card')) && n++ < 9) { await p.keyboard.press('Space'); await click(p, '[data-g="1"]'); }
    const box = await saved(p, 'box');
    check(m + ' today: only the words that are due', n == 3, n);
    check(m + ' today: a known word comes back later', words.every(w => box[w][0] == 3 && box[w][1] == day + 7), box);
    check(m + ' today error', !p.problems.length, p.problems);
    await p.context().close();
  });
  for (const know of [0, 1, 99])
    jobs.push(async () => {                                                        // the level test: knows nothing, knows the first steps, knows everything
      const p = await visitor(b, { store: { mode: m } }), name = `${m} level test (${know})`;
      await p.goto(BASE + lang(m) + 'find-your-level/');
      await ready(p);
      await click(p, '#lgo');
      const steps = new Set();
      for (let i = 0; i < 40 && await p.evaluate(() => !document.querySelector('.lvr')); i++) {
        const st = await p.evaluate(() => document.querySelector('.qz .cnt span')?.textContent);
        if (st) steps.add(st);
        await p.evaluate(ok => {
          const q = document.querySelector('.qz');
          if (!ok) return q.querySelector('.dk')?.click();
          /* find the right one by trying: the test colours it, so read the colour after an answer */
          q.querySelector('.op:not([disabled])')?.click();
        }, steps.size <= know);
        await p.waitForTimeout(know ? 470 : 60);
        await p.waitForFunction(() => document.querySelector('.lvr') || document.querySelector('.qz .op:not([disabled])'), null, { timeout: 4000 });
      }
      const o = await p.evaluate(() => ({ end: !!document.querySelector('.lvr'), go: document.querySelector('.lvr .btn.p')?.getAttribute('href') }));
      check(name + ' ends with a place to start', o.end && o.go, o);
      if (!know) check(name + ' sends a beginner to the letters', /alphabet\/$/.test(o.go), o);
      check(name + ' error', !p.problems.length, p.problems);
      await p.context().close();
    });
}
function undigit(s) { return s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)); }

await many(jobs, 6, () => async j => { try { await j(); } catch (e) { check('games stopped', false, e.message.split('\n').slice(0, 2).join(' ') + (e.stack.match(/games\.mjs:\d+/) || '')); } });
await b.close();
finish('quizzes and games');
