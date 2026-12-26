/* ---------- Tafheemul Quran ----------
   The pages of amartafheem.com open inside this site, with their permission; nothing is copied. Bangla only. */
const TW = 'https://www.amartafheem.com';
const TV = [
  ['ayah', 'আয়াত ধরে', 'Verse by verse'], ['translation', 'অনুবাদ', 'Translation'], ['tafseer', 'তাফসীর', 'Commentary'],
  ['words', 'শব্দে শব্দে', 'Word by word'], ['introduction', 'ভূমিকা', 'Introduction'], ['reading', 'তেলাওয়াত', 'Reading'],
];
const tafUrl = (s, a, v = 'ayah') => `${TW}/surah/${s}/${v == 'ayah' ? 'ayah/' + a : v}`;
const tafLink = k => (mode == 'en' ? '' : `<a class="tf" href="${tafUrl(...k.split(':'))}" data-taf="${k}" target="_blank" rel="noopener">${icon(I.book)}${solo('তাফহীম', 'Tafheem')}</a>`);

function tafFrame(host, u) {
  host.innerHTML = '';
  host.dataset.v = TV.find(x => u.includes('/' + x[0]))?.[0] || '';
  host.classList.remove('sh1');
  if (!BUILD && !navigator.onLine) {
    host.innerHTML = `<div class="tx0"><p>${st('এই অংশ দেখতে ইন্টারনেট লাগে। সংযোগ এলে আবার চাপ দিন।', 'This part needs the internet. Try again when you are connected.')}</p></div>`;
    return;
  }
  if (!canFrame()) {
    host.innerHTML = `<div class="tx0">${em('open-book')}<p>${st('এই পাতাটা amartafheem.com এ খুলবে।', 'This page opens on amartafheem.com.')}</p><a class="btn p" href="${u}" target="_blank" rel="noopener">${solo('তাফহীমে খুলুন', 'Open in Tafheem')}</a></div>`;
    return;
  }
  host.innerHTML = `<p class="ldg">${solo('amartafheem.com থেকে আসছে...', 'Loading from amartafheem.com…')}</p>`;
  const f = document.createElement('iframe');
  f.src = u;
  f.title = 'তাফহীমুল কুরআন, amartafheem.com';
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.onload = () => { $('.ldg', host)?.remove(); setTimeout(free, 3500); };
  host.append(f);
  tafFit(host);
  tafWatch?.observe(host);
  /* their page scrolls itself to the verse, which would drag ours along: hold our place until the reader moves */
  const box1 = host.closest('dialog'), EV = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  let y = null, dy = 0;
  const keep = () => {
    if (!f.isConnected) return free();
    if (y != null && Math.abs(scrollY - y) > 1) scrollTo(0, y);
    if (box1 && box1.scrollTop != dy) box1.scrollTop = dy;
  };
  function free() {
    removeEventListener('scroll', keep, true);
    for (const e of EV) removeEventListener(e, free, true);
  }
  requestAnimationFrame(() => {
    y = scrollY;
    dy = box1 ? box1.scrollTop : 0;
    addEventListener('scroll', keep, true);
    for (const e of EV) addEventListener(e, free, true);
  });
}

/* Fitting their page into ours. From 576px their layout adds a surah list 360px wide and a 59px top bar; this page has its
   own picker, so those sit outside the frame and the verses get the full width. Their note popup is 768px wide and centred:
   it clears the hidden list once 1140px of verses are visible, so that is the normal size on a computer. The introduction
   (575px) and recitation (480px) are narrow columns there, so those two are enlarged until the column fills the frame.
   The commentary table has 84px margins, trimmed here. */
const ZS = [0.75, 0.87, 1, 1.15, 1.3, 1.5], NARROW = { introduction: 640, reading: 620 };
const zoomNow = () => (ZS.includes(taf.z) ? taf.z : 1);
function tafFit(host) {
  const f = $('iframe', host);
  if (!f) return;
  const W = host.clientWidth, H = host.clientHeight, v = host.dataset.v || '', nar = W >= 900 && NARROW[v], tz = zoomNow();
  const b = nar ? Math.min(2.6, W / nar) : W >= 1130 ? W / (v == 'tafseer' ? 1056 : 1140) : W < 480 ? 1 : H < 600 && W >= 700 ? 1.15 : Math.max(1, W / 575);
  const z = nar ? b * Math.min(1, tz) : Math.min(b * tz, Math.max(1, W / 300)), w = W / z;
  const side = nar || w > 575.5, trim = side && v == 'tafseer' && w >= 1050;
  const F = w + (side ? 360 : 0) + (trim ? 84 : 0), m = (F - 768) / 2, cut = side && !nar && !trim && m < 359;
  let bt = $('.tkb', host);
  if (cut && !bt) {
    bt = document.createElement('button');
    bt.className = 'btn tkb';
    bt.onclick = () => { host.classList.toggle('sh1'); tafFit(host); };
    host.append(bt);
  }
  if (!cut) { bt?.remove(); host.classList.remove('sh1'); }
  const sh = host.classList.contains('sh1'), X = side ? (cut && sh ? Math.max(0, m - 12) : trim ? 405 : 360) : 0, Y = side ? 104 : 0;
  if (cut) bt.innerHTML = icon(sh ? I.right : I.left) + (sh ? solo('আয়াতে ফিরুন', 'Back to the verse') : solo('টীকা কাটা দেখালে চাপুন', 'Note cut off? Tap here'));
  f.style.cssText = `width:${F}px;height:${H / z + Y}px;left:${-X * z}px;top:${-Y * z}px;transform:scale(${z})`;
}
const tafWatch = window.ResizeObserver && new ResizeObserver(a => a.forEach(x => tafFit(x.target)));
const zoomBtns = () => `<span class="zm"><button class="ico" data-z="-1" ${lab('লেখা ছোট', 'Smaller')}>A−</button><button class="ico" data-z="1" ${lab('লেখা বড়', 'Larger')}>A+</button></span>`;
const zoom = (d, host) => {
  const z = ZS[ZS.indexOf(zoomNow()) + d];
  if (!z) return;
  taf.z = z;
  store.set('taf', taf);
  tafFit(host);
};

function tafPeek(k) {
  const [s, a] = k.split(':').map(Number), d = $('#sheet');
  d.innerHTML = `<div class="dl tpk"><div class="sh"><h2>${verseName(k)}</h2><div class="row">${zoomBtns()}${star(k, 'ico')}${closeBtn()}</div></div><div class="tfr"></div><div class="row"><a class="btn" href="${to('tafheem/' + k)}">${solo('তাফহীম অংশে খুলুন', 'Open in the Tafheem section')}</a><a class="btn" href="${tafUrl(s, a)}" target="_blank" rel="noopener">${icon(I.out)}${solo('মূল সাইট', 'Original site')}</a></div></div>`;
  openSheet();
  tafFrame($('.tfr', d), tafUrl(s, a));
  $('.zm', d).onclick = e => {
    const b = e.target.closest('[data-z]');
    if (b) zoom(+b.dataset.z, $('.tfr', d));
  };
}

let taught = null;                                                                // verses used in the course, for the numbers under the frame
function tafheem(p = '') {
  let [s, a] = ref(p) || (QN[p - 1] ? [+p, 1] : null) || ref(taf.last || '') || [1, 1];
  let v = p ? (ref(p) ? 'ayah' : 'translation') : TV.some(x => x[0] == taf.view) ? taf.view : 'ayah';
  if (BUILD) [s, a, v] = [1, 1, 'ayah'];
  taught ??= [
    ...L.flatMap((l, i) => [...l.q.map(q => [q.r, i + 1 + '/q']), ...l.v.filter(x => x.y).map(x => [x.y.r, i + 1 + '/w'])]),
    ...TP.flatMap(o => [o.y, ...o.x].map(q => [q.r, 'top'])),
  ];
  main.innerHTML = head({
    k: 'tafheem', star: 0, c: 'tfh', up: [['quran', 'কুরআন', 'The Qur’an'], ['', 'তাফহীম', 'Tafheem']], t: st('তাফহীমুল কুরআন', 'Tafheemul Quran'),
    p: solo('সাইয়েদ আবুল আ’লা মওদূদী রহ. এর অনুবাদ ও তাফসীর, আমার তাফহীম (amartafheem.com) থেকে', 'Translation and commentary by Sayyid Abul A’la Maududi, from Amar Tafheem (amartafheem.com). In Bangla.'),
    side: `<div class="row"><a class="btn gl" href="${TW}/search" target="_blank" rel="noopener">${icon(I.find)}${solo('বিষয় খুঁজুন', 'Search topics')}</a><a class="btn gl" href="${TW}/audio-quran" target="_blank" rel="noopener">${icon(I.say)}${solo('অডিও কুরআন', 'Audio Qur’an')}</a></div>`,
  }) + `<div class="wrap tfg"><div class="tfm"><div class="tbr"><div class="pick"><button class="btn" id="tsb" aria-expanded="false" aria-controls="tsl"></button><div id="tsl"><input type="search" id="tsi" autocomplete="off" ${lab('সূরা খুঁজুন', 'Find a surah')} placeholder="${plain('সূরার নাম বা নম্বর', 'Surah name or number')}"><div id="tss"></div></div></div><div class="tfn" id="tfn"></div><div class="row tz">${canFrame() ? zoomBtns() + `<button class="btn" id="tfu" aria-pressed="false">${icon(I.full)}<span>${solo('পুরো পর্দা', 'Full screen')}</span></button>` : ''}</div></div>
<div class="chips" id="tvs" role="group" ${lab('কী দেখবেন', 'What to show')}>${TV.map(x => `<button data-v1="${x[0]}">${solo(x[1], x[2])}</button>`).join('')}</div><div class="tfr" id="tfr"></div><p class="src">${solo('এই অংশের সব লেখা amartafheem.com এর, সরাসরি সেখান থেকে দেখানো হয়।', 'Everything in this panel belongs to amartafheem.com and is shown live from there.')} <a id="tou" target="_blank" rel="noopener">${solo('মূল সাইটে খুলুন', 'Open the original')}</a></p></div><div id="tfx"></div></div>`;
  const list = () => {
    const q = norm(undigit($('#tsi').value.trim())), R = QN.map((n, i) => [n, i + 1]).filter(([n, i]) => !q || String(i) == q || norm(n[0] + ' ' + n[1]).includes(q));
    $('#tss').innerHTML = R.length
      ? R.map(([n, i]) => `<button data-s1="${i}"${i == s ? ' aria-current="true"' : ''}><span class="nn">${N(i)}</span><span>${solo(n[0], n[1])}</span><small>${solo(bd(n[2]) + ' আয়াত', n[2] + ' verses')}</small></button>`).join('')
      : `<p>${st('এই নামে সূরা নেই।', 'No surah by that name.')}</p>`;
  };
  const extra = () => {
    const m = {}, fv = (BUILD ? [] : taf.fav || []).filter(ref);
    for (const [r, h] of taught) { const x = ref(r); if (x && x[0] == s) m[x[1]] ??= h; }
    const ks = Object.keys(m);
    $('#tfx').innerHTML = (ks.length ? `<h2>${st('এই সূরার যেসব আয়াত লেসনে আছে', 'Verses of this surah in the lessons')}</h2><p class="ld">${solo('নম্বরে চাপ দিলে তার তাফহীম খুলবে।', 'Tap a number to open its Tafheem.')}</p><div class="row nums">${ks.map(k => `<button class="btn" data-a1="${k}"${v == 'ayah' && k == a ? ' aria-pressed="true"' : ''}>${N(k)}</button>`).join('')}</div>` : '')
      + (fv.length ? `<h2>${st('সেভ করা আয়াত', 'Saved verses')}</h2><div class="row">${fv.map(k => `<button class="btn" data-k1="${k}">${verseName(k)}</button>`).join('')}</div>` : '');
  };
  const draw = () => {
    const q = QN[s - 1], k = s + ':' + a;
    if (!BUILD) { taf.last = k; taf.view = v; store.set('taf', taf); }
    $('#tsb').innerHTML = icon(I.book) + solo(bd(s) + '. ' + q[0], s + '. ' + q[1]) + icon(I.chev);
    $$('#tvs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v1 == v));
    $('#tfn').innerHTML = v == 'ayah'
      ? `<div class="row"><button class="ico" id="ap" ${s == 1 && a == 1 ? 'disabled' : ''} ${lab('আগের আয়াত', 'Previous verse')}>${icon(I.left)}</button><label><span class="lb">${solo('আয়াত', 'Verse')}</span> <select id="an">${Array.from({ length: q[2] }, (_, i) => `<option value="${i + 1}"${i + 1 == a ? ' selected' : ''}>${N(i + 1)}</option>`).join('')}</select></label><button class="ico" id="ax" ${s == 114 && a == q[2] ? 'disabled' : ''} ${lab('পরের আয়াত', 'Next verse')}>${icon(I.right)}</button>${star(k, 'ico')}</div>` : '';
    const u = tafUrl(s, a, v);
    $('#tou').href = u;
    tafFrame($('#tfr'), u);
    list();
    extra();
    if (v != 'ayah') return;
    $('#an').onchange = e => { a = +e.target.value; draw(); };
    $('#ap').onclick = () => { if (a > 1) a--; else a = QN[--s - 1][2]; draw(); $('#ap')?.focus(); };
    $('#ax').onclick = () => { if (a < q[2]) a++; else { s++; a = 1; } draw(); $('#ax')?.focus(); };
  };
  const up = () => {
    const y = $('.tfm').getBoundingClientRect().top;
    if (y < 0 || y > innerHeight * 0.6) scrollTo(0, scrollY + y - 84);
  };
  const shut = () => { $('.pick')?.classList.remove('opn'); $('#tsb')?.setAttribute('aria-expanded', false); };
  $('#tsb').onclick = () => {
    const o = $('.pick').classList.toggle('opn');
    $('#tsb').setAttribute('aria-expanded', o);
    if (!o) return;
    $('#tsi').focus();
    const c = $('#tss [aria-current]');
    if (c) $('#tss').scrollTop = c.offsetTop - $('#tss').offsetTop - 90;
  };
  main.onclick = e => { if (!e.target.closest('.pick')) shut(); };
  if ($('#tfu')) {
    const full = o => {
      $('.tfm').classList.toggle('full', o);
      $('#tfu').setAttribute('aria-pressed', o);
      $('#tfu').innerHTML = `${icon(o ? I.x : I.full)}<span>${o ? solo('ছোট করুন', 'Exit') : solo('পুরো পর্দা', 'Full screen')}</span>`;
      if (!o) up();
    };
    $('#tfu').onclick = () => full(!$('.tfm').classList.contains('full'));
    fkey = e => { if (e == 'Escape' && $('.tfm')?.classList.contains('full')) full(false); };
    $('.tz .zm').onclick = e => {
      const b = e.target.closest('[data-z]');
      if (b) zoom(+b.dataset.z, $('#tfr'));
    };
  }
  $('#tsi').oninput = list;
  $('#tss').onclick = e => {
    const b = e.target.closest('[data-s1]');
    if (!b) return;
    s = +b.dataset.s1;
    a = 1;
    shut();
    draw();
    up();
  };
  $('#tvs').onclick = e => {
    const b = e.target.closest('[data-v1]');
    if (b) { v = b.dataset.v1; draw(); }
  };
  $('#tfx').onclick = e => {
    const b = e.target.closest('[data-a1]'), c = e.target.closest('[data-k1]');
    if (b) a = +b.dataset.a1;
    else if (c) [s, a] = ref(c.dataset.k1);
    else return;
    v = 'ayah';
    draw();
    up();
  };
  draw();
  return {
    one: true, t: ['তাফহীমুল কুরআন', 'Tafheemul Quran (Bangla)'],
    d: ['যেকোনো আয়াতের বাংলা অর্থ আর তাফসীর: তাফহীমুল কুরআন, সাইয়েদ আবুল আ’লা মওদূদী। আয়াত, শব্দার্থ, টীকা আর ভূমিকা সরাসরি amartafheem.com থেকে।', 'Tafheemul Quran in Bangla: translation and commentary of any verse, live from amartafheem.com.'],
  };
}
