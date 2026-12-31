/* Everything around the pages: menus, search, settings, languages, addresses, going back, progress kept from the old site. */
import { serve } from '../build/serve.mjs';
import { BASE, WEB, browser, check, finish, many, read, ready, visitor } from './help.mjs';

const b = await browser();
const click = (p, s) => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw Error('no ' + s); x.click(); }, s);
const saved = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem('mdn_' + k)), k);
const at = p => p.url().slice(BASE.length);
const jobs = [];

jobs.push(async () => {                                                            // links inside the site do not load the page again
  const p = await visitor(b, { store: { mode: 'en' } });
  await p.goto(BASE);
  await ready(p);
  await p.evaluate(() => { window.still = 1; });
  for (const [sel, to, text] of [['#nv a[href*="lessons/"]', 'lessons/', 'Arabic course'], ['a[href*="lessons/book-2/"]', 'lessons/book-2/', 'Book 2'], ['a[href*="book-2/lesson-3/"]', 'lessons/book-2/lesson-3/', ''], ['.steps [data-st="r"]', 'lessons/book-2/lesson-3/#rules', '']]) {
    await click(p, sel);
    await p.waitForTimeout(120);
    check('link to ' + to, at(p) == to && await p.evaluate(() => window.still == 1), at(p));
    check('title of ' + to, (await p.title()).includes(text), await p.title());
  }
  check('the rules are open', await p.evaluate(() => document.querySelector('#rules').classList.contains('on') && document.querySelector('.steps [aria-current]')?.dataset.st == 'r'));
  await p.goBack(); await p.goBack();
  await p.waitForTimeout(200);
  check('back', at(p) == 'lessons/book-2/' && await p.evaluate(() => window.still == 1 && !!document.querySelector('main h1')), at(p));
  await p.goForward();
  await p.waitForTimeout(150);
  check('forward', at(p) == 'lessons/book-2/lesson-3/', at(p));
  /* back to a long page returns to the same place */
  await p.goto(BASE + 'lessons/');
  await ready(p);
  await p.evaluate(() => scrollTo(0, 700));
  await p.waitForTimeout(150);
  await click(p, 'main a[href*="lessons/book-6/"]');
  await p.waitForTimeout(200);
  check('a new page opens at the top', await p.evaluate(() => scrollY) == 0);
  await p.goBack();
  await p.waitForFunction(() => document.title.includes('Arabic course'));
  const y = await p.evaluate(() => scrollY);                                       // at once, without rolling there
  check('back returns to the same place', Math.abs(y - 700) < 60, y);
  check('links error', !p.problems.length, p.problems);
  await p.context().close();
});

jobs.push(async () => {                                                            // languages
  const p = await visitor(b, { locale: 'en-GB' });
  await p.goto(BASE + 'lessons/book-1/lesson-5/#quran');
  await ready(p);
  check('no hint for a reader in English', await p.evaluate(() => !document.querySelector('#bar').offsetHeight));
  await click(p, '#lg');
  check('language menu opens', await p.evaluate(() => !document.querySelector('#lgm').hidden && document.querySelector('#lg').getAttribute('aria-expanded') == 'true'));
  await Promise.all([p.waitForNavigation(), click(p, '#lgm [data-lang="bn"]')]);
  await ready(p);
  check('the same lesson in Bangla', at(p) == 'bn/lessons/book-1/lesson-5/#quran' && await p.evaluate(() => document.documentElement.lang == 'bn' && document.querySelector('#quran').classList.contains('on')), at(p));
  await click(p, '#lgm [data-lang="both"]');
  await p.waitForTimeout(150);
  check('Bangla with English', at(p) == 'bn/lessons/book-1/lesson-5/#quran' && await p.evaluate(() => document.body.classList.contains('m-both') && !!document.querySelector('main .st > .e')));
  await p.goto(BASE);
  await ready(p);
  check('the home page follows the saved language', at(p) == 'bn/', at(p));
  await p.goto(BASE + 'bn/tafheem/#36:12');
  await ready(p);
  await Promise.all([p.waitForNavigation(), click(p, '#lgm [data-lang="en"]')]);
  await ready(p);
  check('from Tafheem to English', at(p) == 'quran/', at(p));
  check('languages error', !p.problems.length, p.problems);
  await p.context().close();
  const q = await visitor(b, { locale: 'bn-BD' });                                 // a new reader in Bangladesh on an English page
  await q.goto(BASE + 'lessons/');
  await ready(q);
  check('the site says it speaks Bangla too', await q.evaluate(() => document.querySelector('#bar').offsetHeight > 30 && /বাংলা/.test(document.querySelector('#bar').textContent)));
  await click(q, '#bx');
  await q.reload();
  await ready(q);
  check('and says it once', await q.evaluate(() => !document.querySelector('#bar').offsetHeight));
  await q.context().close();
});

for (const [m, L] of [['en', ''], ['bn', 'bn/']]) {
  jobs.push(async () => {                                                          // search everything
    const p = await visitor(b, { store: { mode: m } });
    await p.goto(BASE + L);
    await ready(p);
    const find = async q => { await p.fill('#fq', q); await p.waitForTimeout(60); return p.$$eval('#fr .fi', x => x.map(a => a.getAttribute('href') || 'word ' + a.dataset.open)); };
    await p.keyboard.press('/');
    check(m + ' "/" opens the search', await p.evaluate(() => document.querySelector('#find').open && document.activeElement.id == 'fq'));
    for (const [q, want] of [[m == 'en' ? 'plural' : 'বহুবচন', /book-1\/lesson-13\//], ['كتاب', /book-1\/lesson-1\/$/], [m == 'en' ? 'kitabun' : 'কিতাবুন', /book-1\/lesson-1\/$/], ['2:255', /2-al-baqarah\/#255/], [m == 'en' ? 'yasin' : 'ইয়াসীন', /36-ya-sin/], [m == 'en' ? 'privacy' : 'আপনার তথ্য', /privacy\//], [m == 'en' ? 'mercy' : 'রহমত', /./], [m == 'en' ? 'yaseen' : 'কাউছার', m == 'en' ? /36-ya-sin/ : /108-al-kawthar/], [m == 'en' ? 'baqara 255' : 'বাকারা ২৫৫', /2-al-baqarah\/#255/], [m == 'en' ? 'masjeed' : 'মসজিদ', /word|lessons/]]) {
      const r = await find(q);
      check(`${m} search ${q}`, r.some(x => want.test(x)), r.slice(0, 12));
    }
    await find(m == 'en' ? 'orphan' : 'এতিম');
    await click(p, '#fa1');
    await p.waitForSelector('#lv .rv', { timeout: 6000 }).catch(() => {});
    check(m + ' search goes on in the whole Qur’an', at(p) == L + 'quran/' && await p.evaluate(() => document.querySelectorAll('#lv .rv').length > 5 && !document.querySelector('#find').open), at(p));
    await p.keyboard.press('Escape');
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('/');
    await find('2:255');
    await p.keyboard.press('Enter');
    await p.waitForTimeout(500);
    check(m + ' Enter goes to the first result', at(p) == L + 'quran/2-al-baqarah/#255' && await p.evaluate(() => !document.querySelector('#find').open), at(p));
    check(m + ' search error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // settings
    const p = await visitor(b, { store: { mode: m }, colorScheme: 'light' });
    await p.goto(BASE + L + 'lessons/book-1/lesson-2/');
    await ready(p);
    await click(p, '#gr');
    await p.click('#sth [data-v="true"]');
    check(m + ' dark', await p.evaluate(() => document.documentElement.dataset.theme == 'dark'));
    check(m + ' the choice keeps the focus', await p.evaluate(() => !!document.activeElement.closest('#sth')));
    const size = () => p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.vg .ar, .vl .ar')).fontSize));
    const s0 = await size();
    await p.evaluate(() => { const a = document.querySelector('#az'); a.value = 1.4; a.dispatchEvent(new Event('input', { bubbles: true })); });
    check(m + ' larger Arabic', await size() > s0 * 1.3, [s0, await size()]);
    await click(p, '#ptr');
    check(m + ' pronunciation can be hidden', await p.evaluate(() => getComputedStyle(document.querySelector('.vg .tr')).display == 'none'));
    await p.reload();
    await ready(p);
    check(m + ' settings are kept', await p.evaluate(() => document.documentElement.dataset.theme == 'dark' && document.body.classList.contains('x-tr') && document.documentElement.style.getPropertyValue('--arz') == '1.4'));
    await p.keyboard.press('Escape');
    check(m + ' settings error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // the menu on a phone
    const p = await visitor(b, { store: { mode: m }, width: 390, height: 844, isMobile: true, hasTouch: true });
    await p.goto(BASE + L);
    await ready(p);
    await p.tap('#mb');
    const n = await p.$$eval('#menu nav a', a => a.map(x => x.getAttribute('href')));
    check(m + ' menu has every section', n.length >= 19 && ['lessons/', 'quran/', '125-words/', 'practice/', 'progress/', 'about/', 'privacy/'].every(x => n.some(h => h.endsWith(x))), n);
    await click(p, '#menu nav a[href$="grammar-tables/"]');
    await p.waitForTimeout(200);
    check(m + ' menu closes behind a link', at(p) == L + 'grammar-tables/' && await p.evaluate(() => !document.querySelector('#menu').open), at(p));
    await p.tap('#tb a[href$="quran/"]');
    await p.waitForTimeout(200);
    check(m + ' tab bar', at(p) == L + 'quran/' && await p.evaluate(() => /quran\/$/.test(document.querySelector('#tb [aria-current]').getAttribute('href'))), at(p));
    check(m + ' menu error', !p.problems.length, p.problems);
    await p.context().close();
  });
}

jobs.push(async () => {                                                            // the bar on top of a laptop has room for each of its words, in every language
  for (const mode of ['bn', 'both', 'en']) {
    const p = await visitor(b, { store: { mode } });
    await p.goto(BASE + (mode == 'en' ? '' : 'bn/'));
    await ready(p);
    for (const width of [1366, 1216, 1215, 1121, 1120, 1081, 1080, 1011, 1010, 981]) {
      await p.setViewportSize({ width, height: 700 });
      await p.waitForTimeout(80);
      const bad = await p.evaluate(() => {
        const E = [...document.querySelectorAll('.top :is(a, button)')].filter(x => x.getClientRects().length).map(x => [x.textContent.trim() || x.id, x.getBoundingClientRect(), x]).sort((x, y) => x[1].left - y[1].left);
        const lines = x => { const r = document.createRange(); r.selectNodeContents(x); const Y = [...r.getClientRects()].filter(q => q.width > 1).map(q => q.top + q.height / 2); return Math.max(...Y) - Math.min(...Y) > 12; };
        const room = document.querySelector('.acts').getBoundingClientRect().left - document.querySelector('#nv > :last-child').getBoundingClientRect().right;
        return [...(room < 16 ? ['only ' + Math.round(room) + ' px to spare: words are a little wider on another machine'] : []), ...E.slice(1).filter(([, r], i) => r.left < E[i][1].right - 1).map(x => x[0] + ' lies over the one before'), ...E.filter(([, , x]) => $text(x) && lines(x)).map(x => x[0] + ' has two lines')];
        function $text(x) { return x.closest('#nv, #fb, #lg, .logo'); }
      });
      check(`bar on top (${mode}, ${width})`, !bad.length, bad);
    }
    await p.context().close();
  }
});

jobs.push(async () => {                                                            // progress: backup, another device, deleting
  const day = Math.round(Date.now() / 864e5);
  const old = { done: [1, 2, 3], seen: { 1: ['w', 'r', 'd', 'q', 'p'], 4: ['w'] }, box: { 'كِتَابٌ': [3, day + 9], 'بَيْتٌ': [1, day] }, days: [day - 1, day], sura: [0], act: { [day]: 7 }, goal: 20, top: ['اللهُ'], best: 12, pos: '4/w', taf: { last: '2:255', fav: ['2:255', '18:10'] } };
  const p = await visitor(b, { store: { ...old, mode: 'en' }, permissions: ['clipboard-read', 'clipboard-write'] });
  await p.goto(BASE + 'progress/');
  await ready(p);
  const t = await p.evaluate(() => document.querySelector('main').innerText);
  check('progress of the old site is read', /3\/3|3 of 123|\b3\b/.test(t) && await p.evaluate(() => document.querySelectorAll('.bdg .on').length >= 1), t.slice(0, 300));
  await click(p, '#cy');
  await p.waitForTimeout(150);
  const code = await p.evaluate(() => navigator.clipboard.readText());
  await p.context().close();
  const q = await visitor(b, { store: { mode: 'en' } });
  await q.goto(BASE + 'progress/');
  await ready(q);
  await q.fill('#pt', 'not a code');
  await click(q, '#pg');
  check('a wrong code changes nothing', await saved(q, 'done') == null && await q.evaluate(() => !document.querySelector('#toast').hidden));
  await q.fill('#pt', code);
  await click(q, '#pg');
  await q.waitForTimeout(150);
  check('a code brings everything over', JSON.stringify([await saved(q, 'done'), await saved(q, 'best'), await saved(q, 'pos'), (await saved(q, 'taf')).fav, await saved(q, 'top'), Object.keys(await saved(q, 'box')).length]) == JSON.stringify([[1, 2, 3], 12, '4/w', ['2:255', '18:10'], ['اللهُ'], 2]), await saved(q, 'taf'));
  await q.goto(BASE);
  await ready(q);
  check('home offers to go on', await q.evaluate(() => [...document.querySelectorAll('main a')].some(a => /book-1\/lesson-4\//.test(a.getAttribute('href')))));
  await click(q, '#gr');
  await click(q, '#rs');
  check('deleting asks first', (await saved(q, 'done')).length == 3);
  await click(q, '#rs');
  await q.waitForTimeout(150);
  check('deleting deletes', await saved(q, 'done') == null && await saved(q, 'box') == null && (await saved(q, 'taf')).fav.length == 2);
  check('progress error', !q.problems.length, q.problems);
  await q.context().close();
  const r = await visitor(b, { store: { mode: 'en', done: 'x', seen: [1], box: 5, days: { a: 1 }, top: 7, taf: 'x', act: [], read: 9, tl: 'en', qari: 4, pos: 3 } });
  for (const u of ['', 'progress/', 'lessons/', 'practice/', 'quran/', 'quran/1-al-fatihah/', '125-words/']) { await r.goto(BASE + u); await ready(r); }
  check('damaged saved values do no harm', !r.problems.length, r.problems);
  await r.context().close();
});

jobs.push(async () => {                                                            // addresses: old links, wrong ones, not found
  const p = await visitor(b, { store: { mode: 'en' } });
  for (const [u, want, to] of [['#top', '125', '125-words/'], ['#12/r', 'Lesson 12', 'lessons/book-1/lesson-12/#rules'], ['#quran', 'Qur’an', 'quran/'], ['#read/36:5', 'Ya-Sin', 'quran/36-ya-sin/#5'], ['#tafheem/2:255', 'তাফহীমুল', 'bn/tafheem/#2:255'],
    ['#read/999', 'Qur’an', 'quran/'], ['#quran/nothing', 'Qur’an', 'quran/'], ['#review/nothing', 'practice', 'practice/'], ['#12/nothing', 'Lesson 12', 'lessons/book-1/lesson-12/'], ['#500', 'Madinah', 'index.html#500'], ['#%E0%A6', 'Madinah', 'index.html#%E0%A6']]) {
    await p.goto('about:blank');
    await p.goto(BASE + 'index.html' + u);
    await p.waitForURL(BASE + to, { timeout: 5000 }).catch(() => {});
    await ready(p);
    check('old link gets its own address ' + u, at(p) == to, at(p));
    check('old link ' + u, (await p.title()).includes(want) || (await p.evaluate(() => document.querySelector('main').innerText)).includes(want), await p.title());
  }
  const q = await visitor(b, { timezoneId: 'Asia/Dhaka' });
  await q.goto(BASE + '#read/2:255');
  await q.waitForURL(BASE + 'bn/quran/2-al-baqarah/#255', { timeout: 5000 }).catch(() => {});
  await ready(q);
  await q.waitForTimeout(700);
  const top = await q.evaluate(() => Math.round(document.getElementById('255')?.getBoundingClientRect().top ?? -1));
  check('an old link opens in Bangla in Bangladesh, at the verse', at(q) == 'bn/quran/2-al-baqarah/#255' && top > 0 && top < 400, [at(q), top]);
  check('old link in Bangladesh error', !q.problems.length, q.problems);
  await q.context().close();
  /* "not found" pages are shown at any address, so they name their files from the root: serve the site at the place it was built for */
  const root = read('404.html').match(/data-root="([^"]*)"/)[1], s = serve(WEB, 0, root);
  await new Promise(r => s.on('listening', r));
  const home = `http://localhost:${s.address().port}${root}`;
  for (const [u, lang, text] of [['lessons/book-9/', 'en', /does not exist/], ['a/b/c', 'en', /does not exist/], ['bn/kichu-nei/', 'bn', /নেই/], ['bn/lessons/book-1/lesson-99/', 'bn', /নেই/]]) {
    const r = await p.goto(home + u);
    await ready(p);
    check('a wrong address: ' + u, r.status() == 404 && await p.evaluate(([l, t]) => document.documentElement.lang == l && RegExp(t).test(document.querySelector('h1').textContent), [lang, text.source]), r.status());
    await click(p, 'main a[href$="quran/"]');
    await p.waitForTimeout(150);
    check('a link from there: ' + u, p.url() == home + (lang == 'bn' ? 'bn/' : '') + 'quran/' && await p.evaluate(() => document.querySelectorAll('.sc1.sq').length == 114), p.url());
  }
  /* a host with one such page for the whole site */
  await p.route('**/bn/kichu-nei/', r => r.fulfill({ status: 404, contentType: 'text/html', body: read('404.html') }));
  await p.goto(home + 'bn/kichu-nei/').catch(() => {});
  await p.waitForURL('**/bn/404.html', { timeout: 4000 }).catch(() => {});
  await ready(p);
  check('a wrong address in Bangla, one page for all', await p.evaluate(() => document.documentElement.lang == 'bn' && /নেই/.test(document.querySelector('h1').textContent)), p.url());
  s.close();
  check('addresses error', !p.problems.length, p.problems);
  await p.context().close();
});

jobs.push(async () => {                                                            // with the keyboard only
  const p = await visitor(b, { store: { mode: 'en' } });
  await p.goto(BASE);
  await ready(p);
  await p.keyboard.press('Tab');
  check('first Tab: skip to the content', await p.evaluate(() => document.activeElement.className == 'skip'));
  await p.keyboard.press('Enter');
  check('skipping moves the focus', await p.evaluate(() => document.activeElement.id == 'main'));
  await p.evaluate(() => document.querySelector('#mo').focus());
  await p.keyboard.press('Enter');
  check('More opens', await p.evaluate(() => !document.querySelector('#mm').hidden));
  await p.keyboard.press('Escape');
  check('Escape closes it and returns', await p.evaluate(() => document.querySelector('#mm').hidden && document.activeElement.id == 'mo'));
  await p.evaluate(() => document.querySelector('#gr').focus());
  await p.keyboard.press('Enter');
  await p.waitForTimeout(80);
  for (let i = 0; i < 25; i++) await p.keyboard.press('Tab');
  check('the focus stays in the dialog', await p.evaluate(() => !!document.activeElement.closest('#set') || document.activeElement == document.body));
  await p.keyboard.press('Escape');
  check('Escape closes the dialog and returns', await p.evaluate(() => !document.querySelector('#set').open && document.activeElement.id == 'gr'), await p.evaluate(() => document.activeElement.id));
  await p.goto(BASE + 'lessons/book-1/lesson-2/#practice');
  await ready(p);
  await p.keyboard.press('2');
  await p.waitForSelector('.fb', { timeout: 3000 }).catch(() => {});
  check('questions are answered with 1 to 4', await p.evaluate(() => !!document.querySelector('.fb')));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(100);
  check('Enter goes on', await p.evaluate(() => /2 \/ /.test(document.querySelector('.cnt span')?.textContent)));
  check('keyboard error', !p.problems.length, p.problems);
  await p.context().close();
});

await many(jobs, 6, () => async j => { try { await j(); } catch (e) { check('shell stopped', false, e.message.split('\n').slice(0, 2).join(' ') + ' ' + (e.stack.match(/shell\.mjs:\d+/) || '')); } });
await b.close();
finish('menus, search, settings, languages, addresses, progress');
