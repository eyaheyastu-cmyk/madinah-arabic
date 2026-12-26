/* ---------- the 125 words ---------- */
const KIND = { n: ['নাম', 'noun'], v: ['ক্রিয়া', 'verb'], p: ['ছোট শব্দ', 'particle'] };
const topCard = (o, i) =>
  `<article class="tw1 ${topk.includes(o.a) ? 'k' : ''}" data-ty="${o.k}"><button class="tb1" data-open="${i}">${ar(o.a, 'big')}${mode == 'en' ? tr(o) : ''}<span class="mm">${st(o.b, o.e)}</span><span class="ct">${solo(bd(o.c) + ' বার', o.c + '×')}</span></button><button class="kn" data-know="${i}" aria-pressed="${topk.includes(o.a)}" ${lab('জানি: ' + o.b, 'I know it: ' + o.e)}>${icon(I.tick)}</button></article>`;

function topSheet(i) {
  const o = TP[i], n = TP.length, d = $('#sheet'), known = topk.includes(o.a);
  const family = o.r ? TP.map((x, j) => [x, j]).filter(([x, j]) => x.r == o.r && j != i) : [];
  d.innerHTML = `<div class="dl tsh"><div class="sh"><span class="ty" data-ty="${o.k}">${inl(...KIND[o.k])}</span>${closeBtn()}</div>
<div class="tt">${ar(o.a, 'huge')}<div>${tr(o)}<h2>${st(o.b, o.e)}</h2><p>${solo(`কুরআনে ${bd(o.c)} বার${o.r ? ', মূল অক্ষর ' : ''}`, `${o.c} times in the Qur’an${o.r ? ', root ' : ''}`)}${o.r ? ar(o.r) : ''}</p></div>${say(o.a)}</div>
${family.length ? `<div class="row fam">${solo('একই মূলের:', 'Same root:')}${family.map(([x, j]) => `<button class="btn" data-open="${j}">${ar(x.a)}${solo(x.b.split(/[;,]/)[0], x.e.split(/[;,]/)[0])}</button>`).join('')}</div>` : ''}
${ayah(o.y)}${o.x.map(q => ayah(q, 'mini')).join('')}${o.x.length ? `<p class="src">${solo('ছোট আয়াতগুলোর অনুবাদ: মুহিউদ্দীন খান', 'Translation of the short verses: Saheeh International')}</p>` : ''}
<div class="foot2"><button class="btn" data-open="${(i + n - 1) % n}" ${lab('আগেরটা', 'Previous')}>${icon(I.left)}</button><button class="btn p" id="kn2">${known ? icon(I.tick) + inl('জানি', 'Known') : inl('এটা এখন জানি', 'I know this now')}</button><button class="btn" data-open="${(i + 1) % n}" ${lab('পরেরটা', 'Next')}>${icon(I.right)}</button></div></div>`;
  openSheet();
  $('#kn2').onclick = () => {
    setTop(o.a, !known);
    hit();
    if (!known) bump();
    topSheet(known ? i : (i + 1) % n);
    window.topSync?.();
  };
}

function topPage() {
  let group = -1, only = '', hide = false;
  main.innerHTML = `<header class="band deep tp"><div class="wrap split"><div class="pt">${crumbs([['home', 'হোম', 'Home'], ['', '১২৫ শব্দ', '125 words']])}<h1>${st('১২৫টা শব্দ, কুরআনের প্রায় অর্ধেক', '125 words, almost half of the Qur’an')}</h1><p>${st('কুরআনে সবচেয়ে বেশি আসা আর সবচেয়ে কাজের শব্দ। শব্দে চাপ দিন, আয়াত দেখুন, চিনলে টিক দিন।', 'The most frequent, most useful words of the Qur’an. Tap one to see it in verses, and tick the ones you know.')}</p><div class="row"><button class="btn g" id="tf">${solo('কার্ডে শিখুন', 'Learn with cards')}</button><button class="btn gl" id="tq">${icon(I.pen)}${solo('কুইজ', 'Quiz')}</button></div></div><div id="tm"></div></div></header>
<div class="wrap tbar"><div class="chips" role="group" ${lab('দল', 'Groups')}><button data-g="-1" aria-pressed="true">${solo('সব', 'All')}</button>${TG.map((x, i) => `<button data-g="${i}" aria-pressed="false">${pic(x.i)}${solo(x.b, x.e)}</button>`).join('')}</div><div class="row lgd">${Object.entries(KIND)
    .map(([k, v]) => `<button class="ty" data-ty="${k}" data-f="${k}" aria-pressed="false">${solo(...v)}</button>`).join('')}<button class="btn sm" id="th" aria-pressed="false">${icon(I.eye)}${solo('অর্থ লুকান', 'Hide meanings')}</button></div></div>
<div class="wrap" id="tl"></div>`;
  const picked = () => TP.map((o, i) => [o, i]).filter(([o]) => (group < 0 || o.g == group) && (!only || o.k == only));
  const meter = () => {
    const k = known125().length, c = pct(cover());
    $('#tm').innerHTML = `${dotmap(c)}<p class="mt">${solo(`${bd(k)}টা শব্দ চেনেন, মানে কুরআনের প্রায় ${bd(c)}%`, `You know ${k} words: about ${c}% of the Qur’an`)}</p>`;
  };
  const list = () => {
    $('#tl').className = 'wrap' + (hide ? ' hideT' : '');
    $('#tl').innerHTML = TG.map((x, gi) => {
      const s = picked().filter(([o]) => o.g == gi);
      return s.length ? `<section class="tg"><h2>${pic(x.i)}${st(x.b, x.e)}<span class="cnt1">${N(s.filter(([o]) => topk.includes(o.a)).length)}/${N(s.length)}</span></h2><div class="tw0">${s.map(([o, i]) => topCard(o, i)).join('')}</div></section>` : '';
    }).join('');
  };
  window.topSync = () => { if ($('#tm')) { meter(); list(); } };
  meter();
  list();
  $('.tbar .chips').onclick = e => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    group = +b.dataset.g;
    $$('.tbar [data-g]').forEach(x => x.setAttribute('aria-pressed', x == b));
    list();
    b.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  $$('[data-f]').forEach(b => (b.onclick = () => {
    only = only == b.dataset.f ? '' : b.dataset.f;
    $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f == only));
    list();
  }));
  $('#th').onclick = () => {
    hide = !hide;
    $('#th').setAttribute('aria-pressed', hide);
    $('#th').innerHTML = icon(I.eye) + (hide ? solo('অর্থ দেখান', 'Show meanings') : solo('অর্থ লুকান', 'Hide meanings'));
    list();
  };
  $('#tl').onclick = e => {
    const k = e.target.closest('[data-know]');
    if (!k) return;
    const o = TP[k.dataset.know], v = !topk.includes(o.a), s = k.closest('.tg');
    setTop(o.a, v);
    if (v) { hit(); bump(); }
    k.closest('.tw1').classList.toggle('k', v);
    k.setAttribute('aria-pressed', v);
    meter();
    $('.cnt1', s).innerHTML = N($$('.k', s).length) + '/' + N($$('.tw1', s).length);
    if (v && TP.filter(x => x.g == o.g).every(x => topk.includes(x.a))) party();
  };
  /* cards and quiz take the place of the list */
  const host = () => {
    $('.tbar').hidden = true;
    scrollTo(0, $('#tl').offsetTop - 90);
    $('#tl').className = 'wrap body';
    $('#tl').onclick = null;
    return $('#tl');
  };
  const back = () => { document.body.classList.remove('inq'); topPage(); scrollTo(0, 0); };
  $('#tf').onclick = () => {
    const s = picked().map(x => x[0]), w = [...s.filter(o => !topk.includes(o.a)), ...shuf(s.filter(o => topk.includes(o.a)))].slice(0, 12);
    flash(host(), w.map(o => ({ a: o.a, b: o.b, e: o.e, t: o.t, l: o.l, p: '', i: '', top: 1, q: o.y })), back);
  };
  const go = () => quiz(host(), topQs(picked().map(x => x[0])), { again: go, done: back });
  $('#tq').onclick = go;
  return {
    t: ['কুরআনের ১২৫টা শব্দ', '125 words of the Qur’an'],
    d: ['কুরআনে সবচেয়ে বেশি আসা ১২৫টা শব্দ, অর্থ, উচ্চারণ আর আয়াতসহ। এগুলো জানলে কুরআনের প্রায় অর্ধেক শব্দ চেনা লাগবে।', 'The 125 most frequent and useful words of the Qur’an, with meaning, pronunciation and real verses. Together they make up almost half of its words.'],
  };
}

const qTop = (o, toArabic) => {
  const near = shuf(TP.filter(x => differ(x, o))).sort((x, y) => (y.k == o.k) - (x.k == o.k)).slice(0, 3), s = shuf([o, ...near]);
  return toArabic
    ? { ask: quote(o.b, o.e) + WHICH(), ops: s.map(x => ar(x.a)), c: s.indexOf(o), x: ar(o.a), top: o.a }
    : { ask: ar(o.a, 'big', ` data-say="${o.a}"`) + MEANS(), ops: s.map(x => st(x.b, x.e)), c: s.indexOf(o), x: solo(`কুরআনে ${bd(o.c)} বার`, `${o.c} times in the Qur’an`), top: o.a };
};
const GAPWORDS = TP.map(o => o.y.w[o.y.h[0]]);
const topQs = s => {
  const v = shuf(s), m = uniq(v);
  return [
    ...v.slice(0, 4).map((o, i) => qTop(o, i % 2)),
    ...(m.length > 3 ? [qMatch(m.slice(0, 4))] : []),
    ...shuf(s.filter(o => o.y.w.length > 2)).slice(0, 3).map(o => qGap(o.y, GAPWORDS)),
    ...v.slice(4, 7).map((o, i) => qTop(o, i % 2)),
  ];
};
