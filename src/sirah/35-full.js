/* ---------- the complete book, in its own words ----------
   Only where books/ is there (see README). Not a letter of it is changed: page numbers of the printed book stand where a page begins,
   notes are folded under their paragraph, and a very long paragraph gets a little air after every few sentences. */
const asIs = s => esc(s).replace(ARAB, m => `<span class="${PRAISE.test(m) ? 'sr-hn' : 'ar'}" lang="ar" dir="rtl">${m}</span>`);
const pageNo = (n, en) => `<span class="sr-pg${en ? ' en' : ''}" data-p="${n}" title="মূল বইয়ের পৃষ্ঠা ${bd(n)}">${en ? n : bd(n)}</span>`;
/* a line of Arabic that could only be kept as a picture of the printed page: it takes the colour of the text */
const crop = ([w, h, d], inline) => `<span class="sr-cr" role="img" aria-label="বইয়ের আরবি লেখা" style="--w:${(w / (inline ? 46 : 38)).toFixed(2)}em;aspect-ratio:${w}/${h};--m:${BUILD ? 'linear-gradient(#0000,#0000)' : `url(data:image/webp;base64,${d})`}"></span>`;
const airy = t => {
  let from = 0;
  return t.length < 900 ? t : t.replace(/[।.?!][’”"']?\s+(?=["“‘'(]?[A-Z\u0980-\u09ff])/g, (m, i) => (i - from > 460 && t.length - i > 200 ? ((from = i), m + '\u0001') : m));
};
const GAP = '<span class="sr-gap"></span>';

/* a passage of the Qur'an inside the text comes from the app's own copy */
const passage = (ref, page = '') => {
  const [s, a, b] = ref.split(':').map(Number), A = Array.from({ length: b - a + 1 }, (_, i) => a + i);
  return `<p class="ar txt" lang="ar" dir="rtl">${A.map(i => `${verse(s, i)}<span class="med">${bd(i)}</span>`).join(' ')}</p><p>${page}${A.map(i => esc(verse(s, i, 'bn'))).join(' ')}</p><button data-cite="${s}:${a}">${icon(I.moon)}${refName(`${s}:${a}${b > a ? '-' + b : ''}`)}</button>`;
};

function fullText(u) {
  /* the page came with its passages: they stay where they are */
  const had = !BUILD && $('#srt')?.dataset.u == u.id ? $$('#srt [data-sra]').map(q => ($('.ar', q) ? q.innerHTML : '')) : [];
  let passed = 0;
  const x = pack[fullOf(u)]?.[`${u.c}.${u.n}`];
  if (!x) return '<p class="ld">আসছে...</p>';
  const [B, crops] = u.b == 'sahaba' ? x : [x, {}], en = u.b == 'life' ? ' lang="en"' : '';
  const say = t => {
    let h = asIs(airy(t)).replace(/\u0001/g, GAP).replace(/\{(\d+)\}/g, (_, n) => pageNo(n)).replace(/\[(\d\.\d+)\]/g, (_, id) => (crops[id] ? crop(crops[id], true) : ''));
    if (u.b == 'raheeq') h = h.replace(/([।?!”’)])\s?([০-৯]{1,3})(?=\s|$)/g, '$1<sup>$2</sup>');
    return h;
  };
  let page = '', html = '', notes = [], tr = false;
  const flush = () => {
    if (notes.length) html += `<details class="sr-no"><summary>${icon(I.note)}${notes.length > 1 ? `টীকা ${bd(notes.length)}টা` : 'টীকা'}</summary>${notes.join('')}</details>`;
    notes = [];
  };
  /* the English sentence waits behind its Bangla one */
  const both = ([, text, cuts, tb]) => { tr = true; return tb.map((s, k) => `<span class="sr-s" data-srs="${attr(text.slice(cuts[k - 1] || 0, cuts[k]).trim())}">${asIs(s)}</span>`).join(' '); };
  B.forEach((x, i) => {
    const [k, t] = x, two = x.length > 3 && k != 'a' && k != 'c', body = () => (two ? both(k == 'v' ? [k, t, x[3], x[4]] : x) : say(t)), l = two ? '' : en;
    if (k == '#') return (page = pageNo(t));
    if (k == 'n') return notes.push(`<p${en}>${asIs(t)}</p>`);
    flush();
    if (k == 'i') return (html += photoFig(t, 'sr-fp'));                             // a page number waits for the next words of the book
    const p = page, b = ` data-b="${i}"`;
    page = '';
    if (k == 'h') html += `<h3${b}${l}>${p}${two ? asIs(x[3].join(' ')) : say(t)}</h3>`;
    else if (k == 's') html += `<h4${b}>${p}${say(t)}</h4>`;
    else if (k == 'o') html += `<p class="sr-o"${b}>${p}${say(t)}</p>`;
    else if (k == 'r') html += `<p class="sr-r"${b}>${p}${say(t)}</p>`;
    else if (k == 'c') html += `<p class="sr-c">${p}${x.slice(1).map(id => crop(crops[id])).join('')}</p>`;
    else if (k == 'a') { const r = x.slice(1).join(':'), kept = had[passed++]; html +=`<div class="sr-qa" data-sra="${r}">${[x[2], x[3]].every(i => verse(x[1], i) && verse(x[1], i, 'bn')) ? passage(r, p) : kept || p}</div>`; }
    else if (k == 'v') html += `<blockquote class="sr-v"${b}${l}>${p}${body()}<cite><button data-cite="${x[2].split('-')[0]}">${icon(I.moon)}${refName(x[2])}</button></cite></blockquote>`;
    else if (k == 'q') html += `<blockquote${b}${l}>${p}${body()}</blockquote>`;
    else html += `<p${b}${l}>${p}${body()}</p>`;
  });
  flush();
  const hint = u.b != 'life' ? '' : tr ? 'কোনো বাক্যে চাপ দিলে তার ইংরেজিটা দেখা যাবে।' : 'এই অংশের মূল লেখাটা ইংরেজিতে। বাংলায় সংক্ষেপে পড়তে ওপরের “সংক্ষেপে” বোতামে চাপ দিন।';
  return (hint && `<p class="sr-hi">${icon(I.info)}${hint}</p>`) + html;
}
async function fillVerses(box) {
  const Q = $$('[data-sra]', box).filter(q => !$('.ar', q));
  if (!Q.length) return;
  try { await Promise.all([...new Set(Q.map(q => +q.dataset.sra.split(':')[0]))].map(s => need(s, ['ar', 'bn']))); } catch { return; }
  for (const q of Q) q.innerHTML = passage(q.dataset.sra, $('.sr-pg', q)?.outerHTML);
}
const headings = u => {
  const x = pack[fullOf(u)]?.[`${u.c}.${u.n}`], B = x && (u.b == 'sahaba' ? x[0] : x), H = B ? B.map((b, i) => [b, i]).filter(([b]) => b[0] == 'h') : [];
  return H.length < 2 ? '' : `<section class="sr-bx sr-hs"><h2>${icon(I.list)}এই অংশের শিরোনাম</h2><ol>${H.map(([b, i]) => `<li><button data-srgo="${i}">${asIs(b.length > 3 ? b[3].join(' ') : b[1])}</button></li>`).join('')}</ol></section>`;
};

/* where a quotation comes from */
const CITE = {
  life: 'The Noble Life of the Prophet ﷺ, ড. আলী মুহাম্মাদ আস-সাল্লাবী, ইংরেজি অনুবাদ: ফয়সাল শফীক',
  raheeq: 'আর-রাহীকুল মাখতুম, সফিউর রহমান মোবারকপুরী, অনুবাদ: খাদিজা আখতার রেজায়ী, আল কোরআন একাডেমী লন্ডন',
  sahaba: 'হায়াতুস সাহাবাহ্ (রাঃ), মাওলানা মুহাম্মদ ইউসুফ কান্ধলভী (রহঃ), অনুবাদ: হাফেয মাওলানা মুহাম্মদ যুবায়ের, দারুল কিতাব, ঢাকা',
  simple: ['Islam Simplified (সহজ ইসলাম), ড. তারেক আল-সুওয়াইদান, LeadUS, ২০২০', 'Islam Simplified, Dr. Tareq AlSuwaidan, ed. Dr. Azman Hussin, LeadUS, 2020'],
};
const cited = (u, how, t, page, block = 0) => {
  if (BOOKS[u.b].two) return block >= EN ? `“${t}”\n(${CITE[u.b][1]}, p. ${page || u.p0})` : `“${t}”\n(${CITE[u.b][0]}, পৃষ্ঠা ${bd(page || u.p0)}। বাংলা অনুবাদ: মদিনা আরবি)`;
  const vol = u.ch.vol ? `, ${VOL[u.ch.vol]}` : '';
  if (how == 'f') return `“${t}”\n(${CITE[u.b]}${vol}, পৃষ্ঠা ${bd(page || u.p0)})`;
  return `“${t}”\n(${bare(u.t)}। “${BOOKS[u.b].n}”${vol}, পৃষ্ঠা ${pages(u)} অবলম্বনে। মদিনা আরবি${SITE && !HASH ? `, ${to('sirah/' + u.id)}` : ''})`;
};
