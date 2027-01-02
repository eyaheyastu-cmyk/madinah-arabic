/* ---------- Sirah and the companions ----------
   A section of its own, in Bangla only. Its code, styles and texts are as large as the rest of the app and many visits never open it, so
   they wait in js/sirah, css/sirah and s/ (made from src/sirah/ and content/sirah/) and come with the first of its pages. Here is only
   what the app must know before that: the addresses, how the parts are fetched, and what the reader has done.
   A route has two parts, so what is below a page follows a dot: sirah/life.5.3 is the third part of chapter 5 of the first book. */
const SBOOK = { life: 'noble-life', raheeq: 'ar-raheeq', sahaba: 'hayatus-sahabah', simple: 'islam-simplified' }, SANY = Object.keys(SBOOK).join('|');
const SPAGE = { tareq: 'tareq-al-suwaidan', munajjid: 'saleh-al-munajjid', library: 'library', topics: 'topics', people: 'people', map: 'map', time: 'timeline', photos: 'photos', words: 'words', verses: 'verses', games: 'games', saved: 'saved', search: 'search', about: 'about' };
const srPath = s => {
  const [a, b = '', c = '', d = ''] = s.split('.');
  if (SBOOK[a]) return `${SBOOK[a]}/${b && b + '/'}${c && c + '/'}${d && '#' + d}`;
  if (a == 'p' || a == 'g') return `${a == 'p' ? 'people' : 'games'}/${b}/`;
  return a ? `${SPAGE[a]}/${b && '#' + b}` : '';
};
function srUnpath([a, b, c], hash) {
  if (!a) return 'sirah';
  const k = flip(SBOOK)[a], id = /^[\w-]+$/.test(hash) ? '.' + hash : '';
  if (k) return [b, c].some(x => x && !/^\d+$/.test(x)) ? null : `sirah/${k}${b ? '.' + +b : ''}${c ? '.' + +c + id : b && id ? '.' + id : ''}`;
  if (b) return /^[\w-]+$/.test(b) && !c ? (a == 'people' ? 'sirah/p.' + b : a == 'games' ? 'sirah/g.' + b : null) : null;
  return flip(SPAGE)[a] ? `sirah/${flip(SPAGE)[a]}${id}` : null;
}
/* the parts of a book, its chapters, and the people are one place each: the way back leads out of the book */
const srPlace = s => s.replace(RegExp(`^(${SANY})\\.\\d+(\\.\\d.*)?(\\.\\..*)?$`), (_, b, u) => b + (u ? '.u' : '.c')).replace(/^([pg]|map|time|photos|words)\..*/, '$1');

/* what the reader has done here */
const SRKEYS = ['srd', 'srm', 'srs', 'srp', 'srz', 'srt', 'srl'];                 // parts read, marks and notes, saved pages, the last page, size of the letters, which text, which language
const srSaved = () => {
  const o = store.get('srp', null) || {};
  return RegExp(`^(${SANY})\\.\\d+\\.\\d+(\\.f\\d+)?$`).test(o.r) && typeof o.t == 'string' && !/[<&]/.test(o.t) ? o : null;      // out of a backup it could be anything
};
/* the same out of a backup: only what has the right form is taken */
function srTake(o) {
  const part = x => typeof x == 'string' && RegExp(`^(${SANY})\\.\\d{1,2}\\.\\d{1,3}$`).test(x), obj = v => v && typeof v == 'object' && !Array.isArray(v), int = v => Number.isInteger(v) && v >= 0 && v < 1e6;
  const mark = m => Array.isArray(m) && /^[sf]$/.test(m[0]) && m.slice(1, 4).every(int) && m[3] > m[2] && [1, 2, 3].includes(m[4]) && typeof m[5] == 'string' && typeof m[6] == 'string';
  if (obj(o.srd)) store.set('srd', Object.fromEntries(Object.entries(o.srd).filter(([k, v]) => part(k) && int(v))));
  if (Array.isArray(o.srs)) store.set('srs', o.srs.filter(part));
  if (obj(o.srm)) store.set('srm', Object.fromEntries(Object.entries(o.srm).filter(([k, v]) => part(k) && Array.isArray(v)).map(([k, v]) => [k, v.filter(mark).map(m => m.slice(0, 7))])));
  if (obj(o.srp)) store.set('srp', { r: o.srp.r, t: o.srp.t });
  if (o.srz >= 0.85 && o.srz <= 1.5) store.set('srz', +o.srz);
  if (/^[sf]$/.test(o.srt)) store.set('srt', o.srt);
  if (/^(bn|two|en)$/.test(o.srl)) store.set('srl', o.srl);
  SR?.again();
}

/* ---- the section in the rest of the app: a band on the home page, the books on the page about the reader's progress */
const srPic = i => window.SIRAHPICS?.[i] ?? `${ROOT}img/sirah/${String(i).padStart(3, '0')}.webp`;
const SRNAME = { raheeq: 'আর-রাহীকুল মাখতুম', life: 'মহান জীবন', sahaba: 'হায়াতুস সাহাবাহ্', simple: 'সহজ ইসলাম' };
const srHome = () => {
  const l = BUILD ? null : srSaved();
  return `<section class="band srb"><div class="wrap split"><div><h2>সীরাহ ও সাহাবা</h2><p>নবীজি <span class="sr-hn" lang="ar">ﷺ</span> এর জীবন আর তাঁর সাহাবিদের কথা, তিনটা বড় বই থেকে সহজ বাংলায়। সাথে আসল মানচিত্র, বছর ধরে সময়রেখা আর ${bd(CFG.sirah.photos)}টা ছবি।</p>
<div class="row"><a class="btn g" href="${to(l ? 'sirah/' + l.r : 'sirah')}">${l ? 'চালিয়ে যান' : 'পড়া শুরু করি'}</a><a class="btn gl" href="${to('sirah/time')}">${icon(I.path)}সময়রেখা</a><a class="btn gl" href="${to('sirah/map')}">${icon(I.map)}মানচিত্র</a></div>${l ? `<p class="srl">${icon(I.mark)}<span>যেখানে ছিলেন: ${rich(l.t)}</span></p>` : ''}</div>
<div class="srh">${[['raheeq', 32], ['life', 61], ['sahaba', 57]].map(([b, p]) => `<a href="${to('sirah/' + b)}"><span><img src="${srPic(p)}" alt="" width="310" height="434" loading="lazy" decoding="async"></span><b>${SRNAME[b]}</b></a>`).join('')}</div></div></section>`;
};
const srOn = () => {
  const l = srSaved();
  return l && mode != 'en' ? `<a class="cont ph1" href="${to('sirah/' + l.r)}">${icon(I.dome)}<span><small>সীরাহতে যেখানে ছিলেন</small><b>${rich(l.t)}</b></span>${icon(I.right)}</a>` : '';
};
const srMe = () => {
  const K = BUILD ? [] : Object.keys(store.get('srd', {}));
  return mode == 'en' ? '' : `<h2 class="mt4">সীরাহ ও সাহাবা</h2><div class="bb1 w">${Object.keys(SRNAME).map(b => { const n = CFG.sirah[b], k = K.filter(x => x.startsWith(b + '.')).length; return `<a href="${to('sirah/' + b)}"><span>${SRNAME[b]}</span><span class="bar"><i style="width:${(k / n) * 100}%"></i></span><span>${bd(k)}/${bd(n)}</span></a>`; }).join('')}</div>`;
};
let srAsked = '';                                                                 // what was typed in the search of the whole app
const srSearch = q => { srAsked = q; if (cur == 'sirah/search') route(true); else nav('sirah/search'); };

/* ---- fetching. In the copy that is one file the parts are packed inside it, elsewhere each is a file */
const SRFILE = (DOC.dataset.sirah || 'js/sirah.js css/sirah.css s/index.js').split(' ');
const srPack = (window.SIRAHPACKS ??= {}), srWait = {};                            // on a page of the section some texts came before the app
window.SIRAHPACK ??= (n, o) => { srPack[n] = o; };
const srAdd = (tag, u) => new Promise((ok, no) => {
  const x = document.createElement(tag);
  if (tag == 'link') { x.rel = 'stylesheet'; x.href = ROOT + u; } else x.src = ROOT + u;
  x.onload = ok;
  x.onerror = () => { x.remove(); no(new Error(u)); };
  document.head.append(x);
});
const once = (k, f) => (srWait[k] ??= f().catch(e => { delete srWait[k]; throw e; }));
/* one text: "life-5", "quiz", "map" */
const srGet = n => (n in srPack ? srPack[n] : once(n, async () => {
  const z = $('#s-' + n);
  if (z) srPack[n] = JSON.parse(await unzip(z.textContent.trim())); else await srAdd('script', window.SIRAH.files?.[n] ?? `s/${n}.js`);
  return srPack[n];
}));
const srIndex = () => (window.SIRAH ? 0 : once('/index', async () => {
  const z = $('#s-index');
  if (z) window.SIRAH = JSON.parse(await unzip(z.textContent.trim())); else await srAdd('script', SRFILE[2]);
}));
let SR = null;                                                                    // { page, needs, name }: the section, once it is here
const srTools = () => ({
  DOC, SITE, BUILD, HASH, ROOT, HOSTED, CFG, $, $$, store, today, hit, bump, streak, shuf, norm, loose, undigit, calm, jump, centre, main, bd, rich, icon, I, IMG, ring, rosette, PETALS,
  to, nav, path, toTop, title, more, sec, seg, tip, head, ayah, quiz, verse, need, ref, QN, surahName, juz, city, toast, copyText, share, closeBtn, openSheet, openDialog, sideways, pullable, pulse, canPulse, party,
  narrow, finger, voices: () => voices, sky, strip, em, get: srGet, pack: srPack, saveKept, last: srSaved, settings, asked: () => { const q = srAsked; srAsked = ''; return q; },
  redraw: () => route(true), at: r => { cur = r; if (!HASH) history.replaceState(history.state, '', to(r)); },
  get cur() { return cur; }, set keyer(f) { keyer = f; }, set fkey(f) { fkey = f; },
});
const srReady = s => {
  if (!SR && window.SIRAH && window.SIRAHAPP) SR = SIRAHAPP(srTools());
  return !!SR && SR.needs(s).every(n => n in srPack);
};
const srOpen = async s => {
  await Promise.all([srIndex(), window.SIRAHAPP || once('/js', () => srAdd('script', SRFILE[0])), BUILD || $('link[href*="css/sirah"], #s-css') || once('/css', () => srAdd('link', SRFILE[1]))]);
  srReady(s);
  await Promise.all(SR.needs(s).map(srGet));
};

function sirah(s = '') {
  if (mode == 'en') {                                                             // from an English page, or a copy that was read in English
    if (SITE && !HASH) { location.replace(langRoot('bn') + path(cur)); return {}; }
    setMode('bn');
  }
  if (srReady(s)) return SR.page(s);
  const key = cur, y = landing, t = ['সীরাহ ও সাহাবা', 'সীরাহ ও সাহাবা'], up = [['sirah', ...t], ['', ...t]];
  main.innerHTML = head({ k: 'sirah', star: 0, up, t: t[0] }) + `<div class="wrap srw" aria-busy="true"><p class="ld">আসছে...</p><i></i><i></i><i></i></div>`;
  srOpen(s).then(() => {
    if (cur != key) return;
    const m = route(true);
    if (y) jump(y); else arrive(m);
  }, () => {
    if (cur != key) return;
    /* the site has a new version since this page was opened, and the files have new names: load the page as a whole, once */
    if (SITE && !HASH && navigator.onLine && !DOC.dataset.route?.startsWith('sirah')) return location.replace(to(key));
    $('.srw').innerHTML = `<h2>এই অংশ এখনো আপনার ডিভাইসে নেই</h2><p>খুলতে একবার ইন্টারনেট লাগবে। তারপর ইন্টারনেট ছাড়াও চলবে।</p><button class="btn p mt" id="sr0">আবার চেষ্টা করুন</button>`;
    $('.srw').removeAttribute('aria-busy');
    $('#sr0').onclick = () => route(true);
  });
  return { t, one: true };
}
