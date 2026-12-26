/* ---------- reading: the list of surahs, one whole surah, saved verses ---------- */
const readVerse = (s, a) => {
  const k = s + ':' + a, cs = chosen(), many = cs.length > 1;
  return `<article class="rv" id="${a}" data-k="${k}"><a class="num" href="${to('read/' + k)}" ${lab('আয়াত ' + bd(a), 'Verse ' + a)}>${N(a)}</a><div class="rt"><p class="ar txt" lang="ar" dir="rtl" data-t="ar">${verse(s, a)}</p>${showLat() ? `<p class="lat" lang="ar-Latn" data-t="lat">${verse(s, a, 'lat')}</p>` : ''}${cs.map(c => trLine(s, a, c) + (many ? `<small class="by">${translator(c)}</small>` : '')).join('')}<div class="ac">${BUILD ? '' : readActs(k)}</div></div></article>`;
};
/* the buttons are left out of the saved page, where they would make up most of its size */
const readActs = k => `<button data-rec="${k}" data-flow="1">${icon(I.play)}${solo('শুনুন', 'Listen')}</button><button data-cite="${k}">${icon(I.cite)}${solo('সূত্র', 'Source')}</button>${tafLink(k)}${uses(k).length ? `<button data-cite="${k}" class="les">${icon(I.tick)}${solo('লেসনে আছে', 'In a lesson')}</button>` : ''}${star(k)}`;
const basmala = s => (s == 1 || s == 9 ? '' : `<div class="bsm">${ar(BASMALA)}</div>`);
const readSrc = () => `<p class="src">${solo('আরবি লেখা: Tanzil।', 'Arabic text: Tanzil.')} ${solo('অনুবাদ:', 'Translation:')} ${chosen().map(translator).join(', ')}${plain('।', '.')} <a href="${to('sources')}">${solo('সব সূত্র', 'All sources')}</a></p>`;

function surahList(h) {
  const last = BUILD ? null : ref(store.get('read', ''));
  let kind = '', timer;
  h.innerHTML = `${last ? `<a class="cont" href="${to('read/' + last.join(':'))}">${icon(I.book)}<span><small>${solo('যেখানে ছিলেন', 'Where you stopped')}</small><b>${verseName(last.join(':'))}</b></span>${icon(I.right)}</a>` : ''}<div class="f"><input type="search" id="ls" autocomplete="off" ${lab('সূরা বা আয়াত খুঁজুন', 'Find a surah or verse')} placeholder="${plain('সূরার নাম, ২:২৫৫, বা যেকোনো শব্দ', 'Surah name, 2:255, or any word')}">${seg('lt', [['', solo('সব', 'All')], ['0', solo('মাক্কী', 'Makkan')], ['1', solo('মাদানী', 'Madinan')]], '', ['কোথায় নাজিল', 'Place of revelation'])}</div><div id="lr"></div><div id="lv"></div>`;
  const card = i => {
    const q = QN[i - 1];
    return `<a class="sc1 sq" href="${to('read/' + i)}"><span class="num">${N(i)}</span><span>${st(q[0], q[1])}<small>${solo(`${city(i)[0]}, ${bd(q[2])} আয়াত`, `${city(i)[1]}, ${q[2]} verses`)}</small></span>${ar(q[3], 'qr')}</a>`;
  };
  async function inVerses(raw) {
    const cs = chosen();
    $('#lv').innerHTML = `<p class="ld">${solo('সব আয়াতে খুঁজছি...', 'Searching every verse…')}</p>`;
    try { await Promise.all(['ar', ...cs].map(loadAll)); } catch { if ($('#lv')) $('#lv').innerHTML = textFailed(); return; }
    if (!$('#ls') || undigit($('#ls').value.trim()) != raw) return;
    const A = strip(raw), T = raw.toLowerCase(), F = [];
    let n = 0;
    for (let s = 1; s <= 114; s++)
      for (let a = 1; a <= QN[s - 1][2]; a++)
        if ((ARB.test(raw) && strip(verse(s, a)).includes(A)) || cs.some(c => verse(s, a, c).toLowerCase().includes(T))) {
          n++;
          if (F.length < 25) F.push([s, a]);
        }
    if (n && showLat()) try { await loadAll('lat'); } catch {}
    if (!$('#lv')) return;
    $('#lv').innerHTML = n
      ? `<h2>${st(bd(n) + 'টা আয়াতে পাওয়া গেছে', `Found in ${n} ${n == 1 ? 'verse' : 'verses'}`)}</h2>${n > 25 ? `<p class="ld">${solo('প্রথম ২৫টা দেখানো হচ্ছে।', 'Showing the first 25.')}</p>` : ''}${F.map(([s, a]) => `<h3 class="sv1">${verseName(s + ':' + a)}</h3>` + readVerse(s, a)).join('')}`
      : $('#lr').innerHTML ? '' : `<p>${st('কিছু পাওয়া গেল না। অন্য শব্দে খুঁজুন।', 'Nothing found. Try another word.')}</p>`;
    rbar();
  }
  const find = () => {
    const raw = undigit($('#ls').value.trim()), q = norm(raw), t = ref(raw);
    const R = QN.map((n, i) => [n, i + 1]).filter(([n, i]) => (kind === '' || n[4] == kind) && (!q || t?.[0] == i || String(i) == q || norm(n[0] + ' ' + n[1] + ' ' + n[3]).includes(q)));
    $('#lr').innerHTML = (t ? `<a class="cont" href="${to('read/' + t.join(':'))}">${icon(I.right)}<b>${verseName(t.join(':'))}</b></a>` : '') + (R.length ? `<div class="su">${R.map(x => card(x[1])).join('')}</div>` : '');
    $('#lv').innerHTML = '';
    clearTimeout(timer);
    if (q.length > 2 && !t) timer = setTimeout(inVerses, 300, raw);
    else if (!R.length && !t) $('#lv').innerHTML = `<p>${st('এই নামে সূরা নেই।', 'No surah by that name.')}</p>`;
  };
  $('#ls').oninput = find;
  $('#lt').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    kind = b.dataset.v;
    $$('#lt button').forEach(x => x.setAttribute('aria-pressed', x == b));
    find();
  };
  find();
}

function reader(p = '') {
  const t = ref(p) || (QN[p - 1] ? [+p, 1] : [1, 1]), s = t[0], q = QN[s - 1], n = q[2], wbw = SU.findIndex(x => x.s == s && !x.k);
  let a = t[1], flow = !BUILD && store.get('mus', false);
  if (!shown) harvest(document);                                                  // the page as it was served
  hit();
  /* on the first visit the page is already complete, so leave it standing */
  const keep = !shown && !BUILD && !flow && $('#rl') && [...$$('#rl .rv:first-child [data-t]')].map(x => x.dataset.t).join() == wanted().join() && mode != 'both';
  if (!keep) {
    main.innerHTML = head({
      k: 'read', star: 0, c: 'sur', up: [['quran', 'কুরআন', 'The Qur’an'], ['', ...surahName(s)]], t: st(...surahName(s)),
      p: solo(`${bd(s)} নম্বর সূরা, ${city(s)[0]}, ${bd(n)} আয়াত`, `Surah ${s}, revealed in ${city(s)[1] == 'Makkan' ? 'Makkah' : 'Madinah'}, ${n} verses`), side: ar(q[3], 'qr nm'),
    }) + `<div class="rtb"><div class="wrap"><label><span class="vh">${solo('সূরা', 'Surah')}</span><select id="rs1">${QN.map((x, i) => `<option value="${i + 1}"${i + 1 == s ? ' selected' : ''}>${plain(`${bd(i + 1)}. ${x[0]}`, `${i + 1}. ${x[1]}`)}</option>`).join('')}</select></label><label><span class="vh">${solo('আয়াত', 'Verse')}</span><select id="ra1">${Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${plain('আয়াত ' + bd(i + 1), 'Verse ' + (i + 1))}</option>`).join('')}</select></label><button class="btn" id="rpl">${icon(I.play)}<span>${solo('সূরা শুনুন', 'Play surah')}</span></button><button class="btn" id="ro">${icon(I.gear)}<span>${solo('অনুবাদ ও ক্বারী', 'Translation and reciter')}</span></button></div><i id="rpg"></i></div>
<div class="wrap rd" id="rd"></div>
<div class="wrap"><div class="foot">${s > 1 ? `<a class="btn" href="${to('read/' + (s - 1))}">${icon(I.left)}${solo(QN[s - 2][0], QN[s - 2][1])}</a>` : '<span></span>'}${wbw >= 0 ? `<a class="btn p" href="${to('quran/' + wbw)}">${solo('শব্দে শব্দে শিখুন', 'Learn word by word')}</a>` : ''}${s < 114 ? `<a class="btn" href="${to('read/' + (s + 1))}">${solo(QN[s][0], QN[s][1])}${icon(I.right)}</a>` : ''}</div><div id="rsr">${readSrc()}</div></div>`;
  }
  const here1 = () => cur.startsWith('read/' + s) && $('#rd');
  const at = x => (flow ? $(`[data-mk="${s}:${x}"]`) : document.getElementById(String(x)));
  const seek = (x, smooth) => {
    const go = b => at(x)?.scrollIntoView({ block: flow ? 'center' : 'start', behavior: b });
    go(smooth ? 'smooth' : 'instant');
    if (smooth) return;
    /* the verses above get their real height only now, and once more when the fonts arrive: aim again until the reader moves */
    const stop = new AbortController(), signal = stop.signal;
    for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => stop.abort(), { once: true, passive: true, signal });
    let left = 10;
    const again = () => {
      if (signal.aborted || !here1()) return;
      go('instant');
      if (left--) requestAnimationFrame(again);
    };
    requestAnimationFrame(again);
    document.fonts.ready.then(() => { left = 4; again(); });
    setTimeout(() => stop.abort(), 3000);
  };
  const draw = () => {
    if (flow) $('#rd').innerHTML = `${basmala(s)}<p class="mus ar qr" lang="ar" dir="rtl">${Array.from({ length: n }, (_, i) => `<span class="mw" data-mk="${s}:${i + 1}">${verse(s, i + 1)}</span> <button class="med" data-cite="${s}:${i + 1}" ${lab('আয়াত ' + bd(i + 1), 'Verse ' + (i + 1))}>${N(i + 1)}</button> `).join('')}</p>`;
    else $('#rd').innerHTML = `${basmala(s)}<div id="rl">${Array.from({ length: n }, (_, i) => readVerse(s, i + 1)).join('')}</div>`;
    $('#rsr').innerHTML = readSrc();
    rbar();
  };
  const load = async back => {
    if (!wanted().every(c => hasText(c, s))) {
      $('#rd').innerHTML = `<p class="ld">${solo('আসছে...', 'Loading…')}</p>`;
      try { await need(s, wanted()); } catch { if (here1()) $('#rd').innerHTML = textFailed(); return; }
      if (!here1()) return;
    }
    draw();
    if (back || a > 1) seek(a);
  };
  if (keep) {
    for (const v of $$('#rl .rv')) $('.ac', v).innerHTML = readActs(v.dataset.k);
    if (a > 1) seek(a);
  } else load();
  $('#ra1').value = a;

  window.readTo = k => {
    const [x, y] = k.split(':').map(Number);
    if (!here1() || x != s) return;
    a = y;
    $('#ra1').value = y;
    seek(y, !calm.matches);
    $$('.mw').forEach(m => m.classList.toggle('on', m.dataset.mk == k));
  };
  $('#rs1').onchange = e => nav('read/' + e.target.value);
  $('#ra1').onchange = e => { a = +e.target.value; seek(a); };
  $('#rpl').onclick = () => (RE.k && RE.flow ? rtoggle() : recite(s + ':' + a, true));
  $('#ro').onclick = () => readOptions(what => {
    if (!here1()) return;
    flow = store.get('mus', false);
    if (what == 'qari') { if (RE.k) recite(RE.k, RE.flow); } else load(true);
  });
  let tick;
  window.rscroll = () => {
    tick ||= requestAnimationFrame(() => {
      tick = 0;
      if (!here1()) return;
      const E = flow ? $$('.mw') : $$('#rl .rv'), line = $('.rtb').offsetHeight + 90;
      let lo = 0, hi = E.length - 1;                                              // the first verse still on screen
      while (lo < hi) { const m = (lo + hi) >> 1; if (E[m].getBoundingClientRect().bottom > line) hi = m; else lo = m + 1; }
      if (!E[lo]) return;
      a = lo + 1;
      if (document.activeElement != $('#ra1')) $('#ra1').value = a;
      $('#rpg').style.width = (a / n) * 100 + '%';
      store.set('read', s + ':' + a);
    });
  };
  const e = surahName(s);
  return {
    t: [`${e[0]}: আরবি, বাংলা অর্থ ও তিলাওয়াত`, `${e[1]} (${s}): Arabic, pronunciation and translation`],
    d: [`${e[0]} পড়ুন আর শুনুন: ${bd(n)} আয়াতের আরবি লেখা, বাংলা অর্থ (মুহিউদ্দীন খান) আর আয়াত ধরে তিলাওয়াত।`, `Read and listen to ${e[1]}, surah ${s} of the Qur’an: all ${n} verses in Arabic with pronunciation, English meaning (Saheeh International) and recitation.`],
  };
}

/* the reader's choices: translations, pronunciation, layout, reciter */
function readOptions(changed) {
  const d = $('#sheet');
  const draw = () => {
    const cs = chosen(), flow = store.get('mus', false);
    d.innerHTML = `<div class="dl ros1"><div class="sh"><h2>${solo('কীভাবে পড়বেন', 'How to read')}</h2>${closeBtn()}</div>
<div class="fd"><span>${solo('পাতা', 'Layout')}</span>${seg('rm', [['0', solo('অর্থসহ', 'With meaning')], ['1', solo('শুধু আরবি', 'Arabic only')]], flow ? '1' : '0')}</div>
<fieldset class="fd"${flow ? ' disabled' : ''}><legend>${solo('অনুবাদ', 'Translations')}</legend><div class="tls">${TEXTS.map(c => langOf(c)).map(m => `<label><input type="checkbox" value="${m.c}"${cs.includes(m.c) ? ' checked' : ''}><span><b lang="${m.c}">${m.n}</b><small>${translator(m.c)}</small></span></label>`).join('')}</div></fieldset>
<div class="sw"><label for="rlt">${solo('উচ্চারণ দেখান (ইংরেজি অক্ষরে)', 'Show pronunciation')}</label><input type="checkbox" id="rlt"${showLat() ? ' checked' : ''}${flow ? ' disabled' : ''}></div>
<div class="fd"><label for="rq">${solo('ক্বারী', 'Reciter')}</label><select id="rq">${QARI.map(q => `<option value="${q[0]}"${q == qari() ? ' selected' : ''}>${plain(q[1], q[2])}</option>`).join('')}</select></div>
<div class="fd"><label for="raz">${solo('আরবি লেখার আকার', 'Arabic text size')}</label>${sizeInput('raz')}</div></div>`;
    $('#rm').onclick = e => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      store.set('mus', b.dataset.v == '1');
      draw();
      $('#rm [aria-pressed="true"]').focus();
      changed('layout');
    };
    $('.tls').onchange = () => {
      const c = $$('.tls input:checked').map(x => x.value);
      if (!c.length) return draw();
      store.set('tl', c);
      changed('text');
    };
    $('#rlt').onchange = e => { store.set('lat', e.target.checked); changed('text'); };
    $('#rq').onchange = e => { store.set('qari', e.target.value); changed('qari'); };
    wireSize('raz');
  };
  draw();
  openSheet();
}
const sizeInput = id => `<input type="range" id="${id}" min=".8" max="1.5" step=".05" value="${store.get('arz', 1)}">${ar('بِسْمِ اللَّهِ', 'big')}`;
const wireSize = id => ($('#' + id).oninput = e => {
  DOC.style.setProperty('--arz', e.target.value);
  store.set('arz', +e.target.value);
});

function savedVerses(h) {
  const F = BUILD ? [] : (taf.fav || []).filter(ref);
  if (!F.length) {
    h.innerHTML = `<div class="emp">${icon(I.star)}<h2>${st('এখনো কিছু সেভ করেননি', 'Nothing saved yet')}</h2><p>${st('যেকোনো আয়াতের তারায় চাপ দিন, আয়াতটা এখানে থাকবে।', 'Tap the star on any verse and it will be kept here.')}</p><a class="btn p" href="${to('quran')}">${solo('সূরা দেখুন', 'Browse surahs')}</a></div>`;
    return;
  }
  h.innerHTML = `<p class="ld">${solo('আসছে...', 'Loading…')}</p>`;
  Promise.all([...new Set(F.map(k => ref(k)[0]))].map(s => need(s, wanted())))
    .then(() => {
      if (!h.isConnected) return;
      h.innerHTML = F.map(k => `<h3 class="sv1">${verseName(k)}</h3>` + readVerse(...ref(k))).join('');
      rbar();
    })
    .catch(() => (h.innerHTML = textFailed()));
}
