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
  fire: '<path d="M12 3c.6 3 4.8 5 4.8 9.8A4.9 4.9 0 0 1 12 18a4.9 4.9 0 0 1-4.8-5.2c0-1.7.8-2.9 1.7-3.8.2 1.3.8 2 1.5 2.3C10 8.3 10.5 5 12 3z"/><path d="M8 21h8"/>',
  dua: '<path d="M11 20.5H8.6C6 20.5 4 18.6 3.7 16L3 10.3c-.2-1.5 1.7-1.9 2.2-.5l1 2.9V5.5c0-1.5 2.1-1.5 2.2 0l.3 5.6 1.5 1.9c.5.7.8 1.5.8 2.4z"/><path d="M13 20.5h2.4c2.6 0 4.6-1.9 4.9-4.5l.7-5.7c.2-1.5-1.7-1.9-2.2-.5l-1 2.9V5.5c0-1.5-2.1-1.5-2.2 0l-.3 5.6-1.5 1.9c-.5.7-.8 1.5-.8 2.4z"/>',
  gloss: '<path d="M4 5h5v6H4zM11.5 5h3v6h-3zM17 5h3v6h-3z"/><path d="M4.5 15h4M12 15h2M17 15h3M4.5 19h4M12 19h2M17 19h3"/>',
  dict: '<path d="M6 3.5h12.5v14H7.5A2 2 0 0 0 5.5 19.5V5a1.5 1.5 0 0 1 .5-1.5zM5.5 19.5a1.5 1.5 0 0 0 1.5 1h11.5v-3"/><path d="M9.5 14l2.8-7 2.8 7M10.4 11.8h3.8"/>',
  note: '<path d="M6 3.5h12.5v14H7.5A2 2 0 0 0 5.5 19.5V5a1.5 1.5 0 0 1 .5-1.5zM5.5 19.5a1.5 1.5 0 0 0 1.5 1h11.5v-3"/><path d="M9.5 7.5h5.5M9.5 10.5h5.5M9.5 13.5h3"/>',
  mark: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  dome: '<path d="M3 20.5h18M5 20.500v-6.500h10.500v6.500M6 14c-.6-3.600 3.200-4.200 4.200-7.200 1 3 4.900 3.600 4.300 7.200M10.200 6.800V4.600M8.800 20.500v-2.300a1.450 1.450 0 0 1 2.900 0v2.300M18.300 20.500V9.200M20.700 20.500V9.200M17.700 9.200h3.600M18.300 9.200c0-1.800 1.200-2 1.200-4 0 2 1.200 2.200 1.200 4"/>',
  map: '<path d="M4 6.500l5-2.200 6 2.200 5-2.200v13.200l-5 2.200-6-2.200-5 2.200zM9 4.300v13.200M15 6.500v13.200"/>',
  path: '<circle cx="6" cy="18.500" r="2"/><circle cx="18" cy="5.500" r="2"/><path d="M8 18.500h7a3.250 3.250 0 0 0 0-6.500H9a3.250 3.250 0 0 1 0-6.500h7"/>',
  people: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 19.500c.2-3.700 2.600-5.700 6-5.700s5.800 2 6 5.700M15.500 5.500a3.200 3.200 0 0 1 0 6M17.500 14.300c2.100.7 3.300 2.400 3.500 5.200"/>',
  type: '<path d="M3.500 18.500L8.500 6l5 12.500M5.300 14.300h6.400"/><path d="M20.500 18.500v-7M20.500 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>',
  list: '<path d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  time: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.300l3.500 2"/>',
  ayn: '<path fill="currentColor" stroke="none" d="M8.4 2.6Q9 2.3 9.8 2.8Q10.3 3 10.6 3.3Q10.8 3.6 11 3.8Q11.2 4.1 10.7 4Q8.2 3.5 6.4 5.8Q6.3 5.9 6.5 6Q7.9 7.3 9.8 7.1Q10.1 7.1 10.8 6.7Q12 6 12.6 5.6Q13.3 5.2 13.5 5.1Q13.8 4.9 13.6 5.4Q13.2 6.7 12.9 6.9Q12.1 7.2 11.1 7.8Q10.1 8.5 8.9 9.3Q6.2 11.3 5.9 14.6Q5.7 16.4 6.7 17.7Q8.4 19.8 14.3 19.6Q15.1 19.6 16.1 19.5Q17.2 19.4 18.5 19.1Q18.7 19.1 18.7 19.2Q18.8 19.5 16.5 20.7Q15.2 21.3 14.5 21.4Q11.5 21.7 9.6 21.3Q5.1 20.2 5.3 15.7Q5.4 11.2 8 8.7Q6.4 8 5.9 7.3Q5.7 7.1 5.7 6.7Q5.8 5.7 6.2 5Q7.1 3.2 8.4 2.6Z"/>',
  cards: '<rect x="8" y="7.5" width="11.5" height="13" rx="2.2"/><path d="M5 16.5V6a2.2 2.2 0 0 1 2.2-2.2h8.3M11 14.2l2 2 3.7-4"/>',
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
