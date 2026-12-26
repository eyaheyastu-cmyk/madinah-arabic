/* ---------- the course: overview, one book, one lesson ---------- */
const STEPS = [
  ['w', 'শব্দ', 'Words'], ['r', 'নিয়ম', 'Rules'], ['d', 'কথা', 'Conversation'], ['q', 'কুরআন', 'Qur’an'], ['p', 'প্র্যাকটিস', 'Practice'],
];
const isDone = n => !BUILD && done.includes(n);
const lessonCard = n => {
  const l = L[n - 1];
  return `<a class="lc ${isDone(n) ? 'done' : ''}" href="${to(String(n))}"><span class="num">${isDone(n) ? icon(I.tick) : N(l.no)}</span><span class="lt">${ar(l.a, 'big')}${st(l.b, l.e)}${BUILD ? '' : stepDots(n)}</span>${pic(l.im)}</a>`;
};
const lessonRow = n => {
  const l = L[n - 1];
  return `<li><a class="${isDone(n) ? 'done' : ''}" href="${to(String(n))}"><span class="num">${isDone(n) ? icon(I.tick) : N(l.no)}</span><span>${st(l.b, l.e)}</span></a></li>`;
};
const unfolded = new Set([1]);                                                    // phones: the books whose lessons are listed
function lessons(b) {
  b = +b;
  const n = b ? b : 0, home0 = ['home', 'হোম', 'Home'];
  if (!BKS.includes(b)) {
    if (!BUILD) unfolded.add(L[(parseInt(store.get('pos', '')) || 1) - 1]?.bk || 1);
    main.innerHTML = head({
      k: 'lessons', star: 8, up: [home0, ['', 'লেসন', 'Lessons']], t: st('পুরো কোর্স: আট বই', 'The full course: eight books'),
      p: st(`${bd(L.length)}টা লেসন। একদম নতুন হলে অক্ষর দিয়ে শুরু করুন, আগে কিছু শেখা থাকলে লেভেল দেখে নিন।`, `${L.length} lessons. If you are new, start with the letters. If you already know some Arabic, find your level.`),
      side: `<div class="row"><a class="btn g" href="${to('abc')}">${solo('অক্ষর থেকে শুরু', 'Start with the letters')}</a><a class="btn gl" href="${to('level')}">${icon(I.aim)}${solo('আমার লেভেল দেখি', 'Find your level')}</a></div>`,
    }) + sec(BKS.map(x => `<section class="cb${unfolded.has(x) ? ' unf' : ''}" data-bk="${x}"><header><a href="${to('lessons/' + x)}">${rosette(PETALS[x])}<span><small>${solo(...bookName(x))}</small><h2>${st(...BOOKS[x])}</h2></span>${icon(I.right)}</a><p>${st(...PG.books[x - 1].d)}</p></header><button class="cbt" aria-expanded="${unfolded.has(x)}">${solo(`${bd(inBook(x).length)}টা লেসন`, `${inBook(x).length} lessons`)}<span class="bar"><i style="width:${BUILD ? 0 : (doneIn(x) / inBook(x).length) * 100}%"></i></span>${icon(I.chev)}</button><ol class="cl">${inBook(x).map(lessonRow).join('')}</ol></section>`).join(''), 'und course');
    main.onclick = e => {
      const t = e.target.closest('.cbt'), c = t?.closest('.cb'), k = +c?.dataset.bk;
      if (!t) return;
      const on = c.classList.toggle('unf');
      t.setAttribute('aria-expanded', on);
      on ? unfolded.add(k) : unfolded.delete(k);
    };
    return {
      t: ['আরবি কোর্স: মদিনা আরবি বই ১ থেকে ৮', 'Arabic course: Madinah Arabic Books 1 to 8'],
      d: [`মদিনা আরবি বই ১ থেকে ৮ ধরে ${bd(L.length)}টা লেসনের পুরো তালিকা, একদম শুরু থেকে।`, `The full list of ${L.length} free Arabic lessons that follow Madinah Arabic Books 1 to 8, from the first word to advanced grammar.`],
    };
  }
  const T = bookName(n), B = PG.books[n - 1], ls = inBook(n), k = BUILD ? 0 : doneIn(n);
  main.innerHTML = head({
    bk: n, k: 'book', star: PETALS[n], up: [['lessons', 'লেসন', 'Lessons'], ['', ...T]], t: `${st(...T)}<small>${solo(...BOOKS[n])}</small>`, p: st(...B.d),
    side: `<div class="row"><a class="btn g" href="${to(String(ls.find(x => !isDone(x)) || ls[0]))}">${k ? solo('চালিয়ে যান', 'Continue') : solo('শুরু করুন', 'Start')}</a><a class="btn gl" href="${to('tables')}">${icon(I.grid)}${solo('দরকারি ছক', 'Grammar tables')}</a></div>`,
  }) + sec(`<div data-bk="${n}"><div class="bi"><div><h2>${st('এই বই শেষে যা পারবেন', 'After this book you can')}</h2><ul class="tk">${B.can.map(x => `<li>${icon(I.tick)}<span>${st(...x)}</span></li>`).join('')}</ul></div><div class="bp">${ring(k / ls.length, `${N(k)}/${N(ls.length)}`)}<p>${solo('লেসন শেষ', 'lessons done')}</p></div></div>
<h2 class="mt4">${st('লেসন', 'Lessons')}</h2><div class="lgr">${n == 1 ? `<a class="lc" href="${to('abc')}"><span class="num">${ar('ا')}</span><span class="lt">${ar('الْحُرُوفُ', 'big')}${st('অক্ষর ও হরকত', 'The Arabic alphabet')}</span></a>` : ''}${ls.map(lessonCard).join('')}</div></div>
<div class="foot">${n > 1 ? `<a class="btn" href="${to('lessons/' + (n - 1))}">${icon(I.left)}${solo(...bookName(n - 1))}</a>` : '<span></span>'}${n < 8 ? `<a class="btn" href="${to('lessons/' + (n + 1))}">${solo(...bookName(n + 1))}${icon(I.right)}</a>` : ''}</div>`, 'und');
  return {
    t: [`মদিনা আরবি বই ${bd(n)}: সব লেসন`, `Madinah Arabic Book ${n}: all ${ls.length} lessons`],
    d: [`মদিনা আরবি বই ${bd(n)} এর ${bd(ls.length)}টা লেসন: শব্দ, নিয়ম, কথোপকথন, কুরআনের আয়াত আর কুইজ। ${B.d[0]}`, `Madinah Arabic Book ${n} in ${ls.length} free lessons with words, grammar, conversations, Qur’an verses and quizzes. ${B.d[1]}`],
  };
}

/* books 4 to 8 go over books 2 and 3 again: link each lesson with its partner */
const B6 = [1, 1, 1, 2, 2, 3, 3, 4, 4, 5], B7 = [6, 6, 7, 7, 8, 9, 9, 10, 11, 11], B8 = [12, 12, 13, 13, 14, 15, 15, 16, 17];
function partner(l) {
  const { bk, no } = l;
  const o = bk == 6 ? [3, B6[no - 1]] : bk == 7 ? [3, B7[no - 1]] : bk == 8 ? (no < 10 ? [3, B8[no - 1]] : null)
    : bk == 4 ? [2, no + 10] : bk == 5 ? [2, no + 20]
    : bk == 3 ? (no < 6 ? [6, B6.indexOf(no) + 1] : no < 12 ? [7, B7.indexOf(no) + 1] : [8, B8.indexOf(no) + 1])
    : bk == 2 && no > 10 ? (no < 21 ? [4, no - 10] : [5, no - 20]) : null;
  if (!o) return '';
  const i = L.findIndex(x => x.bk == o[0] && x.no == o[1]);
  return `<a class="twn" href="${to(String(i + 1))}">${bk > 3 ? solo(`আগে সহজ করে: ${lessonName(L[i])[0]}`, `Easier first: ${lessonName(L[i])[1]}`) : solo(`আরও চর্চা: ${lessonName(L[i])[0]}`, `More practice: ${lessonName(L[i])[1]}`)}</a>`;
}
const bubble = (x, first) => `<div class="bub ${x.w == first ? '' : 'r'}"><span class="av" aria-hidden="true">${x.w.replace(/^الْ?/, '')[0]}</span><div class="bb" data-h="${plain('চাপ দিয়ে অর্থ দেখুন', 'Tap to see the meaning')}">${ar(x.w, 'who')}${ar(x.a, 'big')}<div class="bm">${say(x.a)}${mean(x)}</div></div></div>`;

/* the exercises on paper: shown when printed, or without JavaScript */
const worksheet = l => `<div class="wsp"><h3>${solo('ঠিক উত্তরে দাগ দিন', 'Choose the right answer')}</h3><ol>${l.p.map(p => `<li>${solo(p.q, p.qe)}<span class="wo">${p.o.map((o, i) => `<i></i>${solo(o, p.oe[i] || o)}`).join(' ')}</span></li>`).join('')}</ol>${l.w.length ? `<h3>${solo('আরবিতে লিখুন', 'Write in Arabic')}</h3><ol>${l.w.map(w => `<li>${solo(w.q, w.qe)}<u></u></li>`).join('')}</ol>` : ''}</div>`;

let LN = 0;                                                                       // the lesson on the page
function lesson(n, s) {
  const l = L[n - 1], A = l.d[0].w, ys = l.v.filter(v => v.y);
  LN = n;
  main.innerHTML = `<div data-bk="${l.bk}" id="lesson">${head({
    bk: l.bk, k: 'lesson', star: PETALS[l.bk], c: 'lh', up: [['lessons', 'লেসন', 'Lessons'], ['lessons/' + l.bk, ...bookName(l.bk)], ['', 'লেসন ' + bd(l.no), 'Lesson ' + l.no]],
    t: `${ar(l.a, 'big')}${st(l.b, l.e)}`, p: two(l.i, l.ie),
    side: `<div class="lsd">${pic(l.im)}<div class="lsm"><span>${solo('মূল বইয়ের পৃষ্ঠা ' + l.pg, 'Pages ' + undigit(l.pg) + ' of the book')}</span>${partner(l)}<span class="row">${shareBtn(String(n), 'btn sm gl')}${printBtn('btn sm gl')}</span></div></div>`,
  })}
<div class="steps"><nav class="wrap" ${lab('লেসনের ধাপ', 'Steps of the lesson')}>${STEPS.map((x, i) => `<a href="${to(n + '/' + x[0])}" data-st="${x[0]}"><i>${N(i + 1)}</i><span>${solo(x[1], x[2])}</span></a>`).join('')}</nav></div>
<div class="body wrap">
<section class="stp" id="words"><div class="sh"><div><h2>${st('নতুন শব্দ', 'New words')}</h2><p>${st('চাপ দিলে উচ্চারণ শুনবেন। শেষে কার্ড দিয়ে নিজেকে যাচাই করুন।', 'Tap a word to hear it. Then test yourself with cards.')}</p></div>${seg('vw', [['grid', solo('তালিকা', 'List')], ['card', solo('কার্ড', 'Cards')]], 'grid', ['কীভাবে দেখবেন', 'View'])}</div><div id="wv">${words(l.v)}</div></section>
<section class="stp" id="rules"><h2>${st('নিয়ম', 'Rules')}</h2>${l.r.map(rule).join('')}</section>
<section class="stp" id="dialogue"><div class="sh"><div><h2>${st('কথোপকথন', 'Conversation')}</h2><p>${st('আগে নিজে পড়ুন, তারপর অর্থ দেখুন।', 'Read it first, then check the meaning.')}</p></div><div class="row"><button class="btn" id="pa">${icon(I.play)}${solo('পুরোটা শুনুন', 'Play all')}</button><button class="btn" id="rp" aria-pressed="false">${icon(I.mask)}${solo('আমি বলব', 'My turn')}</button><button class="btn" id="hm" aria-pressed="false">${icon(I.eye)}${solo('অর্থ লুকান', 'Hide meaning')}</button></div></div>
${l.sc ? `<div class="scn" aria-hidden="true">${l.sc.split('+').map(x => `<img src="${IMG[x]}" alt="" width="96" height="96" loading="lazy">`).join('')}</div>` : ''}<div class="chat">${l.d.map(x => bubble(x, A)).join('')}</div></section>
<section class="stp" id="quran"><div class="sh"><div><h2>${st('কুরআনে দেখুন', 'See it in the Qur’an')}</h2><p>${st('এই লেসনের শব্দ আর নিয়ম কুরআনে। রঙিন শব্দগুলো খেয়াল করুন।', 'This lesson’s words and rules in the Qur’an. Watch the coloured words.')}</p></div></div>${l.q.map(q => ayah(q)).join('')}${ys.length ? `<h2 class="nx">${st('এই লেসনের শব্দ, কুরআনে', 'This lesson’s words in the Qur’an')}</h2>${ys.map(v => ayah(v.y, 'mini', wordTop(v))).join('')}` : ''}</section>
<section class="stp" id="practice"><h2>${st('প্র্যাকটিস', 'Practice')}</h2><div id="pz"></div>${worksheet(l)}</section>
</div><div class="foot wrap" id="lf"></div></div>`;
  wireLesson(l, n);
  sideways($('.body', main), d => {
    const j = STEPS.findIndex(x => SSUB[x[0]] == $('.stp.on')?.id) + d;
    return STEPS[j] && [solo(STEPS[j][1], STEPS[j][2]), n + '/' + STEPS[j][0]];
  });
  $('.steps').onclick = e => {
    if (!e.target.closest('a') || !finger.matches || store.get('hint', 0)) return;
    store.set('hint', 1);
    toast('আঙুল দিয়ে পাশে টেনেও ধাপ বদলানো যায়।', 'You can also swipe sideways to change the step.');
  };
  step(s);
  return lessonMeta(l);
}
const lessonMeta = l => {
  const w = l.v.slice(0, 4), n = lessonName(l);
  return {
    t: [`${l.b.replace(/[\[\]]/g, '')}: মদিনা আরবি ${n[0]}`, `${l.e.replace(/[\[\]]/g, '')}: Madinah Arabic ${n[1]}`],
    d: [`মদিনা আরবি ${n[0]}: ${clean(l.i)} শব্দ: ${w.map(v => v.b).join(', ')}। কথোপকথন, কুরআনের আয়াত আর কুইজসহ।`, `Madinah Arabic ${n[1]}: ${clean(l.ie)} Words such as ${w.map(v => v.e).join(', ')}, a conversation, Qur’an verses and a quiz.`],
  };
};

/* show one step; the others stay in the page, hidden */
function step(s) {
  const n = LN, l = L[n - 1];
  s = SSUB[s] ? s : 'w';
  const i = STEPS.findIndex(x => x[0] == s), was = BUILD ? [] : (seen[n] ||= []);
  if (!was.includes(s)) was.push(s);
  if (!BUILD) { store.set('seen', seen); store.set('pos', n + '/' + s); }
  hit();
  for (const x of $$('.stp')) x.classList.toggle('on', x.id == SSUB[s]);
  for (const a of $$('.steps a')) {
    const k = a.dataset.st, on = k == s, j = STEPS.findIndex(x => x[0] == k);
    on ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current');
    a.classList.toggle('v', was.includes(k) && !BUILD);
    $('i', a).innerHTML = !BUILD && was.includes(k) && !on ? icon(I.tick) : N(j + 1);
  }
  const stepLink = (j, c, t, back) => `<a class="btn ${c}" href="${to(n + '/' + STEPS[j][0])}">${back ? icon(I.left) : ''}${t}${back ? '' : icon(I.right)}</a>`;
  $('#lf').innerHTML = (i ? stepLink(i - 1, '', solo(STEPS[i - 1][1], STEPS[i - 1][2]), 1)
    : n > 1 ? `<a class="btn" href="${to(String(n - 1))}">${icon(I.left)}${solo('আগের লেসন', 'Previous lesson')}</a>` : '<span></span>')
    + (i < 4 ? stepLink(i + 1, 'p', solo('পরের ধাপ: ' + STEPS[i + 1][1], 'Next: ' + STEPS[i + 1][2]))
      : `<span class="row"><button class="btn" id="dn"></button>${n < L.length ? `<a class="btn p" href="${to(String(n + 1))}">${solo('পরের লেসন', 'Next lesson')}${icon(I.right)}</a>` : ''}</span>`);
  if (s == 'p') practiceStep(l, n); else $('#pz').innerHTML = '';
  return lessonMeta(l);
}
const markDone = (n, v) => {
  done = v ? [...new Set([...done, n])] : done.filter(x => x != n);
  store.set('done', done);
  if ($('#dn')) $('#dn').innerHTML = done.includes(n) ? icon(I.tick) + solo('শেষ হয়েছে', 'Completed') : solo('শেষ হিসেবে রাখুন', 'Mark as done');
};
function practiceStep(l, n) {
  markDone(n, isDone(n));
  $('#dn').onclick = () => markDone(n, !done.includes(n));
  if (BUILD) return;
  const go = () => quiz($('#pz'), lessonQs(l), {
    score: p => { if (p >= 0.7) markDone(n, true); },
    again: go,
    done: () => nav(n < L.length ? String(n + 1) : 'home'),
  });
  go();
}
function wireLesson(l, n) {
  /* words: list or cards */
  const show = v => {
    view = v;
    if (!BUILD) store.set('view', v);
    fkey = null;
    $$('#vw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v == v));
    if (v == 'card') flash($('#wv'), shuf(l.v), () => show('grid')); else $('#wv').innerHTML = words(l.v);
  };
  if (view == 'card' && !BUILD) show('card');
  $('#vw').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    show(b.dataset.v);
    if (b.dataset.v == 'card' && narrow.matches) $('#words').scrollIntoView();     // on a phone the card would be below the screen
  };
  /* rules: cover the table and test yourself */
  const R = $('#rules');
  const open1 = t => t.classList.add('on');
  R.onclick = e => {
    const b = e.target.closest('.cv');
    if (b) {
      const a = b.closest('.rule'), o = a.classList.toggle('cover');
      b.setAttribute('aria-pressed', o);
      for (const x of $$('td', a)) {
        x.classList.remove('on');
        if (!x.previousElementSibling) continue;
        if (o) { x.tabIndex = 0; x.setAttribute('role', 'button'); } else { x.removeAttribute('tabindex'); x.removeAttribute('role'); }
      }
      return;
    }
    const t = e.target.closest('.cover td:not(:first-child)');
    if (t) open1(t);
  };
  R.onkeydown = e => {
    const t = (e.key == 'Enter' || e.key == ' ') && e.target.closest('.cover td');
    if (t) { e.preventDefault(); open1(t); }
  };
  /* conversation: hide meanings, take a part, play it all */
  const c = $('.chat'), shut = () => $$('.open', c).forEach(x => x.classList.remove('open'));
  $('#hm').onclick = () => {
    const o = c.classList.toggle('hidem');
    shut();
    $('#hm').setAttribute('aria-pressed', o);
    $('#hm').innerHTML = icon(I.eye) + (o ? solo('অর্থ দেখান', 'Show meaning') : solo('অর্থ লুকান', 'Hide meaning'));
  };
  c.onclick = e => { if (!e.target.closest('.sp')) e.target.closest('.bub')?.classList.toggle('open'); };
  $('#rp').onclick = () => {
    const o = c.classList.toggle('role');
    shut();
    $('#rp').setAttribute('aria-pressed', o);
    if (o) toast('ডান পাশের কথাগুলো আপনি আরবিতে বলুন, তারপর চাপ দিয়ে মিলিয়ে নিন।', 'Say the lines on the right in Arabic, then tap to check.');
  };
  $('#pa').onclick = () => {
    const bs = $$('.bb', c);
    let k = 0;
    const go = () => {
      bs.forEach(b => b.classList.remove('now'));
      if (k >= l.d.length || !c.isConnected) return;
      bs[k].classList.add('now');
      if (!speak(l.d[k++].a, go)) bs.forEach(b => b.classList.remove('now'));
    };
    go();
  };
}
