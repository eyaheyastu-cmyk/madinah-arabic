/* Runs before the page is drawn: light or dark, the reader's own language and, on the home page, their progress. */
(function (d) {
  d.classList.add('js');
  try {
    var get = function (k) { return JSON.parse(localStorage.getItem('mdn_' + k)); };
    var dark = get('dark'), mode = get('mode');
    d.dataset.theme = (dark == null ? matchMedia('(prefers-color-scheme:dark)').matches : dark) ? 'dark' : 'light';
    if (mode == 'both' && d.lang == 'bn') d.classList.add('wait');
    if (d.dataset.route != 'home') return;
    if (d.lang == 'en' && (mode == 'bn' || mode == 'both') && location.protocol != 'file:') return location.replace('bn/' + location.hash);
    if ((get('done') || []).length || Object.keys(get('seen') || {}).length || (get('top') || []).length) d.classList.add('ret');
  } catch (e) {}
})(document.documentElement);
