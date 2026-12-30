/* ---------- the words of the Sirah, and the verses the books quote ---------- */
function words() {
  const W = S.word.map((w, i) => [w, i]).sort((a, b) => a[0][0].localeCompare(b[0][0], 'bn'));
  const draw = q => W.filter(([w]) => !q || norm([w[0], ...w[4], w[2], w[3], w[1]].join(' ')).includes(q)).map(([w, i]) => `<article class="sr-wd" id="w${i}"><button data-say="${w[1]}" aria-label="${attr(w[0])}, আরবিতে শুনুন"><span class="ar" lang="ar" dir="rtl">${w[1]}</span>${icon(I.say)}</button><div><h3>${w[0]}<small lang="en">${w[2]}</small></h3><p>${T(w[3])}</p></div></article>`).join('') || '<p class="ld">এই শব্দটা এখানে নেই।</p>';
  show(`${band({ up: [['', 'শব্দ']], t: 'সীরাতের শব্দ', p: `${bd(W.length)}টা শব্দ, যেগুলো সীরাতের বইয়ে বারবার আসে। আরবিতে চাপ দিলে উচ্চারণ শোনা যাবে।` })}${places('words')}
${block(`<div class="f sr-sf"><input type="search" id="srwq" autocomplete="off" aria-label="শব্দ খুঁজুন" placeholder="শব্দ বা অর্থ লিখুন"></div><div class="sr-wds" id="srwl">${draw('')}</div>`)}`);
  $('#srwq').oninput = e => { $('#srwl').innerHTML = draw(norm(e.target.value.trim())); };
  return meta('সীরাতের শব্দ ও অর্থ', `আনসার, মুহাজির, বাইআত, গাযওয়া, সারিয়্যা: সীরাতের ${bd(W.length)}টা শব্দের সহজ অর্থ, আরবি লেখা আর উচ্চারণসহ।`);
}
const wordSheet = i => {
  const w = S.word[i], d = $('#sheet');
  d.innerHTML = `<div class="dl sr-wo"><div class="sh"><h2>${w[0]}</h2>${closeBtn()}</div><button class="sr-wa" data-say="${w[1]}" aria-label="আরবিতে শুনুন"><span class="ar" lang="ar" dir="rtl">${w[1]}</span>${icon(I.say)}</button><p>${T(w[3])}</p><p class="src">${more('sirah/words', 'সব শব্দ')}</p></div>`;
  openSheet(w[0]);
};

/* every verse the books quote, by surah, with the parts that quote it */
let quotedIn;
const versesBySurah = () => quotedIn ??= (() => {
  const o = {};
  for (const id in U) for (const r of U[id].ay) { const s = +r.split(':')[0]; ((o[s] ??= {})[r] ??= []).push(id); }
  return o;
})();
function verseIndex() {
  const V = versesBySurah(), K = Object.keys(V).map(Number).sort((a, b) => a - b), from = r => +r.split(/[:-]/)[1], n = K.reduce((s, k) => s + Object.keys(V[k]).length, 0);
  const rows = s => Object.keys(V[s]).sort((a, b) => from(a) - from(b)).map(r => `<li><button class="btn sm" data-cite="${r.split('-')[0]}">${bd(r.split(':')[1].replace('-', '–'))}</button><span>${V[s][r].slice(0, 4).map(id => `<a href="${to('sirah/' + id)}" data-sb="${U[id].b}"><i></i>${T(U[id].t)}</a>`).join('')}${V[s][r].length > 4 ? `<small>আরও ${bd(V[s][r].length - 4)} জায়গায়</small>` : ''}</span></li>`).join('');
  show(`${band({ up: [['', 'আয়াত']], t: 'সীরাতের সাথে জড়িত আয়াত', p: `তিন বইয়ে কুরআনের ${bd(K.length)}টা সূরা থেকে ${bd(n.toLocaleString('en-IN'))} জায়গার আয়াত এসেছে। কোন আয়াত কোন ঘটনার সাথে, এখানে সূরা ধরে সাজানো।` })}${places('verses')}
${block(`<div class="sr-vs" id="srvs">${K.map(s => `<details data-s="${s}"><summary><span class="num">${bd(s)}</span><b>${QN[s - 1][0]}</b><small>${bd(Object.keys(V[s]).length)}টা</small><span class="ar qr" lang="ar" dir="rtl">${QN[s - 1][3]}</span></summary>${BUILD ? `<ul>${rows(s)}</ul>` : ''}</details>`).join('')}</div>`)}`);
  if (!BUILD) for (const d of $$('#srvs details')) d.ontoggle = () => { if (d.open && !$('ul', d)) d.insertAdjacentHTML('beforeend', `<ul>${rows(d.dataset.s)}</ul>`); };
  return meta('সীরাতের সাথে জড়িত কুরআনের আয়াত', `কোন আয়াত নবীজি ﷺ এর জীবনের কোন ঘটনার সাথে জড়িত: ${bd(K.length)}টা সূরার আয়াত, সূরা ধরে সাজানো।`);
}
