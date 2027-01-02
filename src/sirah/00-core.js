/* The Sirah section. This file and the ones after it become one function, SIRAHAPP(M): M holds what the section borrows from the app
   (srTools in src/app/76-sirah.js). Everything here is in Bangla. */
const {
  DOC, SITE, BUILD, HASH, ROOT, HOSTED, CFG, $, $$, store, today, hit, bump, shuf, norm, loose, undigit, calm, jump, centre, main, bd, icon, I, ring, rosette, to, nav, path,
  ayah, quiz, verse, need, ref, QN, toast, copyText, share, closeBtn, openSheet, sideways, pulse, party, narrow, finger, get, pack, saveKept, last, redraw, at, em,
} = M;
const S = window.SIRAH;

/* ---------- the books: the three of the Sirah, and those that are here in two languages (two: see 36-two.js) ---------- */
const BOOKS = {
  life: {
    n: 'মহান জীবন', of: 'The Noble Life of the Prophet ﷺ', by: 'ড. আলী মুহাম্মাদ আস-সাল্লাবী', part: 'পর্ব', star: 16,
    d: 'জন্মের আগের আরব থেকে শেষ দিন পর্যন্ত। কেন কী হলো, আর তা থেকে আমরা কী শিখি।',
  },
  raheeq: {
    n: 'আর-রাহীকুল মাখতুম', of: 'الرحيق المختوم', by: 'সফিউর রহমান মোবারকপুরী', part: 'পর্ব', star: 12,
    d: 'বিশ্ব সীরাত প্রতিযোগিতায় প্রথম হওয়া বই। ঘটনাগুলো একটার পর একটা, দিন-তারিখ ধরে।',
  },
  sahaba: {
    n: 'হায়াতুস সাহাবাহ্', of: 'حياة الصحابة', by: 'মাওলানা মুহাম্মদ ইউসুফ কান্ধলভী (রহঃ)', part: 'পাতা', star: 20,
    d: 'সাহাবিরা কীভাবে বাঁচতেন: দাওয়াত, কষ্ট, হিজরত, দান, নামাজ আর শেখা। তিন খণ্ড একসাথে।',
  },
  simple: {
    n: 'সহজ ইসলাম', of: 'Islam Simplified', by: 'ড. তারেক আল-সুওয়াইদান', part: 'পর্ব', star: 8, two: true,
    d: 'ইসলাম কেন এসেছে, তার লক্ষ্য কী? খুঁটিনাটি থেকে না, পুরো ছবিটা থেকে শুরু: ঈমান, আখলাক আর শরিয়াহ।',
    lost: 'আমাদের কাছে বইটার যে ফাইল এসেছে, তার মাঝের একটা অংশ নষ্ট ছিল। তাই মূল বইয়ের ৯২ থেকে ১০১ আর ১৪৫ থেকে শেষ পৃষ্ঠা পর্যন্ত লেখা এখনো এখানে নেই। ভালো কপি পেলে যোগ হবে ইনশাআল্লাহ।',
  },
};
for (const b in BOOKS) if (!S.books[b]) delete BOOKS[b];
const SEERAH = Object.keys(BOOKS).filter(b => !BOOKS[b].two), TWO = Object.keys(BOOKS).filter(b => BOOKS[b].two);
const VOL = ['', 'প্রথম খণ্ড', 'দ্বিতীয় খণ্ড', 'তৃতীয় খণ্ড'];
const list = s => s.split(' ').filter(Boolean);
const U = {};                                                                      // every part by its address: life.5.3
for (const b in BOOKS) {
  BOOKS[b].k = b;
  BOOKS[b].ch = S.books[b].map(([t, sub, vol, word, photo, asks, us, en = ''], c) => {
    const ch = { b, c, id: `${b}.${c}`, t, sub, vol, word, photo, asks, en, name: c ? 'অধ্যায় ' + bd(c) : 'শুরু' };
    ch.us = us.map(([t, p0, p1, min, len, twin, who, ay, more, src = '', heads = 0, en = ''], i) => U[`${b}.${c}.${i + 1}`] =
      { b, c, n: i + 1, id: `${b}.${c}.${i + 1}`, ch, t, p0, p1, min, len, twin, who: list(who).map(x => x.split(':')), ay: list(ay), more: list(more), src, heads, en });
    return ch;
  });
  BOOKS[b].us = BOOKS[b].ch.flatMap(ch => ch.us);
  BOOKS[b].us.forEach((u, i) => { u.i = i; });
}
/* where a part is spoken of elsewhere: in the timeline, on the map, in the photos */
const spoken = {};
const speak1 = (kind, k, ids) => { for (const id of list(ids)) ((spoken[id] ??= {})[kind] ??= []).push(k); };
S.time.forEach((e, i) => speak1('time', i, e[6]));
S.photo.forEach((p, i) => speak1('photo', i, p[4]));
S.way.forEach((w, i) => speak1('way', i, w[4]));
for (const k in S.place) speak1('place', k, S.place[k][6]);
const has = (id, kind) => spoken[id]?.[kind] || [];
const whoIn = {};                                                                  // a person -> [[part, how often]…], most often first
for (const id in U) for (const [k, n] of U[id].who) (whoIn[k] ??= []).push([id, +n]);
for (const k in whoIn) whoIn[k].sort((a, b) => b[1] - a[1]);
const FULL = !!S.pack.life;                                                        // are the complete books of the Sirah here?
/* a page of Hayatus Sahabah -> the events of the Prophet's ﷺ life it goes with */
const backs = {};
for (const b of ['raheeq', 'life']) for (const u of BOOKS[b].us) for (const x of u.more) if (!backs[x]?.some(y => U[y].twin == u.id)) (backs[x] ??= []).push(u.id);

/* ---------- text ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
/* words of respect stand small beside a name; other Arabic gets its own type */
const PRAISE = /^(ﷺ|رض[يى] الله عن.*|عليه.* السلام|رحمه.* الله)$/;
const ARAB = /ﷺ|[\u0600-\u06ff](?:[\u0600-\u06ff\s]*[\u0600-\u06ff])?/g;
const T = s => esc(s).replace(/"([^"]+)"/g, '“$1”').replace(ARAB, m => `<span class="${PRAISE.test(m) ? 'sr-hn' : 'ar'}" lang="ar" dir="rtl">${m}</span>`);
const bare = s => s.replace(/\s*رض[يى] الله عن\S*/g, '').replace(/"([^"]+)"/g, '“$1”');       // for titles and labels
const bn = n => bd(Number(n).toLocaleString('en-IN'));
const mins = n => `${bd(n)} মিনিট`;
const pages = u => (u.p0 == u.p1 ? bd(u.p0) : `${bd(u.p0)}–${bd(u.p1)}`);

/* ---------- photos ---------- */
const src = (i, wide) => window.SIRAHPICS?.[i] ?? `${ROOT}img/sirah/${wide && S.wide.includes(i) ? 'wide/' : ''}${String(i).padStart(3, '0')}.webp`;
const shot = (i, { c = '', wide = false, now = false, alt } = {}) => {
  const img = `<img${c && ` class="${c}"`} src="${src(i)}" alt="${attr(alt ?? S.photo[i][0])}" width="${S.photo[i][9]}" height="${S.photo[i][10]}"${now ? '' : ' loading="lazy"'} decoding="async">`;
  return wide && S.wide.includes(i) && !window.SIRAHPICS ? `<picture><source media="(min-width: 721px)" srcset="${src(i, true)}">${img}</picture>` : img;
};

/* ---------- what the reader has done ---------- */
let read = store.get('srd', {}), saved = store.get('srs', []);
const isRead = id => !BUILD && !!read[id];
const setRead = (id, on = true) => {
  if (on) read[id] = today(); else delete read[id];
  store.set('srd', read);
};
const doneOf = us => (BUILD ? 0 : us.filter(u => read[u.id]).length);
const nextOf = b => BOOKS[b].us.find(u => !isRead(u.id)) || BOOKS[b].us[0];
const isSaved = id => !BUILD && saved.includes(id);
const setSaved = id => {
  saved = isSaved(id) ? saved.filter(x => x != id) : [id, ...saved].slice(0, 300);
  store.set('srs', saved);
};

/* ---------- the frame of a page ---------- */
const HOME = [['home', 'হোম'], ['sirah', 'সীরাহ ও সাহাবা']];
/* k: whose colour; back: a picture behind the text; row: what stands under it; side: beside it; end: along the lower edge */
const band = ({ k = 'sirah', c = '', up = [], t, p = '', row = '', side = '', back = '', end = '' }) => `<header class="ph ${c}" data-k="${k}">${back}<div class="wrap"><div class="pt"><nav class="crumb" aria-label="আপনি এখানে">${
  [...HOME, ...up].map(([r, x], i, a) => (i < a.length - 1 ? `<a href="${to(r)}">${T(x)}</a>` : `<span>${T(bare(x))}</span>`)).join('')}</nav><h1>${t}</h1>${p && `<div class="pp">${p}</div>`}${row}</div>${side}</div>${end}</header>`;
const PLACES = [['', 'শুরু'], ['library', 'লাইব্রেরি'], ['topics', 'বিষয়'], ['time', 'সময়রেখা'], ['map', 'মানচিত্র'], ['people', 'মানুষ'], ['photos', 'ছবি'], ['words', 'শব্দ'], ['verses', 'আয়াত'], ['games', 'খেলা'], ['saved', 'সেভ করা']];
const MAINP = ['', 'library', 'topics', 'map'];                          // the rest wait behind “আরও”, so a phone shows every tab at once
const places = on => {
  const a = ([k, t]) => `<a href="${to('sirah' + (k && '/' + k))}"${k == on ? ' aria-current="page"' : ''}>${t}</a>`;
  const top = PLACES.filter(([k]) => MAINP.includes(k) || k == on), rest = PLACES.filter(([k]) => !MAINP.includes(k));
  return `<div class="tabsb sr-tabs"><div class="wrap"><nav aria-label="সীরাহ ও সাহাবা">${top.map(a).join('')}<button class="sr-mb" data-srmore aria-expanded="false" aria-controls="srmore">আরও${icon(I.chev)}</button><button class="sr-fb" data-srfind>${icon(I.find)}<span>খুঁজুন</span></button></nav><nav class="sr-mp" id="srmore" aria-label="সীরাহর আরও পাতা" hidden>${rest.map(a).join('')}<a href="${to('sirah/search')}"${on == 'search' ? ' aria-current="page"' : ''}>খুঁজুন</a></nav></div></div>`;
};
const show = (html, sb = '') => {
  main.innerHTML = `<div class="sr"${sb && ` data-sb="${sb}"`}>${html}</div>`;
  centre($('.sr-tabs [aria-current]'));
};
const block = (html, c = '') => `<section class="sec ${c}"><div class="wrap">${html}</div></section>`;
const heading = (t, p = '', side = '') => `<div class="sh"><div><h2>${T(t)}</h2>${p && `<p>${T(p)}</p>`}</div>${side}</div>`;
const more = (r, t) => `<a class="more" href="${to(r)}">${t}${icon(I.right)}</a>`;
const bar = (k, n, c = '') => `<span class="bar ${c}"><i style="width:${n ? Math.round((k / n) * 100) : 0}%"></i></span>`;
const meta = (t, d, o = {}) => ({ t: [t, t], d: [d, d], one: true, at: o.at || undefined });
const lost = () => { nav('sirah'); return meta('সীরাহ ও সাহাবা', ''); };

/* a book as an object: its cover */
const cover = (b, c = '') => `<span class="sr-bk ${c}" data-sb="${b}" aria-hidden="true">${rosette(BOOKS[b].star)}<b>${BOOKS[b].n}</b><small>${BOOKS[b].by}</small></span>`;
/* a person's sign: the name in Arabic. No one is drawn */
const sign = (k, c = '') => `<span class="sr-sg ${c}" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${STAR8}"/><path d="${STAR8}" transform="translate(50 50) scale(.86) translate(-50 -50)"/></svg><b lang="ar" dir="rtl"${S.who[k][1].length > 9 ? ' class="l"' : ''}>${S.who[k][1]}</b></span>`;
/* the eight-pointed star made of two squares */
const STAR8 = 'M' + Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 38.3 : 50, a = (i * Math.PI) / 8; return (50 + r * Math.sin(a)).toFixed(2) + ' ' + (50 - r * Math.cos(a)).toFixed(2); }).join('L') + 'z';
const person = k => `<a class="sr-pn" href="${to('sirah/p.' + k)}">${sign(k, 's')}<span>${T(bare(S.who[k][0]))}</span></a>`;
