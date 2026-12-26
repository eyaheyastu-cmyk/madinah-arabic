/* Reading, searching and listening to the Qur'an. The recitation itself is replaced by a short silent sound. */
import fs from 'node:fs';
import { BASE, browser, check, finish, many, ready, visitor } from './help.mjs';

const b = await browser();
const here = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const text = c => Object.fromEntries([...here(`../vendor/quran/translations/${c}.txt`).matchAll(/^(\d+)\|(\d+)\|(.*)$/gm)].map(m => [`${m[1]}:${m[2]}`, m[3].trim().replace(/\s+/g, ' ')]));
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
    const s = [36, 2, 18, 67, 112, 55, 9, 1, 114, 24][i], p = await visitor(b, { store: { mode: 'en', tl: [c], lat: false } });
    await p.goto(BASE + 'quran/');
    const dir = await p.evaluate(s => document.querySelectorAll('.sc1.sq')[s - 1].getAttribute('href'), s);
    await p.goto(new URL(dir, p.url()).href);
    await ready(p);
    await p.waitForFunction(c => document.querySelector(`#rl .rv:last-child [data-t="${c}"]`), c, { timeout: 15000 });
    const v = await p.$$eval('#rl .rv', (V, c) => V.map(x => [x.dataset.k, x.querySelector('.txt').textContent, x.querySelector(`[data-t="${c}"]`).textContent.trim().replace(/\s+/g, ' '), x.querySelectorAll('.trn').length]), c);
    const bad = v.filter(([k, a, t, n]) => t != T[c][k] || n != 1 || !arabic[k].endsWith(a));
    check(`${c}: surah ${s} is the text of its source`, v.length && !bad.length, bad.slice(0, 2));
    check(`${c} error`, !p.problems.length, p.problems);
    await p.context().close();
  });
for (const [m, L] of [['en', ''], ['bn', 'bn/']]) {
  const page = async (u, o = {}) => { const p = await visitor(b, { store: { mode: m, ...o.store }, outside: o.outside, width: o.width || 1280, permissions: ['clipboard-read', 'clipboard-write'] }); await p.goto(BASE + L + u); await ready(p); return p; };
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
    const find = async (q, ms = 1200) => { await p.fill('#ls', q); await p.waitForTimeout(ms); return p.evaluate(() => ({ surahs: [...document.querySelectorAll('#lr .sc1')].map(x => x.getAttribute('href')), go: document.querySelector('#lr .cont')?.getAttribute('href'), verses: [...document.querySelectorAll('#lv .rv')].map(x => x.dataset.k), head: document.querySelector('#lv h2')?.textContent })); };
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
    check(m + ' copy has the verse, meaning and reference', copy.includes('﴿') && copy.includes(T[m]['2:153']) && (m == 'en' ? copy.includes('Qur’an 2:153, Surah Al-Baqarah, Saheeh International') : copy.includes('সূরা আল-বাকারা ২:১৫৩, অনুবাদ: মুহিউদ্দীন খান')), copy);
    await click(p, '#sheet [data-fav]');
    check(m + ' saves the verse', (await saved(p, 'taf')).fav.join() == '2:153');
    await click(p, '#sheet .foot2 .btn:last-child');
    await p.waitForTimeout(200);
    check(m + ' next verse', await p.evaluate(() => !!document.querySelector('#sheet [data-cp="2:154"]')));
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
