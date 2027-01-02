/* ---------- topics that run through all the books (content/sirah/topics.txt, found by build/topics.py): one page shows, for a topic, where each
   book speaks of it; a part of a book names its topics and leads to the same topic in the other books ---------- */
const TOPIC = (S.topic || []).map(([k, n, d, at]) => ({ k, n, d, at }));
const TOPIC_OF = {};                                                               // a part of a book here -> the topics it is about, the most first
for (const t of TOPIC) for (const b in t.at) t.at[b].forEach((x, i) => { if (typeof x == 'string') (TOPIC_OF[x] ??= []).push([t.k, i]); });
for (const id in TOPIC_OF) TOPIC_OF[id] = TOPIC_OF[id].sort((a, b) => a[1] - b[1]).map(x => x[0]);       // where a part is among the first places of a topic, that topic comes first
const SHELF = [['life', 'raheeq', 'sahaba', 'simple'].filter(b => BOOKS[b]), 'khq', 'civ'].flat();
const bookName = b => (BOOKS[b] ? BOOKS[b].n : b == 'khq' ? KHQ.n : CIV.n);
const khqPart = id => KHQ.ch.flatMap(c => c[1]).find(x => x[0] == id)?.[1] || '';
/* one place of a topic, as a row to open */
const placeRow = (b, x) => {
  if (typeof x == 'string') return U[x] ? linkRow(x) : '';
  const [a, t, part] = x, href = b == 'khq' ? khqAt(a) : civAt(a);
  const note = b == 'khq' ? `${KHQ.n}${part && part != a ? ', ' + khqPart(part) : ''}` : `${CIV.n}, ${a.startsWith('study') ? 'গবেষণাপাঠ' : 'বক্তৃতা ' + bd(+a.match(/\d+/)[0])}`;
  return `<a class="sr-lk" data-sb="${b}" href="${href}"><i></i><span><b>${T(t)}</b><small>${note}</small></span>${icon(I.right)}</a>`;
};
const topicLink = (k, c = '') => { const t = TOPIC.find(x => x.k == k); return t ? `<a class="${c}" href="${to('sirah/topics.' + k)}">${T(t.n)}</a>` : ''; };

function topics(k = '') {
  const t = TOPIC.find(x => x.k == k), spots = TOPIC.reduce((n, x) => n + Object.values(x.at).flat().length, 0);
  show(`${band({
    k: 'sirah-library', c: 'sr-bh', up: [['', 'বিষয়']], t: t ? T(t.n) : 'বিষয় ধরে পড়ুন',
    p: t ? `${T(t.d)}। ছয় বইয়ের কোথায় কোথায় এ নিয়ে কথা আছে, নিচে বই ধরে সাজানো।` : `${bd(TOPIC.length)}টা বিষয়, ছয়টা বইয়ে ${bd(spots)}টা জায়গা। একটা বিষয় বেছে নিলে দেখবেন কোন বইয়ের কোথায় তা নিয়ে কথা আছে।`,
    row: t ? `<div class="row"><a class="btn gl" href="${to('sirah/topics')}">${icon(I.list)}সব বিষয়</a></div>` : '',
  })}${places('topics')}
${t ? block(`<div class="sr-tpb">${SHELF.filter(b => t.at[b]?.length).map(b => `<section class="sr-bx" data-sb="${b}"><h2><i class="sr-tpd"></i>${T(bookName(b))}<small>${bd(t.at[b].length)}টা জায়গা</small></h2>${t.at[b].map(x => placeRow(b, x)).join('')}</section>`).join('')}</div>`, 'und') : ''}
${block(heading(t ? 'আরও বিষয়' : 'সব বিষয়', t ? '' : 'প্রতিটা বিষয়ের পাশে লেখা আছে কয়টা বইয়ে তা পাওয়া যায়।') + `<div class="sr-tps">${TOPIC.map(x => `<a href="${to('sirah/topics.' + x.k)}"${x == t ? ' aria-current="page"' : ''}><b>${T(x.n)}</b><small>${bd(Object.keys(x.at).length)}টা বইয়ে</small></a>`).join('')}</div>`, t ? 'alt' : 'und')}`);
  return meta(t ? `${bare(t.n)}: ছয় বইয়ে কোথায় কী আছে` : 'বিষয় ধরে পড়ুন: ছয় বইয়ের একই বিষয় এক জায়গায়', t ? `${bare(t.n)} নিয়ে সীরাতের বই, হায়াতুস সাহাবাহ্, সহজ ইসলাম, খুলুকুন আজিম আর ইসলামী সভ্যতার বক্তৃতায় কোথায় কী আছে।` : `নামাজ, প্রতিবেশী, ধৈর্য, বদর, ব্যবসাসহ ${TOPIC.length}টা বিষয়: প্রতিটা নিয়ে ছয়টা বইয়ের কোথায় কথা আছে।`);
}
/* the box beside a part of a book: its topics, and the same topics in the other books */
const topicBox = u => {
  const ks = (TOPIC_OF[u.id] || []).slice(0, 4);
  if (!ks.length) return '';
  const rows = [];
  for (const k of ks) {
    const t = TOPIC.find(x => x.k == k);
    for (const b of ['khq', 'civ', ...SHELF.filter(b => b != u.b && b != 'khq' && b != 'civ')]) {
      const x = t.at[b]?.[0];
      if (x && rows.length < 3 && !rows.some(r => r[1] == (typeof x == 'string' ? x : b + x[0]))) { rows.push([b, typeof x == 'string' ? x : b + x[0], x]); break; }
    }
  }
  return `<section class="sr-bx sr-tpx"><h2>${icon(I.book)}এই বিষয়ে অন্য বইয়ে</h2><div class="chips">${ks.map(k => topicLink(k)).join('')}</div>${rows.map(([b, , x]) => placeRow(b, x)).join('')}</section>`;
};
