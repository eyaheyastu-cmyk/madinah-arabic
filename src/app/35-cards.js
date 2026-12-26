/* ---------- flashcards: recall, flip, say whether you knew it ---------- */
function flash(host, vs, onend) {
  let i = 0, open = false, good = 0;
  const again = [];
  const answer = ok => {
    const v = vs[i];
    if (v.top) { setTop(v.a, ok); hit(); bump(); } else grade(v.a, ok);
    if (ok) good++; else again.push(v);
    i++;
    open = false;
    draw();
  };
  const turn = () => { open = !open; draw(); };
  function finish() {
    fkey = null;
    if (vs.length && good / vs.length >= 0.7) party();
    host.innerHTML = `<div class="fin"><span class="score">${N(good)}</span><h3>${st(vs.length ? `${bd(vs.length)}টার মধ্যে ${bd(good)}টা জানেন` : 'কার্ড নেই', `You knew ${good} of ${vs.length}`)}</h3><div class="row">${
      again.length ? `<button class="btn" id="fa">${icon(I.again)}${inl('ভুলগুলো আবার', 'Repeat missed')}</button>` : ''}<button class="btn p" id="fe">${inl('ঠিক আছে', 'Done')}</button></div></div>`;
    if (again.length) $('#fa', host).onclick = () => flash(host, shuf(again), onend);
    $('#fe', host).onclick = onend;
  }
  function draw() {
    if (i >= vs.length) return finish();
    const v = vs[i];
    const back = `${tr(v)}<span class="mn">${st(v.b, v.e)}</span>${plural(v)}${v.q
      ? `<span class="ar mid2" lang="ar" dir="rtl">${v.q.w.map((w, j) => (v.q.h.includes(j) ? `<b>${w}</b>` : w)).join(' ')}</span><span class="cap">${solo(v.q.b, v.q.e)}</span>` : ''}`;
    host.innerHTML = `<div class="fc"><div class="cnt"><div class="bar"><i style="width:${(i / vs.length) * 100}%"></i></div><span>${N(i + 1)} / ${N(vs.length)}</span></div>
<button class="card ${open ? 'open' : 'in'}" aria-live="polite">${open && v.i ? pic(v.i) : ''}${ar(v.a, 'big')}${open ? back : `<span class="hint">${st('অর্থ মনে করুন, তারপর চাপ দিন', 'Recall the meaning, then tap')}</span>`}</button>
<div class="pair">${open
  ? `<button class="btn" data-g="0">${inl('আবার দেখব', 'Again')}</button><button class="btn p" data-g="1">${inl('জানি', 'I know it')}</button>${v.y ? `<button class="btn w" data-y="${v.a}">${icon(I.moon)}${inl('কুরআনে দেখুন', 'See it in the Qur’an')}</button>` : ''}`
  : `<button class="btn" data-say="${v.a}">${icon(I.say)}${inl('শুনুন', 'Listen')}</button><button class="btn p" id="ff">${inl('উল্টান', 'Flip')}</button>`}</div></div>`;
    const c = $('.card', host);
    c.onclick = turn;
    if (!open) $('#ff', host).onclick = turn;
    $$('[data-g]', host).forEach(b => (b.onclick = () => answer(b.dataset.g == '1')));
    /* swipe right for "I know it", left for "again" */
    let x0 = null;
    c.ontouchstart = e => (x0 = e.touches[0].clientX);
    c.ontouchmove = e => {
      if (!open || x0 == null) return;
      const d = e.touches[0].clientX - x0;
      c.style.transform = `translateX(${d}px) rotate(${d / 30}deg)`;
    };
    c.ontouchend = e => {
      const d = e.changedTouches[0].clientX - x0;
      x0 = null;
      c.style.transform = '';
      if (open && Math.abs(d) > 80) answer(d > 0);
    };
    fkey = k => {
      if (k == ' ' || k == 'ArrowUp') turn();
      else if (open && k == 'ArrowRight') answer(true);
      else if (open && k == 'ArrowLeft') answer(false);
      else return;
      return true;
    };
  }
  draw();
}
