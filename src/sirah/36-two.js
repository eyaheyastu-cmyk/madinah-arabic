/* ---------- a book in two languages ----------
   The English of the book and our Bangla, paragraph by paragraph (content/sirah/simple.txt, build/two.py). The reader chooses one of them, or
   both side by side; in the Bangla text a tap on a paragraph opens its English. A block is [kind, Bangla, English, Arabic…]. The number of
   its Bangla text is its place in the list, and of its English text the same + EN: marks, links and the last place work in both. */
const EN = 10000, LANGS = [['bn', 'বাংলা'], ['two', 'দুই ভাষা'], ['en', 'English']];
/* the language to show; a link to a place in the other language opens both */
const langOf = (spot = '') => {
  const l = BUILD ? 'bn' : store.get('srl', 'bn'), n = parseInt(spot.slice(1));
  return (n >= EN && l == 'bn') || (n < EN && l == 'en') ? 'two' : l;
};
const blocksOf = u => pack[fullOf(u)]?.[`${u.c}.${u.n}`];
const arabicOf = (ar, ref) => (Array.isArray(ar) ? ar.map((t, j) => `${t}<span class="med">${bd(+ref.split(/[:-]/)[1] + j)}</span>`).join(' ') : ar).replace(/ (?=[ۖ-ۜ])/g, '&nbsp;');   // a pause sign never begins a line
const say2 = (x, i, en, page = '') => (x[en ? 2 : 1] ? `<${x[0] == 'h' ? 'h3' : 'p'} data-b="${en ? EN + i : i}"${en ? ' lang="en"' : ''}>${page}${asIs(x[en ? 2 : 1])}</${x[0] == 'h' ? 'h3' : 'p'}>` : '');
/* one paragraph, heading, verse or hadith: its Arabic, then its words in the chosen language */
function row2(x, i, l, page) {
  const k = x[0], own = l != 'en' || !x[2];
  return `<div class="sr-rw ${k}">${x[3] ? `<p class="ar txt" lang="ar" dir="rtl">${arabicOf(x[3], x[4])}</p>` : ''}${own ? say2(x, i, false, page) : ''}${l != 'bn' ? say2(x, i, true, own ? '' : page) : ''}${
    k == 'v' ? `<div class="sr-rf"><button data-cite="${x[4].split('-')[0]}">${icon(I.moon)}${refName(x[4])}${Array.isArray(x[3]) ? '' : ', পুরো আয়াত'}</button></div>` : ''}</div>`;
}
const entry = (x, i, l) => `<div class="sr-ge"><button data-say="${attr(x[3])}" aria-label="${attr(x[4])}, আরবিতে শুনুন"><span class="ar" lang="ar" dir="rtl">${x[3]}</span></button><div><b lang="en">${esc(x[4])}</b>${l != 'en' ? say2(x, i, false) : ''}${l != 'bn' ? say2(x, i, true) : ''}</div></div>`;
/* a table of the book; its ticks and crosses are drawn */
const tick2 = t => { const M = [...t.matchAll(/✅|❌/g)], yes = M[0]?.[0] == '✅'; return M.length ? `<span class="sr-ck ${yes ? 'y' : 'n'}" role="img" aria-label="${bd(M.length)}টা ${yes ? 'টিক' : 'ক্রস'}">${icon(yes ? I.tick : I.x).repeat(M.length)}</span>` : asIs(t); };
const table2 = (R, en) => `<div class="sr-tw"><table${en ? ' lang="en"' : ''}><thead><tr>${R[0].map(c => `<th scope="col">${asIs(c)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map(r => `<tr>${r.map((c, j) => (j ? `<td>${tick2(c)}</td>` : `<th scope="row">${asIs(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---- the diagrams of the book, drawn in Bangla. A row is [part, a smaller line, Arabic, pale?, [what is in it…]] */
const arab1 = a => (a ? `<span class="ar" lang="ar" dir="rtl">${a}</span>` : '');
const inside = L => (L.length ? `<ul>${L.map(([t, , ar, , kids]) => `<li><span>${asIs(t)}</span>${arab1(ar)}${inside(kids)}</li>`).join('')}</ul>` : '');
const part1 = ([t, small, ar, , kids]) => `<b>${asIs(t)}${arab1(ar)}</b>${small ? `<small>${asIs(small)}</small>` : ''}${inside(kids)}`;
const columns = (rows, c) => `<ol class="sf-co ${c}">${rows.map(r => `<li${r[3] ? ' class="pale"' : ''}>${part1(r)}</li>`).join('')}</ol>`;
const DRAW = {
  tree: (rows, top) => `<div class="sf-to"><b>${asIs(top)}</b></div><ul class="sf-tr">${rows.map(r => `<li><div>${part1(r)}</div></li>`).join('')}</ul>`,
  frame: (rows, top) => `<div class="sf-to"><b>ইসলাম &nbsp;${arab1('الإسلام')}</b>${top ? `<p>${asIs(top)}</p>` : ''}</div>${columns(rows, '')}`,
  stairs: rows => columns(rows, 'st'),
  slide: (rows, top, t) => `<div class="sf-ba">${T(t)}</div><p class="sf-li">${asIs(top)}</p><ol class="sf-sl">${rows.map(r => `<li>${part1(r)}</li>`).join('')}</ol>`,
  quote: (rows, top, t) => `<div class="sf-ba">${T(t)}</div><p class="sf-li">${asIs(top)}</p><blockquote>${asIs(rows[0][0])}<cite>${rows[0][1]}</cite></blockquote>`,
  table: rows => `<dl class="sf-dl">${rows.map(([t, , ar]) => `<div><dt>${asIs(t)}</dt><dd>${arab1(ar)}</dd></div>`).join('')}</dl>`,
  /* three rings say their names themselves; more of them, drawn from one point as in the book, have numbers and a list beside them */
  rings(rows) {
    const n = rows.length, few = n < 4, r = i => (few ? ((i + 1) * 196) / n : 66 + (i * 130) / (n - 1)), y = i => (few ? 200 : 396 - r(i));
    return `<div class="sf-ri${few ? ' few' : ''}"><svg viewBox="0 0 400 400" role="img" aria-label="${attr(rows.map(x => x[0]).join(', '))}">${rows.map((x, i) => [x, i]).reverse().map(([x, i]) => {
      const top = y(i) - r(i);
      return `<g data-ring="${i}"><circle cx="200" cy="${y(i)}" r="${r(i).toFixed(1)}"/><text x="200" y="${i ? (top + (few ? 40 : 21)).toFixed(1) : y(i) + 8}"${i && !few ? ' class="n"' : ''}>${i && !few ? bd(i + 1) : esc(x[0])}</text>${few ? `<text class="e" x="200" y="${i ? top + 58 : y(i) + 28}">${x[1]}</text>` : ''}</g>`;
    }).join('')}</svg>${few ? '' : `<ol>${rows.map((x, i) => `<li><button data-ring="${i}"><i>${bd(i + 1)}</i><span>${asIs(x[0])}</span></button></li>`).join('')}</ol>`}</div>`;
  },
};
/* what a picture is, in English; for a diagram only its name, not all it says */
const nameEn = (kind, en) => esc(kind == 'pic' ? en : en.split(/[.:]/)[0]);
/* a picture of the book: drawn in Bangla with the picture one tap away, or, in the English text, the picture itself */
const figure2 = ([, file, w, h, kind, t, en, top, rows], i, l) => {
  const own = kind == 'pic' || l == 'en';
  return `<figure class="sr-fg ${own ? 'photo' : kind}${own && h > w * 0.9 ? ' tall' : ''}" id="f${i}" data-b2="${i}"${own ? ` style="--w:${w}px"` : ''}>${own ? `<button data-srpic="${file}" aria-label="ছবিটা বড় করে দেখুন"><img src="${src(file)}" alt="${attr(en)}" width="${w}" height="${h}" loading="lazy" decoding="async"></button>` : `<div class="sf">${DRAW[kind](rows, top, t)}</div>`}<figcaption><span>${l == 'en' ? `<span lang="en">${nameEn(kind, en)}</span>` : T(t)}</span>${own ? '' : `<button data-srpic="${file}">${icon(I.pic)}বইয়ের ছবিটা</button>`}</figcaption></figure>`;
};
function picSheet(file) {
  const u = U[$('#srt')?.dataset.u], x = u && blocksOf(u)?.find(b => b[0] == 'f' && b[1] == file), d = $('#sheet');
  if (!x) return;
  d.innerHTML = `<div class="dl sr-pv sr-bp"><div class="sh"><h2>${T(x[5])}</h2>${closeBtn()}</div><div class="sr-pi"><img src="${src(file)}" alt="${attr(x[6])}" width="${x[2]}" height="${x[3]}"></div><div class="sr-px"><p lang="en">${nameEn(x[4], x[6])}</p><p class="src">“<span lang="en">${BOOKS[u.b].of}</span>” বইয়ের নিজের ছবি।</p></div></div>`;
  openSheet('ছবি');
}

/* ---- the text of a part */
function twoText(u, l) {
  const B = blocksOf(u);
  if (!B) return '<p class="ld">আসছে...</p>';
  let page = '', html = '', list = 0;
  B.forEach((x, i) => {
    const k = x[0];
    if (k == 'k') { html += (list ? '' : '<div class="sr-gl">') + entry(x, i, l); list = 1; return; }
    if (list) { html += '</div>'; list = 0; }
    if (k == '@') return (page = pageNo(x[1], l == 'en'));
    if (k == 'f') return (html += figure2(x, i, l));
    if (k == 'n') return (html += `<p class="sr-nt">${icon(I.info)}<span>${asIs(x[1])}</span></p>`);
    if (k == 't') return (html += `${l != 'en' ? table2(x[1]) : ''}${l != 'bn' ? table2(x[2], true) : ''}`);
    html += row2(x, i, l, page);                                                   // a page number waits for the next words of the book
    page = '';
  });
  return `${l == 'bn' ? `<p class="sr-hi">${icon(I.info)}<span>কোনো অনুচ্ছেদে চাপ দিলে তার মূল ইংরেজিটা খুলবে।</span></p>` : `<p class="sr-et" lang="en">${esc(u.en)}</p>`}${html}${list ? '</div>' : ''}`;
}
/* the English of one paragraph, under its Bangla */
function peek(el) {
  const row = el.closest('.sr-rw, .sr-ge > div'), u = U[$('#srt').dataset.u], i = +el.dataset.b, x = blocksOf(u)?.[i], had = row && $('[lang="en"][data-b]', row);
  if (!x?.[2]) return;
  if (had) return had.remove();
  el.insertAdjacentHTML('afterend', say2(x, i, true));
  el.nextElementSibling.classList.add('sr-ei');
  drawMarks(u.id, 'f');
}

/* ---- where such a book stands on other pages */
const realCover = (b, c = '') => (S.pics.includes(b + '/cover') ? `<span class="sr-rc ${c}"><img src="${src(b + '/cover')}" alt="${attr(BOOKS[b].of)}, বইয়ের প্রচ্ছদ" width="520" height="739" decoding="async"></span>` : cover(b, 'big'));
/* the plan of the book in a few steps, each leading to its chapter */
const PLAN = { simple: [['ঈমান', 'বিশ্বাস', 'simple.11'], ['আখলাক', 'চরিত্র', 'simple.9'], ['শরিয়াহ', 'আইন', 'simple.2']] };
const plan = b => (PLAN[b] ? `<ol class="sr-b2p">${PLAN[b].map(([t, s, r], i) => `<li><a href="${to('sirah/' + r)}"><i>${bd(i + 1)}</i><span><b>${t}</b>${s}</span></a></li>`).join('')}</ol>` : '');
const CREDIT = {
  simple: [['বইটা কার', 'লেখক ড. তারেক আল-সুওয়াইদান, সম্পাদক ড. আজমান হুসিন। প্রকাশ করেছে মালয়েশিয়ার LeadUS, ২০২০ সালের জুলাইয়ে। ২০২০ সালের রমজানে লেখক আরবিতে যে লেকচারগুলো দিয়েছিলেন, বইটা তা থেকেই তৈরি।'],
    ['এখানে কেন', 'বইটা বিনা দামের ই-বুক। ভূমিকায় লেখা আছে: “Please share and help us spread this humble work.” মানে “এই ছোট্ট কাজটা শেয়ার করুন, ছড়িয়ে দিতে আমাদের সাহায্য করুন।”'],
    ['বাংলাটা কার', 'এই ওয়েবসাইটের জন্য নতুন করে করা, ইংরেজির প্রতিটা অনুচ্ছেদ ধরে, কিছু বাদ না দিয়ে। AI এর সাহায্য নেওয়া হয়েছে, তাই কোথাও ভুল থাকতে পারে। পাশেই মূল ইংরেজি আছে, মিলিয়ে দেখা যায়। আয়াতের অর্থ মুহিউদ্দীন খানের অনুবাদ থেকে।']],
};
const credit = b => `${heading('বইটা নিয়ে')}<div class="sr-cd">${[...CREDIT[b], ...(BOOKS[b].lost ? [['যে পৃষ্ঠাগুলো নেই', BOOKS[b].lost]] : [])].map(([t, p]) => `<section><h3>${t}</h3><p>${T(p)}</p></section>`).join('')}</div>`;
/* beside the parts of a chapter: its diagrams, and the verses it speaks of */
const inChapter = (ch, o) => {
  const ay = [...new Set(ch.us.flatMap(u => u.ay))];
  return `${o?.f?.length ? `<section class="sr-bx"><h2>${icon(I.pic)}এই অধ্যায়ের ছক</h2>${o.f.map(([p, i, t]) => `<a class="sr-lk" href="${to(`sirah/${ch.id}.${p}.f${i}`)}"><i></i><span><b>${T(t)}</b></span>${icon(I.right)}</a>`).join('')}</section>` : ''}${ayat(ay, 'এই অধ্যায়ের আয়াত')}<section class="sr-bx"><h2>${icon(I.globe)}যে ভাষায় পড়তে চান</h2><div class="sr-sw">${seg('srlg', LANGS, langOf())}</div></section>`;
};
const ayat = (L, t) => (L.length ? `<section class="sr-bx"><h2>${icon(I.moon)}${t}</h2><div class="chips sr-ch">${L.map(r => `<button data-cite="${r.split('-')[0]}">${refName(r)}</button>`).join('')}</div></section>` : '');
