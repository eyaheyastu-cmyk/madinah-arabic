/* ---------- search: names at once, then inside the texts ---------- */
let asked1 = '', whole = null;                                                     // whole: every paragraph of our own texts, ready to be searched
const plainWord = s => norm(s.replace(/[ঁ\u09bc]/g, '').replace(/[ণ]/g, 'ন').replace(/[শষ]/g, 'স').replace(/ী/g, 'ি').replace(/ূ/g, 'ু').replace(/য়/g, 'য়').replace(/[ঃ'’‘]/g, '').replace(/ো/g, 'ও'));
const INDEX = () => (INDEX.o ??= [
  ...Object.values(BOOKS).flatMap(B => [[1, [B.n, B.by, B.two ? B.of : ''].join(' '), B.k, B.n, B.by, B.k], ...B.ch.map(c => [2, [c.t, c.sub, c.en].join(' '), c.id, c.t, `${B.n}, ${c.c ? c.name : 'শুরু'}`, B.k]), ...B.us.map(u => [3, u.t + ' ' + u.en, u.id, u.t, `${B.n}, ${u.ch.c ? u.ch.name : T(u.ch.t)}`, B.k])]),
  ...Object.keys(S.who).map(k => [0, S.who[k].slice(0, 2).join(' ') + ' ' + S.who[k][3], 'p.' + k, S.who[k][0], S.who[k][3], 'p']),
  ...S.time.map((e, i) => [4, e[3] + ' ' + e[1], 'time.' + i, e[3], yearOf(e), 't']),
  ...Object.keys(S.place).map(k => [5, S.place[k][0], 'map.at-' + k, S.place[k][0], 'মানচিত্র', 'm']),
  ...S.way.map(w => [5, w[1], 'map.' + w[0], w[1], 'মানচিত্রে পথ', 'm']),
  ...S.word.map((w, i) => [6, [w[0], ...w[4], w[1], w[2]].join(' '), 'w:' + i, w[0], w[3], 'w']),
  ...S.photo.map((p, i) => [7, p[0] + ' ' + p[1], 'photo:' + i, p[0], p[1], 'f']),
].map(x => [...x, plainWord(x[1])]));
const KINDS = ['মানুষ', 'বই', 'অধ্যায়', 'লেখা', 'ঘটনা', 'মানচিত্র', 'শব্দ', 'ছবি'];
const lit1 = (t, words) => {                                                       // the found words, coloured
  const w = words.filter(x => x.length > 1).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return w.length ? T(t).replace(RegExp(`(?![^<]*>)(${w.join('|')})`, 'gi'), '<mark>$1</mark>') : T(t);
};
async function everyText(tick) {
  const C = SEERAH.flatMap(b => BOOKS[b].ch.filter(c => c.us.some(u => u.min))), P = TWO.flatMap(b => S.pack[b].map((_, i) => `full-${b}-${i}`));
  let n = 0;
  await Promise.all([...C.map(c => `${c.b}-${c.c}`), ...P].map(async k => { await get(k); tick?.(++n, C.length + P.length); }));
  whole ??= [
    ...C.flatMap(c => c.us.flatMap(u => { let k = 0; return (pack[`${c.b}-${c.c}`].t[u.n] || []).flat().map(t => [u.id, 's' + k++, t, plainWord(t)]); })),
    ...TWO.flatMap(b => BOOKS[b].us.flatMap(u => blocksOf(u).flatMap((x, i) => ('pbgrdvhwk'.includes(x[0]) ? [['f' + i, x[1]], ['f' + (EN + i), x[2] && (x[0] == 'k' ? x[4] + ': ' : '') + x[2]]] : []).filter(k => k[1]).map(([k, t]) => [u.id, k, t, plainWord(t)])))),
  ];
}
function search() {
  asked1 = M.asked() || asked1;
  show(`${band({ c: 'sr-hs1', up: [['', 'খুঁজুন']], t: 'সীরাহ ও সাহাবায় খুঁজুন', row: `<div class="f sr-sf"><input type="search" id="srq" autocomplete="off" aria-label="খুঁজুন" placeholder="নাম, জায়গা, ঘটনা বা যেকোনো শব্দ" value="${attr(asked1)}"></div>` })}
${block('<div id="srr1" class="sr-res"></div><div id="srr2" class="sr-res"></div>', 'und')}`);
  const box = $('#srq'), A = $('#srr1'), B = $('#srr2');
  let timer, turn = 0;
  const cut = (t, words) => {                                                      // the words around the first find
    const p = plainWord(t), i = Math.max(0, p.indexOf(plainWord(words[0]))), a = Math.max(0, Math.round((i / p.length) * t.length) - 70);
    return (a ? '...' : '') + t.slice(a ? t.indexOf(' ', a) + 1 : 0, a + 230) + (a + 230 < t.length ? '...' : '');
  };
  const go = () => {
    const raw = box.value.trim(), q = plainWord(raw), W = q.split(/\s+/).filter(Boolean), me = ++turn;
    asked1 = raw;
    clearTimeout(timer);
    B.innerHTML = '';
    if (q.length < 2) {
      A.innerHTML = `<h2>যেমন</h2><div class="chips">${['হিজরত', 'বেলাল', 'বদর', 'আবু বকর', 'তায়েফ', 'খন্দক', 'বিদায় হজ', 'আসহাবে সুফফা'].map(x => `<button data-try="${x}">${x}</button>`).join('')}</div>`;
      return;
    }
    const R = INDEX().filter(x => W.every(w => x[6].includes(w))).sort((a, b) => (b[6].startsWith(q) - a[6].startsWith(q)) || a[0] - b[0]);
    A.innerHTML = KINDS.map((t, k) => { const r = R.filter(x => x[0] == k); return r.length ? `<h2>${t}<small>${bd(r.length)}</small></h2><div class="sr-rl">${r.slice(0, 8).map(x => { const [w, i] = x[2].split(':'), inner = `<b>${lit1(x[3], raw.split(/\s+/))}</b><small>${T(first(x[4]))}</small>`; return i == null ? `<a href="${to('sirah/' + x[2])}" data-sb="${x[5]}"><i></i><span>${inner}</span></a>` : `<button ${w == 'w' ? 'data-srw' : 'data-srphoto'}="${i}" data-sb="${x[5]}"><i></i><span>${inner}</span></button>`; }).join('')}</div>` : ''; }).join('');
    B.innerHTML = '<p class="ld">লেখার ভেতরে খুঁজছি...</p>';
    timer = setTimeout(async () => {
      try { await everyText(); } catch { if (me == turn && B.isConnected) B.innerHTML = '<p class="src">লেখার ভেতরে খুঁজতে ইন্টারনেট লাগবে।</p>'; return; }
      if (me != turn || !B.isConnected) return;
      const F = whole.filter(x => W.every(w => x[3].includes(w)));
      B.innerHTML = F.length ? `<h2>লেখার ভেতরে<small>${bd(F.length)}</small></h2><div class="sr-rt">${F.slice(0, 40).map(([id, k, t]) => `<a href="${to(`sirah/${id}.${k}`)}" data-sb="${U[id].b}"><b>${T(U[id].t)}</b><small>${BOOKS[U[id].b].n}</small><p>${lit1(cut(t, W), raw.split(/\s+/))}</p></a>`).join('')}</div>${F.length > 40 ? '<p class="src">প্রথম ৪০টা দেখানো হচ্ছে। আরেকটা শব্দ যোগ করলে কমে আসবে।</p>' : ''}`
        : A.innerHTML ? '' : '<div class="emp"><h2>কিছু পাওয়া গেল না</h2><p>অন্য বানানে বা ছোট একটা শব্দ দিয়ে খুঁজে দেখুন।</p></div>';
      if (FULL) B.insertAdjacentHTML('beforeend', `<div class="row mt"><button class="btn" id="srfq">${icon(I.book)}মূল বইয়ের ভেতরেও খুঁজুন</button></div><p class="src">সীরাতের তিনটা বই পুরো নামিয়ে খোঁজা হয়, তাই একটু সময় আর ডাটা লাগে।</p><div id="srr3" class="sr-res"></div>`);
      if ($('#srfq')) $('#srfq').onclick = () => inBooks(W, raw, () => me == turn);
    }, 350);
  };
  box.oninput = go;
  main.onclick = e => { const b = e.target.closest('[data-try]'); if (b) { box.value = b.dataset.try; go(); } };
  go();
  if (!BUILD && (!finger.matches || !asked1)) box.focus();
  return meta('সীরাহ ও সাহাবায় খুঁজুন', 'সব বইয়ের লেখা, মানুষ, জায়গা, ঘটনা, শব্দ আর ছবি থেকে খুঁজুন।');
}
/* the complete books: piece after piece, so that results come while it is still looking */
async function inBooks(W, raw, alive) {
  const box = $('#srr3'), P = SEERAH.flatMap(b => S.pack[b].map((x, i) => [b, i]));
  let n = 0, done = 0;
  box.setAttribute('aria-busy', 'true');
  box.innerHTML = '<h2>মূল বইয়ে<small id="srfn"></small></h2><p class="ld" id="srfp"></p><div class="sr-rt" id="srfl"></div>';
  for (const [b, i] of P) {
    let o;
    try { o = await get(`full-${b}-${i}`); } catch { break; }
    if (!alive() || !box.isConnected) return;
    for (const cn in o) {
      const id = `${b}.${cn}`, B = b == 'sahaba' ? o[cn][0] : o[cn];
      B.forEach((x, k) => {
        if (!'phqsrv'.includes(x[0])) return;
        const t = (x[0] == 'v' ? x[4] : x[3])?.join?.(' ') || x[1], s = t.replace(/[{[][\d.]+[}\]]/g, '');
        if (!W.every(w => plainWord(s).includes(w))) return;
        if (++n <= 80) {
          const p = plainWord(s), at1 = Math.max(0, Math.round((p.indexOf(W[0]) / p.length) * s.length) - 70);
          $('#srfl').insertAdjacentHTML('beforeend', `<a href="${to(`sirah/${id}.f${k}`)}" data-sb="${b}"><b>${T(U[id].t)}</b><small>${BOOKS[b].n}</small><p>${lit1((at1 ? '...' : '') + s.slice(at1 ? s.indexOf(' ', at1) + 1 : 0, at1 + 230) + '...', raw.split(/\s+/))}</p></a>`);
        }
      });
    }
    $('#srfn').textContent = bd(n);
    $('#srfp').textContent = `খুঁজছি... ${bd(Math.round((++done / P.length) * 100))}%`;
  }
  box.removeAttribute('aria-busy');
  if ($('#srfp')) $('#srfp').textContent = n ? (n > 80 ? 'প্রথম ৮০টা দেখানো হলো।' : '') : 'মূল বইয়ে পাওয়া গেল না।';
}
