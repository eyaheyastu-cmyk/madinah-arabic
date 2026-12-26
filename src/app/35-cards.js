/* ---------- flashcards: recall, flip, say whether you knew it ----------
   more1: the name of the last button; keys: whether the arrow keys and the space bar work the cards */
function flash(host, vs, onend, { more1 = ['ঠিক আছে', 'Done'], keys = true } = {}) {
  let i = 0, open = false, good = 0;
  const again = [];
  const answer = ok => {
    const v = vs[i], old = $('.card', host), from = old.style.transform || 'none';
    if (v.top) { setTop(v.a, ok); hit(); bump(); } else grade(v.a, ok);
    pulse(ok ? 'ok' : 'tap');
    if (ok) good++; else again.push(v);
    i++;
    open = false;
    draw();
    const deck = $('.deck', host);
    if (!deck || calm.matches || !old.animate) return;
    old.className = 'card open gone';
    old.inert = true;
    deck.style.setProperty('--d', ok ? 1 : -1);
    deck.append(old);
    const done1 = () => { old.remove(); deck.style.removeProperty('--d'); };
    old.animate([{ transform: from }, { transform: `translateX(${ok ? 125 : -125}%) rotate(${ok ? 12 : -12}deg)` }], { duration: 240, easing: 'ease-in' }).finished.then(done1, done1);
  };
  const turn = () => { open = !open; draw(); };
  const tag = (c, i1, b, e) => `<span class="wy ${c}" aria-hidden="true">${icon(i1)}${solo(b, e)}</span>`;
  function finish() {
    fkey = null;
    if (vs.length && good / vs.length >= 0.7) { party(); pulse('end'); }
    host.innerHTML = `<div class="fin"><span class="score">${N(good)}</span><h3>${st(vs.length ? `${bd(vs.length)}টার মধ্যে ${bd(good)}টা জানেন` : 'কার্ড নেই', `You knew ${good} of ${vs.length}`)}</h3><div class="row">${
      again.length ? `<button class="btn" id="fa">${icon(I.again)}${inl('ভুলগুলো আবার', 'Repeat missed')}</button>` : ''}<button class="btn p" id="fe">${inl(...more1)}</button></div></div>`;
    if (again.length) $('#fa', host).onclick = () => flash(host, shuf(again), onend, { more1, keys });
    $('#fe', host).onclick = onend;
  }
  function draw() {
    if (i >= vs.length) return finish();
    const v = vs[i];
    const back = `${tr(v)}<span class="mn">${st(v.b, v.e)}</span>${plural(v)}${v.q
      ? `<span class="ar mid2" lang="ar" dir="rtl">${v.q.w.map((w, j) => (v.q.h.includes(j) ? `<b>${w}</b>` : w)).join(' ')}</span><span class="cap">${solo(v.q.b, v.q.e)}</span>` : ''}`;
    host.innerHTML = `<div class="fc"><div class="cnt"><div class="bar"><i style="width:${(i / vs.length) * 100}%"></i></div><span>${N(i + 1)} / ${N(vs.length)}</span></div>
<div class="deck n${Math.min(3, vs.length - i)}"><button class="card ${open ? 'open' : 'in'}" aria-live="polite">${open && v.i ? pic(v.i) : ''}${ar(v.a, 'big')}${open ? back + tag('y', I.tick, 'জানি', 'I know it') + tag('n', I.again, 'আবার', 'Again') : `<span class="hint">${st('অর্থ মনে করুন, তারপর চাপ দিন', 'Recall the meaning, then tap')}</span>`}</button></div>
${finger.matches ? `<p class="swh">${open ? solo('ডানে টানুন: জানি। বাঁয়ে টানুন: আবার।', 'Swipe right if you know it, left to see it again.') : ''}</p>` : ''}<div class="pair">${open
  ? `<button class="btn" data-g="0">${inl('আবার দেখব', 'Again')}</button><button class="btn p" data-g="1">${inl('জানি', 'I know it')}</button>${v.y ? `<button class="btn w" data-y="${v.a}">${icon(I.moon)}${inl('কুরআনে দেখুন', 'See it in the Qur’an')}</button>` : ''}`
  : `<button class="btn" data-say="${v.a}">${icon(I.say)}${inl('শুনুন', 'Listen')}</button><button class="btn p" id="ff">${inl('উল্টান', 'Flip')}</button>`}</div></div>`;
    const c = $('.card', host), deck = $('.deck', host);
    let a = null, d = 0, moved = false;
    c.onclick = () => moved || turn();
    if (!open) $('#ff', host).onclick = turn;
    $$('[data-g]', host).forEach(b => (b.onclick = () => answer(b.dataset.g == '1')));
    /* swipe right for "I know it", left for "again"; a card that is still closed turns over */
    c.onpointerdown = e => { if (e.pointerType != 'mouse' && e.isPrimary) { a = e; d = 0; moved = false; } };
    c.onpointermove = e => {
      if (!a || !e.isPrimary) return;
      d = e.clientX - a.clientX;
      if (!moved && Math.abs(d) < 10) return;
      if (!moved) { moved = true; c.classList.add('held'); }
      c.style.transform = open ? `translateX(${d}px) rotate(${d / 28}deg)` : `translateX(${d / 4}px)`;
      if (open) deck.style.setProperty('--d', Math.max(-1, Math.min(1, d / 80)).toFixed(2));
    };
    const drop = go => {
      if (!a) return;
      a = null;
      if (!moved) return;
      if (go && Math.abs(d) > 80) { if (open) return answer(d > 0); return turn(); }
      c.classList.remove('held');
      c.style.transform = '';
      deck.style.removeProperty('--d');
      setTimeout(() => (moved = false), 60);
    };
    c.onpointerup = () => drop(true);
    c.onpointercancel = () => drop(false);
    if (keys) fkey = k => {
      if (k == ' ' || k == 'ArrowUp') turn();
      else if (open && k == 'ArrowRight') answer(true);
      else if (open && k == 'ArrowLeft') answer(false);
      else return;
      return true;
    };
  }
  draw();
}
