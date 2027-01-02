/* ---------- around the page: header, menus, footer, settings ---------- */
const PAGE = {                                                                    // [Bangla, English, icon, what it is for]
  home: ['হোম', 'Home', I.home], lessons: ['লেসন', 'Lessons', I.book, 'আট বই, ১২৩টা লেসন', 'Eight books, 123 lessons'],
  quran: ['কুরআন', 'Qur’an', I.moon, 'পড়ুন, শুনুন, খুঁজুন', 'Read, listen and search'], top: ['১২৫ শব্দ', '125 words', I.star, 'কুরআনের প্রায় অর্ধেক', 'Almost half of the Qur’an'],
  review: ['প্র্যাকটিস', 'Practice', I.pen, 'খেলা আর রিভিশন', 'Games and review'], tafheem: ['তাফহীম', 'Tafheem', I.note, 'আয়াতের তাফসীর', 'Commentary in Bangla'],
  abc: ['অক্ষর ও হরকত', 'Alphabet', I.ayn, 'একদম শুরু থেকে', 'From the very start'], level: ['আমার লেভেল', 'Find your level', I.aim, 'কোথা থেকে শুরু করবেন', 'Know where to start'],
  tables: ['দরকারি ছক', 'Grammar tables', I.grid, 'সব নিয়ম এক পাতায়', 'Every rule on one page'], words: ['সব শব্দ', 'Dictionary', I.dict, 'লেসনের শব্দ খুঁজুন', 'Find any word you met'],
  'quran/words': ['শব্দে শব্দে', 'Word by word', I.gloss, 'ছোট সূরার প্রতিটা শব্দ', 'Short surahs, every word'], 'quran/dua': ['কুরআনের দোয়া', 'Prayers', I.dua, 'কখন পড়বেন সহ', 'And when to use them'],
  'quran/saved': ['সেভ করা আয়াত', 'Saved verses', I.mark], 'review/cards': ['আজকের শব্দ', 'Today’s words', I.cards], me: ['আমার অগ্রগতি', 'My progress', I.chart, 'ব্যাজ, দিন, ব্যাকআপ', 'Badges, days, backup'],
  sirah: ['সীরাহ', 'Sirah', I.dome], 'sirah/time': ['সময়রেখা', 'Timeline', I.path], 'sirah/map': ['সীরাহর মানচিত্র', 'Map', I.map], 'sirah/people': ['সাহাবিরা', 'People', I.people],
};
for (const k of INFOPAGES) PAGE[k] = [...PG[k].t, I.info];
const MORE = ['abc', 'level', 'tables', 'words', 'quran/words', 'quran/dua', 'me', 'tafheem', 'sirah', 'sirah/time', 'sirah/map', 'sirah/people', ...INFOPAGES].map(k => [k, PAGE[k][2], PAGE[k][0], PAGE[k][1]]);
const BNONLY = /^(tafheem|sirah)/;                                                // pages there are in Bangla only
const mainNav = () => ['lessons', 'quran', 'top', 'review', ...(mode == 'en' ? [] : ['sirah', 'tafheem'])];
const moreNav = ['abc', 'level', 'tables', 'words', 'quran/words', 'quran/dua', 'me', 'faq'];
const GROUP = () => [
  [['শেখা', 'Learn'], ['lessons', 'abc', 'top', 'level']],
  [['কুরআন', 'The Qur’an'], ['quran', 'quran/words', 'quran/dua', ...(mode == 'en' ? [] : ['tafheem']), 'quran/saved']],
  ...(mode == 'en' ? [] : [[['সীরাহ ও সাহাবা', 'Sirah'], ['sirah', 'sirah/time', 'sirah/map', 'sirah/people']]]),
  [['চর্চা', 'Practise'], ['review', 'tables', 'words', 'me']],
  [['তথ্য', 'About'], INFOPAGES],
];
const name1 = k => solo(PAGE[k][0], PAGE[k][1]);
const section = h => (/^\d+$|^abc$|^level$/.test(h) ? 'lessons' : h == 'read' ? 'quran' : h);
const tab = h => (/^(tables|words)$/.test(h) ? 'lessons' : h == 'tafheem' ? 'quran' : h == 'me' ? 'home' : section(h));      // the bar at the bottom has fewer places
const nameOf = r => {
  const [h, s] = r.split('/');
  return (+h ? ['লেসন ' + bd(L[h - 1].no), 'Lesson ' + L[h - 1].no] : h == 'lessons' && s ? bookName(s) : h == 'sirah' && s && SR ? [SR.name(s), SR.name(s)] : h == 'read' ? QN[parseInt(s) - 1] : h == 'quran' && SU[s] ? [SU[s].b, SU[s].e]
    : h == 'review' && s ? GAMES.find(g => g[0] == s)?.slice(2) : PAGE[r]) || PAGE[h] || PAGE[section(h)] || PAGE.home;
};
const siteName = () => plain(CFG.name.bn, CFG.name.en);
const madeBy = c => `<p class="mkby ${c}" lang="en">${c && CFG.author.photo ? `<img src="${IMG[CFG.author.photo + '-small']}" alt="" width="144" height="144">` : ''}<span>${CFG.author.app} <span class="by1">by <a href="${to('about')}">${CFG.author.name}</a></span></span></p>`;
const nowIn = (k, on) => (k == on ? ' aria-current="page"' : '');

let drawn = '', lit1 = '';                                                        // the language the footer was drawn in, the lit place in the bar at the bottom
function shell(h) {
  const on = section(h);
  if (SITE && !HASH) otherLanguage();
  $('.logo').href = to('home');
  $('.logo b').textContent = siteName();
  $('#nv').innerHTML = mainNav().map(k => `<a href="${to(k)}"${nowIn(k, on)}>${name1(k)}</a>`).join('')
    + `<div class="pop"><button id="mo" aria-expanded="false" aria-controls="mm">${solo('আরও', 'More')}${icon(I.chev)}</button><div class="panel" id="mm" hidden>${moreNav.map(k => `<a href="${to(k)}">${icon(PAGE[k][2])}<span><b>${name1(k)}</b><small>${PAGE[k][3] ? solo(PAGE[k][3], PAGE[k][4]) : solo('সবচেয়ে বেশি জানতে চাওয়া', 'What people ask most')}</small></span></a>`).join('')}</div></div>`;
  $('#tb').innerHTML = ['home', 'lessons', 'quran', 'top', 'review'].map(k => `<a href="${to(k)}"${nowIn(k, tab(h))}><i>${icon(PAGE[k][2])}</i><span>${name1(k)}</span></a>`).join('');
  $('#tb').classList.toggle('go', !!lit1 && lit1 != tab(h));
  lit1 = tab(h);
  phoneBar(h);
  $('#fb').innerHTML = `${icon(I.find)}<span>${solo('খুঁজুন', 'Search')}</span><kbd aria-hidden="true">/</kbd>`;
  $('#lg').innerHTML = `${icon(I.globe)}<span>${LANGS.find(x => x[0] == mode)[1]}</span>${icon(I.chev)}`;
  $('#lgm').innerHTML = LANGS.map(x => `<button data-lang="${x[0]}" lang="${x[0] == 'en' ? 'en' : 'bn'}" aria-pressed="${x[0] == mode}"><b>${x[1]}</b><small lang="${x[0] == 'en' ? 'bn' : 'en'}">${x[2]}</small>${x[0] == mode ? icon(I.tick) : ''}</button>`).join('');
  $('#mr1').href = to('me');
  $('#mr1').innerHTML = ring(BUILD ? 0 : todayN() / goal, icon(I.chart), 'sm');
  for (const [q, b, e] of [['#fb', 'খুঁজুন', 'Search'], ['#lg', ...LANGS.filter(x => x[0] == mode).flatMap(x => ['ভাষা: ' + x[1], 'Language: ' + x[1]])], ['#mr1', 'আমার অগ্রগতি', 'My progress'], ['#gr', 'সেটিং', 'Settings'], ['#mb', 'মেনু', 'Menu']])
    $(q).setAttribute('aria-label', plain(b, e));
  $('#nv').setAttribute('aria-label', plain('প্রধান মেনু', 'Main'));
  $('#tb').setAttribute('aria-label', plain('নিচের মেনু', 'Quick'));
  $('.skip').textContent = plain('মূল লেখায় যান', 'Skip to the content');
  if (drawn != mode) { drawn = mode; footer(); }
  for (const a of $$('#ft [data-lang]')) if (a.href) a.href = other(a.dataset.lang);
}
/* The bar on top of a phone has the colour of the page. It shows where the arrow leads and, once the heading has left the screen, the name of the page. */
const headGone = !BUILD && window.IntersectionObserver ? new IntersectionObserver(x => $('.top').classList.toggle('dn', !x.at(-1).isIntersecting && x.at(-1).boundingClientRect.top < 60), { rootMargin: '-60px 0px 0px' }) : null;
function phoneBar(h) {
  const t = $('.top'), band = $('main :is(.ph, header.band)'), up = $$('main .crumb a').pop(), b = $('#back'), bk = band?.closest('[data-bk]')?.dataset.bk;
  t.dataset.k = band ? band.dataset.k || h : 'home';
  if (bk) t.dataset.bk = bk; else delete t.dataset.bk;
  b.href = up ? up.getAttribute('href') : to('home');
  $('span', b).textContent = trail.from ? plain(...nameOf(trail.from)) : up ? up.textContent : plain('হোম', 'Home');
  b.setAttribute('aria-label', plain('ফিরে যান: ', 'Back to ') + $('span', b).textContent);
  $('#ttl').textContent = +h ? plain(...lessonName(L[h - 1])) : $('main .crumb span')?.textContent || plain(...nameOf(cur));
  t.classList.remove('dn');
  headGone?.disconnect();
  const h1 = $('main h1');
  if (h1) headGone?.observe(h1);
  tint();
}
/* a phone's own bar, above ours, takes the same colour */
const tint = () => { const m = !BUILD && $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle($('.top')).getPropertyValue('--ak').trim(); };
const groupList = () => GROUP().map(g => `<div><h2>${solo(...g[0])}</h2><ul>${g[1].map(k => `<li><a href="${to(k)}">${name1(k)}</a></li>`).join('')}</ul></div>`).join('');
function footer() {
  $('#ft').innerHTML = `<div class="wrap"><div class="fg"><div class="fa"><a class="logo2" href="${to('home')}">${$('.logo svg').outerHTML}<b>${siteName()}</b></a><p>${solo('কুরআন বোঝার জন্য আরবি শেখার সঙ্গী। ফ্রি, সবার জন্য।', 'A companion for learning Arabic to understand the Qur’an. Free, for everyone.')}</p>${SITE ? `<p class="fl">${icon(I.globe)}<a data-lang="en" href="${other('en')}" hreflang="en" lang="en">English</a><a data-lang="bn" href="${other('bn')}" hreflang="bn" lang="bn">বাংলা</a></p>` : ''}</div>${groupList()}</div>
<div class="fz">${madeBy('')}<p>${solo('আরবি লেখা: Tanzil। তিলাওয়াত: EveryAyah। এই সাইট মূল বইগুলোর লেখক বা প্রকাশকের সাথে যুক্ত নয়।', 'Arabic text: Tanzil. Recitation: EveryAyah. This site is not affiliated with the authors or publishers of the books it follows.')} <a href="${to('sources')}">${solo('সব সূত্র', 'All sources')}</a></p></div></div>`;
}

/* panels that open under a header button */
function popup(btn, panel, open = panel.hidden) {
  for (const p of $$('.panel')) if (p != panel) { p.hidden = true; $(`[aria-controls="${p.id}"]`)?.setAttribute('aria-expanded', false); }
  panel.hidden = !open;
  btn.setAttribute('aria-expanded', open);
}
const shutPopups = () => { for (const p of $$('.panel:not([hidden])')) popup($(`[aria-controls="${p.id}"]`), p, false); };

/* a page as a small tile in the colour of that page, with its picture */
const HUE = { words: 'words', tables: 'tables', me: 'me', level: 'level', tafheem: 'tafheem', review: 'review', sirah: 'sirah' };
const tile = (k, t, own) => { const h = k.split('/')[0]; return `<a href="${to(k)}"${own ? ` data-k="${own[0]}"` : HUE[h] ? ` data-k="${h}"` : h == 'abc' || h == 'lessons' ? ' data-bk="1"' : ''}${nowIn(k, cur)}><i>${icon(own ? own[1] : (PAGE[k] || PAGE[h])[2])}</i>${t}</a>`; };     // own: [colour, icon] of a page that has none in PAGE

/* the whole menu, for phones */
function menu() {
  const d = $('#menu'), dark = DOC.dataset.theme == 'dark', G = GROUP();
  d.innerHTML = `<div class="dl"><div class="sh"><b class="mn1">${$('.logo svg').outerHTML}${siteName()}</b>${closeBtn()}</div>
<nav class="mt0" ${lab('সব পাতা', 'All pages')}>${G.slice(0, -1).map(g => `<h2>${solo(...g[0])}</h2><div class="mtl">${g[1].map(k => tile(k, `<span>${name1(k)}</span>`)).join('')}</div>`).join('')}</nav>
<div class="ml1"><h2>${solo('ভাষা', 'Language')}</h2><div class="chips">${LANGS.map(x => `<button data-lang="${x[0]}" lang="${x[0] == 'en' ? 'en' : 'bn'}" aria-pressed="${x[0] == mode}">${x[1]}</button>`).join('')}</div>
<div class="mb2"><button class="btn" id="mdk">${icon(dark ? I.sun : I.moon)}${dark ? solo('আলো করুন', 'Light mode') : solo('অন্ধকার করুন', 'Dark mode')}</button><button class="btn" id="mset">${icon(I.gear)}${solo('সেটিং', 'Settings')}</button></div>${installBox()}</div>
<nav class="mi1" ${lab('সাইটের তথ্য', 'About this site')}>${G.at(-1)[1].map(k => `<a href="${to(k)}">${name1(k)}</a>`).join('')}</nav>${madeBy('inm')}</div>`;
  $('#mset').onclick = () => { d.close(); settings(); };
  $('#mdk').onclick = () => { store.set('dark', !dark); setTheme(); menu(); $('#mdk').focus(); };
  openDialog(d);
}

/* light, dark, or whatever the device uses */
const night = matchMedia('(prefers-color-scheme:dark)');
const setTheme = () => { DOC.dataset.theme = store.get('dark', night.matches) ? 'dark' : 'light'; tint(); };
night.addEventListener?.('change', setTheme);

function settings() {
  const d = $('#set'), dk = store.get('dark', null), from = d.open && document.activeElement?.closest('.seg')?.id;      // redrawn after a choice
  d.innerHTML = `<div class="dl"><div class="sh"><h2>${solo('সেটিং', 'Settings')}</h2>${closeBtn()}</div>
<div class="fd"><span>${solo('ভাষা', 'Language')}</span>${seg('sl', LANGS.map(x => [x[0], x[1]]), mode, ['ভাষা', 'Language'])}</div>
<div class="fd"><span>${solo('রং', 'Theme')}</span>${seg('sth', [['', solo('ডিভাইসের মতো', 'Same as device')], ['false', solo('আলো', 'Light')], ['true', solo('অন্ধকার', 'Dark')]], dk == null ? '' : String(dk), ['রং', 'Theme'])}</div>
<div class="fd"><label for="az">${solo('আরবি লেখার আকার', 'Arabic text size')}</label>${sizeInput('az')}</div>
<div class="fd"><label for="sr">${solo('শব্দের উচ্চারণের গতি', 'Speed of spoken words')}</label><input type="range" id="sr" min=".5" max="1.1" step=".1" value="${rate}"></div>
<div class="fd"><label for="sq1">${solo('কুরআনের ক্বারী', 'Qur’an reciter')}</label><select id="sq1">${QARI.map(q => `<option value="${q[0]}"${q == qari() ? ' selected' : ''}>${plain(q[1], q[2])}</option>`).join('')}</select></div>
<div class="sw"><label for="ptr">${solo('শব্দের নিচে উচ্চারণ দেখান', 'Show pronunciation under words')}</label><input type="checkbox" id="ptr"${document.body.classList.contains('x-tr') ? '' : ' checked'}></div>
${canPulse() ? `<div class="sw"><label for="vib">${solo('উত্তর দিলে ফোন হালকা কাঁপুক', 'A light vibration when you answer')}</label><input type="checkbox" id="vib"${store.get('vib', true) ? ' checked' : ''}></div>` : ''}
<button class="btn" id="rs">${solo('সব অগ্রগতি মুছুন', 'Delete all progress')}</button></div>`;
  $('#sl').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    choose(b.dataset.v);
    settings();
  };
  $('#sth').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    if (b.dataset.v) store.set('dark', b.dataset.v == 'true'); else try { localStorage.removeItem('mdn_dark'); } catch {}
    setTheme();
    settings();
  };
  wireSize('az');
  $('#sr').onchange = e => { rate = +e.target.value; store.set('rate', rate); speak('السَّلَامُ عَلَيْكُمْ'); };
  $('#sq1').onchange = e => store.set('qari', e.target.value);
  $('#ptr').onchange = e => { document.body.classList.toggle('x-tr', !e.target.checked); store.set('notr', !e.target.checked); };
  if ($('#vib')) $('#vib').onchange = e => { store.set('vib', e.target.checked); pulse('ok'); };
  let sure = false;
  $('#rs').onclick = () => {
    if (!sure) { sure = true; $('#rs').innerHTML = solo('নিশ্চিত? আবার চাপ দিন', 'Are you sure? Tap again'); return; }
    forget();
    d.close();
    if (cur == 'home') route(true); else nav('home');
    toast('সব অগ্রগতি মুছে গেছে।', 'All progress has been deleted.');
  };
  if (from) $(`#${from} [aria-pressed="true"]`).focus(); else openDialog(d);
}

/* a line at the top for visitors whose browser speaks the site's other language; boot.js decides who sees it */
function otherLanguage() {
  const l = DOC.lang == 'bn' ? 'en' : 'bn';
  $('#bar').innerHTML = `<div class="wrap" lang="${l}"><span>${l == 'bn' ? 'এই সাইট বাংলায়ও আছে।' : 'This site is also available in English.'}</span><a class="btn sm g" data-lang="${l}" href="${other(l)}">${l == 'bn' ? 'বাংলায় দেখুন' : 'Switch to English'}</a><button class="ico" id="bx" aria-label="${l == 'bn' ? 'বন্ধ করুন' : 'Close'}">${icon(I.x)}</button></div>`;
  $('#bx').onclick = () => { DOC.classList.remove('sug'); store.set('lb', 1); };
}

/* keep the site on the phone like an app */
let installer = null;
const installBox = () => (SITE && !HASH ? `<div class="inst"${installer ? '' : ' hidden'}>${icon(I.down)}<span><b>${solo('ফোনে অ্যাপ হিসেবে রাখুন', 'Keep it on your phone')}</b><small>${solo('ইন্টারনেট ছাড়াও খুলবে।', 'It opens even without the internet.')}</small></span><button class="btn p" data-ib>${solo('রাখুন', 'Install')}</button></div>` : '');
const showInstall = () => { for (const p of $$('.inst:not(#ofl)')) p.hidden = !installer; };

/* Save what is not on the device yet: every picture, the Arabic text and the translations the reader has chosen. Lessons and
   code are kept by the service worker already. Same place as KEPT in sw.js. */
const offlineBox = () => (!BUILD && SITE && !HASH && window.caches ? '<div class="inst" id="ofl"></div>' : '');
async function saveOffline(tick) {
  const list = await (await fetch(ROOT + 'img/list.json')).json();
  await saveKept([...list.map(n => `img/${n}.webp`), ...new Set(['ar', 'lat', ...chosen()].map(l => `q/${l}.js`))], tick);
}
async function saveKept(files, tick) {
  const c = await caches.open('madinah ' + new URL(ROOT).pathname + ' kept'), want = files.map(u => ROOT + u);
  let next = 0, ready = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < want.length) {
      const u = want[next++];
      if (!await c.match(u)) {
        const r = await fetch(u);
        if (!r.ok) throw new Error(u);
        await c.put(u, r);
      }
      tick(++ready / want.length);
    }
  }));
  navigator.storage?.persist?.().catch(() => {});                                 // ask the browser not to clear it by itself
}
function showOffline() {
  const h = $('#ofl');
  if (!h) return;
  const saved = store.get('off', 0);
  h.innerHTML = `${icon(saved ? I.tick : I.down)}<span><b>${saved ? solo('এই ডিভাইসে সেভ করা আছে', 'Saved on this device') : solo('ইন্টারনেট ছাড়া পড়ার জন্য সেভ করুন', 'Save it for offline use')}</b><small>${solo('সব লেসন, ছবি আর আপনার বেছে নেওয়া অনুবাদসহ পুরো কুরআন, প্রায় ৫ MB। শুধু তিলাওয়াত শুনতে ইন্টারনেট লাগবে।', 'All lessons and pictures, and the whole Qur’an with your chosen translation: about 5 MB. Only the recitation needs the internet.')}</small></span><button class="btn${saved ? '' : ' p'}" id="osv">${saved ? solo('আবার সেভ করুন', 'Save again') : solo('সেভ করুন', 'Save')}</button>`;
  $('#osv').onclick = async e => {
    const b = e.currentTarget, bar = document.createElement('span');
    b.disabled = true;
    bar.className = 'bar';
    bar.innerHTML = '<i style="width:0"></i>';
    h.append(bar);
    try {
      await saveOffline(p => { bar.firstChild.style.width = p * 100 + '%'; });
      store.set('off', 1);
      toast('সেভ হয়েছে। এখন ইন্টারনেট ছাড়াও চলবে।', 'Saved. It now works without the internet.');
    } catch { toast('সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'Not saved. Check your connection and try again.'); }
    showOffline();
  };
}
