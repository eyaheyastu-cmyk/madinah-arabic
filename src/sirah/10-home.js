/* ---------- the first page: the cloth of the Kaaba, three arches, three books, Dr. Tareq Al-Suwaidan's collection (37-tareq.js) and Shaykh Salih Al-Munajjid's (38-munajjid.js) ---------- */
const ARCHES = [['raheeq', 32], ['life', 61], ['sahaba', 57]];
const belt = () => `<div class="sr-belt">${S.belt.map(([r, t, m]) => `<button data-cite="${r}"><span class="ar qr" lang="ar" dir="rtl">${t}</span><small>${m} <i>(${QN[r.split(':')[0] - 1][0]} ${bd(r)})</i></small></button>`).join(`<i class="sr-md" aria-hidden="true">${rosette(8)}</i>`)}</div>`;

const bookCard = b => {
  const B = BOOKS[b], k = doneOf(B.us), n = B.us.length, u = nextOf(b);
  return `<article class="sr-bc" data-sb="${b}"><a class="sr-bl" href="${to('sirah/' + b)}">${cover(b)}<span><b>${B.n}</b><small>${B.by}</small></span></a><p>${T(B.d)}</p><p class="sr-ct">${bd(B.ch.length - 1)}টা অধ্যায়, ${bd(n)}টা ${B.part}</p>
<div class="sr-pr">${bar(k, n)}<span>${k ? `${bd(k)}টা পড়েছেন` : 'এখনো শুরু হয়নি'}</span></div><a class="btn p" href="${to(k ? 'sirah/' + u.id : 'sirah/' + b)}">${k ? 'চালিয়ে যান' : 'বইটা খুলুন'}</a></article>`;
};

/* a book in two languages has the whole width: its cover, what it is about, and its plan */
const twoCard = b => {
  const B = BOOKS[b], k = doneOf(B.us), n = B.us.length, u = nextOf(b);
  return `<article class="sr-b2" data-sb="${b}"><a class="sr-b2c" href="${to('sirah/' + b)}" aria-label="${attr(B.n)}">${realCover(b)}</a><div><h3><a href="${to('sirah/' + b)}">${B.n}</a></h3><p class="sr-b2e"><span lang="en">${B.of}</span>, ${B.by}</p><p>${T(B.d)}</p>
<p class="sr-b2f">${[`${bd(B.ch.length - 1)}টা অধ্যায়`, B.lost ? 'প্রতিটা অনুচ্ছেদের অনুবাদ' : 'পুরো বই, কিছু বাদ না দিয়ে', 'বাংলা আর English পাশাপাশি'].map(x => `<span>${icon(I.tick)}${x}</span>`).join('')}</p>
<div class="row"><a class="btn g" href="${to('sirah/' + (k ? u.id : b + '.0.1'))}">${k ? 'চালিয়ে যান' : 'পড়া শুরু করি'}</a><a class="btn gl" href="${to('sirah/' + b)}">${icon(I.list)}সব অধ্যায়</a></div>${k ? `<div class="sr-of">${bar(k, n)}${bd(n)}টার মধ্যে ${bd(k)}টা ${B.part} পড়েছেন</div>` : ''}</div>${plan(b)}</article>`;
};

/* the life of the Prophet ﷺ along the years */
const ERAS = [['নবুয়তের আগে', 'মক্কা', 0], ['নবুয়তের পরে', 'মক্কা', 40], ['হিজরতের পরে', 'মদিনা', 53]];
const eraOf = age => (age < 40 ? 0 : age < 53 ? 1 : 2);
const yearOf = e => [`${e[1]} সাল`, e[2]].filter(Boolean).join(', ');
const FIRST = S.time.findIndex(e => e[0] == 40);
const ageCard = i => {
  const e = S.time[i], go = list(e[6])[0];
  return `<figure>${shot(e[5], { now: true })}<figcaption>${T(S.photo[e[5]][0])}</figcaption></figure><div class="sr-at"><p class="sr-ag"><b>${e[0] ? bd(e[0]) : 'জন্ম'}</b><span>${e[0] ? 'বছর বয়স' : ''}<small>${yearOf(e)}</small></span></p><h3>${T(e[3])}</h3><p>${T(e[7])}</p>
<div class="row"><a class="btn p" href="${to('sirah/' + go)}">${icon(I.book)}পুরোটা পড়ুন</a><a class="btn" href="${to('sirah/map.at-' + e[4])}">${icon(I.map)}${S.place[e[4]][0]}</a></div></div>`;
};
const ages = () => `<div class="sr-age" id="sra"><div class="sr-ac" id="srac" aria-live="polite">${ageCard(FIRST)}</div>
<div class="sr-sl"><button class="ico g" data-srstep="-1" aria-label="আগের ঘটনা">${icon(I.left)}</button><div><input type="range" id="srr" min="0" max="${S.time.length - 1}" value="${FIRST}" aria-label="নবীজির জীবনের ঘটনা" aria-valuetext="${attr(S.time[FIRST][3])}"><div class="sr-er" aria-hidden="true">${ERAS.map((x, i) => `<span style="flex:${S.time.filter(e => eraOf(e[0]) == i).length}"><b>${x[0]}</b>${x[1]}</span>`).join('')}</div></div><button class="ico g" data-srstep="1" aria-label="পরের ঘটনা">${icon(I.right)}</button></div></div>`;
function wireAges() {
  const r = $('#srr');
  let i = FIRST;
  const go = n => {
    if (n < 0 || n >= S.time.length || n == i) return;
    const back = n < i;
    i = n;
    r.value = n;
    r.setAttribute('aria-valuetext', S.time[n][3]);
    r.style.setProperty('--p', n / (S.time.length - 1));
    const c = $('#srac');
    c.innerHTML = ageCard(n);
    c.className = 'sr-ac ' + (back ? 'bk' : 'fw');
    for (const x of $$('[data-srstep]')) x.disabled = !S.time[n + +x.dataset.srstep];
    for (const m of [n + 1, n - 1]) if (S.time[m]) new Image().src = src(S.time[m][5]);
  };
  r.style.setProperty('--p', i / (S.time.length - 1));
  r.oninput = () => go(+r.value);
  $('#sra').addEventListener('click', e => { const b = e.target.closest('[data-srstep]'); if (b) go(i + +b.dataset.srstep); });
  sideways($('#srac'), d => S.time[i + d] && [T(S.time[i + d][3]), () => go(i + d)]);
}

/* one part a day: a story of the companions one day, an event the next */
const daily = () => {
  const own = [BOOKS.raheeq.us, BOOKS.life.us, BOOKS.sahaba.us.filter(u => u.min), ...TWO.map(b => BOOKS[b].us.filter(u => u.c))].filter(x => x.length), d = BUILD ? 0 : today(), us = own[d % own.length];
  return us[(BUILD ? 12 : d * 37) % us.length];
};
const dayCard = u => {
  const p = has(u.twin || u.id, 'photo')[0] ?? has(u.id, 'photo')[0] ?? u.ch.photo;
  return `<a class="sr-day" href="${to('sirah/' + u.id)}">${shot(p)}<span><small>${BOOKS[u.b].n}, ${u.ch.name}</small><b>${T(u.t)}</b><span class="sr-mt">${icon(I.time)}${mins(u.min)}</span></span></a>`;
};
const GAMES = [
  ['order', 'কোনটা আগে?', 'ঘটনাগুলো ঠিক ক্রমে সাজান', 'path'], ['who', 'মানুষটা কে?', 'সূত্র দেখে সাহাবিকে চিনুন', 'people'],
  ['where', 'জায়গাটা কোথায়?', 'মানচিত্রে ঠিক জায়গায় চাপ দিন', 'map'], ['quiz', 'সব মিলিয়ে কুইজ', 'তিন বই থেকে দশটা প্রশ্ন', 'pen'],
];
const gameCard = ([k, t, d, i]) => `<a class="sr-gm" href="${to('sirah/g.' + k)}"><i>${icon(I[i])}</i><span><b>${t}</b><small>${d}</small></span></a>`;
const FAMOUS = ['abubakr', 'umar', 'uthman', 'ali', 'khadija', 'aisha', 'hamza', 'bilal', 'musab', 'salman', 'khalid', 'fatima'].filter(k => S.who[k]);
const MOSAIC = [105, 86, 30, 53, 77, 5, 41, 118, 68, 9];

function home() {
  const l = BUILD ? null : last(), kin = Object.keys(S.who).length;
  show(`${band({
    c: 'sr-hero', t: T('নবীজি ﷺ এর জীবন, আর তাঁর সাহাবিদের কথা'), p: (FULL ? 'তিনটা বড় বইয়ের পুরো লেখা, হুবহু, এক জায়গায়।' : 'তিনটা বড় বইয়ের কথা, সংক্ষেপে আর সহজ বাংলায়।') + ' সাথে মানচিত্র, সময়রেখা আর আসল জায়গার ছবি।',
    row: `<div class="row"><a class="btn g lg" href="${to('sirah/' + (l ? l.r : 'life.1'))}">${l ? 'চালিয়ে যান' : 'পড়া শুরু করি'}</a><button class="btn gl lg" data-srfind>${icon(I.find)}খুঁজুন</button></div>${l ? `<p class="sr-ls">${icon(I.mark)}<span>যেখানে ছিলেন: ${T(l.t)}</span></p>` : ''}`,
    side: `<div class="sr-arc">${ARCHES.map(([b, p]) => `<a class="sr-an" href="${to('sirah/' + b)}"><span class="sr-arch">${shot(p, { now: true, alt: '' })}</span><b>${BOOKS[b].n}</b></a>`).join('')}</div>`,
    end: belt(),
  })}${places('')}
${block(heading('তিনটা বই', 'যেকোনোটা দিয়ে শুরু করা যায়। একই ঘটনা অন্য বইয়ে থাকলে পড়ার সময়ই বলে দেওয়া হবে।', more('sirah/library', 'লাইব্রেরিতে সব বই')) + `<div class="sr-bks">${SEERAH.map(bookCard).join('')}</div>`)}
${block(heading('ড. তারেক আল-সুওয়াইদান সংগ্রহ', 'তাঁর বক্তৃতা আর বই, সহজ বাংলায়: আগামী দিনের ইসলামী সভ্যতা থেকে ইসলামের মূল লক্ষ্য পর্যন্ত।', more('sirah/tareq', 'পুরো সংগ্রহ')) + collection(), 'und')}
${block(heading('শায়খ সালেহ আল-মুনাজ্জিদ সংগ্রহ', 'নবীজি ﷺ পরিবার, প্রতিবেশী আর সমাজের মানুষের সাথে কেমন আচরণ করতেন: খুলুকুন আজিম, পুরো বই বাংলায়।', more('sirah/munajjid', 'পুরো সংগ্রহ')) + khqCard(), 'und')}
${block(heading('তাঁর জীবন, বছর ধরে ধরে', 'নিচের দাগ টেনে দেখুন, কোন বয়সে কী ঘটেছিল।', more('sirah/time', 'পুরো সময়রেখা')) + ages(), 'alt')}
<section class="sr-mapb"><div class="wrap"><div><h2>ঘটনাগুলো কোথায় ঘটেছিল?</h2><p>হিজরতের পথ, বদর, খন্দক, তাবুক। আসল মানচিত্রে পথটা ধাপে ধাপে দেখুন।</p><div class="row"><a class="btn g" href="${to('sirah/map')}">${icon(I.map)}মানচিত্র খুলুন</a>${['hijrah', 'badr', 'tabuk'].map(k => `<a class="btn gl" href="${to('sirah/map.' + k)}">${S.way.find(w => w[0] == k)[1]}</a>`).join('')}</div></div></div></section>
${block(heading('যাঁরা পাশে ছিলেন', `${bd(kin)} জনের পরিচয়, আর কোন বইয়ের কোথায় কার কথা আছে।`, more('sirah/people', 'সবাইকে দেখুন')) + `<div class="sr-ppl">${FAMOUS.map(k => personCard(k)).join('')}</div>`)}
${block(`<div class="sr-duo"><div>${heading('আজকের পড়া', 'রোজ একটা ছোট অংশ।')}<div id="srdy">${dayCard(daily())}</div></div><div>${heading('খেলে মনে রাখুন', '', more('sirah/games', 'সব খেলা'))}<div class="sr-gms">${GAMES.map(gameCard).join('')}</div></div></div>`, 'alt')}
${block(heading('আসল জায়গা, আসল ছবি', `${bd(S.photo.length)}টা ছবি: মক্কা, মদিনা, যুদ্ধের মাঠ, পুরোনো পাণ্ডুলিপি।`, more('sirah/photos', 'সব ছবি')) + `<div class="sr-mos">${MOSAIC.map(i => `<a href="${to('sirah/photos.' + i)}"${written(i) ? ' class="sr-ms"' : ''}>${shot(i)}<span>${T(S.photo[i][0])}</span></a>`).join('')}</div><p class="src">বই আর ছবির সূত্র: ${more('sirah/about', 'কোথা থেকে নেওয়া')}</p>`)}`);
  wireAges();
  return meta('সীরাহ ও সাহাবা: নবীজি ﷺ এর জীবন সহজ বাংলায়', 'নবীজি ﷺ এর জীবন আর সাহাবিদের গল্প সহজ বাংলায়: আর-রাহীকুল মাখতুম, The Noble Life আর হায়াতুস সাহাবাহ্ অবলম্বনে। মানচিত্র, সময়রেখা, ছবি আর খেলাসহ।');
}
