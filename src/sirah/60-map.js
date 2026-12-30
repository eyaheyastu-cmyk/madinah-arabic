/* ---------- the map ----------
   A real one: coast, lakes and rivers from Natural Earth, mountains from heights measured from space (build/map.py). The whole area is one
   picture; Hijaz, Makkah and Madinah lie on it again, finer, and are fetched when somebody comes close.
   x = (lon - 26) * 91.35 and y = (38.5 - lat) * 100, so 100 units are 111 km. The view is a middle point and u, the units one pixel
   shows. Names, dots and routes keep their size on the screen: they are drawn in pixels and scaled by u. */
const MX = 3106, MY = 2750, KM = 100 / 111;
const X = lon => (lon - 26) * 91.35, Y = lat => (38.5 - lat) * 100;
const point = k => (S.place[k] ? [X(S.place[k][1]), Y(S.place[k][2])] : (([a, b]) => [X(+a), Y(+b)])(k.split(',')));
const VIEWS = { all: ['পুরো আরব', 41.9, 24.75, 0], hijaz: ['হিজাজ', 39.6, 23.2, 720], makkah: ['মক্কা', 39.82, 21.42, 48], madinah: ['মদিনা', 39.612, 24.478, 19] };
const NEAR = 0.3;                                                                  // below this many units a pixel small places and distances are shown
const SHEETS = [['all', 26, 60, 11, 38.5, 99], ['hijaz', 35, 43.2, 19.7, 29.1, 1.5], ['makkah', 39.4, 40.6, 21, 21.75, 0.35], ['madinah', 39.36, 39.9, 24.26, 24.74, 0.35]];      // west, east, south, north, and from which u on
const line = p => 'M' + p.map(([a, b]) => `${X(a).toFixed(2)} ${Y(b).toFixed(2)}`).join('L');
const LAVA = [[[39.645, 24.499], [39.668, 24.5], [39.684, 24.482], [39.686, 24.458], [39.676, 24.436], [39.655, 24.428], [39.641, 24.442], [39.637, 24.465], [39.638, 24.485]], [[39.578, 24.493], [39.588, 24.477], [39.59, 24.455], [39.586, 24.435], [39.572, 24.428], [39.562, 24.445], [39.565, 24.47], [39.568, 24.488]]];
const TRENCH = [[39.641, 24.489], [39.628, 24.494], [39.612, 24.492], [39.6, 24.487], [39.588, 24.479], [39.581, 24.468]];
const smooth = (P, ring) => {                                                      // a soft line through all points
  const n = P.length, at = i => (ring ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P[0].map(n => n.toFixed(2)).join(' ')}`;
  for (let i = 0; i < n - !ring; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (p, r, s) => p.map((v, j) => (v + (r[j] - s[j]) / 6).toFixed(2)).join(' ');
    d += `C${q(b, c, a)} ${q(c, b, e)} ${c.map(n => n.toFixed(2)).join(' ')}`;
  }
  return d;
};
const arc = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], s = dx < 0 ? 1 : -1; return `M${a.map(n => n.toFixed(1)).join(' ')}Q${((a[0] + b[0]) / 2 - dy * 0.2 * -s).toFixed(1)} ${((a[1] + b[1]) / 2 - Math.abs(dx) * 0.2).toFixed(1)} ${b.map(n => n.toFixed(1)).join(' ')}`; };
/* the stops of a journey, and the line that leads to each */
const legsOf = w => {
  const P = w[6].map(x => point(x[1])), O = [];
  w[6].forEach(([how, k, t], i) => {
    if (how == '~') return;
    let from = i - 1;
    while (from >= 0 && w[6][from][0] == '~') from--;
    if (from < 0) return O.push({ k, t, d: '', p: P[i] });
    if (how == '*' || how == '=') return O.push({ k, t, p: P[i], d: arc(how == '=' ? P[0] : P[from], P[i]), from: how == '=' ? P[0] : P[from] });
    /* cut the part of the whole soft line, so that it does not bend at the stop */
    let a = from, b = i;
    const all = smooth(P).split('C'), d = `M${P[a].map(n => n.toFixed(1)).join(' ')}C${all.slice(a + 1, b + 1).join('C')}`;
    O.push({ k, t, p: P[i], d, from: P[a] });
  });
  return O;
};
const dark = () => !BUILD && DOC.dataset.theme == 'dark';
const sheet = n => { const k = `${n}-${dark() ? 'night' : 'day'}`; return window.SIRAHPICS ? SIRAHPICS[k] || '' : `${ROOT}img/sirah/map/${k}.webp`; };

/* words on the map that are no places: seas, distances, old ground. Each has one or more points where it may stand; names() takes the first with room */
const SEAS = [['লোহিত সাগর', 58, [37.4, 21.6], [39.3, 18.9], [36, 25]], ['ভূমধ্যসাগর', 0, [30.3, 32.7]], ['পারস্য উপসাগর', 40, [51.3, 27.4], [49.9, 28.6]], ['আরব সাগর', 0, [57.2, 16.6]]];
const GROUND = [['কালো পাথরের এলাকা', 0, [39.662, 24.464], [39.662, 24.446], [39.662, 24.482]], ['কালো পাথরের এলাকা', 0, [39.576, 24.449], [39.576, 24.436], [39.576, 24.48]], ['পরিখা', 0, [39.614, 24.4965], [39.6, 24.493]]];
const note = (c, t, r, P) => `<g class="nt" data-p="${P.map(q => q.map(n => n.toFixed(2))).join(' ')}" data-r="${r}" transform="translate(${P[0].map(n => n.toFixed(2)).join(' ')})"><g class="k"><text${c && ` class="${c}"`} y="4"${r ? ` transform="rotate(${r})"` : ''}>${t}</text></g></g>`;
const ground = c => ([t, r, ...P]) => note(c, t, r, P.map(([a, b]) => [X(a), Y(b)]));

function mapSvg(names = true) {
  const m = pack.map, tag = (k, [x, y]) => { const p = S.place[k]; return `<g class="spt z${p[4]}" data-pl="${k}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"${names ? ` role="button" tabindex="0" aria-label="${attr(p[0])}"` : ''}><g class="k"><circle class="hit" r="20"/><circle class="dot" r="${p[4] == 1 ? 5 : 4}"/>${names ? `<text>${T(p[0])}</text>` : ''}</g></g>`; };
  return `<svg class="sr-map" id="srm" viewBox="0 0 ${MX} ${MY}" preserveAspectRatio="xMidYMid slice" aria-label="আরব ও আশেপাশের মানচিত্র"${names ? '' : ' data-quiz'}><defs><clipPath id="srland"><path d="${m.land}"/></clipPath></defs>
<rect class="sea" x="-200" y="-200" width="${MX + 400}" height="${MY + 400}"/><path class="shoal" d="${m.land}"/><path class="land" d="${m.land}"/><g clip-path="url(#srland)">${SHEETS.map(([n, w, e, s, t], i) => `<image data-sheet="${n}"${i ? '' : ` href="${sheet(n)}"`} x="${X(w).toFixed(1)}" y="${Y(t).toFixed(1)}" width="${(X(e) - X(w)).toFixed(1)}" height="${(Y(s) - Y(t)).toFixed(1)}" preserveAspectRatio="none"/>`).join('')}</g>
<path class="coast" d="${m.land}"/><path class="river" d="${m.river}"/><path class="lake" d="${m.lake}"/>
<g class="seas" aria-hidden="true">${SEAS.map(ground('')).join('')}</g>
<g class="near" aria-hidden="true">${[['makkah', [5, 10, 20]], ['madinah', [5, 10]]].map(([k, R]) => { const [x, y] = point(k); return R.map(r => `<circle class="rg" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(r * KM).toFixed(2)}"/>${note('rt', bd(r) + ' কিমি', 0, [[x, y + r * KM], [x, y - r * KM]])}`).join(''); }).join('')}
${LAVA.map(p => `<path class="lava" d="${smooth(p.map(([a, b]) => [X(a), Y(b)]), 1)}z"/>`).join('')}<path class="trench" d="${smooth(TRENCH.map(([a, b]) => [X(a), Y(b)]))}"/>${GROUND.map(ground('lt')).join('')}</g>
<g id="srway"></g><g class="sps">${Object.keys(S.place).map(k => tag(k, point(k))).join('')}</g><g id="srpin"></g></svg>`;
}

/* moving the map about. Returns what the page needs to steer it */
function steer(svg, changed = () => {}) {
  let W = 0, H = 0, v = { x: MX / 2, y: MY / 2, u: 4 }, flight = 0;
  const widths = {}, tags = $$('.spt', svg).map(g => ({ g, k: g.dataset.pl, p: point(g.dataset.pl), z: +g.className.baseVal.match(/z(\d)/)[1], t: $('text', g), side: S.place[g.dataset.pl][5] }));
  const notes = $$('.nt', svg).map(g => ({ g, t: $('text', g), near: !!g.closest('.near'), P: g.dataset.p.split(' ').map(q => q.split(',').map(Number)), r: (g.dataset.r * Math.PI) / 180 }));
  const size = () => { const r = svg.getBoundingClientRect(), h = H; W = r.width || 800; H = r.height || 560; if (h) v.y += ((H - h) / 2) * v.u; };      // the upper edge stays where it is
  const most = () => Math.min(MX / W, MY / H);
  const fit = o => {
    const u = Math.max(0.02, Math.min(most(), o.u));
    return { u, x: Math.max((W * u) / 2, Math.min(MX - (W * u) / 2, o.x)), y: Math.max((H * u) / 2, Math.min(MY - (H * u) / 2, o.y)) };
  };
  /* where the buttons lie on the map: no name goes under them */
  let over = [];
  const cover = () => {
    if (BUILD) return;
    const r = svg.getBoundingClientRect();
    over = $$('.sr-vw button, .sr-zm button, .sr-q, .sr-mn:not([hidden])', svg.parentNode).map(x => x.getBoundingClientRect()).map(b => [b.left - r.left, b.top - r.top, b.right - r.left, b.bottom - r.top]);
    names();
  };
  /* names that would lie over each other or be cut by the edge: try the other sides, then leave the less important one out */
  const names = () => {
    const pixel = p => [(p[0] - v.x) / v.u + W / 2, (p[1] - v.y) / v.u + H / 2], round = (p, n) => { const [x, y] = pixel(p); return [x - n, y - n, x + n, y + n]; };
    const taken = tags.map(({ p }) => round(p, 6)), hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], inside = b => b[0] > 2 && b[1] > 2 && b[2] < W - 2 && b[3] < H - 2;
    const reach = v.u > 3 ? 1 : v.u > NEAR ? 2 : 3, at0 = taken.map(t => [t[0] + 6, t[1] + 6]);
    const out = tags.map((g, i) => {
      const off = !(g.z <= reach || g.g.classList.contains('on') || g.g.classList.contains('stop'));
      g.g.classList.toggle('away', off);
      if (off) taken[i] = [-99, -99, -99, -99];
      return off;
    });
    taken.push(...over);
    /* the chosen place first, so that it keeps its name */
    const named = new Set(), chosen = tags.findIndex(g => g.g.classList.contains('on'));
    for (const i of [chosen, ...tags.keys()]) {
      const g = tags[i], [dx0, dy0] = at0[i] || [];
      if (!g?.t || out[i] || (i == chosen && named.has(i))) continue;
      named.add(i);
      const on = g.g.classList.contains('on'), key = g.k + (on ? '*' : '');         // the chosen place is written larger
      if (!widths[key]) { g.t.style.display = ''; widths[key] = g.t.getComputedTextLength?.() || 60; }
      const w = widths[key], box = { r: [9, -9, 9 + w, 9], l: [-9 - w, -9, -9, 9], t: [-w / 2, -26, w / 2, -8], b: [-w / 2, 8, w / 2, 26] };
      const free = s => { const b = box[s].map((n, j) => n + (j % 2 ? dy0 : dx0)); return inside(b) && !taken.some((x, j) => j != i && hit(x, b)); };
      const side = !over.some(x => hit(x, taken[i])) && [g.side, 'r', 'l', 't', 'b'].find(free);
      g.t.style.display = side || on ? '' : 'none';
      const s = side || (dx0 > W - w - 12 ? 'l' : dx0 < w + 12 ? 'r' : g.side), b = box[s];
      g.t.setAttribute('x', s == 'l' ? -9 : s == 'r' ? 9 : 0);
      g.t.setAttribute('y', s == 't' ? -12 : s == 'b' ? 21 : 5);
      g.t.setAttribute('text-anchor', s == 'l' ? 'end' : s == 'r' ? 'start' : 'middle');
      if (side || on) taken.push(b.map((n, j) => n + (j % 2 ? dy0 : dx0)));
    }
    /* the words between the places: a row of small boxes along each, because some are turned */
    for (const n of notes) {
      if (n.near != (v.u < NEAR)) continue;
      if (!n.w) { n.t.style.display = ''; n.w = n.t.getComputedTextLength?.() || 80; }
      const w = n.w, row = q => [-2, -1, 0, 1, 2].map(k => round([q[0] + (k * w * v.u * Math.cos(n.r)) / 4, q[1] + (k * w * v.u * Math.sin(n.r)) / 4], 8));
      const q = n.P.find(q => row(q).every(b => inside(b) && !taken.some(x => hit(x, b))));
      n.t.style.display = q ? '' : 'none';
      if (q) { n.g.setAttribute('transform', `translate(${q.join(' ')})`); taken.push(...row(q)); }
    }
  };
  /* the finer pictures of the ground, when they are in view and large enough to matter */
  const S1 = SHEETS.map(([n, w, e, s, t, u]) => ({ n, u, x: [X(w), X(e)], y: [Y(t), Y(s)], i: $(`[data-sheet="${n}"]`, svg) }));
  const sheets = () => {
    for (const { n, u, x, y, i } of S1.slice(1)) {
      const on = v.u < u && x[0] < v.x + (W * v.u) / 2 && x[1] > v.x - (W * v.u) / 2 && y[0] < v.y + (H * v.u) / 2 && y[1] > v.y - (H * v.u) / 2;
      i.style.display = on ? '' : 'none';
      if (on && !i.getAttribute('href') && !BUILD) i.setAttribute('href', sheet(n));
    }
  };
  const put = o => {
    v = fit(o);
    svg.setAttribute('viewBox', `${(v.x - (W * v.u) / 2).toFixed(3)} ${(v.y - (H * v.u) / 2).toFixed(3)} ${(W * v.u).toFixed(3)} ${(H * v.u).toFixed(3)}`);
    svg.style.setProperty('--u', v.u.toFixed(5));
    svg.classList.toggle('close', v.u < NEAR);
    svg.style.touchAction = v.u < most() * 0.98 ? 'none' : 'pan-y';
    sheets();
    names();
    changed(v, most());
  };
  const fly = (o, ms = 650) => {
    cancelAnimationFrame(flight);
    const a = { ...v }, b = fit(o);
    if (!ms || calm.matches || !svg.isConnected || BUILD) return put(b);
    const t0 = performance.now();
    const step = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / ms)), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      put({ u: a.u * (b.u / a.u) ** e, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e });
      if (p < 1 && svg.isConnected) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  };
  /* show all these points, with room around them for their names and for the buttons above */
  const frame = (P, ms, least = 0.9) => {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), top = 84, low = 44;
    const u = Math.max(least, (b - a) / (W * 0.62), (d - c) / (H - top - low));
    fly({ x: (a + b) / 2, y: (c + d) / 2 - (u * (top - low)) / 2, u }, ms);
  };
  const zoom = (f, cx = W / 2, cy = H / 2, ms = 0) => {
    const u = fit({ ...v, u: v.u * f }).u, x = v.x + (cx - W / 2) * (v.u - u), y = v.y + (cy - H / 2) * (v.u - u);
    if (ms) fly({ u, x, y }, ms); else put({ u, x, y });
  };
  /* one finger moves it once it is larger than the whole; two fingers make it larger; the wheel only with Ctrl, so the page still scrolls */
  const F = new Map();
  let moved = 0;
  svg.addEventListener('pointerdown', e => { cancelAnimationFrame(flight); F.set(e.pointerId, [e.offsetX, e.offsetY]); if (F.size == 1) moved = 0; });
  svg.addEventListener('pointermove', e => {
    const p = F.get(e.pointerId);
    if (!p) return;
    const r = svg.getBoundingClientRect(), n = [e.clientX - r.left, e.clientY - r.top];
    moved += Math.hypot(n[0] - p[0], n[1] - p[1]);
    if (moved > 6) svg.setPointerCapture?.(e.pointerId);
    if (F.size == 1) { if (v.u < most() * 0.98 || e.pointerType == 'mouse') put({ ...v, x: v.x - (n[0] - p[0]) * v.u, y: v.y - (n[1] - p[1]) * v.u }); }
    else {
      const o = [...F].find(([id]) => id != e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(n[0] - o[0], n[1] - o[1]);
      if (d1 > 10) zoom(d0 / d1, (n[0] + o[0]) / 2, (n[1] + o[1]) / 2);
    }
    F.set(e.pointerId, n);
  });
  const up = e => F.delete(e.pointerId);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', up);
  svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  svg.addEventListener('dblclick', e => { const r = svg.getBoundingClientRect(); zoom(0.45, e.clientX - r.left, e.clientY - r.top, 350); });
  if (!BUILD) {
    new ResizeObserver((_, o) => { if (!svg.isConnected) return o.disconnect(); const w = W, h = H; size(); if (w != W || h != H) { put(v); cover(); } }).observe(svg);
    new MutationObserver((_, o) => { if (!svg.isConnected) return o.disconnect(); for (const { n, i } of S1) if (i.getAttribute('href')) i.setAttribute('href', sheet(n)); }).observe(DOC, { attributes: true, attributeFilter: ['data-theme'] });
    /* a name has another width once its font has arrived */
    const again = () => {
      if (!svg.isConnected) return document.fonts.removeEventListener('loadingdone', again);
      for (const k in widths) delete widths[k];
      for (const n of notes) n.w = 0;
      cover();
    };
    document.fonts?.addEventListener?.('loadingdone', again);
  }
  size();
  const view = (k, ms) => { const [, a, b, w] = VIEWS[k]; fly({ x: X(a), y: Y(b), u: w ? w / Math.min(W, H * 1.2) : 99 }, ms); };
  return { put, fly, frame, zoom, view, cover, size, was: () => moved > 6, get v() { return v; }, get W() { return W; }, get H() { return H; } };
}

const wayRow = (w, i) => `<button class="sr-wr" data-way="${i}">${shot(w[3])}<span><b>${T(w[1])}</b><small>${w[2]}</small></span>${icon(I.right)}</button>`;
function mapPage(s = '') {
  const steps1 = legs => legs.map((l, i) => `<li><button data-stop="${i}"><i>${bd(i + 1)}</i><span><b>${T(S.place[l.k]?.[0] || '')}</b>${l.t ? `<span>${T(l.t)}</span>` : ''}</span></button></li>`).join('');
  const listing = `<h2>যেসব পথে তাঁরা গিয়েছিলেন</h2><p>একটা পথ বেছে নিন, তারপর ধাপে ধাপে এগোন।</p><div class="sr-ws">${S.way.map(wayRow).join('')}</div>`;
  show(`${band({ c: 'sr-hm', up: [['', 'মানচিত্র']], t: 'কোথায় কী ঘটেছিল' })}${places('map')}
<div class="wrap"><div class="sr-mw"><div class="sr-ml"><div class="sr-mb" id="srmb">${mapSvg()}<div class="sr-vw" id="srvw" role="group" aria-label="কোন এলাকা">${Object.keys(VIEWS).map(k => `<button data-view="${k}" aria-pressed="${k == 'all'}">${VIEWS[k][0]}</button>`).join('')}</div>
<div class="sr-zm"><button class="ico" data-zoom=".5" aria-label="বড় করুন">${icon(I.plus)}</button><button class="ico" data-zoom="2" aria-label="ছোট করুন">${icon(I.minus)}</button></div><p class="sr-mn" hidden>পাহাড় আর দূরত্ব আসল মাপে। পথ, পরিখা আর পাথুরে এলাকার সীমা আনুমানিক।</p></div><div class="sr-st" id="srst" hidden></div></div>
<aside class="sr-mp" id="srmp">${listing}</aside></div></div>
${block(heading('সব জায়গা', 'নামে চাপ দিলে মানচিত্রে জায়গাটা দেখা যাবে।') + `<div class="sr-pls">${Object.keys(S.place).map(k => { const p = S.place[k]; return `<button data-place="${k}">${shot(p[3])}<span><b>${T(p[0])}</b><small>${T(p[7])}</small></span></button>`; }).join('')}</div><p class="src">উপকূল আর নদী: Natural Earth। পাহাড়: উপগ্রহ থেকে মাপা উচ্চতা (NASA ও USGS এর SRTM)। দুটোই সবার জন্য উন্মুক্ত। সফরের পথগুলো বইয়ের বর্ণনা ধরে আঁকা, তাই পথের বাঁকগুলো আনুমানিক।</p>`, 'alt')}`);
  const box = $('#srmb'), svg = $('#srm'), panel = $('#srmp'), strip = $('#srst');
  const under = matchMedia('(max-width: 860px)');                                  // the list stands under the map, not beside it
  const map = steer(svg, v => {
    const note = $('.sr-mn'), far = v.u >= NEAR;
    if (note.hidden != far) { note.hidden = far; map.cover(); }
    $('[data-zoom="2"]').disabled = v.u >= Math.min(MX / map1().W, MY / map1().H) * 0.99;
  });
  function map1() { const r = svg.getBoundingClientRect(); return { W: r.width || 800, H: r.height || 560 }; }
  let way = null, legs = [], stop = -1;
  const lit = k => { for (const g of $$('.spt', svg)) g.classList.toggle('on', g.dataset.pl == k); };
  const pressed = k => $$('#srvw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view == k));
  const reveal = () => { if (under.matches) { const y = box.getBoundingClientRect().top; if (y < 60 || y > 200) scrollBy({ top: y - 118, behavior: calm.matches ? 'instant' : 'smooth' }); } };
  const clear = () => {
    way = null; legs = []; stop = -1;
    $('#srway').innerHTML = '';
    strip.hidden = true;
    svg.classList.remove('going');
    for (const g of $$('.spt.stop', svg)) g.classList.remove('stop');
    map.size();
    map.cover();
  };
  const goto = (i, ms) => {
    if (!legs[i]) return;
    const on = i > stop;
    stop = i;
    $$('#srway .go').forEach((p, j) => { p.classList.toggle('done', j < i); p.classList.toggle('now', j == i && on); if (j == i && !on) p.classList.add('done'); });
    const l = legs[i], P = l.d ? [l.from, l.p] : [l.p, ...(legs[1] ? [legs[1].p] : [])];
    lit(l.k);
    strip.hidden = false;
    strip.innerHTML = `<button class="ico" data-go="-1" aria-label="আগের ধাপ"${i ? '' : ' disabled'}>${icon(I.left)}</button><div><b><i>${bd(i + 1)}/${bd(legs.length)}</i>${T(S.place[l.k]?.[0] || '')}</b><p>${T(l.t || way[5])}</p></div>${i < legs.length - 1 ? `<button class="ico p" data-go="1" aria-label="পরের ধাপ">${icon(I.right)}</button>` : `<a class="ico p" href="${to('sirah/' + list(way[4])[0])}" aria-label="পুরো ঘটনা পড়ুন">${icon(I.book)}</a>`}`;
    /* the words below the map take some of its height */
    map.size();
    map.frame(P, ms, Math.hypot(P[0][0] - (P[1] || P[0])[0], P[0][1] - (P[1] || P[0])[1]) < 25 ? 0.12 : 0.9);
    map.cover();
    $$('#srmp [data-stop]').forEach((b, j) => b.toggleAttribute('aria-current', j == i));
    const li = $(`#srmp [data-stop="${i}"]`);
    if (li && !under.matches) li.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' });
  };
  const start = (i, ms) => {
    clear();
    way = S.way[i];
    legs = legsOf(way);
    svg.classList.add('going');
    $('#srway').innerHTML = legs.map(l => (l.d ? `<path class="todo" d="${l.d}"/>` : '')).join('') + legs.map(l => `<path class="go" d="${l.d || 'M0 0'}" pathLength="1"/>`).join('');
    for (const l of legs) $(`.spt[data-pl="${l.k}"]`, svg)?.classList.add('stop');
    pressed('');
    panel.innerHTML = `<button class="btn sm" data-all>${icon(I.left)}সব পথ</button>${shot(way[3], { c: 'sr-wp', now: true })}<h2>${T(way[1])}</h2><p class="sr-wn">${way[2]}</p><p>${T(way[5])}</p><ol class="sr-js">${steps1(legs)}</ol><div class="sr-rds">${list(way[4]).map(x => linkRow(x)).join('')}</div>`;
    panel.scrollTop = 0;
    at('sirah/map.' + way[0]);
    /* the whole way first, then its first stop */
    map.frame(legs.map(l => l.p), ms);
    goto(0, ms);
    reveal();
  };
  const showPlace = (k, ms) => {
    const p = S.place[k];
    if (!way) {
      const E = S.time.map((e, i) => [e, i]).filter(([e]) => e[4] == k);
      panel.innerHTML = `<button class="btn sm" data-all>${icon(I.left)}সব পথ</button>${shot(p[3], { c: 'sr-wp', now: true })}<h2>${T(p[0])}</h2><p>${T(p[7])}</p>${E.length ? `<h3>এখানে যা যা ঘটেছে</h3>${E.map(([e, i]) => `<a class="sr-lk" href="${to('sirah/time.' + i)}"><i class="y">${bd(e[0])}</i><span><b>${T(e[3])}</b><small>${yearOf(e)}</small></span>${icon(I.right)}</a>`).join('')}` : ''}<h3>পড়ুন</h3>${list(p[6]).map(x => linkRow(x)).join('')}`;
      panel.scrollTop = 0;
      at('sirah/map.at-' + k);
    }
    lit(k);
    const v = map.v, q = point(k), need1 = p[4] == 3 ? 0.13 : p[4] == 2 ? 1.6 : 2.6;
    map.fly({ x: q[0], y: q[1], u: p[4] == 3 ? need1 : Math.min(v.u, need1) }, ms);
    pressed('');
    reveal();
  };
  main.onclick = e => {
    const q = s => e.target.closest(s);
    let b;
    if ((b = q('.spt')) && !map.was()) { const i = way ? legs.findIndex(l => l.k == b.dataset.pl) : -1; return i >= 0 ? goto(i) : showPlace(b.dataset.pl); }
    if ((b = q('[data-view]'))) { clear(); lit(''); panel.innerHTML = listing; pressed(b.dataset.view); at('sirah/map'); return map.view(b.dataset.view); }
    if ((b = q('[data-zoom]'))) return map.zoom(+b.dataset.zoom, undefined, undefined, 300);
    if ((b = q('[data-way]'))) return start(+b.dataset.way);
    if ((b = q('[data-go]'))) { pulse('tap'); return goto(stop + +b.dataset.go); }
    if ((b = q('[data-stop]'))) { goto(+b.dataset.stop); return reveal(); }
    if ((b = q('[data-place]'))) { clear(); showPlace(b.dataset.place); return void (under.matches || box.scrollIntoView({ block: 'center', behavior: calm.matches ? 'instant' : 'smooth' })); }
    if (q('[data-all]')) { clear(); lit(''); panel.innerHTML = listing; pressed('all'); at('sirah/map'); map.view('all'); }
  };
  svg.addEventListener('keydown', e => { const g = e.target.closest('.spt'); if (g && (e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); showPlace(g.dataset.pl); } });
  M.fkey = k => (way && k == 'ArrowRight' ? (goto(stop + 1), true) : way && k == 'ArrowLeft' ? (goto(stop - 1), true) : false);
  map.view('all', 0);
  map.cover();
  if (!BUILD) requestAnimationFrame(() => {
    const i = S.way.findIndex(w => w[0] == s), k = s.startsWith('at-') && s.slice(3);
    if (i >= 0) start(i); else if (S.place[k]) showPlace(k); else if (VIEWS[s]) { pressed(s); map.view(s); }
  });
  return meta('সীরাতের মানচিত্র: হিজরত, বদর, তাবুক ও আরও', `আসল মানচিত্রে নবীজি ﷺ এর ${bd(S.way.length)}টা সফর ধাপে ধাপে: সিরিয়া, তায়েফ, হিজরত, বদর, হুদাইবিয়া, মক্কা বিজয়, তাবুক, বিদায় হজ। সাথে ${bd(Object.keys(S.place).length)}টা জায়গার কথা।`);
}
