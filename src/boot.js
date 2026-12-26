/* Runs before the page is drawn: light or dark, the reader's own language and, on the home page, their progress. */
(function (d) {
  d.classList.add('js');
  try {
    var get = function (k) { return JSON.parse(localStorage.getItem('mdn_' + k)); };
    var dark = get('dark'), mode = get('mode');
    d.dataset.theme = (dark == null ? matchMedia('(prefers-color-scheme:dark)').matches : dark) ? 'dark' : 'light';
    if (mode == 'both' && d.lang == 'bn') d.classList.add('wait');
    /* some hosts have one "not found" page for the whole site: this is the Bangla one */
    if (d.dataset.route == 'lost' && d.lang == 'en' && location.pathname.indexOf(d.dataset.root + 'bn/') == 0) return location.replace(d.dataset.root + 'bn/404.html');
    if (d.dataset.route != 'home') return;
    if (d.lang == 'en' && (mode == 'bn' || mode == 'both') && location.protocol != 'file:') return location.replace('bn/' + location.hash);
    if ((get('done') || []).length || Object.keys(get('seen') || {}).length || (get('top') || []).length) d.classList.add('ret');
  } catch (e) {}
})(document.documentElement);
