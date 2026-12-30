/* ---------- progress: numbers, badges, moving to another device ---------- */
const BADGES = [
  ['seedling', 'প্রথম লেসন', 'First lesson', () => done.length],
  ['fire', '৩ দিন টানা', '3 days in a row', () => streak() / 3],
  ['books', '৫০ শব্দ', '50 words', () => learned() / 50],
  ['mosque', 'সূরা ফাতিহা', 'Al-Fatihah', () => +sdone.includes(0)],
  ['1st-place-medal', '১০ লেসন', '10 lessons', () => done.length / 10],
  ['glowing-star', '২৫টা কুরআনের শব্দ', '25 Qur’an words', () => topk.length / 25],
  ['calendar', '৭ দিন টানা', '7 days in a row', () => streak() / 7],
  ['stopwatch', '৬০ সেকেন্ডে ২০', '20 in 60 seconds', () => best / 20],
  ['deciduous-tree', 'একটা বই শেষ', 'One book done', () => Math.max(...BKS.map(b => doneIn(b) / inBook(b).length))],
  ['rocket', '৩০০ শব্দ', '300 words', () => learned() / 300],
  ['gem-stone', '১২৫টাই জানি', 'All 125 words', () => topk.length / 125],
  ['kaaba', 'সব সূরা', 'All short surahs', () => sdone.length / SU.length],
  ['sports-medal', '৩০ দিন টানা', '30 days in a row', () => streak() / 30],
  ['trophy', '৫০ লেসন', '50 lessons', () => done.length / 50],
  ['hundred-points', '১০০০ শব্দ', '1000 words', () => learned() / 1000],
  ['crown', 'সব লেসন', 'Every lesson', () => done.length / L.length],
];
function me() {
  const t = today(), wd = new Date().getDay(), W = 16;
  const cells = Array.from({ length: W * 7 }, (_, i) => t - (W * 7 - 1 - i - (6 - wd)));
  const shade = d => { const n = act[d] || 0; return n >= goal ? 'l3' : n >= goal / 2 ? 'l2' : n || days.includes(d) ? 'l1' : ''; };
  main.innerHTML = head({
    k: 'me', star: 12, up: [['home', 'হোম', 'Home'], ['', 'আমার অগ্রগতি', 'My progress']], t: st('আমার অগ্রগতি', 'My progress'),
    p: st('সব হিসাব শুধু এই ব্রাউজারে থাকে, কোথাও পাঠানো হয় না।', 'Everything here stays in this browser. Nothing is sent anywhere.'),
  }) + sec(`<div class="mg4">${[
    [todayN() / goal, todayN(), 'আজ', 'Today', 'লক্ষ্য ' + bd(goal), 'goal ' + goal, ''],
    [done.length / L.length, done.length, 'লেসন শেষ', 'Lessons done', bd(L.length) + 'টার মধ্যে', 'of ' + L.length, ''],
    [learned() / ALL.length, learned(), 'শব্দ শেখা', 'Words learned', bd(ALL.length) + 'টার মধ্যে', 'of ' + ALL.length, 'w'],
    [topk.length / 125, topk.length, 'কুরআনের শব্দ', 'Qur’an words', '১২৫টার মধ্যে', 'of 125', 'g'],
  ].map(x => `<div>${ring(x[0], N(x[1]), x[6])}<b>${st(x[2], x[3])}</b><span>${solo(x[4], x[5])}</span></div>`).join('')}</div>
<div class="duo mt4"><div><h2>${st('কোন দিন পড়েছেন', 'Days you studied')}</h2><div class="hm" role="img" ${lab('গত ১৬ সপ্তাহ', 'The last 16 weeks')}>${cells.map(d => `<i class="${d > t ? 'x' : shade(d)}${d == t ? ' td' : ''}"></i>`).join('')}</div><p class="ld">${st(`টানা ${bd(streak())} দিন। মোট ${bd(days.length)} দিন পড়েছেন।`, `${streak()}-day streak. ${days.length} study days in all.`)}</p>
<div class="fd"><span>${solo('রোজ কতটুকু?', 'How much each day?')}</span>${seg('gl', [10, 20, 40].map(g => [g, solo(bd(g) + 'টা', String(g))]), goal, ['রোজ কতটুকু', 'How much each day'])}</div></div>
<div><h2>${st('বই ধরে', 'Book by book')}</h2><div class="bb1">${BKS.map(b => {
    const n = inBook(b).length, k = doneIn(b);
    return `<a data-bk="${b}" href="${to('lessons/' + b)}"><span>${solo(...bookName(b))}</span><span class="bar"><i style="width:${(k / n) * 100}%"></i></span><span>${N(k)}/${N(n)}</span></a>`;
  }).join('')}</div></div></div>
${srMe()}
<h2 class="mt4">${st('ব্যাজ', 'Badges')}</h2><div class="bdg">${BADGES.map(b => {
    const p = Math.min(1, b[3]());
    return `<div class="${p >= 1 ? 'on' : ''}">${em(b[0])}<b>${st(b[1], b[2])}</b>${p >= 1 ? `<span class="got">${icon(I.tick)}${solo('পেয়েছেন', 'Earned')}</span>` : `<span class="bar"><i style="width:${p * 100}%"></i></span>`}</div>`;
  }).join('')}</div>
${installBox()}${offlineBox()}
<h2 class="mt4">${st('অন্য ডিভাইসে নেওয়া', 'Move to another device')}</h2><p class="ld">${st('অগ্রগতি অন্য ফোনে বা কম্পিউটারে নিতে কোড বা ফাইল হিসেবে নিন, তারপর সেখানে এই পাতায় গিয়ে বসিয়ে দিন।', 'To move your progress to another phone or computer, take it as a code or a file and load it on this page there.')}</p>
<div class="row"><button class="btn" id="cy">${icon(I.copy)}${solo('কোড কপি করুন', 'Copy as a code')}</button><button class="btn" id="ex"${HOSTED ? ' hidden' : ''}>${icon(I.down)}${solo('ফাইল নামান', 'Save to a file')}</button><label class="btn">${icon(I.up)}${solo('ফাইল থেকে আনুন', 'Load from a file')}<input type="file" id="im" accept=".json,application/json" class="vh"></label></div>
<div class="pst"><label for="pt">${solo('অন্য জায়গা থেকে আনা কোড এখানে পেস্ট করুন', 'Paste a code from another device here')}</label><div class="row"><input type="text" id="pt" autocomplete="off" spellcheck="false"><button class="btn" id="pg">${solo('আনুন', 'Load')}</button></div></div>`, 'und');
  showOffline();
  $('#gl').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    goal = +b.dataset.v;
    store.set('goal', goal);
    const y = scrollY;
    me();
    jump(y);
  };
  $('#cy').onclick = () => copyText(pack(), 'কোড কপি হয়েছে। অন্য জায়গায় এই পাতায় গিয়ে পেস্ট করুন।', 'Code copied. Paste it on this page on your other device.');
  $('#ex').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pack()], { type: 'application/json' }));
    a.download = 'madinah-arabic-progress.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  $('#im').onchange = async e => { try { unpack(await e.target.files[0].text()); } catch { unpack(''); } };
  $('#pg').onclick = () => unpack($('#pt').value);
  return { t: ['আমার অগ্রগতি', 'My progress'], d: ['আপনার লেসন, শব্দ আর ব্যাজের হিসাব।', 'Your lessons, words, streak and badges.'], hide: true };
}

/* backup: everything as one piece of text. Reading one back checks each value before using it */
const KEYS = ['done', 'seen', 'box', 'days', 'sura', 'act', 'goal', 'top', 'best', 'pos', 'taf', ...SRKEYS];
const pack = () => JSON.stringify({ app: 'madinah-arabic', v: 1, ...Object.fromEntries(KEYS.map(k => [k, store.get(k, null)])) });
function unpack(txt) {
  try {
    const o = JSON.parse(txt);
    if (o.app != 'madinah-arabic') throw 0;
    const list = k => Array.isArray(o[k]), obj = k => o[k] && typeof o[k] == 'object' && !list(k), int = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
    const keep = (k, f) => Object.fromEntries(Object.entries(o[k]).filter(f));
    if (list('done')) store.set('done', (done = o.done.filter(x => x && int(x, L.length))));
    if (list('days')) store.set('days', (days = o.days.filter(x => int(x, 1e6))));
    if (list('sura')) store.set('sura', (sdone = o.sura.filter(x => int(x, SU.length - 1))));
    if (list('top')) store.set('top', (topk = o.top.filter(a => TP.some(x => x.a == a))));
    if (obj('box')) store.set('box', (box = keep('box', ([a, v]) => BYA[a] && Array.isArray(v) && int(v[0], 5) && int(v[1], 1e6))));
    if (obj('seen')) store.set('seen', (seen = Object.fromEntries(Object.entries(o.seen).filter(([k, v]) => L[k - 1] && Array.isArray(v)).map(([k, v]) => [k, v.filter(x => SSUB[x])]))));
    if (obj('act')) store.set('act', (act = keep('act', ([k, v]) => int(+k, 1e6) && int(v, 1e6))));
    if ([10, 20, 40].includes(o.goal)) store.set('goal', (goal = o.goal));
    if (obj('taf')) store.set('taf', (taf = { fav: Array.isArray(o.taf.fav) ? o.taf.fav.filter(x => typeof x == 'string' && /^\d+:\d+$/.test(x) && ref(x)) : [], ...(ref(o.taf.last || '') ? { last: rkey(o.taf.last) } : {}) }));
    if (int(o.best, 999)) store.set('best', (best = o.best));
    if (typeof o.pos == 'string' && /^\d{1,3}\/[wrdqp]$/.test(o.pos) && L[parseInt(o.pos) - 1]) store.set('pos', o.pos);
    srTake(o);
    toast('অগ্রগতি চলে এসেছে।', 'Your progress has been loaded.');
    me();
    shell('me');
  } catch {
    toast('এটা পড়া গেল না। এই পাতা থেকে নেওয়া পুরো কোড বা ফাইলটা দিন।', 'This could not be read. Use the whole code or file from this page.');
  }
}
function forget() {
  for (const k of [...KEYS, 'read']) if (!/^(goal|taf|srs|srm|srz|srt)$/.test(k)) try { localStorage.removeItem('mdn_' + k); } catch {}      // what was saved on purpose stays, notes too
  done = []; seen = {}; box = {}; days = []; sdone = []; act = {}; topk = []; best = 0;
  SR?.again();
}
