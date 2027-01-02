/* The Sirah section: its pages, the reader with marks and notes, the map, the games and the search.
   Where the complete books are there (books/, see README), their pages are compared with their source too. */
import fs from 'node:fs';
import { BASE, WEB, browser, check, finish, many, ready, visitor, wide } from './help.mjs';

const b = await browser(), S = BASE + 'bn/sirah/';
const here = f => new URL(f, import.meta.url);
const FULL = fs.readdirSync(WEB + '/s').some(f => f.startsWith('full-life'));
const arabic = Object.fromEntries(JSON.parse(fs.readFileSync(here('../vendor/quran/ara-quransimple.json'), 'utf8')).quran.map(v => [`${v.chapter}:${v.verse}`, v.text]));
const page = async (u, o = {}) => {
  const p = await visitor(b, { store: { mode: 'bn', ...(FULL && { srt: 's' }), ...o.store }, width: o.width || 1280, height: o.height || 800, permissions: ['clipboard-read', 'clipboard-write'], ...(o.phone ? { isMobile: true, hasTouch: true } : {}), ...(o.still ? { reducedMotion: 'reduce' } : {}) });
  await p.goto(S + u);
  await ready(p);
  return p;
};
const click = (p, s, n = 0) => p.evaluate(([s, n]) => { const x = document.querySelectorAll(s)[n]; if (!x) throw Error('no ' + s); x.click(); }, [s, n]);
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem('mdn_' + k)), k);
const text = (p, s) => p.$eval(s, x => x.textContent.trim().replace(/\s+/g, ' ')).catch(() => null);
const count = (p, s) => p.$$eval(s, x => x.filter(e => e.getClientRects().length).length);
const end = async (p, name) => { check(name + ' error', !p.problems.length, p.problems); const w = await wide(p); check(name + ' is as wide as the screen', !w, w); await p.context().close(); };
const latin = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
/* select letters from..to of a paragraph, as a finger or a mouse would */
const select = (p, block, from, to, last = block) => p.evaluate(([b1, a, z, b2]) => {
  const at = (el, n) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (n <= w.currentNode.data.length) return [w.currentNode, n]; n -= w.currentNode.data.length; } };
  const E = document.querySelectorAll('#srb [data-b]'), r = document.createRange();
  r.setStart(...at(E[b1], a)); r.setEnd(...at(E[b2], z));
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
}, [block, from, to, last]);
/* what is wrong with the map as it stands: names under a button, cut by the edge or over each other; the chosen place or its words not to be seen */
const messy = p => p.evaluate(() => {
  const box = x => x.getBoundingClientRect(), on = (a, b, n) => a.left < b.right - n && b.left < a.right - n && a.top < b.bottom - n && b.top < a.bottom - n, m = box(document.querySelector('#srm'));
  const over = [...document.querySelectorAll('#srmb button, #srst, #srmb .sr-mn')].filter(x => x.offsetParent).map(box);
  const N = [...document.querySelectorAll('#srm .spt:not(.away) text, #srm .nt text')].filter(t => t.style.display != 'none' && box(t).width && on(box(t), m, 0)).map(t => [t.textContent, box(t), t.hasAttribute('transform')]);
  const bad = N.flatMap(([t, a, turned], i) => [
    over.some(b => on(a, b, 5)) && t + ' lies under a button',
    (a.left < m.left - 1 || a.right > m.right + 1 || a.top < m.top - 6 || a.bottom > m.bottom + 6) && t + ' is cut',
    ...N.slice(i + 1).map(([u, b, v]) => !turned && !v && on(a, b, 7) && `${t} lies over ${u}`),
  ]).filter(Boolean);
  const g = document.querySelector('#srm .spt.on');
  if (g) {
    const d = box(g.querySelector('.dot')), s = document.querySelector('#srst');
    if (d.left < m.left || d.right > m.right || d.top < m.top || d.bottom > m.bottom || over.some(b => on(d, b, 2))) bad.push('the chosen place is hidden');
    if (g.querySelector('text').style.display == 'none') bad.push('the chosen place has no name');
    if (s.offsetParent && innerWidth < 861 && (m.top < 100 || box(s).bottom > innerHeight - 60)) bad.push('map and words do not fit the screen together');
  }
  return bad;
});

const jobs = [
  async () => {                                                                    // the start page
    for (const width of [1280, 390]) {
      const p = await page('', { width });
      const o = await p.evaluate(() => ({ arch: [...document.querySelectorAll('.sr-arc a')].map(a => a.getAttribute('href')), belt: [...document.querySelectorAll('.sr-belt .ar')].map(x => x.textContent), books: document.querySelectorAll('.sr-strip .sr-lb').length, age: document.querySelector('#sra h3').textContent }));
      check(`start (${width}) three doors, and the shelf of six books`, o.arch.length == 3 && o.books == 6, o);
      check(`start (${width}) the book in two languages`, (await p.$$eval('.sr-strip [data-sb="simple"] a, .sr-strip .sr-lb a', A => A.map(a => a.getAttribute('href')))).some(h => h.endsWith('/islam-simplified/0/1/')) && await p.$eval('.sr-strip .sr-lbc img', x => x.scrollIntoView() || x.decode().then(() => x.naturalWidth > 300)));
      check(`start (${width}) the belt is the Qur'an's own text`, o.belt.length == 2 && arabic['33:21'].includes(o.belt[0]) && arabic['9:100'].includes(o.belt[1]), o.belt);
      await p.evaluate(() => { const r = document.querySelector('#srr'); r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); });
      await p.waitForTimeout(400);
      const last = await text(p, '#sra h3');
      await click(p, '#sra [data-srstep="-1"]');
      await p.waitForTimeout(400);
      const before = await text(p, '#sra h3');
      check(`start (${width}) the life year by year`, last && before && last != o.age && before != last, [o.age, last, before]);
      await end(p, `start (${width})`);
    }
  },
  async () => {                                                                    // a book and a chapter
    const p = await page('noble-life/');
    check('book has all its chapters', (await count(p, '.sr-cc')) == 22, await count(p, '.sr-cc'));
    await click(p, '.sr-vh [data-v]', 1);
    await p.waitForTimeout(200);
    check('book as a list has all its parts', (await count(p, '.sr-toc li a')) == 174, await count(p, '.sr-toc li a'));
    await p.goto(S + 'noble-life/5/');
    await ready(p);
    check('chapter has its parts, lessons and people', (await count(p, '.sr-ur')) == 7 && (await count(p, '.ls li')) >= 3 && (await count(p, '.sr-pn')) > 3);
    await end(p, 'book');
  },
  async () => {                                                                    // reading: words, saving, finishing, the quiz of a chapter
    const p = await page('noble-life/5/3/', { store: { srt: 's' } });
    await click(p, '.sr-w');
    await p.waitForTimeout(300);
    check('unit a hard word is explained', (await count(p, '#sheet[open] .sr-wa')) == 1);
    await p.keyboard.press('Escape');
    await click(p, '[data-srsave="life.5.3"]');
    check('unit is saved', (await stored(p, 'srs'))?.includes('life.5.3') && (await p.getAttribute('[data-srsave="life.5.3"]', 'aria-pressed')) == 'true');
    await click(p, '#srsz');
    await p.waitForTimeout(300);
    const s0 = await p.$eval('#srb p', x => parseFloat(getComputedStyle(x).fontSize));
    await p.evaluate(() => { const r = document.querySelector('#srz1'); r.value = 1.4; r.dispatchEvent(new Event('input', { bubbles: true })); });
    const s1 = await p.$eval('#srb p', x => parseFloat(getComputedStyle(x).fontSize));
    check('unit letters grow', s1 > s0 * 1.3 && (await stored(p, 'srz')) == 1.4, [s0, s1]);
    await p.keyboard.press('Escape');
    await click(p, '#srtoc');
    await p.waitForTimeout(300);
    check('unit list of the book', (await count(p, '#sheet[open] details')) == 22 && (await text(p, '#sheet [aria-current]')) == 'ইয়াসরিবের ছয় তরুণ', await text(p, '#sheet [aria-current]'));
    await p.keyboard.press('Escape');
    await click(p, '#srd');
    await p.waitForFunction(() => location.pathname.endsWith('/noble-life/5/4/'));
    check('unit read leads to the next', (await stored(p, 'srd'))?.['life.5.3'], await stored(p, 'srd'));
    await p.keyboard.press('ArrowLeft');
    await p.waitForFunction(() => location.pathname.endsWith('/noble-life/5/3/'));
    check('unit says that it was read', (await p.getAttribute('#srd', 'aria-pressed')) == 'true');
    /* the last part of a chapter: its questions come by themselves */
    await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('mdn_srd')); for (const n of [1, 2, 4, 5, 6]) o['life.5.' + n] = 1; localStorage.setItem('mdn_srd', JSON.stringify(o)); });
    await p.goto(S + 'noble-life/5/7/');
    await ready(p);
    await click(p, '#srd');
    await p.waitForSelector('.sr-qz .ops', { timeout: 6000 });
    const n = +latin((await text(p, '.sr-qz .med, .sr-qz [role="progressbar"] + *')) || '').split('/').pop() || 0;
    for (let i = 0; i < 12 && !(await p.$('.sr-qz .fin')); i++) {
      await click(p, '.sr-qz .ops button:not(:disabled)');
      await p.waitForTimeout(250);
      await p.evaluate(() => document.querySelector('.sr-qz .fb button, .sr-qz #qn')?.click());
      await p.waitForTimeout(250);
    }
    check('chapter quiz comes to its end', !!(await p.$('.sr-qz .fin')), n);
    await end(p, 'unit');
  },
  async () => {                                                                    // marks and notes
    const id = 'life.5.3', p = await page('noble-life/5/3/', { store: { srt: 's' } });
    const T = await p.$$eval('#srb [data-b]', E => E.map(e => e.textContent));
    await select(p, 1, 5, 25);
    await p.waitForSelector('#srsel:not([hidden])');
    await click(p, '#srsel [data-c="2"]');
    let m = await stored(p, 'srm');
    const want = T[1].slice(5, 25).trim();
    check('mark is kept', m?.[id]?.length == 1 && m[id][0][4] == 2 && m[id][0][5] == want, m);
    check('mark is drawn', (await p.$$eval('#srb mark.m2', E => E.map(e => e.textContent).join(''))) == want);
    check('mark leaves the text as it was', (await p.$$eval('#srb [data-b]', E => E.map(e => e.textContent))).join('|') == T.join('|'));
    await select(p, 1, 15, 40);                                                    // one more over its end: they become one
    await p.waitForTimeout(350);
    await click(p, '#srsel [data-c="1"]');
    m = await stored(p, 'srm');
    check('marks that overlap become one', m[id].length == 1 && m[id][0][4] == 1 && m[id][0][5].startsWith(want.slice(0, 8)) && m[id][0][5].length > want.length, m);
    await select(p, 2, 10, 12, 3);                                                 // over two paragraphs, with a note
    await p.waitForTimeout(350);
    await click(p, '#srsel [data-do="note"]');
    await p.waitForTimeout(300);
    await p.fill('#srno', 'আমার কথা <b>');
    await click(p, '#srns');
    m = await stored(p, 'srm');
    check('note over two paragraphs', m[id].length == 3 && m[id].filter(k => k[6] == 'আমার কথা <b>').length == 1, m);
    await p.reload();
    await ready(p);
    check('marks are there after loading again', (await p.$$eval('#srb mark', E => new Set(E.map(e => e.dataset.m)).size)) == 3);
    await click(p, '#srb mark');
    await p.waitForTimeout(100);
    await click(p, '#srsel [data-do="copy"]');
    await p.waitForTimeout(200);
    const c = await p.evaluate(() => navigator.clipboard.readText());
    check('copy says where it is from', c.startsWith('“') && c.includes('মহান জীবন') && /পৃষ্ঠা [০-৯]/.test(c), c);
    await p.goto(S + 'saved/');
    await ready(p);
    check('saved page lists marks and notes', (await count(p, '.sr-mk section > div')) == 3 && (await text(p, '.sr-mk p')) == 'আমার কথা <b>', await text(p, '.sr-mk'));
    await click(p, '.sr-mk section > div:last-of-type > a');
    await p.waitForSelector('#srb mark');
    await p.waitForTimeout(300);
    const y = await p.$eval('#srb [data-b="3"]', x => x.getBoundingClientRect().top);
    check('a mark leads back to its place', y > 60 && y < 420, y);
    await click(p, '#srb mark');
    await p.waitForTimeout(100);
    await click(p, '#srsel [data-do="off"]');
    check('mark is removed', (await stored(p, 'srm'))[id].length == 2);
    await end(p, 'marks');
  },
  async () => {                                                                    // the map
    for (const width of [1280, 390]) {
      const p = await page('map/', { width, phone: width < 700 });
      await p.waitForTimeout(500);
      const box = () => p.$eval('#srm', x => x.getAttribute('viewBox').split(' ').map(Number));
      const names = () => p.$$eval('#srm .spt:not(.away) text', E => E.filter(e => e.style.display != 'none').map(e => e.textContent));
      const N = await names();
      check(`map (${width}) names the large places`, ['মক্কা', 'মদিনা', 'তায়েফ', 'বদর'].every(x => N.includes(x)), N);
      const v0 = await box();
      await click(p, '[data-view="madinah"]');
      await p.waitForTimeout(1200);
      const v1 = await box(), M1 = await names();
      check(`map (${width}) comes close to Madinah`, v1.every(Number.isFinite) && v1[2] < v0[2] / 20 && ['উহুদ', 'কুবা', 'মদিনা'].every(x => M1.includes(x)), [v1, M1]);
      check(`map (${width}) has a finer picture there`, /madinah-day/.test(await p.getAttribute('[data-sheet="madinah"]', 'href')));
      await click(p, '[data-zoom="2"]');
      await p.waitForTimeout(600);
      check(`map (${width}) goes away again`, (await box())[2] > v1[2] * 1.7, await box());
      await click(p, '[data-view="all"]');
      await p.waitForTimeout(900);
      /* a journey, step by step to its end */
      await click(p, '[data-way]', 4);
      await p.waitForTimeout(900);
      const steps = await p.$$eval('.sr-js button', E => E.length);
      let n = 1;
      while (n < 20 && (await p.$('#srst [data-go="1"]'))) { await click(p, '#srst [data-go="1"]'); await p.waitForTimeout(120); n++; }
      await p.waitForTimeout(1500);
      const o = await p.evaluate(() => { const g = [...document.querySelectorAll('#srway .go')], s = document.querySelector('#srm').getBoundingClientRect(), d = document.querySelector('#srm .spt.on .dot').getBoundingClientRect(), b = document.querySelector('#srst').getBoundingClientRect(); return { drawn: g.filter(x => x.matches('.done, .now')).length, all: g.length, read: document.querySelector('#srst a')?.getAttribute('href'), hash: location.hash, seen: d.left > s.left && d.right < s.right && d.top > s.top && d.bottom < b.top + 4 }; });
      check(`map (${width}) a journey to its end`, n == steps && o.drawn == o.all && o.read && o.hash == '#hijrah' && o.seen, [n, steps, o]);
      await click(p, '[data-all]');
      await p.waitForTimeout(700);
      check(`map (${width}) back to the list`, (await count(p, '[data-way]')) == 13 && !(await p.$('#srway path')));
      await click(p, '[data-place="badr"]');
      await p.waitForTimeout(800);
      check(`map (${width}) tells about a place`, (await text(p, '#srmp h2')) == 'বদর' && (await count(p, '#srmp .sr-lk')) >= 2);
      await end(p, `map (${width})`);
    }
  },
  ...[[1280, 800], [820, 1100], [390, 800], [360, 640]].map(([width, height]) => async () => {   // every name on the map can be read, wherever it is moved to
    const p = await page('map/', { width, height, phone: width < 700, still: true }), wrong = [];
    await p.waitForTimeout(500);
    const look = async (...name) => { await p.waitForTimeout(40); const bad = await messy(p); if (bad.length) wrong.push([...name, ...bad].join(', ')); };
    for (const k of ['all', 'hijaz', 'makkah', 'madinah']) { await click(p, `[data-view="${k}"]`); await look(k); }
    let steps = 0;
    for (let i = 0; i < 13; i++) {
      await click(p, '[data-way]', i);
      for (let n = 1; n < 20; n++) {
        await look('way ' + (i + 1), 'step ' + n);
        steps++;
        if (!(await p.$('#srst [data-go="1"]'))) break;
        await click(p, '#srst [data-go="1"]');
      }
      await click(p, '[data-all]');
    }
    const places = await p.$$eval('[data-place]', E => E.map(e => e.dataset.place));
    for (const k of places) { await click(p, `[data-place="${k}"]`); await look(k); }
    check(`map (${width}) went everywhere`, steps > 40 && places.length == 33, [steps, places.length]);
    check(`map (${width}) all names can be read`, !wrong.length, wrong);
    await end(p, `map (${width}) names`);
  }),
  async () => {                                                                    // photos with writing from the Qur'an and from hadith: nothing stands over it
    for (const width of [1280, 820, 390]) {
      const p = await page('photos/', { width, phone: width < 700 }), wrong = [];
      const over = s => p.evaluate(s => [...document.querySelectorAll(s)].flatMap(x => {
        const a = x.querySelector('img').getBoundingClientRect();
        return [...x.closest('header, button, a').querySelectorAll('span, h1, .pp, .row, nav')].map(w => [w.textContent.trim().slice(0, 30), w.getBoundingClientRect()]).filter(([, b]) => b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1).map(([t]) => t);
      }), s);
      wrong.push(...(await over('.sr-ga .sr-ms')));
      const tiles = await count(p, '.sr-ga .sr-ms');
      await p.goto(S);
      await ready(p);
      wrong.push(...(await over('.sr-mos .sr-ms')));
      let covers = 0;
      for (const u of ['noble-life/0/', 'noble-life/21/', 'ar-raheeq/0/', 'ar-raheeq/21/', 'hayatus-sahabah/0/', 'hayatus-sahabah/11/']) {
        await p.goto(S + u);
        await ready(p);
        covers += await count(p, '.sr-by .sr-cv');
        wrong.push(...(await over('.sr-by .sr-cv')));
      }
      check(`written pages (${width}) are there`, tiles == 12 && covers == 6, [tiles, covers]);
      check(`written pages (${width}) have nothing over them`, !wrong.length, wrong);
      await end(p, `written pages (${width})`);
    }
  },
  ...[[1280, 720], [1024, 700], [390, 800]].map(([width, height]) => async () => { // every photo, opened
    const p = await page('photos/', { width, height, phone: width < 700 }), wrong = [];
    await click(p, '#srga button', 0);
    await p.waitForTimeout(300);
    for (let i = 0; i < 130; i++) {
      const o = await p.evaluate(() => {
        const box = s => document.querySelector('#sheet' + s).getBoundingClientRect(), d = box(''), f = box(' .foot2'), t = box(' .sr-px .src'), x = box(' .sr-px'), i = box(' .sr-pi img');
        return { full: d.width >= Math.min(innerWidth, 900), hidden: t.bottom > f.top + 1 && innerWidth > 700, over: innerWidth > 999 ? i.right > x.left + 1 : i.bottom > x.top + 1, small: i.width < 200, k: document.querySelector('#sheet .foot2 span').textContent };
      });
      if (!o.full || o.hidden || o.over || o.small) wrong.push([i, o]);
      if (i < 129) await p.keyboard.press('ArrowRight');
    }
    check(`opened photos (${width}): words below or beside, all to be seen`, !wrong.length, wrong.slice(0, 5));
    check(`opened photos (${width}): went to the last one`, latin(await text(p, '#sheet .foot2 span')) == '130 / 130', await text(p, '#sheet .foot2 span'));
    await end(p, `opened photos (${width})`);
  }),
  async () => {                                                                    // the timeline
    for (const width of [1280, 390]) {
      const p = await page('timeline/', { width });
      const o = await p.evaluate(() => {
        const R = [...document.querySelectorAll('.sr-ev > div, .sr-ey, .sr-era > h2')].map(x => [x.className || x.parentNode.id, x.getBoundingClientRect()]), hit = [];
        R.forEach(([a, r], i) => R.slice(i + 1).forEach(([b, s]) => { if (r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) hit.push(a + '/' + b); }));
        return { n: document.querySelectorAll('.sr-ev').length, hit };
      });
      check(`timeline (${width}) nothing lies over another`, o.n == 42 && !o.hit.length, o);
      await click(p, '#sre [data-v="2"]');
      const era = await count(p, '.sr-ev');
      check(`timeline (${width}) one time alone`, era > 10 && era < 30 && (await count(p, '.sr-era')) == 1, era);
      const at = () => p.$eval('#e26', x => x.getBoundingClientRect().top);
      await p.evaluate(() => { location.hash = '26'; });                          // an address changed by hand on the open page
      await p.waitForTimeout(300);
      const y1 = await at();
      const q = await page('timeline/#26', { width }), y2 = await q.$eval('#e26', x => x.getBoundingClientRect().top);
      await q.context().close();
      const slow = await visitor(b, { store: { mode: 'bn' }, width });               // on a slow line the fonts arrive last, and then everything above gets another height
      await slow.route(/\.woff2$/, async r => { await new Promise(d => setTimeout(d, 900)); await r.continue().catch(() => {}); });
      await slow.goto(S + 'timeline/#26');
      await ready(slow);
      await slow.waitForFunction(() => document.fonts.status == 'loaded' && [...document.fonts].some(f => f.status == 'loaded'));
      await slow.waitForTimeout(100);
      const y3 = await slow.$eval('#e26', x => x.getBoundingClientRect().top);
      await slow.context().close();
      check(`timeline (${width}) opens at an event`, [y1, y2, y3].every(y => y > 40 && y < 300), [y1, y2, y3]);
      await end(p, `timeline (${width})`);
    }
  },
  async () => {                                                                    // people, photos, words, verses
    const p = await page('people/');
    check('people are all there', (await count(p, '.sr-pc1')) == 60);
    await click(p, '.sr-kd button', 5);
    const some = await count(p, '.sr-pc1');
    check('people of one kind', some > 3 && some < 40, some);
    await p.goto(S + 'people/umar/');
    await ready(p);
    check('person has all three books', (await count(p, '.sr-wh')) == 3 && (await count(p, '.sr-wh .sr-lk')) >= 20, await count(p, '.sr-wh .sr-lk'));
    await p.goto(S + 'photos/');
    await ready(p);
    check('photos are all there', (await count(p, '#srga button')) == 130);
    await click(p, '#srga button', 3);
    await p.waitForTimeout(300);
    const t1 = await text(p, '#sheet h2');
    await click(p, '#sheet .foot2 button', 1);
    await p.waitForTimeout(200);
    const o = await p.evaluate(() => ({ t: document.querySelector('#sheet h2').textContent, by: document.querySelector('#sheet .src').textContent, a: [...document.querySelectorAll('#sheet .src a')].pop().href, img: document.querySelector('#sheet img').src }));
    check('photo is shown with author, licence and source', t1 && o.t != t1 && /ছবি: .+, লাইসেন্স: .+/.test(o.by) && o.a.startsWith('https://commons.wikimedia.org/wiki/File:'), o);
    await p.keyboard.press('ArrowLeft');
    await p.waitForTimeout(100);
    check('the arrow keys turn the photos', (await text(p, '#sheet h2')) == t1, t1);
    await p.keyboard.press('Escape');
    await p.goto(S + 'about/');
    await ready(p);
    const L = await p.$$eval('.sr-crd li', E => E.map(e => [e.textContent, ...[...e.querySelectorAll('a')].map(a => a.href)]));
    const wrong = L.filter(([t, ...a]) => !a.at(-1).startsWith('https://commons.wikimedia.org/wiki/File:') || (/Public domain/.test(t) ? a.length != 1 : a.length != 2 || !/^https:\/\/creativecommons\.org\/(licenses\/by(-sa)?\/\d\.\d\/(igo\/)?|publicdomain\/zero\/1\.0\/)$/.test(a[0])));
    check('every photo has its licence and its source', L.length == 130 && !wrong.length, [L.length, wrong]);
    await p.goto(S + 'words/');
    await ready(p);
    await p.fill('.sr-sf input', 'হিজরত');
    await p.waitForTimeout(200);
    const w = await count(p, '.sr-wd');
    check('words can be searched', w > 0 && w < 12, w);
    await p.goto(S + 'verses/');
    await ready(p);
    await click(p, '.sr-vs summary', 1);
    await click(p, '.sr-vs details[open] [data-cite]');
    await p.waitForTimeout(700);
    check('verse opens from the list', (await count(p, 'dialog[open] .ar')) > 0);
    await end(p, 'people and photos');
  },
  async () => {                                                                    // the games
    const p = await page('games/order/'), T = JSON.parse(fs.readFileSync(here('../build/out/sirah/index.json'), 'utf8')).time;
    for (const slip of [0, 1]) {
      const order = await p.$$eval('.sr-op [data-i]', E => E.map(x => +x.dataset.i).sort((a, b) => a - b));
      check('order never asks two events of one year', order.every((x, i) => !i || T[x][1] != T[order[i - 1]][1] || T[x][0] != T[order[i - 1]][0]), order.map(i => T[i][3]));
      if (slip) await click(p, `.sr-op [data-i="${order[4]}"]`);
      for (const i of order) { await click(p, `.sr-op [data-i="${i}"]`); await p.waitForTimeout(60); }
      const s = await text(p, '.sr-fn .score');
      check('order counts slips', s == (slip ? '৪/৫' : '৫/৫'), s);
      await click(p, '#srag');
      await p.waitForTimeout(100);
    }
    for (const g of ['who', 'quiz']) {
      await p.goto(S + `games/${g}/`);
      await ready(p);
      await p.waitForSelector('#srgm .ops');
      let n = 0;
      while (n < 14 && !(await p.$('#srgm .fin'))) {
        const o = await p.$$eval('#srgm .ops button', E => E.map(e => e.textContent.trim()));
        check(`${g} answers differ`, new Set(o).size == o.length && o.length > 1, o);
        await click(p, '#srgm .ops button');
        await p.waitForTimeout(120);
        await p.evaluate(() => document.querySelector('#srgm .fb button')?.click());
        await p.waitForTimeout(120);
        n++;
      }
      check(`${g} comes to its end`, !!(await p.$('#srgm .fin')) && n >= 8, n);
    }
    for (const width of [1280, 390]) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto(S + 'games/where/');
      await p.reload();
      await ready(p);
      await p.waitForSelector('#srm');
      await p.waitForTimeout(400);
      const K = JSON.parse(fs.readFileSync(here('../build/out/sirah/index.json'), 'utf8')).place;
      for (let i = 0; i < 7; i++) {
        await p.waitForTimeout(650);
        const k = await p.evaluate(P => { const t = document.querySelector('#srwq b').textContent; return Object.keys(P).find(k => P[k] == t); }, Object.fromEntries(Object.entries(K).map(([k, v]) => [k, v[0]])));
        await p.evaluate(() => document.querySelector('.sr-gq').scrollIntoView({ block: 'center' }));
        const d = await p.$eval(`#srm .spt[data-pl="${k}"] .dot`, x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        await p.mouse.click(...d);
        await p.waitForTimeout(80);
        await click(p, '#srnx');
      }
      const s = await text(p, '.sr-fn .score');
      check(`where (${width}) every place can be found`, s == '৭/৭', s);
    }
    await end(p, 'games');
  },
  async () => {                                                                    // the search
    const p = await page('search/');
    await p.fill('#srq', 'হিজরত');
    await p.waitForSelector('#srr2 .sr-rt a');
    const o = await p.evaluate(() => ({ kinds: [...document.querySelectorAll('#srr1 h2')].map(x => x.firstChild.data), found: document.querySelectorAll('#srr2 a').length, lit: document.querySelectorAll('#srr2 mark').length, to: document.querySelector('#srr2 a').getAttribute('href') }));
    check('search finds events, places and texts', ['অধ্যায়', 'লেখা', 'ঘটনা'].every(k => o.kinds.includes(k)) && o.found > 10 && o.lit > 10, o);
    await click(p, '#srr2 a');
    await p.waitForSelector('#srb');
    await p.waitForTimeout(300);
    check('search leads to the paragraph', await p.evaluate(() => { const y = document.querySelector(`#srb [data-b="${location.hash.slice(2)}"]`)?.getBoundingClientRect().top; return y > 40 && y < 600; }), await p.evaluate(() => location.href));
    await p.goBack();
    await p.waitForSelector('#srq');
    check('search remembers what was asked', (await p.inputValue('#srq')) == 'হিজরত');
    await p.fill('#srq', 'ওমর');
    await p.waitForTimeout(100);
    check('search finds people', (await text(p, '#srr1 h2'))?.startsWith('মানুষ'));
    await p.fill('#srq', 'কখগঘঙচছ');
    await p.waitForTimeout(700);
    check('search says when nothing is found', (await count(p, '#srr2 .emp')) == 1);
    await end(p, 'search');
  },
  async () => {                                                                    // what the reader did goes along to another device
    const day = Math.round(Date.now() / 864e5), o = await page('noble-life/5/3/', { store: { srt: 's' } });
    const mark = ['s', 1, 5, 25, 2, await o.$eval('#srb [data-b="1"]', x => x.textContent.slice(5, 25)), 'আমার নোট'];
    await o.context().close();
    const mine = { srd: { 'life.5.3': day, 'sahaba.11.2': day }, srs: ['raheeq.7.3'], srm: { 'life.5.3': [mark] }, srp: { r: 'life.5.3', t: 'ইয়াসরিবের ছয় তরুণ' }, srz: 1.2, srt: 's' };
    const p = await page('../progress/', { store: mine });
    check('progress page counts the parts read', /১\/১৭৪/.test(await text(p, 'main')) && /১\/২১৯/.test(await text(p, 'main')));
    await click(p, '#cy');
    await p.waitForTimeout(150);
    const code = JSON.parse(await p.evaluate(() => navigator.clipboard.readText()));
    await end(p, 'progress');
    const q = await page('../progress/');
    Object.assign(code.srd, { 'nobook.1.1': 3, 'life.2.1': 'x' });                  // what has no right form is left out
    code.srs.push(7);
    code.srm['life.5.4'] = [['s', 1, 9, 2, 2, 'x', '']];
    await q.fill('#pt', JSON.stringify(code));
    await click(q, '#pg');
    await q.waitForTimeout(150);
    const got = Object.fromEntries(await Promise.all(Object.keys(mine).map(async k => [k, await stored(q, k)])));
    check('a code brings the section over', JSON.stringify(got) == JSON.stringify({ ...mine, srm: { ...mine.srm, 'life.5.4': [] } }), got);
    await q.goto(S + 'noble-life/5/3/');
    await ready(q);
    check('marks and parts read are there again', (await count(q, '#srb mark.m2')) > 0 && (await q.getAttribute('#srd', 'aria-pressed')) == 'true');
    await end(q, 'progress on another device');
  },
  async () => {                                                                    // the section comes when it is wanted, and says so when it cannot
    const p = await visitor(b, { store: { mode: 'bn' } }), got = [];
    p.on('request', r => /\/(s|js|css)\/.*(sirah|index|life)/.test(r.url()) && got.push(r.url()));
    await p.goto(BASE + 'bn/');
    await ready(p);
    await p.waitForTimeout(300);
    check('home does not fetch the section', !got.length, got);
    let stop = true;
    await p.route(/js\/sirah/, r => (stop ? r.abort() : r.continue()));
    await click(p, '.top nav a[href$="/sirah/"], header a[href$="/sirah/"]');
    await p.waitForSelector('#sr0', { timeout: 6000 }).catch(() => {});
    check('section says that it needs the internet', !!(await p.$('#sr0')), await p.evaluate(() => location.href));
    stop = false;
    if (await p.$('#sr0')) await click(p, '#sr0');
    await p.waitForSelector('.sr-arc', { timeout: 6000 }).catch(() => {});
    check('section comes on the second try', !!(await p.$('.sr-arc')));
    await click(p, '.sr-arc a');
    await p.waitForSelector('.sr-ccs');
    await p.goBack();
    await p.waitForSelector('.sr-arc');
    check('section and back', new URL(p.url()).pathname.endsWith('/bn/sirah/'));
    p.problems = p.problems.filter(x => !/Failed to load/.test(x));
    await end(p, 'section');
    const q = await visitor(b, { store: { mode: 'en' } });
    await q.goto(BASE);
    await ready(q);
    check('section is not offered in English', !(await q.$('a[href*="sirah"]')));
    await q.context().close();
  },
];
/* ---- the books in two languages: content/sirah/NAME.txt is their source */
const inTwo = name => {
  const P = {};
  let c, n, L;
  for (const l of fs.readFileSync(here(`../content/sirah/${name}.txt`), 'utf8').split('\n')) {
    const k = l.split(' ', 1)[0], x = l.slice(k.length + 1);
    if (k == '==') { c = +x.split(' | ')[0]; n = 0; } else if (k == '--') P[`${c}/${++n}`] = L = { bn: [], en: [] };
    else if (k.length == 1 && 'pbgrd'.includes(k)) L.bn.push(x);
    else if (k == 'e') L.en.push(x);
    else if (k == 'h' || k == 'w') { const [a, b] = x.split(' | '); L.bn.push(a); L.en.push(b); }
  }
  return P;
};
for (const [name, dir, parts] of [['simple', 'islam-simplified', ['0/1', '0/4', '2/4', '3/3', '6/3', '8/2', '9/2', '10/4', '11/5', '12/3', '12/8']]]) {
  const T = inTwo(name), squeeze = s => s.normalize('NFC').replace(/\s+/g, '');
  jobs.push(async () => {                                                          // every word of the source, in its order, in both languages
    for (const u of parts) {
      const p = await page(`${dir}/${u}/`, { width: u == '2/4' || u == '9/2' ? 390 : 1280, store: { srl: 'two' } });
      await p.waitForSelector('#srt[data-lg="two"]');
      for (const l of ['bn', 'en']) {
        const a = squeeze(await p.$$eval('#srb [data-b]', (E, en) => E.filter(x => (x.lang == 'en') == en).map(x => { const c = x.cloneNode(true); c.querySelectorAll('.sr-pg').forEach(y => y.remove()); return c.textContent; }).join(' '), l == 'en'));
        let i = 0;
        const lost = T[u][l].map(squeeze).filter(w => { const j = a.indexOf(w, i); if (j >= 0) i = j + w.length; return j < 0; });
        check(`${name} ${u} ${l} is there word for word`, T[u][l].length && !lost.length, [T[u][l].length, lost.slice(0, 3)]);
      }
      const o = await p.evaluate(() => ({
        cut: [...document.querySelectorAll('.sf *')].filter(x => !x.closest('svg') && getComputedStyle(x).display != 'inline' && x.scrollWidth > x.clientWidth + 2).map(x => x.textContent.slice(0, 40)),
        side: innerWidth < 861 || [...document.querySelectorAll('.sr-rw.p')].every(r => { const [a, b] = r.querySelectorAll(':scope > [data-b]'); return !b || Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) < 30; }),
      }));
      check(`${name} ${u} diagrams fit, languages side by side`, !o.cut.length && o.side, o);
      await end(p, `${name} ${u}`);
    }
  });
  jobs.push(async () => {                                                          // one language, the other, both; what a tap opens
    for (const width of [1280, 390]) {
      const p = await page(`${dir}/2/3/`, { width, still: true }), at = `${name} (${width})`;
      check(`${at} opens in Bangla`, (await p.getAttribute('#srt', 'data-lg')) == 'bn' && !(await p.$('#srb [lang="en"][data-b]')));
      await click(p, '#srb .sr-rw.p p[data-b]', 1);
      const en = await text(p, '#srb .sr-ei');
      check(`${at} a paragraph shows its English`, squeeze(en || '') == squeeze(T['2/3'].en[1]), en);
      await click(p, '#srb .sr-rw.p p[data-b]', 1);
      check(`${at} and hides it again`, !(await p.$('#srb .sr-ei')));
      const y = k => p.evaluate(k => document.querySelector(`#srb [data-b="${k}"]`).getBoundingClientRect().top, k), k = await p.$eval('#srb .sr-rw.d [data-b]', x => +x.dataset.b);
      await p.evaluate(k => scrollBy(0, document.querySelector(`#srb [data-b="${k}"]`).getBoundingClientRect().top - 160), k);
      const a = await y(k);
      await click(p, '#srlg [data-v="two"]');
      const b1 = await y(k);
      await click(p, '#srlg [data-v="en"]');
      const c = await y(10000 + k);
      check(`${at} another language, the same place`, Math.abs(a - b1) < 3 && Math.abs(a - c) < 3, [a, b1, c]);
      check(`${at} the choice is kept`, (await stored(p, 'srl')) == 'en');
      await select(p, 2, 4, 40);
      await p.waitForTimeout(350);
      await click(p, '#srsel [data-c="1"]');
      await select(p, 3, 4, 40);
      await p.waitForTimeout(350);
      await click(p, '#srsel [data-do="copy"]');
      await p.waitForTimeout(200);
      const t = await p.evaluate(() => navigator.clipboard.readText());
      check(`${at} English copy names the book and its page`, /\(Islam Simplified, .+, p\. \d+\)$/.test(t), t);
      await p.goto(S + 'saved/');
      await ready(p);
      const L = await p.$$eval('main a[href*="islam-simplified/2/3"]', A => A.map(x => x.getAttribute('href')));
      check(`${at} the marked English is among what was saved`, L.some(h => /#f100\d\d$/.test(h)), L);
      await end(p, at);
    }
  });
  jobs.push(async () => {                                                          // its pictures, its verses, and finding a word of it
    const p = await page(`${dir}/1/1/`, { still: true });
    check(`${name} diagrams are drawn in Bangla`, (await count(p, '.sr-fg .sf')) == 4 && !(await p.$('.sr-fg img')));
    for (let i = 0; i < 4; i++) {
      await click(p, '[data-srpic]', i);
      await p.waitForSelector('#sheet[open] .sr-pi img');
      check(`${name} picture ${i} of the book opens`, await p.$eval('#sheet .sr-pi img', x => x.decode().then(() => x.naturalWidth == x.width || x.naturalWidth > 200, () => false)));
      await p.keyboard.press('Escape');
      await p.waitForSelector('#sheet[open]', { state: 'detached' }).catch(() => {});
    }
    await click(p, '.sf-ri ol [data-ring="3"]');
    check(`${name} a ring and its name light up together`, (await count(p, '.sf-ri .on')) == 2);
    await p.goto(S + `${dir}/6/3/`);
    await ready(p);
    await click(p, '#srb .sr-rf [data-cite]');
    await p.waitForSelector('#sheet[open] .ar');
    check(`${name} a verse opens whole`, (await text(p, '#sheet')).includes('১৩:১৬'), await text(p, '#sheet'));
    await p.goto(S + 'search/');
    await ready(p);
    for (const [q, h] of [['অনেকটা লক্ষ্য না জেনে একটা টিভি', /\/1\/1\/#f\d{1,3}$/], ['making a TV program without knowing', /\/1\/1\/#f100\d\d$/]]) {
      await p.fill('#srq', q);
      await p.waitForSelector('#srr2 a[href*="islam-simplified/1/1"]', { timeout: 20000, state: 'attached' }).catch(() => {});
      const L = await p.$$eval('#srr2 a', A => A.map(x => x.getAttribute('href')));
      check(`${name} search finds “${q}”`, L.some(x => h.test(x)), L.slice(0, 5));
    }
    await end(p, `${name} pictures and search`);
  });
}
if (FULL) {
  const book = k => JSON.parse(fs.readFileSync(here(`../books/${k}.json`), 'utf8'));
  const squeeze = s => s.normalize('NFC').replace(/\s+/g, '');
  /* what the page must show of a part: every word of the source, in its order */
  const words = (k, x) => {
    const [B] = k == 'sahaba' ? x : [x], out = [];
    let notes = [];
    for (const y of B) {
      if (y[0] == 'n') { notes.push(y[1]); continue; }
      out.push(...notes); notes = [];
      if (y[0] == '#' || y[0] == 'i' || y[0] == 'a' || y[0] == 'c') continue;
      const bn = y[0] == 'v' ? y[4] : y[3];
      out.push(bn ? bn.join(' ') : y[1].replace(/\{\d+\}|\[\d\.\d+\]/g, ''));
    }
    return squeeze(out.concat(notes).join(' '));
  };
  const shown = p => p.evaluate(() => { const c = document.querySelector('#srb').cloneNode(true); c.querySelectorAll('.sr-pg, .sr-hi, summary, .sr-qa, .sr-fp, cite, .sr-ei').forEach(x => x.remove()); return c.textContent.normalize('NFC').replace(/\s+/g, ''); });
  for (const [k, dir, U] of [['life', 'noble-life', ['1.2', '5.3', '9.1', '13.4', '21.1']], ['raheeq', 'ar-raheeq', ['0.1', '3.1', '7.3', '12.2', '20.1']], ['sahaba', 'hayatus-sahabah', ['1.3', '3.9', '6.20', '10.3', '11.20']]])
    jobs.push(async () => {
      const B = book(k);
      for (const u of U.filter(u => B[u])) {
        const p = await page(`${dir}/${u.replace('.', '/')}/`, { store: { srt: 'f' } });
        await p.waitForSelector('#srt[data-how="f"]');
        const a = await shown(p), w = words(k, B[u]);
        let i = 0;
        while (i < w.length && a[i] == w[i]) i++;
        check(`${k} ${u} is the book word for word`, a == w, [i, a.length, w.length, a.slice(i - 20, i + 60), w.slice(i - 20, i + 60)]);
        await end(p, `${k} ${u}`);
      }
    });
  jobs.push(async () => {                                                          // the book opens first; the switch between it and our short words
    const p = await page('noble-life/1/2/', { store: { srt: '' } });
    await p.waitForSelector('#srt[data-how="f"]');
    await click(p, '.sr-s');
    const en = await text(p, '.sr-ei');
    check('sentence shows its English', /[A-Za-z]{3}/.test(en || ''), en);
    await click(p, '.sr-s');
    check('and hides it again', !(await p.$('.sr-ei')));
    await select(p, 2, 4, 30);
    await p.waitForTimeout(350);
    await click(p, '#srsel [data-do="copy"]');
    await p.waitForTimeout(200);
    const c = await p.evaluate(() => navigator.clipboard.readText());
    check('book copy has the printed page', /Noble Life.*পৃষ্ঠা [০-৯]+\)$/s.test(c), c);
    await click(p, '#srhow [data-v="s"]');
    await p.waitForSelector('#srt[data-how="s"]');
    const f = book('raheeq')['7.3'].findIndex((x, i) => i > 9 && x[0] == 'p');
    await p.goto(S + 'ar-raheeq/7/3/#f' + f);
    await ready(p);
    await p.waitForTimeout(500);
    check('an address inside the book opens there', (await p.getAttribute('#srt', 'data-how')) == 'f' && await p.evaluate(f => { const y = document.querySelector(`#srb [data-b="${f}"]`).getBoundingClientRect().top; return y > 40 && y < 400; }, f));
    await p.goto(S + 'search/');
    await ready(p);
    await p.fill('#srq', book('raheeq')['7.3'].find(x => x[0] == 'p')[1].split(' ').slice(2, 6).join(' '));
    await p.waitForSelector('#srfq');
    await click(p, '#srfq');
    await p.waitForSelector('#srr3:not([aria-busy]) #srfl', { timeout: 20000, state: 'attached' });
    check('search inside the complete books', (await p.$$eval('#srfl a', E => E.map(e => e.getAttribute('href')))).some(x => x.includes('/ar-raheeq/7/3/')), await p.inputValue('#srq'));
    await end(p, 'complete book');
  });
}
jobs.push(async () => {                                                            // Dr. Tareq Al-Suwaidan's collection, and his lectures, a page of their own
  for (const width of [1280, 390]) {
    const p = await page('tareq-al-suwaidan/', { width }), at = `collection (${width})`;
    const o = await p.evaluate(() => ({ works: document.querySelectorAll('.sr-b2').length, toc: document.querySelectorAll('.sr-toc li a').length, civ: [...document.querySelectorAll('a')].filter(a => a.getAttribute('href')?.includes('books/islamic-civilization.html')).length, h1: document.querySelector('h1')?.textContent }));
    check(`${at} both works, and the contents of the lectures`, o.works == 2 && o.toc == 18 && o.civ > 20 && /তারেক/.test(o.h1), o);
    await click(p, '.sr-b2[data-sb="civ"] .btn.g');
    await p.waitForURL(/books\/islamic-civilization\.html#ch1$/);
    await p.waitForLoadState('load');
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ title: document.title, home: document.querySelector('#home')?.href, parts: document.querySelectorAll('article').length, y: document.querySelector('#ch1').getBoundingClientRect().top }));
    check(`${at} the lectures open at their first chapter, with the way back`, /ইসলামী সভ্যতা/.test(r.title) && r.home?.endsWith('/bn/sirah/tareq-al-suwaidan/') && r.parts >= 19 && r.y >= 0 && r.y < 300, r);
    await end(p, at);
  }
});
jobs.push(async () => {                                                            // Shaykh Salih Al-Munajjid's collection, and Khuluqun Azim, a page of its own
  for (const width of [1280, 390]) {
    const p = await page('saleh-al-munajjid/', { width }), at = `Khuluqun Azim (${width})`;
    const o = await p.evaluate(() => ({ works: document.querySelectorAll('.sr-b2').length, toc: document.querySelectorAll('.sr-toc li a').length, book: [...document.querySelectorAll('a')].filter(a => a.getAttribute('href')?.includes('books/khuluqun-azim.html')).length, h1: document.querySelector('h1')?.textContent }));
    o.cover = await p.$eval('.sr-kq img', x => x.decode().then(() => x.naturalWidth)).catch(e => e.message);
    check(`${at} the book, its cover and its contents`, o.works == 1 && o.toc == 19 && o.book > 20 && o.cover > 400 && /মুনাজ্জিদ/.test(o.h1), o);
    await click(p, '.sr-b2[data-sb="khq"] .btn.g');
    await p.waitForURL(/books\/khuluqun-azim\.html#c1$/);
    await p.waitForLoadState('load');
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ title: document.title, home: document.querySelector('#home')?.href, parts: document.querySelectorAll('section.part').length, notes: document.querySelectorAll('aside.notes li').length, y: document.querySelector('#c1').getBoundingClientRect().top, wide: document.documentElement.scrollWidth - innerWidth }));
    check(`${at} the book opens at its first chapter, with the way back`, /খুলুকুন আজিম/.test(r.title) && r.home?.endsWith('/bn/sirah/saleh-al-munajjid/') && r.parts >= 20 && r.notes == 1132 && r.y >= 0 && r.y < 300 && r.wide <= 1, r);
    await p.click('a.fn[data-n="1"]');
    const n = await p.evaluate(() => ({ open: !document.querySelector('#note').hidden, text: document.querySelector('#notebody').textContent.length, y: scrollY }));
    await p.keyboard.press('Escape');
    check(`${at} a footnote opens in its panel and closes`, n.open && n.text > 10 && await p.evaluate(() => document.querySelector('#note').hidden), n);
    await p.fill('#pageno', '৩০০');
    await p.press('#pageno', 'Enter');
    await p.waitForTimeout(400);
    const g = await p.evaluate(() => ({ hash: location.hash, y: document.querySelector('#pg300')?.getBoundingClientRect().top, h: innerHeight }));
    check(`${at} a printed page can be opened by its number`, g.hash == '#pg300' && g.y > 0 && g.y < g.h, g);
    if (width < 900) {
      await p.click('#menu');
      const d = await p.evaluate(() => { const n = document.querySelector('#side'); n.scrollTop = 900; return { h: n.clientHeight, all: n.scrollHeight, top: n.scrollTop, vh: innerHeight }; });
      check(`${at} the contents scroll inside their drawer`, d.h < d.vh && d.all > d.h && d.top > 0, d);
      await p.keyboard.press('Escape');
    }
    const t = await p.evaluate(() => { for (let y = 200; y < innerHeight - 200; y += 30) { const e = document.elementFromPoint(innerWidth / 2, y); if (e?.closest('p[data-i]') && !e.closest('a,.pg')) return [innerWidth / 2, y]; } return null; });
    const under = t && await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-i]')?.dataset.i, t);
    if (t) await p.mouse.click(...t);
    await p.waitForTimeout(150);
    const k = await p.evaluate(() => ({ open: !document.querySelector('#tools').hidden, buttons: document.querySelectorAll('#tools button').length, sel: document.querySelector('[data-i].sel')?.dataset.i }));
    check(`${at} a tap on a paragraph offers to keep, copy or share it`, t && k.open && k.buttons == 4 && k.sel == under, [t, under, k]);
    await end(p, at);
  }
});
jobs.push(async () => {                                                            // the library: every book on one shelf, and the ones being read on top
  for (const width of [1280, 390]) {
    const p = await page('library/', { width, store: {} }), at = `library (${width})`;
    const o = await p.evaluate(() => ({ books: document.querySelectorAll('#srlib .sr-lb').length, now: document.querySelectorAll('.sr-lib:not(#srlib) .sr-lb').length, kinds: document.querySelectorAll('[data-srkind]').length, h1: document.querySelector('h1')?.textContent }));
    check(`${at} every book, and nothing yet being read`, o.books == 6 && o.now == 0 && o.kinds == 5 && /লাইব্রেরি/.test(o.h1), o);
    await click(p, '[data-srkind="আখলাক"]');
    check(`${at} one kind of book at a time`, await count(p, '#srlib .sr-lb') == 1, await count(p, '#srlib .sr-lb'));
    await p.evaluate(() => { localStorage.setItem('khq-at', JSON.stringify({ i: 40 })); localStorage.setItem('khq-read', JSON.stringify({ 'c1-1': 1, 'c1-2': 0.5 })); });
    await p.reload();
    await ready(p);
    const r = await p.evaluate(() => ({ now: [...document.querySelectorAll('.sr-lib:not(#srlib) .sr-lb')].map(x => x.dataset.sb), go: document.querySelector('.sr-lib:not(#srlib) .btn')?.getAttribute('href') }));
    check(`${at} the book being read comes first, and opens where the reader stopped`, r.now.join() == 'khq' && r.go?.endsWith('books/khuluqun-azim.html#b40'), r);
    await end(p, at);
  }
});
jobs.push(async () => {                                                            // topics through all the books, and the way to them from a part and from the two books of their own
  for (const width of [1280, 390]) {
    const p = await page('topics/', { width }), at = `topics (${width})`;
    const o = await p.evaluate(() => ({ topics: document.querySelectorAll('.sr-tps a').length, first: document.querySelector('.sr-tps a')?.getAttribute('href') }));
    check(`${at} every topic, each to open`, o.topics > 40 && /#salah$/.test(o.first), o);
    await p.goto(S + 'topics/#neighbours');
    await ready(p);
    const t = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, books: [...document.querySelectorAll('.sr-tpb .sr-bx')].map(x => x.dataset.sb), khq: [...document.querySelectorAll('.sr-tpb [data-sb="khq"] a')].map(a => a.getAttribute('href')) }));
    check(`${at} one topic, in the books that speak of it`, /প্রতিবেশী/.test(t.h1) && t.books.length >= 4 && t.books.includes('khq') && t.khq.length && t.khq.every(h => /books\/khuluqun-azim\.html#(h\d+|c\d+-\d+)$/.test(h)), t);
    await end(p, at);
  }
  const p = await page('noble-life/5/3/'), at = 'a part names its topics';
  const u = await p.evaluate(() => ({ chips: [...document.querySelectorAll('.sr-tpx .chips a')].map(a => a.getAttribute('href')), rows: document.querySelectorAll('.sr-tpx .sr-lk').length }));
  check(`${at}, and the same topics in other books`, u.chips.length && u.chips.every(h => /\/topics\/#\w+$/.test(h)) && u.rows > 0, u);
  await p.goto(S.replace(/bn\/sirah\/$/, '') + 'books/khuluqun-azim.html');
  const r = await p.evaluate(() => [...document.querySelectorAll('div.tpx a')].map(a => a.getAttribute('href')));
  check('the book of its own leads to the same topic in the other books', r.length > 30 && r.every(h => h.startsWith('../bn/sirah/topics/#')), r.length);
  await end(p, at);
});
await many(jobs, +process.env.WIDE || 4, () => job => job().catch(e => check('sirah a check stopped', false, e.stack.split('\n').slice(0, 3).join(' '))));
await b.close();
finish('sirah');
