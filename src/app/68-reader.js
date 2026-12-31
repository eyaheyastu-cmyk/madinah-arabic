/* ---------- reading: the list of surahs, one whole surah, saved verses ---------- */
const readVerse = (s, a) => {
  const k = s + ':' + a, cs = chosen(), many = cs.length > 1;
  return `<article class="rv" id="${a}" data-k="${k}"><a class="num" href="${to('read/' + k)}" ${lab('আয়াত ' + bd(a), 'Verse ' + a)}>${N(a)}</a><div class="rt"><p class="ar txt" lang="ar" dir="rtl" data-t="ar">${verse(s, a)}</p>${showLat() ? `<p class="lat" lang="ar-Latn" data-t="lat">${verse(s, a, 'lat')}</p>` : ''}${cs.map(c => trLine(s, a, c) + (many ? `<small class="by">${translator(c)}</small>` : '')).join('')}<div class="ac">${BUILD ? '' : readActs(k)}</div></div></article>`;
};
/* the buttons are left out of the saved page, where they would make up most of its size */
const readActs = k => `<button data-rec="${k}" data-flow="1">${icon(I.play)}${solo('শুনুন', 'Listen')}</button><button data-cite="${k}">${icon(I.cite)}${solo('সূত্র', 'Source')}</button>${tafLink(k)}${uses(k).length ? `<button data-cite="${k}" class="les">${icon(I.tick)}${solo('লেসনে আছে', 'In a lesson')}</button>` : ''}${star(k)}`;
const basmala = s => (s == 1 || s == 9 ? '' : `<div class="bsm">${ar(BASMALA)}</div>`);
/* in these two translations the words in [ ] are ours: content/translation-fixes.txt */
const ourWords = s => ['bn', 'zh'].filter(c => chosen().includes(c) && QN[s - 1] && Array.from({ length: QN[s - 1][2] }, (_, i) => verse(s, i + 1, c)).some(t => t.includes('[')));
const readSrc = s => `<p class="src">${solo('আরবি লেখা: Tanzil।', 'Arabic text: Tanzil.')} ${solo('অনুবাদ:', 'Translation:')} ${chosen().map(translator).join(', ')}${plain('।', '.')}${ourWords(s).map(c => ' ' + solo(`${langOf(c).b} অনুবাদে [ ] এর ভেতরের কথাগুলো আমাদের যোগ করা: যে কপি পেয়েছি, তাতে বাদ ছিল।`, `In the ${langOf(c).e} translation the words in [ ] are ours: the copy we have leaves them out.`)).join('')} <a href="${to('sources')}">${solo('সব সূত্র', 'All sources')}</a></p>`;

function surahList(h) {
  const last = BUILD ? null : ref(store.get('read', ''));
  let kind = '', timer;
  h.innerHTML = `${last ? `<a class="cont" href="${to('read/' + last.join(':'))}">${icon(I.book)}<span><small>${solo('যেখানে ছিলেন', 'Where you stopped')}</small><b>${verseName(last.join(':'))}</b></span>${icon(I.right)}</a>` : ''}<div class="f"><input type="search" id="ls" autocomplete="off" ${lab('সূরা বা আয়াত খুঁজুন', 'Find a surah or verse')} placeholder="${plain('সূরার নাম, ২:২৫৫, বা যেকোনো শব্দ', 'Surah name, 2:255, or any word')}">${seg('lt', [['', solo('সব', 'All')], ['0', solo('মাক্কী', 'Makkan')], ['1', solo('মাদানী', 'Madinan')]], '', ['কোথায় নাজিল', 'Place of revelation'])}</div><div id="lr"></div><div id="lv"></div>`;
  const card = i => {
    const q = QN[i - 1];
    return `<a class="sc1 sq" href="${to('read/' + i)}"><span class="num">${N(i)}</span><span>${st(q[0], q[1])}<small>${solo(q[5], q[6])}<br>${solo(`${city(i)[0]}, ${bd(q[2])} আয়াত`, `${city(i)[1]}, ${q[2]} verses`)}</small></span>${ar(q[3], 'qr')}</a>`;
  };
  async function inVerses(raw) {
    const cs = chosen();
    $('#lv').innerHTML = `<p class="ld">${solo('সব আয়াতে খুঁজছি...', 'Searching every verse…')}</p>`;
    try { await Promise.all(['ar', ...cs].map(loadAll)); } catch { if ($('#lv')) $('#lv').innerHTML = textFailed(); return; }
    if (!$('#ls') || undigit($('#ls').value.trim()) != raw) return;
    const same = () => $('#ls') && undigit($('#ls').value.trim()) == raw, F = [];
    let n = 0;
    /* t: the texts to look in, k: what to look for, all of it in the same verse */
    const look = (t, k) => {
      F.length = n = 0;
      for (let s = 1; s <= 114; s++)
        for (let a = 1; a <= QN[s - 1][2]; a++) {
          const i = nth(s, a);
          if (t.some(x => k.every(w => x[i].includes(w))) && ++n <= 25) F.push([s, a]);
        }
      return n;
    };
    const T = [...cs.map(bareText)], q = norm(raw);
    if (ARB.test(raw)) T.push(bareText('ar'));
    /* the words as typed, then the same words anywhere in a verse, then the pronunciation: "inna maal usri" */
    look(T, [q]) || (/\s/.test(q) && look(T, q.split(/\s+/)));
    if (showLat() || (!n && LT.test(raw))) try { await loadAll('lat'); } catch {}
    if (!same()) return;
    if (!n && LT.test(raw) && whole.lat && QX.lat && loose(raw).length > 4) look([bareText('lat')], [loose(raw)]);
    $('#lv').innerHTML = n
      ? `<h2>${st(bd(n) + 'টা আয়াতে পাওয়া গেছে', `Found in ${n} ${n == 1 ? 'verse' : 'verses'}`)}</h2>${n > 25 ? `<p class="ld">${solo('প্রথম ২৫টা দেখানো হচ্ছে।', 'Showing the first 25.')}</p>` : ''}${F.map(([s, a]) => `<h3 class="sv1">${verseName(s + ':' + a)}</h3>` + readVerse(s, a)).join('')}`
      : $('#lr').innerHTML ? '' : `<p>${st('কিছু পাওয়া গেল না। অন্য শব্দে খুঁজুন।', 'Nothing found. Try another word.')}</p>`;
    rbar();
  }
  const find = () => {
    const raw = undigit($('#ls').value.trim()), q = norm(raw), t = findVerse(raw);
    const R = (t ? [t[0]] : findSurahs(raw)).filter(i => kind === '' || QN[i - 1][4] == kind);
    $('#lr').innerHTML = (t ? `<a class="cont" href="${to('read/' + t.join(':'))}">${icon(I.right)}<b>${verseName(t.join(':'))}</b></a>` : '') + (R.length ? `<div class="su">${R.map(card).join('')}</div>` : '');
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
  if (wish) { $('#ls').value = wish; wish = ''; }
  find();
}
/* a search handed over from another page */
let wish = '';
function searchVerses(q) {
  wish = q;
  if (cur == 'quran') route(true); else nav('quran');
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
      p: `<b>${solo(q[5], q[6])}</b><br>${solo(`${bd(s)} নম্বর সূরা, ${city(s)[0]}, ${bd(n)} আয়াত`, `Surah ${s}, revealed in ${city(s)[1] == 'Makkan' ? 'Makkah' : 'Madinah'}, ${n} verses`)}`, side: ar(q[3], 'qr nm'),
    }) + `<div class="rtb"><div class="wrap"><label><span class="vh">${solo('সূরা', 'Surah')}</span><select id="rs1">${QN.map((x, i) => `<option value="${i + 1}"${i + 1 == s ? ' selected' : ''}>${plain(`${bd(i + 1)}. ${x[0]}`, `${i + 1}. ${x[1]}`)}</option>`).join('')}</select></label><label><span class="vh">${solo('আয়াত', 'Verse')}</span><select id="ra1">${Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${plain('আয়াত ' + bd(i + 1), 'Verse ' + (i + 1))}</option>`).join('')}</select></label><button class="btn" id="rpl" ${lab('সূরা শুনুন', 'Play surah')}>${icon(I.play)}<span>${solo('সূরা শুনুন', 'Play surah')}</span></button><button class="btn" id="ro" ${lab('অনুবাদ ও ক্বারী', 'Translation and reciter')}>${icon(I.gear)}<span>${solo('অনুবাদ ও ক্বারী', 'Translation and reciter')}</span></button></div><i id="rpg"></i></div>
<div class="wrap rd" id="rd"></div>
<div class="wrap"><div class="foot">${s > 1 ? `<a class="btn" href="${to('read/' + (s - 1))}">${icon(I.left)}${solo(QN[s - 2][0], QN[s - 2][1])}</a>` : '<span></span>'}${wbw >= 0 ? `<a class="btn p" href="${to('quran/' + wbw)}">${solo('শব্দে শব্দে শিখুন', 'Learn word by word')}</a>` : ''}${s < 114 ? `<a class="btn" href="${to('read/' + (s + 1))}">${solo(QN[s][0], QN[s][1])}${icon(I.right)}</a>` : ''}</div><div id="rsr">${readSrc(s)}</div></div>`;
  }
  const here1 = () => cur.startsWith('read/' + s) && $('#rd');
  const at = x => (flow ? $(`[data-mk="${s}:${x}"]`) : document.getElementById(String(x)));
  let stop;
  const seek = (x, smooth) => {
    stop?.abort();                                                                // still aiming at another verse
    const go = b => at(x)?.scrollIntoView({ block: flow ? 'center' : 'start', behavior: b });
    /* verses that were not on the screen yet have a guessed height: those above this one get their real height first */
    if (!flow) for (let v = at(x), i = 0; v && i < 17; i++, v = v.previousElementSibling) v.classList.add('firm');
    go(smooth ? 'smooth' : 'instant');
    if (smooth) return;
    /* heights change once more when the fonts arrive: aim again until the reader moves */
    const now = stop = new AbortController(), signal = now.signal;
    for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => now.abort(), { once: true, passive: true, signal });
    let left = 10;
    const again = () => {
      if (signal.aborted || !here1()) return;
      go('instant');
      if (left-- > 0) requestAnimationFrame(again);
    };
    requestAnimationFrame(again);
    document.fonts.ready.then(() => { left = 4; again(); });
    setTimeout(() => now.abort(), 3000);
  };
  const draw = () => {
    if (flow) $('#rd').innerHTML = `${basmala(s)}<p class="mus ar qr" lang="ar" dir="rtl">${Array.from({ length: n }, (_, i) => `<span class="mw" data-mk="${s}:${i + 1}">${verse(s, i + 1)}</span> <button class="med" data-cite="${s}:${i + 1}" ${lab('আয়াত ' + bd(i + 1), 'Verse ' + (i + 1))}>${N(i + 1)}</button> `).join('')}</p>`;
    else $('#rd').innerHTML = `${basmala(s)}<div id="rl">${Array.from({ length: n }, (_, i) => readVerse(s, i + 1)).join('')}</div>`;
    $('#rsr').innerHTML = readSrc(s);
    rbar();
  };
  const buttons = () => { for (const v of $$('#rl .rv')) $('.ac', v).innerHTML = readActs(v.dataset.k); };
  const load = async back => {
    if (!wanted().every(c => hasText(c, s))) {
      const box = $('#rd'), old = $('#rl');                                       // verses that are on the screen stay until the other text is here
      if (old) { leave(box); box.setAttribute('aria-busy', true); }
      else box.innerHTML = `<p class="ld">${solo('আসছে...', 'Loading…')}</p>`;
      const failed = await need(s, wanted()).then(() => '', textFailed);
      if (!here1()) return;
      box.removeAttribute('aria-busy');
      if (failed) {
        if (!old?.isConnected) return (box.innerHTML = failed);
        buttons();
        return old.insertAdjacentHTML('beforebegin', failed);
      }
    }
    draw();
    if (back || a > 1) seek(a);
  };
  if (keep) {
    buttons();
    if (a > 1) seek(a);
  } else load();
  $('#ra1').value = a;

  window.readTo = (k, now) => {
    const [x, y] = k.split(':').map(Number);
    if (!here1() || x != s) return;
    const near = Math.abs(y - a) < 4;                                             // glide to a verse close by, go straight to one far away
    a = y;
    $('#ra1').value = y;
    seek(y, near && !now && !calm.matches);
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
  if (a > 1) rscroll();                                                           // already at the verse, so nothing scrolls
  const e = surahName(s);
  return {
    t: [`${e[0]} (${q[5]}): আরবি, বাংলা অর্থ ও তিলাওয়াত`, `${e[1]} (${q[6]}): Arabic, pronunciation and translation`],
    d: [`${e[0]} পড়ুন আর শুনুন: ${bd(n)} আয়াতের আরবি লেখা, বাংলা অর্থ (মুহিউদ্দীন খান) আর আয়াত ধরে তিলাওয়াত।`, `Read and listen to ${e[1]} (${q[6]}), surah ${s} of the Qur’an: all ${n} verses in Arabic with pronunciation, English meaning (Saheeh International) and recitation.`],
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
      h.innerHTML = F.map(k => `<h2 class="sv1">${verseName(k)}</h2>` + readVerse(...ref(k))).join('');
      rbar();
    })
    .catch(() => (h.innerHTML = textFailed()));
}
