/* Runs before the page is drawn: light or dark, the reader's own language and, on the home page, their progress.
   What it knows now does not have to move the page later. */
(function (d) {
  d.classList.add('js');
  try {
    var get = function (k) { return JSON.parse(localStorage.getItem('mdn_' + k)); };
    var dark = get('dark'), mode = get('mode');
    /* the time of day, for the sky on the home page; the bar above it and a phone's own bar have the colour of that sky */
    var h = new Date().getHours(), sky = h < 4 || h > 18 ? ['night', '#0b2350'] : h < 7 ? ['fajr', '#1b2a5e'] : h < 16 ? ['day', '#0c5f9f'] : ['maghrib', '#3a2a63'];
    d.dataset.ph = sky[0];
    if (d.dataset.route == 'home') document.querySelector('meta[name="theme-color"]').content = sky[1];
    d.dataset.theme = (dark == null ? matchMedia('(prefers-color-scheme:dark)').matches : dark) ? 'dark' : 'light';
    if (mode == 'both' && d.lang == 'bn') d.classList.add('wait');
    /* a visitor whose browser speaks the site's other language is told once that the site does too */
    if (d.dataset.root != null && mode == null && get('lb') == null) {
      var bn = navigator.languages.some(function (l) { return /^bn/i.test(l); }) || Intl.DateTimeFormat().resolvedOptions().timeZone == 'Asia/Dhaka';
      if (bn != (d.lang == 'bn')) d.classList.add('sug');
    }
    /* some hosts have one "not found" page for the whole site: this is the Bangla one */
    if (d.dataset.route == 'lost' && d.lang == 'en' && location.pathname.indexOf(d.dataset.root + 'bn/') == 0) return location.replace(d.dataset.root + 'bn/404.html');
    /* a link to a verse: go there as soon as the verse has arrived, the app needs longer. Who reads on before that is not
       taken back: the address then loses its verse */
    if (/^read/.test(d.dataset.route) && location.hash) {
      ['wheel', 'touchmove', 'keydown'].forEach(function (e) {
        addEventListener(e, function () { if (!d.classList.contains('on')) history.replaceState(null, '', location.pathname); }, { once: true, passive: true });
      });
      (function aim(top, y) {
        if (!location.hash || d.classList.contains('on')) return;
        var v = document.getElementById(location.hash.slice(1));
        if (v && (top == null || (y == scrollY && top != v.getBoundingClientRect().top))) {
          for (var x = v, i = 0; x && i < 17; i++) { x.classList.add('firm'); x = x.previousElementSibling; }
          v.scrollIntoView();
          top = v.getBoundingClientRect().top;
          y = scrollY;
        }
        requestAnimationFrame(function () { aim(top, y); });
      })();
    }
    if (d.dataset.route != 'home') return;
    if (d.lang == 'en' && (mode == 'bn' || mode == 'both') && location.protocol != 'file:') return location.replace('bn/' + location.hash);
    if ((get('done') || []).length || Object.keys(get('seen') || {}).length || (get('top') || []).length) d.classList.add('ret');
  } catch (e) {}
})(document.documentElement);
