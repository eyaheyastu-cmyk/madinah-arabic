/* ---------- coloured marks and notes ----------
   srm: { "life.5.3": [[which text (s or f), block, from, to, colour, the words, note]…] }. From and to count the letters of the block.
   Page numbers and English sentences that were unfolded stand between the letters and are not counted. */
let marks = store.get('srm', {});
const COLOURS = ['', 'হলুদ', 'সবুজ', 'নীল'];
const letters = el => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, n => (n.parentElement.closest('.sr-pg, .sr-ei') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)), o = [];
  while (w.nextNode()) o.push(w.currentNode);
  return o;
};
const textOf = el => letters(el).map(n => n.data).join('');
/* the stretch of a block that is selected: [from, to] */
function stretch(r, el) {
  let at = 0, a = -1, b = -1;
  for (const n of letters(el)) {
    if (r.intersectsNode(n)) {
      const s = n == r.startContainer ? r.startOffset : 0, e = n == r.endContainer ? r.endOffset : n.data.length;
      if (e > s) { if (a < 0) a = at + s; b = at + e; }
    }
    at += n.data.length;
  }
  if (a < 0) return null;
  const t = textOf(el).slice(a, b), s = t.trimStart(), e = s.trimEnd();
  return e ? [a + t.length - s.length, a + t.length - s.length + e.length, e] : null;
}
const saveMarks = id => {
  if (!marks[id]?.length) delete marks[id];
  store.set('srm', marks);
};
function drawMarks(id, how) {
  const box = $('#srb');
  for (const m of $$('mark[data-m]', box)) { const p = m.parentNode; m.replaceWith(...m.childNodes); p.normalize(); }
  (marks[id] || []).forEach((k, i) => {
    const el = k[0] == how && $(`[data-b="${k[1]}"]`, box);
    if (!el) return;
    let [, , from, to] = k;
    const t = textOf(el);
    if (t.slice(from, to) != k[5]) {                                               // the text was improved since: look for the words
      from = t.indexOf(k[5]);
      if (from < 0) return;
      to = from + k[5].length;
    }
    let at = 0;
    for (const n of letters(el)) {
      const len = n.data.length, a = Math.max(from - at, 0), b = Math.min(to - at, len);
      at += len;
      if (b <= a) continue;
      const mid = a ? n.splitText(a) : n;
      if (b - a < mid.data.length) mid.splitText(b - a);
      const m = document.createElement('mark');
      m.className = `m${k[4]}${k[6] ? ' nt' : ''}`;
      m.dataset.m = i;
      mid.replaceWith(m);
      m.append(mid);
    }
  });
}

/* the small bar for a selection, or for a mark that was tapped */
let picked = null;                                                                 // { parts: [[block, from, to, words]…] } or { m: number of the mark }
function selection(u, how) {
  const box = $('#srb'), tool = document.createElement('div');
  tool.id = 'srsel';
  tool.setAttribute('role', 'toolbar');
  tool.setAttribute('aria-label', 'বাছাই করা লেখা');
  tool.hidden = true;
  tool.innerHTML = `${[1, 2, 3].map(c => `<button class="m${c}" data-c="${c}" aria-label="${COLOURS[c]} দাগ দিন"></button>`).join('')}<button data-do="note">${icon(I.pen)}নোট</button><button data-do="copy">${icon(I.copy)}কপি</button><button data-do="off" hidden>${icon(I.x)}মুছুন</button>`;
  const mine = () => (marks[u.id] ??= []);
  const pageAt = el => { let p = u.p0; for (const x of $$('.sr-pg', box)) if (x.compareDocumentPosition(el) & 4 || el.contains(x)) p = x.dataset.p; return p; };
  const place = r => {
    if (!tool.isConnected) main.append(tool);
    tool.hidden = false;
    if (narrow.matches) return void tool.removeAttribute('style');
    const w = tool.offsetWidth, m = main.getBoundingClientRect(), top = r.top - 58 < 130 ? r.bottom + 12 : r.top - 58;
    tool.style.cssText = `left:${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) - m.left}px;top:${top - m.top}px`;
  };
  const hide = () => { tool.hidden = true; picked = null; };
  let timer;
  const look = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const s = getSelection();
      if (!box.isConnected) return document.removeEventListener('selectionchange', look);
      if (!s.rangeCount || s.isCollapsed) { if (picked?.parts && !tool.matches(':focus-within')) hide(); return; }
      const r = s.getRangeAt(0);
      if (!box.contains(r.commonAncestorContainer) && r.commonAncestorContainer != box) return;
      const parts = $$('[data-b]', box).filter(el => r.intersectsNode(el)).map(el => { const x = stretch(r, el); return x && [+el.dataset.b, ...x]; }).filter(Boolean);
      if (!parts.length) return;
      picked = { parts };
      $('[data-do="off"]', tool).hidden = true;
      place(r.getBoundingClientRect());
    }, 180);
  };
  document.addEventListener('selectionchange', look);
  /* new marks; what they lie over becomes part of them */
  const add = (c, note = '') => {
    let first = null;
    for (let [b, from, to, words] of picked.parts) {
      const el = $(`[data-b="${b}"]`, box), over = mine().filter(k => k[0] == how && k[1] == b && k[2] < to && k[3] > from);
      for (const k of over) { from = Math.min(from, k[2]); to = Math.max(to, k[3]); if (k[6]) note = note ? `${k[6]}\n${note}` : k[6]; }
      marks[u.id] = mine().filter(k => !over.includes(k));
      words = textOf(el).slice(from, to);
      const k = [how, b, from, to, c, words, first ? '' : note];
      mine().push(k);
      first ??= k;
    }
    mine().sort((a, b) => (a[0] > b[0] ? 1 : a[0] < b[0] ? -1 : a[1] - b[1] || a[2] - b[2]));
    saveMarks(u.id);
    getSelection().removeAllRanges();
    drawMarks(u.id, how);
    return first;
  };
  tool.onpointerdown = e => e.pointerType == 'mouse' && e.preventDefault();        // the selection stays while a button is pressed
  tool.onclick = e => {
    const b = e.target.closest('button');
    if (!b || !picked) return;
    const old = picked.m != null && mine()[picked.m], c = +b.dataset.c;
    if (c) {
      if (old) { old[4] = c; saveMarks(u.id); drawMarks(u.id, how); } else add(c);
      pulse('tap');
      return hide();
    }
    const what = b.dataset.do;
    if (what == 'off') { mine().splice(picked.m, 1); saveMarks(u.id); drawMarks(u.id, how); return hide(); }
    if (what == 'copy') {
      const p = old ? [[old[1], old[2], old[3], old[5]]] : picked.parts;
      copyText(cited(u, how, p.map(x => x[3]).join('\n\n'), pageAt($(`[data-b="${p[0][0]}"]`, box)), p[0][0]), 'সূত্রসহ কপি হয়েছে।', '');
      return hide();
    }
    const k = old || add(1);
    hide();
    noteSheet(k, () => { saveMarks(u.id); if (box.isConnected) drawMarks(u.id, how); });
  };
  box.addEventListener('click', e => {
    const m = e.target.closest('mark[data-m]');
    if (!m || !getSelection().isCollapsed) return;
    picked = { m: +m.dataset.m };
    $('[data-do="off"]', tool).hidden = false;
    place(m.getBoundingClientRect());
    e.stopPropagation();
  });
  document.addEventListener('pointerdown', function away(e) {
    if (!box.isConnected) return document.removeEventListener('pointerdown', away);
    if (!tool.hidden && picked?.m != null && !tool.contains(e.target)) hide();
  });
}
function noteSheet(k, done) {
  const d = $('#sheet');
  d.innerHTML = `<div class="dl sr-ns"><div class="sh"><h2>নোট</h2>${closeBtn()}</div><blockquote class="m${k[4]}">${T(k[5].length > 280 ? k[5].slice(0, 270) + '...' : k[5])}</blockquote><label for="srno" class="vh">আপনার নোট</label><textarea id="srno" rows="5" placeholder="এখানে লিখুন...">${esc(k[6])}</textarea><div class="row"><button class="btn p" id="srns">রেখে দিন</button></div><p class="src">নোট শুধু এই ডিভাইসে থাকে। “সেভ করা” পাতায় সব একসাথে পাবেন।</p></div>`;
  openSheet('নোট');
  $('#srno').focus();
  $('#srns').onclick = () => { k[6] = $('#srno').value.trim(); done(); d.close(); toast('নোট রাখা হলো।', ''); };
}

/* ---------- read aloud, where the device has a voice for the language ---------- */
const ALOUD = [[/ﷺ/g, ' সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম '], [/رض[يى] الله عنهما/g, 'রাদিয়াল্লাহু আনহুমা'], [/رض[يى] الله عنهم/g, 'রাদিয়াল্লাহু আনহুম'], [/رض[يى] الله عنها/g, 'রাদিয়াল্লাহু আনহা'], [/رض[يى] الله عنه/g, 'রাদিয়াল্লাহু আনহু'], [/عليه السلام/g, 'আলাইহিস সালাম'], [/رحمه الله/g, 'রাহিমাহুল্লাহ'], [/\(রাঃ\)/g, ' রাদিয়াল্লাহু আনহু '], [/\(সাঃ\)/g, ' সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম '], [/\(রহঃ\)/g, ' রহমাতুল্লাহি আলাইহি ']];
let ear = null;
function hush() {
  if (!ear) return;
  ear = null;
  speechSynthesis.cancel();
  for (const x of $$('.sr-on')) x.classList.remove('sr-on');
  $('#srhear')?.setAttribute('aria-pressed', false);
}
function hear(end) {
  if (ear) return hush();
  const box = $('#srb');
  if (!window.speechSynthesis) return toast('এই ব্রাউজারে শোনার সুবিধা নেই। Chrome এ খুলে দেখুন।', '');
  const E = $$($('#srt').dataset.lg == 'two' ? '[data-b]:not([lang])' : '[data-b]:not(.sr-ei)', box), voice = l => M.voices().find(v => v.lang.toLowerCase().startsWith(l)), L = el => (el.lang == 'en' ? 'en' : 'bn');
  if (M.voices().length && !voice(L(E.find(x => x.tagName == 'P') || box)))
    return toast('আপনার ডিভাইসে বাংলা voice নেই। ফোনের Text-to-speech সেটিং থেকে বাংলা নামিয়ে নিন।', '');
  const top = $('.sr-rb').getBoundingClientRect().bottom, from = Math.max(0, E.findIndex(x => x.getBoundingClientRect().bottom > top + 30)), Q = [];
  for (const el of E.slice(from)) for (const s of ALOUD.reduce((t, [a, b]) => t.replace(a, b), textOf(el)).match(/[^।?!.]+[।?!.]*/g) || []) if (s.trim()) Q.push([el, s]);
  const me = (ear = {});
  $('#srhear').setAttribute('aria-pressed', true);
  let was = null;
  const next = () => {
    if (ear != me || !box.isConnected) return;
    const x = Q.shift();
    if (!x) { hush(); return end?.(); }
    if (x[0] != was) {
      was?.classList.remove('sr-on');
      was = x[0];
      was.classList.add('sr-on');
      const b = was.getBoundingClientRect();
      if (b.top < 140 || b.bottom > innerHeight - 90) scrollBy({ top: b.top - 160, behavior: calm.matches ? 'instant' : 'smooth' });
    }
    const s = new SpeechSynthesisUtterance(x[1]), v = voice(L(x[0]));
    s.lang = L(x[0]) == 'en' ? 'en-US' : 'bn-BD';
    if (v) s.voice = v;
    s.rate = 0.95;
    s.onend = next;
    s.onerror = e => { if (ear == me && !/cancel|interrupt/.test(e.error)) hush(); };
    speechSynthesis.speak(s);
  };
  speechSynthesis.cancel();
  next();
}

/* ---------- the reader's tools ---------- */
const size = () => (BUILD ? 1 : store.get('srz', 1));
const tools = u => `<div class="sr-tl"><button class="btn" id="srhear" aria-pressed="false" aria-label="পড়ে শোনান">${icon(I.say)}<span>শুনুন</span></button><button class="btn" id="srsz" aria-label="লেখার আকার">${icon(I.type)}</button><button class="btn" data-srsave="${u.id}" aria-pressed="${isSaved(u.id)}" aria-label="সেভ করুন">${icon(I.star)}</button>${SITE && !HASH || BUILD ? `<button class="btn" data-share="sirah/${u.id}" aria-label="শেয়ার">${icon(I.share)}</button>` : ''}</div>`;
function sizeSheet(u) {
  const d = $('#sheet');
  d.innerHTML = `<div class="dl"><div class="sh"><h2>পড়ার সুবিধা</h2>${closeBtn()}</div>${BOOKS[u.b].two ? `<div class="fd"><b>ভাষা</b><div class="sr-sw">${seg('srlg2', LANGS, $('#srt').dataset.lg, 'যে ভাষায় পড়তে চান')}</div></div>` : ''}<div class="fd"><label for="srz1">লেখার আকার</label><input type="range" id="srz1" min=".85" max="1.5" step=".05" value="${size()}"><p class="sr-tx" style="font-size:calc(18px * var(--srz))">আল্লাহর রসূলের মধ্যে তোমাদের জন্য আছে সুন্দর আদর্শ।</p></div><p class="src">রাতের রঙ, কম্পন আর অন্য সব কিছু সেটিং থেকে বদলানো যায়।</p><div class="row"><button class="btn" id="srset">${icon(I.gear)}সেটিং খুলুন</button></div></div>`;
  openSheet('পড়ার সুবিধা');
  $('#srz1').oninput = e => { store.set('srz', +e.target.value); DOC.style.setProperty('--srz', e.target.value); };
  $('#srset').onclick = () => { d.close(); M.settings(); };
  if ($('#srlg2')) $('#srlg2').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { d.close(); speakIn(u, b.dataset.v); } };
}
function tocSheet(u) {
  const B = BOOKS[u.b], d = $('#sheet');
  d.innerHTML = `<div class="dl sr-tc"><div class="sh"><h2>${B.n}</h2>${closeBtn()}</div><div class="sr-tcl">${B.ch.map(ch => `<details${ch == u.ch ? ' open' : ''}><summary>${ch.c ? `<i>${bd(ch.c)}</i>` : '<i></i>'}<span>${T(ch.t)}</span><small>${bd(doneOf(ch.us))}/${bd(ch.us.length)}</small></summary><ol>${ch.us.map(x => `<li><a href="${to('sirah/' + x.id)}"${x == u ? ' aria-current="page"' : ''}${isRead(x.id) ? ' class="done"' : ''}>${T(x.t)}</a></li>`).join('')}</ol></details>`).join('')}</div></div>`;
  openSheet(B.n);
  const on = $('[aria-current]', d);
  if (on) $('.sr-tcl', d).scrollTop = on.offsetTop - 160;
}

/* the same text in another language: the paragraph at the top of the screen stays where it is */
function speakIn(u, l) {
  const box = $('#srb');
  if (l == $('#srt').dataset.lg) return;
  store.set('srl', l);
  const here = $$('[data-b]:not(.sr-ei)', box).find(x => x.getBoundingClientRect().bottom > 150), n = here && here.dataset.b % EN, y = here && here.getBoundingClientRect().top;
  at('sirah/' + u.id);
  redraw();
  const same = n > 0 && y < innerHeight - 200 && ($(`#srb [data-b="${n}"]`) || $(`#srb [data-b="${EN + n}"]`));
  jump(same && scrollY > 200 ? scrollY + same.getBoundingClientRect().top - Math.max(y, 140) : scrollY);
}

function wireReader(u, how, prev, next) {
  const box = $('#srb'), go = x => nav('sirah/' + x.id);
  drawMarks(u.id, how);
  fillVerses(box);
  selection(u, how);
  hush();
  const here = $('.sr-in [aria-current]'), ol = here.closest('ol');                  // the list of the chapter opens at this part
  ol.scrollTop = here.getBoundingClientRect().top - ol.getBoundingClientRect().top - ol.clientHeight / 2 + 20;
  $('#srtoc').onclick = () => tocSheet(u);
  $('#srsz').onclick = () => sizeSheet(u);
  $('#srhear').onclick = () => hear(() => $('#srd')?.focus());
  if ($('#srhow')) $('#srhow').onclick = async e => {
    const b = e.target.closest('[data-v]');
    if (!b || b.dataset.v == how) return;
    $$('#srhow button').forEach(x => x.setAttribute('aria-pressed', x == b));
    store.set('srt', b.dataset.v);
    if (b.dataset.v == 'f') { b.setAttribute('aria-busy', true); try { await get(fullOf(u)); } catch { b.removeAttribute('aria-busy'); return toast('মূল বইয়ের লেখা আনা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', ''); } }
    if (!box.isConnected) return;
    at('sirah/' + u.id);
    const y = scrollY;
    redraw();
    jump(Math.min(y, $('#srt').getBoundingClientRect().top + scrollY - 120));
  };
  if ($('#srlg')) $('#srlg').onclick = e => { const b = e.target.closest('[data-v]'); if (b) speakIn(u, b.dataset.v); };
  $('#srdn').onclick = e => {
    if (!e.target.closest('#srd')) return;
    const on = !isRead(u.id);
    setRead(u.id, on);
    if (!on) return void ($('#srdn').innerHTML = doneBox(u, next));
    pulse('ok');
    bump();
    if (doneOf(u.ch.us) == u.ch.us.length) { party(); toast(u.ch.c ? `${u.ch.name} শেষ!` : 'শুরুর কথা শেষ!', ''); if (u.ch.asks) return nav(`sirah/${u.ch.id}..quiz`); }
    if (next) go(next); else $('#srdn').innerHTML = doneBox(u, next);
  };
  sideways($('.sr-rd > div'), d => { const x = d > 0 ? next : prev; return x && getSelection().isCollapsed && [T(x.t), 'sirah/' + x.id]; });
  M.fkey = k => { const x = k == 'ArrowRight' ? next : k == 'ArrowLeft' ? prev : null; if (x) go(x); return !!x; };
  const E = how == 'f' ? $$('[data-b]', box) : [];
  let tick;
  window.rscroll = () => {
    tick ||= requestAnimationFrame(() => {
      tick = 0;
      if (!box.isConnected) return;
      const end = $('#srt').getBoundingClientRect().bottom + scrollY - innerHeight + 90, p = end < 40 ? 1 : Math.max(0, Math.min(1, scrollY / end));
      $('#rpg').style.width = p * 100 + '%';
      /* in the complete book a part is long: remember the paragraph too */
      if (!E.length) return;
      let lo = 0, hi = E.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (E[m].getBoundingClientRect().bottom > 150) hi = m; else lo = m + 1; }
      store.set('srp', { r: u.id + (lo > 2 ? '.f' + E[lo].dataset.b : ''), t: bare(u.t), b: u.b });
    });
  };
  rscroll();
}
