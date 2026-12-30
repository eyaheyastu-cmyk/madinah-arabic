/* ---------- under a finger: a tap you can feel, swiping sideways, sheets you can pull down ---------- */
const finger = matchMedia('(pointer: coarse)'), narrow = matchMedia('(max-width: 720px)');
const PULSE = { tap: 8, ok: 16, no: [28, 44, 28], end: [16, 60, 16, 60, 34] };
const canPulse = () => !!navigator.vibrate && finger.matches;
const pulse = k => { if (canPulse() && store.get('vib', true)) navigator.vibrate(PULSE[k]); };

/* Swiping over something that has neighbours. beside1(1) is what lies to the right, beside1(-1) to the left: [name, a route or what to do], or nothing.
   A label comes in from that side with the finger, so the reader sees where the swipe leads before letting go. */
function sideways(host, beside1) {
  let from = null, tag = null, dir = 0, route1 = '';
  const drop = go => {
    const t = tag;
    from = tag = null;
    if (!t) return;
    t.classList.add('off');
    setTimeout(() => t.remove(), 200);
    if (go) typeof route1 == 'string' ? nav(route1) : route1();
  };
  host.addEventListener('pointerdown', e => {
    /* the edges of the screen belong to the phone: there a swipe means "back" */
    from = e.pointerType == 'touch' && e.isPrimary && Math.min(e.clientX, innerWidth - e.clientX) > 24 && !e.target.closest('input, .deck') ? [e.clientX, e.clientY] : null;
  });
  host.addEventListener('pointermove', e => {
    if (!from || !e.isPrimary) return;
    const x = e.clientX - from[0], far = Math.abs(x);
    if (!tag) {
      if (far < 16) return;
      dir = x < 0 ? 1 : -1;
      const n = far > 1.8 * Math.abs(e.clientY - from[1]) && beside1(dir);
      if (!n) return (from = null);
      route1 = n[1];
      tag = document.createElement('div');
      tag.className = 'swp ' + (dir > 0 ? 'r' : 'l');
      tag.setAttribute('aria-hidden', 'true');
      tag.innerHTML = icon(dir > 0 ? I.right : I.left) + `<span>${n[0]}</span>`;
      host.append(tag);
    }
    const p = Math.max(0, Math.min(1, (-x * dir - 16) / 70)), on = p == 1;
    tag.style.translate = `${(1 - p) * 104 * dir}% 0`;
    if (on != tag.classList.contains('on')) { tag.classList.toggle('on', on); if (on) pulse('tap'); }
  });
  host.addEventListener('pointerup', () => drop(tag?.classList.contains('on')));
  host.addEventListener('pointercancel', () => drop());
}

/* a sheet with neighbours (verses, words, photos) turns to them: with a swipe, or with the arrow keys */
const neighbour = (d, n) => { const x = $$('.foot2 > button:not([id])', d)[n > 0 ? 1 : 0]; return x && !x.disabled ? x : null; };
/* a sheet at the bottom of a phone goes away when its heading is pulled down */
function pullable(d) {
  if (d.dataset.pull || d.matches('#menu, #find')) return;
  d.dataset.pull = 1;
  sideways(d, n => {
    const x = neighbour(d, n);
    return x && [x.getAttribute('aria-label'), () => x.click()];
  });
  let y0 = null, t0 = 0, y = 0;
  d.addEventListener('pointerdown', e => {
    if (e.pointerType != 'touch' || !e.isPrimary || !narrow.matches || !e.target.closest('.dl > :is(.sh, .vsh)') || e.target.closest('button, a, input, select')) return;
    y0 = e.clientY;
    t0 = e.timeStamp;
    y = 0;
    d.classList.add('held');
  });
  d.addEventListener('pointermove', e => {
    if (y0 == null || !e.isPrimary) return;
    y = Math.max(0, e.clientY - y0);
    d.style.translate = `0 ${y}px`;
  });
  const up = e => {
    if (y0 == null) return;
    const quick = y > 30 && y / (e.timeStamp - t0) > 0.5;
    y0 = null;
    d.classList.remove('held');
    if (y < 110 && !quick) return void (d.style.translate = '');
    d.style.translate = '0 100%';
    setTimeout(() => { d.close(); d.style.translate = ''; }, calm.matches ? 0 : 180);
  };
  d.addEventListener('pointerup', up);
  d.addEventListener('pointercancel', up);
}
