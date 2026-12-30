/* ---------- pages, clicks, keys, start ---------- */
const P = {
  home, lessons, abc, top: topPage, quran, read: reader, review, tables, words: wordsPage, me, tafheem, sirah, level,
  ...Object.fromEntries(INFOPAGES.map(k => [k, info(k)])), lost,
};

document.addEventListener('click', e => {
  const at = s => e.target.closest(s);
  let b;
  if (!at('.pop')) shutPopups();
  if ((b = at('dialog')) && (e.target == b || at('[data-x]'))) return b.close();
  if ((b = at('#mo, #lg'))) return popup(b, document.getElementById(b.getAttribute('aria-controls')));
  if ((b = at('.panel a'))) shutPopups();
  if (at('#ttl')) return toTop();
  if (at('#fb')) return finder();
  if (at('#gr')) return settings();
  if (at('#mb')) return menu();
  if ((b = at('[data-lang]'))) { e.preventDefault(); shutPopups(); $('#menu').open && $('#menu').close(); return choose(b.dataset.lang); }
  if (at('.skip')) { e.preventDefault(); return main.focus(); }
  if (at('[data-print]')) return print();
  if ((b = at('[data-share]'))) return share(document.title, to(b.dataset.share));
  if (at('[data-ib]')) { const x = installer; installer = null; x?.prompt(); return showInstall(); }

  if ((b = at('[data-taf]')) && canFrame() && navigator.onLine && !e.ctrlKey && !e.metaKey) { e.preventDefault(); return tafPeek(b.dataset.taf); }
  if ((b = at('[data-open]'))) return topSheet(+b.dataset.open);
  if ((b = at('[data-y]'))) {
    const v = BYA[b.dataset.y];
    $('#sheet').innerHTML = `<div class="dl"><div class="sh"><h2>${ar(v.a)} ${solo(v.b, v.e)}</h2>${closeBtn()}</div>${ayah(v.y, 'mini')}<p class="src">${solo('অনুবাদ: মুহিউদ্দীন খান', 'Translation: Saheeh International')}</p></div>`;
    return openSheet();
  }
  if ((b = at('[data-rec]'))) return RE.k == b.dataset.rec && RE.el ? rtoggle() : recite(b.dataset.rec, b.dataset.flow);
  if ((b = at('[data-cite]'))) { const c = b.closest('.ay'); return openVerse(b.dataset.cite, c && shownVerse.get(c.dataset.q)); }
  if ((b = at('[data-cp]'))) return copyText(citation(b.dataset.cp), 'সূত্রসহ কপি হয়েছে।', 'Copied with its reference.');
  if ((b = at('[data-img]'))) return picture(b.dataset.img).catch(() => toast('ছবি বানানো গেল না।', 'The picture could not be made.'));
  if ((b = at('[data-fav]'))) {
    const k = b.dataset.fav;
    setFav(k);
    $$(`[data-fav="${k}"]`).forEach(x => x.setAttribute('aria-pressed', isFav(k)));
    return isFav(k) ? toast('সেভ হলো। কুরআন পাতার “সেভ করা” অংশে পাবেন।', 'Saved. Find it under “Saved” on the Qur’an page.') : toast('সেভ থেকে সরানো হলো।', 'Removed from saved.');
  }
  if ((b = at('[data-r]')) && at('#rb'))
    return { t: rtoggle, p: () => rstep(-1), n: () => rstep(1), x: rstop, r: () => { RE.rep = RE.rep ? 0 : 1; store.set('rep', RE.rep); rbar(); } }[b.dataset.r]();
  if ((b = at('[data-say]'))) {
    const off = () => b.classList.remove('saying');
    for (const x of $$('.saying')) x.classList.remove('saying');
    if (speak(b.dataset.say, off)) { b.classList.add('saying'); setTimeout(off, 5000); }
  }
});
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (e.key == 'Escape' && $('.panel:not([hidden])')) {
    const b = $(`[aria-controls="${$('.panel:not([hidden])').id}"]`);
    shutPopups();
    b.focus();
    return;
  }
  const d = $('dialog[open]');
  if (d) {
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key], x = n && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && neighbour(d, n);
    if (x) { e.preventDefault(); x.click(); }
    return;
  }
  if ((e.key == '/' || (e.key == 'k' && (e.ctrlKey || e.metaKey))) && !typing) { e.preventDefault(); return finder(); }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (fkey && !(e.key == ' ' && e.target.closest('button')) && fkey(e.key)) e.preventDefault();
  if (keyer && /^[1-4]$/.test(e.key)) keyer(+e.key);
});
/* a popup closes when the keyboard leaves it */
$('header.top').addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.pop')) shutPopups(); });
addEventListener('scroll', () => window.rscroll?.(), { passive: true });

/* paper is white, and nothing can be unfolded on it */
let folded = [];
addEventListener('beforeprint', () => {
  DOC.dataset.theme = 'light';
  folded = $$('main details:not([open])');
  for (const d of folded) d.open = true;
});
addEventListener('afterprint', () => {
  setTheme();
  for (const d of folded) d.open = false;
});

setMode(mode);
if (BUILD) window.APP = { route, path, L, SU, meta: () => META, ready: () => Promise.all(wanted().map(loadAll)), sky, rosette, petals: PETALS, books: BOOKS, sirah: { open: srOpen, needs: s => SR.needs(s), routes: () => SR.routes() } };
else {
  setTheme();
  DOC.style.setProperty('--arz', store.get('arz', 1));
  document.body.classList.toggle('x-tr', store.get('notr', false));
  /* links to the first version of the site, #top or #read/2:255, get the address the page has now. That site opened in Bangla,
     and so do they for a reader from Bangladesh; Tafheem is there in Bangla only */
  const old = SITE && !HASH && DOC.dataset.route == 'home' && location.hash ? here() : 'home';
  if (old != 'home') {
    if (DOC.lang == 'en' && (BNONLY.test(old) || (!store.get('mode') && fromBangladesh()))) location.replace(langRoot('bn') + path(old));
    else history.replaceState(null, '', to(old));
  }
  if (SITE && !HASH) takeOver(route); else route();
  DOC.classList.add('on');                                                        // the app has taken over from the plain page
  if (SITE && !HASH && 'serviceWorker' in navigator) {
    /* what this visit has loaded, for later: a new worker, on the first visit or after an update, did not see it pass */
    const sw = navigator.serviceWorker;
    let told;
    const keep = () => sw.ready.then(r => {
      if (told == r.active) return;
      told = r.active;
      told.postMessage({ keep: [location.href.split('#')[0], ...performance.getEntriesByType('resource').map(x => x.name)].filter(u => u.startsWith(ROOT)) });
    });
    sw.addEventListener('controllerchange', keep);
    sw.register(ROOT + 'sw.js').then(keep).catch(() => {});
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; showInstall(); });
    addEventListener('appinstalled', () => { installer = null; showInstall(); });
  }
}
