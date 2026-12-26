/* ---------- the Qur'an section: surahs, word by word, prayers, examples, saved ---------- */
const QTABS = [
  ['', 'সূরা', 'Surahs'], ['words', 'শব্দে শব্দে', 'Word by word'], ['dua', 'দোয়া', 'Prayers'], ['all', 'উদাহরণ', 'Examples'], ['saved', 'সেভ করা', 'Saved'],
];
const wbwName = s => [(s.k ? '' : 'সূরা ') + s.b, (s.k ? '' : 'Surah ') + s.e];
const wbwOrder = SU.map((_, i) => i).sort((a, b) => SU[a].s - SU[b].s);
const wbwCard = k => {
  const s = SU[k], ok = !BUILD && sdone.includes(k);
  return `<a class="sc1 ${ok ? 'done' : ''}" href="${to('quran/' + k)}"><span class="num">${ok ? icon(I.tick) : N(s.k ? '2:255' : s.s)}</span><span>${st(...wbwName(s))}</span>${ar(s.y[0].w.slice(0, 3).map(x => x[0]).join(' '))}</a>`;
};
const QMETA = {
  '': [['কুরআন: ১১৪টা সূরা, বাংলা অর্থ ও তিলাওয়াতসহ', 'The Qur’an: all 114 surahs with translation, pronunciation and recitation'],
    ['পুরো কুরআন পড়ুন আর শুনুন: আরবি লেখা, বাংলা অর্থ, আয়াত ধরে তিলাওয়াত, আর যেকোনো শব্দ খোঁজার সুবিধা।', `Read and listen to the whole Qur’an: Arabic text, pronunciation, translations in ${TONGUES[1]} languages, verse-by-verse recitation and search.`]],
  words: [['শব্দে শব্দে কুরআন: ছোট সূরা আর আয়াতুল কুরসি', 'Word-by-word Qur’an: short surahs and Ayat al-Kursi'],
    ['নামাজে পড়া ছোট সূরাগুলোর প্রতিটা শব্দের অর্থ শিখুন, তারপর কুইজ দিয়ে যাচাই করুন।', 'Learn the meaning of every word in the short surahs you recite in prayer, then test yourself with a quiz.']],
  dua: [['কুরআনের দোয়া, অর্থসহ', 'Prayers from the Qur’an with meanings'],
    [`কুরআনের ${bd(DU.length)}টা দোয়া: আরবি, বাংলা অর্থ, আর কখন পড়বেন।`, `${DU.length} prayers from the Qur’an in Arabic with their meanings and when to use them.`]],
  all: [['কুরআনের উদাহরণ খুঁজুন', 'Qur’an examples for Arabic words and grammar'],
    ['লেসন আর ১২৫ শব্দের সব আয়াত এক জায়গায়, শব্দ বা অর্থ লিখে খোঁজা যায়।', 'Every Qur’an verse used in the lessons and the 125 words, in one searchable place.']],
  saved: [['সেভ করা আয়াত', 'Saved verses'], ['আপনার সেভ করা আয়াত।', 'The verses you saved.']],
};
function quran(s = '') {
  if (SU[s]) return surahWords(+s);
  const t = QTABS.some(x => x[0] == s) ? s : '', T = QTABS.find(x => x[0] == t);
  const P1 = {
    '': st('সূরার নামে চাপ দিয়ে পড়ুন, আয়াত ধরে শুনুন। যেকোনো শব্দ লিখেও খোঁজা যায়।', 'Tap a surah to read it and listen verse by verse, or search for any word.'),
    words: st('প্রতিটা শব্দের নিচে তার অর্থ। অর্থ লুকিয়ে নিজেকে যাচাই করুন, তারপর কুইজ দিন।', 'Each word has its meaning below it. Hide the meanings to test yourself, then take the quiz.'),
    dua: st(`কুরআনের ${bd(DU.length)}টা দোয়া, কখন পড়বেন সহ।`, `${DU.length} prayers from the Qur’an, and when to use them.`),
    all: st('লেসন আর ১২৫ শব্দের সব উদাহরণ এক জায়গায়।', 'All the examples from the lessons and the 125 words in one place.'),
    saved: st('তারা দেওয়া আয়াতগুলো এখানে থাকে।', 'The verses you starred are kept here.'),
  }[t];
  main.innerHTML = head({
    k: 'quran', star: 10, up: t ? [['home', 'হোম', 'Home'], ['quran', 'কুরআন', 'The Qur’an'], ['', T[1], T[2]]] : [['home', 'হোম', 'Home'], ['', 'কুরআন', 'The Qur’an']],
    t: t ? st(T[1] == 'দোয়া' ? 'কুরআনের দোয়া' : T[1], t == 'dua' ? 'Prayers from the Qur’an' : t == 'all' ? 'Examples from the Qur’an' : t == 'saved' ? 'Saved verses' : 'Word by word') : st('কুরআন', 'The Qur’an'), p: P1,
  }) + `<div class="tabsb"><nav class="wrap" ${lab('কুরআনের অংশ', 'Qur’an sections')}>${QTABS.map(x => `<a href="${to('quran' + (x[0] ? '/' + x[0] : ''))}"${x[0] == t ? ' aria-current="page"' : ''}>${solo(x[1], x[2])}</a>`).join('')}</nav></div>` + sec('<div id="qh"></div>', 'und');
  const h = $('#qh');
  centre($('.tabsb [aria-current]'));
  sideways(h, d => { const x = QTABS[QTABS.indexOf(T) + d]; return x && [solo(x[1], x[2]), 'quran' + (x[0] ? '/' + x[0] : '')]; });
  ({
    '': () => {
      surahList(h);
      if (mode != 'en') h.insertAdjacentHTML('beforeend', `<a class="tfl" href="${to('tafheem')}">${icon(I.book)}<span><b>${solo('তাফহীমুল কুরআন', 'Tafheemul Quran')}</b>${solo('যেকোনো আয়াতের বাংলা অর্থ ও তাফসীর', 'Bangla meaning and commentary of any verse')}</span>${icon(I.right)}</a>`);
    },
    saved: () => savedVerses(h),
    words: () => (h.innerHTML = `<div class="su">${wbwOrder.map(wbwCard).join('')}</div>`),
    dua: () => (h.innerHTML = DU.map(d => ayah(d, '', `<div class="wt">${inl(d.tb, d.te)}</div>`)).join('')),
    all: () => examples(h),
  })[t]();
  return { t: QMETA[t][0], d: QMETA[t][1] };
}

/* every verse quoted in the course, searchable */
function examples(h) {
  const A = [
    ...L.flatMap((l, i) => [...l.q.map(q => ({ q, i })), ...l.v.filter(v => v.y).map(v => ({ q: v.y, i, small: 1 }))]),
    ...TP.flatMap((o, j) => [o.y, ...o.x].map((q, z) => ({ q, o: j, small: z }))),
  ];
  let lim = 12;
  h.innerHTML = `<div class="f"><input type="search" id="qs" autocomplete="off" ${lab('আয়াত খুঁজুন', 'Search the verses')} placeholder="${plain('ইউসুফ, রহমত, الله', 'Yusuf, mercy, الله')}"><span class="ld">${solo(`মোট ${bd(A.length)}টা`, `${A.length} in all`)}</span></div><div id="ql"></div>`;
  const draw = () => {
    const k = norm(undigit($('#qs').value.trim())), r = A.filter(x => (x.k ??= norm(`${x.q.w.join(' ')} ${x.q.b} ${x.q.e} ${x.q.sb} ${x.q.se} ${x.q.r}`)).includes(k));
    $('#ql').innerHTML = r.length
      ? r.slice(0, lim).map(({ q, i, small, o }) => ayah(q, small ? 'mini' : '', o != null
        ? `<button class="wt" data-open="${o}">${ar(TP[o].a)}${inl(TP[o].b, TP[o].e)}</button>`
        : `<a class="wt" href="${to(i + 1 + '/q')}">${solo(...lessonName(L[i]))}</a>`)).join('')
        + (r.length > lim ? `<div class="row mid"><button class="btn" id="mq">${solo('আরও দেখুন', 'Show more')}</button></div>` : '')
      : `<p>${st('এমন আয়াত এখানে নেই। অন্য শব্দে খুঁজুন।', 'No verse found. Try another word.')}</p>`;
    if ($('#mq')) $('#mq').onclick = () => { lim += 20; draw(); };
  };
  $('#qs').oninput = () => { lim = 12; draw(); };
  draw();
}

/* a short surah, word by word */
function surahWords(k) {
  const s = SU[k], name = wbwName(s), at = wbwOrder.indexOf(k), prev = wbwOrder[at - 1], next = wbwOrder[at + 1], sn = s.k ? 2 : s.s;
  let hide = false;
  hit();
  main.innerHTML = head({
    k: 'quran', star: 10, up: [['quran', 'কুরআন', 'The Qur’an'], ['quran/words', 'শব্দে শব্দে', 'Word by word'], ['', ...name]], t: st(...name),
    p: st('প্রতিটা শব্দের নিচে তার অর্থ।', 'Every word with its meaning below it.'),
    side: `<div class="row"><button class="btn g" id="sq">${icon(I.pen)}${solo('কুইজ', 'Quiz')}</button><button class="btn gl" id="hg" aria-pressed="false"></button></div>`,
  }) + `<div class="wrap nr"><div id="sv"></div><div class="foot">${prev == null ? '<span></span>' : `<a class="btn" href="${to('quran/' + prev)}">${icon(I.left)}${solo(SU[prev].b, SU[prev].e)}</a>`}<a class="btn" href="${to('read/' + (s.k ? '2:255' : sn))}">${icon(I.book)}${solo('পুরো সূরা পড়ুন', 'Read the whole surah')}</a>${next == null ? '' : `<a class="btn" href="${to('quran/' + next)}">${solo(SU[next].b, SU[next].e)}${icon(I.right)}</a>`}</div></div>`;
  const h = $('#sv');
  const label = () => ($('#hg').innerHTML = icon(I.eye) + (hide ? solo('অর্থ দেখান', 'Show meanings') : solo('অর্থ লুকান', 'Hide meanings')));
  const read = () => {
    h.className = 'wbw' + (hide ? ' hideg' : '');
    h.innerHTML = (s.k ? '' : basmala(sn)) + s.y.map(y => `<article class="va"><div class="ws" dir="rtl">${y.w.map((w, j) => {
      const last = j == y.w.length - 1, b = `<button class="wd"${hide ? '' : ' tabindex="-1"'}>${ar(w[0])}${mode == 'en' && w[3] ? `<span class="tr" dir="ltr" lang="ar-Latn">${w[3]}</span>` : ''}<span class="gl" dir="ltr">${st(w[1], w[2])}</span></button>`;
      return last ? `<span class="lw">${b}<span class="med">${N(y.n)}</span></span>` : b;
    }).join('')}</div><div class="m rich">${two(y.b, y.e)}</div>${verseActs(sn + ':' + y.n)}</article>`).join('')
      + `<p class="src">${solo('পুরো আয়াতের অনুবাদ: মুহিউদ্দীন খান।', 'Verse translation: Saheeh International.')}</p>`;
  };
  h.onclick = e => { if (hide) e.target.closest('.wd, .m')?.classList.toggle('on'); };
  $('#hg').onclick = () => {
    hide = !hide;
    $('#hg').setAttribute('aria-pressed', hide);
    label();
    read();
  };
  const go = () => {
    const obj = w => ({ a: w[0], b: w[1], e: w[2] });
    const W = s.y.flatMap(y => y.w).map(obj), U = W.filter((v, i) => W.findIndex(x => x.a == v.a) == i), pool = [...U, ...SU.flatMap(x => x.y.flatMap(y => y.w)).map(obj)];
    const ask = v => {
      const o = shuf([v, ...uniq(shuf(pool.slice(0, 60)).filter(x => differ(x, v))).slice(0, 3)]);
      return { ask: ar(v.a, 'big') + MEANS(), ops: o.map(x => st(x.b, x.e)), c: o.indexOf(v), x: '' };
    };
    const q = shuf(U);
    const order = shuf(s.y.filter(y => y.w.length > 2 && y.w.length < 8)).slice(0, 2).map(y => ({
      build: y.w.map(w => w[0]), full: y.w.map(w => w[0]).join(' '), ask: st('আয়াতটা ঠিক ক্রমে সাজান', 'Put the verse in order') + quote(y.b, y.e, 'sm'), x: '',
    }));
    h.className = '';
    quiz(h, [...q.slice(0, 4).map(ask), qMatch(uniq(q).slice(0, 4)), ...q.slice(4, 7).map(ask), ...order], {
      score: p => { if (p >= 0.7 && !sdone.includes(k)) { sdone.push(k); store.set('sura', sdone); } },
      again: go,
      done: () => { read(); jump(0); },
    });
  };
  $('#sq').onclick = go;
  label();
  read();
  return {
    t: [`${name[0]}, শব্দে শব্দে অর্থ`, `${name[1]} word by word`],
    d: [`${name[0]} শব্দে শব্দে শিখুন: প্রতিটা আরবি শব্দের নিচে বাংলা অর্থ, সাথে তিলাওয়াত আর কুইজ।`, `Learn ${name[1]} word by word: the meaning under every Arabic word, with recitation and a quiz.`],
  };
}
