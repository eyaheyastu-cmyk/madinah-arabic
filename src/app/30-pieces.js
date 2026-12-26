/* ---------- the pieces lessons are made of ---------- */
const plural = v => {
  if (!v.p) return '';
  const k = { '~': ['বর্তমান', 'present'], '^': ['একবচন', 'singular'] }[v.p[0]] || ['বহুবচন', 'plural'];
  return `<span class="pl">${solo(...k)} ${ar(v.p.replace(/[~^]/, ''))}</span>`;
};
const inQuran = v => (v.y ? `<button class="qb" data-y="${v.a}">${icon(I.moon)}${solo('কুরআনে', 'In the Qur’an')}</button>` : '');
const word = v => v.i
  ? `<div class="vc"><button class="hit" data-say="${v.a}">${pic(v.i)}${ar(v.a, 'big')}${tr(v)}${st(v.b, v.e)}${plural(v)}</button>${inQuran(v)}</div>`
  : `<div class="vr"><button class="hit" data-say="${v.a}">${st(v.b, v.e)}<span class="r">${ar(v.a, 'big')}${tr(v)}${plural(v)}</span></button>${inQuran(v)}</div>`;
const words = vs => {
  const p = vs.filter(v => v.i), t = vs.filter(v => !v.i);
  return (p.length ? `<div class="vg">${p.map(word).join('')}</div>` : '') + (t.length ? `<div class="vl">${t.map(word).join('')}</div>` : '');
};
const mean = x => `<div class="mean">${tr(x)}${st(x.b, x.e)}</div>`;
const example = x => `<div class="ex">${say(x.a)}${mean(x)}${ar(x.a, 'big')}</div>`;

/* one table cell. Arabic can be tapped to hear it; "كِتَابٌ (book)" keeps its meaning beside it */
function cell(b, e, mute) {
  const t = mode == 'en' ? e || b : b;
  const hear = s => (mute ? ar(s) : ar(s, '', ` data-say="${clean(s)}"`));
  if (ARB.test(t) && !BN.test(t) && !LT.test(t)) return t.length > 1 && !/ـ/.test(t) ? hear(t) : rich(t);
  const m = t.match(/^([^()]*[\u0600-\u06ff][^()]*) \((.+)\)$/);
  if (m && !BN.test(m[1]) && !LT.test(m[1])) {
    const g = (e || '').match(/\((.+)\)$/);
    return `${hear(m[1])} <span class="in">(${g ? two(m[2], g[1]) : rich(m[2])})</span>`;
  }
  return !e || bd(e) == b || mode != 'both' ? rich(t) : st(b, e);
}
const table = x => `<div class="tw"><table>${x.r.map((r, i) =>
  `<tr>${r.map((c, j) => (i || !c ? `<td>${cell(c, x.e?.[i][j])}</td>` : `<th scope="col">${cell(c, x.e?.[0][j], 1)}</th>`)).join('')}</tr>`).join('')}</table></div>`;
const tip = (b, e) => `<div class="tip">${icon(I.tip)}<div class="rich">${two(b, e)}</div></div>`;
const RULE = {
  T: x => `<div class="t rich">${two(x.b, x.e)}</div>`,
  X: example,
  B: table,
  N: x => tip(x.b, x.e),
};
const rule = r => `<article class="rule"><div class="rh"><h3>${st(r.b, r.e)}</h3>${r.x.some(x => x.k == 'B')
  ? `<button class="btn sm cv" aria-pressed="false">${icon(I.eye)}${solo('ঢেকে যাচাই', 'Cover and test')}</button>` : ''}</div>${r.x.map(x => RULE[x.k](x)).join('')}</article>`;

const bookName = b => ['বই ' + bd(b), 'Book ' + b];
const lessonName = l => [`বই ${bd(l.bk)}, লেসন ${bd(l.no)}`, `Book ${l.bk}, Lesson ${l.no}`];

/* a verse of the Qur'an with its source, meaning and buttons */
const shownVerse = new Map();
let verseN = 0;
function ayah(q, c = '', top = '') {
  const k = rkey(q.r), id = String(++verseN);
  shownVerse.set(id, q);
  if (shownVerse.size > 900) shownVerse.delete(shownVerse.keys().next().value);
  return `<article class="ay ${c}" data-q="${id}">${top}${verseHead(q)}<div class="ab"><span class="ar txt" lang="ar" dir="rtl">${q.w
    .map((w, i) => (q.h.includes(i) ? `<b>${w}</b>` : w)).join(' ')}<span class="med">${N(q.r.split(':')[1].split('-')[0])}</span></span>${mode == 'en' && q.l ? `<p class="tr" lang="ar-Latn">${q.l}</p>` : ''}<div class="m rich">${two(q.b, q.e)}</div></div>${
    q.n || q.ne ? `<div class="note rich">${two(q.n, q.ne)}</div>` : ''}${verseActs(k)}</article>`;
}
const wordTop = v => `<div class="wt">${ar(v.a)}${inl(v.b, v.e)}</div>`;

/* ---------- the coloured band at the top of a page ---------- */
const crumbs = c => (c.length ? `<nav class="crumb" ${lab('আপনি এখানে', 'You are here')}>${c.map(([r, b, e]) => (r ? `<a href="${to(r)}">${solo(b, e)}</a>` : `<span>${solo(b, e)}</span>`)).join('')}</nav>` : '');
const head = ({ k = '', bk, star = 8, up = [], t, p = '', side = '', c = '' }) =>
  `<header class="ph ${c}" data-k="${k}"${bk ? ` data-bk="${bk}"` : ''}><div class="wrap">${star ? rosette(star) : ''}<div class="pt">${crumbs(up)}<h1>${t}</h1>${p ? `<div class="pp rich">${p}</div>` : ''}</div>${side}</div></header>`;
const sec = (html, c = '') => `<section class="sec ${c}"><div class="wrap">${html}</div></section>`;
/* an Arabic word or sentence with its reading beside or below it */
const beside = (...x) => `<span class="bes">${x.join('')}</span>`;
const seg = (id, o, v, label) => `<div class="seg" id="${id}" role="group" ${label ? lab(...label) : ''}>${o.map(x => `<button data-v="${x[0]}" aria-pressed="${x[0] == v}">${x[1]}</button>`).join('')}</div>`;
