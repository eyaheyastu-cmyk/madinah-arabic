/* ---------- looking things up: grammar tables, all words, letters ---------- */
/* [book, lesson, rule] of every table worth keeping at hand */
const TABLES = [
  [1, 7, 0], [1, 15, 1], [1, 3, 2], [1, 20, 0],
  [2, 24, 0], [2, 8, 0], [2, 13, 0], [2, 14, 1], [2, 22, 0], [2, 22, 1], [2, 25, 1], [2, 27, 0],
  [3, 1, 1], [3, 1, 3], [3, 3, 0], [3, 4, 0], [3, 6, 0], [3, 7, 0], [3, 16, 0], [3, 17, 0],
  [4, 1, 0], [4, 3, 0], [4, 8, 0], [4, 9, 0], [4, 6, 1],
  [5, 2, 0], [5, 4, 1], [5, 7, 0], [5, 8, 0], [5, 8, 1], [5, 9, 0], [5, 10, 1],
  [6, 1, 1], [6, 2, 0], [6, 2, 1], [6, 4, 0], [6, 6, 1], [6, 7, 0], [6, 10, 3],
  [7, 1, 0], [7, 2, 0], [7, 4, 2], [7, 5, 2], [7, 6, 0], [7, 7, 3], [7, 8, 0], [7, 10, 3],
  [8, 1, 1], [8, 2, 2], [8, 3, 2], [8, 4, 1], [8, 5, 1], [8, 6, 0], [8, 7, 0], [8, 8, 2], [8, 9, 0], [8, 10, 1], [8, 11, 0],
];
const tableRule = ([b, n, k]) => { const i = L.findIndex(l => l.bk == b && l.no == n); return [L[i].r[k], i]; };
function tables() {
  main.innerHTML = head({
    k: 'tables', star: 8, up: [['home', 'হোম', 'Home'], ['', 'দরকারি ছক', 'Grammar tables']], t: st('দরকারি ছক', 'Grammar tables'),
    p: st('পড়তে পড়তে আটকে গেলে এখানে দেখে নিন। আরবি শব্দে চাপ দিলে শোনা যায়।', 'Look things up here when you get stuck. Tap an Arabic word to hear it.'), side: printBtn('btn gl'),
  }) + sec(BKS.map(b => {
    const T = TABLES.filter(x => x[0] == b);
    return T.length ? `<section class="tbk" data-bk="${b}"><h2>${st(...bookName(b))}</h2>${T.map(x => {
      const [r, i] = tableRule(x);
      return `<details${x == TABLES[0] ? ' open' : ''}><summary>${inl(r.b, r.e)}</summary><div>${r.x.filter(y => y.k == 'B').map(table).join('')}<a class="more" href="${to(i + 1 + '/r')}">${solo(...lessonName(L[i]))}${icon(I.right)}</a></div></details>`;
    }).join('')}</section>` : '';
  }).join(''), 'und');
  return {
    t: ['আরবি ব্যাকরণের দরকারি ছক', 'Arabic grammar tables'],
    d: [`আরবি ব্যাকরণের ${bd(TABLES.length)}টা ছক এক পাতায়: সর্বনাম, ক্রিয়ার রূপ, সংখ্যা, ই’রাব আর আরও অনেক কিছু।`, `${TABLES.length} Arabic grammar tables on one page: pronouns, verb forms, numbers, case endings and more, each linked to its lesson.`],
  };
}

function wordsPage() {
  const keys = {};
  let b = 0, lim = 40, only = false;
  main.innerHTML = head({
    k: 'words', star: 10, up: [['home', 'হোম', 'Home'], ['', 'সব শব্দ', 'Dictionary']], t: st('সব শব্দ', 'Dictionary'),
    p: st(`লেসনের ${bd(ALL.length)}টা শব্দ। বাংলা, ইংরেজি বা আরবিতে খুঁজুন।`, `All ${ALL.length} words from the lessons. Search in ${mode == 'en' ? 'English' : 'Bangla, English'} or Arabic.`),
  }) + sec(`<div class="f"><input type="search" id="s" autocomplete="off" ${lab('শব্দ খুঁজুন', 'Search words')} placeholder="${plain('বই, book, كتاب', 'book, kitāb, كتاب')}"><div class="seg" id="wb" role="group" ${lab('বই', 'Book')}>${[0, ...BKS].map(x => `<button data-b="${x}" aria-pressed="${!x}" ${x ? lab(...bookName(x)) : lab('সব বই', 'All books')}>${x ? N(x) : solo('সব বই', 'All books')}</button>`).join('')}</div><button class="btn" id="oq" aria-pressed="false">${icon(I.moon)}${solo('শুধু কুরআনের', 'In the Qur’an only')}</button></div><div id="wl"></div>`, 'und');
  const draw = () => {
    const raw = $('#s').value.trim(), q = norm(raw), z = loose(raw), W = ALL.filter(v => (!only || v.y) && (!b || L[v.li].bk == b));
    let r = W.filter(v => (keys[v.a] ??= norm(`${v.b} ${v.e} ${v.a} ${v.p} ${v.t || ''} ${v.l || ''}`)).includes(q));
    if (!r.length && z.length > 2) r = W.filter(v => loose(v.l || v.t || '').includes(z));
    $('#wl').innerHTML = r.length
      ? `<div class="vl">${r.slice(0, lim).map(v => word({ ...v, i: '' })).join('')}</div>${r.length > lim ? `<div class="row mid mt"><button class="btn" id="mr">${solo('আরও দেখুন', 'Show more')}</button></div>` : ''}`
      : `<p>${st('এই শব্দ এখানে নেই। অন্য বানানে চেষ্টা করুন।', 'No match. Try another spelling.')}</p>`;
    if ($('#mr')) $('#mr').onclick = () => { lim += 60; draw(); };
  };
  $('#oq').onclick = () => { only = !only; lim = 40; $('#oq').setAttribute('aria-pressed', only); draw(); };
  $('#s').oninput = () => { lim = 40; draw(); };
  $('#wb').onclick = e => {
    const x = e.target.closest('[data-b]');
    if (!x) return;
    b = +x.dataset.b;
    lim = 40;
    $$('#wb button').forEach(y => y.setAttribute('aria-pressed', y == x));
    draw();
  };
  draw();
  return {
    t: ['আরবি-বাংলা শব্দ: লেসনের সব শব্দ', 'Arabic dictionary of the course'],
    d: [`মদিনা আরবি বইয়ের ${bd(ALL.length)}টা শব্দ, বাংলা ও ইংরেজি অর্থ, বহুবচন আর উচ্চারণসহ। যেকোনো ভাষায় খুঁজুন।`, `${ALL.length} Arabic words from the Madinah Arabic books with English meaning, plural and pronunciation. Search in English or Arabic.`],
  };
}

const SIGNS = [
  ['بَ', 'যবর', 'fatḥah', 'আ', 'a, as in “cat”', 'كَتَبَ'], ['بِ', 'জের', 'kasrah', 'ই', 'i, as in “sit”', 'مِنْ'], ['بُ', 'পেশ', 'ḍammah', 'উ', 'u, as in “put”', 'هُوَ'],
  ['بْ', 'সাকিন', 'sukūn', 'স্বর নেই, থেমে যায়', 'no vowel, stop', 'بَيْتٌ'], ['بّ', 'তাশদীদ', 'shaddah', 'অক্ষর ডাবল হয়', 'the letter doubles', 'رَبٌّ'],
  ['بً بٍ بٌ', 'তানউইন', 'tanwīn', 'আন, ইন, উন', 'an, in, un', 'كِتَابٌ'], ['بَا بِي بُو', 'মাদ', 'long vowel', 'টেনে আ, ঈ, ঊ', 'long ā, ī, ū', 'فِي'],
];
function abc() {
  main.innerHTML = `<div data-bk="1">${head({
    bk: 1, k: 'abc', star: 16, up: [['lessons', 'লেসন', 'Lessons'], ['', 'অক্ষর', 'Alphabet']], t: `${ar('الْحُرُوفُ', 'big')}${st('অক্ষর ও হরকত', 'The Arabic alphabet')}`,
    p: two('আরবি ডান থেকে বামে লেখা হয়। ২৮টা অক্ষর, আর ছোট চিহ্ন দিয়ে আ-ই-উ বোঝানো হয়। আগে থেকে কুরআন পড়তে পারলে সোজা লেসন ১ এ যান।', 'Arabic is written from right to left. It has 28 letters, and small signs show the vowels. If you can already read the Qur’an, go straight to Lesson 1.'),
    side: `<div class="row"><button class="btn g" id="aq">${icon(I.pen)}${solo('নিজেকে যাচাই করি', 'Test yourself')}</button></div>`,
  })}${sec(`<div id="aqz"></div><h2>${st('২৮টা অক্ষর', 'The 28 letters')}</h2><p class="ld">${st('চাপ দিলে নাম শুনবেন। নিচের ছোট লেখাটা শব্দের শুরু, মাঝ ও শেষের রূপ।', 'Tap a letter to hear its name. The small line shows how it looks at the start, middle and end of a word.')}</p><div class="al">${AL.map(a => `<button class="vc" data-say="${a[4]}">${ar(a[0], 'big')}${st(a[1] + ': ' + a[2], a[5])}${ar(a[3], 'fm')}</button>`).join('')}</div>
<h2 class="mt4">${st('হরকত', 'Vowel signs')}</h2>${table({ r: [['চিহ্ন', 'নাম', 'শব্দ', 'উদাহরণ'], ...SIGNS.map(h => [h[0], h[1], h[3], h[5]])], e: [['Sign', 'Name', 'Sound', 'Example'], ...SIGNS.map(h => ['', h[2], h[4], ''])] })}
${tip('বাংলা উচ্চারণ শুধু সাহায্যের জন্য। ح ع ص ض ط ظ ق এর মতো অক্ষর বাংলায় ঠিকমতো লেখা যায় না, একজন শিক্ষকের কাছে শুনে নেওয়া ভালো।', 'The pronunciation in our letters is only a guide. Sounds like ح ع ص ض ط ظ ق do not exist in English, so listen to a teacher or a reciter for them.')}
${mode == 'en' ? `<h2 class="mt4">How we write Arabic sounds</h2><p class="ld">Under the Arabic you see the same word in Latin letters.</p>${table({ r: LATIN, e: LATIN })}` : ''}
<div class="foot"><span></span><a class="btn p" href="${to('1')}">${solo('লেসন ১', 'Lesson 1')}${icon(I.right)}</a></div>`, 'und')}</div>`;
  $('#aq').onclick = () => {
    const go = () => quiz($('#aqz'), shuf(AL).slice(0, 8).map(letterQ), { again: go, done: () => { document.body.classList.remove('inq'); abc(); jump(0); } });
    go();
    $('#aqz').scrollIntoView({ block: 'center' });
  };
  return {
    t: ['আরবি অক্ষর ও হরকত', 'The Arabic alphabet: 28 letters and vowel signs'],
    d: ['২৮টা আরবি অক্ষর, উচ্চারণ, শব্দের শুরু-মাঝ-শেষের রূপ আর হরকত (যবর, জের, পেশ), সহজ করে।', 'Learn the 28 Arabic letters with their sounds, their shapes at the start, middle and end of a word, and the vowel signs.'],
  };
}
const LATIN = [
  ['We write', 'Arabic', 'Sound'], ['ā ī ū', 'ا ي و', 'long vowels'], ['ʾ', 'ء', 'a small catch in the throat'], ['ʿ', 'ع', 'squeezed from the throat'], ['ḥ', 'ح', 'a deep, breathy h'],
  ['kh, gh', 'خ غ', 'kh as in “loch”, gh like gargling'], ['th, dh', 'ث ذ', 'as in “think” and “this”'], ['sh', 'ش', 'as in “ship”'], ['ṣ ḍ ṭ ẓ', 'ص ض ط ظ', 'heavy s, d, t, dh'], ['q', 'ق', 'k from deep in the throat'],
];
/* a letter, and what it is called */
const letterQ = a => {
  const o = shuf([a, ...shuf(AL.filter(x => x != a)).slice(0, 3)]), ask = Math.random() < 0.5, nm = x => solo(x[1], x[5].split(':')[0]);
  return ask
    ? { ask: ar(a[0], 'huge') + st('এটা কোন অক্ষর?', 'Which letter is this?'), ops: o.map(nm), c: o.indexOf(a), x: solo(a[1] + ': ' + a[2], a[5]) }
    : { ask: `<span class="hd">${nm(a)}</span>` + st('এই অক্ষর কোনটা?', 'Which one is this letter?'), ops: o.map(x => ar(x[0], 'big')), c: o.indexOf(a), x: solo(a[1] + ': ' + a[2], a[5]) };
};
