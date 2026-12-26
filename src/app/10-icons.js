const icon = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  pause: '<path d="M8 5v14M16 5v14"/>',
  cite: '<path d="M5 5h14v11h-7l-4 4v-4H5z"/><path d="M9 9h6M9 12h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  pic: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 18l6-5 4 3 3-2 4 3"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  chart: '<path d="M4 20h16M7 16v-4M12 16V6M17 16v-7"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
  mask: '<path d="M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 20c0-4 2.5-6 6-6s6 2 6 6M16 5h5M16 9h5M18 13h3"/>',
  say: '<path d="M5 9v6h4l5 4V5L9 9zM17.500 8.500a5 5 0 0 1 0 7"/>',
  moon: '<path d="M19.500 14.500A8 8 0 1 1 10 4.300a6.500 6.500 0 0 0 9.500 10.200z"/><path d="M17 4l.9 2.100L20 7l-2.100.9L17 10l-.9-2.100L14 7l2.100-.9z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  book: '<path d="M12 6c-2-1.600-5-2-8-1.600V19c3-.4 6 0 8 1.600 2-1.600 5-2 8-1.600V4.400c-3-.4-6 0-8 1.600zM12 6v14.500"/>',
  again: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v5h-5"/>',
  grid: '<path d="M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14"/>',
  find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  tick: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  tip: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  star: '<path d="M12 3l2.600 6.300L21 10l-5 4.300L17.500 21 12 17.300 6.500 21 8 14.300 3 10l6.400-.7z"/>',
  eye: '<path d="M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.600"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.600 2.500 3.800 5.300 3.800 8.500s-1.200 6-3.800 8.500c-2.600-2.500-3.800-5.300-3.800-8.500s1.200-6 3.800-8.500z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  share: '<path d="M12 15V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1"/>',
  print: '<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z"/>',
  out: '<path d="M9 6H5v13h13v-4M13 5h6v6M19 5l-9 9"/>',
  info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.700v.1"/>',
  aim: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
  mail: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
  phone: '<path d="M7 3h10v18H7zM11 18h2"/>',
};
const say = s => `<button class="sp" data-say="${clean(s)}" ${lab('শুনুন', 'Listen')}>${icon(I.say)}</button>`;

/* small pictures: files on a website, data inside the page elsewhere */
const IMG = window.PICS || window.IMGS || new Proxy({}, { get: (_, n) => ROOT + 'img/' + String(n) + '.webp' });
const pic = (n, c = '') => {
  const a = (n || '').split('+').filter(Boolean);
  return a.length ? `<span class="pic n${a.length} ${c}" aria-hidden="true">${a.map(x => `<img src="${IMG[x]}" alt="" width="96" height="96" loading="lazy" decoding="async">`).join('')}</span>` : '';
};
const em = (n, c = '') => `<img class="em ${c}" src="${IMG[n]}" alt="" width="96" height="96" loading="lazy" decoding="async">`;

/* progress ring */
const ring = (p, inner, c = '') =>
  `<span class="ring ${c}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${Math.min(100, Math.round(p * 100))} 100" class="${p > 0 ? '' : 'z'}"/></svg><span>${inner}</span></span>`;

/* the rosette of Islamic pattern work: n petals round a star, drawn from geometry.
   Every book has its own, and it gains petals from book to book. */
const PETALS = [8, 8, 10, 12, 14, 16, 18, 20, 24];
const rosettes = {};
function rosette(n) {
  if (rosettes[n]) return rosettes[n];
  const T = Math.PI / n;
  const at = (r, a) => (100 + r * Math.sin(a)).toFixed(1) + ' ' + (100 - r * Math.cos(a)).toFixed(1);
  const star = n < 10 ? 43 : n < 14 ? 48 : 53, corner = star * (n < 10 ? 0.62 : 0.72), half = star * Math.sin(T), tip = 90;
  const side = tip - half * 1.02, sr = Math.hypot(side, half), sa = Math.atan2(half, side), core = corner * 0.56;
  let a = '', b = '', c = '';
  for (let k = 0; k < n; k++) {
    const t = 2 * k * T, w = k ? 'L' : 'M';
    a += w + at(corner, t) + 'L' + at(star, t + T);
    b += w + at(core, t + T) + 'L' + at(core * 0.72, t + 2 * T);
    c += `M${at(star, t - T)}L${at(sr, t - sa)}L${at(tip, t)}L${at(sr, t + sa)}L${at(star, t + T)}M${at(sr, t + sa)}L${at(98, t + T)}L${at(sr, t + 2 * T - sa)}`;
  }
  return (rosettes[n] = `<svg class="ros" viewBox="0 0 200 200" aria-hidden="true"><path d="${a}z${b}z${c}"/><circle cx="100" cy="100" r="99"/></svg>`);
}
