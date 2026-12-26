/* ---------- practice: games on the words of lessons already opened ---------- */
const GAMES = [
  ['cards', 'books', 'আজকের শব্দ', 'Today’s words', 'যেগুলো ভুলে যাওয়ার সময় হয়েছে', 'The ones you are about to forget'],
  ['pairs', 'framed-picture', 'ছবি মেলান', 'Picture pairs', 'কার্ড উল্টে শব্দ আর ছবি জোড়া দিন', 'Flip cards to match words and pictures'],
  ['sprint', 'stopwatch', '৬০ সেকেন্ড', '60 seconds', 'এক মিনিটে কয়টা পারেন?', 'How many can you get in a minute?'],
  ['gap', 'puzzle-piece', 'আয়াতের ফাঁকা শব্দ', 'Missing word', 'আয়াতে কোন শব্দটা নেই?', 'Which word is missing from the verse?'],
  ['listen', 'headphone', 'শুনে বলুন', 'Listen and choose', 'শুধু শুনে অর্থ ধরুন', 'Catch the meaning by ear'],
  ['mix', 'bullseye', 'মিশ্র কুইজ', 'Mixed quiz', 'শব্দ, নিয়ম আর বাক্য একসাথে', 'Words, rules and sentences together'],
];
const gameCard = g => `<a class="gc" href="${to('review/' + g[0])}">${em(g[1])}<span><b>${st(g[2], g[3])}</b><small>${solo(g[4], g[5])}</small></span></a>`;
const opened = () => [...new Set([...Object.keys(seen).map(Number), ...done])].filter(n => L[n - 1]);
const myWords = () => {
  const o = opened(), p = ALL.filter(v => o.includes(v.li + 1));
  return p.length >= 8 ? p : ALL.filter(v => v.li < 3);
};
const myLessons = () => { const o = opened().map(n => L[n - 1]); return o.length ? o : L.slice(0, 3); };

function review(s = '') {
  const G = GAMES.find(g => g[0] == s), d = due(), home0 = ['home', 'হোম', 'Home'];
  if (!G) {
    main.innerHTML = head({ k: 'review', star: 14, up: [home0, ['', 'প্র্যাকটিস', 'Practice']], t: st('প্র্যাকটিস', 'Practice'), p: st('যে লেসনগুলো পড়েছেন, খেলা হবে সেই শব্দ দিয়ে। দিনে ৫ মিনিটই যথেষ্ট।', 'Games use the words from lessons you have opened. Five minutes a day is enough.') })
      + sec(`<a class="due" href="${to('review/cards')}">${em('books')}<span><b>${d.length ? st(`আজ দেখার শব্দ: ${bd(d.length)}টা`, `${d.length} words to review today`) : st('আজ আর কোনো শব্দ বাকি নেই', 'No words due today')}</b><small>${solo('যে শব্দ ভুল হয় সেটা তাড়াতাড়ি ফিরে আসে, যেটা জানেন সেটা কয়েক দিন পরে।', 'Words you miss come back soon; words you know return days later.')}</small></span>${icon(I.right)}</a><div class="gm g5">${GAMES.slice(1).map(gameCard).join('')}</div>`, 'und');
    return {
      t: ['আরবি শব্দের খেলা আর কুইজ', 'Arabic practice games and quizzes'],
      d: ['ছবি মেলানো, ৬০ সেকেন্ডের খেলা, আয়াতের ফাঁকা শব্দ, শুনে বলা আর মিশ্র কুইজ: খেলতে খেলতে আরবি শব্দ মনে রাখুন।', 'Picture pairs, a 60-second sprint, missing words in verses, listening and mixed quizzes: remember Arabic words by playing.'],
    };
  }
  main.innerHTML = head({ k: 'review', star: 14, up: [home0, ['review', 'প্র্যাকটিস', 'Practice'], ['', G[2], G[3]]], t: em(G[1]) + st(G[2], G[3]), p: solo(G[4], G[5]) }) + sec('<div id="gg"></div>', 'und');
  const h = $('#gg'), back = () => nav('review');
  const m = { t: [G[2] + ', আরবি শব্দের খেলা', G[3] + ', Arabic practice game'], d: [G[4] + '। শেখা শব্দ দিয়ে ছোট খেলা।', G[5] + ' A short game with the Arabic words you have learned.'] };
  if (BUILD) { h.innerHTML = `<p>${solo('খেলা শুরু হচ্ছে...', 'Starting the game…')}</p>`; return m; }
  const W = myWords(), LS = myLessons();
  const none = (b, e) => { h.innerHTML = `<p>${st(b, e)}</p><a class="btn p mt" href="${to(String(nextL()))}">${solo('লেসনে যান', 'Go to a lesson')}</a>`; };
  const play = make => { const go = () => quiz(h, make(), { again: go, done: back }); go(); };
  ({
    cards: () => d.length ? flash(h, shuf(d).slice(0, 20), back)
      : none('আজ আর কোনো শব্দ বাকি নেই। লেসনের কুইজ দিলে তার শব্দ এখানে জমা হবে।', 'Nothing is due today. Words from lesson quizzes will collect here.'),
    mix: () => play(() => {
      const v = shuf(W);
      return shuf([
        ...v.slice(0, 5).map(qWord), ...shuf(LS.flatMap(l => l.p)).slice(0, 3).map(qGrammar),
        ...shuf(LS.flatMap(sentences)).slice(0, 2).map(qBuild), qMatch(uniq(v.slice(5)).slice(0, 4)),
      ].filter(q => !q.match || q.match.length > 2));
    }),
    gap: () => play(() => {
      const Q = [...LS.flatMap(l => l.q), ...TP.map(o => o.y)].filter(q => q.h.length && q.w.length > 2 && q.w.length < 11);
      const V = [...Q.map(q => q.w[q.h[0]]), ...GAPWORDS];
      return shuf(Q).slice(0, 8).map(q => qGap(q, V));
    }),
    listen: () => !canHear()
      ? none('আপনার ডিভাইসে আরবি voice নেই। ফোনের Text-to-speech সেটিং থেকে Arabic নামিয়ে নিলে এই খেলা চলবে।', 'This device has no Arabic voice. Add Arabic in your Text-to-speech settings to play.')
      : play(() => shuf(W).slice(0, 10).map(v => {
        const o = shuf([v, ...others(v, 3)]);
        return {
          w: v.a, say: v.a, ask: `<button class="big-sp" data-say="${v.a}" ${lab('আবার শুনুন', 'Listen again')}>${icon(I.say)}</button>` + st('কী শুনলেন?', 'What did you hear?'),
          ops: o.map(x => st(x.b, x.e)), c: o.indexOf(v), x: ar(v.a) + tr(v),
        };
      })),
    sprint: () => sprint(h, W, back),
    pairs: () => pairs(h, W, back),
  })[s]();
  return m;
}
const twoButtons = `<div class="row mid"><button class="btn p" id="ag"></button><button class="btn" id="bk"></button></div>`;
const wireTwo = (again, back) => {
  $('#ag').innerHTML = solo('আবার খেলি', 'Play again');
  $('#bk').innerHTML = solo('অন্য খেলা', 'Other games');
  $('#ag').onclick = again;
  $('#bk').onclick = back;
};
const yourBest = () => (best ? `<p>${solo('আপনার সেরা: ' + bd(best), 'Your best: ' + best)}</p>` : '');

function sprint(h, W, back) {
  let n = 0, t = 60, iv = null, now = null;
  const Q = W.length >= 20 ? W : [...W, ...ALL.filter(v => v.li < 4 && !W.includes(v))];
  const stop = () => { clearInterval(iv); iv = null; };
  const end = () => {
    stop();
    keyer = null;
    const rec = n > best;
    if (rec) store.set('best', (best = n));
    if (rec) party();
    hit();
    h.innerHTML = `<div class="fin"><span class="score">${N(n)}</span><h2>${rec ? st('নতুন রেকর্ড!', 'New record!') : st('সময় শেষ!', 'Time is up!')}</h2>${yourBest()}${twoButtons}</div>`;
    wireTwo(start, back);
  };
  const ask = () => {
    let v;
    do v = shuf(Q)[0]; while (v == now && Q.length > 1);
    now = v;
    const o = shuf([v, ...others(v, 1)]);
    $('#sa').innerHTML = `<div class="ask">${ar(v.a, 'big')}</div><div class="ops">${o.map(x => `<button class="op">${st(x.b, x.e)}</button>`).join('')}</div>`;
    const B = $$('.op', h);
    B.forEach((b, i) => (b.onclick = () => {
      const ok = o[i] == v;
      grade(v.a, ok);
      pulse(ok ? 'ok' : 'no');
      if (ok) n++;
      $('#sn').innerHTML = N(n);
      b.classList.add(ok ? 'ok' : 'no');
      if (!ok) B[o.indexOf(v)].classList.add('ok');
      B.forEach(x => (x.disabled = true));
      setTimeout(() => { if (iv && h.isConnected && $('#sa')) ask(); }, ok ? 180 : 900);
    }));
    keyer = k => B[k - 1]?.click();
  };
  function start() {
    n = 0;
    t = 60;
    h.innerHTML = `<div class="qz"><div class="cnt"><b class="clk" id="clk">${N(60)}</b><div class="bar"><i id="left" style="width:100%"></i></div><span class="scr">${icon(I.tick)}<b id="sn">${N(0)}</b></span></div><div id="sa"></div></div>`;
    stop();
    iv = setInterval(() => {
      if (!h.isConnected) return stop();
      t--;
      $('#clk').innerHTML = N(t);
      $('#left').style.width = (t / 60) * 100 + '%';
      if (t <= 0) end();
    }, 1000);
    ask();
  }
  h.innerHTML = `<div class="fin"><p>${st('শব্দ দেখে ঠিক অর্থে চাপ দিন। যত তাড়াতাড়ি পারেন!', 'See the word, tap the right meaning. As fast as you can!')}</p>${yourBest()}<button class="btn p" id="ag">${solo('শুরু', 'Start')}</button></div>`;
  $('#ag').onclick = start;
}

function pairs(h, W, back) {
  const one = v => v.i && !v.i.includes('+'), used = new Set(), six = [];
  for (const v of shuf([...W.filter(one), ...ALL.filter(v => v.li < 8 && one(v))]))
    if (!used.has(v.i) && !used.has(v.a) && six.length < 6) { used.add(v.i).add(v.a); six.push(v); }
  const C = shuf(six.flatMap(v => [{ v, p: 1 }, { v }]));
  let open = [], ok = 0, moves = 0;
  h.innerHTML = `<p class="ld">${solo('দুইটা কার্ড উল্টান। ছবি আর তার আরবি শব্দ মিললে থেকে যাবে।', 'Flip two cards. A picture and its Arabic word stay open.')} <span id="mv"></span></p><div class="mg">${C.map((c, i) =>
    `<button class="mc" data-i="${i}" ${lab('কার্ড ' + bd(i + 1), 'Card ' + (i + 1))}><span class="mf">${rosette(8)}</span><span class="mk" aria-hidden="true">${c.p ? em(c.v.i) : ar(c.v.a)}</span></button>`).join('')}</div><div id="me1"></div>`;
  $('.mg', h).onclick = e => {
    const b = e.target.closest('.mc');
    if (!b || b.classList.contains('on') || open.length == 2) return;
    const c = C[b.dataset.i];
    b.classList.add('on');
    b.setAttribute('aria-label', plain(c.v.b, c.v.e));
    if (!c.p && canHear()) speak(c.v.a);
    open.push([b, c]);
    if (open.length < 2) return;
    $('#mv').innerHTML = solo('চাল: ' + bd(++moves), 'Moves: ' + moves);
    const two1 = open.map(x => x[0]);
    if (open[0][1].v != open[1][1].v) {
      setTimeout(() => { two1.forEach(x => x.classList.remove('on')); open = []; }, 950);
      return;
    }
    setTimeout(() => two1.forEach(x => x.classList.add('ok')), 300);
    grade(c.v.a, true);
    pulse('ok');
    open = [];
    if (++ok < six.length) return;
    party();
    $('#me1').innerHTML = `<div class="fin mt"><h2>${st(bd(moves) + ' চালে সব মিলেছে!', `All matched in ${moves} moves!`)}</h2>${twoButtons}</div>`;
    wireTwo(() => pairs(h, W, back), back);
    $('#me1').scrollIntoView({ block: 'nearest' });
  };
}
