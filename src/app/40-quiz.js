/* ---------- questions ----------
   A question is { ask, ops, c, x }: what is asked, the choices, the right one, a note shown after.
   { build, full } puts a sentence in order; { match } pairs words with meanings.
   w is a lesson word to grade, top one of the 125 words. */
const quote = (b, e, c = '') => `<span class="hd ${c}">${st('“' + b + '”', '“' + e + '”')}</span>`;
const WHICH = () => st('আরবিতে কোনটা?', 'Which one is it in Arabic?');
const MEANS = () => st('এর অর্থ কোনটা?', 'What does this mean?');
const tokens = s => clean(s).replace(/[.،؟!…]/g, ' ').split(/\s+/).filter(Boolean);
const differ = (x, v) => x.a != v.a && x.b != v.b && x.e != v.e;
const uniq = vs => vs.filter((v, i) => vs.findIndex(x => x.b == v.b || x.e == v.e) == i);

/* n wrong choices, from words taught near this one */
function others(v, n) {
  const l = L[v.li], near = [...l.v, ...(L[v.li - 1]?.v || []), ...(L[v.li + 1]?.v || []), ...ALL.filter(x => L[x.li].bk == l.bk)], o = [];
  for (const x of [...shuf(near.slice(0, 30)), ...shuf(near)])
    if (differ(x, v) && !o.some(y => !differ(y, x))) {
      o.push(x);
      if (o.length == n) break;
    }
  return o;
}
function qWord(v) {
  const o = shuf([v, ...others(v, 3)]), c = o.indexOf(v);
  if (!(v.i && Math.random() < 0.5) && Math.random() < 0.5)
    return { w: v.a, ask: ar(v.a, 'big', ` data-say="${v.a}"`) + MEANS(), ops: o.map(x => st(x.b, x.e)), c, x: beside(tr(v), `<span>${inl(v.b, v.e)}</span>`) };
  return { w: v.a, ask: (v.i ? pic(v.i) : quote(v.b, v.e)) + WHICH(), ops: o.map(x => ar(x.a)), c, x: beside(ar(v.a), tr(v)) };
}
function qGrammar(p) {
  const o = shuf(p.o.map((b, i) => ({ b, e: p.oe[i], i })));
  return { ask: st(p.q, p.qe), ops: o.map(x => (x.e && x.e != x.b ? st(x.b, x.e) : rich(x.b))), c: o.findIndex(x => x.i == p.c), x: p.x || p.xe ? solo(p.x, p.xe) : '' };
}
const refLine = q => `<span class="ref">${solo(`সূরা ${q.sb} ${bd(q.r)}`, `Surah ${q.se} ${q.r}`)}</span>`;
function qVerse(q, pool) {
  const o = shuf([q, ...uniq(shuf(pool.filter(x => x.b != q.b && x.e != q.e))).slice(0, 2)]);
  return { ask: refLine(q) + ar(q.w.join(' '), 'mid') + st('আয়াতটার অর্থ কোনটা?', 'What does this verse mean?'), ops: o.map(x => st(x.b, x.e)), c: o.indexOf(q), x: solo(q.n, q.ne) };
}
/* a verse with one word missing */
function qGap(q, pool) {
  const h = q.h[0], w = q.w[h], o = [w];
  for (const x of shuf(pool))
    if (x.length > 2 && !o.some(y => strip(y) == strip(x))) {
      o.push(x);
      if (o.length == 4) break;
    }
  const s = shuf(o);
  return {
    ask: `${refLine(q)}<span class="ar mid" lang="ar" dir="rtl">${q.w.map((x, i) => (i == h ? '<span class="gp">؟</span>' : x)).join(' ')}</span>${quote(q.b, q.e, 'sm')}${st('ফাঁকা জায়গায় কোন শব্দ?', 'Which word is missing?')}`,
    ops: s.map(x => ar(x)), c: s.indexOf(w), x: '',
  };
}
const sentences = l =>
  [...l.w.map(w => ({ ...w, b: w.q, e: w.qe })), ...l.d, ...l.r.flatMap(r => r.x.filter(x => x.k == 'X'))].filter(x => {
    const n = tokens(x.a).length;
    return n > 2 && n < 8 && !/[←/]/.test(x.a);
  });
const qBuild = x => ({ build: tokens(x.a), full: x.a, ask: st('বাক্যটা সাজান', 'Build the sentence') + quote(x.b, x.e), x: tr(x) });
const qMatch = vs => ({ match: vs, ask: st('জোড়া মেলান', 'Match the pairs') });
function lessonQs(l) {
  const v = shuf(l.v), s = shuf(sentences(l));
  return [
    ...v.slice(0, 3).map(qWord),
    qGrammar(l.p[0]),
    ...(v.length >= 7 ? [qMatch(uniq(v.slice(3)).slice(0, 4))] : []),
    ...s.slice(0, 1).map(qBuild),
    ...l.p.slice(1).map(qGrammar),
    ...v.slice(3, 5).map(qWord),
    ...s.slice(1, 2).map(qBuild),
    ...shuf(l.q).slice(0, 2).map(q => qVerse(q, l.q)),
  ];
}

/* ---------- running a set of questions ----------
   end: { again, done, score?, result? }: score(p) records it, result(p, score) replaces the usual last page */
const inRow = n => `<span class="fr1 on">${icon(I.fire)}${solo(`পরপর ${bd(n)}টা ঠিক`, `${n} in a row`)}</span>`;
function quiz(host, qs, end) {
  let i = 0, score = 0, run = 0, top1 = 0;                                         // run: right answers in a row
  const miss = [];
  /* questions differ in height: bring the top back when it has left the screen */
  const bring = () => { const y = host.getBoundingClientRect().top; if (y < 60 || y > innerHeight * 0.6) host.scrollIntoView(); };
  const next = () => { i++; draw(); bring(); };
  function answer(ok, q, extra = '') {
    if (ok) score++; else miss.push(q);
    top1 = Math.max(top1, (run = ok ? run + 1 : 0));
    pulse(ok ? 'ok' : 'no');
    if (q.w) grade(q.w, ok); else bump();
    if (q.top && ok) setTop(q.top, true);
    const f = document.createElement('div'), more = extra || q.x, last = i + 1 == qs.length;
    f.className = 'fb ' + (ok ? 'ok' : 'no');
    f.setAttribute('role', 'status');
    f.innerHTML = `<div><div class="hd">${inl(ok ? 'ঠিক হয়েছে!' : 'হয়নি', ok ? 'Correct!' : 'Not quite')}${run > 2 ? inRow(run) : ''}</div>${more ? `<div>${more}</div>` : ''}</div><button class="btn p" id="nx">${last ? inl('ফলাফল', 'See result') : inl('পরেরটা', 'Continue')}</button>`;
    $('.qz', host).append(f);
    const b = $('#nx', f);
    b.onclick = next;
    b.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'nearest' });
  }
  function finish() {
    const p = score / qs.length;
    end.score?.(p);
    hit();
    if (end.result) return end.result(p, score);
    if (p >= 0.7) { party(); pulse('end'); }
    const w = p >= 0.9 ? ['মাশাআল্লাহ, দারুণ!', 'Ma sha’ Allah, excellent!'] : p >= 0.6 ? ['ভালো হয়েছে!', 'Well done!'] : ['আরেকবার চেষ্টা করুন', 'Give it another try'];
    host.innerHTML = `<div class="qz fin"><div class="stars" aria-hidden="true">${[0.01, 0.6, 0.9].map((t, k) => `<svg viewBox="0 0 24 24" class="${p >= t ? 'y' : ''}" style="--i:${k}">${I.star}</svg>`).join('')}</div><span class="score">${N(score)}/${N(qs.length)}</span><h2>${st(...w)}</h2>${top1 > 2 ? inRow(top1) : ''}<div class="row">${
      miss.length ? `<button class="btn" id="rm">${icon(I.again)}${inl('ভুলগুলো আবার', 'Retry mistakes')}</button>` : ''}<button class="btn" id="rn">${inl('নতুন প্রশ্ন', 'New questions')}</button><button class="btn p" id="rd">${inl('চালিয়ে যান', 'Continue')}</button></div></div>`;
    if (miss.length) $('#rm').onclick = () => quiz(host, shuf(miss), { ...end, score: null });
    $('#rn').onclick = end.again;
    $('#rd').onclick = end.done;
  }
  function choose(qa, q) {
    qa.innerHTML = `<div class="ops ${q.ops.length == 3 ? 'one' : ''}">${q.ops.map(o => `<button class="op">${o}</button>`).join('')}</div>`;
    const bs = $$('.op', qa);
    bs.forEach((b, j) => (b.onclick = () => {
      bs.forEach(x => (x.disabled = true));
      bs[q.c].classList.add('ok');
      if (j != q.c) b.classList.add('no');
      keyer = null;
      answer(j == q.c, q);
    }));
    keyer = k => bs[k - 1]?.click();
  }
  function build(qa, q) {
    const t = shuf(q.build.map((w, j) => ({ w, j })));
    const pick = [];
    qa.innerHTML = `<div class="slot" ${lab('আপনার বাক্য', 'Your sentence')}></div><div class="tiles"></div><div class="row mid"><button class="btn p" id="ck" disabled>${inl('মিলিয়ে দেখুন', 'Check')}</button></div>`;
    const sync = () => {
      $('.slot', qa).innerHTML = pick.map((x, k) => `<button class="tile" lang="ar" data-r="${k}">${x.w}</button>`).join('');
      $('.tiles', qa).innerHTML = t.map((x, k) => `<button class="tile" lang="ar" data-a="${k}" ${pick.includes(x) ? 'disabled' : ''}>${x.w}</button>`).join('');
      $('#ck', qa).disabled = pick.length != t.length;
    };
    sync();
    qa.onclick = e => {
      const a = e.target.closest('[data-a]'), r = e.target.closest('[data-r]');
      if (a && !a.disabled) { pick.push(t[a.dataset.a]); sync(); }
      else if (r) { pick.splice(r.dataset.r, 1); sync(); }
      else if (e.target.closest('#ck')) {
        qa.onclick = null;
        $$('.tile,#ck', qa).forEach(x => (x.disabled = true));
        $('.tiles', qa).hidden = $('#ck', qa).hidden = true;
        answer(pick.map(x => x.w).join(' ') == q.build.join(' '), q, beside(ar(q.full, 'big'), q.x));
      }
    };
  }
  function match(qa, q) {
    const vs = q.match, R = shuf(vs);
    let sel = null, n = 0, bad = 0;
    qa.innerHTML = `<div class="ops">${shuf(vs).map((v, k) => `<button class="op" data-s="m" data-w="${v.a}">${st(v.b, v.e)}</button><button class="op" data-s="a" data-w="${R[k].a}">${ar(R[k].a)}</button>`).join('')}</div>`;
    qa.onclick = e => {
      const b = e.target.closest('.op');
      if (!b || b.disabled) return;
      $$('.no', qa).forEach(x => x.classList.remove('no'));
      if (!sel || sel.dataset.s == b.dataset.s) {
        sel?.classList.remove('sel');
        sel = b;
        b.classList.add('sel');
        return;
      }
      sel.classList.remove('sel');
      if (sel.dataset.w == b.dataset.w) {
        for (const x of [sel, b]) { x.classList.add('ok', 'gone'); x.disabled = true; }
        grade(b.dataset.w, true);
        if (n + 1 < vs.length) pulse('ok');
        if (++n == vs.length)
          answer(!bad, q, bad ? solo(`সব মিলেছে, তবে ${bd(bad)} বার ভুল হয়েছিল`, `All matched, with ${bad} slip${bad > 1 ? 's' : ''}`) : solo('এক বারেই সব মিলেছে', 'All matched first time'));
      } else {
        bad++;
        pulse('no');
        for (const x of [sel, b]) x.classList.add('no');
      }
      sel = null;
    };
  }
  function draw() {
    keyer = null;
    if (i >= qs.length) return finish();
    const q = qs[i];
    host.innerHTML = `<div class="qz"><div class="cnt"><div class="bar"><i style="width:${(Math.max(0, i - 1) / qs.length) * 100}%"></i></div><span>${N(i + 1)} / ${N(qs.length)}</span></div><div class="ask">${q.ask}</div><div id="qa"></div></div>`;
    const qa = $('#qa', host), b = $('.cnt .bar i', host);
    if (i) { void b.offsetWidth; b.style.width = (i / qs.length) * 100 + '%'; }
    if (q.say) setTimeout(() => host.isConnected && speak(q.say), 250);
    (q.ops ? choose : q.build ? build : match)(qa, q);
  }
  draw();
}
