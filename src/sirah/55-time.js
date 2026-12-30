/* ---------- the timeline ---------- */
const evCard = (e, i, n) => `<article class="sr-ev" id="e${i}" style="--i:${n + 2}"><span class="sr-ey">${+e[0] ? `<b>${bd(e[0])}</b><small>বছর</small>` : '<b class="l">জন্ম</b>'}</span><div><a class="sr-ep" href="${to('sirah/' + list(e[6])[0])}" tabindex="-1" aria-hidden="true">${shot(e[5], { alt: '' })}</a><div class="sr-et"><small>${yearOf(e)}</small><h3>${T(e[3])}</h3><p>${T(e[7])}</p><div class="sr-el">${list(e[6]).map(id => `<a href="${to('sirah/' + id)}" data-sb="${U[id].b}"><i></i>${BOOKS[U[id].b].n}</a>`).join('')}<a href="${to('sirah/map.at-' + e[4])}">${icon(I.map)}${T(S.place[e[4]][0])}</a></div></div></div></article>`;
function timeline(n) {
  const eras = ERAS.map((x, i) => `<section class="sr-era" data-era="${i}"><h2><b>${x[0]}</b><small>${x[1]}, ${['জন্ম থেকে ৪০ বছর', '৪০ থেকে ৫৩ বছর', '৫৩ থেকে ৬৩ বছর'][i]}</small></h2>${S.time.map((e, k) => [e, k]).filter(([e]) => eraOf(e[0]) == i).map(([e, k], n) => evCard(e, k, n)).join('')}</section>`).join('');
  show(`${band({ up: [['', 'সময়রেখা']], t: 'সময়রেখা', p: `${bd(S.time.length)}টা ঘটনা, নবীজি <span class="sr-hn" lang="ar">ﷺ</span> এর বয়স ধরে। গোল ঘরে লেখা সংখ্যাটা তখন তাঁর বয়স।` })}${places('time')}
${block(`<div class="sr-vh">${seg('sre', [['', 'সব'], ...ERAS.map((x, i) => [String(i), x[0]])], '', 'কোন সময়')}</div><div class="sr-tm" id="srtm">${eras}</div>`)}`);
  $('#sre').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    $$('#sre button').forEach(x => x.setAttribute('aria-pressed', x == b));
    for (const x of $$('.sr-era')) x.hidden = b.dataset.v != '' && x.dataset.era != b.dataset.v;
  };
  return meta('সীরাতের সময়রেখা: জন্ম থেকে শেষ দিন', `নবীজি ﷺ এর জীবনের ${bd(S.time.length)}টা বড় ঘটনা, বয়স আর সাল ধরে, আসল জায়গার ছবিসহ।`, { at: S.time[n] && (() => $('#e' + n)) });
}
const seg = (id, o, v, label = '') => `<div class="seg" id="${id}" role="group"${label && ` aria-label="${label}"`}>${o.map(x => `<button data-v="${x[0]}" aria-pressed="${x[0] == v}">${x[1]}</button>`).join('')}</div>`;
