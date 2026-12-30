/* ---------- search everything ---------- */
let index = null;
const buildIndex = () => {
  const at = l => lessonName(l);
  return [
    ...L.map((l, i) => ({ g: 0, h: String(i + 1), a: l.a, n: [l.b, l.e], s: at(l) })),
    ...L.flatMap((l, i) => l.r.map(r => ({ g: 1, h: i + 1 + '/r', n: [clean(r.b), clean(r.e)], s: at(l) }))),
    ...TP.map((o, i) => ({ g: 2, o: i, a: o.a, n: [o.b, o.e], s: [bd(o.c) + ' বার', o.c + '×'] })),
    ...SU.map((s, i) => ({ g: 3, h: 'quran/' + i, n: wbwName(s), s: ['শব্দে শব্দে', 'word by word'] })),
    ...QN.map((q, i) => ({ g: 3, h: 'read/' + (i + 1), a: q[3], n: surahName(i + 1), s: [`${q[5]}, ${bd(q[2])} আয়াত`, `${q[6]}, ${q[2]} verses`], x: ALSO[i + 1] })),
    ...ALL.map(v => ({ g: 4, h: v.li + 1 + '/w', a: v.a, n: [v.b, v.e], s: at(L[v.li]), x: `${v.t || ''} ${v.l || ''}` })),
    ...DU.map(d => ({ g: 5, h: 'quran/dua', n: [d.tb, d.te], s: [`সূরা ${d.sb} ${bd(d.r)}`, `${d.se} ${d.r}`] })),
    ...MORE.filter(m => mode != 'en' || !BNONLY.test(m[0])).map(m => ({ g: 6, h: m[0], n: [m[2], m[3]], s: ['পাতা', 'page'] })),
  ].map(x => ({ ...x, k: norm(`${x.a || ''} ${x.n.join(' ')} ${x.s.join(' ')} ${x.x || ''}`) }));
};
const GROUPS = [['লেসন', 'Lessons'], ['নিয়ম', 'Rules'], ['১২৫ শব্দ', '125 words'], ['সূরা', 'Surahs'], ['শব্দ', 'Words'], ['দোয়া', 'Prayers'], ['পাতা', 'Pages']];
const TRY = [['যদি', 'if'], ['নামাজ', 'prayer'], ['ইখলাস', 'Ikhlas'], ['ভবিষ্যৎ', 'future'], ['বহুবচন', 'plural']];
function finder() {
  index ??= buildIndex();
  const d = $('#find');
  d.innerHTML = `<div class="dl"><div class="fbar">${icon(I.find)}<input type="search" id="fq" autocomplete="off" ${lab('খুঁজুন', 'Search')} placeholder="${plain('লেসন, শব্দ, নিয়ম, সূরা...', 'Lesson, word, rule, surah…')}">${closeBtn()}</div><div id="fr" aria-live="polite"></div></div>`;
  const row = x => {
    const t = `<span>${solo(...x.n)}</span>${x.a ? ar(x.a) : ''}<small>${solo(...x.s)}</small>`;
    return x.o != null ? `<button class="fi" data-open="${x.o}">${t}</button>` : `<a class="fi" href="${to(x.h)}">${t}</a>`;
  };
  const find = () => {
    const raw = undigit($('#fq').value.trim()), qs = norm(raw).split(/\s+/).filter(Boolean), v = findVerse(raw), z = loose(raw);
    let R = qs.length ? index.filter(x => qs.every(w => x.k.includes(w))) : [];
    if (!R.length && z.length > 2) R = index.filter(x => (x.z ??= loose(`${x.n.join(' ')} ${x.x || ''}`)).includes(z));
    if (v) R.unshift({ g: 3, h: 'read/' + v.join(':'), a: QN[v[0] - 1][3], n: [`${surahName(v[0])[0]} ${bd(v.join(':'))}`, `${surahName(v[0])[1]} ${v.join(':')}`], s: ['আয়াত', 'verse'] });
    $('#fr').innerHTML = !qs.length
      ? `<p class="ld">${solo('যেমন:', 'Try:')}</p><div class="chips">${TRY.map(x => `<button data-q="${plain(...x)}">${solo(...x)}</button>`).join('')}</div>`
      : R.length
        ? GROUPS.map((g, i) => { const r = R.filter(x => x.g == i).slice(0, i == 4 ? 12 : 6); return r.length ? `<h3>${solo(...g)}</h3>${r.map(row).join('')}` : ''; }).join('')
        : `<p>${st('কিছু পাওয়া গেল না। অন্য বানানে চেষ্টা করুন।', 'Nothing found. Try another spelling.')}</p>`;
    if (raw.length < 3 || v) return;
    $('#fr').insertAdjacentHTML('beforeend', `<button class="fi all" id="fa1">${icon(I.book)}<span>${solo('পুরো কুরআনে খুঁজুন: ', 'Search the whole Qur’an for ')}<b></b></span></button>${mode == 'en' ? '' : `<button class="fi all" id="fa2">${icon(I.dome)}<span>সীরাহ ও সাহাবায় খুঁজুন: <b></b></span></button>`}`);
    for (const b of $$('.fi.all b', d)) b.textContent = raw;
    $('#fa1').onclick = () => { d.close(); searchVerses(raw); };
    if ($('#fa2')) $('#fa2').onclick = () => { d.close(); srSearch(raw); };
  };
  $('#fq').oninput = find;
  $('#fr').onclick = e => {
    const q = e.target.closest('[data-q]');
    if (q) { $('#fq').value = q.dataset.q; find(); }
    else if (e.target.closest('.fi')) d.close();
  };
  $('#fq').onkeydown = e => {
    if (e.key == 'Enter') { e.preventDefault(); $('.fi', d)?.click(); }
    if (e.key == 'ArrowDown') { e.preventDefault(); $('.fi', d)?.focus(); }
  };
  $('#fr').onkeydown = e => {
    if (e.key != 'ArrowDown' && e.key != 'ArrowUp') return;
    e.preventDefault();
    const F = $$('.fi', d), i = F.indexOf(document.activeElement) + (e.key == 'ArrowDown' ? 1 : -1);
    (F[i] || $('#fq')).focus();
  };
  find();
  openDialog(d, plain('খুঁজুন', 'Search'));
  $('#fq').focus();
}
