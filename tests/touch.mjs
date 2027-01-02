/* What a finger can do on a phone: swipe between the steps of a lesson, throw cards to the side, pull a sheet down, unfold a book.
   The touches are real ones (the browser decides what is a tap, a swipe or scrolling), not events made by a script. */
import { BASE, browser, check, finish, many, ready, visitor, wait, wide } from './help.mjs';

const b = await browser();
const PHONE = { width: 393, height: 760, isMobile: true, hasTouch: true, deviceScaleFactor: 2, timezoneId: 'Asia/Dhaka' };
const KNOWN = { mode: 'bn', done: [1], seen: { 1: ['w', 'r'], 2: ['w'] }, pos: '2/w', read: '36:5' };
const at = p => decodeURI(p.url().slice(BASE.length));
const jobs = [];
const job = (name, go) => jobs.push(() => go().catch(e => check(`${name} could not run`, false, e.stack.split('\n').slice(0, 5).join(' '))));

/* open a page; navigator.vibrate is noted instead of done */
async function open(path, more = {}) {
  const p = await visitor(b, { ...PHONE, ...more, store: { ...KNOWN, ...more.store } });
  await p.addInitScript(() => { window.felt = []; navigator.vibrate = x => window.felt.push([x].flat().length); });
  await p.goto(BASE + path);
  await ready(p);
  await p.waitForTimeout(350);
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type == 'touchEnd' ? [] : [{ x, y }] });
  /* one finger from here to there; look runs while it is still down */
  p.swipe = async ([x0, y0], [x1, y1], look) => {
    await touch('touchStart', x0, y0);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8); await wait(16); }
    await wait(60);
    const seen = look && await p.evaluate(look);
    await touch('touchEnd');
    await p.waitForTimeout(450);
    return seen;
  };
  p.see = q => p.evaluate(q => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom, w: r.width, h: r.height } : null; }, q);
  p.end = async name => { check(`${name} error`, !p.problems.length, p.problems); await p.context().close(); };
  return p;
}
/* until it has stopped moving: after an answer the page glides to the next button, and a finger waits for that */
const still = (p, q) => p.waitForFunction(q => {
  const y = document.querySelector(q)?.getBoundingClientRect().top, s = (window.stood ||= {});
  if (y == null || y != s.y) { s.y = y; s.t = performance.now(); return false; }
  return performance.now() - s.t > 120;
}, q);
const label = () => { const t = document.querySelector('.swp'); return t && { text: t.textContent, on: t.classList.contains('on'), right: t.classList.contains('r') }; };

job('steps', async () => {
  const p = await open('bn/lessons/book-1/lesson-2/');
  const step = () => p.evaluate(() => [...document.querySelectorAll('.stp')].filter(x => x.offsetHeight).map(x => x.id).join());
  await p.evaluate(() => document.querySelector('.stp').scrollIntoView());
  const y = 560;
  let t = await p.swipe([300, y], [250, y], label);
  check('steps a short swipe shows where it would lead', t && !t.on && t.right && t.text == 'নিয়ম', t);
  check('steps and leads nowhere', await step() == 'words', await step());
  t = await p.swipe([320, y], [170, y], label);
  check('steps a long swipe', t?.on, t);
  check('steps goes on to the rules', await step() == 'rules' && at(p) == 'bn/lessons/book-1/lesson-2/#rules', [await step(), at(p)]);
  check('steps leaves nothing behind', !(await p.see('.swp')));
  check('steps the bar of steps goes along', await p.evaluate(() => document.querySelector('.steps [aria-current]').dataset.st) == 'r');
  t = await p.swipe([120, y], [290, y], label);
  check('steps and back again', t?.on && !t.right && t.text == 'শব্দ' && await step() == 'words', [t, await step()]);
  t = await p.swipe([120, y], [290, y], label);
  check('steps nothing lies before the first one', !t && await step() == 'words', t);
  t = await p.swipe([6, y], [200, y], label);
  check('steps the edge of the screen is the phone’s own', !t, t);
  const y0 = await p.evaluate(() => scrollY);
  t = await p.swipe([200, 600], [170, 300], label);
  check('steps scrolling is not swiping', !t && await step() == 'words' && await p.evaluate(() => scrollY) > y0 + 100, [t, y0, await p.evaluate(() => scrollY)]);
  /* tapping a step tells about swiping, once */
  await p.locator('.steps [data-st="d"]').tap();
  await p.waitForTimeout(200);
  check('steps a word about swiping', /টেনেও/.test(await p.evaluate(() => { const t = document.querySelector('#toast'); return t.hidden ? '' : t.textContent; })));
  await p.evaluate(() => (document.querySelector('#toast').hidden = true));
  await p.locator('.steps [data-st="r"]').tap();
  await p.waitForTimeout(200);
  check('steps but only once', await p.evaluate(() => document.querySelector('#toast').hidden));
  await p.end('steps');
});

job('tabs', async () => {
  const p = await open('bn/quran/');
  const t = await p.swipe([320, 520], [150, 520], label);
  check('tabs a swipe on the Qur’an page', t?.on && at(p) == 'bn/quran/word-by-word/', [t, at(p)]);
  await p.swipe([120, 520], [300, 520]);
  check('tabs and back', at(p) == 'bn/quran/', at(p));
  await p.end('tabs');
});

job('cards', async () => {
  const p = await open('bn/lessons/book-1/lesson-2/');
  await p.locator('#vw [data-v="card"]').tap();
  await p.waitForTimeout(300);
  const c = await p.see('.card'), bar = await p.see('#tb'), pair = await p.see('.pair');
  check('cards the card and its buttons fit on the screen', c.top > 60 && pair.bottom <= bar.top, [c, pair, bar]);
  const state = () => p.evaluate(() => ({ n: document.querySelector('.cnt span')?.textContent, open: !!document.querySelector('.card.open:not(.gone)'), cards: document.querySelectorAll('.card').length, score: document.querySelector('.fin .score')?.textContent }));
  await p.locator('.card').tap();
  await p.waitForTimeout(200);
  check('cards a tap turns the card', (await state()).open, await state());
  const mid = [c.x, c.y], word = () => p.evaluate(() => document.querySelector('.card:not(.gone) .ar').textContent);
  const w0 = await word();
  let l = await p.swipe(mid, [mid[0] + 60, mid[1]], () => { const o = q => +getComputedStyle(document.querySelector(q)).opacity; return { yes: o('.wy.y'), no: o('.wy.n'), wide: document.documentElement.scrollWidth - innerWidth }; });
  check('cards the label comes with the finger', l.yes > 0.5 && !l.no && !l.wide, l);
  check('cards let go too early: the card stays', (await state()).n == '১ / ৬' && await word() == w0 && (await state()).open, await state());
  await p.swipe(mid, [mid[0] + 150, mid[1] + 10]);
  let s = await state();
  check('cards to the right: known', s.n == '২ / ৬' && !s.open && s.cards == 1, s);
  await p.swipe(mid, [mid[0] - 150, mid[1]]);
  s = await state();
  check('cards a closed card turns over', s.n == '২ / ৬' && s.open, s);
  l = await p.swipe(mid, [mid[0] - 150, mid[1]], () => +getComputedStyle(document.querySelector('.wy.n')).opacity);
  s = await state();
  check('cards to the left: again', l > 0.9 && s.n == '৩ / ৬' && !s.open, [l, s]);
  check('cards nothing sticks out', !(await wide(p)), await wide(p));
  for (let i = 0; i < 4; i++) { await p.locator('.card').tap(); await p.waitForTimeout(150); await p.swipe(mid, [mid[0] + 150, mid[1]]); }
  check('cards end with the count', (await state()).score == '৫', await state());
  check('cards were felt', (await p.evaluate(() => felt.length)) >= 6, await p.evaluate(() => felt));
  await p.end('cards');
});

job('sheets', async () => {
  const p = await open('bn/125-words/');
  await p.locator('.tw1 [data-open], [data-open]').first().tap();
  await p.waitForTimeout(350);
  const isOpen = () => p.evaluate(() => !!document.querySelector('dialog[open]')), top = async () => (await p.see('dialog[open]'))?.top;
  const h = await p.see('dialog[open] .sh'), y0 = await top();
  check('sheets a word opens a sheet', h && y0 > 40, [h, y0]);
  const moved = await p.swipe([120, h.y], [120, h.y + 60], () => document.querySelector('dialog[open]').getBoundingClientRect().top);
  check('sheets follow the finger', Math.abs(moved - y0 - 60) < 4, [y0, moved]);
  check('sheets a short pull: it goes back', await isOpen() && Math.abs(await top() - y0) < 2, [y0, await top()]);
  await p.swipe([120, h.y], [120, h.y + 220]);
  check('sheets a long pull closes', !(await isOpen()));
  await p.locator('.tw1 [data-open], [data-open]').first().tap();
  await p.waitForTimeout(350);
  check('sheets open again where they were', await isOpen() && Math.abs(await top() - y0) < 2, [y0, await top()]);
  await p.locator('dialog[open] [data-x]').first().tap();
  await p.waitForTimeout(150);
  check('sheets the cross closes too', !(await isOpen()));
  await p.end('sheets');
});

job('home', async () => {
  const p = await open('bn/');
  const bar = (await p.see('#tb')).top;
  check('home the last lesson is on the first screen', (await p.see('.nx1')).bottom < bar, [await p.see('.nx1'), bar]);
  const tiles = await p.evaluate(bar => { const a = [...document.querySelectorAll('.apps a')].map(x => x.getBoundingClientRect()); return { all: a.length, seen: a.filter(r => r.bottom <= bar).length, small: a.filter(r => r.width < 64 || r.height < 64).length, rows: new Set(a.map(r => Math.round(r.top))).size }; }, bar);
  check('home so are the first tiles', tiles.all == 8 && tiles.seen >= 4 && !tiles.small && tiles.rows == 2, tiles);
  check('home the place in the Qur’an', await p.evaluate(() => document.querySelector('.ph1').href.endsWith('bn/quran/36-ya-sin/#5') || document.querySelector('.ph1').href), 'missing');
  check('home the laptop’s cards are not doubled', !(await p.see('.tdy')) && !!(await p.see('.wk')));
  const row = await p.evaluate(() => { const r = document.querySelector('.books'); r.scrollIntoView({ block: 'center', behavior: 'instant' }); return { more: r.scrollWidth - r.clientWidth, y: r.getBoundingClientRect().top + 130 }; });
  await p.swipe([330, row.y], [90, row.y]);
  check('home the books move sideways, the page does not', row.more > 300 && await p.evaluate(() => document.querySelector('.books').scrollLeft) > 100 && !(await wide(p)), [row, await p.evaluate(() => document.querySelector('.books').scrollLeft), await wide(p)]);
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.locator('.apps a').first().tap();
  await p.waitForTimeout(400);
  check('home a tile opens its page', at(p) == 'bn/sirah/', at(p));
  await p.end('home');
});

/* "what is in this app" on the home page: its numbers and addresses must be true, and a word must bring up its verse */
job('inside', async () => {
  const LAPTOP = { width: 1366 }, NEW = { lb: 1 };
  for (const [who, path, screen, store, start] of [
    ['a new reader', 'bn/', PHONE, NEW, 'bn/alphabet/'], ['a returning reader', 'bn/', PHONE, KNOWN, 'bn/lessons/book-1/lesson-2/'],
    ['in English', '', PHONE, NEW, 'alphabet/'], ['a new reader on a laptop', 'bn/', LAPTOP, NEW, 'bn/alphabet/'], ['a returning reader on a laptop', 'bn/', LAPTOP, KNOWN, 'bn/lessons/book-1/lesson-2/'],
  ]) {
    const p = await visitor(b, { ...screen, store }), say = x => `inside (${who}) ${x}`;
    await p.goto(BASE + path);
    await ready(p);
    if (who == 'a returning reader') {                                          // a phone that knows the app: its tiles stand for this part, so the page is shorter
      check(say('is left out, the tiles stand for it'), await p.evaluate(() => !document.querySelector('.ins') && !!document.querySelector('.apps a')));
      await p.context().close();
      continue;
    }
    await p.locator('.insw').scrollIntoViewIfNeeded();
    await p.waitForTimeout(300);
    const o = await p.evaluate(async () => {
      const { L, TP, SU, DU } = window.DATA, box = document.querySelector('.ins'), at = q => box.querySelector(q).getBoundingClientRect(), a = [...box.querySelectorAll('.insl a')];
      const part = q => [...document.querySelectorAll('main .sec')].findIndex(s => s.querySelector(q));
      return {
        title: box.closest('.sec').querySelector('h2').textContent, links: new Set(a.map(x => x.href)).size, answers: await Promise.all(a.map(x => fetch(x.href).then(r => r.status))),
        text: box.textContent.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/(\d),(\d)/g, '$1$2'), said: +box.querySelector('.insx p').textContent.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''), books: box.querySelectorAll('.shelf i').length, go: box.querySelector('.inse a').href,
        real: [L.length, TP.length, SU.filter(s => !s.k).length - 1, DU.length], verses: new Set([...L.flatMap(l => [...l.q, ...l.v.map(v => v.y)]), ...TP.flatMap(o => [o.y, ...(o.x || [])])].filter(Boolean).map(q => q.r)).size,
        lines: new Set(a.map(x => Math.round(x.getBoundingClientRect().top))).size, beside: at('.insr').left > at('.insq').right - 2, first: part('.ins') < part('.books'), low: a.filter(x => x.offsetHeight < 44).length,
      };
    });
    check(say('is there, before the books'), /এই অ্যাপে কী কী আছে|What is in this app/.test(o.title) && o.first && o.books == 8, o);
    const lines = path ? 10 : 8;                                                 // two more in Bangla: the Sirah section and its library of books
    check(say('each line leads to a page of its own'), o.links == lines && o.answers.every(x => x == 200) && !o.low, o);
    check(say('the numbers are true'), o.real.every(n => new RegExp(`(^|\\D)${n}(\\D|$)`).test(o.text)), [o.real, o.text]);
    check(say('and so is the number of verses'), o.said % 100 == 0 && o.said <= o.verses && o.said > o.verses - 100, [o.said, o.verses]);
    check(say('names the book it follows'), /মদিনা অ্যারাবিক রিডার|Madinah Arabic Reader/.test(o.text));
    check(say('the button goes where this reader begins'), o.go.startsWith(BASE + start), [o.go, start]);
    check(say('fits the screen'), !(await wide(p)) && o.lines == Math.ceil(lines / 2) && (screen == PHONE ? !o.beside : o.beside), [await wide(p), o.lines, o.beside]);
    const tall = [];
    for (const [i, root, ref] of [[1, 'بيت', '106:3'], [2, 'شمس', '91:1'], [3, 'قمر', '55:5'], [0, 'قلم', '96:4']]) {
      const w = p.locator('.insw button').nth(i);
      await (screen == PHONE ? w.tap() : w.click());
      const v = await p.evaluate(() => ({ lit: document.querySelector('#insv b').textContent.replace(/[\u064b-\u0652\u0670]/g, ''), text: document.querySelector('#insv').textContent.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), on: [...document.querySelectorAll('.insw button')].map(x => +(x.getAttribute('aria-pressed') == 'true')).join(''), tall: document.querySelector('.ins').offsetHeight }));
      check(say(`word ${i} shows its verse`), v.lit.includes(root) && v.text.includes(ref) && v.on.indexOf('1') == i && v.on.replace(/0/g, '') == '1', v);
      tall.push(v.tall);
    }
    check(say('nothing jumps from word to word'), Math.max(...tall) - Math.min(...tall) <= 2, tall);
    check(say('error'), !p.problems.length, p.problems);
    await p.context().close();
  }
});

job('menu', async () => {
  const p = await open('bn/lessons/');
  await p.locator('#mb').tap();
  await p.waitForTimeout(300);
  const m = await p.evaluate(() => { const a = [...document.querySelectorAll('#menu .mtl a')], r = a.map(x => x.getBoundingClientRect()); return { tiles: a.length, links: document.querySelectorAll('#menu nav a').length, here: document.querySelector('#menu [aria-current="page"]')?.textContent, small: r.filter(x => x.height < 44 || x.width < 64).length, out: r.filter(x => x.right > innerWidth + 1).length }; });
  check('menu every page is there', m.tiles == 17 && m.links >= 23 && !m.small && !m.out, m);
  check('menu says where you are', m.here == 'লেসন', m);
  const theme = () => p.evaluate(() => document.documentElement.dataset.theme), t0 = await theme();
  await p.locator('#mdk').tap();
  await p.waitForTimeout(150);
  check('menu light and dark', await theme() != t0 && await p.evaluate(() => document.querySelector('#menu').open), [t0, await theme()]);
  await p.locator('#menu .mtl a[href$="bn/quran/prayers/"]').tap();
  await p.waitForTimeout(400);
  check('menu a tile leads to its page and the menu goes away', at(p) == 'bn/quran/prayers/' && !(await p.evaluate(() => document.querySelector('#menu').open)), at(p));
  await p.end('menu');
});

job('books', async () => {
  const p = await open('bn/lessons/');
  const rows = () => p.evaluate(() => [...document.querySelectorAll('.cb')].map(c => c.querySelector('.cl').offsetHeight > 0));
  check('books only the reader’s own is unfolded', (await rows()).join() == 'true,false,false,false,false,false,false,false', await rows());
  await p.locator('.cbt').nth(1).tap();
  await p.waitForTimeout(150);
  check('books a tap unfolds the next one', (await rows()).slice(0, 3).join() == 'true,true,false' && await p.locator('.cbt').nth(1).getAttribute('aria-expanded') == 'true', await rows());
  await p.locator('.cbt').nth(0).tap();
  await p.waitForTimeout(150);
  check('books and folds it', (await rows()).slice(0, 3).join() == 'false,true,false', await rows());
  await p.end('books');
  /* without JavaScript nothing may be hidden for good */
  const c = await b.newContext({ viewport: { width: 393, height: 760 }, javaScriptEnabled: false }), q = await c.newPage();
  await q.goto(BASE + 'bn/lessons/');
  const seen = (await q.locator('.cl li').evaluateAll(x => x.filter(e => e.offsetHeight > 0).length).catch(() => -1));
  check('books without JavaScript every lesson is listed', seen == 123, seen);
  await c.close();
});

job('answers', async () => {
  const p = await open('bn/practice/missing-word/');
  /* first every question with its first option; then the missed ones again, now with what was learnt, so right answers come in a row */
  const right = {};
  const ask = () => p.evaluate(() => (document.querySelector('.op') ? document.querySelector('.ask').textContent + [...document.querySelectorAll('.op')].map(o => o.textContent).join('|') : ''));
  let best = 0, given = 0;
  for (let round = 0; round < 2; round++) {
    let row = 0, q;
    for (let i = 0; i < 12 && (q = await ask()); i++) {
      const before = await p.evaluate(() => ({ felt: felt.length, bar: document.querySelector('.cnt .bar i').getBoundingClientRect().width }));
      await still(p, '.op');
      await p.locator('.op').nth(right[q] ?? 0).tap();
      await p.waitForTimeout(120);
      const o = await p.evaluate(() => ({ ok: !!document.querySelector('.fb.ok'), right: [...document.querySelectorAll('.op')].findIndex(x => x.classList.contains('ok')), row: document.querySelector('.fb .fr1')?.textContent || '', felt: felt.length, last: felt.at(-1) }));
      right[q] = o.right;
      given++;
      row = o.ok ? row + 1 : 0;
      best = Math.max(best, row);
      check('answers in a row are counted', row > 2 ? o.row.includes('পরপর') : !o.row, [row, o]);
      check('answers are felt', o.felt == before.felt + 1 && o.last == (o.ok ? 1 : 3), [before, o]);
      await still(p, '#nx');
      await p.locator('#nx').tap();
      await p.waitForTimeout(450);
      if (await ask()) check('answers the bar grows', await p.evaluate(() => document.querySelector('.cnt .bar i').getBoundingClientRect().width) > before.bar + 5, before);
    }
    if (!round) { if (await p.see('#rm')) await p.locator('#rm').tap(); else break; await p.waitForTimeout(300); }
  }
  check('answers were given, some of them in a row', given > 4 && best > 2, [given, best]);
  /* switched off in the settings */
  await p.locator('#rn').tap();
  await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector('#toast').hidden = true; document.querySelector('#mb').click(); });
  await p.locator('#mset').tap();
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#vib').scrollIntoView({ block: 'center' }));
  await p.locator('#vib').tap();
  await p.waitForTimeout(100);
  const n = await p.evaluate(() => { document.querySelector('dialog[open]').close(); return felt.length; });
  await p.locator('.op').first().tap();
  await p.waitForTimeout(150);
  check('answers no longer felt when that is switched off', await p.see('.fb') && await p.evaluate(() => felt.length) == n && await p.evaluate(() => localStorage.getItem('mdn_vib')) == 'false', [n, await p.evaluate(() => felt)]);
  await p.end('answers');
});

job('five', async () => {
  const p = await open('bn/');
  const state = () => p.evaluate(() => ({ n: document.querySelector('#fv .cnt span')?.textContent, open: !!document.querySelector('#fv .card.open:not(.gone)'), today: document.querySelector('.wk .ring')?.textContent.trim(), score: document.querySelector('#fv .score')?.textContent }));
  await p.evaluate(() => document.querySelector('#fv').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(150);
  check('five cards on the first page', (await state()).n == '১ / ৫' && (await state()).today == '০', await state());
  for (let i = 0; i < 5; i++) {
    await p.locator('#fv .card').tap();
    await p.waitForTimeout(150);
    check('five a tap turns it', (await state()).open, await state());
    const c = await p.see('#fv .card');
    await p.swipe([c.x, c.y], [c.x + (i ? 150 : -150), c.y]);
  }
  check('five the week counts along', (await state()).today == '৫' && (await state()).score == '৪', await state());
  check('five the word that was missed can come again', await p.see('#fa') && (await p.locator('#fe').textContent()) == 'আরও ৫টা', await state());
  await p.locator('#fe').tap();
  await p.waitForTimeout(200);
  check('five more', (await state()).n == '১ / ৫', await state());
  await p.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
  await p.keyboard.press('Space');
  await p.waitForTimeout(400);
  check('five leaves the space bar to the page', !(await state()).open, await state());
  await p.end('five');
});

job('neighbours', async () => {
  /* a sheet with neighbours turns to them with a swipe */
  const p = await open('bn/125-words/'), name = () => p.evaluate(() => document.querySelector('dialog[open] h2')?.textContent);
  await p.locator('[data-open="3"]').first().tap();
  await p.waitForTimeout(350);
  const a = await name(), t = await p.swipe([330, 300], [150, 300], label), c = await name();
  check('neighbours a swipe to the next word', t?.on && t.text == 'পরেরটা' && a && c && a != c, [a, t, c]);
  await p.swipe([100, 300], [300, 300]);
  check('neighbours and back', await name() == a, [a, await name()]);
  await p.evaluate(() => document.querySelector('dialog[open]').close());
  /* the bar at the bottom: the place opens when the reader goes there, not at every step */
  const go = () => p.evaluate(() => document.querySelector('#tb').classList.contains('go'));
  await p.locator('#tb a').nth(1).tap();
  await p.waitForTimeout(350);
  const first = await go();
  await p.evaluate(() => document.querySelector('main .cl a').click());
  await p.waitForTimeout(350);
  check('neighbours the lit place in the bar', first && !(await go()), [first, await go()]);
  await p.end('neighbours');
});

/* a laptop has none of this, and a tablet gets the menu with its tiles */
job('wide', async () => {
  const p = await visitor(b, { store: KNOWN, width: 1366 });
  await p.goto(BASE + 'bn/');
  await ready(p);
  await p.waitForTimeout(300);
  const o = await p.evaluate(() => ['.apps', '.wk', '.ph1', '.hero + .wrap > .inst'].map(q => document.querySelector(q)?.offsetHeight || 0).join() + ' ' + [...document.querySelectorAll('.tdy')].filter(x => x.offsetHeight).length);
  check('wide a laptop shows its own cards', o == '0,0,0,0 3', o);
  await p.goto(BASE + 'bn/lessons/');
  await ready(p);
  check('wide a laptop lists every lesson', await p.evaluate(() => [...document.querySelectorAll('.cl li')].filter(x => x.offsetHeight).length == 123 && ![...document.querySelectorAll('.cbt')].some(x => x.offsetHeight)));
  await p.context().close();
  const t = await visitor(b, { ...PHONE, width: 820, height: 1180, store: KNOWN });
  await t.goto(BASE + 'bn/');
  await ready(t);
  await t.locator('#mb').tap();
  await t.waitForTimeout(300);
  const rows = await t.evaluate(() => [...document.querySelectorAll('#menu .mtl')].map(m => new Set([...m.children].slice(0, 4).map(a => Math.round(a.getBoundingClientRect().top))).size));
  check('wide the menu on a tablet has its tiles in rows', rows.join() == '1,1,1,1', rows);
  await t.context().close();
});

await many(jobs, 4, async () => go => go());
await b.close();
finish('what a finger can do');
