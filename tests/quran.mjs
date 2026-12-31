/* Reading, searching and listening to the Qur'an. The recitation itself is replaced by a short silent sound. */
import fs from 'node:fs';
import { BASE, browser, check, finish, many, ready, visitor, wait } from './help.mjs';

const b = await browser();
const here = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const nfc = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();
/* a translation as it came, with what content/translation-fixes.txt puts right in it */
const fixes = here('../content/translation-fixes.txt').split('\n').filter(l => l && l[0] != '#').map(l => l.split('|').map(nfc));
const text = c => {
  const t = Object.fromEntries([...here(`../vendor/quran/translations/${c}.txt`).matchAll(/^(\d+)\|(\d+)\|(.*)$/gm)].map(m => [`${m[1]}:${m[2]}`, nfc(m[3])]));
  for (const [, verse, old, now] of fixes.filter(f => f[0] == c)) {
    const [k, to] = verse.split(' > ');
    if (!t[k].includes(old)) throw Error(`${c} ${k}: ${old}`);
    t[k] = nfc(t[k].replace(old, () => now ?? ''));
    if (to) t[to] = +to.split(':')[1] < +k.split(':')[1] ? `${t[to]} ${/[।?!]$/.test(old) ? old : old + '।'}` : `${old} ${t[to]}`;
  }
  return t;
};
const arabic = Object.fromEntries(JSON.parse(here('../vendor/quran/ara-quransimple.json')).quran.map(v => [`${v.chapter}:${v.verse}`, v.text]));
const T = Object.fromEntries(['en', 'bn', 'ur', 'id', 'tr', 'fr', 'es', 'ru', 'zh', 'sv'].map(c => [c, text(c)]));

/* 0.3 seconds of silence */
const silence = (() => { const n = 2400, w = Buffer.alloc(44 + n); w.write('RIFF', 0); w.writeUInt32LE(36 + n, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(8000, 24); w.writeUInt32LE(8000, 28); w.writeUInt16LE(1, 32); w.writeUInt16LE(8, 34); w.write('data', 36); w.writeUInt32LE(n, 40); w.fill(128, 44); return w; })();
const click = (p, s) => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw Error('no ' + s); x.click(); }, s);
const saved = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem('mdn_' + k)), k);

const jobs = [];
/* each translation, compared with its source file */
for (const [i, c] of Object.keys(T).entries())
  jobs.push(async () => {
    const s = [36, 2, 18, 67, 112, 55, 9, 1, 4, 24][i], p = await visitor(b, { store: { mode: 'en', tl: [c], lat: false } });
    await p.goto(BASE + 'quran/');
    const dir = await p.evaluate(s => document.querySelectorAll('.sc1.sq')[s - 1].getAttribute('href'), s);
    await p.goto(new URL(dir, p.url()).href);
    await ready(p);
    await p.waitForFunction(c => document.querySelector(`#rl .rv:last-child [data-t="${c}"]`), c, { timeout: 15000 });
    const v = await p.$$eval('#rl .rv', (V, c) => V.map(x => [x.dataset.k, x.querySelector('.txt').textContent, x.querySelector(`[data-t="${c}"]`).textContent.trim().replace(/\s+/g, ' '), x.querySelectorAll('.trn').length]), c);
    const bad = v.filter(([k, a, t, n]) => nfc(t) != nfc(T[c][k]) || n != 1 || !arabic[k].endsWith(a));
    check(`${c}: surah ${s} is the text of its source`, v.length && !bad.length, bad.slice(0, 2));
    check(`${c} error`, !p.problems.length, p.problems);
    await p.context().close();
    /* the file of the whole translation: no broken letters anywhere */
    const all = (await (await fetch(BASE + `q/${c}.js`)).text()).match(/.{0,20}(?:\d{3,4};|<|ঃঃ|\ufffd).{0,20}/g)?.filter(x => !/QTEXT/.test(x)) || [];
    check(`${c}: every letter is whole`, !all.length, all.slice(0, 3));
  });
for (const [m, L] of [['en', ''], ['bn', 'bn/']]) {
  const page = async (u, o = {}) => { const p = await visitor(b, { store: { mode: m, ...o.store }, outside: o.outside, width: o.width || 1280, permissions: ['clipboard-read', 'clipboard-write'] }); await p.goto(BASE + L + u); await ready(p); return p; };
  jobs.push(async () => {                                                          // going from verse to verse lands under the bar, near or far
    for (const width of [1280, 390]) {
      const p = await page('quran/2-al-baqarah/', { width });
      const off = v => p.evaluate(v => Math.round(document.getElementById(v).getBoundingClientRect().top - document.querySelector('.rtb').getBoundingClientRect().bottom), v);
      await p.selectOption('#ra1', '200');
      await p.waitForTimeout(600);
      const at = [await off(200)];
      for (const [v, ms] of [[240, 700], [20, 700], [21, 1300], [24, 1300]]) {
        await p.evaluate(v => readTo('2:' + v), v);
        await p.waitForTimeout(ms);
        at.push(await off(v));
      }
      check(`${m} verse to verse (${width})`, at.every(y => y >= -2 && y < 30), at);
      await p.context().close();
    }
  });
  jobs.push(async () => {                                                          // another translation is late, or never comes: the verses stay
    for (const gone of [false, true]) {
      const p = await visitor(b, { store: { mode: m, tl: ['fr'] }, width: 1280 });
      await p.route(/\/q\/fr\.js/, async r => { await wait(1500); await (gone ? r.abort() : r.continue()).catch(() => {}); });
      await p.goto(BASE + L + 'quran/2-al-baqarah/#255', { waitUntil: 'commit' });    // the whole page is only loaded with the translation
      await ready(p);
      const look = () => p.evaluate(() => ({ n: document.querySelectorAll('#rl .rv').length, top: Math.round(document.getElementById('255').getBoundingClientRect().top), fr: document.querySelectorAll('#rl [data-t="fr"]').length, note: document.querySelector('#rd > .ld')?.innerText || '', stars: document.querySelectorAll('#rl [data-fav]').length }));
      const early = await look();
      await p.waitForTimeout(2300);
      const late = await look();
      check(`${m} verses stay while a translation is on its way`, early.n == 286 && early.top > 0 && early.top < 200 && !early.fr && !early.note, early);
      if (gone) check(`${m} and if it never comes`, late.n == 286 && !late.fr && late.note && late.stars == 286, late);
      else check(`${m} then they have it`, late.n == 286 && late.fr == 286 && !late.note && late.top > 0 && late.top < 200 && late.stars == 286, late);
      check(m + ' late translation error', !p.problems.length, p.problems);
      await p.context().close();
    }
  });
  jobs.push(async () => {                                                          // a slow connection: the page is there long before the app
    const slow = async then => {
      const p = await visitor(b, { store: { mode: m }, width: 1280 });
      await p.route(/\/js\//, async r => { await wait(2500); r.continue().catch(() => {}); });
      p.goto(BASE + L + 'quran/2-al-baqarah/#255').catch(() => {});
      await p.waitForSelector('[id="286"]', { state: 'attached' });
      await p.waitForTimeout(500);
      return p;
    };
    let p = await slow();
    const o = await p.evaluate(() => ({ app: document.documentElement.classList.contains('on'), top: Math.round(document.getElementById('255').getBoundingClientRect().top) }));
    check(m + ' the verse is shown before the app is there', !o.app && o.top > 0 && o.top < 200, o);
    await p.context().close();
    p = await slow();
    await p.mouse.move(500, 400);
    await p.mouse.wheel(0, 900);
    await p.waitForTimeout(200);
    const y = await p.evaluate(() => scrollY);
    await ready(p);
    await p.waitForTimeout(500);
    const now = await p.evaluate(() => scrollY);
    check(m + ' who reads on early is not taken back', Math.abs(now - y) < 60, [y, now]);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // a link to one verse, on both widths
    for (const width of [1280, 390]) {
      const p = await page('quran/2-al-baqarah/#255', { width });
      await p.waitForTimeout(900);
      const o = await p.evaluate(() => { const v = document.getElementById('255').getBoundingClientRect(), bar = document.querySelector('.rtb').getBoundingClientRect(); return { top: Math.round(v.top - bar.bottom), pick: document.querySelector('#ra1').value, read: localStorage.mdn_read }; });
      check(`${m} link to 2:255 (${width})`, o.top >= -30 && o.top < 60 && o.pick == '255', o);
      await p.evaluate(() => { const x = document.querySelector('#ra1'); x.value = '40'; x.dispatchEvent(new Event('change', { bubbles: true })); });
      await p.waitForTimeout(500);
      const t = await p.evaluate(() => Math.round(document.getElementById('40').getBoundingClientRect().top - document.querySelector('.rtb').getBoundingClientRect().bottom));
      check(`${m} choosing verse 40 (${width})`, t >= -30 && t < 60, t);
      check(`${m} remembers the place (${width})`, /"2:4[01]"/.test(await p.evaluate(() => localStorage.mdn_read)), await saved(p, 'read'));
      check(`${m} reading error`, !p.problems.length, p.problems);
      await p.context().close();
    }
  });
  jobs.push(async () => {                                                          // search
    const p = await page('quran/');
    const find = async (q, ms = 600) => { await p.fill('#ls', q); await p.waitForTimeout(ms); await p.waitForFunction(() => !/^(সব আয়াতে খুঁজছি|Searching)/.test(document.querySelector('#lv').textContent), null, { timeout: 20000 }); return p.evaluate(() => ({ surahs: [...document.querySelectorAll('#lr .sc1')].map(x => x.getAttribute('href')), go: document.querySelector('#lr .cont')?.getAttribute('href'), verses: [...document.querySelectorAll('#lv .rv')].map(x => x.dataset.k), head: document.querySelector('#lv h2')?.textContent })); };
    let r = await find('2:255', 200);
    check(m + ' search 2:255', /2-al-baqarah\/#255$/.test(r.go || ''), r);
    r = await find(m == 'en' ? 'yusuf' : 'ইউসুফ', 200);
    check(m + ' search a surah by name', r.surahs.some(x => /12-yusuf/.test(x)), r);
    r = await find('الصابرين');
    const strip = s => s.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[أإآٱ]/g, 'ا');
    const want = Object.keys(arabic).filter(k => strip(arabic[k]).includes('الصابرين')).length;
    check(m + ' search in Arabic without vowel signs', want > 5 && r.head?.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).includes(String(want)) && r.verses.length == Math.min(25, want), { want, head: r.head, n: r.verses.length });
    r = await find(m == 'en' ? 'mercy to the worlds' : 'বিশ্ববাসীর জন্যে রহমত');
    check(m + ' search in the translation', r.verses.includes('21:107'), r.verses);
    /* the many ways people write the same thing */
    for (const [q, s] of m == 'en'
      ? [['yaseen', '36-ya-sin'], ['Surah Yasin', '36-ya-sin'], ['kausar', '108-al-kawthar'], ['noor', '24-an-nur'], ['Al Imran', '3-ali-imran'], ['bani israil', '17-al-isra'], ['lahab', '111-al-masad'], ['the cow', '2-al-baqarah'], ['taubah', '9-at-tawbah'], ['duhaa', '93-ad-duha'], ['سورة الفاتحة', '1-al-fatihah'], ['الانعام', '6-al-anam']]
      : [['ইয়াসিন', '36-ya-sin'], ['ই\u09df়াসিন'.replace('\u09bc', ''), '36-ya-sin'], ['সূরা বাকারাহ', '2-al-baqarah'], ['কাউছার', '108-al-kawthar'], ['মুজাম্মিল', '73-al-muzzammil'], ['কাহ্ফ', '18-al-kahf'], ['গাভী', '2-al-baqarah'], ['লাহাব', '111-al-masad'], ['yasin', '36-ya-sin'], ['ত্বহা', '20-ta-ha'], ['তাহা', '20-ta-ha']]) {
      r = await find(q, 80);
      check(`${m} search "${q}"`, r.surahs.some(x => x.endsWith(s + '/')) && r.surahs.length <= 4, r.surahs);
    }
    for (const [q, v] of m == 'en' ? [['baqarah 255', '2-al-baqarah/#255'], ['ayatul kursi', '2-al-baqarah/#255'], ['yaseen:12', '36-ya-sin/#12'], ['throne verse', '2-al-baqarah/#255']] : [['বাকারা ২৫৫', '2-al-baqarah/#255'], ['আয়াতুল কুরসী', '2-al-baqarah/#255'], ['সূরা ইয়াসীন ১২', '36-ya-sin/#12']]) {
      r = await find(q, 80);
      check(`${m} search "${q}"`, r.go?.endsWith(v), r.go);
    }
    for (const [q, v] of m == 'en' ? [['Patience prayer', '2:153'], ['inna maal usri', '94:6'], ['alhamdulillahi rabbil alameen', '1:2']] : [['দ\u09dfালু আল্লাহর নামে', '1:1'], ['ধৈর্য্য নামাযের মাধ্যমে', '2:153'], ['inna maal usri', '94:6']]) {
      r = await find(q);
      check(`${m} search "${q}"`, r.verses.includes(v), r.verses);
    }
    r = await find('qwertyzz');
    check(m + ' search finds nothing', !r.surahs.length && !r.verses.length && await p.evaluate(() => document.querySelector('#lv').textContent.length > 10), r);
    check(m + ' search error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // listening
    const asked = [];
    const p = await page('quran/112-al-ikhlas/', { outside: r => { asked.push(r.request().url()); return r.fulfill({ contentType: 'audio/wav', body: silence, headers: { 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' } }); } });
    await p.click('#rpl');
    await p.waitForFunction(() => document.querySelector('#rb').hidden === false, null, { timeout: 4000 });
    await p.waitForFunction(() => document.querySelector('#rb').hidden, null, { timeout: 15000 }).catch(() => check(m + ' the surah ends', false));
    const files = [...new Set(asked.map(u => u.split('/').pop()))];
    check(m + ' plays the surah verse by verse', files.join() == '112001.mp3,112002.mp3,112003.mp3,112004.mp3' && asked.every(u => u.startsWith('https://everyayah.com/data/Alafasy_64kbps/')), asked);
    await click(p, '.rv:nth-child(2) [data-rec]');
    await p.waitForTimeout(150);
    check(m + ' marks the verse that plays', await p.evaluate(() => document.querySelector('.rv.now1')?.dataset.k == '112:2'));
    await click(p, '[data-r="r"]');
    await p.waitForTimeout(900);
    check(m + ' repeats one verse', await p.evaluate(() => document.querySelector('.rv.now1')?.dataset.k == '112:2') && await saved(p, 'rep') == 1);
    await click(p, '[data-r="n"]');
    await p.waitForTimeout(100);
    check(m + ' goes to the next verse', await p.evaluate(() => document.querySelector('.rv.now1')?.dataset.k == '112:3'));
    await click(p, '[data-r="x"]');
    check(m + ' stops', await p.evaluate(() => document.querySelector('#rb').hidden && !document.querySelector('.rv.now1')));
    await p.context().close();
    const q = await page('quran/1-al-fatihah/');                                   // the sound does not come
    await click(q, '.rv:nth-child(1) [data-rec]');
    await q.waitForFunction(() => !document.querySelector('#toast').hidden, null, { timeout: 5000 }).catch(() => {});
    check(m + ' says when the sound does not come', await q.evaluate(() => !document.querySelector('#toast').hidden && document.querySelector('#rb').hidden));
    check(m + ' listening error', !p.problems.length && !q.problems.length, [...p.problems, ...q.problems]);
    await q.context().close();
  });
  jobs.push(async () => {                                                          // the choices of the reader
    const p = await page('quran/36-ya-sin/');
    await click(p, '#ro');
    await click(p, '.tls input[value="tr"]');
    await p.waitForFunction(() => document.querySelector('#rl .rv [data-t="tr"]'), null, { timeout: 8000 });
    check(m + ' two translations', await p.evaluate(() => document.querySelectorAll('#rl .rv:first-child .trn').length == 2 && document.querySelectorAll('#rl .rv:first-child .by').length == 2));
    for (const c of await p.$$eval('.tls input:checked', x => x.map(i => i.value))) await click(p, `.tls input[value="${c}"]`);
    check(m + ' the last translation stays', await p.evaluate(() => document.querySelectorAll('.tls input:checked').length == 1));
    await click(p, '#rm [data-v="1"]');
    await p.waitForSelector('.mus .mw', { timeout: 5000 });
    check(m + ' Arabic only', await p.evaluate(() => document.querySelectorAll('.mw').length == 83 && !document.querySelector('#rl .rv')));
    await p.evaluate(() => { const q = document.querySelector('#rq'); q.value = 'Husary_64kbps'; q.dispatchEvent(new Event('change', { bubbles: true })); });
    check(m + ' choices are kept', await saved(p, 'mus') === true && await saved(p, 'qari') == 'Husary_64kbps' && (await saved(p, 'tl')).length == 1, [await saved(p, 'tl')]);
    await p.reload();
    await ready(p);
    await p.waitForSelector('.mus .mw', { timeout: 5000 }).catch(() => {});
    check(m + ' choices are there after a reload', await p.evaluate(() => document.querySelectorAll('.mw').length == 83));
    check(m + ' choices error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // one verse: source, copy, save, picture
    const p = await page('quran/2-al-baqarah/');
    await click(p, '.rv[data-k="2:153"] [data-cite]');
    await p.waitForSelector('#sheet[open] .vs .fr', { timeout: 5000 });
    const o = await p.evaluate(() => ({ t: document.querySelector('#sheet').innerText, q: document.querySelector('#sheet a[href*="quran.com"]')?.href, taf: !!document.querySelector('#sheet .tf'), les: document.querySelectorAll('#sheet .wh a').length }));
    check(m + ' the sheet names its source', /153|১৫৩/.test(o.t) && o.q == 'https://quran.com/2/153', o);
    check(m + ' Tafheem only in Bangla', o.taf == (m == 'bn'), o.taf);
    await click(p, '#sheet [data-cp]');
    await p.waitForTimeout(150);
    const copy = await p.evaluate(() => navigator.clipboard.readText());
    check(m + ' copy has the verse, meaning and reference', copy.includes('﴿') && nfc(copy).includes(nfc(T[m]['2:153'])) && (m == 'en' ? copy.includes('Qur’an 2:153, Surah Al-Baqarah, Saheeh International') : copy.includes('সূরা আল-বাকারা ২:১৫৩, অনুবাদ: মুহিউদ্দীন খান')), copy);
    await click(p, '#sheet [data-fav]');
    check(m + ' saves the verse', (await saved(p, 'taf')).fav.join() == '2:153');
    await click(p, '#sheet .foot2 .btn:last-child');
    await p.waitForTimeout(200);
    check(m + ' next verse', await p.evaluate(() => !!document.querySelector('#sheet [data-cp="2:154"]')));
    for (const [k, v] of [['ArrowLeft', '2:153'], ['ArrowRight', '2:154']]) {
      await p.keyboard.press(k);
      await p.waitForTimeout(150);
      check(m + ' the arrow keys turn the verses: ' + k, await p.evaluate(v => !!document.querySelector(`#sheet [data-cp="${v}"]`), v));
    }
    await click(p, '#sheet [data-img]');
    await p.waitForSelector('#sheet .vp img', { timeout: 8000 });
    const img = await p.evaluate(async () => { const i = document.querySelector('#sheet .vp img'); await i.decode(); return [i.naturalWidth, i.naturalHeight, i.src.length, document.querySelector('#sheet a[download]').download]; });
    check(m + ' makes a picture', img[0] == 1080 && img[1] == 1350 && img[2] > 60000 && img[3] == 'quran-2-154.png', img);
    await p.goto(BASE + L + 'quran/saved/');
    await ready(p);
    await p.waitForSelector('.rv', { timeout: 8000 }).catch(() => {});
    check(m + ' the saved page shows it', await p.evaluate(() => document.querySelector('.rv')?.dataset.k == '2:153'));
    check(m + ' verse error', !p.problems.length, p.problems);
    await p.context().close();
  });
  jobs.push(async () => {                                                          // word by word
    const p = await page('quran/word-by-word/al-ikhlas/');
    check(m + ' word by word', await p.evaluate(() => document.querySelectorAll('.wbw .wd, .wd').length >= 15), await p.evaluate(() => document.querySelectorAll('.wd').length));
    check(m + ' word by word error', !p.problems.length, p.problems);
    await p.context().close();
  });
}
await many(jobs, 6, () => async j => { try { await j(); } catch (e) { check('reading stopped', false, e.message.split('\n').slice(0, 2).join(' ') + ' ' + (e.stack.match(/quran\.mjs:\d+/) || '')); } });
await b.close();
finish("reading, searching and listening to the Qur'an");
