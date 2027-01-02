/* ---------- home ---------- */
const TOTAL = TP.reduce((s, o) => s + o.c, 0) / QW;                    // share of the Qur'an the 125 words cover
const known125 = () => TP.filter(o => topk.includes(o.a));
const cover = () => known125().reduce((s, o) => s + o.c, 0) / QW;
const pct = x => Math.round(x * 100);
const dotmap = (k, m = pct(TOTAL)) =>
  `<div class="dm" role="img" ${lab(`কুরআনের শব্দের ${bd(k)}%`, `${k}% of the words in the Qur’an`)}>${Array.from({ length: 100 }, (_, i) => `<i class="${i < k ? 'on' : i < m ? 'go' : ''}"></i>`).join('')}</div>`;

const BOOKS = [
  ,
  ['শব্দ আর ছোট বাক্য', 'Words and short sentences'],
  ['ক্রিয়া আর বড় বাক্য', 'Verbs and longer sentences'],
  ['গভীর ব্যাকরণ, শব্দের ছাঁচ', 'Deeper grammar, word patterns'],
  ['বর্তমান ক্রিয়া আর কথোপকথনের বাড়তি চর্চা', 'Extra practice: present tense and conversation'],
  ['দুর্বল অক্ষরের ক্রিয়া আর বড় সংখ্যার বাড়তি চর্চা', 'Extra practice: weak verbs and big numbers'],
  ['শব্দের শেষ, “করা হলো” আর “যে করে”: বাড়তি চর্চা', 'Extra practice: endings, the passive, doer and done-to'],
  ['জায়গা আর যন্ত্রের নাম, দ্বিবচন, বাক্যের গঠন: বাড়তি চর্চা', 'Extra practice: places, tools, duals, sentence structure'],
  ['যদি, যখন, যেন, আর ক্রিয়ার পরিবার: শেষ ধাপ', 'If, when, let him, and verb families: the final step'],
];
const BKS = [1, 2, 3, 4, 5, 6, 7, 8];
const inBook = b => L.map((l, i) => i + 1).filter(n => L[n - 1].bk == b);
const doneIn = b => inBook(b).filter(n => done.includes(n)).length;
const bookCard = b => {
  const n = inBook(b).length, k = doneIn(b);
  return `<a class="book" data-bk="${b}" href="${to('lessons/' + b)}">${rosette(PETALS[b])}<span class="n">${N(b)}</span><span class="hd">${st(...BOOKS[b])}</span><span class="pg">${solo(`${bd(n)}টা লেসন${k ? `, ${bd(k)}টা শেষ` : ''}`, `${n} lessons${k ? `, ${k} done` : ''}`)}</span><span class="bar"><i style="width:${(k / n) * 100}%"></i></span></a>`;
};
const more = (r, b, e) => `<a class="more" href="${to(r)}">${solo(b, e)}${icon(I.right)}</a>`;
const title = (b, e, p = '', side = '') => `<div class="sh"><div><h2>${st(b, e)}</h2>${p ? `<p>${p}</p>` : ''}</div>${side}</div>`;

/* first visit: a verse to try, right away */
const tryVerse = () => {
  const y = SU[0].y[1];
  return `<section class="try" id="try"><div class="wrap"><div class="tryc"><div><h2>${st('একটু চেখে দেখুন: শব্দে চাপ দিন', 'Try it now: tap a word')}</h2><p>${st('নামাজের প্রতি রাকাতে এই আয়াত পড়া হয়।', 'This verse is recited in every unit of prayer.')}</p></div>
<div class="ws" dir="rtl">${y.w.map((w, i) => `<button class="wd ${i ? '' : 'on'}" aria-pressed="${!i}">${ar(w[0])}<span class="gl" dir="ltr">${solo(w[1], w[2])}</span></button>`).join('')}</div>
<div class="tryf"><p class="rich" hidden>${two(y.b, y.e)}</p><a class="more" href="${to('quran/0')}">${solo('পুরো সূরা ফাতিহা, শব্দে শব্দে', 'All of Al-Fatihah, word by word')}${icon(I.right)}</a></div></div></div></section>`;
};
/* returning: where you stopped, today's goal, words to review */
function dashboard() {
  const p = store.get('pos', ''), k = parseInt(p), open = L[k - 1] && !done.includes(k), n = open ? k : nextL();
  const l = L[n - 1], r = open ? p : String(n), d = due().length, t = todayN();
  const box1 = (to1, g, b, e, s) => `<a class="tdy" href="${to(to1)}">${g}<span><b>${solo(b, e)}</b><small>${s}</small></span></a>`;
  return `<section class="wrap" ${lab('আজ', 'Today')}><div class="nowg"><a class="nx1" data-bk="${l.bk}" href="${to(r)}">${pic(l.im)}<span><small>${solo('এখানে ছিলেন', 'Continue')}</small><b>${st(l.b, l.e)}</b><span class="lnm">${solo(...lessonName(l))}</span>${stepDots(n)}</span>${icon(I.right)}</a>
${box1('me', ring(t / goal, t >= goal ? icon(I.tick) : N(t)), 'আজকের লক্ষ্য', 'Today’s goal', solo(`${bd(goal)}টা প্রশ্ন বা কার্ড`, `${goal} questions or cards`))}
${box1('review/cards', ring(d ? 1 : 0, N(d), 'w'), 'রিভিশন', 'Review', d ? solo('আজ দেখার শব্দ', 'words due today') : solo('আজ কিছু বাকি নেই', 'nothing due today'))}
${box1('me', ring(Math.min(1, streak() / 7), N(streak()), 'g'), 'টানা দিন', 'Day streak', solo('৭ দিনের দিকে', 'towards 7 days'))}</div>${readOn()}${srOn()}${apps([mode == 'en' ? 'abc' : 'sirah', 'quran/words', 'review/cards', 'me', mode == 'en' ? 'quran/saved' : 'tafheem', 'words', 'tables', 'quran/dua'], d)}${week(t)}${installBox()}</section>`;
}
/* phones: today and the last seven days on one card */
const WEEKDAY = [['র', 'S'], ['সো', 'M'], ['ম', 'T'], ['বু', 'W'], ['বৃ', 'T'], ['শু', 'F'], ['শ', 'S']];
const week = t => {
  const s = streak(), d0 = today(), wd = new Date().getDay();
  return `<a class="wk" href="${to('me')}">${ring(t / goal, t >= goal ? icon(I.tick) : N(t))}<span class="wk1"><b>${t >= goal ? solo('লক্ষ্য পূরণ!', 'Goal reached!') : solo('আজকের লক্ষ্য', 'Today’s goal')}</b><small>${solo(`${bd(goal)}টা প্রশ্ন বা কার্ড`, `${goal} questions or cards`)}</small></span><span class="fr1${s ? ' on' : ''}">${icon(I.fire)}<b>${N(s)}</b>${solo('দিন', s == 1 ? 'day' : 'days')}</span>
<span class="w7" aria-hidden="true">${[6, 5, 4, 3, 2, 1, 0].map(k => `<span class="${days.includes(d0 - k) ? (act[d0 - k] || 0) >= goal ? 'on g' : 'on' : ''}${k ? '' : ' td'}"><i>${days.includes(d0 - k) ? icon(I.tick) : ''}</i>${solo(...WEEKDAY[(wd - k + 7) % 7])}</span>`).join('')}</span></a>`;
};
/* phones: a handful of cards on the first page: words due for review, or else the next of the 125 */
const fiveCards = () => {
  const d = due(), w = byCount.filter(o => !topk.includes(o.a));
  return d.length ? shuf(d).slice(0, 5) : shuf((w.length ? w : byCount).slice(0, 12)).slice(0, 5).map(topAsCard);
};
const playFive = () => flash($('#fv'), fiveCards(), playFive, { more1: ['আরও ৫টা', 'Five more'], keys: false });
/* an answer given on the first page shows there at once */
const freshWeek = () => {
  const w = $('main .wk'), n = $('.apps .nt'), d = due().length;
  if (w) w.outerHTML = week(todayN());
  if (n) d ? (n.innerHTML = N(d)) : n.remove();
};
const readOn = () => {
  const r = ref(store.get('read', ''))?.join(':');
  return r ? `<a class="cont ph1" href="${to('read/' + r)}">${icon(I.moon)}<span><small>${solo('কুরআনে যেখানে ছিলেন', 'Your place in the Qur’an')}</small><b>${verseName(r)}</b></span>${icon(I.right)}</a>` : '';
};
/* phones: the parts of the site that are not in the bar at the bottom, one tap away */
const APPS = {
  abc: ['অক্ষর', 'Alphabet'], level: ['লেভেল', 'Level'], 'quran/words': ['শব্দে শব্দে', 'Word by word'], 'quran/dua': ['দোয়া', 'Prayers'], 'quran/saved': ['সেভ করা', 'Saved'],
  tafheem: ['তাফহীম', 'Tafheem'], sirah: ['সীরাহ', 'Sirah'], words: ['সব শব্দ', 'Dictionary'], tables: ['ছক', 'Tables'], 'review/cards': ['রিভিশন', 'Review'], me: ['অগ্রগতি', 'Progress'],
};
const apps = (list, due1 = 0) => `<nav class="apps" ${lab('সব অংশ', 'All parts')}>${list.map(k => tile(k, `<span>${solo(...APPS[k])}</span>${k == 'review/cards' && due1 ? `<b class="nt">${N(due1)}</b>` : ''}`)).join('')}</nav>`;
const stepDots = n => `<span class="dots" aria-hidden="true">${STEPS.map(s => `<i class="${(seen[n] || []).includes(s[0]) ? 'v' : ''}"></i>`).join('')}</span>`;

/* a word of the first lessons and its picture; the lesson, verse and word where it comes back */
const MET = [['قَلَمٌ', 'fountain-pen', 1, '96:4', 2], ['بَيْتٌ', 'house', 8, '106:3', 3], ['الشَّمْسُ', 'sun', 3, '91:1', 0], ['الْقَمَرُ', 'crescent-moon', 3, '55:5', 1]];
const metIn = ([, , n, r, k]) => {
  const q = L[n - 1].q.find(q => q.r == r);
  return `<span class="ar txt" lang="ar" dir="rtl">${q.w.map((w, i) => (i == k ? `<b>${w}</b>` : w)).join(' ')}</span><p>${solo(q.b, q.e)}</p><small>${verseName(r)}</small>`;
};
const cited = () => new Set([...QA, ...L.flatMap(l => l.v.map(v => v.y)), ...TP.flatMap(o => [o.y, ...(o.x || [])])].filter(Boolean).map(q => q.r)).size;
/* what is in the app: the book it follows, a few words met again in the Qur'an, and its parts, each line leading to its page */
const inside = go => {
  const first = L.slice(0, 3).flatMap(l => l.v), verses = Math.floor(cited() / 100) * 100;
  const short = SU.filter(s => !s.k).length - 1, voices = new Set(QARI.map(q => q[0].split('_')[0])).size, games = GAMES.length - 1;
  const row = (k, b, e, b2, e2, own) => `<li>${tile(k, `<span><b>${solo(b, e)}</b><small>${solo(b2, e2)}</small></span>${icon(I.right)}`, own)}</li>`;
  return sec(`${title('এই অ্যাপে কী কী আছে', 'What is in this app')}
<div class="ins"><div class="insq">${rosette(16)}<p>${solo('নামাজে প্রতিদিন যা পড়ি, তার অর্থ কি জানি?', 'We recite it in prayer every day. Do we know what it means?')}</p><p>${solo(
    'আরবি শেখার জন্য সারা দুনিয়ায় বিখ্যাত বই “মদিনা অ্যারাবিক রিডার”, লিখেছেন ড. ভি. আবদুর রহিম। সেই সিরিজের ৮টা বই ধরেই এই অ্যাপ বানানো, পুরোটা সহজ বাংলায়।',
    'The Madinah Arabic Reader by Dr. V. Abdur Rahim is known all over the world as a way into Arabic. This app follows all 8 books of that series, in plain English.')}</p><div class="shelf" aria-hidden="true">${BKS.map(b => `<i data-bk="${b}">${N(b)}</i>`).join('')}</div></div>
<div class="insr"><div class="insx"><div><h3>${solo('শেখা শব্দ, সাথে সাথেই কুরআনে', 'Learn a word, meet it in the Qur’an')}</h3><p>${solo(
    `প্রতিটা লেসনেই শেখা শব্দ আয়াতের ভেতর দেখানো আছে। উদাহরণ এসেছে ${bd(verses)} এর বেশি আয়াত থেকে। একটা শব্দে চাপ দিন।`,
    `Every lesson shows its words in real verses, with examples from more than ${verses.toLocaleString('en')} of them. Tap a word.`)}</p>${more('quran/all', 'সব উদাহরণ', 'All examples')}</div>
<div><div class="insw" role="group" ${lab('শব্দ', 'Words')}>${MET.map(([a, p], i) => { const v = first.find(v => v.a == a); return `<button data-met="${i}" aria-pressed="${!i}">${pic(p)}${ar(a)}<small>${solo(v.b.split(',')[0], v.e.replace(/^the /, ''))}</small></button>`; }).join('')}</div><div class="insv" id="insv" aria-live="polite">${metIn(MET[0])}</div></div></div>
<ul class="insl">${[
    row('lessons', `${bd(L.length)}টা ছোট লেসন`, `${L.length} short lessons`, 'শব্দ, নিয়ম, কথোপকথন, আয়াত আর কুইজ', 'Words, rules, a conversation, verses and a quiz'),
    row('top', `${bd(TP.length)}টা শব্দ`, `${TP.length} words`, 'কুরআনের প্রায় অর্ধেক জুড়ে আছে', 'They make up almost half of the Qur’an'),
    row('quran', 'পুরো কুরআন', 'The whole Qur’an', `বাংলা অর্থ আর ${bd(voices)} জন ক্বারীর তিলাওয়াতসহ`, `With its meaning, and ${voices} reciters to listen to`),
    row('quran/words', 'শব্দে শব্দে অর্থ', 'Word by word', `সূরা ফাতিহা, ${bd(short)}টা ছোট সূরা আর আয়াতুল কুরসি`, `Al-Fatihah, ${short} short surahs and Ayat al-Kursi`),
    row('quran/dua', `কুরআনের ${bd(DU.length)}টা দোয়া`, `${DU.length} prayers from the Qur’an`, 'কোনটা কখন পড়বেন, সেটাসহ', 'And when to say each of them'),
    mode == 'en' ? row('abc', '', 'The alphabet', '', `${AL.length} letters and the vowel signs, from zero`) : row('tafheem', 'তাফহীমুল কুরআন', 'Tafheemul Quran', 'আয়াতের ব্যাখ্যা, অ্যাপের ভেতরেই', 'The commentary, inside the app'),
    row('review', `${bd(games)} রকমের খেলা`, `${games} kinds of games`, 'খেলতে খেলতে শব্দ মনে থাকে', 'Play, and the words stay with you'),
    ...(mode == 'en' ? [] : [row('sirah', 'সীরাহ ও সাহাবা', '', 'নবীজির জীবন আর সাহাবিদের কথা, তিনটা বই আর মানচিত্রে', ''), row('sirah/tareq', 'ড. তারেক আল-সুওয়াইদান সংগ্রহ', '', 'আগামী দিনের ইসলামী সভ্যতা আর সহজ ইসলাম, সহজ বাংলায়', '', ['sirah-tareq', I.book]), row('sirah/munajjid', 'খুলুকুন আজিম', '', 'কেমন ছিলেন নবীজি ﷺ, শায়খ সালেহ আল মুনাজ্জিদের বই বাংলায়', '', ['sirah-munajjid', I.note])]),
    row('me', 'নিজের অগ্রগতি', 'Your own progress', 'কতদূর এগোলেন, কোন শব্দ আবার দেখবেন', 'How far you have come, and which words to see again'),
  ].join('')}</ul></div>
<div class="inse"><p>${solo('একদম নতুন হলেও চলবে, শুরু অক্ষর থেকেই। টাকা, ডাউনলোড বা অ্যাকাউন্ট কিছুই লাগে না, বিজ্ঞাপনও নেই।', 'New to Arabic? You begin with the letters. It is free, with nothing to download, no account and no ads.')}</p>${go}</div></div>`, 'alt');
};

/* a small working model of a lesson */
const HOW = [
  ['w', 'নতুন শব্দ, ছবি আর উচ্চারণসহ।', 'New words, with pictures and sound.'],
  ['r', 'একটা-দুটো নিয়ম, ছোট ছক আর উদাহরণে।', 'A rule or two, in small tables and examples.'],
  ['d', 'ছোট কথোপকথন। একজনের কথা আপনি বলুন।', 'A short conversation. Take one of the parts.'],
  ['q', 'একই শব্দ আর নিয়ম, এবার আয়াতে।', 'The same words and rules, now in real verses.'],
  ['p', 'ছোট কুইজ। ভুল শব্দ পরে আবার ফিরে আসে।', 'A short quiz. Words you miss come back another day.'],
];
const howPart = s => {
  const l = L[0];
  if (s == 'w') return `<div class="vg">${l.v.filter(v => v.i).slice(0, 3).map(word).join('')}</div>`;
  if (s == 'r') { const r = l.r[0]; return `<h3>${st(r.b, r.e)}</h3>` + r.x.filter(x => x.k == 'X' || x.k == 'B').slice(0, 2).map(x => RULE[x.k](x)).join(''); }
  if (s == 'd') return `<div class="chat">${l.d.slice(0, 3).map(x => bubble(x, l.d[0].w)).join('')}</div>`;
  if (s == 'q') return ayah(l.q[0]);
  return '<div id="hq"></div>';
};
const howItWorks = () => sec(`${title('এক লেসন, পাঁচটা ছোট ধাপ', 'One lesson, five small steps', st('একবারে সব করুন, বা দিনে একটা করে।', 'Do them in one sitting, or one a day.'))}
<div class="how" data-bk="1"><div class="hows" role="tablist">${HOW.map((h, i) => `<button role="tab" data-h="${h[0]}" aria-selected="${!i}" aria-controls="howp"><i>${N(i + 1)}</i><span><b>${solo(STEPS[i][1], STEPS[i][2])}</b><small>${solo(h[1], h[2])}</small></span></button>`).join('')}</div><div class="howp" id="howp" role="tabpanel">${howPart('w')}</div></div>`);

/* how far the first n of the 125 words take you */
const byCount = [...TP].sort((a, b) => b.c - a.c);
const reach = n => byCount.slice(0, n).reduce((s, o) => s + o.c, 0) / QW;
const words125 = () => {
  const n0 = Math.max(10, topk.length || 25);
  return `<section class="band deep"><div class="wrap split"><div><h2>${st('১২৫টা শব্দ, কুরআনের প্রায় অর্ধেক', '125 words, almost half of the Qur’an')}</h2><p>${st('কিছু শব্দ কুরআনে বারবার আসে। আগে সেগুলো শিখলে প্রায় প্রতি আয়াতে চেনা শব্দ পাবেন।', 'Some words come again and again. Learn those first, and you will find a word you know in almost every verse.')}</p>
<div class="rng"><label for="wn">${solo('কয়টা শব্দ শিখবেন?', 'How many words will you learn?')}</label><input type="range" id="wn" min="1" max="125" value="${n0}"><output id="wo"></output><div class="wx" id="wx"></div></div>
<div class="row"><a class="btn g" href="${to('top')}">${solo('শব্দগুলো শিখুন', 'Learn the words')}</a></div></div><div id="wd">${dotmap(pct(reach(n0)))}</div></div></section>`;
};
const reachNow = n => {
  const p = pct(reach(n)), last = byCount.slice(Math.max(0, n - 3), n);
  $('#wo').innerHTML = solo(`${bd(n)}টা শব্দ, কুরআনের ${bd(p)}%`, `${n} ${n == 1 ? 'word' : 'words'}, ${p}% of the Qur’an`);
  $('#wx').innerHTML = last.map(o => `<button class="wxb" data-open="${TP.indexOf(o)}">${ar(o.a)}<small>${solo(o.b.split(/[;,]/)[0], o.e.split(/[;,]/)[0])}</small></button>`).join('');
  $$('#wd i').forEach((x, i) => (x.className = i < p ? 'on' : i < pct(TOTAL) ? 'go' : ''));
};

/* the same verse in every translation we carry */
const mlLine = c => `<p lang="${c}" dir="${c == 'ur' ? 'rtl' : 'ltr'}">${langOf(c).v}</p><small>${translator(c)}</small>`;
const tenLanguages = () => {
  const c = mode == 'en' ? 'en' : 'bn';
  return `<section class="sec"><div class="wrap split qx"><div><h2>${st('পুরো কুরআন, আপনার ভাষায়', 'The whole Qur’an, in your language')}</h2><p>${st(`১১৪টা সূরা পড়ুন, আয়াত ধরে শুনুন, যেকোনো শব্দ খুঁজুন। অর্থ আছে ${TONGUES[0]} ভাষায়।`, `Read all 114 surahs, listen verse by verse, and search any word, with the meaning in ${TONGUES[1]} languages.`)}</p>
<div class="row"><a class="btn p" href="${to('quran')}">${icon(I.book)}${solo('কুরআন খুলুন', 'Open the Qur’an')}</a><a class="btn" href="${to('quran/words')}">${solo('শব্দে শব্দে', 'Word by word')}</a></div></div>
<div class="qxc"><div class="chips" role="group" ${lab('অনুবাদের ভাষা', 'Language of the translation')}>${ML.filter(m => TEXTS.includes(m.c)).map(m => `<button data-ml="${m.c}" lang="${m.c}" aria-pressed="${m.c == c}">${m.n}</button>`).join('')}</div>${ar(ML[0].ar, 'txt')}<div id="mlt">${mlLine(c)}</div><small class="ref">${solo('সূরা আল-কামার ৫৪:১৭', 'Surah Al-Qamar 54:17')}</small></div></div></section>`;
};
const promise = () => sec(`<ul class="four">${[
  [I.tick, 'অ্যাকাউন্ট লাগে না', 'No account', 'খুলুন আর শুরু করুন। কোনো টাকাও লাগে না।', 'Open it and start. It is free.'],
  [I.eye, 'বিজ্ঞাপন নেই', 'No ads, no tracking', 'আপনার অগ্রগতি আপনার ডিভাইসেই থাকে।', 'Your progress stays on your own device.'],
  [I.down, 'নেট ছাড়াও চলে', 'Works offline', 'একবার সেভ করে নিন, তারপর যেখানে খুশি পড়ুন।', 'Save it once, then learn anywhere.'],
  [I.print, 'ক্লাসেও কাজে লাগে', 'Ready for class', 'যেকোনো লেসন প্রিন্ট করে নেওয়া যায়।', 'Print any lesson as a worksheet.'],
].map(x => `<li>${icon(x[0])}<b>${solo(x[1], x[2])}</b><span>${solo(x[3], x[4])}</span></li>`).join('')}</ul>`, 'tight');

function home() {
  const isNew = BUILD || fresh(), p = sky.now ?? phase(), va = QA[BUILD ? 0 : (today() * 37) % QA.length];
  const go = to(isNew ? 'abc' : store.get('pos', '') || String(nextL())), on = solo('চালিয়ে যান', 'Continue');
  const start = `<a class="btn g lg" href="${go}">${isNew ? solo('শেখা শুরু করি', 'Start learning') : on}</a>`;
  if (!BUILD) { DOC.dataset.ph = PH[p][0]; DOC.classList.toggle('ret', !isNew); }
  const small = !isNew && narrow.matches;
  const books = sec(`${title('আটটা বই, একটা পথ', 'Eight books, one path', st('বই ১ থেকে ৩ এ মূল শেখা। বই ৪ থেকে ৮ এ বই ২ আর ৩ এর বাড়তি চর্চা।', 'Books 1 to 3 teach the language. Books 4 to 8 are extra practice for Books 2 and 3.'), more('lessons', 'সব লেসন', 'All lessons'))}<div class="books">${BKS.map(bookCard).join('')}</div>`, isNew ? 'alt' : '');
  const games = sec(`${title('খেলে খেলে শেখা', 'Learn by playing', st('দিনে পাঁচ মিনিট হলেও চলে।', 'Even five minutes a day helps.'), more('review', 'সব খেলা', 'All games'))}<div class="gm">${GAMES.slice(1, 5).map(gameCard).join('')}</div>`, 'alt');
  const what = inside(`<a class="btn g" href="${go}">${isNew ? solo('আজই শুরু করুন', 'Start today') : on}</a>`);
  const day = isNew ? '' : sec(`<div class="duo"><div><h2>${st('আজকের আয়াত', 'Verse of the day')}</h2>${ayah(va, 'fine')}</div><div><h2>${st('হাতের কাছে', 'Close at hand')}</h2>${quick(['quran', 'abc', 'words', 'tables', 'quran/dua', 'me'])}</div></div>`);
  main.innerHTML = `<section class="hero">${sky()}<div class="wrap"><div class="tx">${ar('السَّلَامُ عَلَيْكُمْ', 'big')}<h1>${solo('আরবি শিখি, কুরআন বুঝি', 'Learn Arabic. Understand the Qur’an.')}</h1><p>${solo(
    `বিখ্যাত মদিনা অ্যারাবিক রিডার ধরে ${bd(L.length)}টা ছোট লেসন। সাথে পুরো কুরআন, অর্থ আর তিলাওয়াতসহ।`, `A free course that follows the famous Madinah Arabic Reader in ${L.length} short lessons, with the whole Qur’an beside you.`)}</p>
<div class="row">${start}<a class="btn gl lg" href="${to('level')}">${solo('আমি কোথা থেকে শুরু করব?', 'Find your level')}</a></div><ul class="ticks">${[['ফ্রি', 'Free'], ['অ্যাকাউন্ট লাগে না', 'No account'], ['বিজ্ঞাপন নেই', 'No ads']].map(x => `<li>${icon(I.tick)}${solo(...x)}</li>`).join('')}</ul>${madeBy('onsky')}</div></div><button class="skyb" id="sk">${skyLabel(p)}</button></section>
${isNew ? tryVerse() : dashboard()}
${small ? '' : what}
${isNew ? howItWorks() : ''}
${small ? sec(`${title('আজকের ৫টা শব্দ', 'Five words for today')}<div id="fv"></div>`, 'alt') + day + (mode == 'en' ? '' : srHome()) + what + books + games : books}
${words125()}
${tenLanguages()}
${mode == 'en' ? '' : `<section class="band tfb"><div class="wrap"><div><h2>${st('তাফহীমুল কুরআন', 'Tafheemul Quran')}</h2><p>${st('যেকোনো আয়াতের বাংলা অর্থ আর তাফসীর, amartafheem.com থেকে সরাসরি।', 'The Bangla meaning and commentary of any verse, live from amartafheem.com.')}</p></div><div class="row"><a class="btn g" href="${to('tafheem')}">${icon(I.book)}${solo('খুলুন', 'Open')}</a><a class="btn gl" href="${to('tafheem/2:255')}">${solo('আয়াতুল কুরসি', 'Ayat al-Kursi')}</a><a class="btn gl" href="${to('tafheem/36')}">${solo('ইয়াসীন', 'Ya-Sin')}</a></div></div></section>`}
${small ? '' : games + (mode == 'en' ? '' : srHome())}
${isNew ? promise() + sec(`${title('অনেকে যা জানতে চান', 'Questions people ask', '', more('faq', 'সব প্রশ্ন', 'All questions'))}${faqList(PG.faq.x, 5)}`, 'faq') : small ? '' : day}
${isNew ? `<section class="band deep last"><div class="wrap">${rosette(16)}<h2>${st('আজ একটা শব্দ দিয়েই শুরু হোক।', 'Start with one word today.')}</h2><div class="row mid"><a class="btn g lg" href="${to('1')}">${solo('লেসন ১ খুলুন', 'Open Lesson 1')}</a><a class="btn gl lg" href="${to('abc')}">${solo('আগে অক্ষর শিখব', 'Learn the letters first')}</a></div></div></section>` : ''}`;

  $('#sk').onclick = () => {
    sky.now = ((sky.now ?? p) + 1) % 4;
    $('.hero').classList.add('tap');
    DOC.dataset.ph = PH[sky.now][0];
    $('#sk').innerHTML = skyLabel(sky.now);
    tint();
  };
  if (small) { centre($(`.books [data-bk="${L[nextL() - 1].bk}"]`)); playFive(); }
  reachNow(+$('#wn').value);
  $('#wn').oninput = e => reachNow(+e.target.value);
  $('.insw').onclick = e => {
    const b = e.target.closest('[data-met]');
    if (!b) return;
    $$('[data-met]').forEach(x => x.setAttribute('aria-pressed', x == b));
    $('#insv').innerHTML = metIn(MET[b.dataset.met]);
  };
  $('.qxc .chips').onclick = e => {
    const b = e.target.closest('[data-ml]');
    if (!b) return;
    $$('[data-ml]').forEach(x => x.setAttribute('aria-pressed', x == b));
    $('#mlt').innerHTML = mlLine(b.dataset.ml);
  };
  if (isNew) {
    $('#try').onclick = e => {
      const b = e.target.closest('.wd');
      if (!b) return;
      b.setAttribute('aria-pressed', b.classList.toggle('on'));
      if ($$('#try .wd').every(x => x.classList.contains('on'))) $('#try p[hidden]')?.removeAttribute('hidden');
    };
    $('.hows').onclick = e => {
      const b = e.target.closest('[data-h]');
      if (!b) return;
      $$('.hows button').forEach(x => x.setAttribute('aria-selected', x == b));
      $('#howp').innerHTML = howPart(b.dataset.h);
      if (b.dataset.h == 'p') {
        const go = () => { quiz($('#hq'), [qWord(shuf(L[0].v.filter(v => v.i))[0]), qGrammar(L[0].p[0])], { again: go, done: () => nav('1') }); };
        go();
      }
    };
  }
  return {
    full: [`${CFG.name.bn}: বাংলায় আরবি শিখে কুরআন বোঝা`, `${CFG.name.en}: learn Arabic and understand the Qur’an, free`],
    d: [`মদিনা আরবি বই ধরে ${bd(L.length)}টা ছোট লেসনে আরবি শিখুন, একদম ফ্রি। শব্দ, নিয়ম, কথোপকথন, কুরআনের আয়াত আর কুইজ, সাথে পুরো কুরআন অর্থসহ।`,
      `Learn Arabic free with ${L.length} short lessons that follow the Madinah Arabic books: words, grammar, conversations, Qur’an verses and quizzes, plus the whole Qur’an with translations.`],
  };
}
const skyLabel = p => icon(p == 1 || p == 2 ? I.sun : I.moon) + solo(PH[p][1], PH[p][2]);
const QA = L.flatMap(l => l.q);
/* a list of links to pages, named as they are in the menus */
const quick = pages => `<nav class="lk" ${lab('আরও পাতা', 'More pages')}>${pages.map(k => [k, PAGE[k]]).map(([k, x]) =>
  `<a href="${to(k)}">${icon(x[2])}<span><b>${solo(x[0], x[1])}</b><small>${solo(x[3], x[4])}</small></span>${icon(I.right)}</a>`).join('')}</nav>`;
