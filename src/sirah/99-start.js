/* ---------- which page, and what it needs ---------- */
const ONLY = { tareq, munajjid, library, topics, people, time: timeline, map: mapPage, photos, words, verses: verseIndex, games, saved: savedPage, search, about };
const parse = s => {
  const [a, b, c, ...d] = s.split('.');
  if (!BOOKS[a]) return { a, b };
  const ch = BOOKS[a].ch[b];
  return { a, ch: b === undefined ? null : ch, u: ch && c ? ch.us[c - 1] : null, bad: (b !== undefined && !ch) || !!(c && ch && !ch.us[c - 1]), spot: d.join('.') };
};
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  let b;
  if ((b = q('[data-srphoto]'))) {
    const from = b.closest('.sr-ga, .sr-prw, .sr-ps');
    return openPhoto(+b.dataset.srphoto, b.closest('.foot2') ? null : from ? $$('[data-srphoto]', from).map(x => +x.dataset.srphoto) : [+b.dataset.srphoto]);
  }
  if ((b = q('[data-srpic]'))) return picSheet(b.dataset.srpic);
  if ((b = q('[data-ring]'))) {                                                   // a ring of a diagram and its name in the list
    const on = !b.classList.contains('on');
    return $$('[data-ring]', b.closest('.sf-ri')).forEach(x => x.classList.toggle('on', on && x.dataset.ring == b.dataset.ring));
  }
  if ((b = q('[data-srw]')) && getSelection().isCollapsed) return wordSheet(+b.dataset.srw);
  if ((b = q('[data-srmore]'))) {
    const o = b.getAttribute('aria-expanded') != 'true';
    b.setAttribute('aria-expanded', o);
    $('#srmore').hidden = !o;
    return;
  }
  if (q('[data-srfind]')) return nav('sirah/search');
  if ((b = q('[data-srsave]'))) {
    const id = b.dataset.srsave;
    setSaved(id);
    $$(`[data-srsave="${id}"]`).forEach(x => x.setAttribute('aria-pressed', isSaved(id)));
    pulse('tap');
    return toast(isSaved(id) ? 'সেভ হলো। সীরাহর “সেভ করা” পাতায় পাবেন।' : 'সেভ থেকে সরানো হলো।', '');
  }
  if ((b = q('[data-srgo]'))) return $(`#srb [data-b="${b.dataset.srgo}"]`)?.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' });
  if ((b = q('[data-lg="bn"] #srb [data-b]')) && !b.lang && getSelection().isCollapsed && !q('mark, button, a')) return peek(b);
  if ((b = q('[data-srs]')) && getSelection().isCollapsed && !q('mark')) {        // the English of a sentence
    const n = b.nextElementSibling;
    if (n?.classList.contains('sr-ei')) return n.remove();
    const x = document.createElement('span');
    x.className = 'sr-ei';
    x.lang = 'en';
    x.textContent = b.dataset.srs;
    b.after(x);
  }
});
document.addEventListener('keydown', e => { const w = e.target.closest?.('[data-srw]'); if (w && (e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); wordSheet(+w.dataset.srw); } });
if (!BUILD) DOC.style.setProperty('--srz', size());

return {
  page(s) {
    hush();
    if (!s) return home();
    const p = parse(s);
    if (p.bad) return lost();
    if (p.u) return unit(p.u, p.spot);
    if (p.ch) return chapter(p.ch, p.spot);
    if (BOOKS[p.a]) return book(p.a);
    if (p.a == 'p') return S.who[p.b] ? onePerson(p.b) : lost();
    if (p.a == 'g') return game(p.b);
    return ONLY[p.a] ? ONLY[p.a](p.b) : lost();
  },
  needs(s) {
    const p = parse(s);
    if (p.u) return [`${p.a}-${p.u.c}`, ...(wants(p.u, p.spot) == 'f' ? [fullOf(p.u)] : [])];
    if (p.ch) return [`${p.a}-${p.ch.c}`];
    return p.a == 'map' ? ['map'] : [];
  },
  name(s) {
    const p = parse(s);
    if (p.u) return bare(p.u.t);
    if (p.ch) return bare(p.ch.t);
    if (BOOKS[p.a]) return BOOKS[p.a].n;
    if (p.a == 'p') return S.who[p.b] ? bare(S.who[p.b][0]) : 'মানুষ';
    return (PLACES.find(x => x[0] == p.a) || ['', { g: 'খেলা', search: 'খুঁজুন', about: 'সূত্র', tareq: 'তারেক আল-সুওয়াইদান সংগ্রহ', munajjid: 'সালেহ আল-মুনাজ্জিদ সংগ্রহ' }[p.a] || 'সীরাহ ও সাহাবা'])[1];
  },
  /* the reader's progress was loaded or deleted elsewhere */
  again() { read = store.get('srd', {}); saved = store.get('srs', []); marks = store.get('srm', {}); DOC.style.setProperty('--srz', size()); },
  /* the pages the website has as files */
  routes: () => ['', ...Object.keys(ONLY), ...GAMES.map(g => 'g.' + g[0]), ...Object.keys(S.who).map(k => 'p.' + k), ...Object.values(BOOKS).flatMap(B => [B.k, ...B.ch.map(c => c.id), ...B.us.map(u => u.id)])].map(r => 'sirah' + (r && '/' + r)),
};
