/* The app runs in three places:
   - on a website, where every page has its own address (html has data-root)
   - as one offline file or inside another page, where the address stays the same and routes sit after "#"
   - in the build, which asks for each page once and saves it as plain HTML (window.PRERENDER) */
const DOC = document.documentElement;
const SITE = DOC.dataset.root != null;
const BUILD = !!window.PRERENDER;
const HASH = !SITE || location.protocol == 'file:';
const ROOT = SITE ? new URL(DOC.dataset.root || './', location.href).href : '';
const HOSTED = !!window.PICS;                 // the copy that lives inside another page: no outside requests there
const CFG = window.CFG || {};
const { L, AL, SU, DU, TP, TG, QN, QW, PG, ML } = window.DATA;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const kind = x => (Array.isArray(x) ? 'list' : typeof x);
const store = {
  get(k, d) {                                  // a saved value of another kind than d is not trusted
    try {
      const v = JSON.parse(localStorage.getItem('mdn_' + k));
      return v == null || (d != null && kind(v) != kind(d)) ? d : v;
    } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('mdn_' + k, JSON.stringify(v)); } catch {}
  },
};

/* what the learner has done: stays in this browser */
let done = store.get('done', []);             // finished lessons, by number
let seen = store.get('seen', {});             // lesson -> steps opened
let box = store.get('box', {});               // word -> [level, day it is due]
let days = store.get('days', []);
let sdone = store.get('sura', []);
let act = store.get('act', {});               // day -> answers given
let goal = store.get('goal', 20);
let topk = store.get('top', []);              // known words of the 125
let best = store.get('best', 0);
let view = store.get('view', 'grid');
let rate = store.get('rate', 0.8);

const today = () => {
  const d = new Date();
  return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) / 864e5);
};
const hit = () => {
  const t = today();
  if (BUILD || days.includes(t)) return;
  days = [...days, t].slice(-400);
  store.set('days', days);
};
const streak = () => {
  let t = today(), n = 0;
  if (!days.includes(t)) t--;
  while (days.includes(t)) { n++; t--; }
  return n;
};
const todayN = () => act[today()] || 0;
const fresh = () => !done.length && !Object.keys(seen).length && !topk.length;

const shuf = a => {
  a = [...a];
  for (let i = a.length; i > 1;) {
    const j = (Math.random() * i--) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const clean = s => s.replace(/[\[\]]/g, '');
/* For comparing and searching, from strict to forgiving.
   strip: Arabic without vowel signs and hamza, whatever keyboard it was typed on */
const FORM = { ٱ: 'ا', ى: 'ي', ی: 'ي', ک: 'ك', ة: 'ه', ہ: 'ه', ۃ: 'ه' };
const strip = t =>
  String(t).normalize('NFD').replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/[ٱىیکةہۃ]/g, c => FORM[c]).toLowerCase();
/* norm: also without accents, quotes and hyphens; Bangla past its common spelling differences (ি ী, ু ূ, ন ণ, ত ৎ, ঁ, ্) */
const norm = t =>
  strip(t).replace(/[\u0300-\u036f’‘'"ʿʾʼ-]/g, '').replace(/ı/g, 'i')
    .replace(/ক্ব/g, 'ক').replace(/[ঁ্\u200c\u200d]/g, '').replace(/[ীূণৎঈঊ]/g, c => 'িুনতইউ'['ীূণৎঈঊ'.indexOf(c)]);
/* loose: names as people spell them, yaseen for Ya-Sin, kausar for Kawthar, কাউছার for কাওসার. For when nothing else fits */
const loose = t =>
  norm(t).replace(/([a-z])h\b|হ(?=\s|$)/g, '$1').replace(/[^a-z0-9\u0980-\u09ff\u0621-\u064a]/g, '')
    .replace(/th/g, 's').replace(/([dgks])h/g, '$1').replace(/q/g, 'k').replace(/a[uwo]|o[uo]?/g, 'u').replace(/a[eiy]|e[aeiy]?|ie/g, 'i')
    .replace(/[শষছ]/g, 'স').replace(/য(?!়)/g, 'জ').replace(/[ওঔ]/g, 'উ').replace(/ে[াৗ]/g, 'ু').replace(/ঃ/g, '').replace(/(.)\1+/g, '$1');
const undigit = t => t.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const jump = y => scrollTo({ top: y, behavior: 'instant' });            // a page opens at its place, it does not roll there
/* a row of tabs that is wider than a phone: bring the open one into view */
const centre = b => { const r = b?.parentElement; if (r) r.scrollLeft += b.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - b.offsetWidth) / 2; };
const main = $('#main');
