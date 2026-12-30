/* ---------- the text of the Qur'an ----------
   Loaded only when it is needed. On the website a surah's own page already holds its text, so one verse costs one small
   page. Searching everything, or reading in another language, loads that language's file from q/. */
const START = QN.reduce((a, q) => (a.push(a[a.length - 1] + q[2]), a), [0]);      // verses before each surah
const TEXTS = CFG.texts || ML.map(m => m.c);                                      // translations this copy can show
const TONGUES = TEXTS.length > 9 ? ['দশটা', 'ten'] : ['দুই', 'two'];
const ref = r => {                                                                // "2:255" or "2:255-257" -> [2, 255]
  const m = String(r).match(/^(\d+)[:\-](\d+)/), q = m && QN[m[1] - 1];
  return q && m[2] >= 1 && m[2] <= q[2] ? [+m[1], +m[2]] : null;
};
const rkey = r => ref(r)?.join(':') ?? r;
const nth = (s, a) => START[s - 1] + a - 1;

const QX = {}, whole = {};                                                        // language -> verses by number, as they arrive
const verse = (s, a, c = 'ar') => QX[c]?.[nth(s, a)] ?? '';
const hasText = (c, s) => !!QX[c] && QX[c][START[s - 1]] != null && QX[c][START[s] - 1] != null;
const harvest = doc => {
  for (const v of $$('.rv[data-k]', doc)) {
    const [s, a] = v.dataset.k.split(':');
    for (const p of $$('[data-t]', v)) (QX[p.dataset.t] ??= [])[nth(+s, +a)] = p.textContent;
  }
};
/* a text that was packed into the copy that is one file */
const unzip = z => new Response(new Blob([Uint8Array.from(atob(z), x => x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).text();
const loadAll = c => (whole[c] ??= (async () => {
  const z = $('#q-' + c)?.textContent.trim();
  let t;
  if (z) t = await unzip(z);
  else {
    await new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = ROOT + 'q/' + c + '.js';
      s.onload = ok;
      s.onerror = no;
      document.head.append(s);
    });
    t = window.QTEXT[c];
  }
  QX[c] = t.split('\n');
})().catch(e => { delete whole[c]; throw e; }));

/* make sure surah s is here in these languages */
async function need(s, codes) {
  const miss = codes.filter(c => !hasText(c, s));
  if (!miss.length) return;
  if (SITE && !HASH) {
    const from = new Set(miss.map(c => ({ ar: DOC.lang, bn: 'bn', en: 'en', lat: 'en' })[c]).filter(Boolean));
    await Promise.all([...from].map(async l => {
      try {
        const r = await fetch(langRoot(l) + path('read/' + s));
        if (r.ok) harvest(new DOMParser().parseFromString(await r.text(), 'text/html'));
      } catch {}
    }));
  }
  await Promise.all(codes.filter(c => !hasText(c, s)).map(loadAll));
}
const textFailed = () => `<p class="ld">${st('কুরআনের লেখা খোলা গেল না। ইন্টারনেট আছে কি না দেখে আবার চেষ্টা করুন।', 'The Qur’an text could not be opened. Check your connection and try again.')}</p>`;

/* which translations the reader wants, and whether to show the pronunciation */
const langOf = c => ML.find(m => m.c == c);
const chosen = () => {
  const t = BUILD ? null : store.get('tl', null), o = Array.isArray(t) ? t.filter(c => TEXTS.includes(c)) : [];
  return o.length ? o : mode == 'both' ? ['bn', 'en'] : [mode];
};
const showLat = () => (BUILD ? mode == 'en' : store.get('lat', mode == 'en'));
const wanted = () => ['ar', ...(showLat() ? ['lat'] : []), ...chosen()];

/* the same text without accents and capitals, made once, for searching */
const bare = {};
const bareText = c => (bare[c] ??= QX[c].map(c == 'ar' ? strip : c == 'lat' ? loose : norm));

/* names and places */
const JUZ = ['1:1', '2:142', '2:253', '3:93', '4:24', '4:148', '5:82', '6:111', '7:88', '8:41', '9:93', '11:6', '12:53', '15:1', '17:1', '18:75', '21:1', '23:1',
  '25:21', '27:56', '29:46', '33:31', '36:28', '39:32', '41:47', '46:1', '51:31', '58:1', '67:1', '78:1'].map(x => x.split(':').map(Number));
const juz = (s, a) => JUZ.filter(([x, y]) => x < s || (x == s && y <= a)).length;
const city = s => (QN[s - 1][4] ? ['মাদানী', 'Madinan'] : ['মাক্কী', 'Makkan']);
const surahName = s => ['সূরা ' + QN[s - 1][0], 'Surah ' + QN[s - 1][1]];
const verseName = k => { const [s, a] = k.split(':'); return solo(`${QN[s - 1][0]} ${bd(s)}:${bd(a)}`, `${QN[s - 1][1]} ${k}`); };
const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

/* ---------- a surah or a verse from what someone types ---------- */
/* other names some of them go by */
const ALSO = {
  1: 'Al-Hamd', 9: 'Al-Baraah বারাআত তওবা', 17: 'Bani Israil বনি ইসরাইল', 20: 'Toha তাহা', 32: 'Alif Lam Mim Sajdah সেজদা', 35: 'Al-Malaikah মালাইকা',
  40: 'Al-Mumin মুমিন', 41: 'Ha Mim Sajdah হা মিম সাজদা', 47: 'Al-Qital কিতাল', 55: 'রাহমান', 56: 'ওয়াকিআ', 62: 'Jumma জুমা জুমআ', 67: 'Tabarak তাবারাকা',
  68: 'Nun নুন', 76: 'Ad-Dahr দাহর', 78: 'Amma আম্মা', 83: 'At-Tatfif তাতফিফ', 94: 'Al-Inshirah Alam Nashrah আলাম নাশরাহ', 96: 'Iqra ইকরা', 99: 'Az-Zilzal',
  110: 'নসর', 111: 'Al-Lahab Tabbat লাহাব তাব্বাত',
};
const FAMOUS = [
  ['2:255', 'Ayat al-Kursi, Ayatul Kursi, Throne Verse, আয়াতুল কুরসি, آية الكرسي'], ['2:285', 'Amanar Rasul, আমানার রাসুল, آمن الرسول'],
  ['24:35', 'Ayat an-Nur, Ayatun Nur, Verse of Light, আয়াতুন নুর, آية النور'],
];
const surahKey = i => { const q = QN[i - 1]; return `${q[0]}, ${q[1]}, ${q[3]}, ${q[5]}, ${q[6]}, ${ALSO[i] || ''}`; };
function findSurahs(raw) {
  const q = norm(raw).replace(/^(surat(ul|al)?|surah?|সুরা|سوره)(\s+|$)/, ''), l = loose(q), all = QN.map((_, i) => i + 1);
  if (!q) return all;
  const r = all.filter(i => String(i) == q || norm(surahKey(i)).includes(q));
  return r.length || l.length < 3 ? r : all.filter(i => surahKey(i).split(',').some(x => loose(x).includes(l)));
}
/* "2:255", "baqarah 255" or "ayatul kursi" -> [2, 255] */
function findVerse(raw) {
  const t = ref(raw), m = raw.match(/^(.*[^\d\s:.,-])[\s:.,-]+(\d+)$/);
  if (t) return t;
  if (m) { const s = findSurahs(m[1]).find(i => m[2] >= 1 && m[2] <= QN[i - 1][2]); return s ? [s, +m[2]] : null; }
  const l = loose(raw), f = l.length > 5 && FAMOUS.find(x => x[1].split(',').some(y => loose(y).includes(l)));
  return f ? ref(f[0]) : null;
}

/* where a verse is used in the course: verse -> Map(route -> name) */
let used = null;
const uses = k => {
  if (!used) {
    used = {};
    const put = (r, h, name) => (used[rkey(r)] ??= new Map()).set(h, name);
    L.forEach((l, i) => {
      for (const q of l.q) put(q.r, i + 1 + '/q', lessonName(l));
      for (const v of l.v) if (v.y) put(v.y.r, i + 1 + '/q', lessonName(l));
    });
    for (const o of TP) for (const q of [o.y, ...o.x]) put(q.r, 'top', ['১২৫ শব্দ', '125 words']);
    SU.forEach((s, i) => s.y.forEach(y => put(`${s.k ? 2 : s.s}:${y.n}`, 'quran/' + i, ['শব্দে শব্দে', 'Word by word'])));
    for (const d of DU) put(d.r, 'quran/dua', ['দোয়া', 'Prayers']);
  }
  return [...(used[k] || [])];
};
