/* ---------- language ----------
   Every text is written as a pair, (Bangla, English).
   mode: 'en' English, 'bn' Bangla, 'both' Bangla with English under it.
   On a website the address decides between English and Bangla; elsewhere the saved choice does. */
const fromBangladesh = () => {
  try {
    return navigator.languages.some(l => /^bn/i.test(l)) || Intl.DateTimeFormat().resolvedOptions().timeZone == 'Asia/Dhaka';
  } catch { return false; }
};
let mode = SITE
  ? DOC.lang == 'en' ? 'en' : !BUILD && store.get('mode') == 'both' ? 'both' : 'bn'
  : store.get('mode') || (fromBangladesh() ? 'both' : 'en');

/* the English data file leaves the Bangla out; code that compares meanings then compares the English */
if (DATA.only == 'en') {
  for (const l of L) {
    l.b = l.e; l.i = l.ie;
    for (const x of [...l.v, ...l.d]) x.b = x.e;
    for (const x of l.v) if (x.y) x.y.b = x.y.e;
    for (const r of l.r) { r.b = r.e; for (const x of r.x) if (x.k != 'B') x.b = x.e; }
    for (const x of l.q) x.b = x.e;
    for (const p of l.p) { p.q = p.qe; p.o = p.oe; p.x = p.xe; }
    for (const w of l.w) w.q = w.qe;
  }
  for (const s of SU) { s.b = s.e; for (const y of s.y) { y.b = y.e; for (const w of y.w) w[1] = w[2]; } }
  for (const d of DU) { d.b = d.e; d.tb = d.te; }
  for (const o of TP) { o.b = o.e; for (const q of [o.y, ...o.x]) q.b = q.e; }
  for (const g of TG) g.b = g.e;
  for (const q of QN) { q[0] = q[1]; q[5] = q[6]; }
}
/* every quoted verse carries the names of its surah */
for (const q of [...L.flatMap(l => [...l.q, ...l.v.flatMap(v => v.y || [])]), ...TP.flatMap(o => [o.y, ...o.x]), ...DU]) [q.sb, q.se] = QN[parseInt(q.r) - 1];

const BN = /[\u0980-\u09ff]/, LT = /[A-Za-z]/, ARB = /[\u0600-\u06ff]/;
const bd = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const hl = s => s.replace(/\[/g, '<b class="h">').replace(/\]/g, '</b>');
const ar = (s, c = '', x = '') => `<span class="ar ${c}" lang="ar" dir="rtl"${x}>${hl(s)}</span>`;
const RUN = /[\u0621-\u06d3ـ\[](?:[\u0600-\u06ff\[\]\s.…←+=]*[\u0600-\u06ff\]…])?/g;
/* Arabic inside a sentence gets its own font and direction */
const rich = s => (ARB.test(s) && !BN.test(s) && !LT.test(s) ? ar(s) : s.replace(RUN, m => (ARB.test(m) ? ar(m) : m)));

const plain = (b, e) => (mode == 'en' ? e : b);                      // one language, for labels and titles
const N = n => (mode == 'en' ? String(n) : bd(n));
const two = (b, e) =>
  mode == 'en' ? rich(e) : mode == 'bn' ? rich(b) : `<span class="b">${rich(b)}</span><span class="e" lang="en">${rich(e)}</span>`;
const st = (b, e) => `<span class="st">${two(b, e)}</span>`;         // English under the Bangla
const inl = (b, e) => `<span class="in">${two(b, e)}</span>`;        // English beside the Bangla
const solo = (b, e) => rich(plain(b, e));                            // one language even when both are on
const lab = (b, e) => `aria-label="${plain(b, e).replace(/"/g, '&quot;')}"`;
const say2 = x => (mode == 'en' ? x.l || x.t : x.t || x.l) || '';    // pronunciation in the reader's own letters
const tr = x => `<span class="tr"${mode == 'en' ? ' lang="ar-Latn"' : ''}>${say2(x)}</span>`;

function setMode(m) {
  mode = m;
  document.body.classList.remove('m-bn', 'm-en', 'm-both');
  document.body.classList.add('m-' + m);
  if (!SITE) DOC.lang = m == 'en' ? 'en' : 'bn';
}
/* the three choices of the language menu */
const LANGS = [['en', 'English', 'ইংরেজি'], ['bn', 'বাংলা', 'Bangla'], ['both', 'বাংলা + English', 'Bangla with English']];
function choose(m) {
  const en = m == 'en';
  store.set('mode', m);
  DOC.classList.remove('sug');
  if (SITE && en != (mode == 'en')) { location.href = other(en ? 'en' : 'bn'); return; }
  setMode(m);
  route(true);
}
