/* ---------- the library: every book of the section on one shelf, with its cover, what kind of book it is, and how far the reader has come.
   The books of the section keep their progress here (read); the two books that are a page of their own keep it in their own page,
   in the same browser (khq-at and khq-read for Khuluqun Azim, see 38-munajjid.js; fic-researchmark for the lectures, see 37-tareq.js) ---------- */
const civMark = () => { if (BUILD) return null; try { const m = localStorage.getItem('fic-researchmark'); return m && /^[\w-]+$/.test(m) ? m : null; } catch { return null; } };
const shelf = () => [
  ...SEERAH.map(b => {
    const B = BOOKS[b], k = doneOf(B.us), n = B.us.length;
    return { k: b, kind: 'সীরাত', n: B.n, by: B.by, c: cover(b, 'big'), href: to('sirah/' + (k ? nextOf(b).id : b)), more: to('sirah/' + b), done: n ? k / n : 0, on: k > 0, what: `${bd(B.ch.length - 1)}টা অধ্যায়, ${bd(n)}টা ${B.part}` };
  }),
  ...TWO.map(b => {
    const B = BOOKS[b], k = doneOf(B.us), n = B.us.length;
    return { k: b, kind: 'দুই ভাষায়', n: B.n, by: B.by, c: realCover(b), href: to('sirah/' + (k ? nextOf(b).id : b + '.0.1')), more: to('sirah/' + b), done: n ? k / n : 0, on: k > 0, what: 'বাংলা আর English পাশাপাশি' };
  }),
  (m => ({ k: 'civ', kind: 'বক্তৃতা', n: CIV.n, by: CIV.by, c: civCover(), href: civAt(m || 'ch1'), more: to('sirah/tareq'), done: null, on: !!m, what: `${bd(CIV.ch.length)}টা বক্তৃতা আর গবেষণাপাঠ` }))(civMark()),
  (w => ({ k: 'khq', kind: 'আখলাক', n: KHQ.n, by: KHQ.by, c: khqCover(), href: w ? khqAt('b' + w.i) : khqAt('c1'), more: to('sirah/munajjid'), done: w ? w.done : 0, on: !!w, what: `${bd(KHQ.ch.length)}টা অধ্যায়, ${bd(khqParts)}টা পরিচ্ছেদ` }))(khqWhere()),
];
const onFirst = all => [...all.filter(x => x.on), ...all.filter(x => !x.on)];          // the books being read first, the rest in shelf order
const shelfCard = x => `<article class="sr-lb" data-sb="${x.k}" data-kind="${x.kind}"><a class="sr-lbc" href="${x.href}" aria-label="${attr(x.n)}">${x.c}</a><div class="sr-lbt"><small>${x.kind}</small><h3><a href="${x.more}">${T(x.n)}</a></h3><p>${x.by}</p><p class="sr-ct">${x.what}</p>
<div class="sr-pr">${x.done == null ? '' : bar(Math.round(x.done * 100), 100)}<span>${x.on ? (x.done == null ? 'যেখানে থেমেছিলেন, সেখান থেকে খুলবে' : `${bd(Math.max(1, Math.round(x.done * 100)))}% পড়া হয়েছে`) : 'এখনো শুরু হয়নি'}</span></div>
<a class="btn ${x.on ? 'g' : 'p'}" href="${x.href}">${x.on ? 'চালিয়ে যাই' : 'পড়া শুরু করি'}</a></div></article>`;

function library() {
  const all = shelf(), now = all.filter(x => x.on), kinds = [...new Set(all.map(x => x.kind))];
  show(`${band({
    k: 'sirah-library', c: 'sr-bh', up: [['', 'লাইব্রেরি']], t: 'লাইব্রেরি',
    p: `এই অংশের ${bd(all.length)}টা বই এক তাকে: সীরাত, সাহাবিদের জীবন, বক্তৃতা আর নবীজি ﷺ এর আখলাক। যে বই পড়ছেন, সেটা কতদূর পড়েছেন তাও এখানে দেখা যায়।`,
    row: `<div class="row">${now.length ? `<a class="btn g" href="${now[0].href}">চালিয়ে যাই: ${T(now[0].n)}</a>` : `<a class="btn g" href="${all[0].href}">${T(all[0].n)} দিয়ে শুরু করি</a>`}<a class="btn gl" href="${to('sirah/topics')}">${icon(I.list)}বিষয় ধরে পড়ুন</a></div>`,
    side: `<div class="sr-lbs" aria-hidden="true">${all.slice(0, 4).map(x => `<span>${x.c}</span>`).join('')}</div>`,
  })}${places('library')}
${now.length ? block(heading('যে বইগুলো পড়ছেন', 'যেখানে থেমেছিলেন, চাপ দিলে সেখান থেকেই খুলবে।') + `<div class="sr-lib">${now.map(shelfCard).join('')}</div>`, 'und') : ''}
${block(heading(`সব বই, ${bd(all.length)}টা`, 'যেকোনোটা দিয়ে শুরু করা যায়।') + `<div class="chips sr-lf" role="group" aria-label="কোন ধরনের বই">${['সব', ...kinds].map((k, i) => `<button data-srkind="${i ? k : ''}" aria-pressed="${!i}">${k}</button>`).join('')}</div><div class="sr-lib" id="srlib">${all.map(shelfCard).join('')}</div>`, now.length ? 'alt' : 'und')}`);
  return meta('লাইব্রেরি: সীরাহ অংশের সব বই এক জায়গায়', `সীরাহ ও সাহাবা অংশের ${all.length}টা বই এক তাকে: আর-রাহীকুল মাখতুম, মহান জীবন, হায়াতুস সাহাবাহ্, সহজ ইসলাম, আগামী দিনের ইসলামী সভ্যতা আর খুলুকুন আজিম।`);
}
/* the kind of book to show */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-srkind]');
  if (!b) return;
  const k = b.dataset.srkind;
  $$('[data-srkind]').forEach(x => x.setAttribute('aria-pressed', x == b));
  $$('#srlib .sr-lb').forEach(x => { x.hidden = !!k && x.dataset.kind != k; });
});
