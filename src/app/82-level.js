/* ---------- find your level: three questions a step, on to the next step with two right ---------- */
const between = (b, x, y) => L.map((l, i) => i + 1).filter(n => L[n - 1].bk == b && L[n - 1].no >= x && L[n - 1].no <= y);
const LEVELS = [
  { t: ['অক্ষর', 'Letters'], go: 'abc', qs: () => shuf(AL).slice(0, 3).map(letterQ) },
  { t: ['বই ১, শুরুর দিক', 'Book 1, first half'], in: () => between(1, 1, 10) },
  { t: ['বই ১, শেষের দিক', 'Book 1, second half'], in: () => between(1, 11, 23) },
  { t: ['বই ২, শুরুর দিক', 'Book 2, first half'], in: () => between(2, 1, 15) },
  { t: ['বই ২, শেষের দিক', 'Book 2, second half'], in: () => between(2, 16, 31) },
  { t: ['বই ৩, শুরুর দিক', 'Book 3, first half'], in: () => between(3, 1, 8) },
  { t: ['বই ৩, শেষের দিক', 'Book 3, second half'], in: () => between(3, 9, 17) },
];
const levelQs = v => {
  if (v.qs) return v.qs();
  const ls = v.in().map(n => L[n - 1]);
  return [...shuf(ls.flatMap(l => l.v)).slice(0, 2).map(qWord), qGrammar(shuf(ls.flatMap(l => l.p))[0])];
};
function level() {
  main.innerHTML = head({
    k: 'level', star: 8, up: [['lessons', 'লেসন', 'Lessons'], ['', 'আমার লেভেল', 'Find your level']], t: st('আমি কোথা থেকে শুরু করব?', 'Find your level'),
    p: st('কয়েকটা ছোট প্রশ্ন, প্রতি ধাপে তিনটা করে। আটকে গেলেই থামবে, আর কোন লেসন থেকে শুরু করবেন সেটা বলে দেবে।', 'A few short questions, three for each step. It stops where things get hard and tells you which lesson to start from.'),
  }) + sec(`<div id="lq"><div class="lv0">${em('compass')}<ol>${LEVELS.map(v => `<li>${solo(...v.t)}</li>`).join('')}</ol><p>${st('না জানলে আন্দাজ করবেন না, “জানি না” তে চাপ দিন।', 'If you do not know an answer, do not guess. Choose “I don’t know”.')}</p><button class="btn p lg" id="lgo">${solo('শুরু করি', 'Start')}</button></div></div>`, 'und');
  $('#lgo').onclick = () => run(0);
  function run(i) {
    const v = LEVELS[i], qs = levelQs(v), h = $('#lq');
    let k = 0, good = 0;
    document.body.classList.add('inq');
    const next = ok => {
      if (ok) good++;
      k++;
      /* two right are enough to move on, two wrong are enough to stop */
      if (good == 2) return i + 1 < LEVELS.length ? run(i + 1) : result(i + 1);
      if (k - good == 2) return result(i);
      ask();
    };
    const ask = () => {
      const q = qs[k];
      h.innerHTML = `<div class="qz"><div class="cnt"><div class="bar"><i style="width:${((i + k / 3) / LEVELS.length) * 100}%"></i></div><span>${solo(...v.t)}</span></div><div class="ask">${q.ask}</div><div class="ops ${q.ops.length == 3 ? 'one' : ''}">${q.ops.map(o => `<button class="op">${o}</button>`).join('')}</div><button class="btn dk">${solo('জানি না', 'I don’t know')}</button></div>`;
      const B = $$('.op', h);
      const done1 = j => {
        B.forEach(x => (x.disabled = true));
        $('.dk', h).disabled = true;
        B[q.c].classList.add('ok');
        if (j >= 0 && j != q.c) B[j].classList.add('no');
        keyer = null;
        setTimeout(() => h.isConnected && next(j == q.c), j == q.c ? 450 : 1100);
      };
      B.forEach((b, j) => (b.onclick = () => done1(j)));
      $('.dk', h).onclick = () => done1(-1);
      keyer = n => B[n - 1]?.click();
    };
    ask();
  }
  function result(i) {
    document.body.classList.remove('inq');
    keyer = null;
    const v = LEVELS[i], n = v ? (v.go ? null : v.in()[0]) : null, r = v ? v.go || String(n) : 'quran';
    if (n) store.set('pos', n + '/w');
    if (i) party();
    const l = n && L[n - 1];
    const T = !v ? ['আপনি বই ৩ পর্যন্ত জানেন!', 'You know everything up to Book 3!'] : v.go ? ['অক্ষর থেকে শুরু করুন', 'Start with the letters'] : [`শুরু করুন ${lessonName(l)[0]} থেকে`, `Start at ${lessonName(l)[1]}`];
    const P2 = !v ? ['এবার বই ৪ থেকে ৮ এর চর্চা করুন, আর কুরআন পড়তে পড়তে শব্দ ধরুন।', 'Use Books 4 to 8 for practice, and read the Qur’an, catching the words you know.']
      : v.go ? ['অক্ষর আর হরকত চেনা হলে বাকিটা সহজ। এক-দুই দিনেই হয়ে যাবে।', 'Once you know the letters and vowel signs, the rest is much easier. A day or two is enough.']
      : [`আগের অংশ আপনার জানা। এই লেসনের বিষয়: ${l.b}।`, `You already know what comes before. This lesson is about: ${l.e}.`];
    $('#lq').innerHTML = `<div class="fin lvr">${n ? pic(l.im) : em(v ? 'seedling' : 'trophy')}<h2>${st(...T)}</h2><p>${st(...P2)}</p><div class="steps1">${LEVELS.map((x, j) => `<span class="${j < i ? 'ok' : j == i ? 'now' : ''}">${j < i ? icon(I.tick) : ''}${solo(...x.t)}</span>`).join('')}</div><div class="row mid"><a class="btn p lg" href="${to(r)}">${v ? solo('এখান থেকে শুরু করি', 'Start here') : solo('কুরআন খুলি', 'Open the Qur’an')}</a><button class="btn" id="lag">${icon(I.again)}${solo('আবার দেখি', 'Try again')}</button></div></div>`;
    $('#lag').onclick = () => run(0);
  }
  return {
    t: ['আরবির লেভেল টেস্ট, ফ্রি', 'Arabic level test, free'],
    d: ['কয়েক মিনিটের ছোট পরীক্ষা: আপনার আরবি কোন পর্যায়ে আছে আর কোন লেসন থেকে শুরু করবেন, জেনে নিন।', 'A short, free Arabic placement test. Answer a few questions and find out which lesson of the Madinah Arabic course to start from.'],
  };
}
