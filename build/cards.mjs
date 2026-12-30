/* The pictures people see when a link to the site is shared (1200 x 630), and the app icons, all drawn in a browser.
   Text of a card is a pair: Bangla, English. */
import fs from 'node:fs';

const photo = n => 'data:image/webp;base64,' + fs.readFileSync(new URL(`../pictures/sirah/${n}.webp`, import.meta.url)).toString('base64');
const STYLE = `
.c.srb { --ak: #1d1811; --leaf: #c99a3c; }
.c.srb::before { background: var(--weave); opacity: .06; }
.c.srb .srh { position: absolute; right: 74px; top: 128px; width: 500px; max-width: none; margin: 0; gap: 14px; }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
.c { visibility: visible !important; animation: none !important; }      /* the app holds the top of a page back until something follows it */
.c { position: relative; isolation: isolate; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; width: 1200px; height: 630px; padding: 62px 70px 56px; color: #fff; background: linear-gradient(120deg, color-mix(in srgb, var(--ak) 88%, #fff), var(--ak) 45%, color-mix(in srgb, var(--ak) 68%, #000)); }
.c::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--pat); opacity: .07; }
.c::after { content: ""; position: absolute; inset: 22px; border: 2px solid var(--leaf); outline: 1px solid var(--leaf); outline-offset: -8px; border-radius: 12px; opacity: .55; }
.c .ros { position: absolute; z-index: -1; right: -120px; top: -40px; width: 710px; height: 710px; color: var(--leaf); opacity: .42; stroke-width: 1.8; }
.c .lg0 { display: flex; align-items: center; gap: 18px; font: 700 34px/1 var(--head); }
.c .lg0 svg { width: 62px; height: 62px; }
.c .lg0 small { display: block; margin-top: 9px; font: 500 21px/1 var(--body); color: #ffffffd9; }
.c h1 { font-size: 84px; line-height: 1.08; max-width: 800px; text-wrap: balance; }
.m-bn .c h1 { font-size: 74px; line-height: 1.3; }
.c .k { font: 700 38px/1.3 var(--head); color: #ffe2a0; margin-bottom: 14px; }
.c .p { font-size: 29px; line-height: 1.45; color: #fffffff0; max-width: 740px; margin-top: 22px; }
.c .ar { display: block; margin-bottom: 12px; text-align: left; font: 400 78px/1.5 var(--qr); color: #ffe2a0; }
.c .dm { position: absolute; right: 96px; top: 115px; width: 400px; max-width: none; gap: 12px; }
.c.hero { --ak: #2d1d4c; }
.c.hero::before { background: linear-gradient(90deg, #2d1d4cdd, #2d1d4c99 40%, transparent 68%); opacity: 1; }
.c.hero .sc { left: 0; }
`;

export async function shareCards({ browser, tab, WEB, cfg, DATA, css, log }) {
  const art = await tab.evaluate(() => ({ sky: APP.sky(), ros: Object.fromEntries([8, 10, 12, 14, 16, 18, 20, 24].map(n => [n, APP.rosette(n)])), petals: APP.petals, books: APP.books }));
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const logo = fs.readFileSync(new URL('../static/icons/icon.svg', import.meta.url), 'utf8');
  fs.mkdirSync(WEB + '/share', { recursive: true });
  const num = (n, bn) => (bn ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : n);
  const dots = Array.from({ length: 100 }, (_, i) => `<i class="${i < 50 ? 'on' : ''}"></i>`).join('');
  const cards = {
    home: bn => ['hero', art.sky, bn ? 'আরবি শিখি,<br>কুরআন বুঝি' : 'Learn Arabic.<br>Understand<br>the Qur’an.', bn ? 'ফ্রি। অ্যাকাউন্ট লাগে না।' : 'Free. No account.'],
    quran: bn => ['', art.ros[16], bn ? 'পুরো কুরআন, আপনার ভাষায়' : 'The whole Qur’an, in your language', bn ? '১১৪টা সূরা, তিলাওয়াত, আর দশ ভাষায় অর্থ' : 'All 114 surahs, with recitation and the meaning in ten languages', '<span class="ar" lang="ar" dir="rtl">اقْرَأْ</span>'],
    words: bn => ['', `<div class="dm">${dots}</div>`, bn ? '১২৫টা শব্দ, কুরআনের প্রায় অর্ধেক' : '125 words, almost half of the Qur’an', bn ? 'কুরআনে যে শব্দগুলো বারবার আসে' : 'Learn first what comes again and again', '', 580],
    sirah: bn => bn && ['srb', `<div class="srh">${['032', '061', '057'].map(n => `<a><span><img src="${photo(n)}" alt=""></span></a>`).join('')}</div>`, 'সীরাহ ও সাহাবা', 'নবীজি <span class="sr-hn">ﷺ</span> এর জীবন আর তাঁর সাহাবিদের কথা, সহজ বাংলায়', '', 520],
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(b => ['book-' + b, bn => {
      const n = DATA.L.filter(l => l.bk == b).length;
      return ['', art.ros[art.petals[b]], art.books[b][bn ? 0 : 1], bn ? `${num(n, 1)}টা লেসন: শব্দ, নিয়ম, কথোপকথন, কুরআনের আয়াত আর কুইজ` : `${n} lessons: words, rules, conversations, verses and quizzes`, `<div class="k">${bn ? 'মদিনা আরবি বই ' + num(b, 1) : 'Madinah Arabic Book ' + b}</div>`, 860, b];
    }])),
  };
  for (const lang of ['en', 'bn']) {
    const bn = lang == 'bn';
    await page.setContent(`<!DOCTYPE html><html lang="${lang}" data-ph="maghrib"><meta charset="utf-8"><style>${css}${STYLE}</style><body class="m-${lang}"></body></html>`);
    for (const [k, f] of Object.entries(cards)) {
      if (!f(bn)) continue;                                                        // a section that is in Bangla only
      const [c, back, h, p, top = '', w = '', b = ''] = f(bn);
      await page.evaluate(html => { document.body.innerHTML = html; return document.fonts.ready; },
        `<div class="c ${c}"${b ? ` data-bk="${b}"` : ''}>${back}<div class="lg0">${logo}<span>${cfg.name[lang]}<small>by ${cfg.author.name}</small></span></div><div>${top}<h1${w ? ` style="max-width:${w}px"` : ''}>${h}</h1><p class="p"${w ? ` style="max-width:${w - 60}px"` : ''}>${p}</p></div></div>`);
      await page.screenshot({ path: `${WEB}/share/${lang}-${k}.jpg`, type: 'jpeg', quality: 86 });
      if (fs.statSync(`${WEB}/share/${lang}-${k}.jpg`).size < 3e4) throw new Error(`share/${lang}-${k}.jpg is empty`);
    }
  }
  await page.close();
  log(`${fs.readdirSync(WEB + '/share').length} share pictures`);
}

/* icon.svg in the sizes phones and browsers ask for */
export async function icons({ browser, WEB }) {
  const svg = fs.readFileSync(new URL('../static/icons/icon.svg', import.meta.url), 'utf8');
  const full = svg.replace(' rx="9"', '');                       // phones cut the corners themselves
  const safe = full.replace(/(<rect[^>]*>)([\s\S]*)<\/svg>/, '$1<g transform="translate(20 20) scale(.74) translate(-20 -19)">$2</g></svg>');
  const page = await browser.newPage();
  for (const [name, size, s] of [['icon-48', 48, svg], ['icon-180', 180, full], ['icon-192', 192, svg], ['icon-512', 512, svg], ['maskable-512', 512, safe]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${s}`);
    await page.screenshot({ path: `${WEB}/icons/${name}.png`, omitBackground: true });
  }
  await page.close();
}
