/* ---------- addresses ----------
   Inside the app a page is a short route: "home", "12/r", "read/2:255".
   to(route) gives the link for it, nav(route) goes there. */
const PAGES = {
  home: '', lessons: 'lessons/', abc: 'alphabet/', top: '125-words/', quran: 'quran/', review: 'practice/', tables: 'grammar-tables/',
  words: 'dictionary/', me: 'progress/', tafheem: 'tafheem/', sirah: 'sirah/', level: 'find-your-level/', about: 'about/', faq: 'faq/', sources: 'sources/',
  privacy: 'privacy/', terms: 'terms/', contact: 'contact/', accessibility: 'accessibility/',
};
const QSUB = { words: 'word-by-word', dua: 'prayers', all: 'examples', saved: 'saved' };
const GSUB = { cards: 'today', pairs: 'pairs', sprint: 'sprint', gap: 'missing-word', listen: 'listen', mix: 'mixed' };
const SSUB = { w: 'words', r: 'rules', d: 'dialogue', q: 'quran', p: 'practice' };
const flip = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const slug = t => norm(t.replace(/-/g, ' ')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rslug = s => s + '-' + slug(QN[s - 1][1]);                     // 2-al-baqarah
const wslug = k => (SU[k].k ? 'ayat-al-kursi' : slug(QN[SU[k].s - 1][1]));

function path(r) {
  const [h, s = ''] = r.split('/');
  if (+h) return `lessons/book-${L[h - 1].bk}/lesson-${L[h - 1].no}/` + (s && s != 'w' ? '#' + SSUB[s] : '');
  if (h == 'lessons') return 'lessons/' + (+s ? `book-${s}/` : '');
  if (h == 'quran') return 'quran/' + (!s ? '' : QSUB[s] ? QSUB[s] + '/' : `word-by-word/${wslug(+s)}/`);
  if (h == 'read') { const [a, b] = s.split(':'); return `quran/${rslug(a)}/` + (b ? '#' + b : ''); }
  if (h == 'review') return 'practice/' + (s ? GSUB[s] + '/' : '');
  if (h == 'sirah') return 'sirah/' + srPath(s);
  return (PAGES[h] ?? '') + (s ? '#' + s : '');
}
/* the other way round; null when the address is not one of ours */
function unpath(p, hash = '') {
  const [a, b, c, d] = p.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').split('/');
  try { hash = decodeURIComponent(hash.replace(/^#/, '')); } catch { hash = ''; }      // a link that was cut off
  if (!a) return older(hash);
  if (a == 'lessons') {
    const bk = b && +b.replace('book-', ''), no = c && +c.replace('lesson-', '');
    if (!b) return 'lessons';
    if (!no) return bk >= 1 && bk <= 8 ? 'lessons/' + bk : null;
    const i = L.findIndex(l => l.bk == bk && l.no == no), x = flip(SSUB)[hash];
    return i < 0 ? null : i + 1 + (x && x != 'w' ? '/' + x : '');
  }
  if (a == 'quran') {
    if (!b) return 'quran';
    if (b == 'word-by-word' && c) { const k = SU.findIndex((_, k) => wslug(k) == c); return k < 0 ? null : 'quran/' + k; }
    if (flip(QSUB)[b]) return 'quran/' + flip(QSUB)[b];
    const s = parseInt(b), v = parseInt(hash);
    return QN[s - 1] ? 'read/' + s + (v > 0 && v <= QN[s - 1][2] ? ':' + v : '') : null;
  }
  if (a == 'practice') return b ? (flip(GSUB)[b] ? 'review/' + flip(GSUB)[b] : null) : 'review';
  if (a == 'sirah') return srUnpath([b, c, d], hash);
  const k = flip(PAGES)[a + '/'];
  return k ? k + (k == 'tafheem' && hash ? '/' + hash : '') : null;
}
/* a link from before every page had an address of its own: index.html#read/2:255 */
function older(hash) {
  const [h] = hash.split('/');
  try {
    const [p, x] = path(hash).split('#'), r = p && unpath(p, x);
    if (r) return r;
  } catch { /* there is no such page */ }
  return h == 'read' ? 'quran' : ['lessons', 'quran', 'review'].includes(h) ? h : 'home';
}
const langRoot = (l = DOC.lang) => ROOT + (l == 'bn' ? 'bn/' : '');
const to = r => (!HASH ? langRoot() + path(r) : (SITE ? langRoot() + 'index.html' : '') + '#' + r);
/* this page in the other language; Tafheem and the Sirah are in Bangla only, so from there English opens the Qur'an or the home page */
const other = l => {
  const r = l != 'en' ? cur : cur.startsWith('tafheem') ? 'quran' : cur.startsWith('sirah') ? 'home' : cur;
  return langRoot(l) + (HASH ? 'index.html#' + r : path(r));
};
const here = () => {
  if (HASH) return location.hash.slice(1) || DOC.dataset.route || 'home';
  const base = langRoot(), u = location.origin + location.pathname;
  return u.startsWith(base) ? unpath(u.slice(base.length), location.hash) ?? (DOC.dataset.route || 'home') : DOC.dataset.route || 'home';
};
function nav(r) {
  if (HASH) {
    if (SITE && !/\/(bn\/)?(index\.html)?$/.test(location.href.split('#')[0].slice(ROOT.length - 1))) location.href = to(r);
    else location.hash = r;
    return;
  }
  history.scrollRestoration = 'manual';
  if (to(r) != location.href) { history.replaceState({ ...trail, ...spot() }, ''); history.pushState(null, '', to(r)); } else if (r == cur) toTop();
  route();
}
/* a tap on the place you are in: back to its top */
const toTop = () => scrollTo({ top: 0, behavior: calm.matches || scrollY > innerHeight * 4 ? 'instant' : 'smooth' });

/* The way back: the page the reader came from lies n steps back in the browser's history. The steps of a lesson, the verses of a
   surah and neighbouring lessons are one place. Every address that was visited keeps its own way back in history.state, and how far
   the page was read: a weak phone drops a page that is not looked at and loads it again, and then nothing else remembers. */
let trail = { n: 0 };
const place = r => { const [h, s = ''] = r.split('/'); return +h ? 'lesson' : h == 'read' || h == 'tafheem' ? h : h == 'sirah' ? 'sirah/' + srPlace(s) : r; };
function follow(was, now) {
  if (history.state?.n != null) trail = history.state;                             // back, forward, or loaded again
  else {
    trail = !was ? { n: 0 } : place(was) == place(now) ? { from: trail.from, n: trail.n + 1 } : { from: was, n: 1 };
    history.replaceState(trail, '');
  }
}

let cur = '', shown = 0, lastY = 0, popped = false, landing = 0;                   // landing: how far down the page opens
const pos = {};
const spot = () => ({ y: Math.round(HASH ? lastY : scrollY), v: cur.startsWith('read/') && store.get('read') });      // v: in a surah the verse is surer than the height
/* loaded again, the browser itself finds the place; while the app is here, the app does */
const finds = who => { if (!HASH) history.scrollRestoration = who; };
addEventListener('pagehide', () => finds('auto'));
document.addEventListener('visibilitychange', () => finds(document.hidden ? 'auto' : 'manual'));
addEventListener('pageshow', e => e.persisted && finds('manual'));
addEventListener('scroll', () => { lastY = scrollY; }, { passive: true });
addEventListener('popstate', () => {
  popped = history.state != null;                                                  // without a state it is a new address, typed or set, and not the way back
  if (!HASH) route();
});
addEventListener('hashchange', () => { if (HASH) { route(); popped = false; } });

/* our own links change the page without loading it again */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  popped = false;
  if (a.id == 'back' && trail.from) { e.preventDefault(); return history.go(-trail.n); }
  if (HASH) return void (a.hash && a.hash == location.hash && toTop());
  const u = new URL(a.href), base = langRoot(), p = u.origin + u.pathname;
  if (a.getAttribute('href')[0] == '#' || !p.startsWith(base) || (DOC.lang == 'en' && p.startsWith(ROOT + 'bn/'))) return;
  const r = unpath(p.slice(base.length), u.hash);
  if (r == null) return;
  e.preventDefault();
  nav(r);
});

let fkey = null, keyer = null;                                        // keys the open card or question listens to
function route(force) {
  const r = here();
  let [h, s] = r.split('/');
  if (!P[h] && !L[h - 1]) h = 'home';
  const key = h + (s ? '/' + s : '');
  if (key == cur && !force) return;
  if (!BUILD && !force) follow(cur, key);
  const was = cur, same = +h && was.split('/')[0] == h, back = popped, first = !shown;
  /* another verse of the surah that is already open */
  if (!force && !back && h == 'read' && s?.includes(':') && was.split(':')[0] == 'read/' + s.split(':')[0] && window.readTo) { cur = key; return window.readTo(s); }
  popped = false;
  if (was && !force) pos[was] = spot();                                           // after "#" the browser has moved already
  cur = key;
  keyer = fkey = main.onclick = null;
  for (const d of $$('dialog[open]')) d.close();
  window.topSync = window.readTo = window.rscroll = null;
  if (RE.k && !RE.flow) rstop();
  if (window.speechSynthesis && !BUILD) speechSynthesis.cancel();
  const stay = same && !force && $('#lesson'), old = back && (pos[key] || history.state) || {};
  landing = old.y || 0;
  const m = stay ? step(s) : P[h] ? P[h](s || '') : lesson(+h, s);
  shown++;
  meta(m);
  shell(h);
  if (first && !BUILD) { if (s && !DOC.dataset.route?.includes('/' + s)) land(h, s); if (!scrollY) arrive(m); return m; }
  if (force) return m;
  if (!stay) { main.classList.remove('go'); void main.offsetWidth; main.classList.add('go'); }
  if (stay) jump(back ? old.y || 0 : $('.steps').offsetTop - 62);
  else if (h == 'read' && old.y > 400 && parseInt(old.v) == parseInt(s)) window.readTo(old.v, true);
  else if (!(h == 'read' && s && !back)) { jump(old.y || 0); if (!back) arrive(m); }
  if (!BUILD) main.focus({ preventScroll: true });
  return m;
}
/* Go to a place further down and stay there. What stands above it may still change its height, most of all when the fonts
   arrive: then go there again, before anybody sees the difference, until the reader moves. */
let staying = null;
function stayAt(go) {
  staying?.abort();
  const now = staying = new AbortController(), { signal } = now, key = cur, see = new ResizeObserver(() => (cur == key ? go() : now.abort()));
  signal.onabort = () => see.disconnect();
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown', 'click']) addEventListener(e, () => now.abort(), { passive: true, signal });
  go();
  see.observe(main);
  setTimeout(() => now.abort(), 9000);
}
/* a page may open at a place further down: m.at finds it */
const arrive = m => { if (m?.at?.()) stayAt(() => m.at()?.scrollIntoView({ block: 'start', behavior: 'instant' })); };
/* a link straight to a step of a lesson */
const land = (h, s) => { if (+h && s != 'w') stayAt(() => jump($('.steps').offsetTop - 62)); };

/* The website's pages arrive as finished HTML, and when the app starts it draws the same page once more. This lets that first
   drawing change only what is different: what the reader already sees stays where it is, without a blink. */
let leave = () => {};                                                             // leave(box): what the box shows stays until it is drawn again
function takeOver(draw) {
  const E = Element.prototype, H = Object.getOwnPropertyDescriptor(E, 'innerHTML'), aside = document.implementation.createHTMLDocument('');
  const old = new Map();                                                         // boxes the page leaves empty for now -> what they held
  const fit = (a, b) => {
    const A = [...a.childNodes], B = [...b.childNodes];
    if (!B.length) return A.length && old.set(a, A);
    B.forEach((n, i) => {
      const o = A[i];
      if (!o) a.append(n);
      else if (o.isEqualNode(n)) return;
      else if (o.nodeType == 3 && n.nodeType == 3) o.data = n.data;
      else if (o.nodeType != 1 || o.nodeName != n.nodeName || o.id != n.id) o.replaceWith(n);
      else {
        for (const { name, value } of n.attributes) if (o.getAttribute(name) != value && o[name] !== value) o.setAttribute(name, value);
        for (const { name } of [...o.attributes]) if (!n.hasAttribute(name) && name != 'open') o.removeAttribute(name);
        fit(o, n);
      }
    });
    for (const o of A.slice(B.length)) o.remove();
  };
  Object.defineProperty(E, 'innerHTML', {
    ...H, set(html) {
      const n = aside.importNode(this, false);
      H.set.call(n, html);
      old.delete(this);
      fit(this, n);
    },
  });
  leave = box => old.delete(box);
  try { draw(); } finally { Object.defineProperty(E, 'innerHTML', H); leave = () => {}; }
  for (const nodes of old.values()) for (const o of nodes) o.remove();
}

/* title, description and the addresses search engines read */
let META = {};
function meta(m = {}) {
  META = m;
  const name = siteName();
  const t = m.t ? plain(...m.t) : '';
  document.title = t ? `${t} | ${name}` : m.full ? plain(...m.full) : name;
  if (HASH || BUILD) return;
  const set = (q, a, v) => $(q)?.setAttribute(a, v);
  if (m.d) set('meta[name="description"]', 'content', plain(...m.d));
  const at = l => (CFG.url && !location.href.startsWith(CFG.url) ? location.href.split('#')[0] : langRoot(l) + path(cur).split('#')[0]);
  const link = (rel, l, href) => {
    let x = $(`link[rel="${rel}"]${l ? `[hreflang="${l}"]` : ''}`);
    if (!x) { x = document.createElement('link'); x.rel = rel; if (l) x.hreflang = l; document.head.append(x); }
    x.href = href;
  };
  link('canonical', '', at(DOC.lang));
  if (!m.one) { link('alternate', 'en', at('en')); link('alternate', 'bn', at('bn')); link('alternate', 'x-default', at('en')); }
}
