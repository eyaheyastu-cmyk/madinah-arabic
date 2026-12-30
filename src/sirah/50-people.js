/* ---------- the people ---------- */
const KIND = { k: 'খলিফা', a: 'নবীজি ﷺ এর পরিবার', m: 'মুহাজির', o: 'আনসার', n: 'নারী', l: 'আলেম', j: 'সেনাপতি', s: 'শহীদ', x: 'বিপক্ষে' };
const kinds = k => list(S.who[k][2]);
const personCard = k => { const p = S.who[k]; return `<a class="sr-pc1" href="${to('sirah/p.' + k)}">${sign(k)}<span><b>${T(p[0])}</b><small>${T(p[3])}</small></span></a>`; };

function people(f = '') {
  const K = Object.keys(S.who), few = KIND[f] ? f : '';
  const draw = x => K.filter(k => !x || kinds(k).includes(x)).map(personCard).join('');
  show(`${band({ up: [['', 'মানুষ']], t: 'যাঁরা পাশে ছিলেন', p: `${bd(K.length)} জন মানুষ: কে ছিলেন, আর তিন বইয়ের কোথায় কোথায় তাঁর কথা আছে।` })}${places('people')}
${block(`<div class="chips sr-kd" id="srk"><button data-v="" aria-pressed="${!few}">সবাই</button>${Object.keys(KIND).filter(x => K.some(k => kinds(k).includes(x))).map(x => `<button data-v="${x}" aria-pressed="${x == few}">${T(KIND[x])}</button>`).join('')}</div><div class="sr-ppl" id="srpp">${draw(few)}</div>`)}`);
  $('#srk').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    $$('#srk button').forEach(x => x.setAttribute('aria-pressed', x == b));
    $('#srpp').innerHTML = draw(b.dataset.v);
    centre(b);
    at('sirah/people' + (b.dataset.v && '.' + b.dataset.v));
  };
  return meta(`সাহাবিদের পরিচয়: ${bd(K.length)} জন`, `খাদিজা, আবু বকর, ওমর, বেলাল, সালমান ফারসি: ${bd(K.length)} জন মানুষের ছোট পরিচয়, আর সীরাতের বইয়ে তাঁদের কথা কোথায় আছে।`);
}

/* the other parts that name them, chapter by chapter, with how often */
const restOf = (B, n) => `<details><summary>আরও ${bd(n.size)}টা</summary>${B.ch.map(ch => {
  const L = ch.us.filter(u => n.has(u.id));
  return L.length ? `<div class="sr-wm"><h3>${ch.c ? ch.name + ': ' + T(ch.t) : T(ch.t)}</h3><p>${L.map(u => `<a href="${to('sirah/' + u.id)}"><span>${T(u.t)}</span> <small>${bd(n.get(u.id))} বার</small></a>`).join('')}</p></div>` : '';
}).join('')}</details>`;

function onePerson(k) {
  const p = S.who[k], K = Object.keys(S.who), i = K.indexOf(k), W = whoIn[k] || [], name = bare(p[0]);
  /* those who are named most in the same parts */
  const near = {};
  for (const [id, n] of W.slice(0, 40)) for (const [x, m] of U[id].who) if (x != k) near[x] = (near[x] || 0) + Math.min(n, +m);
  const with1 = Object.keys(near).sort((a, b) => near[b] - near[a]).slice(0, 8);
  /* events of the timeline that tell of them */
  const T1 = S.time.map((e, i) => [i, list(e[6]).reduce((s, id) => s + +(U[id]?.who.find(x => x[0] == k)?.[1] || 0), 0)]).filter(x => x[1] > 7).sort((a, b) => b[1] - a[1]).slice(0, 5).sort((a, b) => a[0] - b[0]);
  const all = W.reduce((s, x) => s + x[1], 0);
  show(`${band({
    c: 'sr-ph1', up: [['sirah/people', 'মানুষ'], ['', p[0]]], t: T(p[0]), p: T(p[3]),
    row: `<div class="chips">${kinds(k).map(x => `<a href="${to('sirah/people.' + x)}">${T(KIND[x])}</a>`).join('')}</div>`, side: sign(k, 'big'),
  })}
<div class="wrap sr-2"><div><div class="sr-tx sr-bio">${p[6].split('\n').map(x => `<p>${T(x)}</p>`).join('')}${p[4] ? `<p class="sr-di">${icon(I.time)}<span><b>ইন্তেকাল:</b> ${T(p[4])}</span></p>` : ''}</div>
${Object.keys(BOOKS).map(b => { const w = W.filter(x => U[x[0]].b == b); return w.length ? `<section class="sr-wh" data-sb="${b}"><h2>${BOOKS[b].n}<small>${bd(w.length)}টা ${BOOKS[b].part}</small></h2><div>${w.slice(0, 8).map(([id, n]) => linkRow(id, `${U[id].ch.c ? U[id].ch.name : 'শুরুর কথা'}, ${bd(n)} বার নাম আছে`)).join('')}${w.length > 8 ? restOf(BOOKS[b], new Map(w.slice(8))) : ''}</div></section>` : ''; }).join('')}</div>
<aside class="sr-as">${p[5] >= 0 ? photoFig(p[5]) : ''}${T1.length ? `<section class="sr-bx"><h2>${icon(I.path)}যেসব ঘটনায় ছিলেন</h2>${T1.map(([i]) => { const e = S.time[i]; return `<a class="sr-lk" href="${to('sirah/time.' + i)}"><i class="y">${bd(e[0])}</i><span><b>${T(e[3])}</b><small>${yearOf(e)}</small></span>${icon(I.right)}</a>`; }).join('')}</section>` : ''}
${with1.length ? `<section class="sr-bx"><h2>${icon(I.people)}যাঁদের সাথে বেশি দেখা যায়</h2><div class="sr-pns">${with1.map(person).join('')}</div></section>` : ''}
<p class="src">তিন বই মিলিয়ে ${bd(all.toLocaleString('en-IN'))} বার নাম এসেছে। কম্পিউটার দিয়ে গোনা, তাই একই নামের অন্য কারও কথাও কোথাও ধরা পড়ে থাকতে পারে।</p></aside></div>
<div class="wrap"><nav class="foot sr-ft" aria-label="আগে ও পরে">${[[K[i - 1], 0], [K[i + 1], 1]].map(([x, r]) => (x ? `<a class="btn" href="${to('sirah/p.' + x)}">${r ? '' : icon(I.left)}<span><small>${r ? 'পরের জন' : 'আগের জন'}</small>${T(bare(S.who[x][0]))}</span>${r ? icon(I.right) : ''}</a>` : '<span></span>')).join('')}</nav></div>`);
  return meta(`${name}: পরিচয়`, `${name}। ${bare(p[3])}। ${bare(first(p[6]))} তিন বইয়ের কোথায় তাঁর কথা আছে, একসাথে।`);
}
