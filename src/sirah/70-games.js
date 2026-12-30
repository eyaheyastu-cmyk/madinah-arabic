/* ---------- games ---------- */
function games() {
  show(`${band({ up: [['', 'খেলা']], t: 'খেলে মনে রাখুন', p: 'পড়া জিনিস মনে রাখার সবচেয়ে সহজ উপায় নিজেকে একটু পরীক্ষা করা।' })}${places('games')}
${block(`<div class="sr-gms big">${GAMES.map(gameCard).join('')}</div>`)}
${block(heading('অধ্যায় ধরে কুইজ', 'যে অধ্যায় পড়েছেন, শুধু সেটা থেকে কয়েকটা প্রশ্ন।') + Object.keys(BOOKS).filter(b => BOOKS[b].ch.some(c => c.asks)).map(b => `<h3 class="sr-gh">${BOOKS[b].n}</h3><div class="sr-qs">${BOOKS[b].ch.filter(c => c.asks).map(c => `<a href="${to(`sirah/${c.id}..quiz`)}"${doneOf(c.us) == c.us.length ? ' class="done"' : ''}><i>${c.c ? bd(c.c) : '০'}</i>${T(c.t)}</a>`).join('')}</div>`).join(''), 'alt')}`);
  return meta('সীরাতের খেলা ও কুইজ', 'কোনটা আগে, মানুষটা কে, জায়গাটা কোথায়, আর অধ্যায় ধরে কুইজ: সীরাত মনে রাখার চারটা খেলা।');
}
const RUN = {
  /* put five events in order */
  order(h) {
    const N = 5, all = S.time.map((e, i) => i).filter(i => S.time[i][0]);
    let picks = [], n = 0, slips = 0;
    do { picks = shuf([...all]).slice(0, N).sort((a, b) => a - b); } while (picks.some((x, i) => i && S.time[x][0] == S.time[picks[i - 1]][0] && S.time[x][1] == S.time[picks[i - 1]][1]));
    h.innerHTML = `<p class="sr-q">সবচেয়ে আগে যা ঘটেছে, সেটায় আগে চাপ দিন। তারপর পরেরটা।</p><ol class="sr-or" id="sror"></ol><div class="sr-op">${shuf([...picks]).map(i => `<button data-i="${i}">${shot(S.time[i][5], { now: true, alt: '' })}<b>${T(S.time[i][3])}</b></button>`).join('')}</div>`;
    h.onclick = e => {
      const b = e.target.closest('[data-i]');
      if (!b || b.disabled) return;
      if (+b.dataset.i != picks[n]) { slips++; pulse('no'); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); return; }
      const x = S.time[picks[n++]];
      pulse('ok'); bump();
      b.disabled = true;
      b.classList.add('in');
      $('#sror').insertAdjacentHTML('beforeend', `<li><i>${bd(x[0])}</i><span><b>${T(x[3])}</b><small>${yearOf(x)}</small></span></li>`);
      if (n == N) ended(h, Math.max(0, N - slips), N, () => RUN.order(h));
    };
  },
  /* who is told of? */
  who(h) {
    const K = Object.keys(S.who), clue = k => { const p = S.who[k], own = bare(p[0]).split(' ').filter(w => w.length > 2); return own.some(w => p[3].includes(w)) ? null : p[3]; };
    const ask = shuf(K.filter(clue)).slice(0, 8).map(k => {
      const woman = kinds(k).includes('n'), o = shuf([k, ...shuf(K.filter(x => x != k && kinds(x).includes('n') == woman && S.who[x][3] != S.who[k][3])).slice(0, 3)]);
      return { ask: `<span class="hd">“${T(clue(k))}”</span>কার কথা বলা হচ্ছে?`, ops: o.map(x => T(bare(S.who[x][0]))), c: o.indexOf(k), x: T(first(S.who[k][6])) };
    });
    quiz(h, ask, { again: () => RUN.who(h), done: () => nav('sirah/games') });
  },
  /* questions out of all the books */
  async quiz(h) {
    try { await get('quiz'); } catch { h.innerHTML = '<p>প্রশ্নগুলো আনা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>'; return; }
    const Q = Object.values(pack.quiz).flat(2);
    quiz(h, shuf(Q).slice(0, 10).map(asked), { again: () => RUN.quiz(h), done: () => nav('sirah/games') });
  },
  /* find a place on the map */
  async where(h) {
    try { await get('map'); } catch { h.innerHTML = '<p>মানচিত্রটা আনা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>'; return; }
    h.innerHTML = `<div class="sr-mb sr-gq"><p class="sr-q" id="srwq"></p>${mapSvg(false)}<div class="sr-zm"><button class="ico" data-zoom=".5" aria-label="বড় করুন">${icon(I.plus)}</button><button class="ico" data-zoom="2" aria-label="ছোট করুন">${icon(I.minus)}</button></div><div id="srwa" role="status"></div></div>`;
    const svg = $('#srm'), map = steer(svg);
    map.view('all', 0);
    /* only places that are in view from the start, and not under the question */
    const top = $('#srwq').offsetHeight + 60, K = shuf(Object.keys(S.place).filter(k => { const [x, y] = point(k), a = (x - map.v.x) / map.v.u + map.W / 2, b = (y - map.v.y) / map.v.u + map.H / 2; return S.place[k][4] == 1 && a > 18 && a < map.W - 18 && b > top && b < map.H - 18; })).slice(0, 7);
    let n = 0, right = 0, open = true;
    const ask = () => {
      open = true;
      $('#srwq').innerHTML = `<small>${bd(n + 1)}/${bd(K.length)}</small><b>${T(S.place[K[n]][0])}</b> কোথায়?`;
      $('#srwa').innerHTML = '';
      $('#srpin').innerHTML = '';
      for (const g of $$('.spt', svg)) g.classList.remove('ok', 'no');
      map.cover();
      map.view('all', 500);
    };
    h.onclick = e => {
      const z = e.target.closest('[data-zoom]');
      if (z) return map.zoom(+z.dataset.zoom, undefined, undefined, 300);
      if (e.target.closest('#srnx')) { if (++n < K.length) return ask(); return ended(h, right, K.length, () => RUN.where(h)); }
      if (!open || map.was() || !e.target.closest('svg')) return;
      const r = svg.getBoundingClientRect(), v = map.v, x = v.x + (e.clientX - r.left - map.W / 2) * v.u, y = v.y + (e.clientY - r.top - map.H / 2) * v.u;
      const near = Object.keys(S.place).filter(k => S.place[k][4] == 1).map(k => [k, Math.hypot(point(k)[0] - x, point(k)[1] - y)]).sort((a, b) => a[1] - b[1])[0];
      if (near[1] > 46 * v.u) return;                                              // not near any of them
      open = false;
      const k = K[n], ok = near[0] == k, km = Math.round(Math.hypot(point(k)[0] - point(near[0])[0], point(k)[1] - point(near[0])[1]) / KM / 10) * 10;
      if (ok) { right++; bump(); }
      pulse(ok ? 'ok' : 'no');
      $(`.spt[data-pl="${k}"]`, svg).classList.add('ok');
      if (!ok) $(`.spt[data-pl="${near[0]}"]`, svg).classList.add('no');
      const [px1, py1] = point(k), [px2, py2] = point(near[0]);
      $('#srpin').innerHTML = `${ok ? '' : `<path class="gap" d="M${px1} ${py1}L${px2} ${py2}"/>`}<g transform="translate(${px1} ${py1})"><g class="k"><text y="-14" text-anchor="middle">${T(S.place[k][0])}</text></g></g>`;
      $('#srwa').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div><div class="hd">${ok ? 'ঠিক হয়েছে!' : `ওটা ${T(S.place[near[0]][0])}, প্রায় ${bn(km)} কিলোমিটার দূরে`}</div><div>${T(first(S.place[k][7]))}</div></div><button class="btn p" id="srnx">${n + 1 < K.length ? 'পরেরটা' : 'ফলাফল'}</button></div>`;
      $('#srnx').focus({ preventScroll: true });
    };
    ask();
  },
};
function ended(h, k, n, again) {
  const p = k / n;
  hit();
  if (p >= 0.7) { party(); pulse('end'); }
  const box = document.createElement('div');
  box.className = 'fin sr-fn';
  box.innerHTML = `${rosette(12)}<span class="score">${bd(k)}/${bd(n)}</span><h2>${p == 1 ? 'মাশাআল্লাহ, একটাও ভুল হয়নি!' : p >= 0.6 ? 'ভালো হয়েছে!' : 'আরেকবার চেষ্টা করুন'}</h2><div class="row"><button class="btn p" id="srag">আবার খেলি</button><a class="btn" href="${to('sirah/games')}">সব খেলা</a></div>`;
  $('.sr-op, .sr-mb', h)?.remove();
  $('#srwq', h)?.remove();
  $('#srwa', h)?.remove();
  h.append(box);
  $('#srag').onclick = again;
  $('#srag').focus({ preventScroll: true });
}
function game(k) {
  const g = GAMES.find(x => x[0] == k);
  if (!g) { nav('sirah/games'); return meta('খেলা', ''); }
  show(`${band({ c: 'sr-hg', up: [['sirah/games', 'খেলা'], ['', g[1]]], t: g[1], p: g[2] })}${block('<div id="srgm" class="sr-qz"></div>', 'und')}`);
  if (!BUILD) RUN[k]($('#srgm'));
  return meta(g[1], g[2]);
}
