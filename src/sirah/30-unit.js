/* ---------- one part of a book ----------
   The book itself comes first (35-full.js); a switch turns it into our summary: a few lines, then the story. Around the text stands
   what belongs to it: a photo, the people, verses, the same event in another book. Without books/ there is only the summary. */
const WIDX = {}, WORDS = S.word.flatMap((w, i) => [w[0], ...w[4]].map(x => ((WIDX[x] = i), x))).sort((a, b) => b.length - a.length);
const HARD = RegExp(`(^|[^\\u0980-\\u09ff])(${WORDS.join('|')})(?=(?:ের|ে|কে|র|রা|দের|য়|টা|টি|গুলো|ই|ও)?(?![\\u0980-\\u09ff]))`, 'g');
let met = new Set();                                                               // hard words explained on this page already
const W = t => T(t).replace(HARD, (m, a, w) => (met.has(WIDX[w]) ? m : (met.add(WIDX[w]), `${a}<span class="sr-w" role="button" tabindex="0" data-srw="${WIDX[w]}">${w}</span>`)));

const fullOf = u => {                                                              // the piece of the complete book that holds this part
  const at = x => U[`${u.b}.${x}`].i, L = S.pack[u.b] || [];
  return `full-${u.b}-${L.findLastIndex(x => at(x) <= u.i)}`;
};
const wants = (u, spot = '') => (BOOKS[u.b].two || (FULL && (spot[0] == 'f' || (spot[0] != 's' && (store.get('srt') != 's' || !u.min)))) ? 'f' : 's');

const ownText = (u, o) => {
  let n = 0;
  met = new Set();
  const para = t => `<p data-b="${n++}">${W(t)}</p>`;
  if (!o) return `<p class="ld">এই পাতার সহজ লেখা এখনো তৈরি হচ্ছে।</p>`;
  const [a, b] = o, p = photosOf(u)[0], fig = p != null ? photoFig(p, 'sr-fp') : '';
  return b ? `<div class="sr-ld"><h2>অল্প কথায়</h2>${a.map(para).join('')}</div>${fig}<div class="sr-lg"><h2>ঘটনাটা</h2>${b.map(para).join('')}</div>`
    : `<div class="sr-lg">${para(a[0])}${fig}${a.slice(1).map(para).join('')}</div>`;
};
const photoFig = (i, c = '') => { const p = S.photo[i]; return `<figure class="sr-fig ${c}"><button data-srphoto="${i}">${shot(i)}</button><figcaption>${T(p[0])}${p[2] ? ` (${bd(p[2])} সালের ছবি)` : ''}<small>ছবি: ${esc(p[5])}, ${esc(p[6])}</small></figcaption></figure>`; };
const refName = r => { const [s, a] = r.split(':'); return `${QN[s - 1][0]} ${bd(s)}:${bd(a.replace('-', '–'))}`; };
const verses = (u, o) => {
  const v = o || [], more = u.ay.filter(r => !v.some(x => x[0] == r));
  if (!u.ay.length) return '';
  return `<section class="sr-ay"><h2>এই ঘটনার সাথে জড়িত আয়াত</h2>${v.map(([r, a, t]) => `<article class="ay"><div class="ab"><span class="ar txt" lang="ar" dir="rtl">${a.map((x, i) => `${x}<span class="med">${bd(+r.split(/[:-]/)[1] + i)}</span>`).join(' ')}</span><p class="m">${esc(t)}</p></div><div class="ac"><b>${refName(r)}</b><button data-rec="${r.split('-')[0]}">${icon(I.play)}শুনুন</button><button data-cite="${r.split('-')[0]}">${icon(I.cite)}পুরো আয়াত</button></div></article>`).join('')}${
    more.length ? `<div class="chips">${more.map(r => `<button data-cite="${r.split('-')[0]}">${refName(r)}</button>`).join('')}</div>` : ''}${v.length ? '<p class="src">অনুবাদ: মুহিউদ্দীন খান</p>' : ''}</section>`;
};

/* how old he was then */
const ageThen = u => {
  const A = has(u.id, 'time').map(i => +S.time[i][0]).sort((a, b) => a - b), a = A[0], z = A.at(-1);
  return z ? ` <i></i> নবীজি <span class="sr-hn" lang="ar">ﷺ</span> এর ${a ? `বয়স তখন ${bd(a)}${z > a ? ` থেকে ${bd(z)}` : ''}` : `জন্ম থেকে ${bd(z)} বছর বয়স`}` : '';
};

function unit(u, spot = '') {
  const ch = u.ch, B = BOOKS[u.b], o = pack[`${u.b}-${u.c}`], how = wants(u, spot), l = B.two && langOf(spot), prev = B.us[u.i - 1], next = B.us[u.i + 1];
  const pic = photosOf(u)[0], pics = photosOf(u).slice(1, 5), twin = U[u.twin], related = u.b == 'sahaba' ? backs[u.id] || [] : u.more, where = [...has(u.id, 'way').map(i => S.way[i]), ...has(u.id, 'place')].slice(0, 3);
  show(`${band({
    k: 'sirah-' + u.b, c: 'sr-uh', up: [['sirah/' + u.b, B.n], ['sirah/' + ch.id, ch.c ? ch.name : ch.t], ['', u.t]], t: T(u.t),
    p: `${B.part} ${bd(u.n)} / ${bd(ch.us.length)} <i></i> মূল বইয়ের পৃষ্ঠা ${pages(u)}${u.min ? ` <i></i> ${mins(u.min)}` : ''}${ageThen(u)}`,
    side: `<span class="sr-arch u">${shot(pic ?? ch.photo, { now: true, alt: '' })}</span>`,
  })}
<div class="rtb sr-rb"><div class="wrap"><button class="btn" id="srtoc" aria-label="সূচি">${icon(I.list)}<span>সূচি</span></button><b>${T(u.t)}</b>${tools(u)}</div><i id="rpg"></i></div>
<div class="wrap sr-2 sr-rd"><div><article class="sr-tx" id="srt" data-u="${u.id}" data-how="${how}"${l ? ` data-lg="${l}"` : ''}>${B.two ? `<div class="sr-sw">${seg('srlg', LANGS, l, 'যে ভাষায় পড়তে চান')}</div>` : FULL && u.min ? `<div class="sr-sw">${seg('srhow', [['f', 'মূল বই'], ['s', 'সংক্ষেপে']], how)}</div>` : ''}<div id="srb">${B.two ? twoText(u, l) : how == 'f' ? fullText(u) : ownText(u, o?.t[u.n])}</div>${
    B.two ? `<p class="src">“${B.n}” (<span lang="en">${B.of}</span>) বইয়ের পৃষ্ঠা ${pages(u)}, পুরো লেখা। বাংলা অনুবাদ আমাদের। ${more('sirah/' + u.b, 'বইটা নিয়ে')}</p>` : how == 's' ? `<p class="src">“${B.n}” বইয়ের পৃষ্ঠা ${pages(u)} অবলম্বনে, আমাদের নিজের ভাষায় লেখা।${u.src ? ` বইয়ে যেসব সূত্র আছে: ${T(u.src)}।` : ''}</p>` : `<p class="src">“${B.n}” বইয়ের পৃষ্ঠা ${pages(u)}, পুরো লেখা। স্বত্ব লেখক, অনুবাদক আর প্রকাশকের।</p>`}</article>
${how == 's' ? verses(u, o?.v[u.n]) : ''}
<div class="sr-dn" id="srdn">${doneBox(u, next)}</div>
${steps(prev, next, B.part)}</div>
<aside class="sr-as">${pic != null && how == 's' ? photoFig(pic, 'sr-fl') : ''}
${how == 'f' ? headings(u) : ''}${B.two ? ayat(u.ay, 'এই পর্বের আয়াত') : ''}
${twin ? `<section class="sr-bx"><h2>${icon(I.again)}একই ঘটনা, আরেক বইয়ে</h2>${linkRow(twin.id)}</section>` : ''}
${topicBox(u)}
${related.length ? `<section class="sr-bx"><h2>${icon(I.book)}${u.b == 'sahaba' ? 'সীরাহর যে ঘটনার সাথে মেলে' : 'সাহাবিদের কথায়'}</h2>${related.slice(0, 5).map(x => linkRow(x)).join('')}</section>` : ''}
${u.who.length ? `<section class="sr-bx"><h2>${icon(I.people)}যাঁদের কথা আছে</h2><div class="sr-pns">${u.who.slice(0, 10).map(x => person(x[0])).join('')}</div></section>` : ''}
${where.length ? `<section class="sr-bx mp"><h2>${icon(I.map)}কোথায়</h2>${where.map(x => (Array.isArray(x) ? `<a class="sr-lk" href="${to('sirah/map.' + x[0])}"><i></i><span><b>${T(x[1])}</b><small>পথটা মানচিত্রে দেখুন</small></span>${icon(I.right)}</a>` : `<a class="sr-lk" href="${to('sirah/map.at-' + x)}"><i></i><span><b>${T(S.place[x][0])}</b><small>${T(first(S.place[x][7]))}</small></span>${icon(I.right)}</a>`)).join('')}</section>` : ''}
${pics.length ? `<section class="sr-bx"><h2>${icon(I.pic)}আরও ছবি</h2><div class="sr-ps">${pics.map(i => `<button data-srphoto="${i}" aria-label="${attr(S.photo[i][0])}">${shot(i)}</button>`).join('')}</div></section>` : ''}
<section class="sr-bx sr-in"><h2>${icon(I.list)}এই অধ্যায়ে</h2><ol>${ch.us.map(x => `<li><a href="${to('sirah/' + x.id)}"${x == u ? ' aria-current="page"' : ''}${isRead(x.id) ? ' class="done"' : ''}><i>${isRead(x.id) ? icon(I.tick) : bd(x.n)}</i><span>${T(x.t)}</span></a></li>`).join('')}</ol></section></aside></div>`, u.b);
  if (!BUILD) {
    store.set('srp', { r: u.id, t: bare(u.t), b: u.b });
    hit();
    wireReader(u, how, prev, next);
  }
  return meta(`${bare(u.t)} | ${B.n}`, `${bare(first((o?.t[u.n]?.[0] || [ch.sub]).join(' ')))} ${B.n}, ${ch.c ? ch.name : 'শুরু'}, ${B.part} ${bd(u.n)}।`, { at: spot && (() => $(`#srb :is([data-b="${spot.slice(1)}"], [data-b2="${spot.slice(1)}"])`)) });
}
const doneBox = (u, next) => {
  const d = isRead(u.id);
  return `<button class="btn ${d ? '' : 'p'} lg" id="srd" aria-pressed="${d}">${icon(I.tick)}${d ? 'পড়া হয়েছে' : next ? 'পড়া শেষ, পরেরটা দেখি' : 'পড়া শেষ'}</button>${d ? '<small>আবার চাপ দিলে “পড়া হয়নি” হয়ে যাবে।</small>' : ''}`;
};
