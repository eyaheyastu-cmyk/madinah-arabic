/* The Tafheem pages inside this site: they must fill the page on every tab and width, with the other site's own list and bars out of
   sight. tafheem.html stands in for that site and has the same measures. */
import { BASE, browser, check, finish, many, ready, visitor } from './help.mjs';

const b = await browser();
const VIEWS = ['ayah', 'translation', 'tafseer', 'words', 'introduction', 'reading'];
const near = (p, f) => p.waitForFunction(() => document.querySelector('.tfr iframe') && !document.querySelector('.tfr .ldg'), null, { timeout: 8000 }).then(() => p.waitForTimeout(f || 150));

/* where the verses, the list and the bars of the other site are on our screen */
async function places(p, host) {
  const o = await p.evaluate(h => {
    const f = document.querySelector(h + ' iframe'), r = f.getBoundingClientRect(), t = document.querySelector(h).getBoundingClientRect();
    return { src: f.src, z: r.width / f.offsetWidth, x: r.left - t.left, y: r.top - t.top, w: t.width, h: t.height, left: t.left, cut: !!document.querySelector(h + ' .tkb') };
  }, host);
  const f = p.frames().find(x => x.url() == o.src);
  const i = await f.evaluate(() => {
    const r = s => { const e = document.querySelector(s), b = e?.getBoundingClientRect(); return b && b.width ? [b.left, b.right, b.top, b.bottom] : null; };
    return { v: r('.v'), main: r('main div'), list: r('#list'), bar: r('#bar') };
  });
  const on = a => a && { l: a[0] * o.z + o.x, r: a[1] * o.z + o.x, t: a[2] * o.z + o.y, b: a[3] * o.z + o.y };
  return { ...o, v: on(i.v), list: on(i.list), bar: on(i.bar), font: 16 * o.z };
}

const jobs = [];
for (const width of [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1366, 1536, 1920])
  jobs.push(async () => {
    const p = await visitor(b, { store: { mode: 'bn' }, width, height: width < 700 ? 800 : 850, isMobile: width < 700 });
    await p.goto(BASE + 'bn/tafheem/#2:255');
    await ready(p);
    for (const v of VIEWS) {
      await p.evaluate(v => document.querySelector(`#tvs [data-v1="${v}"]`).click(), v);
      await near(p);
      const o = await places(p, '#tfr'), n = `Tafheem ${width}px ${v}`;
      check(n + ' opens the right page', o.src.includes(v == 'ayah' ? '/surah/2/ayah/255' : `/surah/2/${v}`), o.src);
      check(n + ' the frame is as wide as the page', o.w >= width * 0.965, [o.w, width]);
      check(n + ' the verses fill it', o.v.l >= -1 && o.v.r <= o.w + 1 && o.v.r - o.v.l >= o.w * (v == 'reading' ? 0.65 : v == 'introduction' ? 0.78 : 0.9), o);      // those two are narrow columns there
      if (o.list) check(n + ' their list is outside', o.list.r <= 2, o.list);
      if (width >= 576) check(n + ' their bars are outside', !o.bar || o.bar.b <= 2 || !o.list, o.bar);
      check(n + ' letters are large enough', o.font >= 15.5, o.font);
    }
    check(`Tafheem ${width}px error`, !p.problems.length, p.problems);
    await p.context().close();
  });
jobs.push(async () => {                                                            // the buttons
  const p = await visitor(b, { store: { mode: 'bn' }, width: 1280 });
  await p.goto(BASE + 'bn/tafheem/#1:7');
  await ready(p);
  await near(p);
  const src = () => p.evaluate(() => document.querySelector('#tfr iframe').src), click = s => p.evaluate(s => document.querySelector(s).click(), s);
  await click('#ax');
  await near(p);
  check('Tafheem next verse goes on to the next surah', (await src()).endsWith('/surah/2/ayah/1'), await src());
  await click('#ap');
  await near(p);
  check('Tafheem and back', (await src()).endsWith('/surah/1/ayah/7'), await src());
  await click('#tsb');
  await p.fill('#tsi', 'কাহ্ফ');
  check('Tafheem finds a surah', await p.evaluate(() => [...document.querySelectorAll('#tss [data-s1]')].some(x => x.dataset.s1 == '18')), await p.evaluate(() => document.querySelector('#tss').innerText));
  await p.fill('#tsi', '18');
  await click('#tss [data-s1="18"]');
  await near(p);
  check('Tafheem opens it', (await src()).endsWith('/surah/18/ayah/1') && await p.evaluate(() => !document.querySelector('.pick').classList.contains('opn')), await src());
  const z0 = (await places(p, '#tfr')).z;
  await click('.tz [data-z="1"]');
  const o = await places(p, '#tfr');
  check('Tafheem larger letters, still inside', o.z > z0 * 1.1 && o.v.r <= o.w + 1 && o.v.l >= -1, { z0, o });
  await click('#tfu');
  await p.waitForTimeout(200);
  const full = await p.evaluate(() => { const r = document.querySelector('.tfm').getBoundingClientRect(); return [r.width, r.height, innerWidth, innerHeight]; });
  check('Tafheem full screen', full[0] >= full[2] - 1 && full[1] >= full[3] - 1, full);
  await p.keyboard.press('Escape');
  check('Tafheem Escape leaves full screen', await p.evaluate(() => !document.querySelector('.tfm').classList.contains('full')));
  await p.goto(BASE + 'bn/tafheem/');
  await ready(p);
  await near(p);
  check('Tafheem remembers the place', (await src()).endsWith('/surah/18/ayah/1'), await src());
  /* opened from a verse, over the page */
  await p.goto(BASE + 'bn/quran/67-al-mulk/');
  await ready(p);
  await click('.rv[data-k="67:2"] .tf');
  await near(p);
  const s = await places(p, '#sheet .tfr');
  check('Tafheem of one verse over the page', s.src.endsWith('/surah/67/ayah/2') && s.v.l >= -1 && s.v.r <= s.w + 1 && s.v.r - s.v.l > s.w * 0.88 && (!s.list || s.list.r <= 2), s);
  await p.context().setOffline(true);
  await p.keyboard.press('Escape');
  await click('.rv[data-k="67:3"] .tf');
  await p.context().setOffline(false);
  check('Tafheem buttons error', !p.problems.length, p.problems);
  await p.context().close();
});
await many(jobs, 5, () => async j => { try { await j(); } catch (e) { check('Tafheem stopped', false, e.message.split('\n')[0] + ' ' + (e.stack.match(/tafheem\.mjs:\d+/) || '')); } });
await b.close();
finish('Tafheem fills the page');
